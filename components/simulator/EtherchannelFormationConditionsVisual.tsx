'use client';

import React, { useState } from 'react';

type ConditionId =
  | 'ok'
  | 'iface-type'
  | 'bundle-num'
  | 'stp-type'
  | 'speed-duplex'
  | 'protocol'
  | 'encap'
  | 'allowed-vlans'
  | 'native-vlan'
  | 'l1-status';

type PortFlag = 'P' | 's' | 'I' | 'D';

interface ConditionScenario {
  id: ConditionId;
  code: string;
  label: string;
  scope: 'member' | 'bundle' | 'ok';
  sw1Val: string;
  sw2Val: string;
  fa02Flag: PortFlag;
  otherFlags: PortFlag;
  poStatus: 'SU' | 'SD';
  summaryBadge: string;
  caption: string;
  fixHint: string;
}

const SCENARIOS: ConditionScenario[] = [
  {
    id: 'ok',
    code: '✓',
    label: 'All 9 Match',
    scope: 'ok',
    sw1Val: 'Fa0/0-3 · Po10 · LACP · 100/Full · dot1q · Nat 10',
    sw2Val: 'Fa0/0-3 · Po10 · LACP · 100/Full · dot1q · Nat 10',
    fa02Flag: 'P',
    otherFlags: 'P',
    poStatus: 'SU',
    summaryBadge: '4/4 BUNDLED (P) ✓',
    caption:
      'All 9 conditions match across SW1 and SW2 — all four member ports (Fa0/0–Fa0/3) are bundled in Po10 (SU) with flag (P).',
    fixHint: 'Po10(SU)  LACP  Fa0/0(P) Fa0/1(P) Fa0/2(P) Fa0/3(P)',
  },
  {
    id: 'speed-duplex',
    code: '(iv)',
    label: 'Speed & Duplex',
    scope: 'member',
    sw1Val: 'Fa0/2: 100 Mbps / Full',
    sw2Val: 'Fa0/2: 10 Mbps / Half',
    fa02Flag: 's',
    otherFlags: 'P',
    poStatus: 'SU',
    summaryBadge: 'Fa0/2 SUSPENDED (s) !',
    caption:
      '(iv) Speed & Duplex Mismatch on Fa0/2: Fa0/2 is suspended from the bundle (s), while the remaining 3 matching links (Fa0/0, Fa0/1, Fa0/3) keep forwarding.',
    fixHint: 'SW2(conf-if)# speed 100  &&  duplex full',
  },
  {
    id: 'iface-type',
    code: '(i)',
    label: 'Interface Type',
    scope: 'member',
    sw1Val: 'Fa0/2 (FastEthernet)',
    sw2Val: 'Gi0/2 (GigabitEthernet)',
    fa02Flag: 's',
    otherFlags: 'P',
    poStatus: 'SU',
    summaryBadge: 'Fa0/2 SUSPENDED (s) !',
    caption:
      '(i) Interface Type Mismatch: cannot mix Fast Ethernet with Gigabit Ethernet in the same bundle — the mismatched member is suspended (s) while other links continue.',
    fixHint: 'Use identical interface types (all FastEthernet or all GigabitEthernet).',
  },
  {
    id: 'bundle-num',
    code: '(ii)',
    label: 'EtherChannel #',
    scope: 'bundle',
    sw1Val: 'channel-group 10',
    sw2Val: 'channel-group 20',
    fa02Flag: 'I',
    otherFlags: 'I',
    poStatus: 'SD',
    summaryBadge: 'STAND-ALONE (I) ✕',
    caption:
      '(ii) Bundle Number Mismatch (10 vs. 20): ensure the configured EtherChannel bundle number matches on both sides during troubleshooting.',
    fixHint: 'SW2(conf-if-range)# channel-group 10 mode active',
  },
  {
    id: 'stp-type',
    code: '(iii)',
    label: 'STP Type',
    scope: 'bundle',
    sw1Val: 'PVST+',
    sw2Val: 'MST (Mismatch)',
    fa02Flag: 'I',
    otherFlags: 'I',
    poStatus: 'SD',
    summaryBadge: 'STP MISMATCH (I) ✕',
    caption:
      '(iii) Spanning Tree Type Mismatch: both switches must run the same STP type (among the 7 STP types) so the bundle operates consistently.',
    fixHint: 'SW2(conf)# spanning-tree mode pvst',
  },
  {
    id: 'protocol',
    code: '(v)',
    label: 'Protocol (LACP/PAgP)',
    scope: 'bundle',
    sw1Val: 'LACP (Active)',
    sw2Val: 'PAgP (Desirable)',
    fa02Flag: 'I',
    otherFlags: 'I',
    poStatus: 'SD',
    summaryBadge: 'STAND-ALONE (I) ✕',
    caption:
      '(v) EtherChannel Protocol Mismatch: SW1 runs LACP while SW2 runs PAgP — negotiation fails and ports fall back to stand-alone (I).',
    fixHint: 'SW2(conf-if-range)# channel-protocol lacp  &&  channel-group 10 mode active',
  },
  {
    id: 'encap',
    code: '(vi)',
    label: 'Trunk Encap',
    scope: 'member',
    sw1Val: 'Fa0/2: dot1q',
    sw2Val: 'Fa0/2: isl',
    fa02Flag: 's',
    otherFlags: 'P',
    poStatus: 'SU',
    summaryBadge: 'Fa0/2 SUSPENDED (s) !',
    caption:
      '(vi) Trunk Encapsulation Mismatch on Fa0/2 (dot1q vs. ISL): Fa0/2 is suspended (s) while Fa0/0, Fa0/1, and Fa0/3 keep carrying traffic.',
    fixHint: 'SW2(conf-if)# switchport trunk encapsulation dot1q',
  },
  {
    id: 'allowed-vlans',
    code: '(vii)',
    label: 'Allowed VLANs',
    scope: 'member',
    sw1Val: 'Fa0/2: 10, 20, 30',
    sw2Val: 'Fa0/2: 10 only',
    fa02Flag: 's',
    otherFlags: 'P',
    poStatus: 'SU',
    summaryBadge: 'Fa0/2 SUSPENDED (s) !',
    caption:
      '(vii) Allowed VLAN Mismatch on Fa0/2: all members must permit the same VLANs — Fa0/2 is suspended (s) while the other 3 links remain active (P).',
    fixHint: 'SW2(conf-if)# switchport trunk allowed vlan 10,20,30',
  },
  {
    id: 'native-vlan',
    code: '(viii)',
    label: 'Native VLAN',
    scope: 'member',
    sw1Val: 'Fa0/2: Native VLAN 10',
    sw2Val: 'Fa0/2: Native VLAN 99',
    fa02Flag: 's',
    otherFlags: 'P',
    poStatus: 'SU',
    summaryBadge: 'Fa0/2 SUSPENDED (s) !',
    caption:
      '(viii) Native VLAN Mismatch on Fa0/2 (10 vs. 99): Fa0/2 is suspended (s) from Po10 while the remaining 3 matching links continue forwarding.',
    fixHint: 'SW2(conf-if)# switchport trunk native vlan 10',
  },
  {
    id: 'l1-status',
    code: '(ix)',
    label: 'L1 Status',
    scope: 'member',
    sw1Val: 'Fa0/2: up / up',
    sw2Val: 'Fa0/2: Cable / SFP Down',
    fa02Flag: 'D',
    otherFlags: 'P',
    poStatus: 'SU',
    summaryBadge: 'Fa0/2 L1 DOWN (D) !',
    caption:
      '(ix) Physical Layer (L1) Down on Fa0/2: cable or transceiver fault marks Fa0/2 as down (D); always verify L1 status first while the other 3 links keep running.',
    fixHint: 'Check physical cable/transceiver and run: SW2(conf-if)# no shutdown',
  },
];

const MEMBER_PORTS = ['Fa0/0', 'Fa0/1', 'Fa0/2', 'Fa0/3'];

export default function EtherchannelFormationConditionsVisual() {
  const [selectedId, setSelectedId] = useState<ConditionId>('speed-duplex');

  const active = SCENARIOS.find((s) => s.id === selectedId) ?? SCENARIOS[0];
  const isHealthy = active.scope === 'ok';
  const isMemberOnly = active.scope === 'member';

  const getPortFlag = (port: string): PortFlag =>
    port === 'Fa0/2' ? active.fa02Flag : active.otherFlags;

  const activeCount = MEMBER_PORTS.filter((p) => getPortFlag(p) === 'P').length;

  const flagStyle = (flag: PortFlag) => {
    if (flag === 'P') return { stroke: '#059669', pill: '#059669', text: 'BUNDLED (P) ✓' };
    if (flag === 's') return { stroke: '#d97706', pill: '#d97706', text: 'SUSPENDED (s) !' };
    if (flag === 'I') return { stroke: '#e11d48', pill: '#e11d48', text: 'STAND-ALONE (I) ✕' };
    return { stroke: '#e11d48', pill: '#9f1239', text: 'L1 DOWN (D) ✕' };
  };

  const accentHex = isHealthy ? '#059669' : isMemberOnly ? '#d97706' : '#e11d48';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200">
              EtherChannel · 9 Conditions
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              EtherChannel Formation Conditions &amp; Suspended Port Behaviour
            </h3>
          </div>

          <span
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
              isHealthy
                ? 'bg-emerald-100 text-emerald-900'
                : isMemberOnly
                ? 'bg-amber-100 text-amber-950'
                : 'bg-rose-100 text-rose-900'
            }`}
          >
            {active.summaryBadge}
          </span>
        </div>

        {/* 9 Conditions + Healthy Selector Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
          <span className="mr-1 text-[11px] font-semibold text-slate-700">
            Test Mismatch:
          </span>
          {SCENARIOS.map((sc) => {
            const isSel = selectedId === sc.id;
            const activeClass =
              sc.scope === 'ok'
                ? 'bg-emerald-600 text-white shadow-sm'
                : sc.scope === 'member'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-rose-600 text-white shadow-sm';

            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedId(sc.id)}
                className={`rounded-md px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-all ${
                  isSel
                    ? activeClass
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                {sc.code} {sc.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isHealthy
              ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
              : isMemberOnly
              ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
              : 'bg-rose-50 text-rose-900 ring-1 ring-rose-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !isHealthy ? 'animate-pulse' : ''
            }`}
            style={{ backgroundColor: accentHex }}
          />
          <span>{active.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: 4-Link Port-Channel 10 Bundle Diagram */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* 4 Member Links between SW1 and SW2 */}
              {MEMBER_PORTS.map((port, idx) => {
                const y = 44 + idx * 42;
                const flag = getPortFlag(port);
                const st = flagStyle(flag);
                const isBundled = flag === 'P';

                return (
                  <g key={port}>
                    <line
                      x1="176"
                      y1={y}
                      x2="484"
                      y2={y}
                      stroke={st.stroke}
                      strokeWidth={isBundled ? '4.2' : '2.8'}
                      strokeDasharray={isBundled ? undefined : '6 5'}
                      className="transition-all duration-300"
                    />
                    <text
                      x="192"
                      y={y - 7}
                      className="fill-slate-900 font-mono text-[8.5px] font-bold"
                    >
                      {port}
                    </text>
                    <text
                      x="468"
                      y={y - 7}
                      textAnchor="end"
                      className="fill-slate-900 font-mono text-[8.5px] font-bold"
                    >
                      {port === 'Fa0/2' && selectedId === 'iface-type' ? 'Gi0/2' : port}
                    </text>

                    {/* Status Badge on Each Link */}
                    <g transform={`translate(256, ${y - 11})`}>
                      <rect width="148" height="22" rx="11" fill={st.pill} />
                      <text
                        x="74"
                        y="14"
                        textAnchor="middle"
                        className="fill-white font-mono text-[8.5px] font-bold"
                      >
                        {st.text}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* SW1 Node (Left) */}
              <g transform="translate(18, 22)">
                <rect
                  width="158"
                  height="168"
                  rx="12"
                  fill="#0f172a"
                  stroke="#4f46e5"
                  strokeWidth="2.4"
                />
                <text x="79" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW1 · Po10 ({active.poStatus})
                </text>
                <text x="79" y="42" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-semibold">
                  Reference Side
                </text>
                <rect x="10" y="54" width="138" height="46" rx="7" fill="#1e293b" stroke="#6366f1" />
                <text x="79" y="71" textAnchor="middle" className="fill-slate-200 font-mono text-[8px]">
                  SW1 Parameter:
                </text>
                <text x="79" y="88" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                  {active.sw1Val.length > 23 ? `${active.sw1Val.slice(0, 22)}…` : active.sw1Val}
                </text>
                <rect
                  x="10"
                  y="112"
                  width="138"
                  height="42"
                  rx="7"
                  fill={active.poStatus === 'SU' ? '#065f46' : '#9f1239'}
                />
                <text x="79" y="129" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  Active Members
                </text>
                <text x="79" y="144" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  {activeCount} / 4 Links UP
                </text>
              </g>

              {/* SW2 Node (Right) */}
              <g transform="translate(484, 22)">
                <rect
                  width="158"
                  height="168"
                  rx="12"
                  fill="#0f172a"
                  stroke={accentHex}
                  strokeWidth="2.4"
                />
                <text x="79" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW2 · Peer Side
                </text>
                <text
                  x="79"
                  y="42"
                  textAnchor="middle"
                  className="font-mono text-[8.5px] font-bold"
                  style={{ fill: isHealthy ? '#6ee7b7' : '#fcd34d' }}
                >
                  {isHealthy ? 'Matching Config ✓' : 'Fault Injected !'}
                </text>
                <rect x="10" y="54" width="138" height="46" rx="7" fill="#1e293b" stroke={accentHex} />
                <text x="79" y="71" textAnchor="middle" className="fill-slate-200 font-mono text-[8px]">
                  SW2 Parameter:
                </text>
                <text
                  x="79"
                  y="88"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    isHealthy ? 'fill-emerald-300' : 'fill-amber-300'
                  }`}
                >
                  {active.sw2Val.length > 23 ? `${active.sw2Val.slice(0, 22)}…` : active.sw2Val}
                </text>
                <rect x="10" y="112" width="138" height="42" rx="7" fill="#1e293b" />
                <text x="79" y="129" textAnchor="middle" className="fill-slate-200 font-mono text-[8px]">
                  Bundle Survival:
                </text>
                <text
                  x="79"
                  y="144"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    active.poStatus === 'SU' ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  {active.poStatus === 'SU' ? 'Other Links Work ✓' : 'Bundle Down (SD) ✕'}
                </text>
              </g>

              {/* Bottom Key Flag Legend */}
              <g transform="translate(18, 204)">
                <rect width="624" height="32" rx="8" fill="#0f172a" />
                <text x="312" y="20" textAnchor="middle" className="fill-slate-100 font-mono text-[9.5px] font-semibold">
                  show etherchannel summary flags:  (P) In Port-Channel  ·  (s) Suspended  ·  (I) Stand-alone  ·  (D) Down  ·  SU = L2 Up
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Live show etherchannel summary Output + Resolution CLI */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>SW1# show etherchannel summary</span>
            <span className={active.poStatus === 'SU' ? 'font-bold text-emerald-300' : 'font-bold text-rose-300'}>
              Po10({active.poStatus})
            </span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-slate-300">Group  Port-channel  Protocol   Ports</div>
            <div className="text-slate-500">-----+-------------+----------+--------------------------------</div>
            <div className="font-bold">
              <span className="text-white">10     </span>
              <span className={active.poStatus === 'SU' ? 'text-emerald-300' : 'text-rose-300'}>
                Po10({active.poStatus})      
              </span>
              <span className="text-indigo-200">LACP       </span>
              {MEMBER_PORTS.map((port) => {
                const fl = getPortFlag(port);
                const cls =
                  fl === 'P'
                    ? 'text-emerald-300'
                    : fl === 's'
                    ? 'text-amber-300'
                    : 'text-rose-300';
                return (
                  <span key={port} className={`mr-1.5 ${cls}`}>
                    {port}({fl})
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Troubleshooting Fix</span>
            <span className="text-amber-300">Condition {active.code}</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-slate-200">SW1: {active.sw1Val}</div>
            <div className="text-amber-300">SW2: {active.sw2Val}</div>
            <div className="pt-1 font-bold text-emerald-300">{active.fixHint}</div>
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-800">
            Core Match (i–v)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Interface type, bundle #, STP type, speed/duplex, protocol
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
            Trunk Match (vi–viii)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Trunk encapsulation, allowed VLANs, native VLAN
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-800">
            First Check (ix)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            L1 status (cable / transceiver) · Mismatch → (s) or (I)
          </div>
        </div>
      </div>
    </div>
  );
}
