'use client';

import Link from 'next/link';
import { Calculator, Percent, ArrowRight } from 'lucide-react';

const TOOLS = [
  { href: '/tools/forex',   icon: Percent,    code: 'FX-SIZE', name: 'Forex Position Size', desc: 'Lot sizing from account risk and stop distance.' },
  { href: '/tools/futures', icon: Calculator, code: 'FUT-SIZE', name: 'Futures Position Size', desc: 'Contract count from tick value and risk budget.' },
];

export default function Tools() {
  return (
    <div className="flex-1 overflow-y-auto" style={{ padding: 12 }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div className="panel" style={{ padding: '10px 14px', marginBottom: 12 }}>
          <h1 className="mono" style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Tools</h1>
          <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 3 }}>Risk and position-sizing utilities.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
          {TOOLS.map(({ href, icon: Icon, code, name, desc }) => (
            <Link key={href} href={href} className="panel glass-interactive" style={{ padding: 16, textDecoration: 'none', display: 'block' }}>
              <div className="flex items-center justify-between" style={{ marginBottom: 10 }}>
                <div style={{ width: 30, height: 30, border: '1px solid var(--color-border-strong)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-accent)' }}>
                  <Icon size={15} />
                </div>
                <span className="mono" style={{ fontSize: 9.5, color: 'var(--color-text-tertiary)', letterSpacing: '0.1em' }}>{code}</span>
              </div>
              <div className="flex items-center justify-between">
                <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>{name}</h3>
                <ArrowRight size={14} style={{ color: 'var(--color-text-tertiary)' }} />
              </div>
              <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 5, lineHeight: 1.4 }}>{desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
