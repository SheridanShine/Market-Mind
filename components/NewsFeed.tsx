'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { fetchNews } from '@/app/actions/fetchNews';

interface NewsItem {
  title: string;
  link: string;
  source: string;
  time: string;
  category: string;
  imageUrl: string | null;
  contentSnippet: string;
}

const TABS = ['General', 'Stock', 'Crypto', 'Forex'];

export function NewsFeed() {
  const [activeTab, setActiveTab] = useState('General');
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadNews = useCallback(async (tab: string, isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const data = await fetchNews(tab);
      if (data?.length > 0) setNews(data);
      else { setNews([]); setError('NO WIRE ITEMS — FEED MAY BE OFFLINE'); }
    } catch {
      setError('WIRE FEED ERROR');
      setNews([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadNews(activeTab); }, [activeTab, loadNews]);

  const handleTab = (tab: string) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    setNews([]);
  };

  return (
    <div className="panel flex flex-col h-full overflow-hidden">
      <div className="panel-head">
        <span className="panel-title">Newswire</span>
        <div className="flex items-center gap-3">
          {/* Tabs */}
          <div className="flex items-stretch" style={{ borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
            {TABS.map((tab, i) => {
              const isActive = tab === activeTab;
              return (
                <button
                  key={tab}
                  onClick={() => handleTab(tab)}
                  className="mono"
                  style={{
                    padding: '3px 9px',
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    borderLeft: i === 0 ? 'none' : '1px solid var(--color-border)',
                    background: isActive ? 'var(--color-accent)' : 'transparent',
                    color: isActive ? '#17130a' : 'var(--color-text-secondary)',
                    transition: 'all 0.1s',
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => loadNews(activeTab, true)}
            disabled={refreshing || loading}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 22, height: 22, cursor: 'pointer',
              background: 'transparent', border: 'none',
              color: refreshing ? 'var(--color-accent)' : 'var(--color-text-tertiary)',
              opacity: (refreshing || loading) ? 0.5 : 1,
            }}
            aria-label="Refresh wire"
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-accent)')}
            onMouseLeave={e => (e.currentTarget.style.color = refreshing ? 'var(--color-accent)' : 'var(--color-text-tertiary)')}
          >
            <RefreshCw size={12} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
          </button>
        </div>
      </div>

      <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto' }}>
        {loading ? (
          <div className="mono" style={{ padding: 16, fontSize: 11, color: 'var(--color-text-tertiary)' }}>
            LOADING {activeTab.toUpperCase()} WIRE…
          </div>
        ) : error ? (
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
            <span className="mono" style={{ fontSize: 11, color: 'var(--color-negative)' }}>{error}</span>
            <button onClick={() => loadNews(activeTab)} className="btn-glass">Retry</button>
          </div>
        ) : news.length > 0 ? (
          news.map((item, i) => {
            const hasSnippet = item.contentSnippet &&
              item.contentSnippet.toLowerCase().trim() !== item.title.toLowerCase().trim() &&
              item.contentSnippet.length > 30;
            return (
              <a
                key={i}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="data-row"
                style={{
                  display: 'block',
                  padding: '9px 12px',
                  borderBottom: '1px solid var(--color-border-faint)',
                  textDecoration: 'none',
                }}
              >
                <div className="flex items-center gap-2" style={{ marginBottom: 3 }}>
                  <span className="mono" style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '0.05em', color: 'var(--color-accent)', textTransform: 'uppercase' }}>
                    {item.source}
                  </span>
                  <span className="mono" style={{ fontSize: 9.5, color: 'var(--color-text-tertiary)' }}>{item.time}</span>
                  <span className="mono" style={{ marginLeft: 'auto', fontSize: 9, color: 'var(--color-text-tertiary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    {item.category}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 12.5, fontWeight: 500, color: 'var(--color-text-primary)', lineHeight: 1.35,
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}
                >
                  {item.title}
                </div>
                {hasSnippet && (
                  <div
                    style={{
                      fontSize: 11.5, color: 'var(--color-text-secondary)', lineHeight: 1.4, marginTop: 2,
                      display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                    }}
                  >
                    {item.contentSnippet}
                  </div>
                )}
              </a>
            );
          })
        ) : (
          <div className="mono" style={{ padding: 16, fontSize: 11, color: 'var(--color-text-tertiary)' }}>NO ITEMS</div>
        )}
      </div>
    </div>
  );
}
