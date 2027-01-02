import { useEffect, useState } from 'react';
import {
  sync,
  login,
  useProfile,
  offer,
  discard,
  safeReturn,
} from '@/lib/progress/account';
import { progressEvent } from '@/lib/progress/changes';
import { useProgress } from '@/hooks/use-progress';
import { createTab, tab } from '@/lib/progress/tab';
import { collectRecords } from '@/lib/progress/records';
import { EPOCH_KEY } from '@/lib/progress/store';
import { practiceTelemetryOutbox } from '@/lib/progress/telemetry-outbox';
export function RecordSync() {
  useEffect(() => {
    const detachOutbox = practiceTelemetryOutbox.attachLifecycleListeners();
    if (!import.meta.env.VITE_PRACTICE_RECORDS) return detachOutbox;
    let timer: number | undefined;
    const refresh = () => {
      if (!document.hidden) void sync();
    };
    const change = () => {
      if (!timer)
        timer = window.setTimeout(() => {
          timer = undefined;
          void sync('save');
        }, 1400);
    };
    const show = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    refresh();
    const interval = setInterval(refresh, 60000);
    window.addEventListener(progressEvent, change);
    window.addEventListener('focus', refresh);
    window.addEventListener('online', refresh);
    window.addEventListener('pageshow', show);
    return () => {
      detachOutbox();
      clearTimeout(timer);
      clearInterval(interval);
      window.removeEventListener(progressEvent, change);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('online', refresh);
      window.removeEventListener('pageshow', show);
    };
  }, []);
  return null;
}
function olderHistory() {
  const copy = createTab(() => undefined);
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (
      key &&
      /^(just-maths:g5:|studytomy\.(iprimary|games|mastery)\.)/.test(key)
    )
      copy.setItem(key, localStorage.getItem(key) ?? '');
  }
  return collectRecords(copy);
}
function Backup({ account }: { account: string }) {
  const { exportJson, importJson, resetAll } = useProgress();
  const [draft, setDraft] = useState(''),
    [note, setNote] = useState('');
  async function run(action: 'export' | 'import' | 'reset') {
    await sync('read');
    if (tab.scope !== account) {
      setNote('Check your LMS session and try again.');
      return;
    }
    if (action === 'export') {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(
        new Blob([exportJson()], { type: 'application/json' }),
      );
      link.download = 'studytomy-maths.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      return;
    }
    if (action === 'reset') {
      if (
        window.confirm(
          'Clear maths recovery in this tab? Online history will remain.',
        )
      ) {
        resetAll();
        setDraft('');
        setNote('Maths recovery cleared.');
      }
      return;
    }
    if (
      !window.confirm(
        'Replace maths recovery in this tab and include this backup in online saving for the current account?',
      )
    )
      return;
    const result = importJson(draft);
    if (!result.ok) {
      setNote(result.error);
      return;
    }
    setDraft('');
    setNote('Imported into this tab. Check online saving status above.');
    await sync('save');
  }
  return (
    <details>
      <summary>Maths backup for this tab</summary>
      <p>
        Exports may include your typed answers. Keep the file private. Online
        history is separate.
      </p>
      <div className="play-actions">
        <button onClick={() => void run('export')}>Export JSON</button>
        <button onClick={() => void run('reset')}>Clear maths recovery</button>
      </div>
      <label>
        Choose your own maths backup{' '}
        <input
          type="file"
          accept=".json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setDraft('');
            if (file.size > 4194304) {
              setNote('Choose a file up to 4 MiB.');
              return;
            }
            try {
              setDraft(await file.text());
            } catch {
              setNote('Could not read the file.');
            }
          }}
        />
      </label>
      <textarea
        aria-label="Paste your maths backup"
        className="w-full border p-2"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
      <button
        className="play-link"
        disabled={!draft.trim()}
        onClick={() => void run('import')}
      >
        Import JSON
      </button>
      <p role="status">{note}</p>
    </details>
  );
}
export function RecordSettings() {
  const p = useProfile(),
    [confirm, setConfirm] = useState(false),
    [legacy, setLegacy] = useState(false);
  const pending = p.account ? offer() : null;
  const [returnTo, setReturnTo] = useState('');
  useEffect(() => {
    try {
      setLegacy(!!localStorage.getItem(EPOCH_KEY));
    } catch {
      /* No legacy storage */
    }
  }, [p.account]);
  if (!p.account)
    return (
      <section className="play-panel">
        <h1>My progress</h1>
        <p>
          Sign in with Studytomy to keep your learning history, revisit mistakes
          and continue on another device.
        </p>
        <div className="play-actions">
          <a className="play-primary" href={login}>
            Sign in with Studytomy
          </a>
          <a href="/">Continue practising</a>
        </div>
        <p role="status">{p.error}</p>
        <h2>Example progress · preview only</h2>
        <p>Fractions · 4 out of 5 correct</p>
        <progress aria-label="Example accuracy" value={4} max={5} />
      </section>
    );
  return (
    <section className="play-panel">
      <h2>Online saving</h2>
      <p>
        Saving is {p.enabled ? 'on' : 'off'} for this tab. Enable it to save
        future activity. Typed answers and drafts stay on this device. Saving a
        daily challenge sends five option IDs for scoring.
      </p>
      {returnTo && !pending && !p.error && (
        <a className="play-link" href={returnTo}>
          Result saved · Return to activity
        </a>
      )}
      {pending && (
        <div className="play-panel">
          <h3>Save just this result?</h3>
          <p>{pending.title}</p>
          <div className="play-actions">
            <button
              disabled={p.busy}
              onClick={() => {
                setReturnTo(safeReturn(pending.path));
                void sync('import', pending.rows);
              }}
            >
              Save this result
            </button>
            <button onClick={discard}>Skip</button>
            <a href={safeReturn(pending.path)}>Return to activity</a>
          </div>
        </div>
      )}
      <div className="play-actions">
        <button
          disabled={p.busy}
          onClick={() => void sync(p.enabled ? 'pause' : 'enable')}
        >
          {p.enabled ? 'Pause saving' : 'Enable online saving'}
        </button>
        <button onClick={() => void sync('read')}>Refresh summary</button>
        {p.enabled && (
          <button onClick={() => void sync('save')}>Save latest changes</button>
        )}
        {legacy && !pending && (
          <button
            onClick={() => {
              if (
                window.confirm(
                  'Only on your own device: import the previous local maths and library history into this LMS account?',
                )
              )
                void sync('import', olderHistory());
            }}
          >
            Import older browser history
          </button>
        )}
        <button
          disabled={p.busy}
          onClick={() => (confirm ? void sync('delete') : setConfirm(true))}
        >
          {confirm
            ? 'Confirm deletion across all devices'
            : 'Delete all online Practice records'}
        </button>
        {confirm && <button onClick={() => setConfirm(false)}>Cancel</button>}
      </div>
      <p role="status">{p.error ?? (p.busy ? 'Saving…' : '')}</p>
      {p.enabled && <Backup account={p.account} />}
    </section>
  );
}
