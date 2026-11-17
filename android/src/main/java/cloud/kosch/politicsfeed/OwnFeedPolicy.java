package cloud.kosch.politicsfeed;

/** Native guard for individually authorized foreground RSS subscriptions. */
final class OwnFeedPolicy {
    static final long INTERVAL_MS=15L*60L*1000L;
    static boolean mayFetch(boolean foreground,boolean authorized,long now,Long previous){
        return foreground&&authorized&&(previous==null||now>=previous&&now-previous>=INTERVAL_MS);
    }
}
