package cloud.kosch.politicsfeed;

import static org.junit.Assert.*;
import org.junit.Test;

public class LiveCatalogFetchTest {
    @Test public void acceptsAnExplicitPublicHttpsDirectory() throws Exception {
        assertEquals("https://example.org/live-data/v1/",LiveCatalogFetch.directory("https://example.org/live-data/v1"));
        assertEquals("https://example.org/",LiveCatalogFetch.directory("https://example.org/"));
    }

    @Test public void refusesOtherTransportAndParameters() throws Exception {
        for(String value:new String[]{"http://example.org/", "https://127.0.0.1/", "https://intranet.local/",
                "https://example.org/v1/?token=secret", "https://example.org/v1/#parties",
                "https://example.org/v1/../", "https://example.org/v1/%2e%2e/"}){
            try{LiveCatalogFetch.directory(value);fail(value);}
            catch(java.io.IOException expected){assertNotNull(expected.getMessage());}
        }
    }

    @Test public void onlySupportsVersionedCatalogFileNames() {
        for(String file:new String[]{"elections.json","parties.json","governments.json","regions.json","news.json","app-releases.json"})assertTrue(LiveCatalogFetch.supports(file));
        assertFalse(LiveCatalogFetch.supports("../parties.json"));
        assertFalse(LiveCatalogFetch.supports("../news.json"));
        assertFalse(LiveCatalogFetch.supports("../app-releases.json"));
        assertFalse(LiveCatalogFetch.supports("app-releases.json?token=anything"));
    }
}
