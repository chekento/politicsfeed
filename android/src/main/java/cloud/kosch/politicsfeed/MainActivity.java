package cloud.kosch.politicsfeed;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.widget.Toast;
import java.io.*;
import java.net.*;
import android.os.Handler;
import android.os.Looper;
import android.content.SharedPreferences;
import java.nio.charset.StandardCharsets;
import android.util.AtomicFile;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.os.Build;
import android.view.WindowInsets;
import android.widget.FrameLayout;
import android.net.Uri;
import android.os.Bundle;
import android.os.Message;
import android.webkit.WebChromeClient;
import android.webkit.ValueCallback;
import org.json.JSONObject;
import android.webkit.GeolocationPermissions;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

/**
 * Offline PoliticsFeed PWA preview, packaged with source-attributed snapshot JSON.
 * Optional user-triggered HTTPS JSON sync, origin-limited local translation messages. Approximate location
 * is requested only after the user presses the in-app location button.
 * Links to governmental/press sources leave the app via Android's default browser.
 */
public final class MainActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String ASSET_ROOT = "/assets/politicsfeed/";
    private static final String HOME = "https://" + ASSET_HOST + ASSET_ROOT + "index.html";
    private WebView webView;
    private HeadlineTranslator headlineTranslator;
    private boolean snapshotBusy;
    private boolean userFeedBusy;
    private final java.util.Map<String,Long> ownFeedAttempts=new java.util.HashMap<>();
    private final java.util.concurrent.ConcurrentHashMap<String,byte[]> userFeedResults=new java.util.concurrent.ConcurrentHashMap<>();
    private volatile boolean foreground;
    private boolean reloadOnResume;
    private static final long FOREGROUND_REFRESH_MS = 30L * 60L * 1000L;
    private static final String SYNC_PREFS = "politicsfeed_native_snapshot";
    private static final String CATALOG_ENDPOINT = "live_catalog_endpoint_v1";
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final Runnable foregroundRefreshCheck = new Runnable() {
        @Override public void run() {
            if (!foreground) return;
            checkAutoSyncDue();
            mainHandler.postDelayed(this, FOREGROUND_REFRESH_MS);
        }
    };
    private static final int IMPORT_SNAPSHOT = 18;
    private static final int CHOOSE_WEB_FILE = 19;
    private static final int EXPORT_SETTINGS = 20;
    private ValueCallback<Uri[]> pendingFileCallback;
    private byte[] pendingSettingsExport;
    private GeolocationPermissions.Callback pendingLocationCallback;
    private String pendingLocationOrigin;
    private static final int LOCATION_REQUEST = 17;

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(7, 19, 33));
        getWindow().setNavigationBarColor(Color.rgb(7, 19, 33));

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
            .build();

        webView = new WebView(this);
        headlineTranslator=new HeadlineTranslator(webView,()->foreground);
        webView.setBackgroundColor(Color.rgb(7, 17, 31));

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setUserAgentString(settings.getUserAgentString() + " PoliticsFeed/" + BuildConfig.VERSION_NAME + " (+https://kosch.cloud)");
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setBuiltInZoomControls(false);

        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true);
        }

        webView.setWebViewClient(new WebViewClientCompat() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri=request.getUrl();
                if(isPackagedAppUrl(uri)&&!request.isForMainFrame()&&"GET".equals(request.getMethod())){
                    String path=uri.getPath();
                    if ((ASSET_ROOT + "feedback-endpoint.json").equals(path)) {
                        JSONObject config = new JSONObject(java.util.Map.of("origin", BuildConfig.FEEDBACK_ORIGIN));
                        return jsonResponse(200, config.toString().getBytes(StandardCharsets.UTF_8));
                    }
                    if((ASSET_ROOT+"live-catalog-endpoint.json").equals(path)){
                        JSONObject config=new JSONObject();
                        try{config.put("endpoint",syncPreferences().getString(CATALOG_ENDPOINT,""));}catch(Exception ignored){}
                        return jsonResponse(200,config.toString().getBytes(StandardCharsets.UTF_8));
                    }
                    if(path!=null&&path.startsWith(ASSET_ROOT+"live-catalog-data/")){
                        String file=path.substring((ASSET_ROOT+"live-catalog-data/").length());
                        String endpoint=syncPreferences().getString(CATALOG_ENDPOINT,"");
                        if(!foreground||endpoint.isEmpty()||!LiveCatalogFetch.supports(file)||uri.getQuery()!=null)
                            return jsonResponse(403,new byte[0]);
                        try{return jsonResponse(200,LiveCatalogFetch.download(endpoint,file));}
                        catch(LiveCatalogFetch.MissingPackage ignored){return jsonResponse(404,new byte[0]);}
                        catch(Exception ignored){return jsonResponse(502,new byte[0]);}
                    }
                }
                if(isPackagedAppUrl(uri)&&uri.getPath()!=null&&uri.getPath().startsWith(ASSET_ROOT+"user-feed-result/")){
                    String id=uri.getLastPathSegment();byte[] bytes=id==null?null:userFeedResults.remove(id);
                    return new WebResourceResponse("application/xml","UTF-8",bytes==null?404:200,bytes==null?"Not Found":"OK",
                        java.util.Map.of("Cache-Control","no-store","X-Content-Type-Options","nosniff"),new ByteArrayInputStream(bytes==null?new byte[0]:bytes));
                }
                if (isPackagedAppUrl(uri) && (ASSET_ROOT + "data/news.json").equals(uri.getPath())) {
                    byte[] freshCache = newestCachedEdition();
                    if (freshCache != null) return new WebResourceResponse("application/json", "UTF-8",
                        new ByteArrayInputStream(freshCache));
                }
                if (isPackagedAppUrl(uri)) return loader.shouldInterceptRequest(uri);
                if (foreground && !request.isForMainFrame()
                    && FeedbackEndpoint.allows(BuildConfig.FEEDBACK_ORIGIN, uri.toString(), request.getMethod())) return null;
                // OSM images are requested only by the explicit, session-only map toggle.
                // WebView retains its normal HTTP cache and provider cache headers.
                if (!request.isForMainFrame() && "GET".equals(request.getMethod())
                    && "https".equals(uri.getScheme()) && "tile.openstreetmap.org".equals(uri.getHost())
                    && uri.getPort() == -1 && uri.getUserInfo() == null && uri.getQuery() == null
                    && uri.getPath() != null && uri.getPath().matches("/([2-9]|1[0-8])/[0-9]{1,6}/[0-9]{1,6}\\.png")) return null;
                // Read-only, metadata-only GitHub release lookup on explicit request.
                if (foreground && !request.isForMainFrame() && "GET".equals(request.getMethod())
                    && "https://api.github.com/repos/chekento/politicsfeed/releases?per_page=30".equals(uri.toString())) return null;
                // Fixed-endpoint metadata search, explicitly started in the app.
                if (!request.isForMainFrame() && "GET".equals(request.getMethod())
                    && "https".equals(uri.getScheme()) && "api.gdeltproject.org".equals(uri.getHost())
                    && (uri.getPort() == -1 || uri.getPort() == 443) && uri.getUserInfo() == null
                    && "/api/v2/doc/doc".equals(uri.getPath())) return null;
                return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
            }

            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                final Uri uri = request.getUrl();
                if(isPackagedAppUrl(uri)&&(ASSET_ROOT+"live-catalog-connect").equals(uri.getPath())){
                    if(request.isForMainFrame()&&request.hasGesture()&&foreground)
                        confirmCatalogConnection(uri.getQueryParameter("endpoint"));
                    return true;
                }
                if(isPackagedAppUrl(uri)&&(ASSET_ROOT+"live-catalog-disconnect").equals(uri.getPath())){
                    if(request.isForMainFrame()&&request.hasGesture())setCatalogEndpoint(null);
                    return true;
                }
                if(isPackagedAppUrl(uri)&&java.util.Arrays.asList(ASSET_ROOT+"user-feed-authorize",ASSET_ROOT+"user-feed-revoke",ASSET_ROOT+"user-feed-revoke-all").contains(uri.getPath())){
                    if(request.isForMainFrame()&&isPackagedAppUrl(Uri.parse(view.getUrl()))){
                        java.util.Set<String> allowed=new java.util.HashSet<>(syncPreferences().getStringSet("own_feed_subscriptions",java.util.Collections.emptySet()));
                        String url=uri.getQueryParameter("url");
                        if(uri.getPath().endsWith("revoke-all")){allowed.clear();ownFeedAttempts.clear();}
                        else if(uri.getPath().endsWith("revoke")){allowed.remove(url);ownFeedAttempts.remove(url);}
                        else if(request.hasGesture()&&foreground){try{UserFeedFetch.validate(url);if(allowed.size()<20)allowed.add(url);}catch(Exception ignored){}}
                        syncPreferences().edit().putStringSet("own_feed_subscriptions",allowed).apply();
                    }
                    return true;
                }
                if(isPackagedAppUrl(uri)&&(ASSET_ROOT+"user-feed-fetch").equals(uri.getPath())){
                    if(request.isForMainFrame()&&isPackagedAppUrl(Uri.parse(view.getUrl()))){
                        String url=uri.getQueryParameter("url");
                        boolean subscribed=syncPreferences().getStringSet("own_feed_subscriptions",java.util.Collections.emptySet()).contains(url);
                        long now=android.os.SystemClock.elapsedRealtime();
                        if(request.hasGesture()||OwnFeedPolicy.mayFetch(foreground,subscribed,now,ownFeedAttempts.get(url))){
                            if(!userFeedBusy)ownFeedAttempts.put(url,now);
                            fetchUserFeed(uri);
                        }
                        else{String id=uri.getQueryParameter("id");if(id!=null&&id.matches("[a-f0-9-]{36}"))userFeedReply(id,"feedBlocked");}
                    }
                    return true;
                }
                if (isPackagedAppUrl(uri) && (ASSET_ROOT + "feeds-refresh").equals(uri.getPath())) {
                    if (request.isForMainFrame() && request.hasGesture() && foreground
                            && view.getUrl()!=null && isPackagedAppUrl(Uri.parse(view.getUrl())))
                        confirmDirectFeedRefresh(uri);
                    return true;
                }
                if (isPackagedAppUrl(uri) && (ASSET_ROOT + "settings-export").equals(uri.getPath())) {
                    if (request.hasGesture()) chooseSettingsDestination(uri.getQueryParameter("payload"));
                    return true;
                }
                if (isPackagedAppUrl(uri) && (ASSET_ROOT + "private-release-check").equals(uri.getPath())) {
                    if(request.isForMainFrame() && request.hasGesture() && foreground)privateCheck();
                    return true;
                }
                if (isPackagedAppUrl(uri) && (ASSET_ROOT + "check-lab-file").equals(uri.getPath())) {
                    if(request.isForMainFrame() && request.hasGesture() && foreground)chooseLabFile();
                    return true;
                }
                if (isPackagedAppUrl(uri) && (ASSET_ROOT + "snapshot-import").equals(uri.getPath())) {
                    if (request.hasGesture()) chooseSnapshot();
                    return true;
                }
                if (isPackagedAppUrl(uri) && (ASSET_ROOT + "snapshot-sync").equals(uri.getPath())) {
                    if (request.hasGesture()) confirmSync();
                    return true;
                }
                if (isPackagedAppUrl(uri) && (ASSET_ROOT + "snapshot-auto").equals(uri.getPath())) {
                    if (request.hasGesture()) confirmAutoSync();
                    return true;
                }
                if (isPackagedAppUrl(uri) && (ASSET_ROOT + "all-local-opt-out").equals(uri.getPath())) {
                    disableAutoSync();
                    setCatalogEndpoint(null);
                    syncPreferences().edit().remove("own_feed_subscriptions").apply();ownFeedAttempts.clear();
                    return true;
                }
                if (isPackagedAppUrl(uri) && (ASSET_ROOT + "snapshot-opt-out").equals(uri.getPath())) {
                    // Revoking consent must also work from "delete all local settings",
                    // which navigates here programmatically from a real button click.
                    disableAutoSync();
                    return true;
                }
                if (isPackagedAppUrl(uri)) return false;
                openExternal(uri);
                return true;
            }
        });

        // Web app source links use target=_blank. Never load those remote pages
        // in the privileged local WebView: open through Android's browser instead.
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pendingFileCallback != null) pendingFileCallback.onReceiveValue(null);
                pendingFileCallback = callback;
                boolean feedFile = java.util.Arrays.stream(params.getAcceptTypes()).anyMatch(type ->
                    type.contains("xml") || type.contains("rss") || type.contains("atom"));
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).setType(feedFile ? "*/*" : "application/json")
                    .addCategory(Intent.CATEGORY_OPENABLE);
                if (feedFile) intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/xml", "text/xml", "application/rss+xml", "application/atom+xml", "application/rdf+xml", "text/plain", "application/octet-stream"});
                try {startActivityForResult(intent, CHOOSE_WEB_FILE);}
                catch(ActivityNotFoundException e){callback.onReceiveValue(null);pendingFileCallback=null;}
                return true;
            }
            @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                // Only the bundled WebViewAssetLoader origin may ask for approximate location.
                if (!("https://" + ASSET_HOST).equals(origin)) {
                    callback.invoke(origin, false, false);
                    return;
                }
                if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    callback.invoke(origin, true, false);
                    return;
                }
                pendingLocationCallback = callback;
                pendingLocationOrigin = origin;
                requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION}, LOCATION_REQUEST);
            }
            @Override public boolean onCreateWindow(WebView source, boolean isDialog,
                                                      boolean isUserGesture, Message resultMsg) {
                if (!isUserGesture) return false;
                final WebView popup = new WebView(MainActivity.this);
                popup.setWebViewClient(new WebViewClient() {
                    @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                        if (!isPackagedAppUrl(request.getUrl())) openExternal(request.getUrl());
                        view.post(view::destroy);
                        return true;
                    }
                });
                final WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                transport.setWebView(popup);
                resultMsg.sendToTarget();
                return true;
            }
        });

        // SDK 35+ enforces edge-to-edge on Android 15+. Keep the shared
        // masthead and fixed tab dock outside system bars and display cutouts.
        FrameLayout content = new FrameLayout(this);
        content.setBackgroundColor(Color.rgb(0, 21, 34));
        content.addView(webView, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        if (Build.VERSION.SDK_INT >= 35) {
            content.setOnApplyWindowInsetsListener((root, insets) -> {
                Insets safe = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                root.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return insets;
            });
        }
        setContentView(content);
        content.requestApplyInsets();
        if (savedInstanceState == null) webView.loadUrl(HOME);
        else webView.restoreState(savedInstanceState);
    }

    private void chooseSettingsDestination(String json) {
        if (json == null || pendingSettingsExport != null) return;
        try {
            byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
            if (bytes.length > 65536) throw new IllegalArgumentException("Settings size");
            JSONObject profile = new JSONObject(json);
            if (!"politicsfeed-settings".equals(profile.getString("format")) || profile.getInt("schema") != 1
                || !(profile.get("preferences") instanceof JSONObject)) throw new IllegalArgumentException("Settings format");
            pendingSettingsExport = bytes;
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json")
                .addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,"PoliticsFeed-Einstellungen.json");
            startActivityForResult(intent, EXPORT_SETTINGS);
        } catch(Exception e) {
            pendingSettingsExport = null;
            Toast.makeText(this,"Einstellungsexport konnte nicht geöffnet werden",Toast.LENGTH_LONG).show();
        }
    }

    private void chooseSnapshot() {
        Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("application/json")
            .addCategory(Intent.CATEGORY_OPENABLE);
        try {startActivityForResult(intent, IMPORT_SNAPSHOT);}
        catch(ActivityNotFoundException e){Toast.makeText(this,"Kein Dateiauswahldienst verfügbar",Toast.LENGTH_LONG).show();}
    }

    private static WebResourceResponse jsonResponse(int status,byte[] bytes){
        String reason=status==200?"OK":status==403?"Forbidden":status==404?"Not Found":"Bad Gateway";
        return new WebResourceResponse("application/json","UTF-8",status,reason,
            java.util.Map.of("Cache-Control","no-store","X-Content-Type-Options","nosniff"),new ByteArrayInputStream(bytes));
    }

    private void confirmCatalogConnection(String value){
        final String endpoint;
        try{endpoint=LiveCatalogFetch.directory(value);}
        catch(Exception error){Toast.makeText(this,"Ungültige HTTPS-Adresse für Live-Daten",Toast.LENGTH_LONG).show();return;}
        new AlertDialog.Builder(this).setTitle("Datenserver verbinden?")
            .setMessage(endpoint+"\nDie Adresse wird gespeichert. Der Server erhält beim Abruf Ihre IP-Adresse.")
            .setPositiveButton("Verbinden",(dialog,which)->setCatalogEndpoint(endpoint))
            .setNegativeButton("Abbrechen",null).show();
    }

    private void setCatalogEndpoint(String endpoint){
        syncPreferences().edit().putString(CATALOG_ENDPOINT,endpoint).apply();
        if(webView!=null&&!isDestroyed())
            webView.evaluateJavascript("window.politicsLiveCatalogEndpointChanged?.("+(endpoint==null?"null":JSONObject.quote(endpoint))+");",null);
    }

    private void confirmSync() {
        if (BuildConfig.SNAPSHOT_URL.isEmpty()) {
            new AlertDialog.Builder(this).setTitle("Online-Abgleich noch nicht eingerichtet")
                .setMessage("Für dieses private Repository ist kein öffentlicher Snapshot-Endpunkt konfiguriert. Sie können einen aktuellen news.json-Snapshot als Datei importieren.")
                .setPositiveButton("Datei auswählen",(d,w)->chooseSnapshot()).setNegativeButton("Abbrechen",null).show();
            return;
        }
        new AlertDialog.Builder(this).setTitle("Nachrichten-Snapshot aktualisieren?")
            .setMessage("Einmaliger HTTPS-Abruf von " + BuildConfig.SNAPSHOT_URL + ". Dabei erhält der Server Ihre IP-Adresse. Standort und Einstellungen werden nicht gesendet. Bei Fehlern bleibt der letzte Snapshot erhalten.")
            .setPositiveButton("Jetzt abrufen",(d,w)->refreshSnapshot()).setNegativeButton("Abbrechen",null).show();
    }

    private void userFeedReply(String id,String error){
        if(webView==null||isFinishing()||isDestroyed()||!isPackagedAppUrl(Uri.parse(webView.getUrl())))return;
        JSONObject payload=new JSONObject();
        try{if(error==null)payload.put("ready",true);else payload.put("error",error);}catch(Exception ignored){}
        webView.evaluateJavascript("window.PoliticsUserFeed&&window.PoliticsUserFeed.receive("+JSONObject.quote(id)+","+payload.toString()+")",null);
    }

    private void fetchUserFeed(Uri uri){
        String id=uri.getQueryParameter("id"),url=uri.getQueryParameter("url");
        if(id==null||!id.matches("[a-f0-9-]{36}"))return;
        if(userFeedBusy){userFeedReply(id,"feedBusy");return;}
        try{UserFeedFetch.validate(url);}catch(Exception invalid){userFeedReply(id,"feedInvalid");return;}
        userFeedBusy=true;userFeedResults.clear();
        new Thread(()->{
            String failure=null;
            try{userFeedResults.put(id,UserFeedFetch.download(url));}
            catch(Exception error){String message=error.getMessage();failure=java.util.Arrays.asList("feedTooLarge","feedEmpty","feedInvalid","feedTimeout","feedRateLimited","feedBlocked").contains(message)?message:"feedFetchFailed";}
            final String result=failure;
            runOnUiThread(()->{userFeedBusy=false;userFeedReply(id,result);});
        },"politicsfeed-user-feed").start();
    }

    private java.util.Set<String> approvedQuick;
    private int directSequence;

    // Fixed event codes and integers only, sent to the packaged page.
    private void feedEvent(int code,int completed,int total,int successful) {
        if(webView==null||isFinishing()||isDestroyed()||webView.getUrl()==null||
                !isPackagedAppUrl(Uri.parse(webView.getUrl())))return;
        webView.evaluateJavascript("window.PoliticsRefresh&&window.PoliticsRefresh.nativeEvent("
                +code+","+completed+","+total+","+successful+")",null);
    }

    private void confirmDirectFeedRefresh(Uri uri) {
        if(snapshotBusy){feedEvent(4,0,0,0);return;}
        final java.util.Set<String> ids;
        try{ids=NativeFeedRefresh.selection(uri.getQueryParameter("ids"));}
        catch(IllegalArgumentException invalid){feedEvent(3,0,0,0);return;}
        if(ids!=null&&ids.equals(approvedQuick)){refreshDirectFeeds(ids);return;}
        String lang=uri.getQueryParameter("lang");
        int l="en".equals(lang)?1:"fr".equals(lang)?2:"es".equals(lang)?3:0;
        String[] small={"Schnellabruf","Quick refresh","Actualisation rapide","Actualización rápida"};
        String[] full={"Alle Katalogfeeds","All catalog feeds","Tous les flux du catalogue","Todos los canales del catálogo"};
        String[] msg={
            "Nur zur privaten, nichtkommerziellen Nutzung gemäß den Bedingungen der Quellen. Direkter Abruf per HTTPS. Die Anbieter sehen Ihre IP-Adresse. Standort, Suche und Merkliste bleiben auf Ihrem Gerät. Mobildaten können anfallen.",
            "Private, non-commercial use under publisher terms only. Direct HTTPS requests. They see your IP address. Your location, searches and reading list stay on your device. Mobile data charges may apply.",
            "Usage privé non commercial selon les conditions des éditeurs. Accès direct par HTTPS. Les éditeurs voient votre adresse IP. Position, recherches et favoris restent sur cet appareil. Des frais de données peuvent s’appliquer.",
            "Solo uso privado no comercial según las condiciones del editor. Acceso directo por HTTPS. Los editores ven su dirección IP. La ubicación, las búsquedas y los favoritos permanecen en su dispositivo. Pueden aplicarse tarifas de datos."};
        String[] once={"Diese Auswahl bis zum Schließen der App merken","Remember this selection until the app closes","Mémoriser ce choix pour cette session","Recordar esta selección durante esta sesión"};
        String[] go={"Jetzt abrufen","Refresh now","Actualiser","Actualizar"};
        String[] cancel={"Abbrechen","Cancel","Annuler","Cancelar"};
        android.widget.CheckBox remember=new android.widget.CheckBox(this);
        remember.setText(once[l]);
        AlertDialog.Builder prompt=new AlertDialog.Builder(this)
            .setTitle(ids==null?full[l]:small[l]+" · "+ids.size())
            .setMessage(msg[l])
            .setPositiveButton(go[l],(d,w)->{
                if(!foreground||snapshotBusy)return;
                approvedQuick=ids!=null&&remember.isChecked()?ids:null;
                refreshDirectFeeds(ids);
            }).setNegativeButton(cancel[l],null);
        if(ids!=null)prompt.setView(remember);
        prompt.show();
    }

    private void refreshDirectFeeds(java.util.Set<String> ids) {
        if(snapshotBusy||!foreground)return;
        snapshotBusy=true;
        final int seq=++directSequence;
        feedEvent(0,0,ids==null?0:ids.size(),0);
        new Thread(()->{
            try {
                JSONObject catalog;
                try(InputStream config=getAssets().open("politicsfeed/config/sources.json")){catalog=new JSONObject(new String(readSnapshot(config),StandardCharsets.UTF_8));}
                byte[] cachedEdition = newestCachedEdition();
                JSONObject previous = cachedEdition == null ? null : SnapshotValidator.validate(cachedEdition);
                if(previous==null)try(InputStream input=getAssets().open("politicsfeed/data/news.json")){previous=SnapshotValidator.validate(readSnapshot(input));}catch(Exception ignored){}
                JSONObject next=NativeFeedRefresh.refresh(catalog,previous,ids,(done,total)->{
                    if(done!=total&&done%Math.max(1,total/40)!=0)return;
                    runOnUiThread(()->{
                        if(seq==directSequence&&snapshotBusy)feedEvent(0,done,total,0);
                    });
                });
                int total=next.getJSONObject("refresh").getInt("attempted");
                int ok=next.getJSONObject("refresh").getInt("succeeded");
                boolean changed=storeSnapshot(next.toString().getBytes(StandardCharsets.UTF_8));
                runOnUiThread(()->{
                    directSequence++;
                    snapshotBusy=false;
                    if(!foreground&&changed)reloadOnResume=true;
                    else feedEvent(changed?1:2,total,total,ok);
                });
            }catch(Exception failure){
                runOnUiThread(()->{directSequence++;snapshotBusy=false;feedEvent(3,0,0,0);});
            }
        },"politicsfeed-direct-feeds").start();
    }

    private SharedPreferences syncPreferences() {
        return getSharedPreferences(SYNC_PREFS, MODE_PRIVATE);
    }

    private void disableAutoSync() {
        syncPreferences().edit().clear().apply();
        Toast.makeText(this, "Automatischer Nachrichten-Abgleich deaktiviert", Toast.LENGTH_SHORT).show();
    }

    private void confirmAutoSync() {
        if (BuildConfig.SNAPSHOT_URL.isEmpty()) {
            new AlertDialog.Builder(this).setTitle("Automatischer Abgleich nicht verfügbar")
                .setMessage("In dieser privaten Test-APK wurde noch kein genehmigter HTTPS-Snapshot-Endpunkt hinterlegt. Es wird nichts im Hintergrund abgerufen.")
                .setPositiveButton("OK", null).show();
            return;
        }
        if (syncPreferences().getBoolean("enabled", false)) {
            new AlertDialog.Builder(this).setTitle("Automatischer Abgleich ist aktiviert")
                .setMessage("Alle frühestens 30 Minuten erfolgt bei geöffneter App oder beim Zurückwechseln ein Abgleich. Kein Android-Hintergrunddienst.")
                .setPositiveButton("Deaktivieren", (dialog, which) -> disableAutoSync())
                .setNegativeButton("Beibehalten", null).show();
            return;
        }
        new AlertDialog.Builder(this).setTitle("Nachrichten im Vordergrund aktualisieren?")
            .setMessage("Du aktivierst den optionalen HTTPS-Abruf von " + BuildConfig.SNAPSHOT_URL
                + ". Der Server sieht dabei Ihre IP-Adresse und Zeitpunkt des Abrufs. Keine Standortdaten, Suchbegriffe oder politischen Einstellungen werden übertragen. "
                + "Die App prüft bei Verwendung frühestens alle 30 Minuten; bei geschlossener App erfolgt kein regelmäßiger Hintergrundabruf. "
                + "Dies kann mobiles Datenvolumen verwenden. Jederzeit hier deaktivierbar.")
            .setPositiveButton("Aktivieren", (dialog, which) -> {
                syncPreferences().edit().putBoolean("enabled", true).remove("last_attempt").apply();
                checkAutoSyncDue();
            })
            .setNegativeButton("Abbrechen", null).show();
    }

    private void checkAutoSyncDue() {
        if (!foreground || snapshotBusy || BuildConfig.SNAPSHOT_URL.isEmpty()) return;
        SharedPreferences preferences = syncPreferences();
        if (!preferences.getBoolean("enabled", false)) return;
        long now = System.currentTimeMillis();
        long last = preferences.getLong("last_attempt", 0);
        // Never hammer a provider after errors, clock resets, resume or rotation.
        if (last > 0 && (last >= now || now - last < FOREGROUND_REFRESH_MS)) return;
        refreshSnapshot(false);
    }

    @Override protected void onResume() {
        super.onResume();
        foreground = true;
        if (reloadOnResume && webView != null) {
            reloadOnResume = false;
            webView.reload();
        }
        mainHandler.removeCallbacks(foregroundRefreshCheck);
        mainHandler.postDelayed(foregroundRefreshCheck, FOREGROUND_REFRESH_MS);
        checkAutoSyncDue();
    }

    @Override protected void onPause() {
        foreground = false;
        mainHandler.removeCallbacks(foregroundRefreshCheck);
        super.onPause();
    }

    private byte[] readSnapshot(InputStream stream) throws IOException {
        ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buffer=new byte[8192];int n;
        while((n=stream.read(buffer))!=-1){if(out.size()+n>SnapshotValidator.MAX_BYTES)throw new IOException("Snapshot zu groß");out.write(buffer,0,n);}return out.toByteArray();
    }

    // A prior Lab install may have an older (or damaged) cache. Keep a newer,
    // validated on-device edition, and let the asset loader serve the APK otherwise.
    private byte[] newestCachedEdition() {
        File cached = new File(getFilesDir(), "news-snapshot.json");
        if (!cached.exists()) return null;
        try (InputStream input = new AtomicFile(cached).openRead()) {
            byte[] data = readSnapshot(input);
            JSONObject candidate = SnapshotValidator.validate(data);
            try (InputStream embedded = getAssets().open("politicsfeed/data/news.json")) {
                JSONObject bundled = SnapshotValidator.validate(readSnapshot(embedded));
                if (!SnapshotValidator.isNewer(candidate, bundled)) return null;
            } catch (Exception invalidEmbedded) { /* serve the valid cached edition */ }
            return data;
        } catch (Exception invalidCache) { return null; }
    }

    private boolean storeSnapshot(byte[] bytes) throws Exception {
        JSONObject candidate = SnapshotValidator.validate(bytes);
        File cached = new File(getFilesDir(), "news-snapshot.json");
        AtomicFile file = new AtomicFile(cached);

        // A downloaded old/duplicate snapshot cannot overwrite a newer bundled
        // or already cached one; the user's last-good snapshot stays intact.
        try(InputStream embedded = getAssets().open("politicsfeed/data/news.json")) {
            JSONObject bundled = SnapshotValidator.validate(readSnapshot(embedded));
            if(!SnapshotValidator.isNewer(candidate, bundled)) return false;
        } catch(Exception invalidEmbedded) {
            // An offline bundle made during an all-source outage must not
            // permanently block recovery with a newer, valid online snapshot.
        }
        if (cached.exists()) {
            try(InputStream prior = file.openRead()) {
                JSONObject previous = SnapshotValidator.validate(readSnapshot(prior));
                if(!SnapshotValidator.isNewer(candidate, previous)) return false;
            } catch(Exception invalidCache) {
                // Corrupt former cache is recoverable; the new data is validated.
            }
        }

        FileOutputStream out = null;
        try {out = file.startWrite();out.write(bytes);file.finishWrite(out);}
        catch(IOException error) {if(out != null)file.failWrite(out);throw error;}
        return true;
    }

    private void finishSnapshot(boolean success, boolean changed, boolean showToast) {
        runOnUiThread(() -> {
            snapshotBusy = false;
            if(isFinishing() || isDestroyed())return;
            if(showToast)Toast.makeText(this,
                success ? (changed ? "Nachrichten-Snapshot aktualisiert" : "Snapshot bereits aktuell oder neuer vorhanden")
                        : "Abgleich fehlgeschlagen. Der bisherige Snapshot bleibt verfügbar.",
                Toast.LENGTH_LONG).show();
            if (success && changed && webView != null) {
                if (foreground) webView.evaluateJavascript("if(typeof refreshNewsSnapshot==='function')refreshNewsSnapshot({nativeStored:true});",null);
                else reloadOnResume = true;
            }
        });
    }

    private void refreshSnapshot() {refreshSnapshot(true);}

    private void refreshSnapshot(boolean showToast) {
        if(snapshotBusy || BuildConfig.SNAPSHOT_URL.isEmpty())return;
        snapshotBusy=true;
        getSharedPreferences(SYNC_PREFS, MODE_PRIVATE).edit()
            .putLong("last_attempt", System.currentTimeMillis()).apply();
        new Thread(() -> {
            boolean success=false, changed=false;
            HttpURLConnection connection=null;
            try {
                URL url=new URL(BuildConfig.SNAPSHOT_URL);
                if(!"https".equals(url.getProtocol()) || url.getUserInfo()!=null)
                    throw new IOException("HTTPS required");
                connection=(HttpURLConnection)url.openConnection();
                connection.setInstanceFollowRedirects(false);
                connection.setConnectTimeout(12000);
                connection.setReadTimeout(15000);
                connection.setRequestProperty("Accept","application/json");
                if(connection.getResponseCode()!=200)throw new IOException("No valid snapshot response");
                // The downloader has a hard byte limit; 3xx never follows to a new host.
                try(InputStream in=connection.getInputStream()) {
                    changed=storeSnapshot(readSnapshot(in));
                }
                success=true;
            }catch(Exception ignored){/* last-good cache always retained */}
            finally {
                if(connection!=null)connection.disconnect();
                finishSnapshot(success,changed,showToast);
            }
        },"politicsfeed-snapshot").start();
    }

    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data) {
        super.onActivityResult(requestCode,resultCode,data);
        if(requestCode==CHECK_LAB_FILE){
            if(resultCode==RESULT_OK&&data!=null&&data.getData()!=null)inspectLabFile(data.getData());
            return;
        }
        if(requestCode==CHOOSE_WEB_FILE) {
            if(pendingFileCallback!=null){pendingFileCallback.onReceiveValue(resultCode==RESULT_OK&&data!=null&&data.getData()!=null?new Uri[]{data.getData()}:null);pendingFileCallback=null;}
            return;
        }
        if(requestCode==EXPORT_SETTINGS) {
            byte[] bytes=pendingSettingsExport;pendingSettingsExport=null;
            if(resultCode!=RESULT_OK||data==null||data.getData()==null||bytes==null)return;
            try(OutputStream out=getContentResolver().openOutputStream(data.getData())) {
                if(out==null)throw new IOException("Keine Zieldatei");out.write(bytes);out.flush();
                Toast.makeText(this,"Einstellungen exportiert",Toast.LENGTH_LONG).show();
            }catch(IOException e){Toast.makeText(this,"Export fehlgeschlagen",Toast.LENGTH_LONG).show();}
            return;
        }
        if(requestCode!=IMPORT_SNAPSHOT||resultCode!=RESULT_OK||data==null||data.getData()==null||snapshotBusy)return;
        final Uri uri=data.getData();snapshotBusy=true;
        new Thread(()->{boolean success=false, changed=false;
            try(InputStream in=getContentResolver().openInputStream(uri)){
                if(in==null)throw new IOException("Keine Datei");
                changed=storeSnapshot(readSnapshot(in));success=true;
            }catch(Exception ignored){}finally{finishSnapshot(success,changed,true);}
        },"politicsfeed-import").start();
    }

    private static boolean isPackagedAppUrl(Uri uri) {
        return uri != null && "https".equals(uri.getScheme())
            && ASSET_HOST.equals(uri.getHost())
            && uri.getPath() != null
            && uri.getPath().startsWith(ASSET_ROOT);
    }

    private static final int CHECK_LAB_FILE=81;
    private volatile boolean checkingPrivateRelease;
    private String tr(String de,String en,String fr,String es){
        switch(java.util.Locale.getDefault().getLanguage()){
            case "de":return de;
            case "fr":return fr;
            case "es":return es;
            default:return en;
        }
    }

    private void privateCheck() {
        if(checkingPrivateRelease)return;
        android.widget.EditText field=new android.widget.EditText(this);
        field.setSingleLine(true);
        field.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD);
        field.setImportantForAutofill(android.view.View.IMPORTANT_FOR_AUTOFILL_NO);
        field.setSaveEnabled(false);
        field.setImeOptions(android.view.inputmethod.EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING);
        field.setFilters(new android.text.InputFilter[]{new android.text.InputFilter.LengthFilter(240)});
        field.setHint("github_pat_…");
        AlertDialog prompt=new AlertDialog.Builder(this)
            .setTitle("GitHub · chekento/politicsfeed")
            .setMessage(tr("Optional für das private Repository. Verwenden Sie nur einen kurz gültigen GitHub-Token mit Leserecht für Inhalte dieses Repositorys. Er wird einmalig an api.github.com gesendet und nicht gespeichert. Kein Passwort eingeben.",
              "Optional for the private repository. Use a short-lived fine-grained GitHub token with Contents read access to this repository only. It goes to api.github.com once and is not stored. Do not enter a password.",
              "Facultatif. Utilisez un jeton GitHub de courte durée avec accès en lecture au contenu de ce seul dépôt. Il est envoyé une fois à api.github.com et jamais enregistré. Aucun mot de passe.",
              "Opcional. Use un token de GitHub de corta duración con permiso de lectura del contenido de este repositorio solamente. Se envía una vez a api.github.com y no se guarda. No introduzca contraseñas."))
            .setView(field)
            .setNegativeButton(android.R.string.cancel,null)
            .setPositiveButton(tr("Prüfen","Check","Vérifier","Comprobar"),(dialog,which)->{
                final String token=field.getText().toString().trim();
                field.getText().clear();
                checkingPrivateRelease=true;
                notifyLookup("busy");
                new Thread(()->{
                    String result;
                    try{result=LabReleases.lookup(token);}catch(Exception failed){result="unavailable";}
                    final String safe=result;
                    checkingPrivateRelease=false;
                    runOnUiThread(()->notifyLookup(safe));
                },"pf-release-metadata").start();
            }).create();
        prompt.setOnDismissListener(dialog->field.getText().clear());
        prompt.getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE);
        prompt.show();
    }

    private void notifyLookup(String result){
        if(!isFinishing()&&!isDestroyed()&&webView!=null){
            webView.evaluateJavascript("window.PoliticsUX?.privateResult("+JSONObject.quote(result)+")",null);
        }
    }

    private void chooseLabFile(){
        Intent choose=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE);
        choose.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/vnd.android.package-archive","application/octet-stream"});
        try{ startActivityForResult(choose,CHECK_LAB_FILE); }
        catch(ActivityNotFoundException e){Toast.makeText(this,tr("Keine Dateiauswahl verfügbar","No file picker","Sélecteur indisponible","Selector no disponible"),Toast.LENGTH_LONG).show();}
    }

    @SuppressWarnings("deprecation")
    private void inspectLabFile(Uri uri){
        if(!"content".equals(uri.getScheme()))return;
        new Thread(()->{
            File tmp=null;
            String verdict=tr("Keine passende Lab-APK oder abweichendes Zertifikat.","Invalid Lab APK or different certificate.","APK non compatible ou certificat différent.","APK no compatible o certificado distinto.");
            try{
                tmp=File.createTempFile("lab-inspect-",".apk",getCacheDir());
                java.security.MessageDigest md=java.security.MessageDigest.getInstance("SHA-256");
                try(InputStream input=getContentResolver().openInputStream(uri);FileOutputStream out=new FileOutputStream(tmp)){
                    byte[] buf=new byte[32768];int n,total=0;
                    while((n=input.read(buf))!=-1){
                        if((total+=n)>100*1024*1024)throw new IOException();
                        md.update(buf,0,n);out.write(buf,0,n);
                    }
                }
                PackageManager pm=getPackageManager();
                android.content.pm.PackageInfo from=pm.getPackageArchiveInfo(tmp.getAbsolutePath(),PackageManager.GET_SIGNATURES);
                android.content.pm.PackageInfo here=pm.getPackageInfo(getPackageName(),PackageManager.GET_SIGNATURES);
                if(from!=null&&getPackageName().equals(from.packageName)&&from.signatures!=null&&from.signatures.length==1
                    &&java.util.Arrays.equals(here.signatures,from.signatures)&&from.versionName!=null&&from.versionName.matches("[0-9.]+-lab")){
                    StringBuilder hash=new StringBuilder();for(byte b:md.digest())hash.append(String.format(java.util.Locale.ROOT,"%02x",b&255));
                    verdict=from.versionName+"\n"+tr("Paket und Zertifikat stimmen überein.","Package and certificate match.","Paquet et certificat identiques.","Paquete y certificado coinciden.")+
                        "\n"+(from.versionCode>here.versionCode?tr("Neuere Version","Newer version","Version plus récente","Versión más reciente"):
                        tr("Gleiche oder ältere Version","Same or older version","Version identique ou antérieure","Versión igual o anterior"))+
                        "\n\nSHA-256\n"+hash+"\n\n"+tr("Diese Prüfung installiert nichts und ist kein Virenscan.","No installation or malware scan is performed.","Aucune installation ni analyse antivirus.","Sin instalación ni análisis antivirus.");
                }
            }catch(Exception ignored){/* Reject unreadable or malformed packages. */}
            finally{ if(tmp!=null)tmp.delete(); }
            final String message=verdict;
            runOnUiThread(()->{if(!isFinishing()&&!isDestroyed())new AlertDialog.Builder(this).setTitle("PoliticsFeed Lab · APK").setMessage(message).setPositiveButton(android.R.string.ok,null).show();});
        },"pf-local-package-check").start();
    }

    private void openExternal(Uri uri) {
        if (uri == null) return;
        final String scheme = uri.getScheme();
        if (!"https".equals(scheme) && !"http".equals(scheme)) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri)
                .addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException ignored) {
            // External source is optional; do not redirect private app data.
        }
    }

    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == LOCATION_REQUEST && pendingLocationCallback != null) {
            boolean allowed = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            pendingLocationCallback.invoke(pendingLocationOrigin, allowed, false);
            pendingLocationCallback = null;
            pendingLocationOrigin = null;
        }
    }

    @Override protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override public void onBackPressed() {
        if(webView==null){super.onBackPressed();return;}
        webView.evaluateJavascript("Boolean(window.PoliticsUX?.closeTop())", result->{
            if(!"true".equals(result)&&!isFinishing()&&!isDestroyed()){
                if(webView.canGoBack())webView.goBack();else MainActivity.super.onBackPressed();
            }
        });
    }

    @Override protected void onDestroy() {
        mainHandler.removeCallbacks(foregroundRefreshCheck);
        if(pendingFileCallback!=null){pendingFileCallback.onReceiveValue(null);pendingFileCallback=null;}
        pendingSettingsExport=null;
        userFeedResults.clear();
        if(headlineTranslator!=null)headlineTranslator.close();
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}


