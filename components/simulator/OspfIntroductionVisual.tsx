'use client';

import React, { useState, useEffect } from 'react';

type Mode = 'dv' | 'ospf';
type VersionKey = 'v1' | 'v2' | 'v3';

const VERSIONS: Record<VersionKey, { label: string; scope: string; status: string; badge: string }> = {
  v1: {
    label: 'OSPFv1',
    scope: 'Experimental',
    status: 'Never deployed in production',
    badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  },
  v2: {
    label: 'OSPFv2',
    scope: 'IPv4 Routing',
    status: 'Active production standard',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
  },
  v3: {
    label: 'OSPFv3',
    scope: 'IPv6 Routing',
    status: 'Modern IPv6 standard',
    badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300',
  },
};

export default function OspfIntroductionVisual() {
  const [mode, setMode] = useState<Mode>('dv');
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [version, setVersion] = useState<VersionKey>('v2');

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const isOspf = mode === 'ospf';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            OSPF • Open Standard (IETF)
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300">
            IGP • Metric: Cost (Bandwidth)
          </span>
        </div>

        {/* Why Link-State Exists Toggle */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setMode('dv')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              !isOspf
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Distance-Vector (Rumor)
          </button>
          <button
            type="button"
            onClick={() => setMode('ospf')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              isOspf
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            OSPF Link-State (Full Map)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* 1-Line Dynamic Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            isOspf
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
              : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
          }`}
        >
          <span>
            {isOspf
              ? 'OSPF floods link info to all routers — R1 sees the full map and picks lowest Cost (R1→R3→R4).'
              : 'Distance-Vector only trusts neighbor hearsay — R1 is blind to downstream link speeds.'}
          </span>
          <span className="font-mono text-[11px] font-bold">
            {isOspf ? 'SPF Best: Cost 2' : 'Hop-by-Hop View'}
          </span>
        </div>

        {/* SVG Map */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px]">
            <svg viewBox="0 0 640 235" className="w-full h-auto select-none">
              {/* Top Path: R1 -> R2 -> R4 (Slow link, Cost 10+10 = 20) */}
              <line
                x1="100"
                y1="115"
                x2="320"
                y2="48"
                stroke={!isOspf ? '#f59e0b' : '#cbd5e1'}
                strokeWidth={!isOspf ? '3.5' : '2'}
                strokeDasharray={!isOspf ? '0' : '6 5'}
                className="transition-all duration-700"
              />
              <line
                x1="320"
                y1="48"
                x2="540"
                y2="115"
                stroke={!isOspf ? '#f59e0b' : '#cbd5e1'}
                strokeWidth={!isOspf ? '3.5' : '2'}
                strokeDasharray={!isOspf ? '6 5' : '6 5'}
                opacity={!isOspf ? 0.35 : 1}
                className="transition-all duration-700"
              />

              {/* Bottom Path: R1 -> R3 -> R4 (Fast link, Cost 1+1 = 2) */}
              <line
                x1="100"
                y1="115"
                x2="320"
                y2="182"
                stroke={isOspf ? '#10b981' : '#cbd5e1'}
                strokeWidth={isOspf ? '4' : '2'}
                className="transition-all duration-700"
              />
              <line
                x1="320"
                y1="182"
                x2="540"
                y2="115"
                stroke={isOspf ? '#10b981' : '#cbd5e1'}
                strokeWidth={isOspf ? '4' : '2'}
                opacity={!isOspf ? 0.35 : 1}
                className="transition-all duration-700"
              />

              {/* Link Cost Labels (visible in OSPF) */}
              <g opacity={isOspf ? 1 : 0.25} className="transition-opacity duration-700">
                <rect x="172" y="54" width="66" height="18" rx="4" fill="#f8fafc" stroke="#cbd5e1" />
                <text x="205" y="67" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                  Cost 10
                </text>
                <rect x="402" y="54" width="66" height="18" rx="4" fill="#f8fafc" stroke="#cbd5e1" />
                <text x="435" y="67" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                  Cost 10
                </text>

                <rect x="172" y="158" width="66" height="18" rx="4" fill="#ecfdf5" stroke="#10b981" />
                <text x="205" y="171" textAnchor="middle" className="fill-emerald-700 text-[10px] font-mono font-bold">
                  Cost 1
                </text>
                <rect x="402" y="158" width="66" height="18" rx="4" fill="#ecfdf5" stroke="#10b981" />
                <text x="435" y="171" textAnchor="middle" className="fill-emerald-700 text-[10px] font-mono font-bold">
                  Cost 1
                </text>
              </g>

              {/* Animated Packet */}
              <circle
                r="7"
                fill={isOspf ? '#10b981' : '#f59e0b'}
                cx={step === 0 ? 100 : step === 1 ? 320 : 540}
                cy={step === 1 ? (isOspf ? 182 : 48) : 115}
                style={{ transition: 'all 1400ms ease-in-out' }}
              />

              {/* R1 */}
              <g transform="translate(80, 115)">
                <rect x="-42" y="-28" width="84" height="56" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                <text x="0" y="-2" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R1</text>
                <text x="0" y="14" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                  {isOspf ? 'Full LSDB' : 'Local Only'}
                </text>
              </g>

              {/* R2 */}
              <g transform="translate(320, 48)">
                <rect
                  x="-54"
                  y="-22"
                  width="108"
                  height="44"
                  rx="10"
                  fill={!isOspf ? '#fffbeb' : '#f8fafc'}
                  stroke={!isOspf ? '#f59e0b' : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="0" y="-2" textAnchor="middle" className="fill-slate-800 text-xs font-bold">
                  R2 (10 Mbps)
                </text>
                <text x="0" y="13" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                  {!isOspf ? '"Trust me: 2 hops"' : 'Total Cost: 20'}
                </text>
              </g>

              {/* R3 */}
              <g transform="translate(320, 182)">
                <rect
                  x="-54"
                  y="-22"
                  width="108"
                  height="44"
                  rx="10"
                  fill={isOspf ? '#ecfdf5' : '#f8fafc'}
                  stroke={isOspf ? '#10b981' : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="0" y="-2" textAnchor="middle" className="fill-slate-800 text-xs font-bold">
                  R3 (100 Mbps)
                </text>
                <text x="0" y="13" textAnchor="middle" className={isOspf ? 'fill-emerald-700 text-[9px] font-mono font-bold' : 'fill-slate-400 text-[9px] font-mono'}>
                  {isOspf ? 'SPF Winner: Cost 2' : 'Hidden from R1'}
                </text>
              </g>

              {/* R4 */}
              <g transform="translate(560, 115)">
                <rect
                  x="-42"
                  y="-28"
                  width="84"
                  height="56"
                  rx="10"
                  fill="#f8fafc"
                  stroke={isOspf ? '#10b981' : '#94a3b8'}
                  strokeWidth="2.5"
                />
                <text x="0" y="-2" textAnchor="middle" className="fill-slate-800 text-sm font-bold">R4</text>
                <text x="0" y="14" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                  Dest LAN
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* OSPF Versions & Verification Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Versions */}
        <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">OSPF Versions</span>
            <div className="flex items-center gap-1">
              {(['v1', 'v2', 'v3'] as VersionKey[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVersion(v)}
                  className={`rounded px-2.5 py-1 text-xs font-mono font-semibold border transition-colors ${
                    version === v
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {VERSIONS[v].label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3 border border-slate-200 dark:border-slate-700">
            <div>
              <div className="text-sm font-bold">{VERSIONS[version].label}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{VERSIONS[version].status}</div>
            </div>
            <span className={`rounded-md px-2.5 py-1 text-xs font-bold ${VERSIONS[version].badge}`}>
              {VERSIONS[version].scope}
            </span>
          </div>
        </div>

        {/* Key Verification Commands */}
        <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Core Verification & Debug
          </span>
          <div className="w-full overflow-x-auto">
            <pre className="min-w-[300px] rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-100 leading-relaxed">
{`show ip route
show run | section ospf
debug ip ospf neighbor
u all   ! disable all debugging`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
