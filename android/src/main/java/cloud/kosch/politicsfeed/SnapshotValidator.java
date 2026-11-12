package cloud.kosch.politicsfeed;

import org.json.JSONArray;
import org.json.JSONObject;
import java.net.URI;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

/** Validates the bounded shared feed contract before replacing a known-good cache. */
public final class SnapshotValidator {
    public static final int MAX_BYTES = 2_000_000;
    private SnapshotValidator() {}
    public static JSONObject validate(byte[] bytes) throws Exception {
        if (bytes.length == 0 || bytes.length > MAX_BYTES) throw new IllegalArgumentException("Snapshot size");
        JSONObject root = new JSONObject(new String(bytes, java.nio.charset.StandardCharsets.UTF_8));
        if (!(root.get("schema") instanceof Number) || root.getDouble("schema") != 1.0) throw new IllegalArgumentException("Snapshot schema");
        String status = root.getString("status");
        if (!status.equals("ok") && !status.equals("partial")) throw new IllegalArgumentException("No usable snapshot");
        Instant.parse(root.getString("checked_at"));
        JSONArray sources = root.getJSONArray("sources"), articles = root.getJSONArray("articles");
        root.getJSONArray("errors");
        if (sources.length() == 0 || sources.length() > 1000 || articles.length() > 10000) throw new IllegalArgumentException("Snapshot limits");
        Set<String> allowedStates = new HashSet<>(java.util.Arrays.asList("ok", "failed", "blocked", "rate_limited", "disabled", "invalid"));
        Set<String> sourceIds = new HashSet<>(), articleIds = new HashSet<>();
        for (int i=0; i<sources.length(); i++) {
            String id=sources.getJSONObject(i).getString("id");
            if (!id.matches("[a-z0-9._-]{2,90}") || !sourceIds.add(id) || !allowedStates.contains(sources.getJSONObject(i).getString("state"))) throw new IllegalArgumentException("Source ID");
        }
        for (int i=0; i<articles.length(); i++) {
            JSONObject a=articles.getJSONObject(i);
            String id=a.getString("id"), title=a.getString("title"), kind=a.getString("type");
            URI url=new URI(a.getString("url"));
            if (id.isEmpty() || !articleIds.add(id) || title.isEmpty() || title.length()>2000 || !sourceIds.contains(a.getString("source_id"))
                || (!kind.equals("official") && !kind.equals("media")) || !a.getString("country").matches("[A-Z]{2}")
                || a.getString("region").length()>90 || a.getString("source_name").length()>300
                || (!"https".equals(url.getScheme()) && !"http".equals(url.getScheme())) || url.getHost()==null || url.getUserInfo()!=null)
                throw new IllegalArgumentException("Article contract");
            if (!(a.get("stale") instanceof Boolean)) throw new IllegalArgumentException("Stale must be boolean");
            if (!a.isNull("published_at")) Instant.parse(a.getString("published_at"));
        }
        return root;
    }
}
