"""Deterministic, no-network source availability ledger tests."""
import datetime as dt
import sys
import tempfile
import json
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from source_health import update_history, write_report

def status(id,state,attempts):
    return {"id":id,"state":state,"attempts":attempts}

class SourceHealthTests(unittest.TestCase):
    def test_healthy_source_survives_other_errors_and_retries(self):
        previous={}
        a,metrics=update_history(previous,[status("good","ok",1),status("bad","failed",2)],
                                 "2026-11-10T22:00:00Z")
        self.assertEqual(metrics["good"]["observed_success_pct"],100)
        self.assertEqual(metrics["bad"]["observed_success_pct"],0)
        self.assertEqual(metrics["bad"]["consecutive_failures"],1)
        self.assertEqual(a["days"]["2026-11-10"]["sources"]["bad"]["retry_attempts"],1)
        b,metrics=update_history(a,[status("good","ok",1),status("bad","failed",2)],
                                 "2026-11-10T22:30:00Z")
        self.assertEqual(b["days"]["2026-11-10"]["run_count"],2)
        self.assertEqual(metrics["good"]["observed_checks"],2)
        self.assertEqual(metrics["bad"]["consecutive_failures"],2)
        c,metrics=update_history(b,[status("good","ok",1),status("bad","ok",2)],
                                "2026-11-11T00:10:00Z")
        self.assertEqual(metrics["bad"]["observed_success_pct"],33.3)
        self.assertEqual(metrics["bad"]["consecutive_failures"],0)
        self.assertEqual(metrics["bad"]["last_success_at"],"2026-11-11T00:10:00Z")

    def test_disabled_source_does_not_count_as_failure(self):
        a,_=update_history({},[status("x","ok",1)],"2026-11-10T12:00:00Z")
        b,metrics=update_history(a,[status("x","disabled",0)],"2026-11-11T12:00:00Z")
        self.assertEqual(metrics["x"]["observed_checks"],1)
        self.assertEqual(metrics["x"]["consecutive_failures"],0)
        self.assertNotIn("x",b["days"]["2026-11-11"]["sources"])

    def test_retention_is_bounded_and_not_backfilled(self):
        first,_=update_history({},[status("old","failed",1)],"2026-01-01T12:00:00Z")
        new,metrics=update_history(first,[status("new","ok",1)],"2026-11-10T12:00:00Z")
        self.assertEqual(list(new["days"]),["2026-11-10"])
        self.assertEqual(metrics["new"]["observed_checks"],1)
        self.assertNotIn("old",new["source_state"])

    def test_invalid_utc_timestamp_rejected(self):
        with self.assertRaises(ValueError):
            update_history({},[],"2026-11-10T12:00:00")

    def test_disk_report_roundtrip(self):
        history,_=update_history({},[status("feed","rate_limited",1)],"2026-11-10T12:00:00Z")
        with tempfile.TemporaryDirectory() as folder:
            path=Path(folder)/"health.json"
            write_report(history,path)
            loaded=json.loads(path.read_text())
        self.assertEqual(loaded["days"]["2026-11-10"]["sources"]["feed"]["rate_limited"],1)
        self.assertEqual(loaded["source_state"]["feed"]["consecutive_failures"],1)

if __name__=="__main__":
    unittest.main()
