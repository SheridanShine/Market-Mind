'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';
import { SettingsModal } from './SettingsModal';

const NAV_ITEMS = [
  { href: '/',         label: 'OVERVIEW',  key: 'F1' },
  { href: '/economic', label: 'CALENDAR',  key: 'F2' },
  { href: '/earnings', label: 'EARNINGS',  key: 'F3' },
  { href: '/charts',   label: 'CHARTS',    key: 'F4' },
  { href: '/tools',    label: 'TOOLS',     key: 'F5' },
];

function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function Navbar() {
  const pathname = usePathname();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const now = useClock();

  const utc = now
    ? now.toLocaleTimeString('en-GB', { hour12: false, timeZone: 'UTC' })
    : '--:--:--';

  return (
    <>
      <header
        className="sticky top-0 z-50"
        style={{
          background: 'var(--color-bg-secondary)',
          borderBottom: '1px solid var(--color-border-strong)',
        }}
      >
        <nav
          className="flex items-stretch"
          style={{ height: 44 }}
        >
          {/* Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0"
            style={{ padding: '0 16px', borderRight: '1px solid var(--color-border)' }}
          >
            <span
              aria-hidden
              style={{
                width: 16, height: 16,
                background: 'var(--color-accent)',
                display: 'inline-block',
                clipPath: 'polygon(0 0, 100% 50%, 0 100%, 22% 50%)',
              }}
            />
            <span
              className="mono"
              style={{ fontSize: 15, fontWeight: 700, letterSpacing: '0.16em', color: 'var(--color-text-primary)' }}
            >
              AXIS
            </span>
            <span
              className="mono"
              style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.22em', color: 'var(--color-text-tertiary)', paddingTop: 2 }}
            >
              TERMINAL
            </span>
          </Link>

          {/* Tab strip */}
          <div className="flex items-stretch">
            {NAV_ITEMS.map(({ href, label, key }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-2 group"
                  style={{
                    padding: '0 15px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    color: isActive ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                    borderRight: '1px solid var(--color-border)',
                    borderBottom: isActive ? '2px solid var(--color-accent)' : '2px solid transparent',
                    background: isActive ? 'var(--color-panel)' : 'transparent',
                    transition: 'color 0.12s, background 0.12s',
                  }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = 'var(--color-text-primary)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = 'var(--color-text-secondary)'; }}
                >
                  <span
                    style={{
                      fontSize: 9,
                      color: isActive ? 'var(--color-accent-dim)' : 'var(--color-text-tertiary)',
                    }}
                  >
                    {key}
                  </span>
                  {label}
                </Link>
              );
            })}
          </div>

          {/* Right rail: clock + settings */}
          <div className="flex items-stretch ml-auto">
            <div
              className="hidden sm:flex items-center gap-2 mono"
              style={{
                padding: '0 14px',
                borderLeft: '1px solid var(--color-border)',
                fontSize: 11,
                color: 'var(--color-text-secondary)',
              }}
            >
              <span className="live-tick" />
              <span style={{ color: 'var(--color-text-data)' }}>{utc}</span>
              <span style={{ color: 'var(--color-text-tertiary)', fontSize: 9, letterSpacing: '0.1em' }}>UTC</span>
            </div>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center justify-center"
              style={{
                width: 44,
                borderLeft: '1px solid var(--color-border)',
                color: 'var(--color-text-secondary)',
                cursor: 'pointer',
                background: 'transparent',
                transition: 'color 0.12s, background 0.12s',
              }}
              aria-label="Settings"
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-accent)'; e.currentTarget.style.background = 'var(--color-panel)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-secondary)'; e.currentTarget.style.background = 'transparent'; }}
            >
              <Settings size={15} strokeWidth={1.8} />
            </button>
          </div>
        </nav>
      </header>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </>
  );
}
