import sys
import json
import tempfile
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from refresh import collect, allowed_link, parse_feed, publish_snapshot, records_from_items, snapshot_articles


class FeedTests(unittest.TestCase):
    def test_small_publisher_countries_under_load(self):
        def row(code, i, day):
            return dict(country=code,region=code,source_id=code,id=code+str(i),
                        stale=False,published_at=f"2026-12-{day:02d}T12:00:00Z")
        data=[row("DE",i,21) for i in range(1600)]+[row("EE",i,19) for i in range(20)]
        data.extend(row("LV",i,10) for i in range(19))
        chosen=snapshot_articles(data)
        self.assertEqual(len(chosen),1500)
        self.assertEqual(sum(r["country"]=="EE" for r in chosen),12)
        self.assertEqual(sum(r["country"]=="LV" for r in chosen),1)
        self.assertEqual(len(set(r["id"] for r in chosen)),1500)
        self.assertEqual(chosen,sorted(chosen,key=lambda r:r["published_at"],reverse=True))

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

    def test_snapshot_keeps_national_coverage_under_the_title_limit(self):
        def row(identifier, day, country, region=None, stale=False):
            return dict(id=identifier, published_at=f"2026-11-{day:02}T12:00:00Z",
                        country=country, region=region or country, stale=stale)

        articles = [
            row("small-country-earlier", 12, "NZ"),
            row("international", 21, "GLOBAL"),
            row("cache", 22, "AT", stale=True),
            row("busy-latest", 20, "DE"),
            row("regional", 17, "AT", "WIEN"),
            row("busy", 19, "DE"),
            row("small-country", 13, "NZ"),
            row("austria", 11, "AT"),
        ]
        selected = snapshot_articles(articles, limit=4)
        self.assertEqual([item["id"] for item in selected],
                         ["cache", "busy-latest", "small-country", "austria"])
        self.assertEqual(len(snapshot_articles(articles, limit=2)), 2)
        self.assertEqual(len(snapshot_articles(articles, limit=20)), len(articles))

    def test_preserves_titles_when_the_publisher_requires_exact_reproduction(self):
        source=dict(id="source",name="Publisher",type="official",country="IN",region="IN",
                    url="https://example.org/feed",preserve_titles=True)
        items=[dict(title="An  exact title & update",link="/one",published_at=None),
               dict(title="A"*241,link="/two",published_at=None)]
        rows=records_from_items(source,items,["example.org"])
        self.assertEqual([item["title"] for item in rows], ["An  exact title & update"])

    def test_published_snapshot_survives_a_complete_outage_or_oversized_update(self):
        with tempfile.TemporaryDirectory() as folder:
            path=Path(folder)/"news.json"
            original=dict(status="ok",articles=["original"])
            self.assertTrue(publish_snapshot(original,path))
            self.assertFalse(publish_snapshot(dict(status="stale",articles=[]),path))
            with self.assertRaisesRegex(ValueError,"byte limit"):
                publish_snapshot(dict(status="ok",articles=["à"*1_000_000]),path)
            self.assertEqual(json.loads(path.read_bytes()),original)
            updated=dict(status="partial",articles=["new result"])
            self.assertTrue(publish_snapshot(updated,path))
            self.assertEqual(json.loads(path.read_bytes()),updated)
            self.assertEqual(list(Path(folder).iterdir()),[path])

if __name__ == "__main__":
    unittest.main()
