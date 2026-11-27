package cloud.kosch.politicsfeed;

import org.junit.Test;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

public class FeedbackEndpointTest {
    private static final String ORIGIN = "https://feedback.test";
    private static final String ENDPOINT = ORIGIN + "/api/feedback";

    @Test public void permitsOnlySubmissionPreflightAndPublicResults() {
        assertTrue(FeedbackEndpoint.allows(ORIGIN, ENDPOINT, "POST"));
        assertTrue(FeedbackEndpoint.allows(ORIGIN, ENDPOINT, "OPTIONS"));
        assertTrue(FeedbackEndpoint.allows(ORIGIN, ENDPOINT + "/results", "GET"));
        assertFalse(FeedbackEndpoint.allows(ORIGIN, ENDPOINT, "GET"));
        assertFalse(FeedbackEndpoint.allows(ORIGIN, ENDPOINT + "/results", "POST"));
        assertFalse(FeedbackEndpoint.allows(ORIGIN, ENDPOINT + "/results", "OPTIONS"));
    }

    @Test public void blocksUnexpectedDestinationsAndUnconfiguredBuilds() {
        assertFalse(FeedbackEndpoint.allows("", ENDPOINT, "POST"));
        assertFalse(FeedbackEndpoint.allows(ORIGIN, "http://feedback.test/api/feedback", "POST"));
        assertFalse(FeedbackEndpoint.allows(ORIGIN, "https://feedback.test.other/api/feedback", "POST"));
        assertFalse(FeedbackEndpoint.allows(ORIGIN, "https://feedback.test@other.test/api/feedback", "POST"));
        assertFalse(FeedbackEndpoint.allows(ORIGIN, "https://feedback.test:8443/api/feedback", "POST"));
        assertFalse(FeedbackEndpoint.allows(ORIGIN, ENDPOINT + "?extra=1", "POST"));
        assertFalse(FeedbackEndpoint.allows(ORIGIN, ENDPOINT + "/other", "POST"));
    }
}
