'use client';

import React, { useState, useEffect } from 'react';

interface PathItem {
  id: string;
  via: string;
  metric: number;
  y: number;
}

const PATHS: PathItem[] = [
  { id: 'r3', via: 'R3', metric: 1000, y: 45 },
  { id: 'r2', via: 'R2', metric: 2000, y: 115 },
  { id: 'r4', via: 'R4', metric: 3000, y: 185 },
];

const FD = 1000;

export default function EigrpLoadBalancingVisual() {
  const [variance, setVariance] = useState<number>(1);
  const [maxPaths, setMaxPaths] = useState<number>(4);
  const [step, setStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const threshold = variance * FD;
  const qualifiedPaths = PATHS.filter((p) => p.metric <= threshold).slice(0, maxPaths);
  const activeIds = new Set(qualifiedPaths.map((p) => p.id));

  const caption =
    variance === 1
      ? 'Variance 1 (Default): Only best path (R3, metric 1000) carries traffic; backup links sit idle.'
      : `Variance ${variance}: Paths with metric ≤ ${threshold} enter the routing table (${qualifiedPaths.length} active).`;

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            EIGRP Load Balancing
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
            {qualifiedPaths.length} Active {qualifiedPaths.length === 1 ? 'Path' : 'Paths'}
          </span>
        </div>

        {/* Problem vs Fix Toggle */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setVariance(1)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              variance === 1
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Equal-Cost Only (V=1)
          </button>
          <button
            type="button"
            onClick={() => setVariance(3)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              variance > 1
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Unequal-Cost (V=3)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-line Caption */}
        <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-lg bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 px-3.5 py-2 text-xs font-medium text-sky-900 dark:text-sky-200">
          <span>{caption}</span>
          <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300">
            {variance} × {FD} = {threshold}
          </span>
        </div>

        {/* Variance & Max-Paths Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 mr-1">
              Variance:
            </span>
            {[1, 2, 3].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVariance(v)}
                className={`rounded-md px-3 py-1 text-xs font-mono font-semibold border transition-colors ${
                  variance === v
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 mr-1">
              maximum-paths:
            </span>
            {[1, 4, 16].map((mp) => (
              <button
                key={mp}
                type="button"
                onClick={() => setMaxPaths(mp)}
                className={`rounded-md px-2.5 py-1 text-xs font-mono font-semibold border transition-colors ${
                  maxPaths === mp
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {mp}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Topology */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px]">
            <svg viewBox="0 0 640 230" className="w-full h-auto select-none">
              {PATHS.map((p) => {
                const isActive = activeIds.has(p.id);
                return (
                  <g key={p.id}>
                    <polyline
                      points={`115,115 320,${p.y} 525,115`}
                      fill="none"
                      stroke={isActive ? '#10b981' : '#cbd5e1'}
                      strokeWidth={isActive ? '3.5' : '2'}
                      strokeDasharray={isActive ? '0' : '6 5'}
                      className="transition-all duration-700"
                    />
                    {isActive && (
                      <circle
                        r="6"
                        fill="#4f46e5"
                        cx={step === 0 ? 115 : step === 1 ? 320 : 525}
                        cy={step === 1 ? p.y : 115}
                        style={{ transition: 'all 1400ms ease-in-out' }}
                      />
                    )}
                    {/* Intermediate Router */}
                    <g transform={`translate(320, ${p.y})`}>
                      <rect
                        x="-78"
                        y="-20"
                        width="156"
                        height="40"
                        rx="9"
                        fill={isActive ? '#ecfdf5' : '#f8fafc'}
                        stroke={isActive ? '#10b981' : '#94a3b8'}
                        strokeWidth="2"
                        className="transition-colors duration-700"
                      />
                      <text
                        x="0"
                        y="-2"
                        textAnchor="middle"
                        className="fill-slate-800 text-xs font-bold"
                      >
                        via {p.via} • Metric {p.metric}
                      </text>
                      <text
                        x="0"
                        y="12"
                        textAnchor="middle"
                        className={`text-[10px] font-mono font-semibold ${
                          isActive ? 'fill-emerald-700' : 'fill-slate-400'
                        }`}
                      >
                        {isActive ? 'IN ROUTING TABLE' : 'TOPOLOGY ONLY'}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* R1 Source */}
              <g transform="translate(75, 115)">
                <rect x="-42" y="-28" width="84" height="56" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                <text x="0" y="-2" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R1</text>
                <text x="0" y="15" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">FD = 1000</text>
              </g>

              {/* Destination */}
              <g transform="translate(565, 115)">
                <rect x="-48" y="-28" width="96" height="56" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                <text x="0" y="-2" textAnchor="middle" className="fill-indigo-700 text-xs font-bold">R5</text>
                <text x="0" y="14" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">192.168.30.0/24</text>
              </g>
            </svg>
          </div>
        </div>

        {/* Synced Routing Table */}
        <div className="w-full overflow-x-auto">
          <table className="min-w-[540px] w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3 font-semibold">Next Hop</th>
                <th className="py-2 px-3 font-semibold">Metric</th>
                <th className="py-2 px-3 font-semibold">Check (≤ {threshold})</th>
                <th className="py-2 pl-3 font-semibold">Table Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {PATHS.map((p) => {
                const isActive = activeIds.has(p.id);
                return (
                  <tr
                    key={p.id}
                    className={
                      isActive
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20'
                        : 'text-slate-400'
                    }
                  >
                    <td className="py-2 pr-3 font-semibold text-slate-800 dark:text-slate-200">
                      via {p.via}
                    </td>
                    <td className="py-2 px-3">{p.metric}</td>
                    <td className="py-2 px-3">
                      {p.metric <= threshold ? 'PASS' : 'FAIL'}
                    </td>
                    <td className="py-2 pl-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {isActive ? 'Routing + Forwarding' : 'Backup (Idle)'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CLI Footer */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            EIGRP Config & Debug Off
          </span>
          <code className="text-[11px] font-mono text-rose-600 dark:text-rose-400">
            undebug all
          </code>
        </div>
        <div className="w-full overflow-x-auto">
          <pre className="min-w-[440px] rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100 leading-relaxed">
{`router eigrp 100
  variance ${variance}
  maximum-paths ${maxPaths}`}
          </pre>
        </div>
      </div>
    </div>
  );
}
