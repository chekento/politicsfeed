package cloud.kosch.politicsfeed;

import org.json.JSONArray;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/** Private release metadata stays separate from the WebView's networking and storage. */
final class LabReleases {
    static final String API="https://api.github.com/repos/chekento/politicsfeed/releases?per_page=30";
    private LabReleases(){}
    static String lookup(String readToken) throws Exception {
        if(!readToken.matches("github_pat_[A-Za-z0-9_]{20,220}")) throw new IOException("Format");
        HttpURLConnection conn=(HttpURLConnection)new URL(API).openConnection();
        try {
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(10000);
            conn.setUseCaches(false);
            conn.setRequestProperty("User-Agent","PoliticsFeed-Lab");
            conn.setRequestProperty("Accept","application/vnd.github+json");
            conn.setRequestProperty("Authorization","Bearer "+readToken);
            if(conn.getResponseCode()!=200)throw new IOException("Release lookup unavailable");
            try(InputStream input=conn.getInputStream(); ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
                byte[] buffer=new byte[8192]; int n;
                while((n=input.read(buffer))!=-1) {
                    if(bytes.size()+n>1500000)throw new IOException("Release list too large");
                    bytes.write(buffer,0,n);
                }
                return reduce(new JSONArray(bytes.toString(StandardCharsets.UTF_8.name()))).toString();
            }
        }finally{conn.disconnect();}
    }
    static JSONArray reduce(JSONArray rows)throws Exception{
        JSONArray output=new JSONArray();
        for(int i=0;i<rows.length() && i<30;i++){
            JSONObject row=rows.optJSONObject(i);
            if(row==null||!Boolean.FALSE.equals(row.opt("draft"))||!Boolean.TRUE.equals(row.opt("prerelease")))continue;
            String tag=row.optString("tag_name");
            if(!tag.matches("v?[0-9]{1,5}\\.[0-9]{1,5}\\.[0-9]{1,5}-lab"))continue;
            JSONArray uploads=row.optJSONArray("assets"),assets=new JSONArray();
            if(uploads==null)continue;
            for(int j=0;j<uploads.length();j++){
                JSONObject a=uploads.optJSONObject(j);
                if(a==null||!"uploaded".equals(a.optString("state"))||a.optLong("size")<=0)continue;
                String filename=a.optString("name");
                if(!filename.matches("PoliticsFeed-[0-9.]+-lab(-debug)?\\.apk"))continue;
                assets.put(new JSONObject().put("name",filename).put("state","uploaded")
                    .put("size",a.optLong("size")).put("digest",a.optString("digest","")));
            }
            if(assets.length()>0)output.put(new JSONObject().put("tag_name",tag).put("prerelease",true)
                .put("draft",false).put("published_at",row.optString("published_at")).put("assets",assets));
        }
        return output;
    }
}
