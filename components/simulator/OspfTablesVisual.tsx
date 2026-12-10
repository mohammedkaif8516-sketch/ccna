'use client';

import React, { useState } from 'react';

type TableTab = 'neighbor' | 'lsdb' | 'routing';

export default function OspfTablesVisual() {
  const [activeTab, setActiveTab] = useState<TableTab>('lsdb');
  const [r2Failed, setR2Failed] = useState<boolean>(false);

  const isNeighbor = activeTab === 'neighbor';
  const isLsdb = activeTab === 'lsdb';
  const isRouting = activeTab === 'routing';

  const getCaption = (): string => {
    if (isNeighbor) {
      return r2Failed
        ? 'Neighbour Table: R2 (10.0.12.2) dropped after missing Dead timers—only R3 (10.0.13.2) stays in FULL state.'
        : 'Neighbour Table: tracks OSPF peers that passed Hello/Dead checks and reached FULL adjacency.';
    }
    if (isLsdb) {
      return r2Failed
        ? 'Topology Table (LSDB): updated LSA removes the R2 link; R1 runs SPF to compute cost 60 via R3.'
        : 'Topology Table (LSDB): stores Link-State Advertisements (LSAs) for the whole area so R1 has a complete topology map.';
    }
    return r2Failed
      ? 'Routing Table: SPF installs the single lowest-cost route to 10.4.0.0/24 via R3 (Cost 60).'
      : 'Routing Table: SPF installs only the single lowest-cost path to 10.4.0.0/24 via R2 (Cost 20 vs. 60).';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSPF · 3 Tables
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              OSPF Neighbour, Topology (LSDB) &amp; Routing Tables
            </h3>
          </div>

          {/* 3-Table Selector */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('neighbor')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isNeighbor
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1. Neighbour
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lsdb')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isLsdb
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2. Topology (LSDB)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('routing')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isRouting
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3. Routing
            </button>
          </div>
        </div>

        {/* Interactive Link Failure Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            Area 0 · Target: 10.4.0.0/24 · AD = 110
          </span>
          <button
            type="button"
            onClick={() => setR2Failed((f) => !f)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors ${
              r2Failed
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {r2Failed ? 'Restore R1–R2 Link' : '⚡ Fail R1–R2 Link (Cost 10)'}
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            r2Failed
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : isNeighbor
              ? 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
              : isLsdb
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              r2Failed
                ? 'animate-pulse bg-amber-500'
                : isNeighbor
                ? 'bg-indigo-500'
                : isLsdb
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Area Topology + 3-Table Flow */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* Top Topology: R1 -> R2 (Cost 20) & R3 (Cost 60) -> 10.4.0.0/24 */}
              <line
                x1="144"
                y1="54"
                x2="274"
                y2="34"
                stroke={r2Failed ? '#e11d48' : '#10b981'}
                strokeWidth={r2Failed ? '2.5' : '3.5'}
                strokeDasharray={r2Failed ? '5 4' : undefined}
              />
              <line
                x1="386"
                y1="34"
                x2="516"
                y2="54"
                stroke={r2Failed ? '#cbd5e1' : '#10b981'}
                strokeWidth={r2Failed ? '2' : '3.5'}
              />

              <line
                x1="144"
                y1="68"
                x2="274"
                y2="92"
                stroke={r2Failed ? '#10b981' : '#94a3b8'}
                strokeWidth={r2Failed ? '3.5' : '2.5'}
                strokeDasharray={r2Failed ? undefined : '5 4'}
              />
              <line
                x1="386"
                y1="92"
                x2="516"
                y2="68"
                stroke={r2Failed ? '#10b981' : '#94a3b8'}
                strokeWidth={r2Failed ? '3.5' : '2.5'}
                strokeDasharray={r2Failed ? undefined : '5 4'}
              />

              {/* R1 */}
              <g transform="translate(36, 36)">
                <rect width="108" height="52" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                <text x="54" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R1 (Area 0)
                </text>
                <text x="54" y="39" textAnchor="middle" className="fill-indigo-700 text-[9px] font-semibold">
                  Runs SPF on LSDB
                </text>
              </g>

              {/* R2 */}
              <g transform="translate(274, 12)">
                <rect
                  width="112"
                  height="42"
                  rx="8"
                  fill={r2Failed ? '#fff1f2' : '#ecfdf5'}
                  stroke={r2Failed ? '#e11d48' : '#10b981'}
                  strokeWidth="2"
                />
                <text x="56" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[10px] font-bold">
                  R2 (10.0.12.2)
                </text>
                <text
                  x="56"
                  y="33"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    r2Failed ? 'fill-rose-700' : 'fill-emerald-700'
                  }`}
                >
                  {r2Failed ? 'LINK DOWN ✕' : 'Total Cost: 20 ✓'}
                </text>
              </g>

              {/* R3 */}
              <g transform="translate(274, 70)">
                <rect
                  width="112"
                  height="42"
                  rx="8"
                  fill={r2Failed ? '#ecfdf5' : '#f8fafc'}
                  stroke={r2Failed ? '#10b981' : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="56" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[10px] font-bold">
                  R3 (10.0.13.2)
                </text>
                <text
                  x="56"
                  y="33"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    r2Failed ? 'fill-emerald-700' : 'fill-slate-500'
                  }`}
                >
                  {r2Failed ? 'Total Cost: 60 ✓' : 'Total Cost: 60'}
                </text>
              </g>

              {/* Destination */}
              <g transform="translate(516, 36)">
                <rect width="124" height="52" rx="10" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
                <text x="62" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                  10.4.0.0/24
                </text>
                <text x="62" y="39" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Remote Prefix
                </text>
              </g>

              {/* BOTTOM 3-TABLE CARDS */}
              <line x1="214" y1="186" x2="238" y2="186" stroke="#94a3b8" strokeWidth="2.5" />
              <polygon points="242,186 234,181 234,191" fill="#94a3b8" />

              <line x1="422" y1="186" x2="446" y2="186" stroke="#94a3b8" strokeWidth="2.5" />
              <polygon points="450,186 442,181 442,191" fill="#94a3b8" />

              {/* 1. Neighbour Table */}
              <g
                transform="translate(20, 136)"
                onClick={() => setActiveTab('neighbor')}
                className="cursor-pointer"
              >
                <rect
                  width="194"
                  height="98"
                  rx="11"
                  fill={isNeighbor ? '#eef2ff' : '#f8fafc'}
                  stroke={isNeighbor ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={isNeighbor ? '2.5' : '1.5'}
                />
                <text x="97" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  1. Neighbour Table
                </text>
                <text x="97" y="44" textAnchor="middle" className="fill-slate-600 text-[9.5px]">
                  Adjacencies (FULL state)
                </text>
                <rect x="22" y="58" width="150" height="24" rx="6" fill={isNeighbor ? '#4f46e5' : '#e2e8f0'} />
                <text
                  x="97"
                  y="73"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${
                    isNeighbor ? 'fill-white' : 'fill-slate-700'
                  }`}
                >
                  {r2Failed ? '1 Peer UP (R3)' : '2 Peers UP (R2, R3)'}
                </text>
              </g>

              {/* 2. Topology Table (LSDB) */}
              <g
                transform="translate(242, 136)"
                onClick={() => setActiveTab('lsdb')}
                className="cursor-pointer"
              >
                <rect
                  width="180"
                  height="98"
                  rx="11"
                  fill={isLsdb ? '#fffbeb' : '#f8fafc'}
                  stroke={isLsdb ? '#d97706' : '#cbd5e1'}
                  strokeWidth={isLsdb ? '2.5' : '1.5'}
                />
                <text x="90" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  2. Topology (LSDB)
                </text>
                <text x="90" y="44" textAnchor="middle" className="fill-slate-600 text-[9.5px]">
                  Link-State Database (LSAs)
                </text>
                <rect x="16" y="58" width="148" height="24" rx="6" fill={isLsdb ? '#d97706' : '#e2e8f0'} />
                <text
                  x="90"
                  y="73"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${
                    isLsdb ? 'fill-white' : 'fill-slate-700'
                  }`}
                >
                  {r2Failed ? 'SPF Re-ran → R3' : 'Full Area Map (LSAs)'}
                </text>
              </g>

              {/* 3. Routing Table */}
              <g
                transform="translate(450, 136)"
                onClick={() => setActiveTab('routing')}
                className="cursor-pointer"
              >
                <rect
                  width="190"
                  height="98"
                  rx="11"
                  fill={isRouting ? '#ecfdf5' : '#f8fafc'}
                  stroke={isRouting ? '#10b981' : '#cbd5e1'}
                  strokeWidth={isRouting ? '2.5' : '1.5'}
                />
                <text x="95" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  3. Routing Table
                </text>
                <text x="95" y="44" textAnchor="middle" className="fill-slate-600 text-[9.5px]">
                  SPF best cost only
                </text>
                <rect x="20" y="58" width="150" height="24" rx="6" fill={isRouting ? '#10b981' : '#e2e8f0'} />
                <text
                  x="95"
                  y="73"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${
                    isRouting ? 'fill-white' : 'fill-slate-700'
                  }`}
                >
                  {r2Failed ? 'via R3 · Cost 60' : 'via R2 · Cost 20'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Live Selected Table & Verification CLI */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-900 px-3.5 py-2 font-mono text-xs text-slate-100">
          <span>
            <span className="text-slate-400">R1# </span>
            <span className="font-bold text-emerald-300">
              {isNeighbor
                ? 'show ip ospf neighbor'
                : isLsdb
                ? 'show ip ospf database'
                : 'show ip route ospf'}
            </span>
          </span>
          <span className="text-[10px] text-slate-400">
            {isNeighbor
              ? 'Peer adjacency & state'
              : isLsdb
              ? 'Area LSDB link states'
              : 'OSPF [110 / Cost] entries'}
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          {isNeighbor && (
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                  <th className="py-1.5 pr-2 font-semibold">Neighbor ID</th>
                  <th className="py-1.5 px-2 font-semibold">State</th>
                  <th className="py-1.5 px-2 font-semibold">Address</th>
                  <th className="py-1.5 pl-2 font-semibold">Interface</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {!r2Failed && (
                  <tr className="bg-indigo-50/50 text-slate-800">
                    <td className="py-2 pr-2 font-bold">2.2.2.2 (R2)</td>
                    <td className="py-2 px-2 font-bold text-emerald-700">FULL/DR</td>
                    <td className="py-2 px-2">10.0.12.2</td>
                    <td className="py-2 pl-2">Fa0/0</td>
                  </tr>
                )}
                <tr className="text-slate-800">
                  <td className="py-2 pr-2 font-bold">3.3.3.3 (R3)</td>
                  <td className="py-2 px-2 font-bold text-emerald-700">FULL/BDR</td>
                  <td className="py-2 px-2">10.0.13.2</td>
                  <td className="py-2 pl-2">Fa0/1</td>
                </tr>
              </tbody>
            </table>
          )}

          {isLsdb && (
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                  <th className="py-1.5 pr-2 font-semibold">LSA Type</th>
                  <th className="py-1.5 px-2 font-semibold">Link State ID</th>
                  <th className="py-1.5 px-2 font-semibold">Adv Router</th>
                  <th className="py-1.5 pl-2 font-semibold">Topology Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {!r2Failed && (
                  <tr className="bg-emerald-50/70 font-bold text-emerald-950">
                    <td className="py-2 pr-2">Router (Type 1)</td>
                    <td className="py-2 px-2">2.2.2.2</td>
                    <td className="py-2 px-2">2.2.2.2</td>
                    <td className="py-2 pl-2 font-sans text-emerald-700">Lowest Cost Path (20) ✓</td>
                  </tr>
                )}
                <tr className="bg-amber-50/60 text-amber-950">
                  <td className="py-2 pr-2 font-bold">Router (Type 1)</td>
                  <td className="py-2 px-2">3.3.3.3</td>
                  <td className="py-2 px-2">3.3.3.3</td>
                  <td className="py-2 pl-2 font-sans">
                    {r2Failed ? 'Selected After SPF Re-run (60) ✓' : 'Alternate Path in LSDB (60)'}
                  </td>
                </tr>
              </tbody>
            </table>
          )}

          {isRouting && (
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                  <th className="py-1.5 pr-2 font-semibold">Code</th>
                  <th className="py-1.5 px-2 font-semibold">Destination</th>
                  <th className="py-1.5 px-2 font-semibold">[AD / Cost]</th>
                  <th className="py-1.5 pl-2 font-semibold">Next Hop</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                <tr className="bg-emerald-50/70 font-bold text-emerald-950">
                  <td className="py-2 pr-2 text-emerald-700">O</td>
                  <td className="py-2 px-2">10.4.0.0/24</td>
                  <td className="py-2 px-2">{r2Failed ? '[110/60]' : '[110/20]'}</td>
                  <td className="py-2 pl-2">
                    {r2Failed ? 'via 10.0.13.2 (R3), Fa0/1' : 'via 10.0.12.2 (R2), Fa0/0'}
                  </td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
