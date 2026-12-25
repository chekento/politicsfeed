from pathlib import Path
import base64,io,hashlib
from zipfile import ZipFile
root=Path('staging')
raw=b''.join(base64.b64decode(p.read_bytes()) for p in sorted(root.glob('native-*.b64')))
assert hashlib.sha256(raw).hexdigest()=='da4c8f44ac51f253e1ea45b7645869ab6902f6df1953ff472e9aeacb552c7c2b'
with ZipFile(io.BytesIO(raw)) as z:
 entries=sorted(z.infolist(),key=lambda e:e.header_offset)
 prefix=b''.join(raw[e.header_offset:end] for e,end in zip(entries,[e.header_offset for e in entries[1:]]+[z.start_dir]) if e.filename!='resources.arsc' and not e.filename.startswith('assets/'))
(root/'PoliticsFeed-0.1.59-lab.apk').write_bytes(prefix+(root/'signed59.tail').read_bytes())
