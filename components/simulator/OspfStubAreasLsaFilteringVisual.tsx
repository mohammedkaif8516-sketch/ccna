'use client';

import React, { useState, useEffect } from 'react';

type AreaMode = 'standard' | 'stub' | 'total-stub' | 'nssa' | 'total-nssa';

interface ModeSpec {
  id: AreaMode;
  label: string;
  badge: string;
  blockedLsas: string;
  allowedExtras: string;
  defaultRoute: string;
  caption: string;
}

const MODE_SPECS: Record<AreaMode, ModeSpec> = {
  standard: {
    id: 'standard',
    label: 'Standard (Unfiltered)',
    badge: 'No Filtering',
    blockedLsas: 'None',
    allowedExtras: 'LSA 1, 2, 3, 4, 5',
    defaultRoute: 'No',
    caption: 'Standard area receives every LSA 3 & LSA 5 route — high memory & CPU load.',
  },
  stub: {
    id: 'stub',
    label: 'Stub Area',
    badge: 'Blocks LSA 4, 5',
    blockedLsas: 'LSA 4, 5',
    allowedExtras: 'LSA 3 (O IA)',
    defaultRoute: 'Yes (Auto)',
    caption: 'ABR blocks LSA 4 & 5 and injects 0.0.0.0/0 default route to reach external networks.',
  },
  'total-stub': {
    id: 'total-stub',
    label: 'Total Stub',
    badge: 'Blocks LSA 3, 4, 5',
    blockedLsas: 'LSA 3, 4, 5',
    allowedExtras: 'LSA 1, 2 only',
    defaultRoute: 'Yes (Auto)',
    caption: 'ABR blocks LSA 3, 4 & 5 — routing table holds only [O] routes plus 0.0.0.0/0.',
  },
  nssa: {
    id: 'nssa',
    label: 'NSSA',
    badge: 'LSA 5 ↔ LSA 7',
    blockedLsas: 'LSA 4, 5',
    allowedExtras: 'LSA 3, LSA 7 (N2)',
    defaultRoute: 'Not automatic',
    caption: 'ASBR converts LSA 5 → LSA 7 (N2) inside area; ABR converts N2 → E2 for Area 0.',
  },
  'total-nssa': {
    id: 'total-nssa',
    label: 'Total NSSA',
    badge: 'Blocks 3,4,5 + LSA 7',
    blockedLsas: 'LSA 3, 4, 5',
    allowedExtras: 'LSA 7 (N2)',
    defaultRoute: 'Yes (Auto)',
    caption: 'Blocks LSA 3, 4 & 5, injects default route, and translates ASBR LSA 7 ↔ LSA 5.',
  },
};

export default function OspfStubAreasLsaFilteringVisual() {
  const [mode, setMode] = useState<AreaMode>('stub');
  const [helloFlagMatch, setHelloFlagMatch] = useState<boolean>(true);
  const [nssaManualDefault, setNssaManualDefault] = useState<boolean>(false);
  const [step, setStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const spec = MODE_SPECS[mode];
  const isNssaFamily = mode === 'nssa' || mode === 'total-nssa';
  const blocksLsa3 = mode === 'total-stub' || mode === 'total-nssa';
  const blocksLsa45 = mode !== 'standard';
  const hasDefaultRoute =
    mode === 'stub' ||
    mode === 'total-stub' ||
    mode === 'total-nssa' ||
    (mode === 'nssa' && nssaManualDefault);

  const effectiveHelloMatch = mode === 'standard' ? true : helloFlagMatch;

  const dynamicCaption = !effectiveHelloMatch
    ? 'Stub flag mismatch in Hello packets — R1 and ABR fail to form adjacency.'
    : mode === 'nssa' && nssaManualDefault
    ? 'Plain NSSA with default-information-originate on ABR — default route now injected.'
    : spec.caption;

  const cliSnippet =
    mode === 'standard'
      ? `router ospf 100
  network 10.1.10.0 0.0.0.255 area 10   ! Standard area (receives all LSAs)`
      : mode === 'stub'
      ? `router ospf 100
  area 10 stub                          ! Configure on EVERY router in Area 10`
      : mode === 'total-stub'
      ? `router ospf 100
  area 20 stub no-summary               ! no-summary needed on ABR only`
      : mode === 'nssa'
      ? `router ospf 100
  area 20 nssa${nssaManualDefault ? ' default-information-originate' : ''}   ! ASBR translates LSA 5 -> LSA 7`
      : `router ospf 100
  area 20 nssa no-summary               ! Blocks LSA 3,4,5 + translates LSA 7`;

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            OSPF Stub & NSSA Filtering
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-mono font-semibold border ${
              !effectiveHelloMatch
                ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
                : mode === 'standard'
                ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                !effectiveHelloMatch
                  ? 'bg-rose-500'
                  : mode === 'standard'
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
            />
            {!effectiveHelloMatch ? 'HELLO STUB MISMATCH' : spec.badge}
          </span>
        </div>

        {/* Hello Flag Neighborship Rule Toggle */}
        {mode !== 'standard' && (
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
            <button
              type="button"
              onClick={() => setHelloFlagMatch(true)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                helloFlagMatch
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Stub Flag Match
            </button>
            <button
              type="button"
              onClick={() => setHelloFlagMatch(false)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                !helloFlagMatch
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Flag Mismatch (Down)
            </button>
          </div>
        )}
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            !effectiveHelloMatch
              ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
              : mode === 'standard'
              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
              : 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900 text-sky-900 dark:text-sky-200'
          }`}
        >
          <span>{dynamicCaption}</span>
          <span className="font-mono text-[11px] font-bold">
            Blocked: {spec.blockedLsas}
          </span>
        </div>

        {/* 5 Area Type Selector Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              ['standard', 'stub', 'total-stub', 'nssa', 'total-nssa'] as AreaMode[]
            ).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMode(id);
                  setHelloFlagMatch(true);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  mode === id
                    ? id === 'standard'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-slate-900'
                }`}
              >
                {MODE_SPECS[id].label}
              </button>
            ))}
          </div>

          {mode === 'nssa' && (
            <button
              type="button"
              onClick={() => setNssaManualDefault((v) => !v)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-mono font-semibold border transition-colors ${
                nssaManualDefault
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              default-information-originate: {nssaManualDefault ? 'ON' : 'OFF'}
            </button>
          )}
        </div>

        {/* SVG LSA Filtering & Translation Topology */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[620px]">
            <svg viewBox="0 0 640 235" className="w-full h-auto select-none">
              {/* Area 0 Backbone Zone */}
              <rect
                x="16"
                y="20"
                width="215"
                height="195"
                rx="14"
                fill="#eef2ff"
                stroke="#818cf8"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text x="123" y="40" textAnchor="middle" className="fill-indigo-700 text-xs font-bold">
                Area 0 (Backbone)
              </text>

              {/* Target Area Zone */}
              <rect
                x="265"
                y="20"
                width="359"
                height="195"
                rx="14"
                fill={
                  !effectiveHelloMatch
                    ? '#fff1f2'
                    : mode === 'standard'
                    ? '#fffbeb'
                    : '#ecfdf5'
                }
                stroke={
                  !effectiveHelloMatch
                    ? '#f43f5e'
                    : mode === 'standard'
                    ? '#f59e0b'
                    : '#10b981'
                }
                strokeWidth="2"
                strokeDasharray="6 4"
                className="transition-colors duration-700"
              />
              <text
                x="444"
                y="40"
                textAnchor="middle"
                className={`text-xs font-bold ${
                  !effectiveHelloMatch
                    ? 'fill-rose-700'
                    : mode === 'standard'
                    ? 'fill-amber-700'
                    : 'fill-emerald-700'
                }`}
              >
                {isNssaFamily
                  ? `Area 20 (${spec.label})`
                  : mode === 'standard'
                  ? 'Area 10 (Standard)'
                  : `Area 10 (${spec.label})`}
              </text>

              {/* Links */}
              {/* Core R0 <-> ABR */}
              <line x1="92" y1="118" x2="248" y2="118" stroke="#4f46e5" strokeWidth="3" />
              {/* ABR <-> R1 */}
              <line
                x1="248"
                y1="118"
                x2="425"
                y2="118"
                stroke={effectiveHelloMatch ? '#10b981' : '#e11d48'}
                strokeWidth="3"
                strokeDasharray={effectiveHelloMatch ? '0' : '7 5'}
              />
              {/* R1 <-> Local ASBR (when NSSA / Total NSSA) */}
              {isNssaFamily && (
                <line x1="425" y1="118" x2="555" y2="118" stroke="#6366f1" strokeWidth="3" />
              )}

              {/* Animated Inbound LSA Packet from Area 0 -> ABR -> R1 */}
              {effectiveHelloMatch && (
                <g
                  style={{
                    transform: `translateX(${
                      step === 0
                        ? 145
                        : step === 1
                        ? 248
                        : blocksLsa3 && blocksLsa45 && !hasDefaultRoute
                        ? 248
                        : 355
                    }px)`,
                    transition: 'transform 1350ms ease-in-out',
                  }}
                >
                  <rect
                    x="-46"
                    y="62"
                    width="92"
                    height="22"
                    rx="6"
                    fill={
                      step === 0
                        ? '#4f46e5'
                        : blocksLsa45
                        ? '#10b981'
                        : '#f59e0b'
                    }
                  />
                  <text x="0" y="77" textAnchor="middle" className="fill-white text-[9px] font-mono font-bold">
                    {step === 0
                      ? 'LSA 3, 4, 5'
                      : mode === 'standard'
                      ? 'ALL LSAs PASS'
                      : hasDefaultRoute
                      ? '0.0.0.0/0 (O*IA)'
                      : 'LSA 3 ONLY'}
                  </text>
                </g>
              )}

              {/* Animated NSSA LSA 7 -> LSA 5 Translation Pulse */}
              {isNssaFamily && effectiveHelloMatch && (
                <g
                  style={{
                    transform: `translateX(${
                      step === 0 ? 500 : step === 1 ? 340 : 155
                    }px)`,
                    transition: 'transform 1350ms ease-in-out',
                  }}
                >
                  <rect
                    x="-46"
                    y="156"
                    width="92"
                    height="22"
                    rx="6"
                    fill={step === 2 ? '#4f46e5' : '#0d9488'}
                  />
                  <text x="0" y="171" textAnchor="middle" className="fill-white text-[9px] font-mono font-bold">
                    {step === 2 ? 'LSA 5 [E2]' : 'LSA 7 [N2]'}
                  </text>
                </g>
              )}

              {/* Area 0 Router (R0) */}
              <g transform="translate(82, 118)">
                <rect x="-46" y="-28" width="92" height="56" rx="10" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
                <text x="0" y="-4" textAnchor="middle" className="fill-indigo-700 text-xs font-bold">R0 (Core)</text>
                <text x="0" y="13" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">LSA 3, 4, 5</text>
              </g>

              {/* ABR Filter Gate */}
              <g transform="translate(248, 118)">
                <rect
                  x="-54"
                  y="-34"
                  width="108"
                  height="68"
                  rx="12"
                  fill="#ffffff"
                  stroke={blocksLsa45 ? '#10b981' : '#f59e0b'}
                  strokeWidth="2.5"
                />
                <text x="0" y="-12" textAnchor="middle" className="fill-slate-800 text-xs font-bold">
                  ABR
                </text>
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  className={`text-[9px] font-mono font-bold ${
                    blocksLsa45 ? 'fill-rose-600' : 'fill-slate-400'
                  }`}
                >
                  {blocksLsa45 ? `Blocks ${spec.blockedLsas}` : 'No Filter'}
                </text>
                <text x="0" y="20" textAnchor="middle" className="fill-emerald-700 text-[9px] font-mono font-semibold">
                  {isNssaFamily ? 'N2 → E2' : hasDefaultRoute ? '+0.0.0.0/0' : 'Pass-Thru'}
                </text>
              </g>

              {/* Internal Router R1 */}
              <g transform="translate(422, 118)">
                <rect
                  x="-52"
                  y="-32"
                  width="104"
                  height="64"
                  rx="12"
                  fill="#ffffff"
                  stroke={effectiveHelloMatch ? '#10b981' : '#e11d48'}
                  strokeWidth="2.5"
                />
                <text x="0" y="-8" textAnchor="middle" className="fill-slate-800 text-xs font-bold">R1</text>
                <text
                  x="0"
                  y="8"
                  textAnchor="middle"
                  className={`text-[9px] font-mono font-bold ${
                    effectiveHelloMatch ? 'fill-emerald-700' : 'fill-rose-600'
                  }`}
                >
                  {effectiveHelloMatch ? 'FULL ADJACENCY' : 'NO ADJACENCY'}
                </text>
                <text x="0" y="22" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                  {mode === 'standard' ? 'Flag: 0' : effectiveHelloMatch ? 'Stub Flag: 1' : 'Flag: 0 ≠ 1'}
                </text>
              </g>

              {/* Local ASBR (Shown in NSSA & Total NSSA) */}
              {isNssaFamily && (
                <g transform="translate(562, 118)">
                  <rect x="-46" y="-32" width="92" height="64" rx="12" fill="#f0fdfa" stroke="#0d9488" strokeWidth="2.5" />
                  <text x="0" y="-8" textAnchor="middle" className="fill-teal-800 text-xs font-bold">ASBR</text>
                  <text x="0" y="8" textAnchor="middle" className="fill-teal-700 text-[9px] font-mono font-bold">
                    LSA 5 → 7
                  </text>
                  <text x="0" y="22" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                    E2 → N2
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Live R1 Routing Table Routes Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            {
              code: 'O',
              label: 'Intra-Area (LSA 1)',
              present: effectiveHelloMatch,
            },
            {
              code: 'O IA',
              label: 'Inter-Area (LSA 3)',
              present: effectiveHelloMatch && !blocksLsa3,
            },
            {
              code: 'E2',
              label: 'External (LSA 5)',
              present: effectiveHelloMatch && !blocksLsa45,
            },
            {
              code: 'N2',
              label: 'NSSA Ext (LSA 7)',
              present: effectiveHelloMatch && isNssaFamily,
            },
            {
              code: 'O*IA',
              label: '0.0.0.0/0 Default',
              present: effectiveHelloMatch && hasDefaultRoute,
            },
          ].map((route) => (
            <div
              key={route.code}
              className={`rounded-lg border p-2.5 transition-all ${
                route.present
                  ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 opacity-45'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                  [{route.code}]
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                    route.present
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300'
                  }`}
                >
                  {route.present ? 'IN TABLE' : 'BLOCKED'}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">{route.label}</div>
            </div>
          ))}
        </div>

        {/* 4 Stub Types Comparison Matrix */}
        <div className="w-full overflow-x-auto">
          <table className="min-w-[560px] w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3 font-semibold">Area Type</th>
                <th className="py-2 px-3 font-semibold">Blocked LSAs</th>
                <th className="py-2 px-3 font-semibold">Allowed Extras</th>
                <th className="py-2 pl-3 font-semibold">Default Route</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(['stub', 'total-stub', 'nssa', 'total-nssa'] as AreaMode[]).map((id) => {
                const row = MODE_SPECS[id];
                const isSelected = mode === id;
                return (
                  <tr
                    key={id}
                    onClick={() => {
                      setMode(id);
                      setHelloFlagMatch(true);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/30 font-semibold'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-2 pr-3 text-slate-800 dark:text-slate-200">{row.label}</td>
                    <td className="py-2 px-3 font-mono text-rose-600 dark:text-rose-400">{row.blockedLsas}</td>
                    <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-400">{row.allowedExtras}</td>
                    <td className="py-2 pl-3 font-mono text-emerald-700 dark:text-emerald-400">{row.defaultRoute}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CLI & Verification Footer */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            IOS Configuration ({spec.label})
          </span>
          <code className="text-[11px] font-mono text-slate-500">
            show ip route | show ip ospf database
          </code>
        </div>
        <div className="w-full overflow-x-auto">
          <pre className="min-w-[460px] rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100 leading-relaxed">
            {cliSnippet}
          </pre>
        </div>
      </div>
    </div>
  );
}
