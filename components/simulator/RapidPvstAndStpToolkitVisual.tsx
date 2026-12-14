'use client';

import React, { useState } from 'react';

type FeatureTab = 'rstp-sync' | 'portfast-bpduguard' | 'root-guard';
type VerifyCmd = 'sh-stp' | 'rstp-roles' | 'toolkit-cli' | 'recovery';

export default function RapidPvstAndStpToolkitVisual() {
  const [tab, setTab] = useState<FeatureTab>('rstp-sync');
  const [portFastOn, setPortFastOn] = useState<boolean>(true);
  const [bpduGuardOn, setBpduGuardOn] = useState<boolean>(true);
  const [rogueSwitchPlugged, setRogueSwitchPlugged] = useState<boolean>(true);
  const [rootGuardOn, setRootGuardOn] = useState<boolean>(true);
  const [superiorBpduSent, setSuperiorBpduSent] = useState<boolean>(true);
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('sh-stp');

  const isRstp = tab === 'rstp-sync';
  const isPortFastTab = tab === 'portfast-bpduguard';
  const isRootGuardTab = tab === 'root-guard';

  // Derived states for PortFast + BPDU Guard tab
  const pfErrDisabled = rogueSwitchPlugged && bpduGuardOn;
  const pfLoopRisk = rogueSwitchPlugged && !bpduGuardOn;

  // Derived states for Root Guard tab
  const rgRootInconsistent = superiorBpduSent && rootGuardOn;
  const rgHijacked = superiorBpduSent && !rootGuardOn;

  const getCaption = (): string => {
    if (isRstp) {
      return 'Rapid PVST+ (IEEE 802.1w): replaces 30–50s timer delays with sub-second Proposal/Agreement handshakes across point-to-point links using Alternate (backup Root) and Backup (shared segment) ports.';
    }
    if (isPortFastTab) {
      if (pfErrDisabled) {
        return 'BPDU Guard Triggered: Rogue switch plugged into PortFast access port Fa0/1 sent a BPDU—SW1 immediately placed Fa0/1 into err-disabled (secure-shutdown) to prevent an unauthorized topology change.';
      }
      if (pfLoopRisk) {
        return 'BPDU Guard Disabled (Risk!): Rogue switch on Fa0/1 sends BPDUs; PortFast automatically disables itself on BPDU receipt, leaving the port open to rogue STP elections or loops.';
      }
      return portFastOn
        ? 'PortFast Enabled (Host Connected): Fa0/1 skips the 30-second Listening/Learning delay and jumps directly to Forwarding so PC1 gets DHCP immediately.'
        : 'PortFast Disabled: PC1 waits ~30 seconds (Listening 15s + Learning 15s) before Fa0/1 enters Forwarding—which can cause DHCP requests to time out.';
    }
    if (rgRootInconsistent) {
      return 'Root Guard Enforced (root-inconsistent): SW3 sent a superior BPDU claiming a lower Bridge ID (24576), so SW1 put Gi0/2 into Root-Inconsistent (blocking) state—auto-recovers once superior BPDUs stop.';
    }
    if (rgHijacked) {
      return 'Root Guard Disabled (Root Hijacked!): Without Root Guard on Gi0/2, SW3’s superior BPDU (Priority 24576) overthrows SW1 and hijacks the Root Bridge role across the network.';
    }
    return 'Root Guard Armed (Normal): Gi0/2 forwards normally while SW3 sends inferior BPDUs; Root Guard continuously monitors incoming BPDUs to protect SW1’s Root Bridge position.';
  };

  const bannerClasses =
    (isPortFastTab && (pfErrDisabled || pfLoopRisk)) ||
    (isRootGuardTab && (rgRootInconsistent || rgHijacked))
      ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
      : isPortFastTab && !portFastOn
      ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
      : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses =
    (isPortFastTab && (pfErrDisabled || pfLoopRisk)) ||
    (isRootGuardTab && (rgRootInconsistent || rgHijacked))
      ? 'animate-pulse bg-rose-600'
      : isPortFastTab && !portFastOn
      ? 'animate-pulse bg-amber-600'
      : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Spanning Tree · 802.1w &amp; Toolkit
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Rapid PVST+ (RSTP), PortFast, BPDU Guard &amp; Root Guard
            </h3>
          </div>

          {/* Primary Feature Switcher */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('rstp-sync')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isRstp
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Rapid PVST+ (802.1w)
            </button>
            <button
              type="button"
              onClick={() => setTab('portfast-bpduguard')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isPortFastTab
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              PortFast &amp; BPDU Guard
            </button>
            <button
              type="button"
              onClick={() => setTab('root-guard')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isRootGuardTab
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Root Guard
            </button>
          </div>
        </div>

        {/* Context-Sensitive Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {isRstp && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-slate-800">
                3 States: Discarding · Learning · Forwarding (Sub-second Sync)
              </span>
              <span className="rounded-md bg-emerald-100 px-2.5 py-1 font-mono text-xs font-bold text-emerald-950">
                Alternate Port = Backup RP · Backup Port = Shared Hub DP
              </span>
            </div>
          )}

          {isPortFastTab && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPortFastOn((v) => !v)}
                  className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    portFastOn
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                      : 'border-amber-400 bg-amber-50 text-amber-950'
                  }`}
                >
                  PortFast (Fa0/1): {portFastOn ? 'ON (0s Delay) ✓' : 'OFF (30s Delay)'}
                </button>

                <button
                  type="button"
                  onClick={() => setBpduGuardOn((v) => !v)}
                  className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    bpduGuardOn
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-950'
                      : 'border-rose-300 bg-rose-50 text-rose-950'
                  }`}
                >
                  BPDU Guard: {bpduGuardOn ? 'ENABLED ✓' : 'DISABLED !'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setRogueSwitchPlugged((v) => !v)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors ${
                  rogueSwitchPlugged
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {rogueSwitchPlugged
                  ? 'Unplug Rogue Switch (Restore Host)'
                  : '⚡ Plug Rogue Switch Into Fa0/1'}
              </button>
            </>
          )}

          {isRootGuardTab && (
            <>
              <button
                type="button"
                onClick={() => setRootGuardOn((v) => !v)}
                className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  rootGuardOn
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                    : 'border-rose-300 bg-rose-50 text-rose-950'
                }`}
              >
                Root Guard (Gi0/2): {rootGuardOn ? 'ENABLED ✓' : 'DISABLED !'}
              </button>

              <button
                type="button"
                onClick={() => setSuperiorBpduSent((v) => !v)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors ${
                  superiorBpduSent
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {superiorBpduSent
                  ? 'Stop Superior BPDUs (Auto-Recover)'
                  : '⚡ Send Superior BPDU (Prio 24576)'}
              </button>
            </>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {isRstp && (
              /* TAB 1: RAPID PVST+ (802.1w) PORT ROLES & PROPOSAL/AGREEMENT */
              <svg viewBox="0 0 660 282" className="h-auto w-full select-none">
                {/* SW1 Root Bridge (Top Center) */}
                <g transform="translate(215, 10)">
                  <rect width="230" height="58" rx="11" fill="#0f172a" stroke="#10b981" strokeWidth="2.5" />
                  <text x="115" y="21" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                    SW1 · Root Bridge (Rapid PVST+)
                  </text>
                  <text x="115" y="38" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                    Sends BPDUs every 2s · Proposal/Agreement Sync
                  </text>
                </g>

                {/* Link SW1 <-> SW2 */}
                <line x1="255" y1="68" x2="155" y2="128" stroke="#059669" strokeWidth="4" />
                <rect x="210" y="74" width="34" height="17" rx="4" fill="#059669" />
                <text x="227" y="85.5" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">DP</text>
                <rect x="148" y="106" width="34" height="17" rx="4" fill="#4f46e5" />
                <text x="165" y="117.5" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">RP</text>

                {/* Link SW1 <-> SW3 */}
                <line x1="405" y1="68" x2="505" y2="128" stroke="#059669" strokeWidth="4" />
                <rect x="416" y="74" width="34" height="17" rx="4" fill="#059669" />
                <text x="433" y="85.5" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">DP</text>
                <rect x="478" y="106" width="34" height="17" rx="4" fill="#4f46e5" />
                <text x="495" y="117.5" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">RP</text>

                {/* Link SW2 <-> SW3 (Alternate Port Demo) */}
                <line x1="230" y1="154" x2="430" y2="154" stroke="#d97706" strokeWidth="3.5" strokeDasharray="6 4" />
                <rect x="238" y="132" width="34" height="17" rx="4" fill="#059669" />
                <text x="255" y="143.5" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">DP</text>
                <rect x="366" y="132" width="56" height="17" rx="4" fill="#d97706" />
                <text x="394" y="143.5" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">ALT (DISC)</text>

                {/* SW2 (Left) */}
                <g transform="translate(36, 128)">
                  <rect width="194" height="54" rx="10" fill="#0f172a" stroke="#4f46e5" strokeWidth="2" />
                  <text x="97" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                    SW2 (Designated Switch)
                  </text>
                  <text x="97" y="38" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-semibold">
                    P2p Link Type (Full-Duplex) ✓
                  </text>
                </g>

                {/* SW3 (Right) + Shared Hub Backup Port Demo */}
                <g transform="translate(430, 128)">
                  <rect width="194" height="54" rx="10" fill="#0f172a" stroke="#d97706" strokeWidth="2" />
                  <text x="97" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                    SW3 (Alternate &amp; Backup)
                  </text>
                  <text x="97" y="38" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-semibold">
                    ALT replaces RP immediately on fail!
                  </text>
                </g>

                {/* Shared Hub Segment under SW3 illustrating Backup Port */}
                <line x1="490" y1="182" x2="490" y2="210" stroke="#059669" strokeWidth="3" />
                <line x1="564" y1="182" x2="564" y2="210" stroke="#0284c7" strokeWidth="3" strokeDasharray="4 3" />
                <rect x="466" y="187" width="48" height="15" rx="4" fill="#059669" />
                <text x="490" y="197.5" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">DP (FWD)</text>
                <rect x="540" y="187" width="48" height="15" rx="4" fill="#0284c7" />
                <text x="564" y="197.5" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">BKUP (DISC)</text>
                <rect x="458" y="210" width="138" height="22" rx="6" fill="#1e293b" />
                <text x="527" y="224" textAnchor="middle" className="fill-sky-200 font-mono text-[7.5px] font-bold">
                  Shared Hub (Two SW3 Ports)
                </text>

                {/* Classic 802.1D (5 States) vs Rapid PVST+ (3 States) Mapping Box */}
                <g transform="translate(36, 196)">
                  <rect width="404" height="74" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
                  <text x="14" y="19" className="fill-amber-300 font-mono text-[9px] font-bold">
                    STATE CONSOLIDATION: 802.1D (5 STATES) → 802.1w (3 STATES)
                  </text>
                  <text x="14" y="37" className="fill-slate-200 font-mono text-[8.5px]">
                    • Disabled + Blocking + Listening  →  <tspan className="fill-rose-300 font-bold">Discarding</tspan> (No MACs, No Data)
                  </text>
                  <text x="14" y="51" className="fill-slate-200 font-mono text-[8.5px]">
                    • Learning                         →  <tspan className="fill-sky-300 font-bold">Learning</tspan> (Learns MACs, No Data)
                  </text>
                  <text x="14" y="65" className="fill-slate-200 font-mono text-[8.5px]">
                    • Forwarding                       →  <tspan className="fill-emerald-300 font-bold">Forwarding</tspan> (Normal Traffic ✓)
                  </text>
                </g>
              </svg>
            )}

            {isPortFastTab && (
              /* TAB 2: PORTFAST & BPDU GUARD ON ACCESS PORT Fa0/1 */
              <svg viewBox="0 0 660 270" className="h-auto w-full select-none">
                {/* SW1 Access Switch (Top) */}
                <g transform="translate(60, 14)">
                  <rect
                    width="540"
                    height="92"
                    rx="12"
                    fill="#0f172a"
                    stroke={pfErrDisabled ? '#e11d48' : pfLoopRisk ? '#d97706' : '#059669'}
                    strokeWidth="2.5"
                  />
                  <text x="20" y="24" className="fill-white font-mono text-[10.5px] font-bold">
                    SW1 · Access Interface FastEthernet0/1
                  </text>
                  <rect
                    x="372"
                    y="10"
                    width="152"
                    height="22"
                    rx="6"
                    fill={pfErrDisabled ? '#9f1239' : portFastOn ? '#065f46' : '#78350f'}
                  />
                  <text x="448" y="24" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {pfErrDisabled
                      ? 'ERR-DISABLED ✕'
                      : portFastOn
                      ? 'FWD IMMEDIATELY (0s)'
                      : '30s STP TIMER WAIT'}
                  </text>

                  <g transform="translate(18, 42)">
                    <rect width="244" height="36" rx="7" fill="#1e293b" stroke="#34d399" />
                    <text x="122" y="15" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                      spanning-tree portfast: {portFastOn ? 'ENABLED ✓' : 'DISABLED'}
                    </text>
                    <text x="122" y="28" textAnchor="middle" className="fill-slate-100 font-mono text-[7.5px]">
                      {portFastOn
                        ? 'Bypasses Listening & Learning on edge ports'
                        : 'Waits 15s Listening + 15s Learning'}
                    </text>
                  </g>

                  <g transform="translate(278, 42)">
                    <rect
                      width="244"
                      height="36"
                      rx="7"
                      fill="#1e293b"
                      stroke={bpduGuardOn ? '#818cf8' : '#fb7185'}
                    />
                    <text x="122" y="15" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-bold">
                      bpduguard: {bpduGuardOn ? 'ENABLED ✓' : 'DISABLED !'}
                    </text>
                    <text x="122" y="28" textAnchor="middle" className="fill-slate-100 font-mono text-[7.5px]">
                      {bpduGuardOn
                        ? 'Any inbound BPDU → err-disabled'
                        : 'No err-disable protection on BPDU'}
                    </text>
                  </g>
                </g>

                {/* Wire from SW1 Fa0/1 to Edge Device */}
                <line
                  x1="330"
                  y1="106"
                  x2="330"
                  y2="164"
                  stroke={pfErrDisabled ? '#e11d48' : pfLoopRisk ? '#d97706' : '#059669'}
                  strokeWidth="4.5"
                  strokeDasharray={pfErrDisabled ? '6 5' : undefined}
                />
                <rect
                  x="220"
                  y="122"
                  width="220"
                  height="22"
                  rx="11"
                  fill={pfErrDisabled ? '#e11d48' : pfLoopRisk ? '#d97706' : '#059669'}
                />
                <text x="330" y="136" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {rogueSwitchPlugged
                    ? pfErrDisabled
                      ? '▲ INBOUND BPDU → PORT SHUT DOWN ✕'
                      : '▲ ROGUE BPDU ACCEPTED (RISK!) !'
                    : 'NO BPDUs SENT (END HOST) ✓'}
                </text>

                {/* Connected Device Card (Bottom Center) */}
                <g transform="translate(175, 164)">
                  <rect
                    width="310"
                    height="62"
                    rx="11"
                    fill={rogueSwitchPlugged ? '#fff1f2' : '#ecfdf5'}
                    stroke={rogueSwitchPlugged ? '#e11d48' : '#059669'}
                    strokeWidth="2.2"
                  />
                  <text x="155" y="21" textAnchor="middle" className="fill-slate-900 font-mono text-[10px] font-bold">
                    {rogueSwitchPlugged
                      ? 'Unauthorized Rogue Switch on Fa0/1'
                      : 'Authorized End Host (PC1 / Server)'}
                  </text>
                  <text
                    x="155"
                    y="38"
                    textAnchor="middle"
                    className={`font-mono text-[8.5px] font-bold ${
                      rogueSwitchPlugged ? 'fill-rose-800' : 'fill-emerald-900'
                    }`}
                  >
                    {rogueSwitchPlugged
                      ? 'Transmits STP BPDUs into access port!'
                      : 'End hosts never generate STP BPDUs'}
                  </text>
                  <text x="155" y="52" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px]">
                    {pfErrDisabled
                      ? 'Fix: Unplug rogue switch → run "shutdown" then "no shutdown"'
                      : 'Never enable PortFast on switch-to-switch trunks'}
                  </text>
                </g>

                {/* Rule Footer */}
                <g transform="translate(60, 236)">
                  <rect width="540" height="26" rx="7" fill="#0f172a" />
                  <text x="270" y="16.5" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                    Best Practice: Always pair PortFast with BPDU Guard on all host-facing access ports.
                  </text>
                </g>
              </svg>
            )}

            {isRootGuardTab && (
              /* TAB 3: ROOT GUARD PROTECTING ROOT BRIDGE SW1 */
              <svg viewBox="0 0 660 270" className="h-auto w-full select-none">
                {/* SW1 Designated Root Bridge (Top Center) */}
                <g transform="translate(170, 12)">
                  <rect
                    width="320"
                    height="78"
                    rx="12"
                    fill="#0f172a"
                    stroke={rgHijacked ? '#e11d48' : '#10b981'}
                    strokeWidth="2.5"
                  />
                  <text x="160" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                    SW1 · Intended Root Bridge (Priority 28672)
                  </text>
                  <text
                    x="160"
                    y="40"
                    textAnchor="middle"
                    className={`font-mono text-[8.5px] font-bold ${
                      rgHijacked ? 'fill-rose-300' : 'fill-emerald-300'
                    }`}
                  >
                    {rgHijacked
                      ? 'STATUS: LOST ROOT ROLE TO SW3 !'
                      : 'STATUS: ROOT BRIDGE PROTECTED ✓'}
                  </text>
                  <text x="160" y="58" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-semibold">
                    Gi0/2 Config: {rootGuardOn ? 'spanning-tree guard root (ACTIVE)' : 'Root Guard OFF'}
                  </text>
                </g>

                {/* Left Link: SW1 <-> Legitimate SW2 */}
                <line x1="230" y1="90" x2="155" y2="154" stroke="#059669" strokeWidth="4" />
                <text x="172" y="118" textAnchor="end" className="fill-emerald-900 font-mono text-[8px] font-bold">
                  Gi0/1: DP (FWD ✓)
                </text>

                {/* Right Link: SW1 <-> SW3 (Monitored by Root Guard) */}
                <line
                  x1="430"
                  y1="90"
                  x2="505"
                  y2="154"
                  stroke={rgRootInconsistent ? '#d97706' : rgHijacked ? '#e11d48' : '#059669'}
                  strokeWidth="4.2"
                  strokeDasharray={rgRootInconsistent ? '6 5' : undefined}
                />
                <rect
                  x="432"
                  y="108"
                  width="174"
                  height="20"
                  rx="6"
                  fill={rgRootInconsistent ? '#d97706' : rgHijacked ? '#e11d48' : '#059669'}
                />
                <text x="519" y="121" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  {rgRootInconsistent
                    ? 'Gi0/2: ROOT-INCONSISTENT !'
                    : rgHijacked
                    ? 'Gi0/2: RP (HIJACKED) ✕'
                    : 'Gi0/2: DP (FWD ✓)'}
                </text>

                {/* Legitimate Downstream Switch SW2 (Bottom Left) */}
                <g transform="translate(46, 154)">
                  <rect width="230" height="68" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
                  <text x="115" y="21" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                    SW2 (Access Switch)
                  </text>
                  <text x="115" y="38" textAnchor="middle" className="fill-emerald-900 font-mono text-[8.5px] font-bold">
                    Priority: 32768 (Inferior BPDU)
                  </text>
                  <text x="115" y="54" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px]">
                    Accepts SW1 as Root Bridge ✓
                  </text>
                </g>

                {/* Rogue / Misconfigured Switch SW3 (Bottom Right) */}
                <g transform="translate(384, 154)">
                  <rect
                    width="230"
                    height="68"
                    rx="10"
                    fill={superiorBpduSent ? '#fff1f2' : '#f8fafc'}
                    stroke={superiorBpduSent ? '#e11d48' : '#cbd5e1'}
                    strokeWidth="2.2"
                  />
                  <text x="115" y="21" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                    SW3 (Downstream / Rogue)
                  </text>
                  <text
                    x="115"
                    y="38"
                    textAnchor="middle"
                    className={`font-mono text-[8.5px] font-bold ${
                      superiorBpduSent ? 'fill-rose-800' : 'fill-slate-800'
                    }`}
                  >
                    {superiorBpduSent
                      ? 'Priority: 24576 (SUPERIOR BPDU!)'
                      : 'Priority: 32768 (Normal BPDU)'}
                  </text>
                  <text x="115" y="54" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px]">
                    {rgRootInconsistent
                      ? 'Blocked until superior BPDUs cease'
                      : 'Configure Root Guard on DP ports'}
                  </text>
                </g>

                {/* Rule Footer */}
                <g transform="translate(46, 234)">
                  <rect width="568" height="26" rx="7" fill="#0f172a" />
                  <text x="284" y="16.5" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                    Root Guard blocks superior BPDUs (root-inconsistent) and auto-recovers without manual shutdown/no shutdown.
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Synced IOS Configuration & Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS Configuration Block */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Cisco IOS Rapid PVST+ &amp; STP Toolkit CLI</span>
            <span className="text-emerald-300">802.1w</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! 1. Enable Rapid PVST+ globally</div>
            <div className="font-bold text-emerald-300">(conf)# spanning-tree mode rapid-pvst</div>

            <div className="pt-1 text-amber-300">
              ! 2. PortFast + BPDU Guard on host access ports
            </div>
            <div className="text-indigo-300">(conf)# interface FastEthernet0/1</div>
            <div className="text-slate-200">(conf-if)# switchport mode access</div>
            <div className={portFastOn ? 'text-sky-300' : 'text-rose-300 line-through'}>
              (conf-if)# spanning-tree portfast
            </div>
            <div className={bpduGuardOn ? 'font-bold text-indigo-200' : 'text-rose-300 line-through'}>
              (conf-if)# spanning-tree bpduguard enable
            </div>

            <div className="pt-1 text-amber-300">
              ! 3. Root Guard on Designated Ports facing downstream switches
            </div>
            <div className="text-indigo-300">(conf)# interface GigabitEthernet0/2</div>
            <div className={rootGuardOn ? 'font-bold text-emerald-300' : 'text-rose-300 line-through'}>
              (conf-if)# spanning-tree guard root
            </div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Recovery
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-stp', label: 'show spanning-tree' },
                  { id: 'rstp-roles', label: 'RSTP Roles' },
                  { id: 'toolkit-cli', label: 'Global Defaults' },
                  { id: 'recovery', label: 'Recovery' },
                ] as { id: VerifyCmd; label: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setVerifyCmd(c.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                    verifyCmd === c.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-100">
            {verifyCmd === 'sh-stp' && (
              <div className="space-y-0.5">
                <div className="text-slate-200">SW1# show spanning-tree vlan 10</div>
                <div className="text-emerald-300">Spanning tree enabled protocol rstp</div>
                <div className="text-slate-300">
                  Interface        Role Sts Cost      Prio.Nbr Type
                </div>
                <div className={pfErrDisabled ? 'font-bold text-rose-300' : 'text-sky-300'}>
                  Fa0/1            Desg {pfErrDisabled ? 'ERR ' : 'FWD '}19        128.1    P2p {portFastOn ? 'Edge' : ''}
                </div>
                <div className={rgRootInconsistent ? 'font-bold text-amber-300' : 'text-emerald-300'}>
                  Gi0/2            Desg {rgRootInconsistent ? 'BKN*' : 'FWD '}4         128.26   P2p {rgRootInconsistent ? '*ROOT_Inc' : ''}
                </div>
              </div>
            )}

            {verifyCmd === 'rstp-roles' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • Root Port (RP)       → Best path to Root Bridge (Forwarding)
                </div>
                <div className="text-sky-300">
                  • Designated Port (DP) → Best port per LAN segment (Forwarding)
                </div>
                <div className="text-amber-300">
                  • Alternate Port       → Backup path to Root via another switch (Discarding)
                </div>
                <div className="text-indigo-200">
                  • Backup Port          → Redundant port on a shared hub segment (Discarding)
                </div>
              </div>
            )}

            {verifyCmd === 'toolkit-cli' && (
              <div className="space-y-1">
                <div className="text-amber-300">
                  ! Enable PortFast + BPDU Guard on all access ports globally:
                </div>
                <div className="text-emerald-300">
                  (conf)# spanning-tree portfast default
                </div>
                <div className="text-sky-300">
                  (conf)# spanning-tree portfast bpduguard default
                </div>
                <div className="text-slate-200">
                  ! Verify: SW1# show spanning-tree summary
                </div>
              </div>
            )}

            {verifyCmd === 'recovery' && (
              <div className="space-y-1">
                <div className="text-rose-300">
                  • BPDU Guard Violation  → Enters err-disabled; needs &quot;shut&quot; + &quot;no shut&quot; (or errdisable recovery).
                </div>
                <div className="text-emerald-300">
                  • Root Guard Violation  → Enters root-inconsistent (BKN*); auto-recovers once superior BPDUs stop.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Rapid PVST+ (802.1w)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            3 States · Sub-second P2p sync
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            PortFast
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Skips 30s delay on host access ports
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            BPDU Guard
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Err-disables PortFast port on BPDU
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Root Guard
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Blocks superior BPDUs (auto-recovers)
          </div>
        </div>
      </div>
    </div>
  );
}
