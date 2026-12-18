import datetime as dt
import importlib.util
import tempfile
from pathlib import Path
import unittest

spec=importlib.util.spec_from_file_location("release_index",Path(__file__).resolve().parents[1]/"scripts/export_app_release_index.py")
index=importlib.util.module_from_spec(spec)
spec.loader.exec_module(index)

class ReleaseIndexTest(unittest.TestCase):
    def test_only_approved_public_fields_are_kept(self):
        now=dt.datetime(2026,12,17,4,tzinfo=dt.timezone.utc)
        common={"published_at":"2026-12-17T01:00:00Z","prerelease":True}
        apk=dict(name="PoliticsFeed-0.1.50-lab.apk",size=5000,state="uploaded")
        got=index.reduce_releases([
            dict(common,tag_name="v0.1.50-lab",draft=False,body="internal",assets=[{"download_url":"private"},dict(apk,download_url="private")]),
            dict(common,tag_name="v0.1.51-lab",draft=True),
            dict(common,tag_name="v0.1.52-lab",draft=False,published_at="2026-12-18T01:00:00Z")
        ],now)
        self.assertEqual(len(got["releases"]),1)
        self.assertEqual(got["releases"][0],dict(common,tag_name="v0.1.50-lab",draft=False,assets=[apk]))
    def test_empty_response_preserves_previous_index(self):
        with tempfile.TemporaryDirectory() as tmp:
            out=Path(tmp)/"app-releases.json"
            out.write_text("before")
            with self.assertRaises(ValueError):
                index.write_index(out,{"releases":[]})
            self.assertEqual(out.read_text(),"before")

if __name__=="__main__":
    unittest.main()
