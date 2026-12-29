import Link from 'next/link';
import { useEffect, useState } from 'react';
import { essential, readConsent, saveConsent, type Preferences } from '@/lib/consent';

const options = [
  ['analytics', 'Analytics', 'Measure visits and interactions to improve the website.'],
  ['functional', 'Functional', 'Recognise this browser across visits.'],
  ['marketing', 'Marketing', 'Allow advertising partners to personalise content.'],
] as const;

export function Choices({ onSave }: { onSave: (preferences: Preferences) => void }) {
  const [choices, setChoices] = useState(essential);
  useEffect(() => {
    const timer = setTimeout(() => setChoices(readConsent() ?? essential), 0);
    return () => clearTimeout(timer);
  }, []);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(choices);
      }}
    >
      <p>
        We store your choices in this browser. See our{' '}
        <Link prefetch={false} href="/terms/#privacy-policy">
          privacy policy
        </Link>
        .
      </p>
      {options.map(([key, name, description]) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={choices[key]}
            onChange={(e) => setChoices({ ...choices, [key]: e.target.checked })}
          />
          <span>
            <strong>{name}</strong> {description}
          </span>
        </label>
      ))}
      <button type="submit">Save preferences</button>
    </form>
  );
}
export default function ConsentForm() {
  const [error, setError] = useState(false);
  return (
    <section className="privacy">
      <h1>Cookie preferences</h1>
      <Choices
        onSave={(choices) => {
          if (saveConsent(choices)) window.location.reload();
          else setError(true);
        }}
      />
      {error && <p role="alert">We couldn’t save your preferences. Check your browser’s storage settings and try again.</p>}
    </section>
  );
}
