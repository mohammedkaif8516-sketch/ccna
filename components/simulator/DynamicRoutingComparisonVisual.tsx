'use client';

import React, { useState } from 'react';

type ProtocolId = 'ripv2' | 'eigrp' | 'ospf';
type ViewMode = 'ad-battle' | 'matrix';

interface ProtocolSpec {
  id: ProtocolId;
  name: string;
  ad: number;
  code: string;
  type: string;
  algorithm: string;
  metric: string;
  transport: string;
  multicast: string;
  timers: string;
  loadBalancing: string;
  standard: string;
  sampleMetric: string;
  color: 'amber' | 'indigo' | 'emerald';
}

const PROTOCOLS: ProtocolSpec[] = [
  {
    id: 'eigrp',
    name: 'EIGRP',
    ad: 90,
    code: 'D',
    type: 'Advanced Distance Vector',
    algorithm: 'DUAL',
    metric: 'Composite (BW + Delay)',
    transport: 'IP Protocol 88 (RTP)',
    multicast: '224.0.0.10',
    timers: 'Hello 5s / Hold 15s',
    loadBalancing: 'ECMP & UCLB (Variance)',
    standard: 'Cisco (Informational RFC 7868)',
    sampleMetric: 'FD 3072',
    color: 'indigo',
  },
  {
    id: 'ospf',
    name: 'OSPF',
    ad: 110,
    code: 'O',
    type: 'Link-State',
    algorithm: 'SPF (Dijkstra)',
    metric: 'Cost (Ref BW / BW)',
    transport: 'IP Protocol 89',
    multicast: '224.0.0.5 / 224.0.0.6',
    timers: 'Hello 10s / Dead 40s',
    loadBalancing: 'ECMP Only',
    standard: 'Open Standard (RFC 2328)',
    sampleMetric: 'Cost 20',
    color: 'emerald',
  },
  {
    id: 'ripv2',
    name: 'RIPv2',
    ad: 120,
    code: 'R',
    type: 'Distance Vector',
    algorithm: 'Bellman-Ford',
    metric: 'Hop Count (Max 15)',
    transport: 'UDP Port 520',
    multicast: '224.0.0.9',
    timers: 'Update 30s / Invalid 180s',
    loadBalancing: 'ECMP Only',
    standard: 'Open Standard (RFC 2453)',
    sampleMetric: '2 Hops',
    color: 'amber',
  },
];

const MATRIX_ROWS: { label: string; key: keyof ProtocolSpec }[] = [
  { label: 'Routing Type', key: 'type' },
  { label: 'Algorithm', key: 'algorithm' },
  { label: 'Default AD', key: 'ad' },
  { label: 'Route Code', key: 'code' },
  { label: 'Metric', key: 'metric' },
  { label: 'Transport / Proto', key: 'transport' },
  { label: 'Multicast Address', key: 'multicast' },
  { label: 'Default Timers', key: 'timers' },
  { label: 'Load Balancing', key: 'loadBalancing' },
  { label: 'Standard', key: 'standard' },
];

export default function DynamicRoutingComparisonVisual() {
  const [view, setView] = useState<ViewMode>('ad-battle');
  const [enabled, setEnabled] = useState<Record<ProtocolId, boolean>>({
    eigrp: true,
    ospf: true,
    ripv2: true,
  });
  const [highlighted, setHighlighted] = useState<ProtocolId | null>(null);

  const toggleProtocol = (id: ProtocolId) => {
    setEnabled((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Determine AD winner among enabled protocols (lowest AD wins)
  const activeProtocols = PROTOCOLS.filter((p) => enabled[p.id]).sort(
    (a, b) => a.ad - b.ad
  );
  const winner = activeProtocols[0] ?? null;

  const getHex = (color: ProtocolSpec['color']) => {
    if (color === 'indigo') return '#4f46e5';
    if (color === 'emerald') return '#10b981';
    return '#d97706';
  };

  const getCaption = (): string => {
    if (view === 'matrix') {
      if (highlighted) {
        const p = PROTOCOLS.find((item) => item.id === highlighted);
        if (p) {
          return `${p.name} (${p.type}): AD ${p.ad}, ${p.algorithm} algorithm, metric = ${p.metric}, multicast ${p.multicast}.`;
        }
      }
      return 'Comparison Matrix: click any protocol column or badge to highlight its key CCNA attributes side-by-side.';
    }

    if (!winner) {
      return 'No dynamic routing protocols enabled: R1 has no learned route to 10.50.0.0/24.';
    }
    if (activeProtocols.length === 1) {
      return `Only ${winner.name} is active: R1 installs ${winner.code} 10.50.0.0/24 [${winner.ad}/${winner.sampleMetric}] in the Routing Table.`;
    }
    const others = activeProtocols
      .slice(1)
      .map((p) => `${p.name} (${p.ad})`)
      .join(' and ');
    return `${winner.name} Wins (Lowest AD ${winner.ad}): beats ${others} for the exact same prefix 10.50.0.0/24—metrics are not compared across different protocols.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              IGP Comparison · 35/35
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Dynamic Routing Protocol Comparison: RIPv2 vs. EIGRP vs. OSPF
            </h3>
          </div>

          {/* View Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setView('ad-battle')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                view === 'ad-battle'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              AD Selection Lab
            </button>
            <button
              type="button"
              onClick={() => setView('matrix')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                view === 'matrix'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Side-by-Side Matrix
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {view === 'ad-battle' ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">
                  Toggle Protocols on R1:
                </span>
                {PROTOCOLS.map((p) => {
                  const on = enabled[p.id];
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleProtocol(p.id)}
                      className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                        on
                          ? p.color === 'indigo'
                            ? 'bg-indigo-600 text-white'
                            : p.color === 'emerald'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-600 text-white'
                          : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                      }`}
                    >
                      {p.name} (AD {p.ad}): {on ? 'ON' : 'OFF'}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-xs font-bold text-emerald-700">
                Installed: {winner ? `${winner.name} (${winner.code})` : 'None'}
              </span>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500">Highlight:</span>
              <button
                type="button"
                onClick={() => setHighlighted(null)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                  highlighted === null
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All
              </button>
              {PROTOCOLS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setHighlighted(p.id)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
                    highlighted === p.id
                      ? p.color === 'indigo'
                        ? 'bg-indigo-600 text-white'
                        : p.color === 'emerald'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            view === 'ad-battle' && !winner
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              view === 'ad-battle' && !winner ? 'animate-pulse bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      {view === 'ad-battle' ? (
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="w-full overflow-x-auto">
            <div className="min-w-[580px]">
              <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
                {/* 3 Protocol Paths: R1 -> EIGRP / OSPF / RIPv2 -> 10.50.0.0/24 */}
                {PROTOCOLS.map((p, idx) => {
                  const y = 44 + idx * 78;
                  const on = enabled[p.id];
                  const isWin = winner?.id === p.id;
                  const stroke = isWin ? getHex(p.color) : on ? '#94a3b8' : '#e2e8f0';

                  return (
                    <g key={`path-${p.id}`}>
                      <line
                        x1="154"
                        y1="122"
                        x2="246"
                        y2={y}
                        stroke={stroke}
                        strokeWidth={isWin ? '4' : '2.2'}
                        strokeDasharray={isWin ? undefined : '5 4'}
                        className="transition-all duration-500"
                      />
                      <line
                        x1="444"
                        y1={y}
                        x2="518"
                        y2="122"
                        stroke={stroke}
                        strokeWidth={isWin ? '4' : '2.2'}
                        strokeDasharray={isWin ? undefined : '5 4'}
                        className="transition-all duration-500"
                      />
                    </g>
                  );
                })}

                {/* R1 Router (Left) */}
                <g transform="translate(20, 74)">
                  <rect width="134" height="96" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
                  <text x="67" y="25" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    R1 (RIB)
                  </text>
                  <text x="67" y="43" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    Lowest AD Wins
                  </text>
                  <rect
                    x="12"
                    y="54"
                    width="110"
                    height="28"
                    rx="6"
                    fill={winner ? getHex(winner.color) : '#e11d48'}
                  />
                  <text x="67" y="71.5" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {winner ? `${winner.code} · AD ${winner.ad} ✓` : 'NO ROUTE ✕'}
                  </text>
                </g>

                {/* 3 Protocol Candidate Cards (Center) */}
                {PROTOCOLS.map((p, idx) => {
                  const y = 14 + idx * 78;
                  const on = enabled[p.id];
                  const isWin = winner?.id === p.id;
                  const hex = getHex(p.color);

                  return (
                    <g
                      key={p.id}
                      transform={`translate(246, ${y})`}
                      onClick={() => toggleProtocol(p.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        width="198"
                        height="60"
                        rx="10"
                        fill={isWin ? '#ecfdf5' : on ? '#ffffff' : '#f8fafc'}
                        stroke={isWin ? hex : on ? '#94a3b8' : '#e2e8f0'}
                        strokeWidth={isWin ? '2.6' : '1.5'}
                        className="transition-all duration-300"
                      />
                      <text x="12" y="21" className="fill-slate-900 font-mono text-[11px] font-bold">
                        {p.name} · AD {p.ad}
                      </text>
                      <text x="12" y="37" className="fill-slate-500 font-mono text-[8.5px]">
                        {p.algorithm} · {p.sampleMetric}
                      </text>
                      <text x="12" y="51" className="fill-slate-400 font-mono text-[8px]">
                        {p.multicast}
                      </text>

                      <rect
                        x="116"
                        y="18"
                        width="72"
                        height="24"
                        rx="5"
                        fill={isWin ? hex : on ? '#64748b' : '#cbd5e1'}
                      />
                      <text
                        x="152"
                        y="33"
                        textAnchor="middle"
                        className={`font-mono text-[8px] font-bold ${
                          isWin || on ? 'fill-white' : 'fill-slate-600'
                        }`}
                      >
                        {isWin ? 'WINNER ★' : on ? 'BACKUP' : 'DISABLED'}
                      </text>
                    </g>
                  );
                })}

                {/* Destination Network (Right) */}
                <g transform="translate(518, 74)">
                  <rect width="124" height="96" rx="12" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
                  <text x="62" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Target Prefix
                  </text>
                  <text x="62" y="50" textAnchor="middle" className="fill-indigo-700 font-mono text-[10px] font-bold">
                    10.50.0.0/24
                  </text>
                  <text x="62" y="72" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    Same /24 Mask
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: FULL COMPARISON MATRIX TABLE */
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10.5px] uppercase text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Feature</th>
                  {PROTOCOLS.map((p) => (
                    <th
                      key={p.id}
                      onClick={() => setHighlighted(highlighted === p.id ? null : p.id)}
                      className={`cursor-pointer py-2 px-3 font-mono font-bold transition-colors ${
                        highlighted === p.id
                          ? 'rounded-t-lg bg-indigo-50 text-indigo-800'
                          : 'text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {p.name} (AD {p.ad})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {MATRIX_ROWS.map((row) => (
                  <tr key={row.label} className="hover:bg-slate-50/70">
                    <td className="py-2 pr-3 font-semibold text-slate-700">{row.label}</td>
                    {PROTOCOLS.map((p) => (
                      <td
                        key={`${row.label}-${p.id}`}
                        className={`py-2 px-3 font-mono transition-colors ${
                          highlighted === p.id
                            ? 'bg-indigo-50/60 font-bold text-indigo-950'
                            : 'text-slate-600'
                        }`}
                      >
                        {String(p[row.key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Cheat-Sheet Footer */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            EIGRP (AD 90)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Fastest Failover &amp; UCLB
          </div>
          <div className="text-[10.5px] text-slate-500">
            Only IGP with Feasible Successors &amp; Variance
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            OSPF (AD 110)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Multi-Vendor Enterprise Scale
          </div>
          <div className="text-[10.5px] text-slate-500">
            Open standard, hierarchical Areas &amp; LSAs
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            RIPv2 (AD 120)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Simple Small Networks
          </div>
          <div className="text-[10.5px] text-slate-500">
            Hop-count metric (max 15), slow convergence
          </div>
        </div>
      </div>
    </div>
  );
}
