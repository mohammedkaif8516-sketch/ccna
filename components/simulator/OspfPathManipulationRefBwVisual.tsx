'use client';

import React, { useState, useEffect } from 'react';

type TabKey = 'path' | 'refbw';

export default function OspfPathManipulationRefBwVisual() {
  const [activeTab, setActiveTab] = useState<TabKey>('path');
  const [r1TopCost, setR1TopCost] = useState<10 | 50>(10);
  const [refBw, setRefBw] = useState<100 | 1000>(100);
  const [step, setStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  // Tab 1: Path Manipulation (R1 -> R2 -> R4 vs R1 -> R3 -> R4)
  const topTotalCost = r1TopCost + 10; // 20 default, 60 when raised to 50
  const bottomTotalCost = 30; // 15 + 15
  const bestPath: 'top' | 'bottom' = topTotalCost < bottomTotalCost ? 'top' : 'bottom';

  // Tab 2: Reference Bandwidth (FastEthernet 100 Mbps vs GigabitEthernet 1000 Mbps)
  const feCost = refBw === 100 ? 1 : 10;
  const geCost = 1;
  const isRefFixed = refBw === 1000;

  const caption =
    activeTab === 'path'
      ? bestPath === 'top'
        ? 'Top path (R1→R2→R4) has lower total cost (20 vs 30) — selected as best path.'
        : 'f0/0 cost raised to 50 → top path cost becomes 60 → traffic shifts to backup (R3, cost 30).'
      : isRefFixed
      ? 'Ref BW raised to 1000 Mbps — Gigabit (Cost 1) cleanly beats FastEthernet (Cost 10).'
      : 'Default 100 Mbps Ref BW — FastEthernet & Gigabit both get Cost 1, causing an equal-cost tie.';

  const cliSnippet =
    activeTab === 'path'
      ? `interface f0/0
  ip ospf cost ${r1TopCost}
  no shutdown
  exit`
      : `router ospf 100
  auto-cost reference-bandwidth ${refBw}   ! Set identical value on ALL routers
  exit`;

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            OSPF Cost & Ref Bandwidth
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-mono font-semibold border ${
              activeTab === 'path'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : isRefFixed
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                activeTab === 'refbw' && !isRefFixed ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
            {activeTab === 'path'
              ? bestPath === 'top'
                ? 'Best: via R2 (Cost 20)'
                : 'Best: via R3 (Cost 30)'
              : isRefFixed
              ? 'GigE Wins (Cost 1)'
              : 'FE / GigE Tie (Cost 1)'}
          </span>
        </div>

        {/* Concept Tabs */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('path')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'path'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            1. Path Manipulation
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('refbw')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'refbw'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            2. Reference Bandwidth
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            activeTab === 'refbw' && !isRefFixed
              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
              : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
          }`}
        >
          <span>{caption}</span>
          <span className="font-mono text-[11px] font-bold">
            Lowest Total Cost Wins
          </span>
        </div>

        {/* TAB 1: PATH MANIPULATION VIA INTERFACE COST */}
        {activeTab === 'path' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setR1TopCost(10)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  r1TopCost === 10
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Default Cost 10 (R2 Best)
              </button>
              <button
                type="button"
                onClick={() => setR1TopCost(50)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  r1TopCost === 50
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Raise f0/0 Cost to 50 (R3 Best)
              </button>
            </div>

            <div className="w-full overflow-x-auto">
              <div className="min-w-[600px]">
                <svg viewBox="0 0 640 220" className="w-full h-auto select-none">
                  {/* Top Path (R1 -> R2 -> R4) */}
                  <polyline
                    points="105,110 320,48 535,110"
                    fill="none"
                    stroke={bestPath === 'top' ? '#10b981' : '#cbd5e1'}
                    strokeWidth={bestPath === 'top' ? '4' : '2.5'}
                    strokeDasharray={bestPath === 'top' ? '0' : '6 5'}
                    className="transition-all duration-700"
                  />

                  {/* Bottom Path (R1 -> R3 -> R4) */}
                  <polyline
                    points="105,110 320,172 535,110"
                    fill="none"
                    stroke={bestPath === 'bottom' ? '#10b981' : '#cbd5e1'}
                    strokeWidth={bestPath === 'bottom' ? '4' : '2.5'}
                    strokeDasharray={bestPath === 'bottom' ? '0' : '6 5'}
                    className="transition-all duration-700"
                  />

                  {/* Link Cost Pills */}
                  <g transform="translate(190, 68)">
                    <rect
                      x="-38"
                      y="-11"
                      width="76"
                      height="22"
                      rx="5"
                      fill={r1TopCost === 50 ? '#fef3c7' : '#ecfdf5'}
                      stroke={r1TopCost === 50 ? '#f59e0b' : '#10b981'}
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      className={`text-[10px] font-mono font-bold ${
                        r1TopCost === 50 ? 'fill-amber-800' : 'fill-emerald-700'
                      }`}
                    >
                      f0/0: {r1TopCost}
                    </text>
                  </g>
                  <g transform="translate(450, 68)">
                    <rect x="-32" y="-11" width="64" height="22" rx="5" fill="#f8fafc" stroke="#cbd5e1" />
                    <text x="0" y="3" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                      Cost: 10
                    </text>
                  </g>
                  <g transform="translate(190, 152)">
                    <rect x="-32" y="-11" width="64" height="22" rx="5" fill="#f8fafc" stroke="#cbd5e1" />
                    <text x="0" y="3" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                      Cost: 15
                    </text>
                  </g>
                  <g transform="translate(450, 152)">
                    <rect x="-32" y="-11" width="64" height="22" rx="5" fill="#f8fafc" stroke="#cbd5e1" />
                    <text x="0" y="3" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                      Cost: 15
                    </text>
                  </g>

                  {/* Animated Traffic Dot */}
                  <circle
                    r="7"
                    fill="#4f46e5"
                    cx={step === 0 ? 105 : step === 1 ? 320 : 535}
                    cy={step === 1 ? (bestPath === 'top' ? 48 : 172) : 110}
                    style={{ transition: 'all 1350ms ease-in-out' }}
                  />

                  {/* R1 */}
                  <g transform="translate(72, 110)">
                    <rect x="-38" y="-26" width="76" height="52" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="0" y="5" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R1</text>
                  </g>

                  {/* R2 (Top) */}
                  <g transform="translate(320, 48)">
                    <rect
                      x="-76"
                      y="-24"
                      width="152"
                      height="48"
                      rx="10"
                      fill={bestPath === 'top' ? '#ecfdf5' : '#fffbeb'}
                      stroke={bestPath === 'top' ? '#10b981' : '#f59e0b'}
                      strokeWidth="2"
                    />
                    <text x="0" y="-3" textAnchor="middle" className="fill-slate-800 text-xs font-bold">
                      R2 • Total Cost: {topTotalCost}
                    </text>
                    <text
                      x="0"
                      y="13"
                      textAnchor="middle"
                      className={`text-[10px] font-mono font-bold ${
                        bestPath === 'top' ? 'fill-emerald-700' : 'fill-amber-700'
                      }`}
                    >
                      {bestPath === 'top' ? '★ BEST PATH' : 'BACKUP PATH'}
                    </text>
                  </g>

                  {/* R3 (Bottom) */}
                  <g transform="translate(320, 172)">
                    <rect
                      x="-76"
                      y="-24"
                      width="152"
                      height="48"
                      rx="10"
                      fill={bestPath === 'bottom' ? '#ecfdf5' : '#f8fafc'}
                      stroke={bestPath === 'bottom' ? '#10b981' : '#94a3b8'}
                      strokeWidth="2"
                    />
                    <text x="0" y="-3" textAnchor="middle" className="fill-slate-800 text-xs font-bold">
                      R3 • Total Cost: {bottomTotalCost}
                    </text>
                    <text
                      x="0"
                      y="13"
                      textAnchor="middle"
                      className={`text-[10px] font-mono font-bold ${
                        bestPath === 'bottom' ? 'fill-emerald-700' : 'fill-slate-500'
                      }`}
                    >
                      {bestPath === 'bottom' ? '★ BEST PATH' : 'BACKUP PATH'}
                    </text>
                  </g>

                  {/* R4 */}
                  <g transform="translate(568, 110)">
                    <rect x="-38" y="-26" width="76" height="52" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="0" y="5" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R4</text>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: REFERENCE BANDWIDTH */}
        {activeTab === 'refbw' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRefBw(100)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  refBw === 100
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Default 100 Mbps (Equal Tie)
              </button>
              <button
                type="button"
                onClick={() => setRefBw(1000)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  refBw === 1000
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Raised 1000 Mbps (Gigabit Wins)
              </button>
            </div>

            {/* SVG FE vs GigE Link Comparison */}
            <div className="w-full overflow-x-auto">
              <div className="min-w-[580px]">
                <svg viewBox="0 0 620 190" className="w-full h-auto select-none">
                  {/* FastEthernet Link */}
                  <polyline
                    points="105,95 310,45 515,95"
                    fill="none"
                    stroke={!isRefFixed ? '#f59e0b' : '#cbd5e1'}
                    strokeWidth={!isRefFixed ? '3.5' : '2'}
                    strokeDasharray={!isRefFixed ? '0' : '6 5'}
                    className="transition-all duration-700"
                  />
                  {/* GigabitEthernet Link */}
                  <polyline
                    points="105,95 310,145 515,95"
                    fill="none"
                    stroke={isRefFixed ? '#10b981' : '#f59e0b'}
                    strokeWidth="3.5"
                    className="transition-all duration-700"
                  />

                  {/* Animated Packets */}
                  {!isRefFixed && (
                    <circle
                      r="6.5"
                      fill="#f59e0b"
                      cx={step === 0 ? 105 : step === 1 ? 310 : 515}
                      cy={step === 1 ? 45 : 95}
                      style={{ transition: 'all 1350ms ease-in-out' }}
                    />
                  )}
                  <circle
                    r="6.5"
                    fill={isRefFixed ? '#10b981' : '#f59e0b'}
                    cx={step === 0 ? 105 : step === 1 ? 310 : 515}
                    cy={step === 1 ? 145 : 95}
                    style={{ transition: 'all 1350ms ease-in-out' }}
                  />

                  {/* FastEthernet Badge */}
                  <g transform="translate(310, 45)">
                    <rect
                      x="-105"
                      y="-22"
                      width="210"
                      height="44"
                      rx="9"
                      fill={!isRefFixed ? '#fffbeb' : '#f8fafc'}
                      stroke={!isRefFixed ? '#f59e0b' : '#94a3b8'}
                      strokeWidth="2"
                    />
                    <text x="0" y="-3" textAnchor="middle" className="fill-slate-800 text-[11px] font-bold">
                      FastEthernet (100 Mbps)
                    </text>
                    <text x="0" y="13" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono font-semibold">
                      {refBw} / 100 = Cost {feCost} {!isRefFixed ? '(Tied!)' : '(Backup)'}
                    </text>
                  </g>

                  {/* GigabitEthernet Badge */}
                  <g transform="translate(310, 145)">
                    <rect
                      x="-105"
                      y="-22"
                      width="210"
                      height="44"
                      rx="9"
                      fill={isRefFixed ? '#ecfdf5' : '#fffbeb'}
                      stroke={isRefFixed ? '#10b981' : '#f59e0b'}
                      strokeWidth="2.5"
                    />
                    <text x="0" y="-3" textAnchor="middle" className="fill-slate-800 text-[11px] font-bold">
                      GigabitEthernet (1000 Mbps)
                    </text>
                    <text
                      x="0"
                      y="13"
                      textAnchor="middle"
                      className={`text-[10px] font-mono font-bold ${
                        isRefFixed ? 'fill-emerald-700' : 'fill-amber-700'
                      }`}
                    >
                      {refBw} / 1000 → Cost {geCost} {isRefFixed ? '★ BEST PATH' : '(Tied!)'}
                    </text>
                  </g>

                  {/* R1 & R2 */}
                  <g transform="translate(72, 95)">
                    <rect x="-38" y="-24" width="76" height="48" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="0" y="5" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R1</text>
                  </g>
                  <g transform="translate(548, 95)">
                    <rect x="-38" y="-24" width="76" height="48" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="0" y="5" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R2</text>
                  </g>
                </svg>
              </div>
            </div>

            {/* Reference Bandwidth Comparison Table */}
            <div className="w-full overflow-x-auto">
              <table className="min-w-[500px] w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Interface</th>
                    <th className="py-2 px-3 font-semibold">At 100 Mbps Ref</th>
                    <th className="py-2 pl-3 font-semibold">At 1000 Mbps Ref</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                  <tr>
                    <td className="py-2 pr-3 font-sans font-semibold text-slate-800 dark:text-slate-200">
                      FastEthernet (100 Mbps)
                    </td>
                    <td className="py-2 px-3 text-amber-700 dark:text-amber-400 font-bold">1</td>
                    <td className="py-2 pl-3 text-slate-600 dark:text-slate-400">10</td>
                  </tr>
                  <tr className="bg-emerald-50/40 dark:bg-emerald-950/20">
                    <td className="py-2 pr-3 font-sans font-semibold text-slate-800 dark:text-slate-200">
                      GigabitEthernet (1 Gbps)
                    </td>
                    <td className="py-2 px-3 text-amber-700 dark:text-amber-400 font-bold">1 (Rounded)</td>
                    <td className="py-2 pl-3 text-emerald-700 dark:text-emerald-400 font-bold">1 (Best)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* CLI & Verification Footer */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            IOS Configuration
          </span>
          <code className="text-[11px] font-mono text-slate-500">
            {activeTab === 'path'
              ? 'show ip route | traceroute <dest>'
              : 'show ip protocols | show ip ospf'}
          </code>
        </div>
        <div className="w-full overflow-x-auto">
          <pre className="min-w-[440px] rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100 leading-relaxed">
            {cliSnippet}
          </pre>
        </div>
      </div>
    </div>
  );
}
