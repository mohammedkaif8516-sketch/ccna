'use client';

import React, { useState, useEffect } from 'react';

type ViewMode = 'bellman-ford' | 'hop-limit';

export default function RipFundamentalsVisual() {
  const [mode, setMode] = useState<ViewMode>('bellman-ford');
  const [topHops, setTopHops] = useState<number>(2);
  const [bottomHops, setBottomHops] = useState<number>(4);
  const [testHops, setTestHops] = useState<number>(15);
  const [timerSec, setTimerSec] = useState<number>(30);
  const [pulseActive, setPulseActive] = useState<boolean>(false);

  // Simulated 30-second periodic update countdown (accelerated for visual clarity)
  useEffect(() => {
    const interval = setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setPulseActive(true);
          setTimeout(() => setPulseActive(false), 900);
          return 30;
        }
        return prev - 1;
      });
    }, 300);
    return () => clearInterval(interval);
  }, []);

  const topWins = topHops < bottomHops;
  const bottomWins = bottomHops < topHops;
  const isEqualCost = topHops === bottomHops;
  const isUnreachable = testHops >= 16;

  const getCaption = (): string => {
    if (mode === 'bellman-ford') {
      if (isEqualCost) {
        return `Equal Cost (${topHops} hops each): RIP load-balances across both paths by default (AD 120).`;
      }
      return topWins
        ? `Bellman-Ford picks Top Path (${topHops} hops < ${bottomHops} hops)—RIP ignores link speed and only counts hops.`
        : `Bellman-Ford picks Bottom Path (${bottomHops} hops < ${topHops} hops)—lowest hop count always wins in RIP.`;
    }

    if (isUnreachable) {
      return 'Hop 16 = UNREACHABLE (Infinity): RIP drops the route because its maximum limit is 15 routers.';
    }
    if (testHops === 15) {
      return 'Hop 15 = Maximum Valid Hop Count: reachable, but one more router (16) makes it unreachable!';
    }
    return `Hop ${testHops} of 15: valid RIP route (AD 120) — advertised every 30s over UDP port 520.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              RIP · Distance Vector
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              RIP Fundamentals: Bellman-Ford &amp; 15-Hop Limit
            </h3>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('bellman-ford')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'bellman-ford'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bellman-Ford Metric
            </button>
            <button
              type="button"
              onClick={() => setMode('hop-limit')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'hop-limit'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              15-Hop Limit (16 = ∞)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {mode === 'bellman-ford' ? (
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600">Top Path Hops:</span>
                {[1, 2, 3, 4].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setTopHops(h)}
                    className={`rounded-md px-2 py-1 font-mono text-xs font-semibold transition-colors ${
                      topHops === h
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600">Bottom Path Hops:</span>
                {[1, 2, 3, 4].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setBottomHops(h)}
                    className={`rounded-md px-2 py-1 font-mono text-xs font-semibold transition-colors ${
                      bottomHops === h
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold text-slate-600">Simulate Hop Count:</span>
              <input
                type="range"
                min={1}
                max={16}
                value={testHops}
                onChange={(e) => setTestHops(Number(e.target.value))}
                className="h-1.5 w-40 cursor-pointer accent-indigo-600"
              />
              <span
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
                  isUnreachable
                    ? 'bg-rose-600 text-white'
                    : testHops === 15
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {testHops} {isUnreachable ? 'Hops (UNREACHABLE ✕)' : 'Hops (Valid ✓)'}
              </span>
            </div>
          )}

          {/* Live 30s Periodic Update Badge */}
          <span
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
              pulseActive
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {pulseActive ? 'UDP 520 UPDATE SENT!' : `Next Update: ${timerSec}s (UDP 520)`}
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            mode === 'hop-limit' && isUnreachable
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : mode === 'hop-limit' && testHops === 15
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              mode === 'hop-limit' && isUnreachable
                ? 'animate-pulse bg-rose-500'
                : mode === 'hop-limit' && testHops === 15
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {mode === 'bellman-ford' ? (
              /* BELLMAN-FORD HOP COUNT COMPARISON */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                {/* Top Path */}
                <path
                  d="M 148 96 Q 330 22, 512 96"
                  fill="none"
                  stroke={topWins || isEqualCost ? '#10b981' : '#cbd5e1'}
                  strokeWidth={topWins || isEqualCost ? '4' : '2.5'}
                  strokeDasharray={topWins || isEqualCost ? undefined : '6 4'}
                  className="transition-all duration-500"
                />
                {/* Bottom Path */}
                <path
                  d="M 148 128 Q 330 202, 512 128"
                  fill="none"
                  stroke={bottomWins || isEqualCost ? '#10b981' : '#cbd5e1'}
                  strokeWidth={bottomWins || isEqualCost ? '4' : '2.5'}
                  strokeDasharray={bottomWins || isEqualCost ? undefined : '6 4'}
                  className="transition-all duration-500"
                />

                {/* Top Path Metric Pill */}
                <g transform="translate(245, 22)">
                  <rect
                    width="170"
                    height="44"
                    rx="9"
                    fill={topWins || isEqualCost ? '#ecfdf5' : '#f8fafc'}
                    stroke={topWins || isEqualCost ? '#10b981' : '#cbd5e1'}
                    strokeWidth="2"
                  />
                  <text x="85" y="19" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    Top Path: {topHops} {topHops === 1 ? 'Hop' : 'Hops'}
                  </text>
                  <text
                    x="85"
                    y="35"
                    textAnchor="middle"
                    className={`text-[9px] font-bold ${
                      topWins || isEqualCost ? 'fill-emerald-700' : 'fill-slate-400'
                    }`}
                  >
                    {isEqualCost ? 'EQUAL-COST LOAD BALANCE ✓' : topWins ? 'BEST PATH SELECTED ✓' : 'HIGHER HOPS (BACKUP)'}
                  </text>
                </g>

                {/* Bottom Path Metric Pill */}
                <g transform="translate(245, 158)">
                  <rect
                    width="170"
                    height="44"
                    rx="9"
                    fill={bottomWins || isEqualCost ? '#ecfdf5' : '#f8fafc'}
                    stroke={bottomWins || isEqualCost ? '#10b981' : '#cbd5e1'}
                    strokeWidth="2"
                  />
                  <text x="85" y="19" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    Bottom Path: {bottomHops} {bottomHops === 1 ? 'Hop' : 'Hops'}
                  </text>
                  <text
                    x="85"
                    y="35"
                    textAnchor="middle"
                    className={`text-[9px] font-bold ${
                      bottomWins || isEqualCost ? 'fill-emerald-700' : 'fill-slate-400'
                    }`}
                  >
                    {isEqualCost ? 'EQUAL-COST LOAD BALANCE ✓' : bottomWins ? 'BEST PATH SELECTED ✓' : 'HIGHER HOPS (BACKUP)'}
                  </text>
                </g>

                {/* Source Router R1 */}
                <g transform="translate(26, 74)">
                  <rect width="122" height="76" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="61" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R1 (RIP)
                  </text>
                  <text x="61" y="46" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                    Bellman-Ford
                  </text>
                  <text x="61" y="63" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                    AD = 120
                  </text>
                </g>

                {/* Destination Network */}
                <g transform="translate(512, 74)">
                  <rect width="122" height="76" rx="12" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <text x="61" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Dest Network
                  </text>
                  <text x="61" y="46" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                    192.168.4.0/24
                  </text>
                  <text x="61" y="63" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    Metric = Hops
                  </text>
                </g>
              </svg>
            ) : (
              /* 15-HOP LIMIT GAUGE (1..15 VALID, 16 = UNREACHABLE) */
              <svg viewBox="0 0 660 205" className="h-auto w-full select-none">
                <text x="20" y="24" className="fill-slate-900 text-xs font-bold">
                  RIP Hop Count Scale (1 – 15 Valid Routers · 16 = Unreachable)
                </text>

                {/* 16 Hop Blocks */}
                {Array.from({ length: 16 }).map((_, idx) => {
                  const hopNum = idx + 1;
                  const x = 20 + idx * 39;
                  const is16 = hopNum === 16;
                  const isActive = hopNum <= testHops;
                  return (
                    <g
                      key={hopNum}
                      transform={`translate(${x}, 46)`}
                      onClick={() => setTestHops(hopNum)}
                      className="cursor-pointer"
                    >
                      <rect
                        width="34"
                        height="68"
                        rx="6"
                        fill={
                          is16
                            ? isActive
                              ? '#e11d48'
                              : '#fff1f2'
                            : isActive
                            ? hopNum === 15
                              ? '#d97706'
                              : '#10b981'
                            : '#f8fafc'
                        }
                        stroke={
                          is16
                            ? '#e11d48'
                            : isActive
                            ? hopNum === 15
                              ? '#d97706'
                              : '#10b981'
                            : '#cbd5e1'
                        }
                        strokeWidth={hopNum === testHops ? '2.5' : '1.4'}
                        className="transition-all duration-300"
                      />
                      <text
                        x="17"
                        y="32"
                        textAnchor="middle"
                        className={`font-mono text-xs font-bold ${
                          isActive
                            ? 'fill-white'
                            : is16
                            ? 'fill-rose-700'
                            : 'fill-slate-600'
                        }`}
                      >
                        {hopNum}
                      </text>
                      <text
                        x="17"
                        y="52"
                        textAnchor="middle"
                        className={`font-mono text-[8px] font-bold ${
                          isActive
                            ? 'fill-white'
                            : is16
                            ? 'fill-rose-600'
                            : 'fill-slate-400'
                        }`}
                      >
                        {is16 ? '∞ ✕' : hopNum === 15 ? 'MAX' : 'OK'}
                      </text>
                    </g>
                  );
                })}

                {/* Status Summary Banner */}
                <g transform="translate(20, 134)">
                  <rect
                    width="620"
                    height="52"
                    rx="10"
                    fill={isUnreachable ? '#fff1f2' : '#ecfdf5'}
                    stroke={isUnreachable ? '#e11d48' : '#10b981'}
                    strokeWidth="1.8"
                  />
                  <text
                    x="310"
                    y="23"
                    textAnchor="middle"
                    className={`font-mono text-xs font-bold ${
                      isUnreachable ? 'fill-rose-800' : 'fill-emerald-900'
                    }`}
                  >
                    {isUnreachable
                      ? 'METRIC = 16 → ROUTE MARKED UNREACHABLE & DROPPED ✕'
                      : `METRIC = ${testHops} HOPS → ROUTE INSTALLED IN ROUTING TABLE ✓`}
                  </text>
                  <text x="310" y="40" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
                    Open-source · Supports IP &amp; IPX · Periodic updates every 30s via UDP 520
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Metric', val: 'Hop Count' },
          { label: 'Algorithm', val: 'Bellman-Ford' },
          { label: 'Updates', val: 'Every 30s' },
          { label: 'Transport', val: 'UDP Port 520' },
          { label: 'Max Hops', val: '15 (16 = ∞)' },
          { label: 'AD Value', val: '120' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center shadow-sm"
          >
            <div className="text-[9.5px] font-semibold uppercase tracking-wide text-slate-400">
              {item.label}
            </div>
            <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">{item.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
