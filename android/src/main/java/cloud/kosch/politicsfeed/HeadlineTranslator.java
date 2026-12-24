package cloud.kosch.politicsfeed;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.webkit.WebView;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.common.model.RemoteModelManager;
import com.google.mlkit.nl.languageid.LanguageIdentification;
import com.google.mlkit.nl.languageid.LanguageIdentifier;
import com.google.mlkit.nl.translate.TranslateLanguage;
import com.google.mlkit.nl.translate.TranslateRemoteModel;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Collections;
import java.util.Set;
import java.util.function.BooleanSupplier;

/** Restricted, asynchronous messages from the packaged top frame only.
 * No cloud text endpoint. One translation client at a time keeps RAM bounded.
 * Model downloads require Wi-Fi and a request from the reading mode. */
final class HeadlineTranslator implements AutoCloseable {
    private static final String ORIGIN="https://appassets.androidplatform.net";
    private final Context context;
    private LanguageIdentifier detector;
    private Translator client;
    private String pair="";
    private boolean closed,working;
    private int sequence;

    HeadlineTranslator(WebView view, BooleanSupplier visible) {
        context=view.getContext().getApplicationContext();
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return;
        WebViewCompat.addWebMessageListener(view,"PoliticsReader",Collections.singleton(ORIGIN),
            (webView,message,origin,main,reply) -> {
                if (!main || closed || !ORIGIN.equals(origin.toString())) return;
                String raw;
                try {raw=message.getData();}catch(RuntimeException invalid){return;}
                if(raw==null||raw.length()>5000)return;
                try {
                    JSONObject msg=new JSONObject(raw);
                    int id=msg.getInt("id");
                    if(id<=0)return;
                    if(!visible.getAsBoolean()){send(reply,id,"paused","","");return;}
                    String op=msg.optString("op","");
                    if ("status".equals(op)) {status(reply,id);return;}
                    if ("reset".equals(op)){release();send(reply,id,"ok","","");return;}
                    if(working){send(reply,id,"busy","","");return;}
                    String target=language(msg.optString("target",""));
                    if(target==null){send(reply,id,"unsupported","","");return;}
                    if("remove".equals(op)){remove(reply,id,target);return;}
                    String text=msg.optString("text","").trim();
                    if(!"translate".equals(op)||text.length()>600||text.isEmpty()||text.indexOf('\0')>=0){
                        send(reply,id,"invalid","","");return;
                    }
                    int token=++sequence;
                    working=true;
                    String hint=language(msg.optString("hint",""));
                    if(detector==null)detector=LanguageIdentification.getClient();
                    detector.identifyLanguage(text).addOnCompleteListener(result->{
                        if(!valid(token))return;
                        String source=result.isSuccessful()?language(result.getResult()):null;
                        if(source==null&&(!result.isSuccessful()||"und".equals(result.getResult())))source=hint;
                        if(source==null){finish(reply,id,"unsupported","","");return;}
                        if(source.equals(target)){finish(reply,id,"same",source,"");return;}
                        if(!visible.getAsBoolean()){finish(reply,id,"paused",source,"");return;}
                        try{translate(token,reply,id,text,source,target,visible);}
                        catch(RuntimeException e){finish(reply,id,"failed",source,"");}
                    });
                } catch(Exception e) {
                    release();
                    try{send(reply,new JSONObject(raw).optInt("id",0),"failed","","");}catch(Exception ignored){}
                }
            });
    }
    private static String language(String code){
        if(code==null||!code.matches("[a-zA-Z]{2,3}([_-][a-zA-Z]{2,8})?"))return null;
        if(code.equals("nb")||code.equals("nn"))code="no";
        if(code.equals("und"))return null;
        return TranslateLanguage.fromLanguageTag(code);
    }
    private boolean wifi(){
        ConnectivityManager cm=(ConnectivityManager)context.getSystemService(Context.CONNECTIVITY_SERVICE);
        if(cm==null)return false;
        NetworkCapabilities caps=cm.getNetworkCapabilities(cm.getActiveNetwork());
        return caps!=null&&caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
            &&caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
    }
    private boolean valid(int token){return !closed&&sequence==token;}
    private void translate(int token,JavaScriptReplyProxy reply,int id,String text,String from,String to,BooleanSupplier visible){
        String key=from+":"+to;
        if(!pair.equals(key)||client==null) {
            if(client!=null)client.close();
            client=null;pair="";
            client=Translation.getClient(new TranslatorOptions.Builder().setSourceLanguage(from).setTargetLanguage(to).build());
            pair=key;
        }
        final Translator translator=client;
        RemoteModelManager.getInstance().getDownloadedModels(TranslateRemoteModel.class).addOnCompleteListener(result->{
            if(!valid(token))return;
            boolean haveFrom=from.equals("en"),haveTo=to.equals("en");
            if(result.isSuccessful())for(TranslateRemoteModel m:result.getResult()){
                haveFrom|=m.getLanguage().equals(from);haveTo|=m.getLanguage().equals(to);
            }
            if(haveFrom&&haveTo){run(token,reply,id,translator,text,from);return;}
            if(!visible.getAsBoolean()||!wifi()){finish(reply,id,"wifi",from,"");return;}
            send(reply,id,"download",from,"");
            translator.downloadModelIfNeeded(new DownloadConditions.Builder().requireWifi().build())
                .addOnCompleteListener(ready->{
                    if(!valid(token))return;
                    if(!ready.isSuccessful()){finish(reply,id,"model",from,"");return;}
                    if(!visible.getAsBoolean()){finish(reply,id,"paused",from,"");return;}
                    run(token,reply,id,translator,text,from);
                });
        });
    }
    private void run(int token,JavaScriptReplyProxy reply,int id,Translator t,String text,String from){
        t.translate(text).addOnCompleteListener(done->{
            if(!valid(token))return;
            if(!done.isSuccessful()||done.getResult()==null||done.getResult().trim().isEmpty()){
                finish(reply,id,"failed",from,"");return;
            }
            finish(reply,id,"translated",from,done.getResult());
        });
    }
    private void status(JavaScriptReplyProxy reply,int id){
        RemoteModelManager.getInstance().getDownloadedModels(TranslateRemoteModel.class).addOnCompleteListener(task->{
            if(closed)return;
            JSONArray list=new JSONArray();
            if(task.isSuccessful())for(TranslateRemoteModel m:task.getResult())list.put(m.getLanguage());
            send(reply,id,task.isSuccessful()?"models":"failed","",list.toString());
        });
    }
    private void remove(JavaScriptReplyProxy reply,int id,String code){
        release();
        RemoteModelManager.getInstance().deleteDownloadedModel(new TranslateRemoteModel.Builder(code).build())
            .addOnCompleteListener(task->send(reply,id,task.isSuccessful()?"removed":"failed",code,""));
    }
    private void send(JavaScriptReplyProxy reply,int id,String status,String from,String text){
        if(closed)return;
        try{
            reply.postMessage(new JSONObject().put("id",id).put("status",status).put("source",from)
                .put("text",text).toString());
        }catch(Exception ignored){/* activity or document went away */}
    }
    private void finish(JavaScriptReplyProxy reply,int id,String status,String from,String text){
        working=false;send(reply,id,status,from,text);
    }
    private void release(){
        sequence++;working=false;pair="";
        if(client!=null){client.close();client=null;}
        if(detector!=null){detector.close();detector=null;}
    }
    @Override public void close(){closed=true;release();}
}
