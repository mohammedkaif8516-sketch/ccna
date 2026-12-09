'use client';

import React, { useState } from 'react';

type TabMode = 'calculator' | 'paths';
type InterfacePresetId = 'serial' | 'ethernet' | 'fast' | 'gigabit';

interface InterfacePreset {
  id: InterfacePresetId;
  label: string;
  speedLabel: string;
  bwKbps: number;
  delayUs: number;
}

const INTERFACE_PRESETS: InterfacePreset[] = [
  {
    id: 'serial',
    label: 'Serial',
    speedLabel: '1.544 Mbps',
    bwKbps: 1544,
    delayUs: 20000,
  },
  {
    id: 'ethernet',
    label: 'Ethernet',
    speedLabel: '10 Mbps',
    bwKbps: 10000,
    delayUs: 1000,
  },
  {
    id: 'fast',
    label: 'Fast Ethernet',
    speedLabel: '100 Mbps',
    bwKbps: 100000,
    delayUs: 100,
  },
  {
    id: 'gigabit',
    label: 'Gigabit Ethernet',
    speedLabel: '1,000 Mbps',
    bwKbps: 1000000,
    delayUs: 10,
  },
];

const K_VALUES = [
  { k: 'K1', name: 'Bandwidth', enabled: true, note: 'kbps (10^7 / BW)' },
  { k: 'K2', name: 'Load', enabled: false, note: '8-bit (0–255)' },
  { k: 'K3', name: 'Delay', enabled: true, note: 'µs (delay / 10)' },
  { k: 'K4', name: 'Reliability', enabled: false, note: '8-bit (255 = best)' },
  { k: 'K5', name: 'MTU', enabled: false, note: 'Default 1500 bytes' },
];

export default function EigrpMetricKValuesVisual() {
  const [tab, setTab] = useState<TabMode>('calculator');
  const [presetId, setPresetId] = useState<InterfacePresetId>('fast');
  const [r5Congested, setR5Congested] = useState<boolean>(false);

  const activePreset =
    INTERFACE_PRESETS.find((p) => p.id === presetId) ?? INTERFACE_PRESETS[2];

  const bwTerm = Math.floor(10000000 / activePreset.bwKbps);
  const delayTerm = Math.floor(activePreset.delayUs / 10);
  const compositeMetric = 256 * (bwTerm + delayTerm);

  const r5Metric = r5Congested ? 4500 : 3000;
  const r2Metric = 4000;
  const r6Metric = 5000;

  const bestViaR5 = r5Metric < r2Metric;

  const getCaption = (): string => {
    if (tab === 'calculator') {
      return `${activePreset.label} (${activePreset.speedLabel}, ${activePreset.delayUs.toLocaleString()} µs): higher bandwidth & lower delay produce a lower EIGRP metric (${compositeMetric.toLocaleString()}).`;
    }
    return bestViaR5
      ? 'Default Metrics: R5 (3000) is the Successor (best path), R2 (4000) is the Feasible Successor (backup), and R6 (5000) is unused.'
      : 'R5 Metric Raised to 4500: R2 (4000) now has the lowest metric and becomes the new Successor (best path)!';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              EIGRP · Composite Metric
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              K-Values (K1–K5) &amp; Path Calculation Equation
            </h3>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('calculator')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'calculator'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Metric Calculator
            </button>
            <button
              type="button"
              onClick={() => setTab('paths')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'paths'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Path Selection (R1 → R4)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {tab === 'calculator' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500">Interface Type:</span>
              {INTERFACE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresetId(p.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    presetId === p.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {p.label} ({p.speedLabel})
                </button>
              ))}
            </div>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                Target: 192.168.40.0/24 · Lower Metric = Better Path
              </span>
              <button
                type="button"
                onClick={() => setR5Congested((c) => !c)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors ${
                  r5Congested
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                {r5Congested ? 'Reset R5 Metric (3000)' : 'Raise R5 Metric to 4500'}
              </button>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {tab === 'calculator' ? (
          <div className="space-y-4">
            {/* 5 K-Value Switches */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {K_VALUES.map((item) => (
                <div
                  key={item.k}
                  className={`rounded-xl border px-3 py-2.5 text-center ${
                    item.enabled
                      ? 'border-emerald-300 bg-emerald-50/70'
                      : 'border-slate-200 bg-slate-50/70 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-900">{item.k}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[9.5px] font-bold ${
                        item.enabled
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.enabled ? '= 1 (ON)' : '= 0 (OFF)'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-800">{item.name}</div>
                  <div className="mt-0.5 font-mono text-[9.5px] text-slate-500">{item.note}</div>
                </div>
              ))}
            </div>

            {/* Live Simplified Equation Breakdown */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-100">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2 text-[10.5px] text-slate-400">
                <span>Default Formula (K1 = 1, K3 = 1, others = 0)</span>
                <span>metric = 256 × (BW + delay)</span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg bg-slate-900 p-3 ring-1 ring-slate-800">
                  <div className="text-[10px] text-indigo-300">1. Bandwidth Term (BW)</div>
                  <div className="mt-1 text-slate-300">
                    10⁷ / {activePreset.bwKbps.toLocaleString()} kbps
                  </div>
                  <div className="mt-1 text-sm font-bold text-emerald-400">
                    = {bwTerm.toLocaleString()}
                  </div>
                </div>

                <div className="rounded-lg bg-slate-900 p-3 ring-1 ring-slate-800">
                  <div className="text-[10px] text-amber-300">2. Delay Term (delay)</div>
                  <div className="mt-1 text-slate-300">
                    {activePreset.delayUs.toLocaleString()} µs / 10
                  </div>
                  <div className="mt-1 text-sm font-bold text-emerald-400">
                    = {delayTerm.toLocaleString()}
                  </div>
                </div>

                <div className="rounded-lg bg-emerald-950/60 p-3 ring-1 ring-emerald-700/60">
                  <div className="text-[10px] text-emerald-300">3. Final EIGRP Metric</div>
                  <div className="mt-1 text-slate-300">
                    256 × ({bwTerm.toLocaleString()} + {delayTerm.toLocaleString()})
                  </div>
                  <div className="mt-1 text-base font-bold text-emerald-300">
                    = {compositeMetric.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* TAB 2: WORKED EXAMPLE TOPOLOGY (R1 -> R5 / R2 / R6 -> 192.168.40.0/24) */
          <div className="w-full overflow-x-auto">
            <div className="min-w-[580px]">
              <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
                {/* Path 1: R1 -> R5 -> Dest */}
                <line
                  x1="146"
                  y1="106"
                  x2="262"
                  y2="46"
                  stroke={bestViaR5 ? '#10b981' : '#f59e0b'}
                  strokeWidth={bestViaR5 ? '4' : '2.5'}
                  strokeDasharray={bestViaR5 ? undefined : '5 4'}
                />
                <line
                  x1="402"
                  y1="46"
                  x2="514"
                  y2="106"
                  stroke={bestViaR5 ? '#10b981' : '#f59e0b'}
                  strokeWidth={bestViaR5 ? '4' : '2.5'}
                  strokeDasharray={bestViaR5 ? undefined : '5 4'}
                />

                {/* Path 2: R1 -> R2 -> Dest */}
                <line
                  x1="146"
                  y1="122"
                  x2="262"
                  y2="122"
                  stroke={!bestViaR5 ? '#10b981' : '#f59e0b'}
                  strokeWidth={!bestViaR5 ? '4' : '2.5'}
                  strokeDasharray={!bestViaR5 ? undefined : '5 4'}
                />
                <line
                  x1="402"
                  y1="122"
                  x2="514"
                  y2="122"
                  stroke={!bestViaR5 ? '#10b981' : '#f59e0b'}
                  strokeWidth={!bestViaR5 ? '4' : '2.5'}
                  strokeDasharray={!bestViaR5 ? undefined : '5 4'}
                />

                {/* Path 3: R1 -> R6 -> Dest */}
                <line
                  x1="146"
                  y1="138"
                  x2="262"
                  y2="198"
                  stroke="#cbd5e1"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                <line
                  x1="402"
                  y1="198"
                  x2="514"
                  y2="138"
                  stroke="#cbd5e1"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />

                {/* R1 Source */}
                <g transform="translate(24, 84)">
                  <rect width="122" height="76" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="61" y="28" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    R1 (Source)
                  </text>
                  <text x="61" y="48" textAnchor="middle" className="fill-indigo-700 text-[9.5px] font-semibold">
                    Lowest Metric Wins
                  </text>
                </g>

                {/* R5 (Top) */}
                <g transform="translate(262, 18)">
                  <rect
                    width="140"
                    height="56"
                    rx="10"
                    fill={bestViaR5 ? '#ecfdf5' : '#fffbeb'}
                    stroke={bestViaR5 ? '#10b981' : '#d97706'}
                    strokeWidth="2.2"
                  />
                  <text x="70" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    via R5 · Metric {r5Metric}
                  </text>
                  <text
                    x="70"
                    y="41"
                    textAnchor="middle"
                    className={`text-[9px] font-bold ${
                      bestViaR5 ? 'fill-emerald-700' : 'fill-amber-800'
                    }`}
                  >
                    {bestViaR5 ? 'SUCCESSOR (BEST) ✓' : 'BACKUP (FEASIBLE)'}
                  </text>
                </g>

                {/* R2 (Middle) */}
                <g transform="translate(262, 94)">
                  <rect
                    width="140"
                    height="56"
                    rx="10"
                    fill={!bestViaR5 ? '#ecfdf5' : '#fffbeb'}
                    stroke={!bestViaR5 ? '#10b981' : '#d97706'}
                    strokeWidth="2.2"
                  />
                  <text x="70" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    via R2 · Metric {r2Metric}
                  </text>
                  <text
                    x="70"
                    y="41"
                    textAnchor="middle"
                    className={`text-[9px] font-bold ${
                      !bestViaR5 ? 'fill-emerald-700' : 'fill-amber-800'
                    }`}
                  >
                    {!bestViaR5 ? 'SUCCESSOR (BEST) ✓' : 'FEASIBLE SUCCESSOR'}
                  </text>
                </g>

                {/* R6 (Bottom) */}
                <g transform="translate(262, 170)">
                  <rect width="140" height="56" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.6" />
                  <text x="70" y="22" textAnchor="middle" className="fill-slate-700 font-mono text-xs font-bold">
                    via R6 · Metric {r6Metric}
                  </text>
                  <text x="70" y="41" textAnchor="middle" className="fill-slate-400 text-[9px] font-semibold">
                    NOT USED (HIGHEST)
                  </text>
                </g>

                {/* Destination */}
                <g transform="translate(514, 84)">
                  <rect width="124" height="76" rx="12" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <text x="62" y="28" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    R4 · Dest
                  </text>
                  <text x="62" y="48" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                    192.168.40.0/24
                  </text>
                </g>
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Default Interface Delay Reference Strip */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {INTERFACE_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setTab('calculator');
              setPresetId(p.id);
            }}
            className={`rounded-xl border px-3 py-2 text-left shadow-sm transition-colors ${
              tab === 'calculator' && presetId === p.id
                ? 'border-emerald-400 bg-emerald-50/60'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {p.label}
            </div>
            <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
              {p.delayUs.toLocaleString()} µs
            </div>
            <div className="text-[10px] text-slate-500">{p.speedLabel}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
