"""Optional lossless export of the playable models. Existing GLBs are kept."""
import base64, gzip, json
from pathlib import Path
folder = Path(__file__).resolve().parents[1] / 'resources' / 'models'
for file in sorted(folder.glob('*.js')):
    name = file.stem
    target = file.with_suffix('.glb')
    encoded = json.loads(file.read_text('ascii').split('=', 1)[1].strip().rstrip(';'))
    data = gzip.decompress(base64.b64decode(encoded, validate=True))
    assert data[:4] == b'glTF'
    if target.exists():
        print('Kept', target.name)
    else:
        with target.open('xb') as out:
            out.write(data)
        print('Exported', target.name)
