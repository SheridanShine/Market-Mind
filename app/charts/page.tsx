'use client';

import { useState, useEffect } from 'react';
import { Camera, Maximize, Search } from 'lucide-react';
import { TradingChart } from '@/components/TradingChart';

export default function Charts() {
  const [chartData, setChartData] = useState<any[]>([]);
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [priceChange, setPriceChange] = useState<number | null>(null);
  const [scrollToTime, setScrollToTime] = useState<number | undefined>();
  const [replayMode, setReplayMode] = useState<'Upcoming' | 'Past'>('Past');

  useEffect(() => {
    const generateData = () => {
      const data = [];
      let time = Math.floor(Date.now() / 1000) - 86400 * 30;
      let price = 60000;
      for (let i = 0; i < 1000; i++) {
        const open = price + (Math.random() - 0.5) * 100;
        const high = open + Math.random() * 100;
        const low = open - Math.random() * 100;
        const close = (open + high + low) / 3;
        data.push({ time, open, high, low, close });
        price = close;
        time += 3600;
      }
      return data;
    };

    const initialData = generateData();
    setChartData(initialData);
    setCurrentPrice(initialData[initialData.length - 1].close);

    const ws = new WebSocket('wss://stream.binance.com:9443/ws/btcusdt@kline_1m');
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.k) {
        const candle = message.k;
        const newCandle = {
          time: Math.floor(candle.t / 1000),
          open: parseFloat(candle.o), high: parseFloat(candle.h),
          low: parseFloat(candle.l), close: parseFloat(candle.c),
        };
        setChartData((prev) => {
          const last = prev[prev.length - 1];
          if (last && last.time === newCandle.time) return [...prev.slice(0, -1), newCandle];
          return [...prev, newCandle];
        });
        setCurrentPrice(newCandle.close);
        setPriceChange(newCandle.close - parseFloat(candle.o));
      }
    };
    return () => ws.close();
  }, []);

  const events = [
    { title: 'CPI Data Release', time: '2 days ago', timestamp: Math.floor(Date.now() / 1000) - 86400 * 2 },
    { title: 'Fed Rate Decision', time: '1 week ago', timestamp: Math.floor(Date.now() / 1000) - 86400 * 7 },
    { title: 'Nonfarm Payrolls', time: '2 weeks ago', timestamp: Math.floor(Date.now() / 1000) - 86400 * 14 },
  ];

  const up = priceChange != null && priceChange >= 0;

  return (
    <div className="flex-1 flex h-full overflow-hidden" style={{ padding: 12, gap: 12 }}>
      {/* Chart panel */}
      <div className="panel flex-1 flex flex-col overflow-hidden">
        <div className="panel-head" style={{ height: 38 }}>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Search size={13} style={{ color: 'var(--color-text-tertiary)' }} />
              <span className="mono" style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', color: 'var(--color-text-data)' }}>BTCUSDT</span>
              <span className="mono" style={{ fontSize: 10, color: 'var(--color-text-tertiary)', border: '1px solid var(--color-border)', borderRadius: 2, padding: '1px 5px' }}>1M</span>
            </div>
            {currentPrice != null && (
              <div className="flex items-center gap-3 mono" style={{ fontSize: 12 }}>
                <span style={{ color: up ? 'var(--color-positive)' : 'var(--color-negative)', fontWeight: 600 }}>
                  {currentPrice.toFixed(2)}
                </span>
                {priceChange != null && (
                  <span style={{ color: up ? 'var(--color-positive)' : 'var(--color-negative)' }}>
                    {up ? '▲' : '▼'} {Math.abs(priceChange).toFixed(2)}
                  </span>
                )}
              </div>
            )}
          </div>
          <span className="mono" style={{ fontSize: 10, color: 'var(--color-text-tertiary)', letterSpacing: '0.06em' }}>
            BITCOIN / TETHERUS · BINANCE
          </span>
        </div>
        <div className="flex-1 relative" style={{ background: 'var(--color-well)', padding: 8 }}>
          <TradingChart data={chartData} scrollToTime={scrollToTime} />
        </div>
      </div>

      {/* Replay sidebar */}
      <div className="panel flex flex-col shrink-0" style={{ width: 288 }}>
        <div className="panel-head">
          <span className="panel-title">Event Replay</span>
          <div className="flex items-center gap-1">
            {[Camera, Maximize].map((Icon, i) => (
              <button key={i} className="flex items-center justify-center" style={{ width: 22, height: 22, color: 'var(--color-text-tertiary)', background: 'transparent', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-accent)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-tertiary)')}>
                <Icon size={13} />
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-stretch" style={{ borderBottom: '1px solid var(--color-border)' }}>
          {(['Upcoming', 'Past'] as const).map((m) => {
            const active = replayMode === m;
            return (
              <button key={m} onClick={() => setReplayMode(m)} className="mono" style={{
                flex: 1, padding: '7px 0', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer',
                background: active ? 'var(--color-panel-raised)' : 'transparent',
                color: active ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                boxShadow: active ? 'inset 0 -2px 0 var(--color-accent)' : 'none',
              }}>{m}</button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="mono" style={{ padding: '8px 12px', fontSize: 9.5, color: 'var(--color-text-tertiary)', letterSpacing: '0.04em', borderBottom: '1px solid var(--color-border-faint)' }}>
            SELECT EVENT TO REPLAY PRICE ACTION
          </div>
          {events.map((event, i) => (
            <div key={i} className="data-row" style={{ padding: '10px 12px', borderBottom: '1px solid var(--color-border-faint)', cursor: 'pointer' }}
              onClick={() => setScrollToTime(event.timestamp)}>
              <div className="flex items-center gap-2">
                <span style={{ width: 6, height: 6, background: 'var(--color-accent)', borderRadius: 1, flexShrink: 0 }} />
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)' }}>{event.title}</span>
              </div>
              <span className="mono" style={{ display: 'block', fontSize: 10, color: 'var(--color-text-tertiary)', marginTop: 3, marginLeft: 14 }}>{event.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
