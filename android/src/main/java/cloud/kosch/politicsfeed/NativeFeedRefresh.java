package cloud.kosch.politicsfeed;

import org.json.JSONArray;
import org.json.JSONObject;
import org.xml.sax.Attributes;
import org.xml.sax.InputSource;
import org.xml.sax.SAXException;
import org.xml.sax.helpers.DefaultHandler;
import javax.xml.parsers.SAXParserFactory;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.*;

/** Explicit foreground refresh of bundled, curated feeds. No user URLs or WebView bridge. */
public final class NativeFeedRefresh {
    static final int MAX_FEED_BYTES = 1_500_000, PER_SOURCE = 35, MAX_ARTICLES = 1500;
    interface Transport { byte[] read(JSONObject source) throws Exception; }
    private NativeFeedRefresh() {}

    static boolean allowed(String value, JSONObject source, String hostsKey) {
        try {
            URI uri = new URI(value);
            String host = uri.getHost();
            if (!"https".equalsIgnoreCase(uri.getScheme()) || host == null || uri.getUserInfo() != null
                    || (uri.getPort() != -1 && uri.getPort() != 443)) return false;
            JSONArray hosts = source.optJSONArray(hostsKey);
            if (hosts == null) hosts = new JSONArray().put(source.getString("site"));
            for (int i=0;i<hosts.length();i++) {
                String accepted=hosts.getString(i).toLowerCase(Locale.ROOT);
                if (host.equalsIgnoreCase(accepted) || host.toLowerCase(Locale.ROOT).endsWith("."+accepted)) return true;
            }
        } catch (Exception ignored) { }
        return false;
    }

    static byte[] download(JSONObject source) throws Exception {
        String target = source.getString("url");
        long deadline=System.nanoTime()+TimeUnit.SECONDS.toNanos(35);
        for(int redirects=0;redirects<=3;redirects++) {
            if (!allowed(target,source,"feed_hosts") || System.nanoTime()>deadline) throw new IOException("Blocked feed target");
            HttpURLConnection connection=(HttpURLConnection)new URL(target).openConnection();
            connection.setUseCaches(false);
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(10000);connection.setReadTimeout(10000);
            connection.setRequestProperty("User-Agent","PoliticsFeed/0.1.59-lab (+https://kosch.cloud)");
            connection.setRequestProperty("Accept","aw-polls".equals(source.optString("format"))?"application/json":"application/rss+xml, application/atom+xml, application/xml, text/xml");
            try {
                int code=connection.getResponseCode();
                if(code==301||code==302||code==303||code==307||code==308){
                    String location=connection.getHeaderField("Location");
                    if(location==null)throw new IOException("Missing redirect target");
                    target=new URI(target).resolve(location).toString();continue;
                }
                if(code!=200)throw new IOException("HTTP "+code);
                if(connection.getContentLengthLong()>MAX_FEED_BYTES)throw new IOException("Feed size limit");
                try(InputStream input=connection.getInputStream();ByteArrayOutputStream output=new ByteArrayOutputStream()) {
                    byte[] buffer=new byte[8192];int n;
                    while((n=input.read(buffer))!=-1){if(output.size()+n>MAX_FEED_BYTES||System.nanoTime()>deadline)throw new IOException("Feed limit");output.write(buffer,0,n);}
                    return output.toByteArray();
                }
            } finally {connection.disconnect();}
        }
        throw new IOException("Too many redirects");
    }

    static String date(String raw, Instant now) {
        if(raw==null||raw.isBlank())return null;
        Instant instant;
        try {instant=Instant.parse(raw.trim());}
        catch(Exception first){try{instant=OffsetDateTime.parse(raw.trim()).toInstant();}
            catch(Exception second){try{instant=ZonedDateTime.parse(raw.trim(),DateTimeFormatter.RFC_1123_DATE_TIME).toInstant();}catch(Exception third){return null;}}}
        return instant.isAfter(now.plusSeconds(300))?null:instant.toString();
    }
    static String hash(String value) throws Exception {
        byte[] digest=MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));StringBuilder out=new StringBuilder();
        for(int i=0;i<12;i++)out.append(String.format(Locale.ROOT,"%02x",digest[i]));return out.toString();
    }

    // CC0 poll metadata only. Never copy biographies, texts or questions.
    static JSONArray polls(byte[] bytes, JSONObject source, Instant now) throws Exception {
        JSONArray data = new JSONObject(new String(bytes,StandardCharsets.UTF_8)).getJSONArray("data");
        JSONArray out = new JSONArray();
        Set<String> seen = new HashSet<>();
        for (int i=0; i<data.length() && out.length()<PER_SOURCE; i++) {
            JSONObject item = data.optJSONObject(i);
            if (item==null) continue;
            String href = item.optString("abgeordnetenwatch_url","")
                .replace("https://api.abgeordnetenwatch.de/","https://www.abgeordnetenwatch.de/");
            if (!allowed(href,source,"link_hosts") || !href.contains("/abstimmungen/") || href.length()>1200) continue;
            LocalDate day;
            try { day=LocalDate.parse(item.optString("field_poll_date","")); }
            catch(DateTimeException invalid){ continue; }
            if (day.isAfter(now.atZone(ZoneOffset.UTC).toLocalDate())) continue;
            JSONObject term = item.optJSONObject("field_legislature");
            String label = item.optString("label","").trim();
            if (label.isEmpty() || !seen.add(href)) continue;
            String title = (term==null?"Abstimmung":term.optString("label","Abstimmung"))+" · "+label;
            out.put(new JSONObject().put("id",hash(href)).put("title",title.substring(0,Math.min(title.length(),240)))
                .put("url",href).put("source_id",source.getString("id")).put("source_name",source.getString("name"))
                .put("type",source.getString("type")).put("country","DE").put("region","DE").put("stale",false)
                .put("published_at",day+"T00:00:00Z").put("geo_mentions",new JSONArray()));
        }
        if(out.length()==0) throw new IOException("No safe polls");
        return out;
    }

    static JSONArray parse(byte[] bytes, JSONObject source, Instant now) throws Exception {
        if(bytes==null||bytes.length==0||bytes.length>MAX_FEED_BYTES)throw new IOException("Feed size limit");
        if ("aw-polls".equals(source.optString("format"))) return polls(bytes,source,now);
        // Reject DTD/entities before handing bytes to any platform XML parser.
        // NUL rejects UTF-16/32 encodings that could hide declaration tokens.
        String raw=new String(bytes,StandardCharsets.ISO_8859_1);
        if(raw.indexOf('\0')>=0||raw.toUpperCase(Locale.ROOT).contains("<!DOCTYPE")||raw.toUpperCase(Locale.ROOT).contains("<!ENTITY"))throw new SAXException("Document declarations prohibited");
        JSONArray records=new JSONArray();Set<String> seen=new HashSet<>();
        boolean preserveTitles=source.optBoolean("preserve_titles");
        SAXParserFactory factory=SAXParserFactory.newInstance();factory.setNamespaceAware(true);
        DefaultHandler handler=new DefaultHandler(){
            int depth=0,itemDepth=-1,fieldDepth=-1;boolean validRoot=false;String field="",title="",link="",published="",updated="";StringBuilder content=new StringBuilder();
            @Override public InputSource resolveEntity(String publicId,String systemId) throws SAXException {throw new SAXException("External entities prohibited");}
            @Override public void startElement(String uri,String local,String q,Attributes attributes)throws SAXException {
                depth++;String name=local.isEmpty()?q:local;
                if(depth==1){validRoot=name.equals("rss")||name.equals("feed")||name.equals("RDF");if(!validRoot)throw new SAXException("Not RSS/Atom/RDF");}
                if(itemDepth<0&&(name.equals("item")||name.equals("entry"))){itemDepth=depth;title="";link="";published="";updated="";return;}
                if(itemDepth>0&&depth==itemDepth+1&&Arrays.asList("title","link","pubDate","published","updated","date").contains(name)) {
                    field=name;fieldDepth=depth;content.setLength(0);
                    if(name.equals("link")){String href=attributes.getValue("href"),rel=attributes.getValue("rel");if(href!=null&&(rel==null||rel.equals("alternate")))link=href;}
                }
            }
            @Override public void characters(char[] ch,int start,int length)throws SAXException{if(fieldDepth>0){if(content.length()+length>20000)throw new SAXException("Metadata field limit");content.append(ch,start,length);}}
            @Override public void endElement(String uri,String local,String q)throws SAXException{
                String name=local.isEmpty()?q:local;
                if(depth==fieldDepth){String value=field.equals("title")&&preserveTitles
                        ?content.toString().strip()
                        :content.toString().replaceAll("<[^>]*>"," ").replaceAll("\\s+"," ").trim();
                    switch(field){case "title":title=value;break;case "link":if(link.isEmpty())link=value;break;case "pubDate":case "published":case "date":published=value;break;case "updated":updated=value;break;default:break;}fieldDepth=-1;field="";}
                if(depth==itemDepth&&(name.equals("item")||name.equals("entry"))){
                    try {if(records.length()<PER_SOURCE&&!title.isBlank()&&!link.isBlank()&&(!preserveTitles||title.length()<=240)) {
                        String url;
                        try {url=new URI(source.getString("url")).resolve(new URI(link.replace(" ","%20"))).toASCIIString();}
                        catch(URISyntaxException invalidLink){itemDepth=-1;fieldDepth=-1;depth--;return;}
                        String publishedAt=date(published.isEmpty()?updated:published,now);
                        if(allowed(url,source,"link_hosts")&&seen.add(url))records.put(new JSONObject().put("id",hash(url)).put("title",title.substring(0,Math.min(240,title.length())))
                            .put("url",url).put("source_id",source.getString("id")).put("source_name",source.getString("name")).put("type",source.getString("type"))
                            .put("country",source.getString("country")).put("region",source.getString("region")).put("stale",false)
                            .put("published_at",publishedAt==null?JSONObject.NULL:publishedAt)
                            .put("geo_mentions",new JSONArray()));
                    }} catch(Exception error){throw new SAXException("Invalid feed metadata",error);}itemDepth=-1;fieldDepth=-1;
                }depth--;
            }
        };
        factory.newSAXParser().parse(new ByteArrayInputStream(bytes),handler);
        if(records.length()==0)throw new SAXException("No safe feed metadata");return records;
    }

    static List<JSONObject> snapshotArticles(List<JSONObject> articles, int limit) {
        articles.sort(Comparator.comparing((JSONObject article)->article.optString("published_at","")).reversed());
        if (articles.size() <= limit) return articles;
        Set<String> countries=new HashSet<>(), reserved=new HashSet<>();
        for (JSONObject article:articles) {
            if (reserved.size() == limit) break;
            String country=article.optString("country");
            if (!article.optBoolean("stale") && country.matches("[A-Z]{2}")
                    && country.equals(article.optString("region")) && countries.add(country)) {
                reserved.add(article.optString("id"));
            }
        }
        // Preserve the newest item of each contributing feed once national
        // coverage has been secured, even on a busy parliamentary sitting day.
        Set<String> feeds = new HashSet<>();
        for (JSONObject article : articles) {
            if (reserved.size() >= limit) break;
            String source = article.optString("source_id");
            if (!article.optBoolean("stale") && !source.isEmpty() && feeds.add(source))
                reserved.add(article.optString("id"));
        }
        // Supplement thin country samples with recent dated titles. Preserve
        // national and feed reservations, chronological output and the cap.
        if (limit >= 1200) {
            Map<String,Integer> byCountry=new HashMap<>();
            Instant cutoff=null;
            for (JSONObject article:articles) {
                if (reserved.size()>=limit) break;
                String code=article.optString("country");
                if (article.optBoolean("stale") || !code.matches("[A-Z]{2}")) continue;
                Instant date;
                try { date=Instant.parse(article.optString("published_at","")); }
                catch (DateTimeException ignored) { continue; }
                if (cutoff==null) cutoff=date.minus(Duration.ofDays(7));
                if (date.isBefore(cutoff)) continue;
                int count=byCountry.getOrDefault(code,0);
                if (count<12) {
                    byCountry.put(code,count+1);
                    reserved.add(article.optString("id"));
                }
            }
        }
        List<JSONObject> selected=new ArrayList<>(limit);
        int remaining=limit-reserved.size();
        for (JSONObject article:articles) {
            if (reserved.contains(article.optString("id"))) {
                selected.add(article);
            } else if (remaining > 0) {
                selected.add(article);
                remaining--;
            }
        }
        return selected;
    }

    static JSONObject collect(JSONArray sources, JSONObject previous, Instant now, Transport transport)throws Exception{
        return collect(sources,previous,now,transport,null,(completed,total)->{});
    }

    interface Progress { void step(int completed,int total); }

    // Only catalog IDs may cross the app boundary. An invalid or empty selection
    // must never turn a small request into a full download.
    static Set<String> selection(String ids){
        if(ids==null)return null;
        if(ids.length()>1092)throw new IllegalArgumentException("Feed limit");
        Set<String> result=new LinkedHashSet<>();
        for(String id:ids.split(",",-1)){
            if(!id.matches("[a-z0-9._-]{2,90}")||!result.add(id)||result.size()>12)
                throw new IllegalArgumentException("Invalid selection");
        }
        return result;
    }

    static JSONObject collect(JSONArray catalog, JSONObject previous, Instant now, Transport transport,
                              Set<String> requested, Progress progress)throws Exception{
        if(catalog.length()>640)throw new IllegalArgumentException("Source limit");
        JSONArray sources=new JSONArray();
        int count=0;
        for(int i=0;i<catalog.length();i++){
            JSONObject source=catalog.getJSONObject(i);
            boolean enabled=source.optBoolean("enabled");
            if(requested!=null&&(!enabled||!requested.contains(source.getString("id"))))continue;
            sources.put(source);
            if(enabled)count++;
        }
        if(requested!=null&&(requested.size()!=count||count>12))throw new IllegalArgumentException("Unknown source");
        final int total=count;
        final java.util.concurrent.atomic.AtomicInteger completed=new java.util.concurrent.atomic.AtomicInteger();
        progress.step(0,total);
        if(sources.length()<1||sources.length()>640)throw new IllegalArgumentException("Source limit");
        ExecutorService pool=Executors.newFixedThreadPool(4);List<Future<JSONObject>> tasks=new ArrayList<>();
        Map<String,JSONObject> states=new LinkedHashMap<>();List<JSONObject> articles=new ArrayList<>();JSONArray errors=new JSONArray();Set<String> articleIds=new HashSet<>();int ok=0,active=0;
        try {
            for(int i=0;i<sources.length();i++){final JSONObject source=sources.getJSONObject(i);
                tasks.add(pool.submit(()->{
                    JSONObject row=new JSONObject().put("id",source.getString("id")).put("name",source.getString("name")).put("attempts",source.optBoolean("enabled")?1:0).put("last_success_at",JSONObject.NULL);
                    if(!source.optBoolean("enabled"))return row.put("state","disabled").put("items",new JSONArray());
                    try{return row.put("items",parse(transport.read(source),source,now)).put("state","ok").put("last_success_at",now.toString());}
                    catch(Exception e){String message=String.valueOf(e.getMessage());String status=message.contains("HTTP 403")?"blocked":message.contains("HTTP 429")?"rate_limited":"failed";return row.put("state",status).put("items",new JSONArray()).put("error",message.substring(0,Math.min(message.length(),160)));}
                    finally{progress.step(completed.incrementAndGet(),total);}
                }));
            }
            long collectionDeadline=System.nanoTime()+TimeUnit.SECONDS.toNanos(requested==null?120:15);
            for(int index=0;index<tasks.size();index++){Future<JSONObject> task=tasks.get(index);JSONObject row;
                try{row=task.get(Math.max(1,collectionDeadline-System.nanoTime()),TimeUnit.NANOSECONDS);}
                catch(TimeoutException timeout){task.cancel(true);JSONObject source=sources.getJSONObject(index);row=new JSONObject().put("id",source.getString("id")).put("name",source.getString("name")).put("state","failed").put("attempts",1).put("last_success_at",JSONObject.NULL).put("error","Refresh time budget exceeded").put("items",new JSONArray());}
                JSONArray items=row.getJSONArray("items");row.remove("items");states.put(row.getString("id"),row);
                if(row.getString("state").equals("disabled"))continue;active++;
                if(row.getString("state").equals("ok"))ok++;else errors.put(new JSONObject().put("id",row.getString("id")).put("error",row.optString("error")));
                row.put("count",items.length());for(int j=0;j<items.length();j++){JSONObject article=items.getJSONObject(j);if(articleIds.add(article.getString("id")))articles.add(article);}
            }
        } finally {pool.shutdownNow();}
        if(ok==0)throw new IOException("No successful source; previous snapshot retained");
        int refreshedOk=ok;
        Set<String> retained=new HashSet<>();
        if(previous!=null&&previous.optJSONArray("sources")!=null){
            JSONArray before=previous.getJSONArray("sources");
            for(int i=0;i<before.length();i++){
                JSONObject old=before.getJSONObject(i);
                String id=old.getString("id");
                JSONObject row=states.get(id);
                if(row!=null){
                    if(!row.optString("state").equals("ok")&&!old.isNull("last_success_at"))
                        row.put("last_success_at",old.get("last_success_at"));
                    continue;
                }
                if(requested==null)continue;
                // Keep untouched titles and their real observation times. Never
                // report them as a success in this run's progress/result.
                retained.add(id);
                JSONObject saved=new JSONObject(old.toString());
                if(!saved.has("checked_at"))saved.put("checked_at",previous.optString("checked_at"));
                states.put(id,saved);
                if("disabled".equals(saved.optString("state")))continue;
                active++;
                if("ok".equals(saved.optString("state")))ok++;
                else errors.put(new JSONObject().put("id",id).put("error",saved.optString("error",saved.optString("state"))));
            }
        }
        JSONArray prior=previous==null?null:previous.optJSONArray("articles");
        if(prior!=null)for(int i=0;i<prior.length();i++){
            JSONObject article=prior.getJSONObject(i);
            String id=article.optString("source_id");
            JSONObject status=states.get(id);
            if(status==null||"disabled".equals(status.optString("state")))continue;
            if(retained.contains(id)){
                if(articleIds.add(article.getString("id")))articles.add(article);
            }else if(!"ok".equals(status.optString("state"))&&articleIds.add(article.getString("id"))){
                articles.add(new JSONObject(article.toString()).put("stale",true));
            }
        }
        JSONArray output=new JSONArray();int stale=0;
        for(JSONObject article:snapshotArticles(articles,MAX_ARTICLES)){
            output.put(article);
            if(article.optBoolean("stale"))stale++;
        }
        JSONArray statuses=new JSONArray();for(JSONObject row:states.values())statuses.put(row);
        JSONObject result=new JSONObject().put("schema",3).put("status",errors.length()==0?"ok":"partial").put("checked_at",now.toString()).put("last_success_at",now.toString())
            .put("refresh",new JSONObject().put("quick",requested!=null).put("attempted",total).put("succeeded",refreshedOk))
            .put("articles",output).put("sources",statuses).put("errors",errors).put("headline_groups",new JSONArray())
            .put("notice","On-device curated RSS metadata refresh. No verified event coordinates or complete country coverage. Per-source errors and cached titles remain visible.")
            .put("summary",new JSONObject().put("active",active).put("ok",ok).put("failed",errors.length()).put("retried",0).put("stale_articles",stale));
        byte[] bytes=result.toString().getBytes(StandardCharsets.UTF_8);SnapshotValidator.validate(bytes);return result;
    }

    public static JSONObject refresh(JSONObject catalog, JSONObject previous, Set<String> ids, Progress progress)throws Exception {
        return collect(catalog.getJSONArray("sources"),previous,Instant.now(),NativeFeedRefresh::download,ids,progress);
    }
}
