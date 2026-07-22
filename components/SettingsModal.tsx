'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

type Tab = 'filters' | 'account';
const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD', 'CNY'];
const IMPACTS: { key: 'All' | 'Low' | 'Medium' | 'High'; color: string }[] = [
  { key: 'All', color: 'var(--color-accent)' },
  { key: 'Low', color: 'var(--color-positive)' },
  { key: 'Medium', color: 'var(--color-warning)' },
  { key: 'High', color: 'var(--color-negative)' },
];

export function SettingsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<Tab>('filters');
  const { settings, setImpactFilter, setCurrency } = useSettings();
  const impactFilter = settings.impactFilter;
  const selectedCurrency = settings.currency;

  useEffect(() => { if (isOpen) setActiveTab('filters'); }, [isOpen]);
  if (!isOpen) return null;

  const pill = (active: boolean, color?: string) => ({
    padding: '6px 12px',
    fontSize: 11,
    fontWeight: 600,
    fontFamily: 'var(--font-mono)',
    letterSpacing: '0.04em',
    cursor: 'pointer',
    borderRadius: 'var(--radius-sm)',
    border: `1px solid ${active ? (color ?? 'var(--color-accent)') : 'var(--color-border)'}`,
    background: active ? 'var(--color-panel-raised)' : 'transparent',
    color: active ? (color ?? 'var(--color-accent)') : 'var(--color-text-secondary)',
    transition: 'all 0.1s',
  }) as React.CSSProperties;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.72)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="panel" style={{ width: '100%', maxWidth: 440, overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
        <div className="panel-head">
          <span className="panel-title">Settings</span>
          <button onClick={onClose} style={{ color: 'var(--color-text-secondary)', background: 'transparent', cursor: 'pointer', display: 'flex' }} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <div className="flex items-stretch" style={{ borderBottom: '1px solid var(--color-border)' }}>
          {(['filters', 'account'] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)} className="mono" style={{
              flex: 1, padding: '9px 0', fontSize: 10.5, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer',
              background: 'transparent',
              color: activeTab === t ? 'var(--color-accent)' : 'var(--color-text-secondary)',
              boxShadow: activeTab === t ? 'inset 0 -2px 0 var(--color-accent)' : 'none',
            }}>{t}</button>
          ))}
        </div>

        <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {activeTab === 'filters' ? (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span className="mono" style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)' }}>Impact</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {IMPACTS.map(({ key, color }) => (
                    <button key={key} onClick={() => setImpactFilter(key)} style={{ ...pill(impactFilter === key, color), textAlign: 'center' }}>{key}</button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span className="mono" style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)' }}>Currency</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button onClick={() => setCurrency('All')} style={pill(selectedCurrency === 'All')}>All</button>
                  {CURRENCIES.map(c => (
                    <button key={c} onClick={() => setCurrency(c)} style={pill(selectedCurrency === c)}>{c}</button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="mono" style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-text-tertiary)' }}>Account</span>
              <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Broker and data-provider credentials can be configured here once a connection is established.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
