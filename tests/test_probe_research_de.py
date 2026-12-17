import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1] / 'scripts'))
from probe_research import probe_publishers


def item(key, host='feed.example.org', country='DE', enabled=True):
    return {'id': key, 'country': country, 'enabled': enabled, 'url': 'https://'+host+'/'+key}


class PublisherProbe(unittest.TestCase):
    def test_metadata_scope_and_refusals(self):
        calls=[]
        def fetch(source):
            calls.append(source['id'])
            if source['id']=='one':
                return {'id':'one', 'state':'rate_limited', 'error':'HTTP 429'}
            return {'id':source['id'], 'state':'ok'}
        rows=probe_publishers([item('one'),item('two'),item('off',enabled=False),
                              item('three','other.example.org'),item('different',country='FR')],probe=fetch)
        self.assertCountEqual(calls,['one','three'])
        self.assertEqual(len(rows),3)
        self.assertEqual(rows[1]['state'],'not_checked')
        self.assertEqual(rows[1]['error'],'host_backoff')

    def test_no_attempt_after_deadline(self):
        with patch('probe_research.probe_feed') as fetch:
            rows=probe_publishers([item('one')],budget=0,probe=fetch)
        fetch.assert_not_called()
        self.assertEqual(rows[0]['error'],'time_budget')


if __name__ == '__main__':
    unittest.main()
