package cloud.kosch.politicsfeed;

import org.junit.Test;
import org.json.JSONArray;
import org.json.JSONObject;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import static org.junit.Assert.*;

public class NativeFeedRefreshTest {
    final Instant now=Instant.parse("2026-11-17T12:00:00Z");
    JSONObject source(String id)throws Exception{return new JSONObject().put("id",id).put("name","Example parliament").put("type","official").put("country","DE").put("region","DE").put("site","example.org").put("url","https://example.org/feed.xml").put("enabled",true);}
    byte[] xml(String value){return value.getBytes(StandardCharsets.UTF_8);}
    String rss(String title,String link){return "<rss><channel><item><title>"+title+"</title><link>"+link+"</link><pubDate>Mon, 16 Nov 2026 12:00:00 GMT</pubDate></item></channel></rss>";}
    @Test public void validatesFeedAndRedirectTargets()throws Exception {
        JSONObject s=source("test-feed");
        assertTrue(NativeFeedRefresh.allowed("https://example.org/feed",s,"feed_hosts"));assertTrue(NativeFeedRefresh.allowed("https://news.example.org/feed",s,"feed_hosts"));
        for(String url:new String[]{"http://example.org/f","https://example.org.evil.test/f","https://user:pass@example.org/f","https://example.org:8443/f","file:///etc/passwd","https://127.0.0.1/f"})assertFalse(url,NativeFeedRefresh.allowed(url,s,"feed_hosts"));
    }
    @Test public void parsesRssTitlesAndSafeRelativeLinks()throws Exception {
        String input="<rss><channel><item><title><![CDATA[News <b>Parliament</b>]]></title><link>/news/1</link></item><item><title>Duplicate</title><link>/news/1</link></item><item><title>No link</title></item><item><title>External</title><link>https://evil.test/story</link></item></channel></rss>";
        JSONArray a=NativeFeedRefresh.parse(xml(input),source("test-feed"),now);assertEquals(1,a.length());assertEquals("News Parliament",a.getJSONObject(0).getString("title"));assertEquals("https://example.org/news/1",a.getJSONObject(0).getString("url"));assertTrue(a.getJSONObject(0).isNull("published_at"));
    }
    @Test public void parsesAtomAndRdf()throws Exception {
        String atom="<feed xmlns='http://www.w3.org/2005/Atom'><entry><title>A</title><link rel='self' href='https://evil.test/self'/><link rel='alternate' href='https://example.org/a'/><updated>2026-11-16T10:00:00+01:00</updated></entry></feed>";
        JSONObject a=NativeFeedRefresh.parse(xml(atom),source("test-feed"),now).getJSONObject(0);assertEquals("2026-11-16T09:00:00Z",a.getString("published_at"));
        String rdf="<rdf:RDF xmlns:rdf='http://www.w3.org/1999/02/22-rdf-syntax-ns#' xmlns='http://purl.org/rss/1.0/'><item><title>R</title><link>https://example.org/r</link></item></rdf:RDF>";assertEquals(1,NativeFeedRefresh.parse(xml(rdf),source("test-feed"),now).length());
    }
    @Test public void normalizesOfficialPdfSpacesAndSkipsBrokenLinks()throws Exception {
        String input="<rss><channel><item><title>PDF</title><link>https://example.org/document name.pdf</link></item><item><title>Bad</title><link>https://example.org/%invalid</link></item></channel></rss>";
        JSONArray a=NativeFeedRefresh.parse(xml(input),source("test-feed"),now);assertEquals(1,a.length());assertEquals("https://example.org/document%20name.pdf",a.getJSONObject(0).getString("url"));
    }
    @Test public void rejectsDoctypeEntitiesAndHiddenDeclarations()throws Exception {
        for(String input:new String[]{"<!DOCTYPE rss [<!ENTITY leak SYSTEM 'https://example.org/leak'>]><rss/>","<!ENTITY x 'y'><rss/>","<rss>\0</rss>","<html/>","<rss><item>"}){
            try{NativeFeedRefresh.parse(xml(input),source("test-feed"),now);fail(input);}catch(Exception expected){}
        }
    }
    @Test public void enforcesByteItemAndTitleLimits()throws Exception {
        try{NativeFeedRefresh.parse(new byte[NativeFeedRefresh.MAX_FEED_BYTES+1],source("test-feed"),now);fail();}catch(IOException expected){}
        StringBuilder b=new StringBuilder("<rss><channel>");for(int i=0;i<40;i++)b.append("<item><title>").append("a".repeat(300)).append("</title><link>https://example.org/").append(i).append("</link></item>");b.append("</channel></rss>");
        JSONArray articles=NativeFeedRefresh.parse(xml(b.toString()),source("test-feed"),now);assertEquals(35,articles.length());assertEquals(240,articles.getJSONObject(0).getString("title").length());
    }
    @Test public void rejectsFutureAndUnknownPublicationDates() {
        assertNull(NativeFeedRefresh.date("2100-01-01T00:00:00Z",now));assertNull(NativeFeedRefresh.date("garbage",now));assertEquals("2026-11-16T12:00:00Z",NativeFeedRefresh.date("Mon, 16 Nov 2026 12:00:00 GMT",now));
    }
    @Test public void partialRefreshPreservesAndLabelsFailedSourceCache()throws Exception {
        JSONObject cached=new JSONObject().put("articles",new JSONArray().put(new JSONObject().put("id","old-id").put("title","Previous headline").put("url","https://example.org/previous").put("source_id","feed-b").put("source_name","Previous").put("type","official").put("country","DE").put("region","DE").put("published_at","2026-11-15T10:00:00Z").put("stale",false)));
        JSONObject result=NativeFeedRefresh.collect(new JSONArray().put(source("feed-a")).put(source("feed-b")),cached,now,s->{if(s.getString("id").equals("feed-b"))throw new IOException("HTTP 403");return xml(rss("Fresh","https://example.org/fresh"));});
        assertEquals("partial",result.getString("status"));assertEquals(2,result.getJSONArray("articles").length());assertTrue(result.getJSONArray("articles").getJSONObject(1).getBoolean("stale"));assertFalse(cached.getJSONArray("articles").getJSONObject(0).getBoolean("stale"));assertEquals("blocked",result.getJSONArray("sources").getJSONObject(1).getString("state"));SnapshotValidator.validate(result.toString().getBytes(StandardCharsets.UTF_8));
    }
    @Test public void disabledSourcesNeverReachTransportAndLinksDeduplicate()throws Exception {
        AtomicInteger calls=new AtomicInteger();JSONArray sources=new JSONArray().put(source("feed-a")).put(source("feed-b")).put(source("feed-c").put("enabled",false));
        JSONObject result=NativeFeedRefresh.collect(sources,null,now,s->{calls.incrementAndGet();return xml(rss("One","https://example.org/same"));});assertEquals(2,calls.get());assertEquals(1,result.getJSONArray("articles").length());assertEquals("disabled",result.getJSONArray("sources").getJSONObject(2).getString("state"));
    }
    @Test public void allSourceFailureCannotReplaceLastGoodSnapshot()throws Exception {
        JSONObject previous=new JSONObject().put("unchanged",true);
        try{NativeFeedRefresh.collect(new JSONArray().put(source("feed-a")),previous,now,s->{throw new IOException("HTTP 429");});fail();}catch(IOException expected){assertTrue(expected.getMessage().contains("previous snapshot retained"));}assertTrue(previous.getBoolean("unchanged"));
    }

    @Test public void fullSnapshotKeepsFreshNationalCoverage()throws Exception {
        List<JSONObject> articles=new ArrayList<>(List.of(
            headline("quiet-earlier",12,"NZ","NZ",false),
            headline("international",21,"GLOBAL","GLOBAL",false),
            headline("cache",22,"AT","AT",true),
            headline("busy-latest",20,"DE","DE",false),
            headline("regional",17,"AT","WIEN",false),
            headline("busy",19,"DE","DE",false),
            headline("quiet",13,"NZ","NZ",false),
            headline("austria",11,"AT","AT",false)));
        List<String> ids=new ArrayList<>();
        for (JSONObject article:NativeFeedRefresh.snapshotArticles(articles,4)) ids.add(article.getString("id"));
        assertEquals(List.of("cache","busy-latest","quiet","austria"),ids);
        assertEquals(2,NativeFeedRefresh.snapshotArticles(articles,2).size());
        assertEquals(articles.size(),NativeFeedRefresh.snapshotArticles(articles,20).size());
    }

    @Test public void preservesExactTitlesAndOmitsOversizedTitlesForRestrictedFeeds()throws Exception {
        String feed="<rss><channel><item><title>An  exact title &amp; update</title><link>/one</link></item>"
            +"<item><title>"+"A".repeat(241)+"</title><link>/two</link></item></channel></rss>";
        JSONArray rows=NativeFeedRefresh.parse(xml(feed),source("test-feed").put("preserve_titles",true),now);
        assertEquals(1,rows.length());
        assertEquals("An  exact title & update",rows.getJSONObject(0).getString("title"));
    }

    private JSONObject headline(String id,int day,String country,String region,boolean stale)throws Exception {
        return new JSONObject().put("id",id).put("published_at","2026-11-"+day+"T12:00:00Z")
            .put("country",country).put("region",region).put("stale",stale);
    }

    @Test public void acceptsLargerCatalogueButKeepsBound() throws Exception {
        JSONArray catalog = new JSONArray();
        for(int i=0;i<640;i++)catalog.put(source("topic-"+i).put("enabled",i==0));
        JSONObject snapshot=NativeFeedRefresh.collect(catalog,null,now,s->xml(rss("Politics","https://example.org/policy")));
        assertEquals(640,snapshot.getJSONArray("sources").length());
        while(catalog.length()<=640)catalog.put(source("another-"+catalog.length()));
        try { NativeFeedRefresh.collect(catalog,null,now,s->{throw new AssertionError();}); fail(); }
        catch(IllegalArgumentException expected){assertEquals("Source limit",expected.getMessage());}
    }
    @Test public void doesNotCrowdOutSmallPublishers() throws Exception {
        List<JSONObject> input = new ArrayList<>();
        input.add(headline("one",21,"DE","DE",false).put("source_id","major"));
        input.add(headline("two",20,"DE","DE",false).put("source_id","major"));
        input.add(headline("three",11,"DE","HE",false).put("source_id","state"));
        assertEquals("three", NativeFeedRefresh.snapshotArticles(input,2).get(1).getString("id"));
    }

    @Test public void quickRefreshOnlyContactsSelectionAndPreservesOtherSources()throws Exception {
        JSONArray catalog=new JSONArray().put(source("left")).put(source("right")).put(source("third"));
        JSONObject prior=NativeFeedRefresh.collect(catalog,null,now,s->xml(rss("Old", "https://example.org/"+s.getString("id"))));
        AtomicInteger completed=new AtomicInteger();
        JSONObject after=NativeFeedRefresh.collect(catalog,prior,now.plusSeconds(60),s->{
            String id=s.getString("id");
            if("third".equals(id))throw new AssertionError("Unexpected network call");
            if("right".equals(id))throw new IOException("HTTP 403");
            return xml(rss("New","https://example.org/new"));
        },NativeFeedRefresh.selection("left,right"),(done,total)->{
            assertEquals(2,total);completed.accumulateAndGet(done,Math::max);
        });
        assertEquals(2,completed.get());
        assertEquals(1,after.getJSONObject("refresh").getInt("succeeded"));
        assertEquals(3,after.getJSONArray("articles").length());
        assertEquals(1,after.getJSONObject("summary").getInt("stale_articles"));
        assertEquals(now.toString(),after.getJSONArray("sources").getJSONObject(2).getString("last_success_at"));
        assertEquals(now.toString(),after.getJSONArray("sources").getJSONObject(1).getString("last_success_at"));
        assertFalse(prior.getJSONArray("articles").getJSONObject(1).getBoolean("stale"));
    }
    @Test public void invalidQuickScopeDoesNotFallBackToFullRefresh()throws Exception {
        for(String bad:new String[]{"","bad,","x","x1,x1","https://example.org","a1,a2,a3,a4,a5,a6,a7,a8,a9,b1,b2,b3,b4"}){
            try{NativeFeedRefresh.selection(bad);fail(bad);}catch(IllegalArgumentException expected){}
        }
        for(String id:new String[]{"other","off"}){
            try{
                NativeFeedRefresh.collect(new JSONArray().put(source("on")).put(source("off").put("enabled",false)),null,now,
                    s->{throw new AssertionError("Unexpected network call");},NativeFeedRefresh.selection(id),(d,t)->{});
                fail();
            }catch(IllegalArgumentException expected){}
        }
    }
    @Test public void apiPollsRejectOffsiteLinksAndInvalidDates() throws Exception {
        JSONObject s=source("de-aw-votes").put("site","abgeordnetenwatch.de").put("format","aw-polls");
        JSONObject good=new JSONObject().put("abgeordnetenwatch_url","https://api.abgeordnetenwatch.de/bundestag/21/abstimmungen/test")
            .put("label","Beispiel").put("field_poll_date","2026-11-16").put("field_legislature",new JSONObject().put("label","Bundestag"));
        JSONArray values=new JSONArray().put(new JSONObject(good.toString()).put("field_poll_date","2028-01-01"))
            .put(new JSONObject(good.toString()).put("abgeordnetenwatch_url","https://bad.example/abstimmungen/1")).put(good).put(good);
        JSONArray result=NativeFeedRefresh.parse(xml(new JSONObject().put("data",values).toString()),s,now);
        assertEquals(1,result.length());
        assertEquals("Bundestag · Beispiel",result.getJSONObject(0).getString("title"));
        assertTrue(result.getJSONObject(0).getString("url").startsWith("https://www.abgeordnetenwatch.de/"));
    }
}
