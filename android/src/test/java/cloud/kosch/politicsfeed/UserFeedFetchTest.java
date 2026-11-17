package cloud.kosch.politicsfeed;
import org.junit.Test;
import java.io.*;
import java.net.*;
import static org.junit.Assert.*;

public class UserFeedFetchTest {
    @Test public void validatesOnlyPublicHttpsSyntax()throws Exception{
        assertEquals("example.org",UserFeedFetch.validate("https://example.org/rss.xml?q=one").getHost());
        for(String url:new String[]{"http://example.org/rss","https://127.0.0.1/rss","https://[::1]/rss","https://foo.local/rss","https://foo.localhost/rss","https://foo.internal/rss","https://example.org./rss","https://user:pw@example.org/rss","https://example.org:8443/rss","file:///tmp/feed"}){
            try{UserFeedFetch.validate(url);fail(url);}catch(Exception expected){}
        }
    }
    @Test public void rejectsNonpublicAndMixedDns()throws Exception{
        for(String address:new String[]{"127.0.0.1","10.1.2.3","172.16.0.1","192.168.1.1","169.254.169.254","0.0.0.0","100.64.0.1","224.0.0.1","::1","fd00::1","fe80::1"}){
            try{UserFeedFetch.publicHost("example.org",host->new InetAddress[]{InetAddress.getByName("93.184.216.34"),InetAddress.getByName(address)});fail(address);}catch(IOException expected){assertEquals("feedBlocked",expected.getMessage());}
        }
        UserFeedFetch.publicHost("example.org",host->new InetAddress[]{InetAddress.getByName("93.184.216.34")});
    }
    @Test public void enforcesDeclaredAndStreamedLimits()throws Exception{
        byte[] content="<rss/>".getBytes();assertArrayEquals(content,UserFeedFetch.limited(new ByteArrayInputStream(content),-1,Long.MAX_VALUE));
        for(boolean declared:new boolean[]{true,false}){
            try{UserFeedFetch.limited(new ByteArrayInputStream(new byte[UserFeedFetch.MAX_BYTES+1]),declared?UserFeedFetch.MAX_BYTES+1:-1,Long.MAX_VALUE);fail("size");}catch(IOException expected){assertEquals("feedTooLarge",expected.getMessage());}
        }
    }
    @Test public void rejectsEmptyAndExpiredReads()throws Exception{
        try{UserFeedFetch.limited(new ByteArrayInputStream(new byte[0]),0,Long.MAX_VALUE);fail();}catch(IOException expected){assertEquals("feedEmpty",expected.getMessage());}
        try{UserFeedFetch.limited(new ByteArrayInputStream(new byte[]{1}),1,0);fail();}catch(IOException expected){assertEquals("feedTimeout",expected.getMessage());}
    }
}
