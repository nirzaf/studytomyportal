"""Single-consumer offline batch. The catalogue is mounted read-only by the operator."""
import fcntl
import hashlib
import json
import os
from pathlib import Path
import resource
import signal
import subprocess
import time

STATE = Path('/state')
ROOT = Path(__file__).parent
stopping = False


def synthesizer():
    import onnxruntime as rt
    from kokoro_onnx import Kokoro
    opts = rt.SessionOptions()
    opts.intra_op_num_threads = 3
    opts.inter_op_num_threads = 1
    session = rt.InferenceSession("/models/kokoro-v1.0.int8.onnx", opts, providers=["CPUExecutionProvider"])
    return Kokoro.from_session(session, "/models/voices-v1.0.bin")


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def atomic(path, obj):
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n')
    tmp.replace(path)


def stop(*_):
    global stopping
    stopping = True


def generate(synth, profile, item, path):
    import numpy as np
    cfg = profile['processing']
    pcm, rate = synth.create(item['spoken'], voice=profile['speaker'], speed=profile['speed'], lang='en-gb')
    if rate != cfg['sampleRate'] or not np.isfinite(pcm).all() or np.mean(np.abs(pcm) >= .999) > .001:
        raise ValueError('invalid signal')
    active = np.flatnonzero(np.abs(pcm) > .01)
    if not len(active):
        raise ValueError('silent')
    pcm = pcm[max(0, active[0]-rate//20):active[-1]+rate//6]
    duration = len(pcm)/rate
    if not max(.4, len(item['spoken'].split())*.12) < duration < 20:
        raise ValueError('unexpected duration')
    tmp = path.with_suffix('.part.mp3')
    ff = ['ffmpeg','-nostdin','-loglevel','error','-xerror','-threads','1']
    subprocess.run([*ff,'-y','-f','f32le','-ar',str(rate),'-ac','1','-i','pipe:0',
                    '-af',f"loudnorm=I={cfg['lufs']}:TP={cfg['peak']}:LRA=7",'-ar',str(rate),
                    '-b:a',str(cfg['kbps'])+'k',str(tmp)],input=pcm.astype('<f4').tobytes(),check=True,timeout=45)
    raw = subprocess.check_output([*ff,'-i',str(tmp),'-f','f32le','pipe:1'],timeout=20)
    decoded = np.frombuffer(raw, dtype='<f4')
    if abs(len(decoded)-len(pcm)) > rate*.05 or not .02 < np.max(np.abs(decoded)) < 1:
        raise ValueError('bad encoded audio')
    tmp.replace(path)
    return duration


def batch():
    profile = json.loads((ROOT/'voice-profile.json').read_text())
    lines = json.loads((ROOT/'approved.json').read_text())
    assert len(lines) and len({x['id'] for x in lines}) == len(lines)
    assert digest(Path('/models')/profile['model']) == profile['revision']
    assert digest(Path('/models/voices-v1.0.bin')) == profile['voices']
    assert profile['speaker'] == 'bf_emma' and profile['engine'] == 'kokoro-onnx==0.7.0'
    cache = STATE/'cache'
    cache.mkdir(exist_ok=True)
    manifest = {}
    synth = None
    metrics = dict(queued=len(lines), generated=0, hits=0, failed=0)
    for item in lines:
        (STATE/"heartbeat").touch()
        if stopping or (STATE/'cancel').exists():
            return
        key = hashlib.sha256(json.dumps([profile,item],sort_keys=True,ensure_ascii=False).encode()).hexdigest()
        path = cache/(key+'.mp3')
        receipt = cache/(key+'.json')
        meta = json.loads(receipt.read_text()) if receipt.exists() else {}
        if path.is_file() and digest(path) == meta.get('sha256'):
            metrics['hits'] += 1
        else:
            synth = synth or synthesizer()
            for attempt in range(3):
                try:
                    started, cpu = time.monotonic(), time.process_time()
                    duration = generate(synth,profile,item,path)
                    elapsed = time.monotonic()-started
                    meta = dict(sha256=digest(path),duration=duration,bytes=path.stat().st_size)
                    atomic(receipt,meta)
                    metrics['generated'] += 1
                    print(json.dumps(dict(key=key,elapsed=elapsed,rtf=elapsed/duration,cpu=time.process_time()-cpu)),flush=True)
                    break
                except (ValueError, RuntimeError, subprocess.SubprocessError) as error:
                    print(key,type(error).__name__,flush=True)
                    if attempt == 2:
                        metrics['failed'] += 1
                    else:
                        time.sleep(2**attempt)
        metrics.update(queued=metrics['queued']-1,peakKiB=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
                       disk=sum(p.stat().st_size for p in cache.iterdir()))
        atomic(STATE/'metrics.json',metrics)
        if metrics['disk'] > 25_000_000_000:
            raise RuntimeError('storage budget')
        manifest[item['id']] = dict(key=key,**meta)
    if metrics['failed'] or stopping or (STATE/'cancel').exists():
        return
    live = STATE/'manifest.json'
    if live.exists() and json.loads(live.read_text()) != manifest:
        atomic(STATE/'previous.json',json.loads(live.read_text()))
    atomic(live,manifest)


if __name__ == '__main__':
    signal.signal(signal.SIGTERM,stop)
    with (STATE/'worker.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        batch()
