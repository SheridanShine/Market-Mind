'use client';

import { useState, useEffect, useRef } from 'react';
import { fetchMarketData } from '@/app/actions/fetchMarketData';

const NON_USD_SYMBOLS = new Set([
  'EURUSD=X', 'GBPUSD=X', 'JPY=X', 'AUDUSD=X', 'CAD=X', 'CHF=X', 'DX-Y.NYB',
]);

function formatPrice(price: number, symbol: string, isCrypto: boolean): string {
  if (NON_USD_SYMBOLS.has(symbol)) return price.toFixed(4);
  if (isCrypto) {
    if (price >= 1000) return price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (price >= 1) return price.toFixed(4);
    return price.toFixed(6);
  }
  if (price < 10) return price.toFixed(4);
  if (price < 1000) return price.toFixed(2);
  return price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function MiniChart({
  title,
  symbol,
  isCrypto,
}: {
  title: string;
  symbol: string;
  isCrypto?: boolean;
}) {
  const [price, setPrice] = useState<string | null>(null);
  const [change, setChange] = useState<string | null>(null);
  const [isPositive, setIsPositive] = useState(true);
  const [history, setHistory] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [marketState, setMarketState] = useState('REGULAR');
  const [flash, setFlash] = useState(false);
  const prevPrice = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const idSafe = symbol.replace(/[^a-z0-9]/gi, '');

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchMarketData(symbol);
        if (!mountedRef.current || !data) return;
        const newPrice = formatPrice(data.price, symbol, isCrypto ?? false);
        if (prevPrice.current && prevPrice.current !== newPrice) {
          setFlash(true);
          setTimeout(() => setFlash(false), 500);
        }
        prevPrice.current = newPrice;
        setPrice(newPrice);
        setChange(Math.abs(data.changePercent).toFixed(2));
        setIsPositive(data.changePercent >= 0);
        setHistory(data.history);
        setMarketState(data.marketState);
      } catch (e) {
        console.error('MiniChart error', e);
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    };
    loadData();
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, [symbol, isCrypto]);

  // Sparkline path
  let pathD = '';
  let areaD = '';
  if (history.length > 1) {
    const min = Math.min(...history);
    const max = Math.max(...history);
    const range = max - min || 1;
    const pts = history.map((val, i) => {
      const x = (i / (history.length - 1)) * 100;
      const y = 34 - ((val - min) / range) * 28;
      return [x, y] as [number, number];
    });
    pathD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    areaD = pathD + ` L100,38 L0,38 Z`;
  } else {
    pathD = isPositive ? 'M0,32 L25,24 L50,27 L75,12 L100,6' : 'M0,6 L25,13 L50,10 L75,26 L100,33';
    areaD = pathD + ' L100,38 L0,38 Z';
  }

  const lineColor = isPositive ? 'var(--color-positive)' : 'var(--color-negative)';
  const showPrefix = !NON_USD_SYMBOLS.has(symbol);
  const isAfterHours = marketState === 'POST' || marketState === 'PRE';

  return (
    <div
      className="glass-interactive flex flex-col relative"
      style={{
        height: 108,
        padding: '9px 11px 7px',
        background: 'var(--color-panel)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
      }}
    >
      {/* Header row: ticker + delta */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={isPositive ? 'dot-positive' : 'dot-negative'} />
          <span
            className="mono truncate"
            style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', color: 'var(--color-text-secondary)' }}
          >
            {title}
          </span>
          {isAfterHours && (
            <span className="mono" style={{ fontSize: 8.5, fontWeight: 600, color: 'var(--color-text-tertiary)', letterSpacing: '0.08em' }}>
              {marketState === 'POST' ? 'AH' : 'PRE'}
            </span>
          )}
        </div>
        {!loading && change && (
          <span className={isPositive ? 'chip-positive' : 'chip-negative'}>
            {isPositive ? '▲' : '▼'}{change}%
          </span>
        )}
      </div>

      {/* Price tape */}
      <div style={{ marginTop: 4 }}>
        {loading ? (
          <div style={{ height: 18, width: 72, background: 'var(--color-panel-raised)', borderRadius: 2 }} />
        ) : price ? (
          <span
            className={`mono ${flash ? 'price-flash' : ''}`}
            style={{ fontSize: 17, fontWeight: 600, color: 'var(--color-text-data)', letterSpacing: '-0.01em', padding: flash ? '0 2px' : 0 }}
          >
            {showPrefix ? '' : ''}{price}
          </span>
        ) : (
          <span className="mono" style={{ fontSize: 12, color: 'var(--color-text-tertiary)' }}>NO DATA</span>
        )}
      </div>

      {/* Sparkline */}
      <div className="flex-1 relative" style={{ minHeight: 30, marginTop: 2 }}>
        <svg
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          preserveAspectRatio="none"
          viewBox="0 0 100 38"
        >
          <defs>
            <linearGradient id={`area-${idSafe}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.16" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaD} fill={`url(#area-${idSafe})`} />
          <path
            d={pathD}
            fill="none"
            stroke={lineColor}
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
  );
}
