'use client';

import React, { useState } from 'react';

type TabId = 'passive' | 'summary';
type SummaryLevel = 'none' | 'slash16' | 'slash8';

const GROUP_A = [
  '10.10.10.0/24',
  '10.10.20.0/24',
  '10.10.30.0/24',
  '10.10.40.0/24',
  '10.10.50.0/24',
];

const GROUP_B = [
  '10.20.10.0/24',
  '10.20.20.0/24',
  '10.20.30.0/24',
  '10.20.40.0/24',
  '10.20.50.0/24',
];

export default function RipConfigPassiveSummaryVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('passive');
  const [passiveLan, setPassiveLan] = useState<boolean>(true);
  const [summaryLevel, setSummaryLevel] = useState<SummaryLevel>('slash8');

  const getCaption = (): string => {
    if (activeTab === 'passive') {
      return passiveLan
        ? 'Passive Interface ON (Fa0/0): outbound RIP updates to the user LAN are blocked, saving bandwidth while R1–R2 updates flow normally.'
        : 'Passive Interface OFF: R1 wastes bandwidth sending RIP updates every 30s toward end-user PCs that do not run RIP.';
    }
    if (summaryLevel === 'none') {
      return 'no auto-summary: RIPv2 advertises all 10 individual /24 classless subnets separately (larger routing table).';
    }
    if (summaryLevel === 'slash16') {
      return 'Manual /16 Summarization: 10 subnets condense cleanly into 2 routes (10.10.0.0/16 & 10.20.0.0/16).';
    }
    return 'auto-summary (RIPv2 default): condenses all 10 classless subnets back into a single classful 10.0.0.0/8 route.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              RIP · Configuration
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Passive Interfaces &amp; Route Summarization (Auto-Summary)
            </h3>
          </div>

          {/* Mode Tabs */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('passive')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'passive'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Passive Interface
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('summary')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'summary'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Route Summarization
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {activeTab === 'passive' ? (
            <>
              <button
                type="button"
                onClick={() => setPassiveLan((p) => !p)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  passiveLan
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-amber-300 bg-amber-50 text-amber-900'
                }`}
              >
                passive-interface f0/0: {passiveLan ? 'ENABLED ✓' : 'DISABLED'}
              </button>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                Blocks outbound updates · Still receives updates
              </span>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500">Summarization:</span>
              {(
                [
                  { id: 'none', label: 'No Summary (10 Routes)' },
                  { id: 'slash16', label: 'Two /16 Routes' },
                  { id: 'slash8', label: 'Auto-Summary (10.0.0.0/8)' },
                ] as { id: SummaryLevel; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSummaryLevel(opt.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    summaryLevel === opt.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            activeTab === 'passive' && !passiveLan
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              activeTab === 'passive' && !passiveLan ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {activeTab === 'passive' ? (
              /* TAB 1: PASSIVE INTERFACE TOPOLOGY */
              <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
                {/* Link: User LAN <-> R1 (Fa0/0) */}
                <line
                  x1="158"
                  y1="110"
                  x2="274"
                  y2="110"
                  stroke={passiveLan ? '#10b981' : '#d97706'}
                  strokeWidth="3.5"
                  strokeDasharray={passiveLan ? '6 4' : undefined}
                />
                {/* Link: R1 (Fa0/1) <-> R2 */}
                <line x1="386" y1="110" x2="502" y2="110" stroke="#4f46e5" strokeWidth="3.5" />

                {/* Outbound Update Badge on Fa0/0 */}
                <g transform="translate(168, 72)">
                  <rect
                    width="96"
                    height="24"
                    rx="12"
                    fill={passiveLan ? '#10b981' : '#d97706'}
                  />
                  <text x="48" y="15" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {passiveLan ? 'TX BLOCKED ✓' : '← RIP UPDATE!'}
                  </text>
                </g>

                {/* Active RIP Exchange Badge on R1-R2 */}
                <g transform="translate(396, 72)">
                  <rect width="96" height="24" rx="12" fill="#4f46e5" />
                  <text x="48" y="15" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    RIP ↔ ACTIVE
                  </text>
                </g>

                {/* User LAN Box (Left) */}
                <g transform="translate(20, 62)">
                  <rect
                    width="138"
                    height="96"
                    rx="12"
                    fill={passiveLan ? '#ecfdf5' : '#fffbeb'}
                    stroke={passiveLan ? '#10b981' : '#d97706'}
                    strokeWidth="2"
                  />
                  <text x="69" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    User LAN (PCs)
                  </text>
                  <text x="69" y="47" textAnchor="middle" className="fill-slate-500 font-mono text-[9.5px]">
                    192.168.1.0/24
                  </text>
                  <text
                    x="69"
                    y="72"
                    textAnchor="middle"
                    className={`text-[9px] font-bold ${
                      passiveLan ? 'fill-emerald-700' : 'fill-amber-800'
                    }`}
                  >
                    {passiveLan ? 'Zero Wasted Updates ✓' : 'Unnecessary Traffic !'}
                  </text>
                </g>

                {/* R1 Router (Center) */}
                <g transform="translate(274, 58)">
                  <rect width="112" height="104" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
                  <text x="56" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R1 (RIPv2)
                  </text>
                  <text x="56" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">
                    Fa0/0: {passiveLan ? 'Passive' : 'Active'}
                  </text>
                  <text x="56" y="61" textAnchor="middle" className="fill-slate-600 font-mono text-[9px]">
                    Fa0/1: Active
                  </text>
                  <rect x="14" y="72" width="84" height="20" rx="5" fill="#4f46e5" />
                  <text x="56" y="85" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                    192.168.1.0 ADV
                  </text>
                </g>

                {/* R2 Neighbor Router (Right) */}
                <g transform="translate(502, 62)">
                  <rect width="138" height="96" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="69" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R2 (Neighbor)
                  </text>
                  <text x="69" y="47" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                    Learns 192.168.1.0
                  </text>
                  <text x="69" y="72" textAnchor="middle" className="fill-emerald-700 text-[9px] font-bold">
                    Full RIP Exchange ✓
                  </text>
                </g>

                {/* Bottom Note */}
                <text x="330" y="198" textAnchor="middle" className="fill-slate-500 text-[10px]">
                  Note: Even when Fa0/0 is passive, R1 still advertises 192.168.1.0/24 out Fa0/1 to R2.
                </text>
              </svg>
            ) : (
              /* TAB 2: ROUTE SUMMARIZATION FUNNEL (10 ROUTES -> 2 ROUTES -> 1 ROUTE) */
              <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
                {/* Left Column: 10 Individual /24 Subnets */}
                <g transform="translate(18, 12)">
                  <rect width="166" height="98" rx="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                  <text x="12" y="18" className="fill-slate-500 text-[9px] font-bold uppercase">
                    Group A (5 Subnets)
                  </text>
                  {GROUP_A.map((net, i) => (
                    <text key={net} x="14" y={34 + i * 14} className="fill-slate-700 font-mono text-[9.5px]">
                      {net}
                    </text>
                  ))}
                </g>

                <g transform="translate(18, 122)">
                  <rect width="166" height="98" rx="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                  <text x="12" y="18" className="fill-slate-500 text-[9px] font-bold uppercase">
                    Group B (5 Subnets)
                  </text>
                  {GROUP_B.map((net, i) => (
                    <text key={net} x="14" y={34 + i * 14} className="fill-slate-700 font-mono text-[9.5px]">
                      {net}
                    </text>
                  ))}
                </g>

                {/* Connectors: Left -> Middle */}
                <line
                  x1="184"
                  y1="61"
                  x2="246"
                  y2="61"
                  stroke={summaryLevel !== 'none' ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth="2.5"
                />
                <line
                  x1="184"
                  y1="171"
                  x2="246"
                  y2="171"
                  stroke={summaryLevel !== 'none' ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth="2.5"
                />

                {/* Middle Column: Two /16 Summary Routes */}
                <g transform="translate(246, 30)">
                  <rect
                    width="156"
                    height="62"
                    rx="10"
                    fill={summaryLevel === 'slash16' ? '#eef2ff' : '#f8fafc'}
                    stroke={summaryLevel === 'slash16' ? '#4f46e5' : '#cbd5e1'}
                    strokeWidth={summaryLevel === 'slash16' ? '2.4' : '1.5'}
                  />
                  <text x="78" y="25" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    10.10.0.0/16
                  </text>
                  <text x="78" y="45" textAnchor="middle" className="fill-indigo-700 text-[9px] font-semibold">
                    Summarizes 5 routes
                  </text>
                </g>

                <g transform="translate(246, 140)">
                  <rect
                    width="156"
                    height="62"
                    rx="10"
                    fill={summaryLevel === 'slash16' ? '#eef2ff' : '#f8fafc'}
                    stroke={summaryLevel === 'slash16' ? '#4f46e5' : '#cbd5e1'}
                    strokeWidth={summaryLevel === 'slash16' ? '2.4' : '1.5'}
                  />
                  <text x="78" y="25" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    10.20.0.0/16
                  </text>
                  <text x="78" y="45" textAnchor="middle" className="fill-indigo-700 text-[9px] font-semibold">
                    Summarizes 5 routes
                  </text>
                </g>

                {/* Connectors: Middle -> Right */}
                <line
                  x1="402"
                  y1="61"
                  x2="466"
                  y2="116"
                  stroke={summaryLevel === 'slash8' ? '#10b981' : '#cbd5e1'}
                  strokeWidth="2.5"
                />
                <line
                  x1="402"
                  y1="171"
                  x2="466"
                  y2="116"
                  stroke={summaryLevel === 'slash8' ? '#10b981' : '#cbd5e1'}
                  strokeWidth="2.5"
                />

                {/* Right Column: Single /8 Classful Auto-Summary */}
                <g transform="translate(466, 74)">
                  <rect
                    width="174"
                    height="84"
                    rx="12"
                    fill={summaryLevel === 'slash8' ? '#ecfdf5' : '#f8fafc'}
                    stroke={summaryLevel === 'slash8' ? '#10b981' : '#cbd5e1'}
                    strokeWidth={summaryLevel === 'slash8' ? '2.5' : '1.5'}
                  />
                  <text x="87" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-sm font-bold">
                    10.0.0.0/8
                  </text>
                  <text x="87" y="46" textAnchor="middle" className="fill-emerald-700 text-[9.5px] font-bold">
                    Auto-Summary (Classful)
                  </text>
                  <text x="87" y="65" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    10 routes → 1 route
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI Block */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
          <span>Cisco IOS RIPv2 Configuration</span>
          <span>Verify: show ip protocols · show ip route rip</span>
        </div>
        {activeTab === 'passive' ? (
          <div className="space-y-1">
            <div>(conf)# router rip</div>
            <div>(conf-router)# version 2</div>
            <div>
              (conf-router)#{' '}
              <span className={passiveLan ? 'font-bold text-emerald-400' : 'text-amber-300'}>
                {passiveLan
                  ? 'passive-interface fastethernet 0/0'
                  : 'no passive-interface fastethernet 0/0'}
              </span>
            </div>
            <div className="text-slate-400">
              ! Tip: use &quot;passive-interface default&quot; to make all interfaces passive
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div>(conf)# router rip</div>
            <div>(conf-router)# version 2</div>
            <div>
              (conf-router)#{' '}
              <span
                className={
                  summaryLevel === 'none'
                    ? 'font-bold text-indigo-300'
                    : 'font-bold text-emerald-400'
                }
              >
                {summaryLevel === 'none'
                  ? 'no auto-summary   ! Advertises individual /24 subnets'
                  : 'auto-summary      ! Default in RIPv2 (summarizes to /8)'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
