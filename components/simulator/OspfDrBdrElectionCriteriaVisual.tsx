'use client';

import React, { useState } from 'react';

interface RouterNode {
  id: 'R1' | 'R2' | 'R3' | 'R4';
  rid: string;
  ridNum: number;
  x: number;
  y: number;
}

const ROUTERS: RouterNode[] = [
  { id: 'R1', rid: '1.1.1.1', ridNum: 1, x: 110, y: 52 },
  { id: 'R2', rid: '2.2.2.2', ridNum: 2, x: 530, y: 52 },
  { id: 'R3', rid: '3.3.3.3', ridNum: 3, x: 110, y: 198 },
  { id: 'R4', rid: '4.4.4.4', ridNum: 4, x: 530, y: 198 },
];

type Role = 'DR' | 'BDR' | 'DROther';

export default function OspfDrBdrElectionCriteriaVisual() {
  const [priorities, setPriorities] = useState<Record<RouterNode['id'], number>>({
    R1: 1,
    R2: 1,
    R3: 1,
    R4: 1,
  });
  const [netType, setNetType] = useState<'bma' | 'p2p'>('bma');

  const applyPreset = (preset: 'tie' | 'r1dr' | 'r4zero') => {
    setNetType('bma');
    if (preset === 'tie') {
      setPriorities({ R1: 1, R2: 1, R3: 1, R4: 1 });
    } else if (preset === 'r1dr') {
      setPriorities({ R1: 10, R2: 1, R3: 1, R4: 1 });
    } else {
      setPriorities({ R1: 1, R2: 1, R3: 1, R4: 0 });
    }
  };

  const cyclePriority = (id: RouterNode['id']) => {
    const steps = [0, 1, 10, 50];
    setPriorities((prev) => {
      const nextIdx = (steps.indexOf(prev[id]) + 1) % steps.length;
      return { ...prev, [id]: steps[nextIdx] };
    });
  };

  // Compute DR / BDR roles
  const eligible = ROUTERS.filter((r) => priorities[r.id] > 0).sort((a, b) => {
    if (priorities[b.id] !== priorities[a.id]) {
      return priorities[b.id] - priorities[a.id];
    }
    return b.ridNum - a.ridNum;
  });

  const drId = netType === 'bma' ? eligible[0]?.id ?? null : null;
  const bdrId = netType === 'bma' ? eligible[1]?.id ?? null : null;

  const getRole = (id: RouterNode['id']): Role => {
    if (id === drId) return 'DR';
    if (id === bdrId) return 'BDR';
    return 'DROther';
  };

  const allEqualDefault =
    priorities.R1 === 1 &&
    priorities.R2 === 1 &&
    priorities.R3 === 1 &&
    priorities.R4 === 1;

  const caption =
    netType === 'p2p'
      ? 'Point-to-Point link: No DR/BDR election occurs — neighbor state shows "– | Full".'
      : allEqualDefault
      ? 'All priorities tied at 1 → Highest Router-ID breaks the tie (R4 = DR, R3 = BDR).'
      : drId
      ? `Rule 1 (Highest Priority) → ${drId} elected DR${bdrId ? `, ${bdrId} elected BDR` : ''}. Priority 0 opts out.`
      : 'All routers set to Priority 0 — no DR or BDR can be elected.';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            DR / BDR Election Rules
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
            1. Priority (0–255) → 2. Router-ID
          </span>
        </div>

        {/* Network Mode Toggle */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setNetType('bma')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              netType === 'bma'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Broadcast LAN (Elect)
          </button>
          <button
            type="button"
            onClick={() => setNetType('p2p')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              netType === 'p2p'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Point-to-Point (– | Full)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            netType === 'p2p'
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
              : 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900 text-sky-900 dark:text-sky-200'
          }`}
        >
          <span>{caption}</span>
          <span className="font-mono text-[11px] font-bold">
            {netType === 'p2p' ? 'No Election' : `DR: ${drId ?? 'None'} | BDR: ${bdrId ?? 'None'}`}
          </span>
        </div>

        {/* Preset Chips */}
        {netType === 'bma' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Presets:</span>
            <button
              type="button"
              onClick={() => applyPreset('tie')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Default Tie (All = 1)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('r1dr')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Set R1 Priority 10
            </button>
            <button
              type="button"
              onClick={() => applyPreset('r4zero')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              R4 Priority 0 (Opt-Out)
            </button>
            <span className="text-[11px] font-mono text-slate-400 ml-auto">
              Click any router to cycle priority (0 / 1 / 10 / 50)
            </span>
          </div>
        )}

        {/* SVG Topology */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px]">
            <svg viewBox="0 0 640 250" className="w-full h-auto select-none">
              {netType === 'bma' ? (
                <g>
                  {/* Central Ethernet Switch / Segment */}
                  <rect
                    x="220"
                    y="102"
                    width="200"
                    height="46"
                    rx="12"
                    fill="#f8fafc"
                    stroke="#94a3b8"
                    strokeWidth="2"
                  />
                  <text x="320" y="122" textAnchor="middle" className="fill-slate-700 text-xs font-bold">
                    Ethernet LAN Segment
                  </text>
                  <text x="320" y="138" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
                    Click routers to edit priority
                  </text>

                  {/* Links & Router Nodes */}
                  {ROUTERS.map((r) => {
                    const role = getRole(r.id);
                    const prio = priorities[r.id];
                    const isDr = role === 'DR';
                    const isBdr = role === 'BDR';
                    const isOptOut = prio === 0;

                    return (
                      <g key={r.id}>
                        <line
                          x1={r.x}
                          y1={r.y}
                          x2={320}
                          y2={125}
                          stroke={isDr ? '#10b981' : isBdr ? '#6366f1' : '#cbd5e1'}
                          strokeWidth={isDr || isBdr ? '3' : '2'}
                          strokeDasharray={isOptOut ? '6 4' : '0'}
                          className="transition-all duration-500"
                        />

                        <g
                          transform={`translate(${r.x}, ${r.y})`}
                          onClick={() => cyclePriority(r.id)}
                          className="cursor-pointer"
                        >
                          <rect
                            x="-78"
                            y="-34"
                            width="156"
                            height="68"
                            rx="12"
                            fill={
                              isDr
                                ? '#ecfdf5'
                                : isBdr
                                ? '#eef2ff'
                                : isOptOut
                                ? '#fff1f2'
                                : '#f8fafc'
                            }
                            stroke={
                              isDr
                                ? '#10b981'
                                : isBdr
                                ? '#4f46e5'
                                : isOptOut
                                ? '#f43f5e'
                                : '#94a3b8'
                            }
                            strokeWidth={isDr || isBdr ? '2.5' : '1.5'}
                          />
                          <text x="-58" y="-10" className="fill-slate-800 text-xs font-bold">
                            {r.id}
                          </text>
                          <text x="64" y="-10" textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                            RID {r.rid}
                          </text>
                          <text x="-58" y="10" className="fill-slate-600 text-[10px] font-mono">
                            Priority: <tspan className="font-bold fill-slate-900">{prio}</tspan>
                          </text>
                          <rect
                            x="14"
                            y="0"
                            width="54"
                            height="18"
                            rx="5"
                            fill={
                              isDr
                                ? '#10b981'
                                : isBdr
                                ? '#4f46e5'
                                : isOptOut
                                ? '#e11d48'
                                : '#64748b'
                            }
                          />
                          <text
                            x="41"
                            y="12"
                            textAnchor="middle"
                            className="fill-white text-[9px] font-mono font-bold"
                          >
                            {isOptOut ? 'OPT-OUT' : role}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              ) : (
                /* POINT-TO-POINT VIEW */
                <g>
                  <line x1="170" y1="125" x2="470" y2="125" stroke="#10b981" strokeWidth="3.5" />
                  <rect x="245" y="105" width="150" height="40" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                  <text x="320" y="122" textAnchor="middle" className="fill-emerald-800 text-xs font-bold">
                    – | FULL
                  </text>
                  <text x="320" y="137" textAnchor="middle" className="fill-emerald-700 text-[9px] font-mono">
                    Point-to-Point (No DR/BDR)
                  </text>

                  <g transform="translate(115, 125)">
                    <rect x="-56" y="-36" width="112" height="72" rx="12" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="0" y="-6" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R1</text>
                    <text x="0" y="14" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">RID 1.1.1.1</text>
                  </g>

                  <g transform="translate(525, 125)">
                    <rect x="-56" y="-36" width="112" height="72" rx="12" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="0" y="-6" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R2</text>
                    <text x="0" y="14" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">RID 2.2.2.2</text>
                  </g>
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Neighbor State Indicators Reference */}
        <div className="w-full overflow-x-auto">
          <table className="min-w-[540px] w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3 font-semibold">show ip ospf neighbor State</th>
                <th className="py-2 pl-3 font-semibold">Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr>
                <td className="py-1.5 pr-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">FULL / DR</td>
                <td className="py-1.5 pl-3 text-slate-600 dark:text-slate-400">Neighbor is DR with full adjacency</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-3 font-mono font-bold text-indigo-700 dark:text-indigo-400">FULL / BDR</td>
                <td className="py-1.5 pl-3 text-slate-600 dark:text-slate-400">Neighbor is BDR with full adjacency</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-3 font-mono font-bold text-amber-700 dark:text-amber-400">2WAY / DROTHER</td>
                <td className="py-1.5 pl-3 text-slate-600 dark:text-slate-400">Normal two-way state between two DROthers</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-3 font-mono font-bold text-slate-700 dark:text-slate-300">FULL / -</td>
                <td className="py-1.5 pl-3 text-slate-600 dark:text-slate-400">Point-to-point network (no DR/BDR election)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* CLI Footer */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Change Interface Priority
          </span>
          <code className="text-[11px] font-mono text-slate-500">show ip ospf neighbor</code>
        </div>
        <div className="w-full overflow-x-auto">
          <pre className="min-w-[400px] rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100 leading-relaxed">
{`interface f0/0
  ip ospf priority ${priorities.R1}
  no shutdown`}
          </pre>
        </div>
      </div>
    </div>
  );
}
