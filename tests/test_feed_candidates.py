import sys
import unittest
from pathlib import Path
from unittest.mock import Mock
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from probe_feed_candidates import inspect_candidate, prepare

class FeedProbeTest(unittest.TestCase):
    def setUp(self):
        self.c={"id":"candidate","country":"AA","name":"Example","scope":"regional_news","transport":"rss","documentation":"https://example.org/docs","candidate_endpoint":"https://example.org/rss","endpoint_verification":"provider_link_confirmed","enabled":False,"status":"discovery","rights_status":"review_required"}
    def test_inventory_does_not_contact_provider(self):
        fetch=Mock()
        row=inspect_candidate(self.c,fetcher=fetch)
        self.assertEqual(row["status"],"not_probed")
        fetch.assert_not_called()
    def test_success_not_activation(self):
        fetch=Mock(return_value=[{"published_at":"2026-11-25T00:00:00Z","title":"Private fixture"}])
        row=inspect_candidate(self.c,probe=True,fetcher=fetch)
        self.assertEqual(row["metadata_count"],1)
        self.assertEqual(row["dated_count"],1)
        self.assertFalse(row["eligible_for_activation"])
        self.assertNotIn("title",row)
        self.assertFalse(fetch.call_args.args[0]["enabled"])
    def test_unsafe_or_unreviewed(self):
        for changes in ({"endpoint_verification":"unverified"},{"enabled":True},{"candidate_endpoint":"http://example.org/rss"},{"candidate_endpoint":"https://other.org/rss"},{"candidate_endpoint":"https://example.org@other.org/rss"},{"transport":"api"},{"candidate_endpoint":None}):
            fetch=Mock()
            row=inspect_candidate(dict(self.c,**changes),probe=True,fetcher=fetch)
            self.assertEqual(row["status"],"needs_endpoint_review")
            fetch.assert_not_called()
    def test_failure_isolated(self):
        fetch=Mock(side_effect=TimeoutError())
        row=inspect_candidate(self.c,probe=True,fetcher=fetch)
        self.assertEqual(row["status"],"failed")
        self.assertFalse(row["eligible_for_activation"])

if __name__=="__main__":unittest.main()
