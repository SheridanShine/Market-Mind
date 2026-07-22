'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { fetchEconomicCalendarForWeek } from '@/app/actions/fetchEconomicCalendar';
import { SettingsModal } from '@/components/SettingsModal';
import { useSettings } from '@/context/SettingsContext';

type EventItem = {
  time: string;
  title: string;
  impact: string;
  country: string;
};

type DayData = {
  name: string;
  year: number;
  month: number;
  date: number;
  events: EventItem[];
};

const IMPACT_COLOR: Record<string, string> = {
  High: 'var(--color-negative)',
  Medium: 'var(--color-warning)',
  Low: 'var(--color-positive)',
};

function filterBySettings(
  events: { impact: string; currency: string }[],
  impactFilter: string,
  currency: string
) {
  if (impactFilter === 'All' && (currency === 'All' || !currency)) return events;
  return events.filter((e) => {
    const impactOk = impactFilter === 'All' || impactFilter === e.impact;
    const currencyOk = currency === 'All' || !currency || e.currency === currency;
    return impactOk && currencyOk;
  });
}

export default function EconomicCalendar() {
  const { settings } = useSettings();
  const [days, setDays] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekOffset, setWeekOffset] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const hours = Array.from({ length: 24 }).map((_, i) => {
    const ampm = i >= 12 ? 'PM' : 'AM';
    const hour = i % 12 === 0 ? 12 : i % 12;
    return `${String(hour).padStart(2, '0')}:00 ${ampm}`;
  });

  useEffect(() => {
    async function loadCalendar() {
      setLoading(true);
      try {
        const data = await fetchEconomicCalendarForWeek(weekOffset);
        if (!data || !Array.isArray(data)) { setDays([]); setLoading(false); return; }
        const filtered = filterBySettings(data, settings.impactFilter, settings.currency);
        const today = new Date();
        const currentDay = today.getDay();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - currentDay + weekOffset * 7);
        startOfWeek.setHours(0, 0, 0, 0);

        const weekDays: DayData[] = Array.from({ length: 7 }).map((_, i) => {
          const d = new Date(startOfWeek);
          d.setDate(startOfWeek.getDate() + i);
          return {
            name: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
            year: d.getFullYear(), month: d.getMonth(), date: d.getDate(),
            events: [],
          };
        });

        (filtered as any[]).forEach((item) => {
          if (!item.date) return;
          const date = new Date(item.date);
          const dayIndex = weekDays.findIndex(d =>
            d.year === date.getFullYear() && d.month === date.getMonth() && d.date === date.getDate()
          );
          if (dayIndex !== -1) {
            weekDays[dayIndex].events.push({
              time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
              title: item.title, impact: item.impact, country: item.country,
            });
          }
        });

        setDays(weekDays);
        setTimeout(() => {
          const currentHour = new Date().getHours();
          const container = document.getElementById('calendar-grid-container');
          if (container) container.scrollTop = Math.max(0, (currentHour - 2) * 96);
        }, 100);
      } catch (error) {
        console.error('Failed to load calendar:', error);
      } finally {
        setLoading(false);
      }
    }
    loadCalendar();
  }, [weekOffset, settings.impactFilter, settings.currency]);

  const weekLabel = weekOffset === 0 ? 'CURRENT WEEK'
    : weekOffset === -1 ? 'PRIOR WEEK'
    : weekOffset === 1 ? 'NEXT WEEK'
    : `${weekOffset > 0 ? '+' : ''}${weekOffset} WK`;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden" style={{ padding: 12, gap: 12 }}>
      {/* Command bar */}
      <div className="panel flex items-center justify-between" style={{ padding: '8px 12px', flexShrink: 0 }}>
        <div className="flex items-center gap-3">
          <h1 className="mono" style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            Economic Calendar
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-stretch" style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            <button onClick={() => setWeekOffset(o => o - 1)} className="flex items-center justify-center" style={{ width: 28, height: 28, color: 'var(--color-text-secondary)', cursor: 'pointer', background: 'transparent' }} aria-label="Previous week">
              <ChevronLeft size={15} />
            </button>
            <span className="mono flex items-center justify-center" style={{ minWidth: 120, fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--color-accent)', borderLeft: '1px solid var(--color-border)', borderRight: '1px solid var(--color-border)' }}>
              {weekLabel}
            </span>
            <button onClick={() => setWeekOffset(o => o + 1)} className="flex items-center justify-center" style={{ width: 28, height: 28, color: 'var(--color-text-secondary)', cursor: 'pointer', background: 'transparent' }} aria-label="Next week">
              <ChevronRight size={15} />
            </button>
          </div>
          <button onClick={() => setSettingsOpen(true)} className="btn-glass" style={{ padding: '6px 10px' }} aria-label="Filters">
            <SlidersHorizontal size={13} /> Filters
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="panel flex-1 overflow-hidden flex flex-col">
        {loading ? (
          <div className="mono" style={{ padding: 16, fontSize: 11, color: 'var(--color-text-tertiary)' }}>LOADING…</div>
        ) : (
          <div className="flex-1 overflow-auto custom-scrollbar" id="calendar-grid-container">
            <div style={{ minWidth: 1040 }}>
              {/* Day header */}
              <div style={{ display: 'grid', gridTemplateColumns: '76px repeat(7, 1fr)', position: 'sticky', top: 0, zIndex: 20, background: 'var(--color-bg-secondary)', borderBottom: '1px solid var(--color-border-strong)' }}>
                <div className="mono" style={{ borderRight: '1px solid var(--color-border)', padding: '8px 0', textAlign: 'center', fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', color: 'var(--color-text-tertiary)' }}>EST</div>
                {days.map((day, i) => {
                  const t = new Date();
                  const isToday = day.year === t.getFullYear() && day.month === t.getMonth() && day.date === t.getDate();
                  const highCount = day.events.filter(e => e.impact === 'High').length;
                  const medCount = day.events.filter(e => e.impact === 'Medium').length;
                  return (
                    <div key={i} style={{ borderRight: '1px solid var(--color-border)', padding: '7px 8px', textAlign: 'center', background: isToday ? 'var(--color-accent-soft)' : 'transparent' }}>
                      <div className="mono" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: isToday ? 'var(--color-accent)' : 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
                        {day.name}
                      </div>
                      {(highCount > 0 || medCount > 0) && (
                        <div className="mono flex items-center justify-center gap-2" style={{ marginTop: 3, fontSize: 9 }}>
                          {highCount > 0 && <span style={{ color: 'var(--color-negative)' }}>{highCount}H</span>}
                          {medCount > 0 && <span style={{ color: 'var(--color-warning)' }}>{medCount}M</span>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Hour rows */}
              {hours.map((hour, hi) => (
                <div key={hi} style={{ display: 'grid', gridTemplateColumns: '76px repeat(7, 1fr)', minHeight: 96, borderBottom: '1px solid var(--color-border-faint)' }}>
                  <div className="mono" style={{ borderRight: '1px solid var(--color-border)', padding: '5px 8px', textAlign: 'right', fontSize: 9.5, color: 'var(--color-text-tertiary)', background: 'var(--color-well)' }}>
                    {hour}
                  </div>
                  {days.map((day, di) => {
                    const t = new Date();
                    const isToday = day.year === t.getFullYear() && day.month === t.getMonth() && day.date === t.getDate();
                    const cellEvents = day.events.filter(e => {
                      const eh = parseInt(e.time.split(':')[0]);
                      const isPM = e.time.includes('PM');
                      const eh24 = isPM && eh !== 12 ? eh + 12 : (!isPM && eh === 12 ? 0 : eh);
                      const gh = parseInt(hour.split(':')[0]);
                      const gPM = hour.includes('PM');
                      const gh24 = gPM && gh !== 12 ? gh + 12 : (!gPM && gh === 12 ? 0 : gh);
                      return eh24 === gh24;
                    });
                    return (
                      <div key={di} style={{ borderRight: '1px solid var(--color-border-faint)', padding: 4, display: 'flex', flexDirection: 'column', gap: 4, background: isToday ? 'rgba(255,166,43,0.03)' : 'transparent' }}>
                        {cellEvents.map((event, k) => (
                          <div
                            key={k}
                            className="data-row"
                            style={{
                              background: 'var(--color-panel-raised)',
                              borderLeft: `2px solid ${IMPACT_COLOR[event.impact] ?? IMPACT_COLOR.Low}`,
                              borderRadius: 'var(--radius-xs)',
                              padding: '5px 7px',
                            }}
                          >
                            <div className="mono" style={{ fontSize: 9.5, color: 'var(--color-text-tertiary)', marginBottom: 2 }}>
                              {event.time} · {event.country}
                            </div>
                            <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-primary)', lineHeight: 1.25 }}>
                              {event.title}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
