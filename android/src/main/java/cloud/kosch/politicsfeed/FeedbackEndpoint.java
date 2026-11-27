package cloud.kosch.politicsfeed;

final class FeedbackEndpoint {
    private FeedbackEndpoint() {}

    static boolean allows(String origin, String url, String method) {
        if (origin.isEmpty()) return false;
        String endpoint = origin + "/api/feedback";
        if (endpoint.equals(url)) return "POST".equals(method) || "OPTIONS".equals(method);
        return (endpoint + "/results").equals(url) && "GET".equals(method);
    }
}
