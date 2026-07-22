'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchEarnings } from '@/app/actions/fetchEarnings';

export default function EarningsCalendar() {
  const [days, setDays] = useState<any[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEarnings() {
      setLoading(true);
      const today = new Date(currentDate);
      const currentDay = today.getDay();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - currentDay + 1);
      startOfWeek.setHours(0, 0, 0, 0);

      const weekDays = Array.from({ length: 5 }).map((_, i) => {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return {
          name: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
          dateStr: `${year}-${month}-${day}`,
          events: [] as any[],
        };
      });

      try {
        await Promise.all(weekDays.map(async (day) => {
          day.events = await fetchEarnings(day.dateStr);
        }));
      } catch (error) {
        console.error('Failed to load earnings', error);
      }

      setDays(weekDays);
      setLoading(false);
    }
    loadEarnings();
  }, [currentDate]);

  const changeWeek = (weeks: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + weeks * 7);
    setCurrentDate(newDate);
  };

  const isCurrentWeek = () => {
    const today = new Date();
    const s1 = new Date(today); s1.setDate(today.getDate() - today.getDay() + 1); s1.setHours(0,0,0,0);
    const s2 = new Date(currentDate); s2.setDate(currentDate.getDate() - currentDate.getDay() + 1); s2.setHours(0,0,0,0);
    return s1.getTime() === s2.getTime();
  };

  const todayStr = (() => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;
  })();

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden" style={{ padding: 12, gap: 12 }}>
      {/* Command bar */}
      <div className="panel flex items-center justify-between" style={{ padding: '8px 12px', flexShrink: 0 }}>
        <h1 className="mono" style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          Earnings Calendar
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentDate(new Date())}
            className="mono"
            style={{
              padding: '5px 11px', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase',
              borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              border: `1px solid ${isCurrentWeek() ? 'var(--color-accent-line)' : 'var(--color-border)'}`,
              background: isCurrentWeek() ? 'var(--color-accent-soft)' : 'transparent',
              color: isCurrentWeek() ? 'var(--color-accent)' : 'var(--color-text-secondary)',
            }}
          >
            This Week
          </button>
          <div className="flex items-stretch" style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            <button onClick={() => changeWeek(-1)} className="flex items-center justify-center" style={{ width: 28, height: 28, color: 'var(--color-text-secondary)', cursor: 'pointer', background: 'transparent' }}><ChevronLeft size={15} /></button>
            <span className="mono flex items-center justify-center" style={{ minWidth: 96, fontSize: 11, fontWeight: 600, color: 'var(--color-text-primary)', borderLeft: '1px solid var(--color-border)', borderRight: '1px solid var(--color-border)' }}>
              {days.length > 0 ? `${days[0].name.split(' ')[1]}–${days[4].name.split(' ')[1]}` : '—'}
            </span>
            <button onClick={() => changeWeek(1)} className="flex items-center justify-center" style={{ width: 28, height: 28, color: 'var(--color-text-secondary)', cursor: 'pointer', background: 'transparent' }}><ChevronRight size={15} /></button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="panel flex-1 overflow-hidden flex flex-col">
        {loading ? (
          <div className="mono" style={{ padding: 16, fontSize: 11, color: 'var(--color-text-tertiary)' }}>LOADING…</div>
        ) : (
          <div className="flex-1 overflow-auto custom-scrollbar">
            <div style={{ minWidth: 1000, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', height: '100%' }}>
              {days.map((day, j) => {
                const isToday = day.dateStr === todayStr;
                return (
                  <div key={j} style={{ borderRight: j < 4 ? '1px solid var(--color-border)' : 'none', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '8px 10px', textAlign: 'center', borderBottom: '1px solid var(--color-border-strong)', background: isToday ? 'var(--color-accent-soft)' : 'var(--color-bg-secondary)', position: 'sticky', top: 0, zIndex: 10 }}>
                      <span className="mono" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: isToday ? 'var(--color-accent)' : 'var(--color-text-secondary)' }}>{day.name}</span>
                    </div>
                    <div style={{ flex: 1, padding: 6, display: 'flex', flexDirection: 'column', gap: 6, background: isToday ? 'rgba(255,166,43,0.02)' : 'transparent' }}>
                      {day.events.length === 0 ? (
                        <div className="mono" style={{ textAlign: 'center', fontSize: 10, color: 'var(--color-text-tertiary)', marginTop: 10 }}>NO REPORTS</div>
                      ) : (
                        day.events.map((event: any, k: number) => {
                          const impColor = event.impact === 5 ? 'var(--color-negative)' : event.impact === 4 ? 'var(--color-warning)' : 'var(--color-positive)';
                          const actBeat = event.act !== '-' ? (parseFloat(event.act) > parseFloat(event.est)) : null;
                          return (
                            <div key={k} className="data-row" style={{ background: 'var(--color-panel-raised)', border: '1px solid var(--color-border)', borderLeft: `2px solid ${impColor}`, borderRadius: 'var(--radius-sm)', padding: '8px 9px' }}>
                              <div className="flex items-center justify-between" style={{ marginBottom: 5 }}>
                                <span className="mono" style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-data)', letterSpacing: '0.02em' }}>{event.ticker}</span>
                                <span className="mono" style={{ fontSize: 9.5, color: 'var(--color-text-tertiary)' }}>{event.time}</span>
                              </div>
                              <div style={{ fontSize: 10, color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 6 }} title={event.name}>{event.name}</div>
                              <div className="flex items-center justify-between" style={{ paddingTop: 5, borderTop: '1px solid var(--color-border-faint)' }}>
                                <div className="mono" style={{ fontSize: 10 }}>
                                  <span style={{ color: 'var(--color-text-tertiary)' }}>EST </span>
                                  <span style={{ color: 'var(--color-text-secondary)' }}>{event.est}</span>
                                </div>
                                <div className="mono" style={{ fontSize: 10 }}>
                                  <span style={{ color: 'var(--color-text-tertiary)' }}>ACT </span>
                                  <span style={{ color: actBeat === null ? 'var(--color-text-data)' : actBeat ? 'var(--color-positive)' : 'var(--color-negative)', fontWeight: 600 }}>{event.act}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
