import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Choices } from '@/components/ConsentForm';
import { essential, readConsent, saveConsent, type Preferences } from '@/lib/consent';

export default function CookieConsent() {
  const [prompt, setPrompt] = useState(false);
  const [settings, setSettings] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (readConsent()) return;
    const timer = setTimeout(() => setPrompt(true), 2000);
    return () => clearTimeout(timer);
  }, []);
  function decide(choices: Preferences) {
    saveConsent(choices);
    setPrompt(false);
  }
  if (!prompt || router.pathname === '/consent-preferences') return null;
  return (
    <aside aria-label="Cookie choices" className="cookie-panel privacy">
      {settings ? (
        <>
          <button onClick={() => setSettings(false)}>Back</button>
          <Choices onSave={decide} />
        </>
      ) : (
        <div className="cookie-summary wrap">
          <p>
            Choose whether to allow optional cookies and browser storage for analytics, personalisation and marketing.{' '}
            <Link prefetch={false} href="/terms/#privacy-policy">
              Privacy policy
            </Link>
          </p>
          <div>
            <button onClick={() => decide(essential)}>Reject all</button>
            <button onClick={() => setSettings(true)}>Settings</button>
            <button onClick={() => decide({ analytics: true, marketing: true, functional: true })}>
              Accept all
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
