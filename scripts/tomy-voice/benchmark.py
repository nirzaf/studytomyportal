"""Measure real synthesis of batches, including the first model load. No playback or cached copies."""
import json
import resource
import time

from compare import SAMPLES
from worker import synthesizer

start = time.monotonic()
voice = synthesizer()
for target in [5, 30, 60, 600]:
    seconds = count = 0
    cpu = time.process_time()
    while seconds < target:
        data, rate = voice.create(SAMPLES[count % len(SAMPLES)], voice="bf_emma", speed=0.9, lang="en-gb")
        seconds += len(data) / rate
        count += 1
    elapsed = time.monotonic() - start
    print(json.dumps(dict(target=target, seconds=seconds, elapsed=elapsed, cpu=time.process_time()-cpu,
                          peakKiB=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss, rtf=elapsed/seconds, clips=count)), flush=True)
    start = time.monotonic()
