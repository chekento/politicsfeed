package cloud.kosch.politicsfeed;

import org.json.JSONArray;
import org.json.JSONObject;
import java.net.URI;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

/**
 * Validates the actual scripts/refresh.py output before it can replace an
 * installed, last-known-good Android feed. This is not a political fact-check.
 *
 * 1 = historical imports; 3 = current shared RSS metadata + provenance.
 * The service's "stale" (all sources failed) must never replace good data.
 */
public final class SnapshotValidator {
    public static final int MAX_BYTES = 2_000_000;
    private static final Set<String> SOURCE_STATES = new HashSet<>(
        java.util.Arrays.asList("ok", "failed", "blocked", "rate_limited", "disabled", "invalid"));
    private SnapshotValidator() {}

    private static Instant timestamp(JSONObject item, String key, boolean required) throws Exception {
        if (!item.has(key) || item.isNull(key)) {
            if (required) throw new IllegalArgumentException("Missing timestamp: " + key);
            return null;
        }
        return Instant.parse(item.getString(key));
    }

    public static JSONObject validate(byte[] bytes) throws Exception {
        if (bytes == null || bytes.length == 0 || bytes.length > MAX_BYTES)
            throw new IllegalArgumentException("Snapshot size");
        JSONObject root = new JSONObject(new String(bytes, java.nio.charset.StandardCharsets.UTF_8));

        // The publisher is already emitting schema=3. A schema-1-only validator
        // silently prevented real Android sync even when the HTTPS download succeeded.
        Object rawSchema = root.get("schema");
        if (!(rawSchema instanceof Number))
            throw new IllegalArgumentException("Snapshot schema must be numeric");
        double schema = root.getDouble("schema");
        if (schema != 1.0 && schema != 3.0)
            throw new IllegalArgumentException("Unsupported snapshot schema");
        String status = root.getString("status");
        if (!status.equals("ok") && !status.equals("partial"))
            throw new IllegalArgumentException("No usable successful snapshot");
        timestamp(root, "checked_at", true);
        timestamp(root, "last_success_at", false);

        JSONArray sources = root.getJSONArray("sources");
        JSONArray articles = root.getJSONArray("articles");
        root.getJSONArray("errors"); // Structural presence: the API must disclose errors.
        if (sources.length() == 0 || sources.length() > 1000 || articles.length() > 10000)
            throw new IllegalArgumentException("Snapshot limits");

        Set<String> sourceIds = new HashSet<>();
        Set<String> articleIds = new HashSet<>();
        boolean successful = false;
        for (int i = 0; i < sources.length(); i++) {
            JSONObject source = sources.getJSONObject(i);
            String id = source.getString("id");
            String state = source.getString("state");
            if (!id.matches("[a-z0-9._-]{2,90}") || !sourceIds.add(id) || !SOURCE_STATES.contains(state))
                throw new IllegalArgumentException("Invalid source identity or state");
            if (state.equals("ok")) successful = true;
            timestamp(source, "last_success_at", false);
        }
        if (!successful || (schema == 3.0 && timestamp(root, "last_success_at", false) == null))
            throw new IllegalArgumentException("No confirmed recent source success");

        for (int i = 0; i < articles.length(); i++) {
            JSONObject article = articles.getJSONObject(i);
            String id = article.getString("id");
            String title = article.getString("title");
            String kind = article.getString("type");
            String country = article.getString("country");
            URI url = new URI(article.getString("url"));
            if (id.isEmpty() || id.length() > 120 || !articleIds.add(id)
                || title.isBlank() || title.length() > 2000
                || !sourceIds.contains(article.getString("source_id"))
                || (!kind.equals("official") && !kind.equals("media"))
                // GLOBAL is a documented *source scope*, never a guessed event country.
                || (!country.matches("[A-Z]{2}") && !country.equals("GLOBAL"))
                || article.getString("region").length() > 90
                || article.getString("source_name").length() > 300
                || (!"https".equalsIgnoreCase(url.getScheme()) &&
                    !"http".equalsIgnoreCase(url.getScheme()))
                || url.getHost() == null || url.getUserInfo() != null)
                throw new IllegalArgumentException("Invalid article contract");
            if (!(article.get("stale") instanceof Boolean))
                throw new IllegalArgumentException("Stale must be boolean");
            timestamp(article, "published_at", false);
        }
        return root;
    }

    /** Protects a newer cached (or bundled) snapshot against rollback. */
    public static boolean isNewer(JSONObject candidate, JSONObject installed) throws Exception {
        return installed == null ||
            timestamp(candidate, "checked_at", true).isAfter(timestamp(installed, "checked_at", true));
    }
}
