package cloud.kosch.politicsfeed;

import java.io.*;
import java.net.*;
import java.util.Locale;
import java.util.concurrent.TimeUnit;

/** One explicit user-supplied public HTTPS feed. No cookies, credentials or device data. */
public final class UserFeedFetch {
    static final int MAX_BYTES=2*1024*1024;
    interface Resolver { InetAddress[] resolve(String host) throws Exception; }
    static URI validate(String value) throws Exception {
        if(value==null||value.length()>500)throw new IOException("feedInvalid");
        URI uri=new URI(value);String host=uri.getHost();
        if(!"https".equalsIgnoreCase(uri.getScheme())||host==null||uri.getUserInfo()!=null||uri.getPort()!=-1
            ||!host.contains(".")||host.contains(":")||host.startsWith("[")||host.matches("[0-9.]+"))throw new IOException("feedInvalid");
        host=host.toLowerCase(Locale.ROOT);
        if(host.endsWith(".")||host.endsWith(".localhost")||host.endsWith(".local")||host.endsWith(".internal"))throw new IOException("feedInvalid");
        return uri;
    }
    static void publicHost(String host,Resolver resolver)throws Exception {
        InetAddress[] addresses=resolver.resolve(host);
        if(addresses==null||addresses.length==0)throw new IOException("feedBlocked");
        for(InetAddress address:addresses){
            byte[] bytes=address.getAddress();int first=bytes[0]&255,second=bytes[1]&255;
            if(address.isAnyLocalAddress()||address.isLoopbackAddress()||address.isLinkLocalAddress()
                ||address.isSiteLocalAddress()||address.isMulticastAddress()
                ||(bytes.length==16&&(first&254)==252)
                ||(bytes.length==4&&(first==0||first>=224||(first==100&&second>=64&&second<=127))))throw new IOException("feedBlocked");
        }
    }
    static byte[] limited(InputStream input,int length,long deadline)throws Exception {
        return limited(input,length,deadline,MAX_BYTES);
    }
    static byte[] limited(InputStream input,int length,long deadline,int maxBytes)throws Exception {
        if(length>maxBytes)throw new IOException("feedTooLarge");
        try(ByteArrayOutputStream output=new ByteArrayOutputStream()){
            byte[] buffer=new byte[8192];int count;
            while((count=input.read(buffer))!=-1){
                if(Thread.currentThread().isInterrupted()||System.nanoTime()>deadline)throw new IOException("feedTimeout");
                if(output.size()+count>maxBytes)throw new IOException("feedTooLarge");output.write(buffer,0,count);
            }
            if(output.size()==0)throw new IOException("feedEmpty");return output.toByteArray();
        }
    }
    public static byte[] download(String value)throws Exception {
        URI original=validate(value),target=original;long deadline=System.nanoTime()+TimeUnit.SECONDS.toNanos(30);
        for(int redirects=0;redirects<=3;redirects++){
            validate(target.toString());if(!original.getHost().equalsIgnoreCase(target.getHost()))throw new IOException("feedBlocked");
            publicHost(target.getHost(),InetAddress::getAllByName);
            if(System.nanoTime()>deadline)throw new IOException("feedTimeout");
            HttpURLConnection connection=(HttpURLConnection)target.toURL().openConnection();
            connection.setInstanceFollowRedirects(false);connection.setConnectTimeout(8000);connection.setReadTimeout(8000);
            connection.setRequestProperty("User-Agent","PoliticsFeed/0.1.30 (+https://kosch.cloud)");
            connection.setRequestProperty("Accept","application/rss+xml, application/atom+xml, application/xml, text/xml");
            try{
                int code=connection.getResponseCode();
                if(code==301||code==302||code==303||code==307||code==308){String location=connection.getHeaderField("Location");if(location==null)throw new IOException("feedFetchFailed");target=target.resolve(location);continue;}
                if(code!=200)throw new IOException(code==429?"feedRateLimited":code==403?"feedBlocked":"feedFetchFailed");
                try(InputStream input=connection.getInputStream()){return limited(input,connection.getContentLength(),deadline);}
            }finally{connection.disconnect();}
        }
        throw new IOException("feedFetchFailed");
    }
    private UserFeedFetch(){}
}
