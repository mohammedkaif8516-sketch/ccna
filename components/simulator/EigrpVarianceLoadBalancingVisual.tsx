'use client';

import React, { useState } from 'react';

interface PathCandidate {
  id: string;
  via: string;
  ad: number;
  metric: number;
  role: 'successor' | 'fs' | 'non-fs';
  note: string;
}

const SUCCESSOR_FD = 1000;

const CANDIDATE_PATHS: PathCandidate[] = [
  {
    id: 'r2',
    via: 'R2',
    ad: 400,
    metric: 1000,
    role: 'successor',
    note: 'Best Path (FD = 1000)',
  },
  {
    id: 'r3',
    via: 'R3',
    ad: 500,
    metric: 1800,
    role: 'fs',
    note: 'Feasible Successor (AD 500 < 1000)',
  },
  {
    id: 'r4',
    via: 'R4',
    ad: 600,
    metric: 2500,
    role: 'fs',
    note: 'Feasible Successor (AD 600 < 1000)',
  },
  {
    id: 'r5',
    via: 'R5',
    ad: 1200,
    metric: 1500,
    role: 'non-fs',
    note: 'Fails FC (AD 1200 ≥ 1000)',
  },
];

export default function EigrpVarianceLoadBalancingVisual() {
  const [variance, setVariance] = useState<number>(2);
  const [maxPaths, setMaxPaths] = useState<number>(4);

  const threshold = SUCCESSOR_FD * variance;

  // Evaluate each path against Feasibility Condition + Variance + Maximum-Paths
  let installedCount = 0;
  const evaluatedPaths = CANDIDATE_PATHS.map((p) => {
    const passesFc = p.role === 'successor' || p.ad < SUCCESSOR_FD;
    const passesVariance = p.role === 'successor' || p.metric <= threshold;
    const eligible = passesFc && passesVariance;
    let installed = false;
    let statusLabel = '';

    if (!passesFc) {
      statusLabel = 'EXCLUDED (NOT FS) ✕';
    } else if (!passesVariance) {
      statusLabel = `METRIC > ${threshold} ✕`;
    } else if (installedCount < maxPaths) {
      installed = true;
      installedCount += 1;
      statusLabel = p.role === 'successor' ? 'INSTALLED (BEST) ✓' : 'INSTALLED (UCLB) ✓';
    } else {
      statusLabel = `CAPPED (MAX ${maxPaths}) !`;
    }

    return { ...p, passesFc, passesVariance, eligible, installed, statusLabel };
  });

  const activeCount = evaluatedPaths.filter((p) => p.installed).length;

  const getCaption = (): string => {
    if (variance === 1) {
      return 'Variance 1 (Default): Equal-Cost Load Balancing only—only R2 (metric 1000) is installed in the routing table.';
    }
    if (maxPaths === 1) {
      return `Maximum-Paths 1: even though Variance ${variance} allows backup paths, maximum-paths 1 restricts R1 to only the single best route (R2).`;
    }
    return `Variance ${variance} (Threshold = ${threshold}): ${activeCount} loop-free path(s) installed. Notice R5 (metric 1500) is still rejected because it fails the Feasibility Condition (AD 1200 ≥ FD 1000).`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              EIGRP · Variance
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Unequal-Cost Load Balancing (Variance) &amp; Maximum-Paths
            </h3>
          </div>

          <span className="rounded-md bg-emerald-100 px-2.5 py-1 font-mono text-xs font-bold text-emerald-800">
            Threshold: {SUCCESSOR_FD} × {variance} = {threshold}
          </span>
        </div>

        {/* Variance & Maximum-Paths Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Variance:</span>
            {[1, 2, 3].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVariance(v)}
                className={`rounded-md px-3 py-1 font-mono text-xs font-semibold transition-colors ${
                  variance === v
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {v === 1 ? '1 (Default)' : v}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Maximum-Paths:</span>
            {[1, 2, 4].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMaxPaths(m)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  maxPaths === m
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {m === 4 ? '4 (Default)' : m}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            activeCount > 1
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              activeCount > 1 ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: 4-Path UCLB Topology (R1 -> R2/R3/R4/R5 -> Dest) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 275" className="h-auto w-full select-none">
              {/* Links from R1 to R2, R3, R4, R5 and on to Dest */}
              {evaluatedPaths.map((p, idx) => {
                const y = 38 + idx * 66;
                const strokeColor = p.installed
                  ? p.role === 'successor'
                    ? '#10b981'
                    : '#4f46e5'
                  : !p.passesFc
                  ? '#e11d48'
                  : '#cbd5e1';
                return (
                  <g key={`links-${p.id}`}>
                    <line
                      x1="138"
                      y1="137"
                      x2="232"
                      y2={y}
                      stroke={strokeColor}
                      strokeWidth={p.installed ? '3.5' : '2'}
                      strokeDasharray={p.installed ? undefined : '5 4'}
                      className="transition-all duration-500"
                    />
                    <line
                      x1="448"
                      y1={y}
                      x2="528"
                      y2="137"
                      stroke={strokeColor}
                      strokeWidth={p.installed ? '3.5' : '2'}
                      strokeDasharray={p.installed ? undefined : '5 4'}
                      className="transition-all duration-500"
                    />
                  </g>
                );
              })}

              {/* R1 Source Router (Left) */}
              <g transform="translate(18, 92)">
                <rect width="120" height="90" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
                <text x="60" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R1 (AS 100)
                </text>
                <text x="60" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">
                  Variance = {variance}
                </text>
                <text x="60" y="61" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                  Max-Paths = {maxPaths}
                </text>
                <rect x="14" y="68" width="92" height="16" rx="4" fill="#10b981" />
                <text x="60" y="79" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  {activeCount} ACTIVE PATH{activeCount > 1 ? 'S' : ''}
                </text>
              </g>

              {/* 4 Candidate Path Cards (Center) */}
              {evaluatedPaths.map((p, idx) => {
                const y = 12 + idx * 66;
                const fill = p.installed
                  ? p.role === 'successor'
                    ? '#ecfdf5'
                    : '#eef2ff'
                  : !p.passesFc
                  ? '#fff1f2'
                  : '#f8fafc';
                const stroke = p.installed
                  ? p.role === 'successor'
                    ? '#10b981'
                    : '#4f46e5'
                  : !p.passesFc
                  ? '#e11d48'
                  : '#cbd5e1';
                const badgeFill = p.installed
                  ? p.role === 'successor'
                    ? '#10b981'
                    : '#4f46e5'
                  : !p.passesFc
                  ? '#e11d48'
                  : '#64748b';

                return (
                  <g key={p.id} transform={`translate(232, ${y})`}>
                    <rect
                      width="216"
                      height="52"
                      rx="9"
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={p.installed || !p.passesFc ? '2.2' : '1.5'}
                      className="transition-all duration-500"
                    />
                    <text x="12" y="19" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                      via {p.via} · Metric {p.metric}
                    </text>
                    <text x="12" y="34" className="fill-slate-500 font-mono text-[8.5px]">
                      AD: {p.ad} ({p.role === 'non-fs' ? 'Not FS' : p.role === 'successor' ? 'Successor' : 'FS'})
                    </text>
                    <rect x="114" y="28" width="94" height="18" rx="4" fill={badgeFill} />
                    <text x="161" y="40" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                      {p.statusLabel}
                    </text>
                  </g>
                );
              })}

              {/* Destination Network (Right) */}
              <g transform="translate(528, 92)">
                <rect width="114" height="90" rx="12" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                <text x="57" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Dest LAN
                </text>
                <text x="57" y="49" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                  10.50.0.0/24
                </text>
                <text x="57" y="69" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  Proportional Traffic
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI Block */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
          <span>Cisco IOS EIGRP UCLB Configuration</span>
          <span>Verify: show ip route 10.50.0.0</span>
        </div>
        <div className="space-y-1 text-[11px]">
          <div>(conf)# <span className="font-bold text-indigo-300">router eigrp 100</span></div>
          <div>
            (conf-router)# <span className="font-bold text-emerald-400">variance {variance}</span>{' '}
            <span className="text-slate-400">! Multiplier (1–128, default 1)</span>
          </div>
          <div>
            (conf-router)# <span className="font-bold text-amber-300">maximum-paths {maxPaths}</span>{' '}
            <span className="text-slate-400">! Max parallel routes (default 4)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
