package cloud.kosch.politicsfeed;

import org.junit.Test;
import org.json.JSONObject;
import static org.junit.Assert.*;
import java.nio.charset.StandardCharsets;

/** Regression suite against the actual schema-3 producer contract. */
public final class SnapshotValidatorTest {
    private static final String V3 = "{\"schema\":3,\"status\":\"partial\",\"checked_at\":\"2026-11-15T01:16:49.678889Z\",\"last_success_at\":\"2026-11-15T01:16:49.678889Z\",\"sources\":[{\"id\":\"source-a\",\"state\":\"ok\",\"count\":1},{\"id\":\"source-b\",\"state\":\"failed\",\"count\":0}],\"errors\":[{\"id\":\"source-b\",\"error\":\"URLError\"}],\"articles\":[{\"id\":\"abc\",\"source_id\":\"source-a\",\"source_name\":\"Example\",\"title\":\"Example title\",\"type\":\"official\",\"url\":\"https://example.org/a\",\"country\":\"GLOBAL\",\"region\":\"GLOBAL\",\"stale\":false,\"published_at\":null}]}";
    private static final String V1 = V3.replace("\"schema\":3", "\"schema\":1")
        .replace(",\"last_success_at\":\"2026-11-15T01:16:49.678889Z\"", "");

    private JSONObject verify(String value) throws Exception {
        return SnapshotValidator.validate(value.getBytes(StandardCharsets.UTF_8));
    }
    private void rejects(String value) throws Exception {
        try {
            verify(value);
            fail("Invalid snapshot was accepted");
        } catch (IllegalArgumentException | org.json.JSONException expected) {
            // A malformed feed must not replace the last good offline snapshot.
        }
    }

    @Test public void acceptsActualSchema3WithGlobalSourceScope() throws Exception {
        assertEquals(3, verify(V3).getInt("schema"));
        assertEquals("GLOBAL", verify(V3).getJSONArray("articles").getJSONObject(0).getString("country"));
    }
    @Test public void preservesSchema1ImportCompatibility() throws Exception {
        assertEquals(1, verify(V1).getInt("schema"));
    }
    @Test public void rejectsUnknownSchemaAndType() throws Exception {
        rejects(V3.replace("\"schema\":3", "\"schema\":4"));
        rejects(V3.replace("\"schema\":3", "\"schema\":2"));
        rejects(V3.replace("\"schema\":3", "\"schema\":\"3\""));
    }
    @Test public void rejectsAllFailedSnapshotEvenWithNewerCheckTime() throws Exception {
        rejects(V3.replace("\"status\":\"partial\"","\"status\":\"stale\""));
        rejects(V3.replace("\"state\":\"ok\"","\"state\":\"failed\""));
        rejects(V3.replace("\"last_success_at\":\"2026-11-15T01:16:49.678889Z\"","\"last_success_at\":null"));
    }
    @Test public void rejectsUnknownArticleAndSourceProperties() throws Exception {
        rejects(V3.replace("\"source_id\":\"source-a\"","\"source_id\":\"unknown\""));
        rejects(V3.replace("\"country\":\"GLOBAL\"","\"country\":\"International\""));
        rejects(V3.replace("\"stale\":false","\"stale\":\"false\""));
        rejects(V3.replace("\"state\":\"ok\"","\"state\":\"invented\""));
    }
    @Test public void rejectsUnsafeUrls() throws Exception {
        rejects(V3.replace("https://example.org/a","javascript:alert(1)"));
        rejects(V3.replace("https://example.org/a","https://user:pass@example.org/a"));
    }
    @Test public void rejectsOversize() throws Exception {
        try {
            SnapshotValidator.validate(new byte[SnapshotValidator.MAX_BYTES + 1]);
            fail("Oversized input was accepted");
        } catch (IllegalArgumentException expected) {}
    }
    @Test public void refusesRollbackAndDuplicateCheck() throws Exception {
        JSONObject current = verify(V3);
        JSONObject earlier = verify(V3.replace("2026-11-15T01:16:49.678889Z",
                                              "2026-11-14T01:16:49.678889Z"));
        assertTrue(SnapshotValidator.isNewer(current, earlier));
        assertFalse(SnapshotValidator.isNewer(earlier, current));
        assertFalse(SnapshotValidator.isNewer(current, current));
        assertTrue(SnapshotValidator.isNewer(current, null));
    }
}
