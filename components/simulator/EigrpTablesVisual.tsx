'use client';

import React, { useState } from 'react';

type TableTab = 'neighbor' | 'topology' | 'routing';

export default function EigrpTablesVisual() {
  const [activeTab, setActiveTab] = useState<TableTab>('neighbor');
  const [r2Failed, setR2Failed] = useState<boolean>(false);

  const isNeighbor = activeTab === 'neighbor';
  const isTopology = activeTab === 'topology';
  const isRouting = activeTab === 'routing';

  const getCaption = (): string => {
    if (isNeighbor) {
      return r2Failed
        ? 'Neighbour Table: R2 (10.0.12.2) was removed after link failure—only R3 (10.0.13.2) remains in AS 100.'
        : 'Neighbour Table: stores directly connected EIGRP peers in the same AS (IP, interface, and packet rates).';
    }
    if (isTopology) {
      return r2Failed
        ? 'Topology Table: R2 path is gone, so the backup path via R3 (metric 4000) is promoted to best path immediately.'
        : 'Topology Table: stores BOTH the best path (via R2, metric 3000) and backup path (via R3, metric 4000).';
    }
    return r2Failed
      ? 'Routing Table: updated automatically to forward 192.168.40.0/24 via R3 (metric 4000).'
      : 'Routing Table: installs ONLY the single best path (lowest metric: via R2, metric 3000) for forwarding.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              EIGRP · 3 Tables
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Neighbourhood, Topology &amp; Routing Tables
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
              onClick={() => setActiveTab('topology')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isTopology
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2. Topology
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

        {/* Interactive Failover Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            EIGRP AS 100 · Target: 192.168.40.0/24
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
            {r2Failed ? 'Restore R1–R2 Link' : '⚡ Fail R1–R2 Primary Link'}
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            r2Failed
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : isNeighbor
              ? 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
              : isTopology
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
                : isTopology
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Topology + 3-Table Pipeline */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* TOP MINI TOPOLOGY: R1 -> R2 / R3 -> 192.168.40.0/24 */}
              {/* Link R1 -> R2 (Primary) */}
              <line
                x1="144"
                y1="56"
                x2="276"
                y2="34"
                stroke={r2Failed ? '#e11d48' : '#10b981'}
                strokeWidth={r2Failed ? '2.5' : '3.5'}
                strokeDasharray={r2Failed ? '5 4' : undefined}
              />
              {/* Link R2 -> Dest */}
              <line
                x1="384"
                y1="34"
                x2="516"
                y2="56"
                stroke={r2Failed ? '#cbd5e1' : '#10b981'}
                strokeWidth={r2Failed ? '2' : '3.5'}
              />
              {/* Link R1 -> R3 (Backup) */}
              <line
                x1="144"
                y1="68"
                x2="276"
                y2="92"
                stroke={r2Failed ? '#10b981' : '#f59e0b'}
                strokeWidth={r2Failed ? '3.5' : '2.5'}
                strokeDasharray={r2Failed ? undefined : '5 4'}
              />
              {/* Link R3 -> Dest */}
              <line
                x1="384"
                y1="92"
                x2="516"
                y2="68"
                stroke={r2Failed ? '#10b981' : '#f59e0b'}
                strokeWidth={r2Failed ? '3.5' : '2.5'}
                strokeDasharray={r2Failed ? undefined : '5 4'}
              />

              {/* R1 */}
              <g transform="translate(36, 36)">
                <rect width="108" height="52" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                <text x="54" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R1 (AS 100)
                </text>
                <text x="54" y="39" textAnchor="middle" className="fill-indigo-700 text-[9px] font-semibold">
                  Inspecting Tables
                </text>
              </g>

              {/* R2 (Primary Neighbor) */}
              <g transform="translate(276, 12)">
                <rect
                  width="108"
                  height="42"
                  rx="8"
                  fill={r2Failed ? '#fff1f2' : '#ecfdf5'}
                  stroke={r2Failed ? '#e11d48' : '#10b981'}
                  strokeWidth="2"
                />
                <text x="54" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[10px] font-bold">
                  R2 (10.0.12.2)
                </text>
                <text
                  x="54"
                  y="33"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    r2Failed ? 'fill-rose-700' : 'fill-emerald-700'
                  }`}
                >
                  {r2Failed ? 'LINK DOWN ✕' : 'Metric 3000 (Best)'}
                </text>
              </g>

              {/* R3 (Backup Neighbor) */}
              <g transform="translate(276, 70)">
                <rect
                  width="108"
                  height="42"
                  rx="8"
                  fill={r2Failed ? '#ecfdf5' : '#fffbeb'}
                  stroke={r2Failed ? '#10b981' : '#d97706'}
                  strokeWidth="2"
                />
                <text x="54" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[10px] font-bold">
                  R3 (10.0.13.2)
                </text>
                <text
                  x="54"
                  y="33"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    r2Failed ? 'fill-emerald-700' : 'fill-amber-800'
                  }`}
                >
                  {r2Failed ? 'Metric 4000 (Best ✓)' : 'Metric 4000 (Backup)'}
                </text>
              </g>

              {/* Destination Network */}
              <g transform="translate(516, 36)">
                <rect width="124" height="52" rx="10" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
                <text x="62" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                  192.168.40.0/24
                </text>
                <text x="62" y="39" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Destination LAN
                </text>
              </g>

              {/* BOTTOM PIPELINE: 1. NEIGHBOUR -> 2. TOPOLOGY -> 3. ROUTING */}
              <line x1="214" y1="186" x2="238" y2="186" stroke="#94a3b8" strokeWidth="2.5" />
              <polygon points="242,186 234,181 234,191" fill="#94a3b8" />

              <line x1="422" y1="186" x2="446" y2="186" stroke="#94a3b8" strokeWidth="2.5" />
              <polygon points="450,186 442,181 442,191" fill="#94a3b8" />

              {/* Card 1: Neighbour Table */}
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
                  Directly connected peers
                </text>
                <rect x="26" y="58" width="142" height="24" rx="6" fill={isNeighbor ? '#4f46e5' : '#e2e8f0'} />
                <text
                  x="97"
                  y="73"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    isNeighbor ? 'fill-white' : 'fill-slate-700'
                  }`}
                >
                  {r2Failed ? '1 Neighbor (R3)' : '2 Neighbors (R2, R3)'}
                </text>
              </g>

              {/* Card 2: Topology Table */}
              <g
                transform="translate(242, 136)"
                onClick={() => setActiveTab('topology')}
                className="cursor-pointer"
              >
                <rect
                  width="180"
                  height="98"
                  rx="11"
                  fill={isTopology ? '#fffbeb' : '#f8fafc'}
                  stroke={isTopology ? '#d97706' : '#cbd5e1'}
                  strokeWidth={isTopology ? '2.5' : '1.5'}
                />
                <text x="90" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  2. Topology Table
                </text>
                <text x="90" y="44" textAnchor="middle" className="fill-slate-600 text-[9.5px]">
                  Best + Backup paths
                </text>
                <rect x="20" y="58" width="140" height="24" rx="6" fill={isTopology ? '#d97706' : '#e2e8f0'} />
                <text
                  x="90"
                  y="73"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    isTopology ? 'fill-white' : 'fill-slate-700'
                  }`}
                >
                  {r2Failed ? '1 Path (via R3)' : '2 Paths (Best + Bkp)'}
                </text>
              </g>

              {/* Card 3: Routing Table */}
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
                  Lowest metric path only
                </text>
                <rect x="24" y="58" width="142" height="24" rx="6" fill={isRouting ? '#10b981' : '#e2e8f0'} />
                <text
                  x="95"
                  y="73"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    isRouting ? 'fill-white' : 'fill-slate-700'
                  }`}
                >
                  {r2Failed ? 'Best: via R3 (4000)' : 'Best: via R2 (3000)'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Live Selected Table Contents & Verification CLI */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-900 px-3.5 py-2 font-mono text-xs text-slate-100">
          <span>
            <span className="text-slate-400">R1# </span>
            <span className="font-bold text-emerald-300">
              {isNeighbor
                ? 'show ip eigrp neighbors 100'
                : isTopology
                ? 'show ip eigrp topology 192.168.40.0/24'
                : 'show ip route eigrp'}
            </span>
          </span>
          <span className="text-[10px] text-slate-400">
            {isNeighbor
              ? 'Also: show ip eigrp neighbors'
              : isTopology
              ? 'Also: show ip eigrp topology'
              : 'Also: show ip route'}
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          {isNeighbor && (
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                  <th className="py-1.5 pr-2 font-semibold">Neighbor IP</th>
                  <th className="py-1.5 px-2 font-semibold">Interface</th>
                  <th className="py-1.5 px-2 font-semibold">AS</th>
                  <th className="py-1.5 pl-2 font-semibold">Status / SRTT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {!r2Failed && (
                  <tr className="bg-indigo-50/50 text-slate-800">
                    <td className="py-2 pr-2 font-bold">10.0.12.2 (R2)</td>
                    <td className="py-2 px-2">Fa0/0</td>
                    <td className="py-2 px-2">100</td>
                    <td className="py-2 pl-2 text-emerald-700">UP · 12 ms</td>
                  </tr>
                )}
                <tr className="text-slate-800">
                  <td className="py-2 pr-2 font-bold">10.0.13.2 (R3)</td>
                  <td className="py-2 px-2">Fa0/1</td>
                  <td className="py-2 px-2">100</td>
                  <td className="py-2 pl-2 text-emerald-700">UP · 18 ms</td>
                </tr>
              </tbody>
            </table>
          )}

          {isTopology && (
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                  <th className="py-1.5 pr-2 font-semibold">Network</th>
                  <th className="py-1.5 px-2 font-semibold">Next Hop</th>
                  <th className="py-1.5 px-2 font-semibold">Metric</th>
                  <th className="py-1.5 pl-2 font-semibold">Role in Topology Table</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {!r2Failed && (
                  <tr className="bg-emerald-50/70 font-bold text-emerald-950">
                    <td className="py-2 pr-2">192.168.40.0/24</td>
                    <td className="py-2 px-2">10.0.12.2 (R2)</td>
                    <td className="py-2 px-2">3000</td>
                    <td className="py-2 pl-2 font-sans text-emerald-700">Best Path (Successor) ✓</td>
                  </tr>
                )}
                <tr
                  className={
                    r2Failed
                      ? 'bg-emerald-50/70 font-bold text-emerald-950'
                      : 'bg-amber-50/60 text-amber-950'
                  }
                >
                  <td className="py-2 pr-2">192.168.40.0/24</td>
                  <td className="py-2 px-2">10.0.13.2 (R3)</td>
                  <td className="py-2 px-2">4000</td>
                  <td className="py-2 pl-2 font-sans">
                    {r2Failed ? 'Promoted to Best Path ✓' : 'Backup Path (Feasible Successor)'}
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
                  <th className="py-1.5 px-2 font-semibold">[AD / Metric]</th>
                  <th className="py-1.5 pl-2 font-semibold">Next Hop</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                <tr className="bg-emerald-50/70 font-bold text-emerald-950">
                  <td className="py-2 pr-2 text-emerald-700">D</td>
                  <td className="py-2 px-2">192.168.40.0/24</td>
                  <td className="py-2 px-2">{r2Failed ? '[90/4000]' : '[90/3000]'}</td>
                  <td className="py-2 pl-2">
                    {r2Failed ? 'via 10.0.13.2 (R3), Fa0/1' : 'via 10.0.12.2 (R2), Fa0/0'}
                  </td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            Neighbour Table
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show ip eigrp neighbors
          </div>
          <div className="text-[10.5px] text-slate-500">Same-AS peers &amp; interfaces</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Topology Table
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show ip eigrp topology
          </div>
          <div className="text-[10.5px] text-slate-500">All best + backup paths</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Routing Table
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show ip route eigrp
          </div>
          <div className="text-[10.5px] text-slate-500">Lowest-metric best paths only</div>
        </div>
      </div>
    </div>
  );
}
