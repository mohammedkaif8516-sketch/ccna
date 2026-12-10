'use client';

import React, { useState } from 'react';

type CheckId =
  | 'match'
  | 'area'
  | 'timers'
  | 'mask'
  | 'auth'
  | 'mtu'
  | 'process';

interface CheckScenario {
  id: CheckId;
  label: string;
  r1Val: string;
  r2Val: string;
  paramName: string;
  resultState: 'FULL' | 'EXSTART' | 'DOWN';
  mustMatch: boolean;
  caption: string;
  fixCli: string;
}

const SCENARIOS: CheckScenario[] = [
  {
    id: 'match',
    label: 'All Match ✓',
    r1Val: 'Area 0 · 10s/40s · /30 · MTU 1500',
    r2Val: 'Area 0 · 10s/40s · /30 · MTU 1500',
    paramName: 'All Parameters',
    resultState: 'FULL',
    mustMatch: true,
    caption:
      'All OSPF adjacency requirements match between R1 and R2—neighbors progress cleanly through Exchange/Loading to FULL state.',
    fixCli: 'R1# show ip ospf neighbor  →  2.2.2.2  FULL/DR  10.0.12.2  G0/0',
  },
  {
    id: 'area',
    label: 'Area ID Mismatch',
    r1Val: 'Area 0',
    r2Val: 'Area 1',
    paramName: 'Area ID',
    resultState: 'DOWN',
    mustMatch: true,
    caption:
      'Area ID Mismatch: R1 is in Area 0 and R2 is in Area 1—Hello packets are dropped immediately and adjacency never forms.',
    fixCli: 'R2(config-if)# ip ospf 1 area 0',
  },
  {
    id: 'timers',
    label: 'Hello/Dead Timers',
    r1Val: 'Hello 10s / Dead 40s',
    r2Val: 'Hello 5s / Dead 20s',
    paramName: 'Hello / Dead Timers',
    resultState: 'DOWN',
    mustMatch: true,
    caption:
      'Timer Mismatch: OSPF requires identical Hello and Dead intervals on both ends (unlike EIGRP)—R1 rejects R2’s Hellos.',
    fixCli: 'R2(config-if)# ip ospf hello-interval 10  &&  ip ospf dead-interval 40',
  },
  {
    id: 'mask',
    label: 'Subnet Mask',
    r1Val: '10.0.12.1 /30',
    r2Val: '10.0.12.2 /24',
    paramName: 'Subnet Mask',
    resultState: 'DOWN',
    mustMatch: true,
    caption:
      'Subnet Mask Mismatch: on multi-access/broadcast links, mismatched masks (/30 vs. /24) cause OSPF to ignore Hello packets.',
    fixCli: 'R2(config-if)# ip address 10.0.12.2 255.255.255.252',
  },
  {
    id: 'auth',
    label: 'Authentication',
    r1Val: 'MD5 Key: CISCO123',
    r2Val: 'None / Wrong Key',
    paramName: 'Authentication',
    resultState: 'DOWN',
    mustMatch: true,
    caption:
      'Authentication Mismatch: both routers must use the same auth type (Null/Plain/MD5) and matching key—mismatched Hellos are dropped.',
    fixCli: 'R2(config-if)# ip ospf message-digest-key 1 md5 CISCO123',
  },
  {
    id: 'mtu',
    label: 'MTU Mismatch',
    r1Val: 'MTU 1500 bytes',
    r2Val: 'MTU 1400 bytes',
    paramName: 'Interface MTU',
    resultState: 'EXSTART',
    mustMatch: true,
    caption:
      'MTU Mismatch (Classic Trap!): Hellos succeed, so neighbors pass 2-Way, but DBD exchange fails—adjacency gets STUCK in EXSTART/EXCHANGE!',
    fixCli: 'R2(config-if)# ip mtu 1500   ! (or: ip ospf mtu-ignore)',
  },
  {
    id: 'process',
    label: 'Process ID Differs',
    r1Val: 'router ospf 1',
    r2Val: 'router ospf 99',
    paramName: 'OSPF Process ID',
    resultState: 'FULL',
    mustMatch: false,
    caption:
      'Process ID Differs (1 vs. 99): OSPF Process ID is locally significant only—R1 and R2 STILL reach FULL adjacency cleanly!',
    fixCli: '! No fix needed — Process ID does NOT have to match between neighbors',
  },
];

export default function OspfAdjacencyTroubleshootingVisual() {
  const [scenarioId, setScenarioId] = useState<CheckId>('mtu');

  const active = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const isFull = active.resultState === 'FULL';
  const isExstart = active.resultState === 'EXSTART';
  const isDown = active.resultState === 'DOWN';

  const statusColor = isFull ? '#10b981' : isExstart ? '#d97706' : '#e11d48';

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSPF · Troubleshooting
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Adjacency Requirements, Timers &amp; Mismatch States
            </h3>
          </div>

          <span
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
              isFull
                ? 'bg-emerald-100 text-emerald-800'
                : isExstart
                ? 'bg-amber-100 text-amber-900'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            State: {isFull ? 'FULL ✓' : isExstart ? 'STUCK IN EXSTART !' : 'DOWN / NO ADJACENCY ✕'}
          </span>
        </div>

        {/* Scenario Selector Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
          <span className="mr-1 text-[11px] font-semibold text-slate-500">Test Fault:</span>
          {SCENARIOS.map((sc) => {
            const isSel = scenarioId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenarioId(sc.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  isSel
                    ? sc.resultState === 'FULL'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : sc.resultState === 'EXSTART'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'bg-rose-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isFull
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : isExstart
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isFull ? 'bg-emerald-500' : isExstart ? 'animate-pulse bg-amber-500' : 'animate-pulse bg-rose-500'
            }`}
          />
          <span>{active.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: R1 <-> R2 Parameter Comparison */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
              {/* Link R1 <-> R2 */}
              <line
                x1="196"
                y1="96"
                x2="464"
                y2="96"
                stroke={statusColor}
                strokeWidth="4"
                strokeDasharray={isFull ? undefined : '6 5'}
                className="transition-all duration-500"
              />

              {/* Center Status Pill */}
              <g transform="translate(232, 68)">
                <rect width="196" height="56" rx="14" fill={statusColor} className="transition-colors duration-500" />
                <text x="98" y="23" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  {isFull
                    ? 'ADJACENCY: FULL ✓'
                    : isExstart
                    ? 'STUCK: EXSTART / EXCH !'
                    : 'HELLO REJECTED (DOWN) ✕'}
                </text>
                <text x="98" y="40" textAnchor="middle" className="fill-white/90 font-mono text-[8.5px]">
                  Check: {active.paramName}
                </text>
              </g>

              {/* R1 Card (Left) */}
              <g transform="translate(22, 34)">
                <rect width="174" height="124" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
                <text x="87" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R1 (G0/0 · 10.0.12.1)
                </text>
                <text x="87" y="46" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {active.paramName}:
                </text>
                <rect x="12" y="56" width="150" height="32" rx="6" fill="#4f46e5" />
                <text x="87" y="75.5" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {active.r1Val}
                </text>
                <text x="87" y="108" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px] font-semibold">
                  Baseline Reference
                </text>
              </g>

              {/* R2 Card (Right) */}
              <g transform="translate(464, 34)">
                <rect
                  width="174"
                  height="124"
                  rx="12"
                  fill={isFull ? '#ecfdf5' : isExstart ? '#fffbeb' : '#fff1f2'}
                  stroke={statusColor}
                  strokeWidth="2.4"
                  className="transition-all duration-500"
                />
                <text x="87" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R2 (G0/0 · 10.0.12.2)
                </text>
                <text x="87" y="46" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {active.paramName}:
                </text>
                <rect x="12" y="56" width="150" height="32" rx="6" fill={statusColor} />
                <text x="87" y="75.5" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {active.r2Val}
                </text>
                <text
                  x="87"
                  y="108"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    isFull ? 'fill-emerald-700' : isExstart ? 'fill-amber-800' : 'fill-rose-700'
                  }`}
                >
                  {isFull
                    ? active.mustMatch
                      ? 'Matched ✓'
                      : 'Local Only (OK) ✓'
                    : 'Mismatch Detected ✕'}
                </text>
              </g>

              {/* Default Timers Reference Bar */}
              <g transform="translate(22, 176)">
                <rect width="616" height="30" rx="7" fill="#0f172a" />
                <text x="308" y="19" textAnchor="middle" className="fill-slate-200 font-mono text-[9.5px] font-semibold">
                  Default OSPF Timers — Broadcast / P2P: Hello 10s · Dead 40s (1:4)  |  NBMA: Hello 30s · Dead 120s
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Verification & Fix CLI Block */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
          <span>Verification &amp; Resolution CLI</span>
          <span>Inspect: show ip ospf interface g0/0 · debug ip ospf adj</span>
        </div>
        <div className="space-y-1 text-[11px]">
          <div className={isFull ? 'font-bold text-emerald-400' : 'font-bold text-amber-300'}>
            {active.fixCli}
          </div>
        </div>
      </div>

      {/* Quick Must-Match Checklist Strip */}
      <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: 'Must Match', val: 'Area ID & Subnet Mask' },
          { label: 'Must Match', val: 'Hello & Dead Timers' },
          { label: 'Must Match', val: 'Auth & Stub/NSSA Flag' },
          { label: 'Local / Unique', val: 'Process ID · Unique RID' },
        ].map((item, idx) => (
          <div
            key={item.val}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm"
          >
            <div
              className={`text-[9.5px] font-semibold uppercase tracking-wide ${
                idx === 3 ? 'text-indigo-700' : 'text-emerald-700'
              }`}
            >
              {item.label}
            </div>
            <div className="mt-0.5 font-mono text-[11px] font-bold text-slate-900">{item.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
