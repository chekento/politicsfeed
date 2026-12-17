package cloud.kosch.politicsfeed;

import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.URI;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.TimeUnit;

/** Transport for a user-approved, data-only catalog endpoint. The web app validates each package. */
final class LiveCatalogFetch {
    private static final Map<String,Integer> LIMITS=Map.of("elections.json",512*1024,
        "parties.json",8*1024*1024,"governments.json",1024*1024,"regions.json",6*1024*1024,
        "news.json",SnapshotValidator.MAX_BYTES,"app-releases.json",128*1024);

    static final class MissingPackage extends IOException {}

    static String directory(String value)throws Exception {
        URI uri=UserFeedFetch.validate(value);
        String path=uri.getRawPath();
        if(uri.getRawQuery()!=null||uri.getRawFragment()!=null||path==null||
           !path.matches("/(?:[A-Za-z0-9_.~-]+/)*[A-Za-z0-9_.~-]*")||
           !uri.normalize().getRawPath().equals(path))throw new IOException("Invalid catalog directory");
        return value.endsWith("/")?value:value+"/";
    }

    static boolean supports(String file){return file!=null&&LIMITS.containsKey(file);}

    static byte[] download(String endpoint,String file)throws Exception {
        if(!supports(file))throw new IOException("Unknown dataset");
        URI target=URI.create(directory(endpoint)+file);
        long deadline=System.nanoTime()+TimeUnit.SECONDS.toNanos(17);
        UserFeedFetch.publicHost(target.getHost(),InetAddress::getAllByName);
        if(System.nanoTime()>deadline)throw new IOException("Catalog DNS timeout");
        HttpURLConnection connection=(HttpURLConnection)target.toURL().openConnection();
        connection.setInstanceFollowRedirects(false);
        connection.setUseCaches(false);
        connection.setConnectTimeout(7000);
        connection.setReadTimeout(7000);
        connection.setRequestProperty("Accept","application/json");
        connection.setRequestProperty("User-Agent","PoliticsFeed Catalog/1");
        try{
            int status=connection.getResponseCode();
            if(status==404&&(file.equals("news.json")||file.equals("app-releases.json")))throw new MissingPackage();
            if(status!=200)throw new IOException("Catalog HTTP status");
            String type=connection.getContentType();
            if(type==null||!type.toLowerCase(Locale.ROOT).matches("application/(?:[a-z0-9_.+-]+\\+)?json(?:\\s*;.*)?"))
                throw new IOException("Catalog media type");
            try(InputStream input=connection.getInputStream()){
                return UserFeedFetch.limited(input,connection.getContentLength(),deadline,LIMITS.get(file));
            }
        }finally{connection.disconnect();}
    }
    private LiveCatalogFetch(){}
}
