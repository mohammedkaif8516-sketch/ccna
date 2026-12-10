'use client';

import React, { useState, useEffect } from 'react';

interface LinkSpec {
  id: string;
  name: string;
  bwMbps: number;
  y: number;
}

const LINKS: LinkSpec[] = [
  { id: 'eth', name: 'Ethernet (10 Mbps)', bwMbps: 10, y: 46 },
  { id: 'fe', name: 'FastEthernet (100 Mbps)', bwMbps: 100, y: 115 },
  { id: 'ge', name: 'GigabitEthernet (1000 Mbps)', bwMbps: 1000, y: 184 },
];

export default function OspfCostRefBandwidthVisual() {
  const [refBw, setRefBw] = useState<100 | 1000>(100);
  const [step, setStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const isFixed = refBw === 1000;

  const calcRaw = (bw: number) => refBw / bw;
  const calcOspfCost = (bw: number) => Math.max(1, Math.floor(refBw / bw));

  const minCost = Math.min(...LINKS.map((l) => calcOspfCost(l.bwMbps)));

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            OSPF Cost Formula
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
            Cost = {refBw} / Interface BW
          </span>
        </div>

        {/* Problem vs Fix Toggle */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setRefBw(100)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              !isFixed
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Default 100 (Tie Bug)
          </button>
          <button
            type="button"
            onClick={() => setRefBw(1000)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              isFixed
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Raised 1000 (Fixed)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            isFixed
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
          }`}
        >
          <span>
            {isFixed
              ? 'Ref BW = 1000 separates all speeds — Gigabit (Cost 1) cleanly beats FastEthernet (Cost 10).'
              : 'Ref BW = 100 rounds Gigabit 0.1 up to 1 — FastEthernet & Gigabit falsely tie as equal best paths.'}
          </span>
          <span className="font-mono text-[11px] font-bold">
            {isFixed ? '1 Winner (GigE)' : 'Tie: FE & GigE'}
          </span>
        </div>

        {/* SVG Link Comparison */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px]">
            <svg viewBox="0 0 640 230" className="w-full h-auto select-none">
              {LINKS.map((link) => {
                const raw = calcRaw(link.bwMbps);
                const cost = calcOspfCost(link.bwMbps);
                const isWinner = cost === minCost;
                const isRounded = raw < 1;

                return (
                  <g key={link.id}>
                    <polyline
                      points={`110,115 320,${link.y} 530,115`}
                      fill="none"
                      stroke={
                        isWinner
                          ? isFixed
                            ? '#10b981'
                            : '#f59e0b'
                          : '#cbd5e1'
                      }
                      strokeWidth={isWinner ? '3.5' : '2'}
                      strokeDasharray={isWinner ? '0' : '6 5'}
                      className="transition-all duration-700"
                    />

                    {/* Animated Traffic Dot on Winning Path(s) */}
                    {isWinner && (
                      <circle
                        r="6.5"
                        fill={isFixed ? '#10b981' : '#f59e0b'}
                        cx={step === 0 ? 110 : step === 1 ? 320 : 530}
                        cy={step === 1 ? link.y : 115}
                        style={{ transition: 'all 1400ms ease-in-out' }}
                      />
                    )}

                    {/* Center Badge */}
                    <g transform={`translate(320, ${link.y})`}>
                      <rect
                        x="-118"
                        y="-21"
                        width="236"
                        height="42"
                        rx="9"
                        fill={
                          isWinner
                            ? isFixed
                              ? '#ecfdf5'
                              : '#fffbeb'
                            : '#f8fafc'
                        }
                        stroke={
                          isWinner
                            ? isFixed
                              ? '#10b981'
                              : '#f59e0b'
                            : '#94a3b8'
                        }
                        strokeWidth="2"
                        className="transition-colors duration-700"
                      />
                      <text
                        x="0"
                        y="-3"
                        textAnchor="middle"
                        className="fill-slate-800 text-[11px] font-bold"
                      >
                        {link.name}
                      </text>
                      <text
                        x="0"
                        y="13"
                        textAnchor="middle"
                        className={`text-[10px] font-mono font-semibold ${
                          isRounded
                            ? 'fill-rose-600'
                            : isWinner
                            ? isFixed
                              ? 'fill-emerald-700'
                              : 'fill-amber-700'
                            : 'fill-slate-500'
                        }`}
                      >
                        {refBw}/{link.bwMbps} = {raw}
                        {isRounded ? ' → Rounded to 1!' : ` → Cost ${cost}`}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* R1 */}
              <g transform="translate(72, 115)">
                <rect x="-40" y="-28" width="80" height="56" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                <text x="0" y="5" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R1</text>
              </g>

              {/* R2 */}
              <g transform="translate(568, 115)">
                <rect x="-40" y="-28" width="80" height="56" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                <text x="0" y="5" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R2</text>
              </g>
            </svg>
          </div>
        </div>

        {/* Live Math Table */}
        <div className="w-full overflow-x-auto">
          <table className="min-w-[540px] w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3 font-semibold">Interface</th>
                <th className="py-2 px-3 font-semibold">Formula</th>
                <th className="py-2 px-3 font-semibold">OSPF Cost</th>
                <th className="py-2 pl-3 font-semibold">Path Selection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              {LINKS.map((link) => {
                const raw = calcRaw(link.bwMbps);
                const cost = calcOspfCost(link.bwMbps);
                const isWinner = cost === minCost;
                return (
                  <tr
                    key={link.id}
                    className={
                      isWinner
                        ? isFixed
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/20'
                          : 'bg-amber-50/50 dark:bg-amber-950/20'
                        : 'text-slate-500'
                    }
                  >
                    <td className="py-2 pr-3 font-semibold text-slate-800 dark:text-slate-200">
                      {link.name}
                    </td>
                    <td className="py-2 px-3">
                      {refBw} / {link.bwMbps} = {raw}
                    </td>
                    <td className="py-2 px-3 font-bold text-slate-900 dark:text-slate-100">
                      {cost}
                    </td>
                    <td className="py-2 pl-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          isWinner
                            ? isFixed
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {isWinner ? (isFixed ? 'Best Path' : 'Equal-Cost Tie') : 'Backup'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Consistency Rule Footer */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          Rule: Apply identical reference bandwidth on every router in the AS.
        </span>
        <code className="rounded bg-slate-950 px-2.5 py-1 font-mono text-[11px] text-sky-300">
          auto-cost reference-bandwidth {refBw}
        </code>
      </div>
    </div>
  );
}
