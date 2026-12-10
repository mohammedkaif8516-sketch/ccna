'use client';

import React, { useState, useEffect } from 'react';

type ViewMode = 'flat' | 'multi';
type AreaFocus = 'backbone' | 'standard' | 'stub';

export default function OspfAreaConceptVisual() {
  const [mode, setMode] = useState<ViewMode>('flat');
  const [focus, setFocus] = useState<AreaFocus>('backbone');
  const [pulseStep, setPulseStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPulseStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const isMulti = mode === 'multi';

  const caption = !isMulti
    ? 'Flat OSPF AS (no hop limit): 120+ routers share one massive LSDB — high CPU & flooding overload.'
    : focus === 'backbone'
    ? 'Area 0 (Backbone): Mandatory hub connecting all standard areas for inter-area routing.'
    : focus === 'standard'
    ? 'Standard Area (e.g. Area 16, 21): Isolated LSDB per area — Cisco recommends max 50 routers.'
    : 'Stub Area (Area 45): Filters external & inter-area routes to keep router tables tiny.';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            OSPF Area Architecture
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
              isMulti
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isMulti ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            {isMulti ? 'LSDB Split • Low CPU' : '1 Giant LSDB • Overload'}
          </span>
        </div>

        {/* Why Areas Exist Toggle */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setMode('flat')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              !isMulti
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Flat AS (Problem)
          </button>
          <button
            type="button"
            onClick={() => setMode('multi')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              isMulti
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Multi-Area (Fix)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            isMulti
              ? 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900 text-sky-900 dark:text-sky-200'
              : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
          }`}
        >
          <span>{caption}</span>
          <span className="font-mono text-[11px] font-bold">
            {isMulti ? 'Max ~50 Routers / Area' : 'CPU 94% (SPF Flood)'}
          </span>
        </div>

        {/* Area Type Selector (visible in Multi-Area mode) */}
        {isMulti && (
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'backbone', label: 'Backbone (Area 0)' },
                { id: 'standard', label: 'Standard Area (16, 21)' },
                { id: 'stub', label: 'Stub Area (45 — Filtered)' },
              ] as { id: AreaFocus; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFocus(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  focus === tab.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* SVG Topology */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px]">
            <svg viewBox="0 0 640 245" className="w-full h-auto select-none">
              {!isMulti ? (
                /* FLAT AS OVERLOAD VIEW */
                <g>
                  <rect
                    x="30"
                    y="16"
                    width="580"
                    height="210"
                    rx="16"
                    fill="#fff1f2"
                    stroke="#f43f5e"
                    strokeWidth="2"
                    strokeDasharray="8 6"
                  />
                  <text
                    x="320"
                    y="40"
                    textAnchor="middle"
                    className="fill-rose-700 text-xs font-bold"
                  >
                    SINGLE FLAT OSPF AS — 1 SHARED LSDB (EVERY LINK FLAP FLOODS ALL ROUTERS)
                  </text>

                  {/* Flood lines */}
                  {[
                    [130, 100, 320, 100],
                    [320, 100, 510, 100],
                    [130, 100, 225, 175],
                    [320, 100, 225, 175],
                    [320, 100, 415, 175],
                    [510, 100, 415, 175],
                    [225, 175, 415, 175],
                  ].map(([x1, y1, x2, y2], idx) => (
                    <line
                      key={idx}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="#fb7185"
                      strokeWidth="2.5"
                    />
                  ))}

                  {/* Animated Flood Pulse */}
                  <circle
                    r="7"
                    fill="#e11d48"
                    cx={pulseStep === 0 ? 130 : pulseStep === 1 ? 320 : 510}
                    cy={100}
                    style={{ transition: 'all 1400ms ease-in-out' }}
                  />
                  <circle
                    r="7"
                    fill="#e11d48"
                    cx={pulseStep === 0 ? 225 : pulseStep === 1 ? 415 : 130}
                    cy={pulseStep === 2 ? 100 : 175}
                    style={{ transition: 'all 1400ms ease-in-out' }}
                  />

                  {/* Routers */}
                  {[
                    { id: 'R1', x: 130, y: 100 },
                    { id: 'R2', x: 320, y: 100 },
                    { id: 'R3', x: 510, y: 100 },
                    { id: 'R4', x: 225, y: 175 },
                    { id: 'R5', x: 415, y: 175 },
                  ].map((r) => (
                    <g key={r.id} transform={`translate(${r.x}, ${r.y})`}>
                      <rect
                        x="-32"
                        y="-20"
                        width="64"
                        height="40"
                        rx="9"
                        fill="#ffffff"
                        stroke="#e11d48"
                        strokeWidth="2"
                      />
                      <text x="0" y="-2" textAnchor="middle" className="fill-rose-700 text-xs font-bold">
                        {r.id}
                      </text>
                      <text x="0" y="12" textAnchor="middle" className="fill-rose-500 text-[9px] font-mono">
                        CPU HIGH
                      </text>
                    </g>
                  ))}
                </g>
              ) : (
                /* MULTI-AREA ARCHITECTURE VIEW */
                <g>
                  {/* Links from Area 0 to Standard & Stub Areas */}
                  <line
                    x1="230"
                    y1="122"
                    x2="135"
                    y2="72"
                    stroke={focus === 'standard' || focus === 'backbone' ? '#4f46e5' : '#cbd5e1'}
                    strokeWidth="3"
                    className="transition-colors duration-700"
                  />
                  <line
                    x1="230"
                    y1="122"
                    x2="135"
                    y2="178"
                    stroke={focus === 'standard' || focus === 'backbone' ? '#4f46e5' : '#cbd5e1'}
                    strokeWidth="3"
                    className="transition-colors duration-700"
                  />
                  <line
                    x1="410"
                    y1="122"
                    x2="515"
                    y2="122"
                    stroke={focus === 'stub' ? '#f59e0b' : '#10b981'}
                    strokeWidth="3"
                    strokeDasharray={focus === 'stub' ? '6 4' : '0'}
                    className="transition-all duration-700"
                  />

                  {/* Animated Inter-Area Route Dot */}
                  <circle
                    r="6.5"
                    fill={focus === 'stub' ? '#f59e0b' : '#4f46e5'}
                    cx={
                      focus === 'stub'
                        ? pulseStep === 0
                          ? 320
                          : pulseStep === 1
                          ? 435
                          : 435
                        : pulseStep === 0
                        ? 135
                        : pulseStep === 1
                        ? 320
                        : 135
                    }
                    cy={
                      focus === 'stub'
                        ? 122
                        : pulseStep === 0
                        ? 72
                        : pulseStep === 1
                        ? 122
                        : 178
                    }
                    style={{ transition: 'all 1400ms ease-in-out' }}
                  />

                  {/* Standard Area 16 */}
                  <g
                    onClick={() => setFocus('standard')}
                    className="cursor-pointer"
                    transform="translate(95, 65)"
                  >
                    <rect
                      x="-70"
                      y="-38"
                      width="140"
                      height="76"
                      rx="12"
                      fill={focus === 'standard' ? '#eef2ff' : '#f8fafc'}
                      stroke={focus === 'standard' ? '#4f46e5' : '#94a3b8'}
                      strokeWidth={focus === 'standard' ? '2.5' : '1.5'}
                    />
                    <text x="0" y="-12" textAnchor="middle" className="fill-indigo-700 text-xs font-bold">
                      Area 16 (Standard)
                    </text>
                    <text x="0" y="6" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                      Own LSDB
                    </text>
                    <text x="0" y="22" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
                      ≤ 50 routers
                    </text>
                  </g>

                  {/* Standard Area 21 */}
                  <g
                    onClick={() => setFocus('standard')}
                    className="cursor-pointer"
                    transform="translate(95, 180)"
                  >
                    <rect
                      x="-70"
                      y="-38"
                      width="140"
                      height="76"
                      rx="12"
                      fill={focus === 'standard' ? '#eef2ff' : '#f8fafc'}
                      stroke={focus === 'standard' ? '#4f46e5' : '#94a3b8'}
                      strokeWidth={focus === 'standard' ? '2.5' : '1.5'}
                    />
                    <text x="0" y="-12" textAnchor="middle" className="fill-indigo-700 text-xs font-bold">
                      Area 21 (Standard)
                    </text>
                    <text x="0" y="6" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                      Own LSDB
                    </text>
                    <text x="0" y="22" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
                      Via Area 0
                    </text>
                  </g>

                  {/* Backbone Area 0 */}
                  <g
                    onClick={() => setFocus('backbone')}
                    className="cursor-pointer"
                    transform="translate(320, 122)"
                  >
                    <rect
                      x="-92"
                      y="-54"
                      width="184"
                      height="108"
                      rx="16"
                      fill={focus === 'backbone' ? '#ecfdf5' : '#f8fafc'}
                      stroke={focus === 'backbone' ? '#10b981' : '#64748b'}
                      strokeWidth={focus === 'backbone' ? '3' : '2'}
                    />
                    <text x="0" y="-20" textAnchor="middle" className="fill-emerald-700 text-sm font-bold">
                      Area 0
                    </text>
                    <text x="0" y="-2" textAnchor="middle" className="fill-slate-700 text-[11px] font-semibold">
                      Backbone Hub
                    </text>
                    <text x="0" y="18" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                      Mandatory Transit
                    </text>
                    <text x="0" y="34" textAnchor="middle" className="fill-emerald-600 text-[9px] font-mono font-bold">
                      All areas connect here
                    </text>
                  </g>

                  {/* Filter Gate before Stub Area */}
                  <g transform="translate(442, 122)">
                    <rect
                      x="-22"
                      y="-16"
                      width="44"
                      height="32"
                      rx="6"
                      fill={focus === 'stub' ? '#fef3c7' : '#f1f5f9'}
                      stroke={focus === 'stub' ? '#f59e0b' : '#94a3b8'}
                      strokeWidth="1.5"
                    />
                    <text x="0" y="4" textAnchor="middle" className="fill-amber-700 text-[9px] font-mono font-bold">
                      FILTER
                    </text>
                  </g>

                  {/* Stub Area 45 */}
                  <g
                    onClick={() => setFocus('stub')}
                    className="cursor-pointer"
                    transform="translate(550, 122)"
                  >
                    <rect
                      x="-72"
                      y="-46"
                      width="144"
                      height="92"
                      rx="12"
                      fill={focus === 'stub' ? '#fffbeb' : '#f8fafc'}
                      stroke={focus === 'stub' ? '#f59e0b' : '#94a3b8'}
                      strokeWidth={focus === 'stub' ? '2.5' : '1.5'}
                    />
                    <text x="0" y="-16" textAnchor="middle" className="fill-amber-700 text-xs font-bold">
                      Area 45 (Stub)
                    </text>
                    <text x="0" y="4" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                      Blocks External
                    </text>
                    <text x="0" y="20" textAnchor="middle" className="fill-amber-600 text-[9px] font-mono font-semibold">
                      Lean Routing Table
                    </text>
                  </g>
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* 3-Card Area Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            {
              key: 'backbone' as AreaFocus,
              title: 'Backbone (Area 0)',
              tag: 'Mandatory Hub',
              detail: 'Connects every standard area',
            },
            {
              key: 'standard' as AreaFocus,
              title: 'Standard Area',
              tag: 'Max 50 Routers',
              detail: 'Separate LSDB per area',
            },
            {
              key: 'stub' as AreaFocus,
              title: 'Stub Area',
              tag: 'Route Filter',
              detail: 'Blocks external / inter-area routes',
            },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setMode('multi');
                setFocus(item.key);
              }}
              className={`text-left rounded-lg border p-3 transition-all ${
                isMulti && focus === item.key
                  ? 'border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="text-xs font-bold">{item.title}</span>
                <span className="rounded bg-slate-200/80 dark:bg-slate-700 px-1.5 py-0.5 text-[10px] font-mono font-semibold">
                  {item.tag}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">{item.detail}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
