import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (element: HTMLElement, options: Record<string, unknown>) => string;
      remove: (widgetId: string) => void;
      reset: (widgetId?: string) => void;
    };
  }
}

type Props = {
  action: 'lead_intake' | 'career_intake';
  onToken: (token: string) => void;
  resetKey?: number;
};

export const isTurnstileConfigured = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
export const isTurnstileRequired = process.env.NEXT_PUBLIC_TURNSTILE_REQUIRED === 'true';

export default function TurnstileWidget({ action, onToken, resetKey = 0 }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const previousResetKey = useRef(resetKey);
  const [error, setError] = useState('');
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const renderWidget = useCallback(() => {
    if (!siteKey || !container.current || !window.turnstile || widgetId.current) return;
    widgetId.current = window.turnstile.render(container.current, {
      sitekey: siteKey,
      action,
      appearance: 'interaction-only',
      callback: (token: string) => { setError(''); onToken(token); },
      'expired-callback': () => onToken(''),
      'error-callback': () => { onToken(''); setError('Security verification failed to load. Please retry.'); },
    });
  }, [action, onToken, siteKey]);

  useEffect(() => {
    renderWidget();
    return () => {
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = undefined;
    };
  }, [renderWidget]);

  useEffect(() => {
    if (previousResetKey.current === resetKey) return;
    previousResetKey.current = resetKey;
    onToken('');
    setError('');
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
  }, [onToken, resetKey]);

  if (!siteKey) {
    return isTurnstileRequired
      ? <p role="alert" className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">Security verification is not configured. Please contact StudyToMy on WhatsApp.</p>
      : null;
  }
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={renderWidget} />
      <div ref={container} className="mt-3 min-h-[65px]" aria-label="Security verification" />
      {error && <p role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
    </>
  );
}
