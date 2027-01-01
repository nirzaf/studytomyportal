"""Verify the private batch, then stage approved static speech and grouped public replies."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

from worker import atomic, digest

source = Path(sys.argv[1])
package = Path('packages/tomy')
profile = json.loads((package/'voice-profile.json').read_text())
catalogue = json.loads(subprocess.check_output(['bun', 'scripts/tomy-voice/catalogue.ts', '--include-replies']))
manifest = json.loads((source/'manifest.json').read_text())
if set(manifest) != {row['id'] for row in catalogue}:
    raise ValueError('Incorrect catalogue')
tips = package/'assets'/'tips'
replies = package/'assets'/'replies'
tips.mkdir(exist_ok=True)
replies.mkdir(exist_ok=True)
entries, responses = [], []
pcm = bytearray()
cfg = profile['processing']
rate = cfg['sampleRate']
ffmpeg = ['ffmpeg', '-nostdin', '-v', 'error', '-xerror']


def decode(path):
    return subprocess.check_output([*ffmpeg, '-i', str(path), '-ar', str(rate), '-ac', '1', '-f', 'f32le', 'pipe:1'])


for item in catalogue:
    receipt = manifest[item['id']]
    key = hashlib.sha256(json.dumps([profile,item],sort_keys=True,ensure_ascii=False).encode()).hexdigest()
    path = source/'cache'/(key+'.mp3')
    sha = digest(path)
    if receipt['key'] != key or sha != receipt['sha256'] or path.stat().st_size != receipt['bytes']:
        raise ValueError(item['id'])
    data = decode(path)
    seconds = len(data) / (4 * rate)
    if abs(seconds - receipt['duration']) > .05:
        raise ValueError('Incomplete clip ' + item['id'])
    if item['audience'] == 'challenge':
        # A single URL hides which reaction, answer or retry is playing.
        responses.append(dict(**item, start=len(pcm) / (4 * rate), seconds=seconds))
        pcm.extend(data)
        pcm.extend(bytes(4 * (rate // 4)))
    else:
        name = 'tomy-tip-' + key[:16] + '-' + sha[:16] + '.mp3'
        shutil.copyfile(path, tips/name)
        entries.append(dict(**item,path='/'+name,sha256=sha))

with TemporaryDirectory(dir=replies) as tmp:
    bank = Path(tmp)/'bank.mp3'
    subprocess.run([*ffmpeg, '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', 'pipe:0',
                    '-b:a', str(cfg['kbps'])+'k', str(bank)], input=pcm, check=True)
    if not responses or abs(len(decode(bank)) - len(pcm)) > rate * 4 * .05:
        raise ValueError('Incomplete challenge bank')
    sha = digest(bank)
    name = 'tomy-replies-' + sha[:16] + '-v1.mp3'
    bank.replace(replies/name)

profile_hash = digest(package/'voice-profile.json')
atomic(replies/'manifest.json', dict(profile=profile_hash, path='/'+name, sha256=sha, entries=responses))
atomic(tips/'manifest.json', dict(profile=profile_hash, entries=entries))
print(len(entries), 'verified study tips and', len(responses), 'grouped challenge replies')
