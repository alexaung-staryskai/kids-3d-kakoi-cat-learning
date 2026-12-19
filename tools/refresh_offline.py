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
    raw = (root / 'models' / (key+'.glb')).read_bytes()
    emit(key, encode(gzip.compress(raw, compresslevel=6, mtime=0)))
audio = {p.relative_to(root/'audio').as_posix(): encode(p.read_bytes()) for p in sorted((root/'audio').rglob('*.mp3'))}
emit('audio-data', {'audio':audio, 'data':data})
print('Updated offline resources for',len(data['manifest']['cast']),'models and',len(audio),'audio files.')
