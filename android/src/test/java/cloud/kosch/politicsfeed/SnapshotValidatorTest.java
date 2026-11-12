package cloud.kosch.politicsfeed;
import org.junit.Test;
import static org.junit.Assert.*;
import java.nio.charset.StandardCharsets;
public final class SnapshotValidatorTest {
 private static final String VALID="{\"schema\":1,\"status\":\"ok\",\"checked_at\":\"2026-11-12T10:00:00Z\",\"sources\":[{\"id\":\"source-a\",\"state\":\"ok\"}],\"errors\":[],\"articles\":[{\"id\":\"abc\",\"source_id\":\"source-a\",\"source_name\":\"Example\",\"title\":\"Example title\",\"type\":\"official\",\"url\":\"https://example.org/a\",\"country\":\"DE\",\"region\":\"DE\",\"stale\":false,\"published_at\":null}]}";
 private void rejects(String s) throws Exception {try{SnapshotValidator.validate(s.getBytes(StandardCharsets.UTF_8));fail("Rejected input was accepted");}catch(IllegalArgumentException|org.json.JSONException expected){}}
 @Test public void acceptsSharedContract() throws Exception {assertEquals(1,SnapshotValidator.validate(VALID.getBytes(StandardCharsets.UTF_8)).getJSONArray("articles").length());}
 @Test public void rejectsUnknownSchema() throws Exception {rejects(VALID.replace("\"schema\":1","\"schema\":2"));}
 @Test public void rejectsForeignSource() throws Exception {rejects(VALID.replace("\"source_id\":\"source-a\"","\"source_id\":\"unknown\""));}
 @Test public void rejectsScriptUrl() throws Exception {rejects(VALID.replace("https://example.org/a","javascript:alert(1)"));}
 @Test public void rejectsCredentialUrl() throws Exception {rejects(VALID.replace("https://example.org/a","https://user:pass@example.org/a"));}
 @Test public void rejectsStringSchema() throws Exception {rejects(VALID.replace("\"schema\":1","\"schema\":\"1\""));}
 @Test public void rejectsStringBoolean() throws Exception {rejects(VALID.replace("\"stale\":false","\"stale\":\"false\""));}
 @Test public void rejectsUnknownSourceState() throws Exception {rejects(VALID.replace("\"state\":\"ok\"","\"state\":\"invented\""));}
 @Test public void rejectsOversizedSnapshot() throws Exception {try{SnapshotValidator.validate(new byte[SnapshotValidator.MAX_BYTES+1]);fail();}catch(IllegalArgumentException expected){}}
}
