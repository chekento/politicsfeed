"""No-network regression tests for resilient deferred-RSS ingestion."""
import sys
import io
import threading
import unittest
import urllib.error
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from refresh import collect, fetch_source, parse_feed, allowed_link

XML = b'<rss><channel><item><title>Parliament election debate</title><link>https://example.org/one</link><pubDate>Tue, 10 Nov 2026 19:00:00 GMT</pubDate></item></channel></rss>'


def source(sid,enabled=True,url=None):
    return {"id": sid, "name": sid, "country": "DE", "region": "DE", "type": "official", "enabled": enabled,
            "site": "example.org", "url": url or "https://example.org/feed"}


class MockResponse:
    def __init__(self, data):
        self.data = io.BytesIO(data)
    def __enter__(self):
        return self
    def __exit__(self,*args):
        pass
    def read(self, count):
        return self.data.read(count)


class IngestionTests(unittest.TestCase):
    def test_relative_official_links_still_enforce_allowlist(self):
        xml = b'<rss><channel><item><title>Budget &amp;nbsp; 2027</title><link>//example.org/a</link></item><item><title>Law</title><link>/b</link></item><item><title>Missing</title></item><item><title>Unsafe</title><link>//evil.test/c</link></item><item><title>Insecure</title><link>http://example.org/d</link></item><item><title>Script</title><link>javascript:alert(1)</link></item></channel></rss>'
        records = fetch_source(source('official'), opener=lambda req,timeout: MockResponse(xml))
        self.assertEqual([r['url'] for r in records], ['https://example.org/a', 'https://example.org/b'])
        self.assertEqual(records[0]['title'], 'Budget 2027')

    def test_source_failure_does_not_block_later_feeds(self):
        attempts = {}
        lock = threading.Lock()
        def opener(req, timeout):
            with lock:
                attempts[req.full_url] = attempts.get(req.full_url, 0) + 1
            if req.full_url.endswith("/bad"):
                raise urllib.error.URLError("test DNS")
            return MockResponse(XML)
        feeds = [source("broken", url="https://example.org/bad"),
                 source("healthy", url="https://example.org/good"),
                 source("disabled",enabled=False)]
        articles, statuses, errors = collect(feeds, opener=opener, workers=2)
        self.assertEqual(len(articles), 1)
        self.assertEqual([s["state"] for s in statuses], ["failed", "ok", "disabled"])
        self.assertEqual(attempts["https://example.org/bad"],2)
        self.assertEqual(attempts["https://example.org/good"],1)
        self.assertEqual(statuses[0]["attempts"],2)
        self.assertEqual(statuses[1]["attempts"],1)
        self.assertEqual(errors[0]["attempts"],2)

    def test_retry_attempt_only_after_entire_first_pass(self):
        # single worker makes first pass ordering observable
        call_order = []
        def opener(req, timeout):
            call_order.append(req.full_url)
            if req.full_url.endswith("bad") and call_order.count(req.full_url)==1:
                raise urllib.error.URLError("temporary")
            return MockResponse(XML)
        feeds=[source("bad",url="https://example.org/bad"),source("good",url="https://example.org/good")]
        _, statuses, errors=collect(feeds,opener=opener,workers=1)
        self.assertEqual(call_order,["https://example.org/bad","https://example.org/good","https://example.org/bad"])
        self.assertEqual(statuses[0]["state"],"ok")
        self.assertEqual(statuses[0]["attempts"],2)
        self.assertFalse(errors)

    def test_http_429_and_403_are_not_bypassed(self):
        for code,state in [(403,"blocked"),(429,"rate_limited")]:
            counter=[]
            def opener(req,timeout):
                counter.append(1)
                raise urllib.error.HTTPError(req.full_url,code,"denied",None,None)
            _, statuses, errors = collect([source("x")],opener=opener)
            self.assertEqual(statuses[0]["state"],state)
            self.assertEqual(statuses[0]["attempts"],1)
            self.assertEqual(len(counter),1)
            self.assertEqual(len(errors),1)

    def test_invalid_feed_skipped_not_retried(self):
        _,statuses,errors=collect([source("bad",url="http://example.org/feed"),source("disabled",enabled=False)])
        self.assertEqual([s["state"] for s in statuses],["invalid","disabled"])
        self.assertEqual(errors[0]["attempts"],0)

    def test_link_hosts_and_scheme(self):
        self.assertTrue(allowed_link("https://news.example.org/post",["example.org"]))
        self.assertFalse(allowed_link("https://example.org.attacker.test/post",["example.org"]))
        self.assertFalse(allowed_link("http://example.org/post",["example.org"]))
        self.assertFalse(allowed_link("https://127.0.0.1/private",["example.org"]))

    def test_html_block_page_not_successfully_parsed_as_empty_rss(self):
        with self.assertRaises(ValueError):
            list(parse_feed(b"<html><title>Access denied</title></html>"))

    def test_rdf_feed(self):
        rdf=b'<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/"><item><title>Parliament</title><link>https://example.org/a</link></item></rdf:RDF>'
        self.assertEqual(list(parse_feed(rdf))[0]["title"],"Parliament")


if __name__ == "__main__":
    unittest.main()


