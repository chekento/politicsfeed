import fcntl
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from run_live_news import approved_sources, run


def collector(sources, *, failed=False):
    rows = [dict(id=source['id'], state='failed' if failed else 'ok', count=0 if failed else 1,
                 attempts=1, **({'error': 'Test outage'} if failed else {})) for source in sources]
    if failed:
        return [], rows, rows
    return [
        dict(id=source['id'], source_id=source['id'], source_name=source['name'], title='Service test item',
             url='https://' + source['site'] + '/test', type=source['type'], region=source['region'],
             country=source['country'], published_at=None, stale=False)
        for source in sources
    ], rows, []


class LiveNewsOperationsTest(unittest.TestCase):
    def test_publish_probe_and_outage_retains_last_good_file(self):
        with TemporaryDirectory() as root:
            state = Path(root) / 'private'
            public = Path(root) / 'www'
            source_count = len(approved_sources())
            result = run(public, state, collector)
            self.assertEqual(result['status'], 'published', result)
            self.assertEqual(result['collection']['ok'], source_count)
            file = public / 'v1/news.json'
            original = file.read_bytes()
            self.assertEqual(len(json.loads(original)['payload']['snapshot']['articles']), source_count)
            self.assertEqual(list((public / 'v1').iterdir()), [file])
            probe = subprocess.check_output(['node', ROOT / 'scripts/check_live_news.cjs', file], text=True)
            self.assertEqual(json.loads(probe)['source_count'], source_count)
            result = run(public, state, lambda sources: collector(sources, failed=True))
            self.assertEqual(result['status'], 'failed')
            self.assertIn('Previous publication retained', result['error'])
            self.assertEqual(file.read_bytes(), original)
            self.assertEqual(json.loads((state / 'last-run.json').read_bytes())['status'], 'failed')

    def test_separates_state_and_public_output_and_skips_competing_worker(self):
        with TemporaryDirectory() as root:
            state = Path(root) / 'private'
            public = Path(root) / 'www'
            with self.assertRaisesRegex(ValueError, 'must be separate'):
                run(public, public / 'private', collector)
            state.mkdir()
            with (state / 'refresh.lock').open('a') as lock:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                self.assertEqual(run(public, state, collector), {'status': 'busy'})
                self.assertFalse(public.exists())


if __name__ == '__main__':
    unittest.main()
