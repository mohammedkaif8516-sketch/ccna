'use client';

import React, { useState } from 'react';

interface Candidate {
  id: string;
  label: string;
  ip: string;
  tier: 'manual' | 'loopback' | 'physical';
  enabled: boolean;
}

export default function OspfRouterIdSelectionVisual() {
  const [hasLoopback, setHasLoopback] = useState<boolean>(true);
  const [manualConfigured, setManualConfigured] = useState<boolean>(true);
  const [processCleared, setProcessCleared] = useState<boolean>(false);

  // Automatic election winner (without manual override)
  const autoWinner = hasLoopback ? '20.20.20.20' : '192.168.2.1';
  const autoSource = hasLoopback ? 'Loopback1 (Highest Loopback)' : 'f0/1 (Highest Physical IP)';

  // Active Router-ID: manual only applies after clear ip ospf process
  const activeRid = manualConfigured && processCleared ? '1.1.1.1' : autoWinner;
  const isPending = manualConfigured && !processCleared;

  const candidates: Candidate[] = [
    {
      id: 'manual',
      label: '1. Manual router-id',
      ip: '1.1.1.1',
      tier: 'manual',
      enabled: manualConfigured,
    },
    {
      id: 'lo1',
      label: '2. Loopback1 (Highest)',
      ip: '20.20.20.20',
      tier: 'loopback',
      enabled: hasLoopback,
    },
    {
      id: 'lo0',
      label: '2. Loopback0',
      ip: '10.10.10.10',
      tier: 'loopback',
      enabled: hasLoopback,
    },
    {
      id: 'f01',
      label: '3. f0/1 (Highest Physical)',
      ip: '192.168.2.1',
      tier: 'physical',
      enabled: true,
    },
    {
      id: 'f00',
      label: '3. f0/0',
      ip: '192.168.1.1',
      tier: 'physical',
      enabled: true,
    },
  ];

  const caption = isPending
    ? `Manual router-id 1.1.1.1 configured, but OSPF keeps ${autoWinner} until you run clear ip ospf process.`
    : manualConfigured && processCleared
    ? 'Process restarted — manual router-id 1.1.1.1 is now active.'
    : `No manual router-id — OSPF automatically elected ${autoWinner} from ${autoSource}.`;

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            OSPF Router-ID Election
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-mono font-semibold border ${
              isPending
                ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isPending ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
            Active RID: {activeRid}
          </span>
        </div>

        {/* Before vs After Reset Toggle */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => {
              setManualConfigured(true);
              setProcessCleared(false);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              isPending
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Before Reset (Stuck)
          </button>
          <button
            type="button"
            onClick={() => {
              setManualConfigured(true);
              setProcessCleared(true);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              manualConfigured && processCleared
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            After Reset (Applied)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            isPending
              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
              : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
          }`}
        >
          <span>{caption}</span>
          <span className="font-mono text-[11px] font-bold">
            {isPending ? 'Restart Required' : 'Elected'}
          </span>
        </div>

        {/* Interactive Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setManualConfigured((prev) => !prev);
              setProcessCleared(false);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
              manualConfigured
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            Manual router-id 1.1.1.1: {manualConfigured ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => setHasLoopback((prev) => !prev)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
              hasLoopback
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            Loopbacks Present: {hasLoopback ? 'YES' : 'NO'}
          </button>

          {isPending && (
            <button
              type="button"
              onClick={() => setProcessCleared(true)}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-mono font-semibold shadow-sm transition-colors"
            >
              Run: clear ip ospf process → yes
            </button>
          )}
        </div>

        {/* Priority Cascade SVG */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px]">
            <svg viewBox="0 0 640 225" className="w-full h-auto select-none">
              {/* Candidate List on Left */}
              {candidates.map((cand, idx) => {
                const y = 32 + idx * 40;
                const isActiveWinner = cand.ip === activeRid && cand.enabled;
                const isWaitingManual = cand.id === 'manual' && isPending;

                return (
                  <g key={cand.id} transform={`translate(24, ${y})`}>
                    <rect
                      x="0"
                      y="-16"
                      width="330"
                      height="32"
                      rx="8"
                      fill={
                        isActiveWinner
                          ? '#ecfdf5'
                          : isWaitingManual
                          ? '#fffbeb'
                          : cand.enabled
                          ? '#f8fafc'
                          : '#f1f5f9'
                      }
                      stroke={
                        isActiveWinner
                          ? '#10b981'
                          : isWaitingManual
                          ? '#f59e0b'
                          : cand.enabled
                          ? '#cbd5e1'
                          : '#e2e8f0'
                      }
                      strokeWidth={isActiveWinner || isWaitingManual ? '2' : '1.5'}
                      opacity={cand.enabled ? 1 : 0.45}
                    />
                    <text
                      x="12"
                      y="4"
                      className="fill-slate-700 text-[11px] font-semibold"
                    >
                      {cand.label}
                    </text>
                    <text
                      x="225"
                      y="4"
                      className="fill-slate-800 text-[11px] font-mono font-bold"
                    >
                      {cand.enabled ? cand.ip : '—'}
                    </text>
                    {isActiveWinner && (
                      <line
                        x1="330"
                        y1="0"
                        x2="435"
                        y2={112 - y}
                        stroke="#10b981"
                        strokeWidth="3"
                      />
                    )}
                    {isWaitingManual && (
                      <line
                        x1="330"
                        y1="0"
                        x2="435"
                        y2={112 - y}
                        stroke="#f59e0b"
                        strokeWidth="2.5"
                        strokeDasharray="6 5"
                      />
                    )}
                  </g>
                );
              })}

              {/* R1 Active Router-ID Box */}
              <g transform="translate(525, 112)">
                <rect
                  x="-90"
                  y="-54"
                  width="180"
                  height="108"
                  rx="14"
                  fill={isPending ? '#fffbeb' : '#ecfdf5'}
                  stroke={isPending ? '#f59e0b' : '#10b981'}
                  strokeWidth="2.5"
                  className="transition-colors duration-700"
                />
                <text x="0" y="-22" textAnchor="middle" className="fill-slate-600 text-[11px] font-bold">
                  R1 ACTIVE ROUTER-ID
                </text>
                <text
                  x="0"
                  y="6"
                  textAnchor="middle"
                  className={`text-lg font-mono font-bold ${
                    isPending ? 'fill-amber-700' : 'fill-emerald-700'
                  }`}
                >
                  {activeRid}
                </text>
                <text x="0" y="30" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                  {isPending ? 'Pending: 1.1.1.1' : 'Elected Once'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* CLI Footer */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Configure & Reset OSPF Process
          </span>
          <code className="text-[11px] font-mono text-slate-500">
            show ip protocols | show run | section ospf
          </code>
        </div>
        <div className="w-full overflow-x-auto">
          <pre className="min-w-[420px] rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100 leading-relaxed">
{`router ospf 100
  router-id 1.1.1.1
  exit
R1# clear ip ospf process
Reset ALL OSPF processes? [no]: yes`}
          </pre>
        </div>
      </div>
    </div>
  );
}