"""Private spool. Only a host operator can request the bundled catalogue."""
import json
import signal
import sys
import time
import worker

root = worker.STATE
heartbeat = root/'heartbeat'
pending = root/'pending'
active = root/'active'
if '--health' in sys.argv:
    sys.exit(0 if heartbeat.exists() and time.time()-heartbeat.stat().st_mtime < 120 and not (root/'failed').exists() else 1)

signal.signal(signal.SIGTERM, worker.stop)
signal.signal(signal.SIGINT, worker.stop)
while not worker.stopping:
    heartbeat.touch()
    if not active.exists() and pending.exists():
        pending.replace(active)
    if active.exists():
        (root/'failed').unlink(missing_ok=True)
        try:
            with (root/'worker.lock').open('a') as lock:
                worker.fcntl.flock(lock, worker.fcntl.LOCK_EX | worker.fcntl.LOCK_NB)
                worker.batch()
            if worker.stopping:
                break
            if (root/'cancel').exists():
                (root/'cancel').unlink()
                active.replace(root/'cancelled')
            elif json.loads((root/'metrics.json').read_text())['failed']:
                active.replace(root/'failed')
            else:
                active.replace(root/'completed')
        except Exception as exc:
            print('Batch failed', type(exc).__name__, flush=True)
            active.replace(root/'failed')
    time.sleep(2)
