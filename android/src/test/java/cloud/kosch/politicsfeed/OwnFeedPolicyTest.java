package cloud.kosch.politicsfeed;
import org.junit.Test;
import static org.junit.Assert.*;
public class OwnFeedPolicyTest {
 @Test public void requiresForegroundAndIndividualConsent(){assertFalse(OwnFeedPolicy.mayFetch(false,true,1000,null));assertFalse(OwnFeedPolicy.mayFetch(true,false,1000,null));assertTrue(OwnFeedPolicy.mayFetch(true,true,1000,null));}
 @Test public void limitsAutomaticRequests(){assertFalse(OwnFeedPolicy.mayFetch(true,true,899999L,0L));assertTrue(OwnFeedPolicy.mayFetch(true,true,900000L,0L));assertFalse(OwnFeedPolicy.mayFetch(true,true,1000L,2000L));}
}
