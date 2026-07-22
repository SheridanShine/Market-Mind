'use client';

import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { fetchEconomicCalendar, filterTodayEvents, type CalendarEvent } from '@/app/actions/fetchEconomicCalendar';
import { useSettings } from '@/context/SettingsContext';

const IMPACT: Record<string, { color: string; label: string }> = {
  High:   { color: 'var(--color-negative)', label: 'HIGH' },
  Medium: { color: 'var(--color-warning)',  label: 'MED'  },
  Low:    { color: 'var(--color-positive)', label: 'LOW'  },
};

function applySettingsFilter(events: CalendarEvent[], impactFilter: string, currency: string): CalendarEvent[] {
  if (impactFilter === 'All' && (currency === 'All' || !currency)) return events;
  return events.filter((e) => {
    const impactOk = impactFilter === 'All' || e.impact === impactFilter;
    const currencyOk = currency === 'All' || !currency || e.currency === currency;
    return impactOk && currencyOk;
  });
}

export function EconomicCalendarList() {
  const { settings } = useSettings();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchEconomicCalendar();
        const today = await filterTodayEvents(data);
        const filtered = applySettingsFilter(today, settings.impactFilter, settings.currency);
        const sorted = filtered.sort((a, b) => {
          const order: Record<string, number> = { High: 0, Medium: 1, Low: 2 };
          return (order[a.impact] ?? 3) - (order[b.impact] ?? 3);
        });
        setEvents(sorted.slice(0, 9));
      } catch {
        setError('CALENDAR FEED UNAVAILABLE');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [settings.impactFilter, settings.currency]);

  return (
    <div className="panel flex flex-col h-full overflow-hidden">
      <div className="panel-head">
        <span className="panel-title">Economic Calendar · Today</span>
        <Link
          href="/economic"
          className="mono flex items-center gap-1"
          style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--color-text-secondary)', textDecoration: 'none' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-accent)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
        >
          FULL WEEK <ArrowRight size={11} />
        </Link>
      </div>

      {/* Column header */}
      <div
        className="mono"
        style={{
          display: 'grid',
          gridTemplateColumns: '52px 34px 1fr 52px 52px 52px',
          gap: 8,
          padding: '5px 12px',
          fontSize: 9,
          fontWeight: 600,
          letterSpacing: '0.1em',
          color: 'var(--color-text-tertiary)',
          borderBottom: '1px solid var(--color-border)',
          background: 'var(--color-well)',
        }}
      >
        <span>TIME</span>
        <span>CCY</span>
        <span>EVENT</span>
        <span style={{ textAlign: 'right' }}>ACT</span>
        <span style={{ textAlign: 'right' }}>FCST</span>
        <span style={{ textAlign: 'right' }}>PREV</span>
      </div>

      <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto' }}>
        {loading ? (
          <div className="mono" style={{ padding: 16, fontSize: 11, color: 'var(--color-text-tertiary)' }}>LOADING…</div>
        ) : error ? (
          <div className="mono" style={{ padding: 16, fontSize: 11, color: 'var(--color-negative)' }}>{error}</div>
        ) : events.length === 0 ? (
          <div className="mono" style={{ padding: 16, fontSize: 11, color: 'var(--color-text-tertiary)' }}>NO EVENTS SCHEDULED</div>
        ) : (
          events.map((event, i) => {
            const imp = IMPACT[event.impact] ?? IMPACT.Low;
            const hasActual = !!event.actual;
            const beat = hasActual && event.forecast
              ? parseFloat(event.actual) >= parseFloat(event.forecast)
              : null;
            const timeShort = event.time === 'All Day' ? '—' : event.time.replace(/\s?(AM|PM)/i, m => m.trim().toUpperCase());
            return (
              <div
                key={i}
                className="data-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '52px 34px 1fr 52px 52px 52px',
                  gap: 8,
                  padding: '7px 12px',
                  alignItems: 'center',
                  borderBottom: '1px solid var(--color-border-faint)',
                  borderLeft: `2px solid ${imp.color}`,
                }}
              >
                <span className="mono" style={{ fontSize: 10.5, color: 'var(--color-text-secondary)' }}>{timeShort}</span>
                <span className="mono" style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--color-accent)' }}>{event.currency}</span>
                <span
                  style={{
                    fontSize: 12, color: 'var(--color-text-primary)', lineHeight: 1.3,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}
                  title={event.title}
                >
                  {event.title}
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: 10.5, textAlign: 'right', fontWeight: 600,
                    color: beat === null ? 'var(--color-text-data)' : beat ? 'var(--color-positive)' : 'var(--color-negative)',
                  }}
                >
                  {event.actual || '·'}
                </span>
                <span className="mono" style={{ fontSize: 10.5, textAlign: 'right', color: 'var(--color-text-secondary)' }}>{event.forecast || '·'}</span>
                <span className="mono" style={{ fontSize: 10.5, textAlign: 'right', color: 'var(--color-text-tertiary)' }}>{event.previous || '·'}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
