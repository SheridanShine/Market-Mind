'use client';

import { useState } from 'react';
import { MiniChart } from '@/components/MiniChart';
import { EconomicCalendarList } from '@/components/EconomicCalendarList';
import { NewsFeed } from '@/components/NewsFeed';

const CHART_GROUPS = {
  Crypto: [
    { title: 'BTC/USD',  symbol: 'BTC-USD' },
    { title: 'ETH/USD',  symbol: 'ETH-USD' },
    { title: 'SOL/USD',  symbol: 'SOL-USD' },
    { title: 'BNB/USD',  symbol: 'BNB-USD' },
    { title: 'XRP/USD',  symbol: 'XRP-USD' },
    { title: 'ADA/USD',  symbol: 'ADA-USD' },
  ],
  Indexes: [
    { title: 'SPX',   symbol: '^GSPC'     },
    { title: 'NDX',   symbol: '^NDX'      },
    { title: 'DJI',   symbol: '^DJI'      },
    { title: 'RUT',   symbol: '^RUT'      },
    { title: 'DXY',   symbol: 'DX-Y.NYB'  },
    { title: 'XAU',   symbol: 'GC=F'      },
  ],
  Forex: [
    { title: 'EUR/USD', symbol: 'EURUSD=X' },
    { title: 'GBP/USD', symbol: 'GBPUSD=X' },
    { title: 'USD/JPY', symbol: 'JPY=X'    },
    { title: 'AUD/USD', symbol: 'AUDUSD=X' },
    { title: 'USD/CAD', symbol: 'CAD=X'    },
    { title: 'USD/CHF', symbol: 'CHF=X'    },
  ],
};

type Tab = keyof typeof CHART_GROUPS;
const TABS: Tab[] = ['Indexes', 'Forex', 'Crypto'];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('Indexes');
  const charts = CHART_GROUPS[activeTab];
  const isCrypto = activeTab === 'Crypto';

  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      padding: 12, gap: 12, overflow: 'hidden', position: 'relative', zIndex: 1,
    }}>

      {/* Command row */}
      <div className="flex items-center justify-between" style={{ flexShrink: 0 }}>
        <div className="flex items-stretch" style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
          {TABS.map((tab, i) => {
            const isActive = tab === activeTab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="mono"
                style={{
                  padding: '6px 16px',
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  borderLeft: i === 0 ? 'none' : '1px solid var(--color-border)',
                  background: isActive ? 'var(--color-panel-raised)' : 'transparent',
                  color: isActive ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                  boxShadow: isActive ? 'inset 0 -2px 0 var(--color-accent)' : 'none',
                  transition: 'all 0.1s',
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--color-text-tertiary)' }}>
          <span className="live-tick" />
          LIVE · 60S POLL
        </div>
      </div>

      {/* Quote ribbon */}
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, flexShrink: 0 }}
        className="quote-grid"
      >
        {charts.map((chart, i) => (
          <div key={`${activeTab}-${i}`} className="animate-liquid-in" style={{ animationDelay: `${i * 0.03}s` }}>
            <MiniChart {...chart} isCrypto={isCrypto} />
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 12, minHeight: 0 }}>
        <EconomicCalendarList />
        <NewsFeed />
      </div>

      <style>{`
        @media (min-width: 640px) { .quote-grid { grid-template-columns: repeat(3, 1fr) !important; } }
        @media (min-width: 1024px) { .quote-grid { grid-template-columns: repeat(6, 1fr) !important; } }
      `}</style>
    </div>
  );
}
