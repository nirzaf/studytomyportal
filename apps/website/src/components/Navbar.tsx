import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { track } from '@/lib/marketingAnalytics';
import { PortalLink } from './marketing/Links';

const items = [
  [
    'Platform',
    [
      ['Overview', '/#platform'],
      ['Try a lesson', '/#lesson'],
      ['Plans', '/#plans'],
    ],
  ],
  ['How it works', '/#how'],
  ['Subjects', '/#subjects'],
  ['Curriculums', '/#curriculums'],
  [
    'Online tutoring',
    [
      ['Tutoring options', '/#tutoring'],
      ['Book a free trial', '/book-trial/'],
    ],
  ],
  [
    'Resources',
    [
      ['Exam boards', '/exam-boards/'],
      ['Home schooling', '/home-school/'],
      ['FAQs', '/#faq'],
      ['Contact', '/contact/'],
    ],
  ],
  ['About', '/about/'],
] as const;

export function Brand() {
  return (
    <Link prefetch={false} className="brand" href="/" aria-label="Studytomy home">
      <Image src="/studytomy-mark.png" width={43} height={43} alt="" priority />
      Studytomy
    </Link>
  );
}

export default function Navbar() {
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState('');
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  function close() {
    setOpen('');
    setMobile(false);
  }
  useEffect(() => {
    function outside(event: Event) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, []);
  return (
    <header
      ref={header}
      className="topbar"
      onClick={(e) => {
        if ((e.target as Element).closest('a')) close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          if (open) {
            header.current?.querySelector<HTMLButtonElement>('.drop [aria-expanded="true"]')?.focus();
            setOpen('');
          } else if (mobile) {
            close();
            toggle.current?.focus();
          }
        }
      }}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="wrap navigation">
        <Brand />
        <button
          className="mobile-toggle"
          aria-expanded={mobile}
          aria-controls="main-nav"
          aria-label={mobile ? 'Close menu' : 'Open menu'}
          ref={toggle}
          onClick={() => {
            setOpen('');
            setMobile(!mobile);
          }}
        >
          {mobile ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" className={mobile ? 'expanded' : ''} aria-label="Main">
          {items.map(([label, target], i) =>
            typeof target === 'string' ? (
              <Link prefetch={false} key={label} href={target} onFocus={() => setOpen('')}>
                {label}
              </Link>
            ) : (
              <div
                key={label}
                className="drop"
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen('');
                }}
              >
                <button
                  aria-controls={'nav-' + i}
                  aria-expanded={open === label}
                  onClick={() => setOpen(open === label ? '' : label)}
                >
                  {label}
                  <ChevronDown size={14} />
                </button>
                <div id={'nav-' + i} hidden={open !== label}>
                  {target.map(([title, href]) => (
                    <Link
                      prefetch={false}
                      key={title}
                      href={href}
                      onClick={() => {
                        if (href === '/book-trial/') track('tutoring_trial_click', 'nav');
                        if (href === '/contact/') track('contact_click', 'nav');
                      }}
                    >
                      {title}
                    </Link>
                  ))}
                </div>
              </div>
            ),
          )}
          <PortalLink className="mobile-login" at="nav" to="login">
            Sign in
          </PortalLink>
        </nav>
        <div className="nav-actions">
          <PortalLink at="nav" to="login">
            Sign in
          </PortalLink>
          <PortalLink at="nav" className="nav-cta">
            Explore Portal <ArrowUpRight size={16} />
          </PortalLink>
        </div>
      </div>
    </header>
  );
}
