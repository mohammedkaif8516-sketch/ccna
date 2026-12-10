'use client';

import React, { useState } from 'react';

type NetworkTypeId = 'broadcast' | 'p2p' | 'nbma';

interface RouterNode {
  id: string;
  name: string;
  rid: string;
  priority: number;
  isUp: boolean;
}

const INITIAL_ROUTERS: RouterNode[] = [
  { id: 'r1', name: 'R1', rid: '1.1.1.1', priority: 1, isUp: true },
  { id: 'r2', name: 'R2', rid: '2.2.2.2', priority: 1, isUp: true },
  { id: 'r3', name: 'R3', rid: '3.3.3.3', priority: 1, isUp: true },
  { id: 'r4', name: 'R4', rid: '4.4.4.4', priority: 1, isUp: true },
];

export default function OspfNetworkTypesDrBdrVisual() {
  const [netType, setNetType] = useState<NetworkTypeId>('broadcast');
  const [routers, setRouters] = useState<RouterNode[]>(INITIAL_ROUTERS);

  const cyclePriority = (id: string) => {
    setRouters((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const order = [1, 10, 100, 0];
        const nextIdx = (order.indexOf(r.priority) + 1) % order.length;
        return { ...r, priority: order[nextIdx] };
      })
    );
  };

  const toggleUp = (id: string) => {
    setRouters((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isUp: !r.isUp } : r))
    );
  };

  const eligible = routers.filter((r) => r.isUp && r.priority > 0);
  const sorted = [...eligible].sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return b.rid.localeCompare(a.rid, undefined, { numeric: true });
  });

  const drId = sorted[0]?.id ?? null;
  const bdrId = sorted[1]?.id ?? null;

  const getRole = (r: RouterNode): 'DR' | 'BDR' | 'DROTHER' | 'INELIGIBLE' | 'DOWN' => {
    if (!r.isUp) return 'DOWN';
    if (netType === 'p2p') return 'DROTHER';
    if (r.priority === 0) return 'INELIGIBLE';
    if (r.id === drId) return 'DR';
    if (r.id === bdrId) return 'BDR';
    return 'DROTHER';
  };

  const drNode = routers.find((r) => r.id === drId);
  const bdrNode = routers.find((r) => r.id === bdrId);

  const getCaption = (): string => {
    if (netType === 'p2p') {
      return 'Point-to-Point (Serial / P2P): no DR or BDR elected—two routers form a direct FULL adjacency with minimal overhead.';
    }
    if (netType === 'nbma') {
      return 'NBMA (Non-Broadcast Multi-Access, e.g., Frame Relay): DR/BDR elected just like Broadcast, with hello/dead timers 30s/120s by default.';
    }
    if (!drNode) {
      return 'No DR elected: all active routers have priority 0 or are DOWN (priority 0 prevents DR/BDR election).';
    }
    return `Broadcast (Ethernet): ${drNode.name} (Prio ${drNode.priority}, RID ${drNode.rid}) is DR${
      bdrNode ? ` and ${bdrNode.name} (Prio ${bdrNode.priority}, RID ${bdrNode.rid}) is BDR` : ''
    }; DROTHERs send LSAs to 224.0.0.6, and DR updates all via 224.0.0.5.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSPF · DR / BDR
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              OSPF Network Types &amp; DR/BDR Election
            </h3>
          </div>

          {/* Network Type Switcher */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'broadcast', label: 'Broadcast' },
                { id: 'p2p', label: 'Point-to-Point' },
                { id: 'nbma', label: 'NBMA' },
              ] as { id: NetworkTypeId; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setNetType(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  netType === item.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Election Rules & Quick Reset */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            Election: 1) Highest Priority (0 = Never) · 2) Tie-breaker: Highest Router ID
          </span>
          <button
            type="button"
            onClick={() => setRouters(INITIAL_ROUTERS)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Reset Priorities
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Multi-Access Segment & DR/BDR Hub */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 230" className="h-auto w-full select-none">
              {/* Shared Segment Backbone Bus */}
              <rect x="30" y="102" width="600" height="16" rx="8" fill="#e2e8f0" />
              <text x="330" y="113" textAnchor="middle" className="fill-slate-700 font-mono text-[8.5px] font-bold">
                {netType === 'broadcast'
                  ? 'SHARED ETHERNET BROADCAST SEGMENT (224.0.0.5 ALL-OSPF · 224.0.0.6 DR/BDR)'
                  : netType === 'nbma'
                  ? 'NBMA MULTI-ACCESS CLOUD (FRAME RELAY · DR/BDR ELECTED)'
                  : 'POINT-TO-POINT LINK (NO DR/BDR ELECTION)'}
              </text>

              {/* Drop Lines from Each Router Card to Segment */}
              {routers.map((r, idx) => {
                const role = getRole(r);
                const xCenter = 92 + idx * 158;
                const lineColor =
                  role === 'DR'
                    ? '#10b981'
                    : role === 'BDR'
                    ? '#4f46e5'
                    : role === 'DOWN'
                    ? '#cbd5e1'
                    : '#94a3b8';

                return (
                  <g key={`link-${r.id}`}>
                    <line
                      x1={xCenter}
                      y1="82"
                      x2={xCenter}
                      y2="102"
                      stroke={lineColor}
                      strokeWidth={role === 'DR' || role === 'BDR' ? '3.5' : '2'}
                      strokeDasharray={role === 'DOWN' ? '4 3' : undefined}
                    />
                    <line
                      x1={xCenter}
                      y1="118"
                      x2={xCenter}
                      y2="136"
                      stroke={lineColor}
                      strokeWidth={role === 'DR' || role === 'BDR' ? '3.5' : '2'}
                      strokeDasharray={role === 'DOWN' ? '4 3' : undefined}
                    />
                  </g>
                );
              })}

              {/* 4 Router Cards */}
              {routers.map((r, idx) => {
                const role = getRole(r);
                const x = 26 + idx * 158;
                const cardFill =
                  role === 'DR'
                    ? '#ecfdf5'
                    : role === 'BDR'
                    ? '#eef2ff'
                    : role === 'DOWN'
                    ? '#f1f5f9'
                    : '#ffffff';
                const cardStroke =
                  role === 'DR'
                    ? '#10b981'
                    : role === 'BDR'
                    ? '#4f46e5'
                    : role === 'INELIGIBLE'
                    ? '#d97706'
                    : '#94a3b8';
                const badgeFill =
                  role === 'DR'
                    ? '#10b981'
                    : role === 'BDR'
                    ? '#4f46e5'
                    : role === 'INELIGIBLE'
                    ? '#d97706'
                    : role === 'DOWN'
                    ? '#94a3b8'
                    : '#475569';

                return (
                  <g key={r.id} transform={`translate(${x}, 14)`}>
                    <rect
                      width="132"
                      height="68"
                      rx="10"
                      fill={cardFill}
                      stroke={cardStroke}
                      strokeWidth={role === 'DR' || role === 'BDR' ? '2.4' : '1.6'}
                    />
                    <text x="66" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                      {r.name} · RID {r.rid}
                    </text>
                    <text x="66" y="35" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                      Priority: {r.priority}
                    </text>
                    <rect x="16" y="42" width="100" height="19" rx="5" fill={badgeFill} />
                    <text x="66" y="54.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                      {netType === 'p2p' && r.isUp
                        ? 'P2P ADJACENT'
                        : role === 'INELIGIBLE'
                        ? 'PRIO 0 (NEVER)'
                        : role}
                    </text>
                  </g>
                );
              })}

              {/* Summary Strip at Bottom */}
              <g transform="translate(26, 146)">
                <rect width="606" height="68" rx="10" fill="#0f172a" />
                <text x="18" y="24" className="fill-emerald-400 font-mono text-[10px] font-bold">
                  DR: {netType === 'p2p' ? 'N/A (P2P)' : drNode ? `${drNode.name} (${drNode.rid})` : 'None'}
                </text>
                <text x="230" y="24" className="fill-indigo-300 font-mono text-[10px] font-bold">
                  BDR: {netType === 'p2p' ? 'N/A (P2P)' : bdrNode ? `${bdrNode.name} (${bdrNode.rid})` : 'None'}
                </text>
                <text x="440" y="24" className="fill-amber-300 font-mono text-[10px] font-bold">
                  Timers: {netType === 'nbma' ? '30s / 120s' : '10s / 40s'}
                </text>
                <text x="18" y="48" className="fill-slate-300 font-mono text-[9.5px]">
                  CLI: (conf-if)# ip ospf priority &lt;0-255&gt;  ·  (conf-if)# ip ospf network {netType}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Interactive Priority & State Controls per Router */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {routers.map((r) => {
          const role = getRole(r);
          return (
            <div
              key={r.id}
              className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-slate-900">
                  {r.name} ({r.rid})
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                    role === 'DR'
                      ? 'bg-emerald-100 text-emerald-800'
                      : role === 'BDR'
                      ? 'bg-indigo-100 text-indigo-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {netType === 'p2p' && r.isUp ? 'P2P' : role}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => cyclePriority(r.id)}
                  className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[10.5px] font-semibold text-slate-800 hover:bg-slate-200"
                >
                  Prio: {r.priority} ↻
                </button>
                <button
                  type="button"
                  onClick={() => toggleUp(r.id)}
                  className={`rounded-md px-2 py-1 font-mono text-[10px] font-bold ${
                    r.isUp
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                  }`}
                >
                  {r.isUp ? 'UP' : 'DOWN'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
