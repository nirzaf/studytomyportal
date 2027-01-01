"""Validate a local copy of a finished private batch before staging a release in Git."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys

from worker import atomic, digest

source = Path(sys.argv[1])
package = Path('packages/tomy')
profile = json.loads((package/'voice-profile.json').read_text())
catalogue = json.loads(subprocess.check_output(['bun', 'scripts/tomy-voice/catalogue.ts']))
manifest = json.loads((source/'manifest.json').read_text())
assert set(manifest) == {row['id'] for row in catalogue}
dest = package/'assets'/'tips'
dest.mkdir(exist_ok=True)
entries = []
for item in catalogue:
    receipt = manifest[item['id']]
    key = hashlib.sha256(json.dumps([profile,item],sort_keys=True,ensure_ascii=False).encode()).hexdigest()
    path = source/'cache'/(key+'.mp3')
    sha = digest(path)
    if receipt['key'] != key or sha != receipt['sha256'] or path.stat().st_size != receipt['bytes']:
        raise ValueError(item['id'])
    subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', str(path), '-f', 'null', '-'],check=True)
    name = 'tomy-tip-' + key[:16] + '-' + sha[:16] + '.mp3'
    shutil.copyfile(path, dest/name)
    entries.append(dict(**item,path='/'+name,sha256=sha))
atomic(dest/'manifest.json', dict(profile=digest(package/'voice-profile.json'),entries=entries))
print(len(entries), 'verified study tips')
