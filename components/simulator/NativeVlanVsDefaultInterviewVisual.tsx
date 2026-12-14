'use client';

import React, { useState } from 'react';

type ViewTab = 'concept' | 'interviews';
type InterviewQ = 'q1' | 'q2' | 'q3';
type NativeOption = 1 | 10 | 99;

export default function NativeVlanVsDefaultInterviewVisual() {
  const [tab, setTab] = useState<ViewTab>('concept');
  const [nativeVlan, setNativeVlan] = useState<NativeOption>(1);
  const [activeQ, setActiveQ] = useState<InterviewQ>('q1');
  const [q1SenderVlan, setQ1SenderVlan] = useState<1 | 10>(1);

  const sampleVlans = [1, 10, 20, 99];

  const getCaption = (): string => {
    if (tab === 'concept') {
      if (nativeVlan === 1) {
        return 'Default State: VLAN 1 is both the Default VLAN (non-deletable) and the Native VLAN (untagged on dot1q trunks, carrying STP & negotiation frames).';
      }
      return `Native VLAN Changed to VLAN ${nativeVlan}: VLAN 1 remains the non-deletable Default VLAN, while VLAN ${nativeVlan} now travels untagged across the dot1q trunk.`;
    }

    if (activeQ === 'q1') {
      return q1SenderVlan === 1
        ? 'Q1 Answer — YES: VLAN 1 is the untagged native VLAN on the trunk, so VLAN 1 frames reach the PC without a tag.'
        : 'Q1 Tagged Test: VLAN 10 frames leave the trunk WITH an 802.1Q tag, which a normal PC NIC cannot read—only the untagged native VLAN (VLAN 1) works.';
    }

    if (activeQ === 'q2') {
      return 'Q2 Answer — YES: because the SW1–SW2 uplink is an untagged access link (not a trunk), frames carry no VLAN tag and cross seamlessly between VLAN 10 and VLAN 20.';
    }

    return 'Q3 Answer — YES: when both PCs perform the binary AND operation with their subnet masks (/24 and /25), both IPs fall in the same 192.168.10.0 network.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              VLANs · Native vs. Default
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Native VLAN vs. Default VLAN &amp; Classic Interview Scenarios
            </h3>
          </div>

          {/* Primary Tab Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('concept')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'concept'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Default vs. Native
            </button>
            <button
              type="button"
              onClick={() => setTab('interviews')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'interviews'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3 Interview Questions
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {tab === 'concept' ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">
                  Set Trunk Native VLAN:
                </span>
                {([1, 10, 99] as NativeOption[]).map((vid) => (
                  <button
                    key={vid}
                    type="button"
                    onClick={() => setNativeVlan(vid)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      nativeVlan === vid
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Native VLAN {vid}
                  </button>
                ))}
              </div>

              <span className="rounded-md bg-amber-50 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-900 ring-1 ring-inset ring-amber-200">
                Default VLAN: Locked to VLAN 1
              </span>
            </>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Scenario:</span>
                {(
                  [
                    { id: 'q1', label: 'Q1: PC on Trunk Port' },
                    { id: 'q2', label: 'Q2: VLAN 10 ↔ 20 Untagged' },
                    { id: 'q3', label: 'Q3: /24 vs /25 ANDing' },
                  ] as { id: InterviewQ; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveQ(item.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      activeQ === item.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {activeQ === 'q1' && (
                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setQ1SenderVlan(1)}
                    className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${
                      q1SenderVlan === 1
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Send VLAN 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setQ1SenderVlan(10)}
                    className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${
                      q1SenderVlan === 10
                        ? 'bg-rose-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Send VLAN 10
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            tab === 'interviews' && activeQ === 'q1' && q1SenderVlan === 10
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              tab === 'interviews' && activeQ === 'q1' && q1SenderVlan === 10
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
            {tab === 'concept' ? (
              /* TAB 1: DOT1Q TRUNK TAGGED VS UNTAGGED NATIVE VLAN */
              <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
                {/* SW1 Switch Box */}
                <g transform="translate(18, 22)">
                  <rect width="144" height="168" rx="12" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="72" y="25" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SW1 · dot1q
                  </text>
                  <rect x="12" y="42" width="120" height="44" rx="7" fill="#1e293b" stroke="#f59e0b" />
                  <text x="72" y="59" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                    Default VLAN: 1
                  </text>
                  <text x="72" y="75" textAnchor="middle" className="fill-slate-400 font-mono text-[7.5px]">
                    Non-deletable
                  </text>
                  <rect x="12" y="98" width="120" height="52" rx="7" fill="#064e3b" stroke="#10b981" />
                  <text x="72" y="116" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-bold">
                    Native VLAN: {nativeVlan}
                  </text>
                  <text x="72" y="132" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                    Untagged · Changeable
                  </text>
                  <text x="72" y="143" textAnchor="middle" className="fill-emerald-200 font-mono text-[7.5px]">
                    STP &amp; Control Frames
                  </text>
                </g>

                {/* 4 VLAN Lanes Across the Trunk */}
                {sampleVlans.map((vid, idx) => {
                  const y = 44 + idx * 38;
                  const isNative = vid === nativeVlan;
                  return (
                    <g key={vid}>
                      <line
                        x1="162"
                        y1={y}
                        x2="498"
                        y2={y}
                        stroke={isNative ? '#10b981' : '#4f46e5'}
                        strokeWidth={isNative ? '4' : '2.5'}
                        strokeDasharray={isNative ? undefined : '6 3'}
                        className="transition-all duration-500"
                      />
                      <g transform={`translate(212, ${y - 13})`}>
                        <rect
                          width="236"
                          height="26"
                          rx="7"
                          fill={isNative ? '#ecfdf5' : '#eef2ff'}
                          stroke={isNative ? '#10b981' : '#4f46e5'}
                          strokeWidth={isNative ? '2' : '1.4'}
                        />
                        <text
                          x="12"
                          y="16.5"
                          className={`font-mono text-[9.5px] font-bold ${
                            isNative ? 'fill-emerald-900' : 'fill-indigo-950'
                          }`}
                        >
                          VLAN {vid}
                        </text>
                        <text
                          x="224"
                          y="16.5"
                          textAnchor="end"
                          className={`font-mono text-[8.5px] font-bold ${
                            isNative ? 'fill-emerald-700' : 'fill-indigo-700'
                          }`}
                        >
                          {isNative ? 'UNTAGGED (NATIVE · FAST) ✓' : '802.1Q TAGGED (4B)'}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* SW2 Switch Box */}
                <g transform="translate(498, 22)">
                  <rect width="144" height="168" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="72" y="25" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    SW2 · dot1q
                  </text>
                  <text x="72" y="45" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                    Native VLAN: {nativeVlan}
                  </text>
                  <rect x="14" y="64" width="116" height="44" rx="8" fill="#10b981" />
                  <text x="72" y="83" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    Untagged → VLAN {nativeVlan}
                  </text>
                  <text x="72" y="98" textAnchor="middle" className="fill-white/90 font-mono text-[8px]">
                    Faster L2 Processing
                  </text>
                  <text x="72" y="132" textAnchor="middle" className="fill-indigo-700 font-mono text-[8px] font-semibold">
                    Tagged → Read VID
                  </text>
                  <text x="72" y="148" textAnchor="middle" className="fill-slate-500 font-mono text-[8px]">
                    STP / DTP on Native
                  </text>
                </g>

                {/* Bottom Rule Bar */}
                <g transform="translate(18, 202)">
                  <rect width="624" height="24" rx="6" fill="#0f172a" />
                  <text x="312" y="15.5" textAnchor="middle" className="fill-slate-200 font-mono text-[9px] font-semibold">
                    Control frames (STP BPDUs, negotiation frames) ride the Native VLAN · Change via: switchport trunk native vlan {nativeVlan}
                  </text>
                </g>
              </svg>
            ) : activeQ === 'q1' ? (
              /* INTERVIEW Q1: CAN A PC COMMUNICATE THROUGH A TRUNK PORT? */
              <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
                {/* Access Hosts -> SW1 */}
                <line
                  x1="154"
                  y1="62"
                  x2="254"
                  y2="92"
                  stroke={q1SenderVlan === 1 ? '#10b981' : '#cbd5e1'}
                  strokeWidth={q1SenderVlan === 1 ? '3.5' : '2'}
                />
                <line
                  x1="154"
                  y1="142"
                  x2="254"
                  y2="112"
                  stroke={q1SenderVlan === 10 ? '#e11d48' : '#cbd5e1'}
                  strokeWidth={q1SenderVlan === 10 ? '3.5' : '2'}
                />

                {/* SW1 Trunk Port -> PC */}
                <line
                  x1="396"
                  y1="102"
                  x2="506"
                  y2="102"
                  stroke={q1SenderVlan === 1 ? '#10b981' : '#e11d48'}
                  strokeWidth="4"
                  strokeDasharray={q1SenderVlan === 1 ? undefined : '6 4'}
                />
                <text
                  x="451"
                  y="86"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    q1SenderVlan === 1 ? 'fill-emerald-700' : 'fill-rose-700'
                  }`}
                >
                  {q1SenderVlan === 1 ? 'UNTAGGED (VLAN 1)' : 'TAGGED (VLAN 10)'}
                </text>
                <text x="451" y="119" textAnchor="middle" className="fill-slate-500 font-mono text-[8px]">
                  Trunk Port (dot1q)
                </text>

                {/* Sender VLAN 1 */}
                <g transform="translate(20, 32)">
                  <rect
                    width="134"
                    height="58"
                    rx="10"
                    fill={q1SenderVlan === 1 ? '#ecfdf5' : '#f8fafc'}
                    stroke={q1SenderVlan === 1 ? '#10b981' : '#cbd5e1'}
                    strokeWidth={q1SenderVlan === 1 ? '2.4' : '1.5'}
                  />
                  <text x="67" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                    Host (VLAN 1)
                  </text>
                  <text x="67" y="42" textAnchor="middle" className="fill-emerald-700 font-mono text-[8.5px] font-bold">
                    Native VLAN Traffic
                  </text>
                </g>

                {/* Sender VLAN 10 */}
                <g transform="translate(20, 114)">
                  <rect
                    width="134"
                    height="58"
                    rx="10"
                    fill={q1SenderVlan === 10 ? '#fff1f2' : '#f8fafc'}
                    stroke={q1SenderVlan === 10 ? '#e11d48' : '#cbd5e1'}
                    strokeWidth={q1SenderVlan === 10 ? '2.4' : '1.5'}
                  />
                  <text x="67" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                    Host (VLAN 10)
                  </text>
                  <text x="67" y="42" textAnchor="middle" className="fill-rose-700 font-mono text-[8.5px] font-bold">
                    Non-Native VLAN
                  </text>
                </g>

                {/* SW1 Center */}
                <g transform="translate(254, 52)">
                  <rect width="142" height="100" rx="12" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="71" y="25" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SW1
                  </text>
                  <text x="71" y="44" textAnchor="middle" className="fill-indigo-300 font-mono text-[8.5px]">
                    Access Ports: 1, 10–60
                  </text>
                  <rect x="12" y="58" width="118" height="28" rx="6" fill="#1e293b" />
                  <text x="71" y="75.5" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                    Egress: Trunk (Nat 1)
                  </text>
                </g>

                {/* Target PC on Trunk */}
                <g transform="translate(506, 52)">
                  <rect
                    width="134"
                    height="100"
                    rx="12"
                    fill={q1SenderVlan === 1 ? '#ecfdf5' : '#fff1f2'}
                    stroke={q1SenderVlan === 1 ? '#10b981' : '#e11d48'}
                    strokeWidth="2.4"
                  />
                  <text x="67" y="25" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    PC on Trunk
                  </text>
                  <text x="67" y="44" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    Standard NIC
                  </text>
                  <rect
                    x="12"
                    y="58"
                    width="110"
                    height="26"
                    rx="6"
                    fill={q1SenderVlan === 1 ? '#10b981' : '#e11d48'}
                  />
                  <text x="67" y="74.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {q1SenderVlan === 1 ? 'ACCEPTS VLAN 1 ✓' : 'DROPS TAGGED ✕'}
                  </text>
                </g>

                <g transform="translate(20, 184)">
                  <rect width="620" height="24" rx="6" fill="#0f172a" />
                  <text x="310" y="15.5" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-semibold">
                    Verdict: YES — PC communicates through a trunk port for the untagged Native VLAN (VLAN 1).
                  </text>
                </g>
              </svg>
            ) : activeQ === 'q2' ? (
              /* INTERVIEW Q2: VLAN 10 <-> VLAN 20 OVER UNTAGGED ACCESS UPLINK */
              <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
                {/* Links */}
                <line x1="126" y1="98" x2="174" y2="98" stroke="#10b981" strokeWidth="3.5" />
                <line x1="286" y1="98" x2="374" y2="98" stroke="#10b981" strokeWidth="4.5" />
                <line x1="486" y1="98" x2="534" y2="98" stroke="#10b981" strokeWidth="3.5" />

                {/* Center Untagged Pill */}
                <g transform="translate(292, 62)">
                  <rect width="76" height="22" rx="11" fill="#10b981" />
                  <text x="38" y="14" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                    UNTAGGED →
                  </text>
                </g>
                <text x="330" y="118" textAnchor="middle" className="fill-slate-600 font-mono text-[8.5px] font-bold">
                  Access Uplink (No Tag)
                </text>

                {/* PC1 (VLAN 10) */}
                <g transform="translate(18, 56)">
                  <rect width="108" height="84" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <text x="54" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    PC1
                  </text>
                  <text x="54" y="45" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px] font-bold">
                    VLAN 10
                  </text>
                  <text x="54" y="66" textAnchor="middle" className="fill-slate-500 font-mono text-[8px]">
                    Sends Frame
                  </text>
                </g>

                {/* SW1 */}
                <g transform="translate(174, 48)">
                  <rect width="112" height="100" rx="11" fill="#0f172a" stroke="#10b981" strokeWidth="2.2" />
                  <text x="56" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SW1
                  </text>
                  <text x="56" y="44" textAnchor="middle" className="fill-slate-400 font-mono text-[8.5px]">
                    Uplink Port:
                  </text>
                  <rect x="10" y="56" width="92" height="26" rx="5" fill="#065f46" />
                  <text x="56" y="72.5" textAnchor="middle" className="fill-emerald-200 font-mono text-[8.5px] font-bold">
                    Access VLAN 10
                  </text>
                </g>

                {/* SW2 */}
                <g transform="translate(374, 48)">
                  <rect width="112" height="100" rx="11" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="56" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SW2
                  </text>
                  <text x="56" y="44" textAnchor="middle" className="fill-slate-400 font-mono text-[8.5px]">
                    Uplink Port:
                  </text>
                  <rect x="10" y="56" width="92" height="26" rx="5" fill="#312e81" />
                  <text x="56" y="72.5" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-bold">
                    Access VLAN 20
                  </text>
                </g>

                {/* PC2 (VLAN 20) */}
                <g transform="translate(534, 56)">
                  <rect width="108" height="84" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <text x="54" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    PC2
                  </text>
                  <text x="54" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">
                    VLAN 20
                  </text>
                  <text x="54" y="66" textAnchor="middle" className="fill-emerald-700 font-mono text-[8.5px] font-bold">
                    Receives OK ✓
                  </text>
                </g>

                <g transform="translate(18, 180)">
                  <rect width="624" height="26" rx="6" fill="#0f172a" />
                  <text x="312" y="16.5" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-semibold">
                    Verdict: YES — SW1 sends untagged out VLAN 10; SW2 receives it on VLAN 20 access port as one merged segment.
                  </text>
                </g>
              </svg>
            ) : (
              /* INTERVIEW Q3: VLAN 10 TRUNK WITH 10.1/24 AND 10.2/25 (ANDING CHECK) */
              <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
                {/* Topology Row */}
                <line x1="158" y1="62" x2="226" y2="62" stroke="#10b981" strokeWidth="3.5" />
                <line x1="316" y1="62" x2="344" y2="62" stroke="#4f46e5" strokeWidth="4" />
                <line x1="434" y1="62" x2="502" y2="62" stroke="#10b981" strokeWidth="3.5" />

                <g transform="translate(18, 26)">
                  <rect width="140" height="72" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <text x="70" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                    PC1 (VLAN 10)
                  </text>
                  <text x="70" y="44" textAnchor="middle" className="fill-emerald-700 font-mono text-[10px] font-bold">
                    192.168.10.1 /24
                  </text>
                  <text x="70" y="60" textAnchor="middle" className="fill-slate-500 font-mono text-[8px]">
                    Mask: 255.255.255.0
                  </text>
                </g>

                <g transform="translate(226, 34)">
                  <rect width="90" height="56" rx="9" fill="#0f172a" stroke="#4f46e5" strokeWidth="2" />
                  <text x="45" y="25" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                    SW1
                  </text>
                  <text x="45" y="42" textAnchor="middle" className="fill-indigo-300 font-mono text-[8px]">
                    VLAN 10
                  </text>
                </g>

                <g transform="translate(344, 34)">
                  <rect width="90" height="56" rx="9" fill="#0f172a" stroke="#4f46e5" strokeWidth="2" />
                  <text x="45" y="25" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                    SW2
                  </text>
                  <text x="45" y="42" textAnchor="middle" className="fill-indigo-300 font-mono text-[8px]">
                    VLAN 10
                  </text>
                </g>

                <g transform="translate(502, 26)">
                  <rect width="140" height="72" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <text x="70" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                    PC2 (VLAN 10)
                  </text>
                  <text x="70" y="44" textAnchor="middle" className="fill-indigo-700 font-mono text-[10px] font-bold">
                    192.168.10.2 /25
                  </text>
                  <text x="70" y="60" textAnchor="middle" className="fill-slate-500 font-mono text-[8px]">
                    Mask: 255.255.255.128
                  </text>
                </g>

                {/* Binary ANDing Verification Panels */}
                <g transform="translate(18, 118)">
                  <rect width="302" height="74" rx="10" fill="#0f172a" stroke="#10b981" strokeWidth="1.8" />
                  <text x="14" y="21" className="fill-emerald-400 font-mono text-[9.5px] font-bold">
                    PC1 (/24) checks Destination 192.168.10.2:
                  </text>
                  <text x="14" y="41" className="fill-slate-200 font-mono text-[9px]">
                    192.168.10.2 AND 255.255.255.0 = 192.168.10.0
                  </text>
                  <text x="14" y="60" className="fill-emerald-300 font-mono text-[9px] font-bold">
                    Matches own network 192.168.10.0 → Local L2 ✓
                  </text>
                </g>

                <g transform="translate(340, 118)">
                  <rect width="302" height="74" rx="10" fill="#0f172a" stroke="#4f46e5" strokeWidth="1.8" />
                  <text x="14" y="21" className="fill-indigo-300 font-mono text-[9.5px] font-bold">
                    PC2 (/25) checks Destination 192.168.10.1:
                  </text>
                  <text x="14" y="41" className="fill-slate-200 font-mono text-[9px]">
                    192.168.10.1 AND 255.255.255.128 = 192.168.10.0
                  </text>
                  <text x="14" y="60" className="fill-emerald-300 font-mono text-[9px] font-bold">
                    Matches own network 192.168.10.0 → Local L2 ✓
                  </text>
                </g>

                <g transform="translate(18, 202)">
                  <rect width="624" height="24" rx="6" fill="#ecfdf5" stroke="#10b981" />
                  <text x="312" y="15.5" textAnchor="middle" className="fill-emerald-900 font-mono text-[9px] font-bold">
                    Verdict: YES — Both hosts compute network 192.168.10.0 via ANDing, so they communicate over the VLAN 10 trunk.
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Default VLAN
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            VLAN 1 · Non-deletable
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Native VLAN
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Untagged on dot1q · Changeable
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            Native VLAN Carries
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Negotiation frames &amp; STP BPDUs
          </div>
        </div>
      </div>
    </div>
  );
}
