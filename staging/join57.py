from pathlib import Path
import base64,io,hashlib
from zipfile import ZipFile
root=Path('staging')
raw=b''.join(base64.b64decode(p.read_bytes()) for p in sorted(root.glob('native-*.b64')))
assert hashlib.sha256(raw).hexdigest()=='d271681f971acd943194ad9bbc6325ba08a4a73e309be7d33432098f436a46c7'
with ZipFile(io.BytesIO(raw)) as z:
 entries=sorted(z.infolist(),key=lambda e:e.header_offset)
 prefix=b''.join(raw[e.header_offset:end] for e,end in zip(entries,[e.header_offset for e in entries[1:]]+[z.start_dir]) if e.filename!='resources.arsc' and not e.filename.startswith('assets/'))
(root/'PoliticsFeed-0.1.57-lab.apk').write_bytes(prefix+(root/'signed57.tail').read_bytes())
