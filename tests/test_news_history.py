"""Offline tests for auditable historical RSS headline observations."""
import json
import sys
import tempfile
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from news_history import aggregate, classify_topics, write_report

def story(num,country="DE",source="publisher-a",published="2026-11-08T12:00:00Z",title="Wahl im Landtag",stale=False):
    return {"id":f"{num:024x}","source_id":source,"country":country,"type":"media",
            "title":title,"published_at":published,"stale":stale}

class HistoryTests(unittest.TestCase):
    def test_dedup_across_runs_and_days(self):
        first=aggregate({},[story(1),story(2,"GB",title="AI employment debate")],
                        "2026-11-11T01:00:00Z",classify_topics)
        self.assertEqual(first["days"]["2026-11-11"]["observed_new_titles"],2)
        self.assertEqual(first["days"]["2026-11-11"]["new_titles_by_country"],{"DE":1,"GB":1})
        self.assertEqual(first["days"]["2026-11-11"]["new_titles_by_topic"]["election"],1)
        self.assertEqual(first["days"]["2026-11-11"]["new_titles_by_topic"]["employment_ai"],1)
        second=aggregate(first,[story(1),story(2),story(3,"CA")],
                         "2026-11-11T06:00:00Z",classify_topics)
        self.assertEqual(second["last_run_new_titles"],1)
        self.assertEqual(second["days"]["2026-11-11"]["observed_new_titles"],3)
        self.assertEqual(second["days"]["2026-11-11"]["collector_runs"],2)
        third=aggregate(second,[story(1),story(4,"NZ",source="b")],
                        "2026-11-12T01:00:00Z",classify_topics)
        self.assertEqual(third["last_run_new_titles"],1)
        self.assertEqual(third["days"]["2026-11-12"]["observed_new_titles"],1)
        self.assertEqual(third["observed_unique_title_count_in_retained_period"],4)

    def test_same_day_runs_do_not_mutate_previous_snapshot(self):
        first=aggregate({},[story(31)],"2026-11-11T01:00:00Z",classify_topics)
        original=json.loads(json.dumps(first))
        second=aggregate(first,[story(31),story(32,"GB",source="publisher-b")],
                         "2026-11-11T02:00:00Z",classify_topics)
        self.assertEqual(first,original,"Aggregation must not mutate its previous input")
        self.assertEqual(first["days"]["2026-11-11"]["observed_new_titles"],1)
        self.assertEqual(first["days"]["2026-11-11"]["collector_runs"],1)
        self.assertEqual(second["days"]["2026-11-11"]["collector_runs"],2)
        self.assertEqual(second["days"]["2026-11-11"]["observed_new_titles"],2)
        self.assertEqual(second["days"]["2026-11-11"]["new_titles_by_country"],{"DE":1,"GB":1})
        self.assertEqual(len(second["days"]["2026-11-11"]["article_ids"]),2)

    def test_stale_and_invalid_are_excluded(self):
        result=aggregate({},[story(1,stale=True),{"id":"bad","title":"Wahl"},story(3,published=None)],
                         "2026-11-11T22:00:00Z",classify_topics)
        self.assertEqual(result["last_run_new_titles"],1)
        self.assertEqual(result["last_run_stale_skipped"],1)
        self.assertEqual(result["days"]["2026-11-11"]["without_publication_date"],1)

    def test_bounded_dedup_history_and_daily_aggregates(self):
        first=aggregate({},[story(1)],"2025-11-11T09:00:00Z")
        year=aggregate(first,[story(1)],"2026-11-11T09:00:00Z")
        self.assertEqual(list(year["days"]),["2026-11-11"])
        self.assertEqual(year["last_run_new_titles"],1,"Outside dedup window a reappearing link can be re-counted")
        prior=aggregate({},[story(1)],"2026-01-01T01:00:00Z")
        later=aggregate(prior,[story(2)],"2026-08-01T01:00:00Z")
        self.assertEqual(later["days"]["2026-01-01"]["article_ids"],[])
        self.assertEqual(later["days"]["2026-01-01"]["observed_new_titles"],1)

    def test_metadata_not_clicks_or_event_counts(self):
        item=story(22,title="KI und Arbeitsmarkt Deutschland 2026")
        report=aggregate({},[item],"2026-11-11T11:00:00Z",classify_topics)
        self.assertIn("employment_ai",report["days"]["2026-11-11"]["new_titles_by_topic"])
        self.assertNotIn("title",report["days"]["2026-11-11"])
        self.assertNotIn("KI und Arbeitsmarkt",str(report["days"]))
        self.assertNotIn("Arbeitsmarkt",str(report))
        self.assertNotIn("event_count",str(report))
        self.assertNotIn("reader",report["days"]["2026-11-11"])

    def test_original_publication_date_does_not_shift_observation_date(self):
        item=story(3,published="2019-01-01T06:00:00Z")
        report=aggregate({},[item],"2026-11-11T10:00:00Z")
        self.assertEqual(list(report["days"]),["2026-11-11"])

    def test_invalid_timestamp_rejected(self):
        with self.assertRaises(ValueError):
            aggregate({},[],"2026-11-11T10:00:00")

    def test_write_atomic_json(self):
        report=aggregate({},[story(1)],"2026-11-11T11:00:00Z")
        with tempfile.TemporaryDirectory() as folder:
            target=Path(folder)/"history.json"
            write_report(report,target)
            loaded=json.loads(target.read_text())
        self.assertEqual(loaded["last_run_new_titles"],1)
        self.assertEqual(loaded["days"]["2026-11-11"]["new_titles_by_source"],{"publisher-a":1})

if __name__=="__main__":
    unittest.main()
