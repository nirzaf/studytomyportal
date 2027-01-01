import { useState } from 'react';
import { login, prepareResult, useProfile } from '@/lib/progress/account';
export function Completion({ id, title }: { id: string; title: string }) {
  const p = useProfile(),
    [error, set] = useState(false);
  if (p.enabled)
    return (
      <a className="play-link" href="/progress">
        See my progress
      </a>
    );
  return (
    <aside className="play-panel">
      <h3>Great work! Keep your progress.</h3>
      <p>
        Sign in with Studytomy to save this result and continue learning on
        another device.
      </p>
      <div className="play-actions">
        <button
          className="play-primary"
          onClick={() => {
            try {
              if (prepareResult(id, title)) {
                location.assign(p.account ? '/progress' : login);
                return;
              }
            } catch {
              /* Cannot store recovery */
            }
            set(true);
          }}
        >
          {p.account ? 'Review and save result' : 'Sign in & Save Progress'}
        </button>
        <a href="/">Continue without signing in</a>
      </div>
      {error && (
        <p role="status">
          This tab cannot hold your result during sign-in. You can still review
          it here.
        </p>
      )}
    </aside>
  );
}
