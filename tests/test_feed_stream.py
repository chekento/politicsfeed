"""Large RSS archives stop once enough valid title metadata has arrived."""
import io
from pathlib import Path
import sys
import unittest
import xml.etree.ElementTree as ET
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from refresh import LIMIT_BYTES, MAX_PER_SOURCE, fetch_source, parse_feed, parse_feed_stream

SOURCE={'id':'stream','name':'Stream','country':'DK','region':'DK','type':'official','site':'example.org','url':'https://example.org/feed'}

class FeedStreamTests(unittest.TestCase):
    def test_large_archive_stops_after_valid_items_without_loading_tail(self):
        body=b'<rss><channel>'+b''.join(('<item><title>Session '+str(i)+'</title><link>https://example.org/'+str(i)+'</link></item>').encode() for i in range(100))+b'<description>'+b'x'*(LIMIT_BYTES+100)+b'</description></channel></rss>'
        stream=io.BytesIO(body)
        class Tracked(io.BytesIO):
            consumed=0
            def read(self,count):
                data=super().read(count);self.consumed+=len(data);return data
        tracked=Tracked(body)
        rows=fetch_source(SOURCE,opener=lambda *a,**k:tracked)
        self.assertEqual(len(rows),MAX_PER_SOURCE)
        self.assertLess(tracked.consumed,32768)
        self.assertEqual(rows[0]['url'],'https://example.org/0')

    def test_invalid_links_do_not_consume_valid_item_quota(self):
        body=b'<rss><channel>'+b'<item><title>Unsafe</title><link>https://attacker.test/x</link></item>'*40+b'<item><title>Allowed</title><link>/safe</link></item></channel></rss>'
        rows=fetch_source(SOURCE,opener=lambda *a,**k:io.BytesIO(body))
        self.assertEqual([x['url'] for x in rows],['https://example.org/safe'])

    def test_stream_matches_atom_rdf_and_rss_metadata(self):
        for body in [b'<rss><channel><item><title>Law</title><link>/law</link></item></channel></rss>',b'<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Law</title><link href="/law"/><updated>2026-11-14T12:00:00Z</updated></entry></feed>',b'<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/"><item><title>Law</title><link>/law</link></item></rdf:RDF>']:
            self.assertEqual(list(parse_feed_stream(io.BytesIO(body))),list(parse_feed(body)))

    def test_size_limit_and_invalid_or_truncated_documents(self):
        with self.assertRaises(ValueError):list(parse_feed_stream(io.BytesIO(b'<rss><channel><title>'+b'x'*(LIMIT_BYTES+1))))
        with self.assertRaises(ValueError):list(parse_feed_stream(io.BytesIO(b'<html><title>Denied</title></html>')))
        with self.assertRaises(ET.ParseError):list(parse_feed_stream(io.BytesIO(b'<rss><channel><item>')))

if __name__=='__main__':unittest.main()
