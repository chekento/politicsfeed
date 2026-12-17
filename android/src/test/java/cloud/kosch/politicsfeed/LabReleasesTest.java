package cloud.kosch.politicsfeed;
import org.json.*;
import org.junit.Test;
import static org.junit.Assert.*;
public class LabReleasesTest {
 @Test public void metadataOnly()throws Exception{
   JSONObject file=new JSONObject().put("name","PoliticsFeed-0.1.52-lab.apk").put("state","uploaded").put("size",5000).put("url","https://invalid.example");
   JSONObject row=new JSONObject().put("tag_name","v0.1.52-lab").put("prerelease",true).put("draft",false).put("body","private note").put("assets",new JSONArray().put(file));
   JSONArray rows=new JSONArray().put(row);
   assertEquals(1,LabReleases.reduce(rows).length());
   assertFalse(LabReleases.reduce(rows).toString().contains("private note"));
   assertFalse(LabReleases.reduce(rows).toString().contains("invalid.example"));
   file.put("state","starter");assertEquals(0,LabReleases.reduce(rows).length());
   file.put("state","uploaded");row.put("draft",true);assertEquals(0,LabReleases.reduce(rows).length());
 }
}
