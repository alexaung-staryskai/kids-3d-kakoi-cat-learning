"""Recreate the direct-file cache using Python 3.9+ and the native assets."""
from pathlib import Path
import base64, gzip, json
root = Path(__file__).resolve().parents[1] / 'resources'
offline = root / 'offline'
offline.mkdir(exist_ok=True)
def encode(data):
    return base64.b64encode(data).decode('ascii')
def emit(key, value):
    data = json.dumps(value, separators=(',', ':'), ensure_ascii=True)
    (offline / (key + '.js')).write_text('window.meadowFiles[' + json.dumps(key) + ']=' + data + ';\n', encoding='ascii')
def names(folder, suffix):
    return sorted(p.stem for p in (root / folder).glob('*' + suffix))
data = {p.stem: json.loads(p.read_text(encoding='utf-8')) for p in (root / 'data').glob('*.json')}
assert data['manifest']['voices'] == names('audio/story','.mp3'), 'Update the voices in manifest.json'
assert sorted(data['music']) == names('audio/music','.mp3'), 'Check music.json'
for key in data['manifest']['cast']:
    for suffix in ('','Find','Win','Fly'):
        assert (root / 'audio' / 'characters' / (key+suffix+'.mp3')).is_file()
    assert (root / 'portraits' / (key+'.jpg')).is_file()
    glb = root / 'models' / (key+'.glb')
    packed = glb.with_suffix('.js')
    if glb.exists():
        payload = encode(gzip.compress(glb.read_bytes(), compresslevel=6, mtime=0))
        packed.write_text('window.meadowFiles[' + json.dumps(key) + ']=' + json.dumps(payload) + ';\n', encoding='ascii')
    assert packed.is_file(), key
emit('settings',data)
# One local script per clip. File pages can load scripts without cross-origin fetches.
(offline/'audio-data.js').unlink(missing_ok=True)
(offline/'sound').mkdir(exist_ok=True)
audio=sorted((root/'audio').rglob('*.mp3'))
for p in audio:
    emit('sound/'+p.parent.name+'-'+p.stem,encode(p.read_bytes()))
print('Updated offline resources for',len(data['manifest']['cast']),'models and',len(audio),'independent clips.')
