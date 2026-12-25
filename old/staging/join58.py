from pathlib import Path
import base64,io,hashlib
from zipfile import ZipFile
root=Path('staging')
raw=b''.join(base64.b64decode(p.read_bytes()) for p in sorted(root.glob('native-*.b64')))
assert hashlib.sha256(raw).hexdigest()=='5fee9c72af9fa9c669f76f1dd6a5d8565d6a354af320784f8ee4f2925f95ac48'
with ZipFile(io.BytesIO(raw)) as z:
 entries=sorted(z.infolist(),key=lambda e:e.header_offset)
 prefix=b''.join(raw[e.header_offset:end] for e,end in zip(entries,[e.header_offset for e in entries[1:]]+[z.start_dir]) if e.filename!='resources.arsc' and not e.filename.startswith('assets/'))
(root/'PoliticsFeed-0.1.58-lab.apk').write_bytes(prefix+(root/'signed58.tail').read_bytes())
