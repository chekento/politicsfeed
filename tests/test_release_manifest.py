import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
import zipfile
spec=importlib.util.spec_from_file_location('release_manifest',Path(__file__).resolve().parents[1]/'scripts/release_manifest.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
class ReleaseManifestTests(unittest.TestCase):
 def test_hashes_exact_embedded_assets(self):
  with tempfile.TemporaryDirectory() as d:
   path=Path(d)/'test.apk'
   with zipfile.ZipFile(path,'w') as z:z.writestr('assets/politicsfeed/snapshot-manifest.json',json.dumps({'files':{'index.html':'example'}}))
   first=module.manifest(path,'a'*40);self.assertEqual(first,module.manifest(path,'a'*40));self.assertEqual(first['apk_bytes'],path.stat().st_size)
   self.assertEqual(first['version'],'0.1.25-alpha','Release metadata must match the current Android version')
   self.assertEqual(len(first['apk_sha256']),64)
   with self.assertRaises(ValueError):module.manifest(path,'main')
 def test_rejects_bundled_gallery(self):
  with tempfile.TemporaryDirectory() as d:
   path=Path(d)/'test.apk'
   with zipfile.ZipFile(path,'w') as z:
    z.writestr('assets/politicsfeed/snapshot-manifest.json',json.dumps({'files':{'index.html':'example'}}))
    z.writestr('assets/politicsfeed/docs/screenshots/large.png',b'not needed')
   with self.assertRaises(ValueError):module.manifest(path,'a'*40)
if __name__=='__main__':unittest.main()

