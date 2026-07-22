'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mono" style={{ display: 'block', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: 5 }}>{label}</label>
      {children}
      {hint && <p className="mono" style={{ fontSize: 9.5, color: 'var(--color-text-tertiary)', marginTop: 4 }}>{hint}</p>}
    </div>
  );
}

export default function FuturesPositionSize() {
  const [accountBalance, setAccountBalance] = useState('');
  const [riskPercent, setRiskPercent] = useState('1');
  const [contractMultiplier, setContractMultiplier] = useState('20');
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');

  const balance = parseFloat(accountBalance) || 0;
  const risk = parseFloat(riskPercent) || 0;
  const mult = parseFloat(contractMultiplier) || 20;
  const entry = parseFloat(entryPrice) || 0;
  const stop = parseFloat(stopLoss) || 0;

  const riskAmount = balance * (risk / 100);
  const pointDistance = entry && stop ? Math.abs(entry - stop) : 0;
  const riskPerContract = pointDistance * mult;
  const numContracts = riskPerContract > 0 ? Math.floor(riskAmount / riskPerContract) : 0;

  return (
    <div className="flex-1 overflow-y-auto" style={{ padding: 12 }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <Link href="/tools" className="mono inline-flex items-center gap-1.5" style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--color-text-secondary)', marginBottom: 12, textDecoration: 'none' }}>
          <ArrowLeft size={13} /> TOOLS
        </Link>

        <div className="panel">
          <div className="panel-head">
            <span className="panel-title">Futures Position Size</span>
            <span className="mono" style={{ fontSize: 9.5, color: 'var(--color-text-tertiary)', letterSpacing: '0.1em' }}>FUT-SIZE</span>
          </div>

          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field label="Account balance (USD)">
              <input type="number" value={accountBalance} onChange={e => setAccountBalance(e.target.value)} placeholder="50000" className="field" />
            </Field>
            <Field label="Risk per trade (%)">
              <input type="number" value={riskPercent} onChange={e => setRiskPercent(e.target.value)} placeholder="1" step="0.1" min="0.1" max="10" className="field" />
            </Field>
            <Field label="Contract multiplier ($/point)" hint="ES 50 · NQ 20 · CL 1000 · GC 100">
              <input type="number" value={contractMultiplier} onChange={e => setContractMultiplier(e.target.value)} placeholder="20" className="field" />
            </Field>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Entry price">
                <input type="number" value={entryPrice} onChange={e => setEntryPrice(e.target.value)} placeholder="18500" step="0.25" className="field" />
              </Field>
              <Field label="Stop-loss price">
                <input type="number" value={stopLoss} onChange={e => setStopLoss(e.target.value)} placeholder="18420" step="0.25" className="field" />
              </Field>
            </div>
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
                <span className="mono" style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>RISK / CONTRACT</span>
                <span className="mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-data)' }}>${riskPerContract.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between" style={{ paddingTop: 8, borderTop: '1px solid var(--color-border)' }}>
                <span className="mono" style={{ fontSize: 11, color: 'var(--color-accent)', letterSpacing: '0.04em' }}>CONTRACTS</span>
                <span className="mono" style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-accent)' }}>{numContracts}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
