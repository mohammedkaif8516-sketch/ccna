'use client';

import React, { useState } from 'react';

type TabMode = 'wildcard' | 'passive';
type ConfigMethodId = 'host32' | 'net24' | 'net16' | 'iface';

interface ConfigPreset {
  id: ConfigMethodId;
  label: string;
  cliLines: string[];
  rule: string;
  matchedIds: string[];
}

const CONFIG_PRESETS: ConfigPreset[] = [
  {
    id: 'host32',
    label: 'Exact IP (0.0.0.0)',
    cliLines: ['router ospf 1', ' network 10.1.1.1 0.0.0.0 area 0'],
    rule: 'Matches only exact IP 10.1.1.1',
    matchedIds: ['g00'],
  },
  {
    id: 'net24',
    label: '/24 Mask (0.0.0.255)',
    cliLines: ['router ospf 1', ' network 10.1.1.0 0.0.0.255 area 0'],
    rule: 'Matches 10.1.1.x (first 3 octets)',
    matchedIds: ['g00'],
  },
  {
    id: 'net16',
    label: '/16 Mask (0.0.255.255)',
    cliLines: ['router ospf 1', ' network 10.1.0.0 0.0.255.255 area 0'],
    rule: 'Matches 10.1.x.x (first 2 octets)',
    matchedIds: ['g00', 'g01'],
  },
  {
    id: 'iface',
    label: 'Interface-Level CLI',
    cliLines: ['interface GigabitEthernet0/0', ' ip ospf 1 area 0'],
    rule: 'No wildcard needed — direct on port',
    matchedIds: ['g00'],
  },
];

const R1_PORTS = [
  { id: 'g00', name: 'G0/0', ip: '10.1.1.1/24', desc: 'User LAN' },
  { id: 'g01', name: 'G0/1', ip: '10.1.2.1/24', desc: 'Server LAN' },
  { id: 's00', name: 'S0/0/0', ip: '172.16.12.1/30', desc: 'WAN to R2' },
];

export default function OspfConfigWildcardPassiveVisual() {
  const [tab, setTab] = useState<TabMode>('wildcard');
  const [presetId, setPresetId] = useState<ConfigMethodId>('net16');
  const [passiveLan, setPassiveLan] = useState<boolean>(true);

  const activePreset =
    CONFIG_PRESETS.find((p) => p.id === presetId) ?? CONFIG_PRESETS[2];

  const getCaption = (): string => {
    if (tab === 'wildcard') {
      const count = activePreset.matchedIds.length;
      if (presetId === 'iface') {
        return 'Interface-level OSPF (ip ospf 1 area 0): enables OSPF directly on G0/0 without calculating wildcard masks.';
      }
      return `${activePreset.rule} — activates OSPF Process 1 (Area 0) on ${count} of 3 interfaces on R1.`;
    }
    return passiveLan
      ? 'passive-interface G0/0 ON: OSPF stops sending/accepting Hellos on the User LAN (blocking rogue peers) while still advertising 10.1.1.0/24 to R2.'
      : 'passive-interface G0/0 OFF: R1 sends OSPF Hellos every 10s into the User LAN, wasting bandwidth and allowing unauthorized OSPF adjacencies.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSPF · Configuration
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Wildcard Masks, Interface Mode &amp; Passive Interfaces
            </h3>
          </div>

          {/* Mode Tabs */}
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
              Network &amp; Wildcards
            </button>
            <button
              type="button"
              onClick={() => setTab('passive')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'passive'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Passive Interface
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {tab === 'wildcard' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500">Method:</span>
              {CONFIG_PRESETS.map((p) => (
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
                onClick={() => setPassiveLan((p) => !p)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  passiveLan
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-amber-300 bg-amber-50 text-amber-900'
                }`}
              >
                passive-interface g0/0: {passiveLan ? 'ENABLED ✓' : 'DISABLED !'}
              </button>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                Unlike RIP, OSPF drops BOTH sent &amp; received Hellos on passive ports
              </span>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            tab === 'passive' && !passiveLan
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              tab === 'passive' && !passiveLan ? 'bg-amber-500' : 'bg-emerald-500'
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
              /* TAB 1: OSPF WILDCARD & INTERFACE MATCHING */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                {/* Left Config Box */}
                <g transform="translate(18, 22)">
                  <rect width="236" height="182" rx="12" fill="#0f172a" />
                  <text x="16" y="26" className="fill-indigo-300 font-mono text-[10px] font-bold">
                    OSPF PROCESS 1 · AREA 0
                  </text>
                  {activePreset.cliLines.map((line, i) => (
                    <text
                      key={line}
                      x="16"
                      y={54 + i * 20}
                      className="fill-emerald-400 font-mono text-[10px] font-bold"
                    >
                      {line}
                    </text>
                  ))}
                  <rect x="16" y="106" width="204" height="58" rx="8" fill="#1e293b" />
                  <text x="118" y="128" textAnchor="middle" className="fill-slate-200 font-mono text-[9.5px] font-bold">
                    {activePreset.rule}
                  </text>
                  <text x="118" y="148" textAnchor="middle" className="fill-slate-400 font-mono text-[8.5px]">
                    Process ID (1) is locally significant
                  </text>
                </g>

                {/* Arrow */}
                <line x1="254" y1="113" x2="296" y2="113" stroke="#4f46e5" strokeWidth="3" />
                <polygon points="300,113 291,108 291,118" fill="#4f46e5" />

                {/* Right R1 Interface Matcher */}
                <g transform="translate(304, 22)">
                  <rect width="338" height="182" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
                  <text x="16" y="25" className="fill-slate-900 text-xs font-bold">
                    R1 Interfaces (Area 0 Membership)
                  </text>

                  {R1_PORTS.map((port, idx) => {
                    const matched = activePreset.matchedIds.includes(port.id);
                    const y = 38 + idx * 44;
                    return (
                      <g key={port.id} transform={`translate(14, ${y})`}>
                        <rect
                          width="310"
                          height="36"
                          rx="8"
                          fill={matched ? '#ecfdf5' : '#ffffff'}
                          stroke={matched ? '#10b981' : '#e2e8f0'}
                          strokeWidth={matched ? '2' : '1.4'}
                        />
                        <text x="12" y="15" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                          {port.name} · {port.ip}
                        </text>
                        <text x="12" y="28" className="fill-slate-500 text-[9px]">
                          {port.desc}
                        </text>
                        <rect
                          x="206"
                          y="7"
                          width="94"
                          height="22"
                          rx="5"
                          fill={matched ? '#10b981' : '#cbd5e1'}
                        />
                        <text
                          x="253"
                          y="21"
                          textAnchor="middle"
                          className={`font-mono text-[8.5px] font-bold ${
                            matched ? 'fill-white' : 'fill-slate-600'
                          }`}
                        >
                          {matched ? 'IN AREA 0 ✓' : 'NOT IN OSPF'}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            ) : (
              /* TAB 2: OSPF PASSIVE INTERFACE TOPOLOGY */
              <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
                {/* Link: User LAN <-> R1 (G0/0) */}
                <line
                  x1="158"
                  y1="108"
                  x2="274"
                  y2="108"
                  stroke={passiveLan ? '#10b981' : '#d97706'}
                  strokeWidth="3.5"
                  strokeDasharray={passiveLan ? '6 4' : undefined}
                />
                {/* Link: R1 (S0/0/0) <-> R2 */}
                <line x1="386" y1="108" x2="502" y2="108" stroke="#4f46e5" strokeWidth="3.5" />

                {/* Hello Status Badge on G0/0 */}
                <g transform="translate(166, 70)">
                  <rect
                    width="100"
                    height="24"
                    rx="12"
                    fill={passiveLan ? '#10b981' : '#d97706'}
                  />
                  <text x="50" y="15" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {passiveLan ? 'HELLOS BLOCKED ✓' : '← HELLO (224.0.0.5)'}
                  </text>
                </g>

                {/* Active Adjacency Badge on R1-R2 */}
                <g transform="translate(394, 70)">
                  <rect width="100" height="24" rx="12" fill="#4f46e5" />
                  <text x="50" y="15" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    FULL ADJACENCY
                  </text>
                </g>

                {/* User LAN Box */}
                <g transform="translate(20, 60)">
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
                    10.1.1.0/24
                  </text>
                  <text
                    x="69"
                    y="72"
                    textAnchor="middle"
                    className={`text-[9px] font-bold ${
                      passiveLan ? 'fill-emerald-700' : 'fill-amber-800'
                    }`}
                  >
                    {passiveLan ? 'Protected from Rogue Peer ✓' : 'Exposed to Rogue OSPF !'}
                  </text>
                </g>

                {/* R1 Router */}
                <g transform="translate(274, 56)">
                  <rect width="112" height="104" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
                  <text x="56" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R1 (OSPF 1)
                  </text>
                  <text x="56" y="44" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">
                    G0/0: {passiveLan ? 'Passive' : 'Active'}
                  </text>
                  <text x="56" y="60" textAnchor="middle" className="fill-slate-600 font-mono text-[9px]">
                    S0/0/0: Active
                  </text>
                  <rect x="12" y="72" width="88" height="20" rx="5" fill="#4f46e5" />
                  <text x="56" y="85" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                    10.1.1.0 IN LSA
                  </text>
                </g>

                {/* R2 Neighbor */}
                <g transform="translate(502, 60)">
                  <rect width="138" height="96" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="69" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R2 (Area 0)
                  </text>
                  <text x="69" y="47" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                    Learns 10.1.1.0/24
                  </text>
                  <text x="69" y="72" textAnchor="middle" className="fill-emerald-700 text-[9px] font-bold">
                    O 10.1.1.0/24 [110/2] ✓
                  </text>
                </g>

                <text x="330" y="196" textAnchor="middle" className="fill-slate-500 text-[10px]">
                  Best practice: use &quot;passive-interface default&quot; then &quot;no passive-interface&quot; on router-to-router links.
                </text>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI Block */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
          <span>Cisco IOS OSPF Configuration</span>
          <span>Verify: show ip ospf interface brief · show ip protocols</span>
        </div>
        {tab === 'wildcard' ? (
          <div className="space-y-1 text-[11px]">
            {activePreset.cliLines.map((line, i) => (
              <div key={line} className={i === 1 ? 'font-bold text-emerald-400' : 'text-indigo-300'}>
                (conf{i === 0 ? '' : presetId === 'iface' ? '-if' : '-router'})# {line.trim()}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300">(conf)# router ospf 1</div>
            <div className={passiveLan ? 'font-bold text-emerald-400' : 'font-bold text-amber-300'}>
              (conf-router)# {passiveLan ? 'passive-interface GigabitEthernet0/0' : 'no passive-interface GigabitEthernet0/0'}
            </div>
            <div className="text-slate-400">
              ! Alternative: passive-interface default + no passive-interface Serial0/0/0
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
