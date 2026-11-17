import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from refresh import parse_feed, allowed_link, date_iso, collect, records_from_items


class FeedTests(unittest.TestCase):
    def test_rss(self):
        xml = b'<rss><channel><item><title>Parliament decision</title><link>https://example.org/a</link><pubDate>Tue, 10 Nov 2026 19:00:00 GMT</pubDate><description>Not collected</description></item></channel></rss>'
        rows = list(parse_feed(xml))
        self.assertEqual(rows[0]["title"], "Parliament decision")
        self.assertEqual(rows[0]["link"], "https://example.org/a")
        self.assertNotIn("description", rows[0])
        self.assertEqual(rows[0]["published_at"], "2026-11-10T19:00:00Z")

    def test_atom(self):
        xml = b'<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Public record</title><link href="https://example.org/b"/><updated>2026-11-10T18:00:00Z</updated></entry></feed>'
        self.assertEqual(list(parse_feed(xml))[0]["title"], "Public record")

    def test_reject_unsafe_link(self):
        for link in ["http://example.org/a", "https://example.org.evil.test/", "javascript:alert(1)", "https://127.0.0.1/admin", "https://evil.test@other.org/"]:
            self.assertFalse(allowed_link(link, "example.org"))

    def test_disable_feed(self):
        articles, status, errors = collect([{"id":"disabled", "enabled":False}])
        self.assertEqual((articles,errors), ([],[]))
        self.assertEqual(status[0]["state"],"disabled")

    def test_official_pdf_spaces_and_control_characters(self):
        source={"id":"test-feed","name":"Official","type":"official","country":"RO","region":"RO","url":"https://example.org/feed"}
        rows=records_from_items(source,[{"title":"PDF","link":"/document name.pdf","published_at":None},{"title":"Bad","link":"https://example.org/a\nb","published_at":None}],["example.org"])
        self.assertEqual(len(rows),1)
        self.assertEqual(rows[0]["url"],"https://example.org/document%20name.pdf")

if __name__ == "__main__":
    unittest.main()
