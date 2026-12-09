'use client';

import React, { useState } from 'react';

type TabMode = 'wildcard' | 'autosummary';
type WildcardPresetId = 'slash24' | 'slash16' | 'any';

interface WildcardPreset {
  id: WildcardPresetId;
  label: string;
  networkCmd: string;
  subnetMask: string;
  wildcardMask: string;
  rule: string;
  matchedIds: string[];
}

const WILDCARD_PRESETS: WildcardPreset[] = [
  {
    id: 'slash24',
    label: '/24 (0.0.0.255)',
    networkCmd: 'network 10.1.1.0 0.0.0.255',
    subnetMask: '255.255.255.0',
    wildcardMask: '0.0.0.255',
    rule: 'Match first 3 octets (10.1.1.x)',
    matchedIds: ['fa00'],
  },
  {
    id: 'slash16',
    label: '/16 (0.0.255.255)',
    networkCmd: 'network 10.1.0.0 0.0.255.255',
    subnetMask: '255.255.0.0',
    wildcardMask: '0.0.255.255',
    rule: 'Match first 2 octets (10.1.x.x)',
    matchedIds: ['fa00', 'fa01'],
  },
  {
    id: 'any',
    label: 'All (0.0.0.0)',
    networkCmd: 'network 0.0.0.0 255.255.255.255',
    subnetMask: '0.0.0.0',
    wildcardMask: '255.255.255.255',
    rule: 'Match every IPv4 interface',
    matchedIds: ['fa00', 'fa01', 'gi00'],
  },
];

const R1_INTERFACES = [
  { id: 'fa00', name: 'Fa0/0', ip: '10.1.1.1/24', desc: 'Sales LAN' },
  { id: 'fa01', name: 'Fa0/1', ip: '10.1.2.1/24', desc: 'Voice LAN' },
  { id: 'gi00', name: 'Gi0/0', ip: '172.16.1.1/24', desc: 'WAN Uplink' },
];

export default function EigrpConfigWildcardAutoSummaryVisual() {
  const [tab, setTab] = useState<TabMode>('wildcard');
  const [presetId, setPresetId] = useState<WildcardPresetId>('slash24');
  const [autoSummaryOn, setAutoSummaryOn] = useState<boolean>(false);

  const activePreset =
    WILDCARD_PRESETS.find((p) => p.id === presetId) ?? WILDCARD_PRESETS[0];

  const getCaption = (): string => {
    if (tab === 'wildcard') {
      const count = activePreset.matchedIds.length;
      return `${activePreset.networkCmd}: 0 = must match, 255 = ignore — enables EIGRP on ${count} of 3 interfaces on R1.`;
    }
    return autoSummaryOn
      ? 'auto-summary ON: R1 and R3 both summarize to classful 10.0.0.0/8 across the 192.168.x.x boundary, causing R2 to drop/misroute discontiguous traffic!'
      : 'no auto-summary (Default in IOS 15+): R1 advertises 10.1.1.0/24 and R3 advertises 10.1.2.0/24 — R2 routes cleanly to both subnets.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              EIGRP · Config
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              EIGRP Configuration, Wildcard Masks &amp; Auto-Summary
            </h3>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('wildcard')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'wildcard'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Wildcard Masks
            </button>
            <button
              type="button"
              onClick={() => setTab('autosummary')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'autosummary'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Auto-Summary
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {tab === 'wildcard' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500">
                Network Statement:
              </span>
              {WILDCARD_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresetId(p.id)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                    presetId === p.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setAutoSummaryOn((s) => !s)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  autoSummaryOn
                    ? 'border-rose-300 bg-rose-50 text-rose-800'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                }`}
              >
                {autoSummaryOn
                  ? 'auto-summary (ON — Classful Boundary !)'
                  : 'no auto-summary (OFF — Classless ✓)'}
              </button>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                Discontiguous 10.x.x.x networks separated by 192.168.x.x
              </span>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            tab === 'autosummary' && autoSummaryOn
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              tab === 'autosummary' && autoSummaryOn
                ? 'animate-pulse bg-rose-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {tab === 'wildcard' ? (
              /* TAB 1: WILDCARD MASK MATCHER */
              <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
                {/* Inverse Math Box (Left) */}
                <g transform="translate(18, 22)">
                  <rect width="234" height="190" rx="12" fill="#0f172a" />
                  <text x="16" y="26" className="fill-indigo-300 font-mono text-[10px] font-bold">
                    WILDCARD CALCULATION
                  </text>
                  <text x="16" y="54" className="fill-slate-400 font-mono text-[10px]">
                    All 1s:      255.255.255.255
                  </text>
                  <text x="16" y="76" className="fill-amber-300 font-mono text-[10px]">
                    - Subnet:    {activePreset.subnetMask}
                  </text>
                  <line x1="16" y1="88" x2="218" y2="88" stroke="#334155" strokeWidth="1.5" />
                  <text x="16" y="110" className="fill-emerald-400 font-mono text-xs font-bold">
                    = Wildcard:  {activePreset.wildcardMask}
                  </text>
                  <rect x="16" y="130" width="202" height="44" rx="7" fill="#1e293b" />
                  <text x="117" y="149" textAnchor="middle" className="fill-slate-200 font-mono text-[9.5px] font-bold">
                    {activePreset.rule}
                  </text>
                  <text x="117" y="165" textAnchor="middle" className="fill-slate-400 font-mono text-[8.5px]">
                    0 = Must Match · 255 = Don&apos;t Care
                  </text>
                </g>

                {/* Arrow to R1 */}
                <line x1="252" y1="117" x2="296" y2="117" stroke="#4f46e5" strokeWidth="3" />
                <polygon points="300,117 291,112 291,122" fill="#4f46e5" />

                {/* R1 Interfaces Match List (Right) */}
                <g transform="translate(304, 22)">
                  <rect width="338" height="190" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="16" y="26" className="fill-slate-900 text-xs font-bold">
                    R1 Interfaces (EIGRP AS 100 Check)
                  </text>

                  {R1_INTERFACES.map((iface, idx) => {
                    const matched = activePreset.matchedIds.includes(iface.id);
                    const y = 42 + idx * 46;
                    return (
                      <g key={iface.id} transform={`translate(14, ${y})`}>
                        <rect
                          width="310"
                          height="38"
                          rx="8"
                          fill={matched ? '#ecfdf5' : '#ffffff'}
                          stroke={matched ? '#10b981' : '#e2e8f0'}
                          strokeWidth={matched ? '2' : '1.4'}
                        />
                        <text x="12" y="16" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                          {iface.name} · {iface.ip}
                        </text>
                        <text x="12" y="30" className="fill-slate-500 text-[9px]">
                          {iface.desc}
                        </text>
                        <rect
                          x="206"
                          y="8"
                          width="94"
                          height="22"
                          rx="5"
                          fill={matched ? '#10b981' : '#cbd5e1'}
                        />
                        <text
                          x="253"
                          y="22.5"
                          textAnchor="middle"
                          className={`font-mono text-[8.5px] font-bold ${
                            matched ? 'fill-white' : 'fill-slate-600'
                          }`}
                        >
                          {matched ? 'EIGRP ACTIVE ✓' : 'NOT MATCHED'}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            ) : (
              /* TAB 2: DISCONTIGUOUS AUTO-SUMMARY TOPOLOGY */
              <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
                {/* Link R1 -> R2 */}
                <line
                  x1="158"
                  y1="106"
                  x2="262"
                  y2="106"
                  stroke={autoSummaryOn ? '#e11d48' : '#10b981'}
                  strokeWidth="3.5"
                />
                <text x="210" y="92" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px] font-bold">
                  192.168.12.0/30
                </text>

                {/* Link R2 -> R3 */}
                <line
                  x1="398"
                  y1="106"
                  x2="502"
                  y2="106"
                  stroke={autoSummaryOn ? '#e11d48' : '#10b981'}
                  strokeWidth="3.5"
                />
                <text x="450" y="92" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px] font-bold">
                  192.168.23.0/30
                </text>

                {/* R1 (Left) */}
                <g transform="translate(22, 56)">
                  <rect width="136" height="100" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="68" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    R1
                  </text>
                  <text x="68" y="42" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                    LAN: 10.1.1.0/24
                  </text>
                  <rect
                    x="12"
                    y="56"
                    width="112"
                    height="28"
                    rx="6"
                    fill={autoSummaryOn ? '#e11d48' : '#10b981'}
                  />
                  <text x="68" y="69" textAnchor="middle" className="fill-white font-mono text-[8px]">
                    Advertises →
                  </text>
                  <text x="68" y="80" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {autoSummaryOn ? '10.0.0.0/8 !' : '10.1.1.0/24 ✓'}
                  </text>
                </g>

                {/* R2 (Center — Discontiguous Victim) */}
                <g transform="translate(262, 46)">
                  <rect
                    width="136"
                    height="120"
                    rx="12"
                    fill={autoSummaryOn ? '#fff1f2' : '#ecfdf5'}
                    stroke={autoSummaryOn ? '#e11d48' : '#10b981'}
                    strokeWidth="2.4"
                  />
                  <text x="68" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    R2 (Core)
                  </text>
                  <text x="68" y="42" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    Routing Table:
                  </text>
                  <text
                    x="68"
                    y="64"
                    textAnchor="middle"
                    className={`font-mono text-[9.5px] font-bold ${
                      autoSummaryOn ? 'fill-rose-700' : 'fill-emerald-800'
                    }`}
                  >
                    {autoSummaryOn ? '10.0.0.0/8 via R1' : '10.1.1.0/24 via R1'}
                  </text>
                  <text
                    x="68"
                    y="80"
                    textAnchor="middle"
                    className={`font-mono text-[9.5px] font-bold ${
                      autoSummaryOn ? 'fill-rose-700' : 'fill-emerald-800'
                    }`}
                  >
                    {autoSummaryOn ? '10.0.0.0/8 via R3' : '10.1.2.0/24 via R3'}
                  </text>
                  <rect
                    x="14"
                    y="92"
                    width="108"
                    height="20"
                    rx="5"
                    fill={autoSummaryOn ? '#e11d48' : '#10b981'}
                  />
                  <text x="68" y="105" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {autoSummaryOn ? 'CONFLICT / DROPS ✕' : 'EXACT MATCH ✓'}
                  </text>
                </g>

                {/* R3 (Right) */}
                <g transform="translate(502, 56)">
                  <rect width="136" height="100" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="68" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    R3
                  </text>
                  <text x="68" y="42" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                    LAN: 10.1.2.0/24
                  </text>
                  <rect
                    x="12"
                    y="56"
                    width="112"
                    height="28"
                    rx="6"
                    fill={autoSummaryOn ? '#e11d48' : '#10b981'}
                  />
                  <text x="68" y="69" textAnchor="middle" className="fill-white font-mono text-[8px]">
                    ← Advertises
                  </text>
                  <text x="68" y="80" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {autoSummaryOn ? '10.0.0.0/8 !' : '10.1.2.0/24 ✓'}
                  </text>
                </g>

                {/* Footer Note */}
                <text x="330" y="206" textAnchor="middle" className="fill-slate-500 text-[10px]">
                  Always use &quot;no auto-summary&quot; on older IOS versions to prevent classful boundary summarization.
                </text>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI Block */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
          <span>Cisco IOS EIGRP Configuration</span>
          <span>Verify: show ip protocols · show ip eigrp interfaces</span>
        </div>
        <div className="space-y-1 text-[11px]">
          <div>(conf)# <span className="font-bold text-indigo-300">router eigrp 100</span></div>
          {tab === 'wildcard' ? (
            <div className="font-bold text-emerald-400">
              (conf-router)# {activePreset.networkCmd}
            </div>
          ) : (
            <>
              <div>(conf-router)# network 10.1.1.0 0.0.0.255</div>
              <div>(conf-router)# network 192.168.12.0 0.0.0.3</div>
            </>
          )}
          <div
            className={
              tab === 'autosummary' && autoSummaryOn
                ? 'font-bold text-rose-400'
                : 'font-bold text-emerald-400'
            }
          >
            (conf-router)# {autoSummaryOn ? 'auto-summary' : 'no auto-summary'}
          </div>
        </div>
      </div>
    </div>
  );
}
