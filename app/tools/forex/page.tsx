'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mono" style={{ display: 'block', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: 5 }}>{label}</label>
      {children}
    </div>
  );
}

export default function ForexPositionSize() {
  const [accountBalance, setAccountBalance] = useState('');
  const [riskPercent, setRiskPercent] = useState('1');
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [lotSize, setLotSize] = useState('100000');

  const balance = parseFloat(accountBalance) || 0;
  const risk = parseFloat(riskPercent) || 0;
  const entry = parseFloat(entryPrice) || 0;
  const stop = parseFloat(stopLoss) || 0;
  const lot = parseFloat(lotSize) || 100000;

  const riskAmount = balance * (risk / 100);
  const pipDistance = entry && stop ? Math.abs(entry - stop) : 0;
  const pipValuePerLot = 10;
  const positionSizeLots = pipDistance > 0 ? riskAmount / (pipDistance * pipValuePerLot) : 0;
  const positionSizeUnits = Math.max(0, Math.min(positionSizeLots * lot, lot * 10));

  return (
    <div className="flex-1 overflow-y-auto" style={{ padding: 12 }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <Link href="/tools" className="mono inline-flex items-center gap-1.5" style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--color-text-secondary)', marginBottom: 12, textDecoration: 'none' }}>
          <ArrowLeft size={13} /> TOOLS
        </Link>

        <div className="panel">
          <div className="panel-head">
            <span className="panel-title">Forex Position Size</span>
            <span className="mono" style={{ fontSize: 9.5, color: 'var(--color-text-tertiary)', letterSpacing: '0.1em' }}>FX-SIZE</span>
          </div>

          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field label="Account balance (USD)">
              <input type="number" value={accountBalance} onChange={e => setAccountBalance(e.target.value)} placeholder="10000" className="field" />
            </Field>
            <Field label="Risk per trade (%)">
              <input type="number" value={riskPercent} onChange={e => setRiskPercent(e.target.value)} placeholder="1" step="0.1" min="0.1" max="10" className="field" />
            </Field>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Entry price">
                <input type="number" value={entryPrice} onChange={e => setEntryPrice(e.target.value)} placeholder="1.0850" step="0.0001" className="field" />
              </Field>
              <Field label="Stop-loss price">
                <input type="number" value={stopLoss} onChange={e => setStopLoss(e.target.value)} placeholder="1.0800" step="0.0001" className="field" />
              </Field>
            </div>
            <Field label="Contract size (units per lot)">
              <select value={lotSize} onChange={e => setLotSize(e.target.value)} className="field">
                <option value="1000">Micro · 1,000</option>
                <option value="10000">Mini · 10,000</option>
                <option value="100000">Standard · 100,000</option>
              </select>
            </Field>
          </div>

          {/* Output */}
          <div style={{ borderTop: '1px solid var(--color-border-strong)', background: 'var(--color-well)', padding: 16 }}>
            <div className="mono" style={{ fontSize: 9.5, letterSpacing: '0.14em', color: 'var(--color-text-tertiary)', marginBottom: 10 }}>OUTPUT</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="flex items-center justify-between">
                <span className="mono" style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>RISK AMOUNT</span>
                <span className="mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-data)' }}>${riskAmount.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="mono" style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>STOP DISTANCE</span>
                <span className="mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-data)' }}>{pipDistance.toFixed(4)}</span>
              </div>
              <div className="flex items-center justify-between" style={{ paddingTop: 8, borderTop: '1px solid var(--color-border)' }}>
                <span className="mono" style={{ fontSize: 11, color: 'var(--color-accent)', letterSpacing: '0.04em' }}>POSITION SIZE</span>
                <div style={{ textAlign: 'right' }}>
                  <span className="mono" style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-accent)' }}>{positionSizeUnits.toFixed(0)}</span>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}> units</span>
                  {positionSizeLots > 0 && positionSizeLots < 100 && (
                    <div className="mono" style={{ fontSize: 10, color: 'var(--color-text-tertiary)', marginTop: 1 }}>≈ {(positionSizeUnits / lot).toFixed(2)} lots</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
