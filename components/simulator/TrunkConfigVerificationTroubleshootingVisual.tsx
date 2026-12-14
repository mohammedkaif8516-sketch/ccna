'use client';

import React, { useState } from 'react';

type TabMode = 'config' | 'troubleshoot';
type EncapMode = 'dot1q' | 'isl';
type VerifyCmd =
  | 'show-int-trunk'
  | 'show-run-int'
  | 'show-int-status'
  | 'show-vlan'
  | 'show-ip-int-br'
  | 'show-int-f00'
  | 'show-log';

type FaultId = 'ok' | 'l1' | 'duplex' | 'allowed' | 'native' | 'encap';

interface FaultScenario {
  id: FaultId;
  label: string;
  checkName: string;
  sw1Val: string;
  sw2Val: string;
  severity: 'ok' | 'warn' | 'fail';
  linkStatus: string;
  caption: string;
  logHint: string;
}

const SAMPLE_VLANS = [10, 20, 30, 40, 50];

const FAULT_SCENARIOS: FaultScenario[] = [
  {
    id: 'ok',
    label: 'All Match ✓',
    checkName: 'All 5 Trunk Conditions',
    sw1Val: 'Up · 100/Full · dot1q · Nat 1 · 10-50',
    sw2Val: 'Up · 100/Full · dot1q · Nat 1 · 10-50',
    severity: 'ok',
    linkStatus: 'TRUNK UP ✓',
    caption:
      'Healthy Trunk: L1 transceiver, speed/duplex, encapsulation, native VLAN, and allowed VLANs all match on both ends.',
    logHint: 'SW1# show interface trunk  →  Fa0/0  on  802.1q  trunking  1',
  },
  {
    id: 'l1',
    label: 'L1 / Transceiver',
    checkName: 'L1 Status (Transceiver)',
    sw1Val: 'Fa0/0: down / down',
    sw2Val: 'Transceiver / Cable Fault',
    severity: 'fail',
    linkStatus: 'LINE DOWN ✕',
    caption:
      'L1 Fault: physical cable or transceiver is down—check Layer 1 status first before troubleshooting trunk parameters.',
    logHint: '%LINK-3-UPDOWN: Interface FastEthernet0/0, changed state to down',
  },
  {
    id: 'duplex',
    label: 'Speed / Duplex',
    checkName: 'Speed & Duplex',
    sw1Val: '100 Mbps / Full-Duplex',
    sw2Val: '100 Mbps / Half-Duplex',
    severity: 'warn',
    linkStatus: 'DEGRADED / ERRORS !',
    caption:
      'Speed/Duplex Mismatch: late collisions and CRC errors spike across the trunk—verify matching speed and duplex on both ends.',
    logHint: '%CDP-4-DUPLEX_MISMATCH: duplex mismatch discovered on FastEthernet0/0',
  },
  {
    id: 'allowed',
    label: 'Allowed VLANs',
    checkName: 'Allowed VLAN List',
    sw1Val: 'Allowed: 10, 20, 30',
    sw2Val: 'Allowed: 10, 20 (30 pruned)',
    severity: 'warn',
    linkStatus: 'VLAN 30 DROPPED !',
    caption:
      'Allowed VLAN Mismatch: trunk stays up for VLANs 10 & 20, but SW2 silently drops VLAN 30 traffic because it is pruned.',
    logHint: 'SW2# show interface trunk  →  Vlans allowed on trunk: 10,20',
  },
  {
    id: 'native',
    label: 'Native VLAN',
    checkName: 'Native VLAN ID',
    sw1Val: 'Native VLAN 1',
    sw2Val: 'Native VLAN 10',
    severity: 'warn',
    linkStatus: 'NATIVE MISMATCH !',
    caption:
      'Native VLAN Mismatch: untagged frames from SW1 VLAN 1 leak into SW2 VLAN 10, triggering CDP/STP mismatch warnings.',
    logHint: '%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on Fa0/0 (1) with SW2 (10)',
  },
  {
    id: 'encap',
    label: 'Encapsulation',
    checkName: 'Trunk Encapsulation',
    sw1Val: '802.1Q (dot1q)',
    sw2Val: 'ISL',
    severity: 'fail',
    linkStatus: 'TRUNK BROKEN ✕',
    caption:
      'Encapsulation Mismatch: SW1 tags frames with 802.1Q while SW2 expects ISL—both switches must use the same encapsulation protocol.',
    logHint: 'SW1# show interface f0/0 switchport  →  Operational Trunking Encapsulation mismatch',
  },
];

export default function TrunkConfigVerificationTroubleshootingVisual() {
  const [tab, setTab] = useState<TabMode>('config');
  const [encap, setEncap] = useState<EncapMode>('dot1q');
  const [isDefaultAll, setIsDefaultAll] = useState<boolean>(true);
  const [allowedVlans, setAllowedVlans] = useState<number[]>(SAMPLE_VLANS);
  const [lastAllowedCmd, setLastAllowedCmd] = useState<string>(
    '! Default: all VLANs allowed on trunk'
  );
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('show-int-trunk');
  const [faultId, setFaultId] = useState<FaultId>('native');

  const applyPresetAll = () => {
    setIsDefaultAll(true);
    setAllowedVlans(SAMPLE_VLANS);
    setLastAllowedCmd('! Default: all VLANs allowed on trunk');
  };

  const applyOnly10 = () => {
    setIsDefaultAll(false);
    setAllowedVlans([10]);
    setLastAllowedCmd('# switchport trunk allowed vlan 10');
  };

  const applyRange102030 = () => {
    setIsDefaultAll(false);
    setAllowedVlans([10, 20, 30]);
    setLastAllowedCmd('# switchport trunk allowed vlan 10,20,30-35');
  };

  const applyAdd50 = () => {
    setIsDefaultAll(false);
    setAllowedVlans((prev) =>
      prev.includes(50) ? prev : [...prev, 50].sort((a, b) => a - b)
    );
    setLastAllowedCmd('# switchport trunk allowed vlan add 50');
  };

  const applyRemove40 = () => {
    setIsDefaultAll(false);
    setAllowedVlans((prev) => prev.filter((v) => v !== 40));
    setLastAllowedCmd('# switchport trunk allowed vlan remove 40');
  };

  const applyNone = () => {
    setIsDefaultAll(false);
    setAllowedVlans([]);
    setLastAllowedCmd('# switchport trunk allowed vlan none');
  };

  const allowedDisplay = isDefaultAll
    ? '1-4094 (All)'
    : allowedVlans.length === 0
    ? 'none'
    : allowedVlans.join(',');

  const activeFault =
    FAULT_SCENARIOS.find((f) => f.id === faultId) ?? FAULT_SCENARIOS[0];

  const faultHex =
    activeFault.severity === 'ok'
      ? '#10b981'
      : activeFault.severity === 'warn'
      ? '#d97706'
      : '#e11d48';

  const getCaption = (): string => {
    if (tab === 'troubleshoot') {
      return activeFault.caption;
    }
    if (allowedVlans.length === 0) {
      return 'VLAN Pruning (allowed vlan none): all VLANs are filtered out on f0/0—use "add <vlan>" to permit specific VLANs.';
    }
    if (isDefaultAll) {
      return `Trunk f0/0 (${encap.toUpperCase()}): by default all VLANs are allowed across the trunk; use "allowed vlan" commands to prune unnecessary VLANs.`;
    }
    return `VLAN Pruning Active (${encap.toUpperCase()}): only VLANs [${allowedVlans.join(', ')}] pass across trunk f0/0; unlisted VLANs are filtered out.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Trunking · Config &amp; Debug
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Trunk Configuration, Allowed VLAN Pruning &amp; Troubleshooting
            </h3>
          </div>

          {/* Primary Tab Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('config')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'config'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Config &amp; VLAN Pruning
            </button>
            <button
              type="button"
              onClick={() => setTab('troubleshoot')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'troubleshoot'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              5-Point Checklist
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3">
          {tab === 'config' ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Allowed VLANs:</span>
                <button
                  type="button"
                  onClick={applyPresetAll}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    isDefaultAll
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  All (Default)
                </button>
                <button
                  type="button"
                  onClick={applyOnly10}
                  className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                >
                  vlan 10
                </button>
                <button
                  type="button"
                  onClick={applyRange102030}
                  className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                >
                  10,20,30-35
                </button>
                <button
                  type="button"
                  onClick={applyAdd50}
                  className="rounded-md bg-indigo-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200 hover:bg-indigo-100"
                >
                  + add 50
                </button>
                <button
                  type="button"
                  onClick={applyRemove40}
                  className="rounded-md bg-amber-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-900 ring-1 ring-inset ring-amber-200 hover:bg-amber-100"
                >
                  − remove 40
                </button>
                <button
                  type="button"
                  onClick={applyNone}
                  className="rounded-md bg-rose-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-800 ring-1 ring-inset ring-rose-200 hover:bg-rose-100"
                >
                  none
                </button>
              </div>

              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setEncap('dot1q')}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${
                    encap === 'dot1q'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  dot1q
                </button>
                <button
                  type="button"
                  onClick={() => setEncap('isl')}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${
                    encap === 'isl'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  isl
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-semibold text-slate-500">Test Condition:</span>
              {FAULT_SCENARIOS.map((sc) => {
                const isSel = faultId === sc.id;
                const activeBg =
                  sc.severity === 'ok'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : sc.severity === 'warn'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-rose-600 text-white shadow-sm';
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setFaultId(sc.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      isSel ? activeBg : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {sc.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            tab === 'troubleshoot'
              ? activeFault.severity === 'ok'
                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                : activeFault.severity === 'warn'
                ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
                : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : allowedVlans.length === 0
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              tab === 'troubleshoot'
                ? activeFault.severity === 'ok'
                  ? 'bg-emerald-500'
                  : activeFault.severity === 'warn'
                  ? 'animate-pulse bg-amber-500'
                  : 'animate-pulse bg-rose-500'
                : allowedVlans.length === 0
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
            {tab === 'config' ? (
              /* TAB 1: TRUNK ALLOWED VLAN PRUNING GATE */
              <svg viewBox="0 0 660 230" className="h-auto w-full select-none">
                {/* SW1 Switch Box (Left) */}
                <g transform="translate(18, 22)">
                  <rect width="144" height="176" rx="12" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="72" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SW1 · f0/0
                  </text>
                  <text x="72" y="40" textAnchor="middle" className="fill-indigo-300 font-mono text-[8.5px]">
                    mode trunk ({encap})
                  </text>
                  <rect x="12" y="54" width="120" height="22" rx="5" fill="#1e293b" />
                  <text x="72" y="68" textAnchor="middle" className="fill-slate-300 font-mono text-[8px] font-bold">
                    Step 1: Encap ({encap})
                  </text>
                  <rect x="12" y="84" width="120" height="22" rx="5" fill="#1e293b" />
                  <text x="72" y="98" textAnchor="middle" className="fill-slate-300 font-mono text-[8px] font-bold">
                    Step 2: mode trunk
                  </text>
                  <rect x="12" y="114" width="120" height="22" rx="5" fill="#065f46" />
                  <text x="72" y="128" textAnchor="middle" className="fill-emerald-200 font-mono text-[8px] font-bold">
                    Step 3: allowed vlan
                  </text>
                  <text x="72" y="160" textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
                    Native VLAN: 1
                  </text>
                </g>

                {/* 5 VLAN Lanes Crossing the Trunk Filter */}
                {SAMPLE_VLANS.map((vid, idx) => {
                  const y = 38 + idx * 33;
                  const permitted = allowedVlans.includes(vid);
                  return (
                    <g key={vid}>
                      {/* Ingress line from SW1 to Filter Gate */}
                      <line
                        x1="162"
                        y1={y}
                        x2="264"
                        y2={y}
                        stroke={permitted ? '#10b981' : '#cbd5e1'}
                        strokeWidth={permitted ? '3' : '2'}
                      />
                      {/* Egress line from Filter Gate to SW2 */}
                      <line
                        x1="396"
                        y1={y}
                        x2="498"
                        y2={y}
                        stroke={permitted ? '#10b981' : '#e11d48'}
                        strokeWidth={permitted ? '3' : '2'}
                        strokeDasharray={permitted ? undefined : '4 4'}
                      />
                      {/* VLAN Gate Pill */}
                      <g transform={`translate(264, ${y - 12})`}>
                        <rect
                          width="132"
                          height="24"
                          rx="6"
                          fill={permitted ? '#ecfdf5' : '#fff1f2'}
                          stroke={permitted ? '#10b981' : '#e11d48'}
                          strokeWidth="1.6"
                        />
                        <text
                          x="12"
                          y="15"
                          className={`font-mono text-[9.5px] font-bold ${
                            permitted ? 'fill-emerald-900' : 'fill-rose-800'
                          }`}
                        >
                          VLAN {vid}
                        </text>
                        <text
                          x="120"
                          y="15"
                          textAnchor="end"
                          className={`font-mono text-[8.5px] font-bold ${
                            permitted ? 'fill-emerald-700' : 'fill-rose-600'
                          }`}
                        >
                          {permitted ? 'ALLOWED ✓' : 'PRUNED ✕'}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* SW2 Switch Box (Right) */}
                <g transform="translate(498, 22)">
                  <rect width="144" height="176" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="72" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    SW2 · f0/0
                  </text>
                  <text x="72" y="40" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px]">
                    Receives Tagged
                  </text>
                  <rect
                    x="14"
                    y="62"
                    width="116"
                    height="50"
                    rx="8"
                    fill={allowedVlans.length > 0 ? '#10b981' : '#e11d48'}
                  />
                  <text x="72" y="82" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {allowedVlans.length} / {SAMPLE_VLANS.length} Sample VLANs
                  </text>
                  <text x="72" y="98" textAnchor="middle" className="fill-white/90 font-mono text-[8.5px]">
                    {allowedDisplay}
                  </text>
                  <text x="72" y="142" textAnchor="middle" className="fill-slate-500 font-mono text-[8px]">
                    Match allowed list
                  </text>
                  <text x="72" y="156" textAnchor="middle" className="fill-slate-500 font-mono text-[8px]">
                    on both switches
                  </text>
                </g>

                {/* Bottom Note */}
                <g transform="translate(18, 204)">
                  <rect width="624" height="20" rx="5" fill="#f8fafc" stroke="#e2e8f0" />
                  <text x="312" y="13.5" textAnchor="middle" className="fill-slate-600 font-mono text-[8.5px] font-semibold">
                    Careful: &quot;allowed vlan 10&quot; OVERWRITES the entire list—use &quot;add&quot; / &quot;remove&quot; to edit safely!
                  </text>
                </g>
              </svg>
            ) : (
              /* TAB 2: 5-POINT TRUNK TROUBLESHOOTING CHECKLIST */
              <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
                {/* Trunk Wire */}
                <line
                  x1="196"
                  y1="94"
                  x2="464"
                  y2="94"
                  stroke={faultHex}
                  strokeWidth="4"
                  strokeDasharray={activeFault.severity === 'ok' ? undefined : '6 5'}
                  className="transition-all duration-500"
                />

                {/* Center Fault Pill */}
                <g transform="translate(232, 66)">
                  <rect width="196" height="56" rx="14" fill={faultHex} className="transition-colors duration-500" />
                  <text x="98" y="23" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                    {activeFault.linkStatus}
                  </text>
                  <text x="98" y="40" textAnchor="middle" className="fill-white/90 font-mono text-[8.5px]">
                    {activeFault.checkName}
                  </text>
                </g>

                {/* SW1 Side */}
                <g transform="translate(20, 32)">
                  <rect width="176" height="124" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
                  <text x="88" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    SW1 · f0/0
                  </text>
                  <text x="88" y="45" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    {activeFault.checkName}:
                  </text>
                  <rect x="10" y="56" width="156" height="32" rx="6" fill="#4f46e5" />
                  <text x="88" y="75.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {activeFault.sw1Val}
                  </text>
                  <text x="88" y="108" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px] font-semibold">
                    Local End
                  </text>
                </g>

                {/* SW2 Side */}
                <g transform="translate(464, 32)">
                  <rect
                    width="176"
                    height="124"
                    rx="12"
                    fill={
                      activeFault.severity === 'ok'
                        ? '#ecfdf5'
                        : activeFault.severity === 'warn'
                        ? '#fffbeb'
                        : '#fff1f2'
                    }
                    stroke={faultHex}
                    strokeWidth="2.4"
                  />
                  <text x="88" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    SW2 · f0/0
                  </text>
                  <text x="88" y="45" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    {activeFault.checkName}:
                  </text>
                  <rect x="10" y="56" width="156" height="32" rx="6" fill={faultHex} />
                  <text x="88" y="75.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {activeFault.sw2Val}
                  </text>
                  <text
                    x="88"
                    y="108"
                    textAnchor="middle"
                    className="font-mono text-[8.5px] font-bold"
                    style={{ fill: faultHex }}
                  >
                    {activeFault.severity === 'ok' ? 'Matched ✓' : 'Mismatch / Fault ✕'}
                  </text>
                </g>

                {/* Live Syslog / Show Output Strip */}
                <g transform="translate(20, 174)">
                  <rect width="620" height="32" rx="8" fill="#0f172a" />
                  <text x="16" y="20" className="fill-amber-300 font-mono text-[9px] font-semibold">
                    {activeFault.logHint}
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Synced Configuration & Verification CLI Grid */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Trunk Config CLI */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
            <span>Trunk Interface Configuration</span>
            <span>3 Steps</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300"># interface f0/0</div>
            <div className="text-slate-300">
              # switchport trunk encapsulation <span className="font-bold text-amber-300">{encap}</span>
            </div>
            <div className="font-bold text-emerald-400"># switchport mode trunk</div>
            <div className="font-bold text-sky-300">{lastAllowedCmd}</div>
            <div># no sh</div>
            <div># exit</div>
          </div>
        </div>

        {/* Verification Commands Switcher */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">Verification Commands</span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'show-int-trunk', label: 'int trunk' },
                  { id: 'show-run-int', label: 'run int' },
                  { id: 'show-int-status', label: 'int status' },
                  { id: 'show-vlan', label: 'show vlan' },
                  { id: 'show-ip-int-br', label: 'ip int br' },
                  { id: 'show-int-f00', label: 'int f0/0' },
                  { id: 'show-log', label: 'log | inc' },
                ] as { id: VerifyCmd; label: string }[]
              ).map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => setVerifyCmd(cmd.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                    verifyCmd === cmd.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cmd.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-200">
            {verifyCmd === 'show-int-trunk' && (
              <div className="space-y-0.5">
                <div className="text-slate-400">SW1# show interface trunk</div>
                <div className="text-slate-400">Port  Mode  Encapsulation  Status    Native</div>
                <div className="font-bold text-emerald-400">
                  Fa0/0 on    {encap === 'dot1q' ? '802.1q' : 'isl   '}         trunking  1
                </div>
                <div className="text-sky-300">Vlans allowed on trunk: {allowedDisplay}</div>
              </div>
            )}
            {verifyCmd === 'show-run-int' && (
              <div className="space-y-0.5">
                <div className="text-slate-400">SW1# show run interface f0/0</div>
                <div className="text-indigo-300">interface FastEthernet0/0</div>
                <div> switchport trunk encapsulation {encap}</div>
                <div className="text-emerald-400"> switchport mode trunk</div>
                {!isDefaultAll && (
                  <div className="text-sky-300">
                    {' '}switchport trunk allowed vlan {allowedDisplay}
                  </div>
                )}
              </div>
            )}
            {verifyCmd === 'show-int-status' && (
              <div className="space-y-0.5">
                <div className="text-slate-400">SW1# show interface status</div>
                <div className="text-slate-400">Port   Status     Vlan   Duplex  Speed</div>
                <div className="font-bold text-emerald-400">Fa0/0  connected  trunk  a-full  a-100</div>
              </div>
            )}
            {verifyCmd === 'show-vlan' && (
              <div className="space-y-0.5">
                <div className="text-slate-400">SW1# show vlan</div>
                <div className="text-amber-300">
                  ! Note: Active trunk ports (Fa0/0) disappear from &quot;show vlan&quot; output.
                </div>
              </div>
            )}
            {verifyCmd === 'show-ip-int-br' && (
              <div className="space-y-0.5">
                <div className="text-slate-400">SW1# show ip interface brief</div>
                <div className="text-emerald-400">FastEthernet0/0  unassigned  YES  unset  up  up</div>
              </div>
            )}
            {verifyCmd === 'show-int-f00' && (
              <div className="space-y-0.5">
                <div className="text-slate-400">SW1# show interface f0/0</div>
                <div className="text-emerald-400">FastEthernet0/0 is up, line protocol is up</div>
                <div className="text-slate-300"> Full-duplex, 100Mb/s, 0 input errors, 0 CRC</div>
              </div>
            )}
            {verifyCmd === 'show-log' && (
              <div className="space-y-0.5">
                <div className="text-slate-400">SW1# show log | include f0/0</div>
                <div className="text-amber-300">{activeFault.logHint}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Make a Trunk
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            switchport mode trunk
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            Allowed VLANs
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            allowed vlan &lt;list&gt; | add | remove | none
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Must Match Both Ends
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            L1, Speed/Duplex, Allowed, Native, Encap
          </div>
        </div>
      </div>
    </div>
  );
}
