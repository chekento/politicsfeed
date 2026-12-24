from pathlib import Path
import base64,io,hashlib
from zipfile import ZipFile
root=Path('staging')
raw=b''.join(base64.b64decode(p.read_bytes()) for p in sorted(root.glob('native-*.b64')))
assert hashlib.sha256(raw).hexdigest()=='d271681f971acd943194ad9bbc6325ba08a4a73e309be7d33432098f436a46c7'
with ZipFile(io.BytesIO(raw)) as z:
 start=z.getinfo('resources.arsc').header_offset
 end=min([f.header_offset for f in z.infolist() if f.header_offset>start]+[z.start_dir])
 prefix=raw[:start]+raw[end:z.start_dir]
(root/'PoliticsFeed-0.1.57-lab.apk').write_bytes(prefix+(root/'signed57.tail').read_bytes())
