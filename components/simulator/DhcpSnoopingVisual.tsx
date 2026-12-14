'use client';

import React, { useState } from 'react';

type ScenarioMode = 'legit-dhcp' | 'rogue-server' | 'starvation';
type VerifyCmd = 'snooping' | 'binding' | 'stats' | 'opt82';

interface BindingEntry {
  mac: string;
  ip: string;
  lease: string;
  type: string;
  vlan: number;
  iface: string;
}

const INITIAL_BINDINGS: BindingEntry[] = [
  {
    mac: '00:50:56:AA:10:01',
    ip: '192.168.10.11',
    lease: '86340',
    type: 'dhcp-snooping',
    vlan: 10,
    iface: 'FastEthernet0/1',
  },
];

const EXTRA_BINDING: BindingEntry = {
  mac: '00:50:56:AA:10:02',
  ip: '192.168.10.12',
  lease: '86400',
  type: 'dhcp-snooping',
  vlan: 10,
  iface: 'FastEthernet0/2',
};

export default function DhcpSnoopingVisual() {
  const [scenario, setScenario] = useState<ScenarioMode>('legit-dhcp');
  const [uplinkTrusted, setUplinkTrusted] = useState<boolean>(true);
  const [disableOpt82, setDisableOpt82] = useState<boolean>(true);
  const [bindings, setBindings] = useState<BindingEntry[]>(INITIAL_BINDINGS);
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('binding');

  const isLegit = scenario === 'legit-dhcp';
  const isRogue = scenario === 'rogue-server';
  const isStarvation = scenario === 'starvation';

  const handleAddPc2 = () => {
    if (!uplinkTrusted || !disableOpt82) return;
    setBindings((prev) => {
      if (prev.some((b) => b.ip === EXTRA_BINDING.ip)) return prev;
      return [...prev, EXTRA_BINDING];
    });
  };

  const handleResetBindings = () => {
    setBindings(INITIAL_BINDINGS);
  };

  const getCaption = (): string => {
    if (!uplinkTrusted) {
      return 'Misconfiguration Trap: Uplink Gi0/1 is UNTRUSTED (default state)—SW1 drops legitimate DHCPOFFER and DHCPACK messages from the real DHCP server!';
    }
    if (!disableOpt82) {
      return 'Option 82 L2 Trap: SW1 inserts Option 82 with giaddr=0.0.0.0; an upstream Cisco IOS DHCP server drops it unless "no ip dhcp snooping information option" is set on SW1.';
    }
    if (isRogue) {
      return 'Rogue DHCP Server Blocked: Attacker on untrusted port Fa0/3 sends a fake DHCPOFFER (spoofed gateway)—SW1 immediately drops all server messages on untrusted ports.';
    }
    if (isStarvation) {
      return 'DHCP Starvation Mitigated: Attacker on Fa0/3 floods DHCPDISCOVER packets with spoofed MACs—SW1 blocks mismatched chaddr MACs and enforces "limit rate 15 pps" (err-disabled if exceeded).';
    }
    return 'Normal Operation: Client Discover exits untrusted Fa0/1 → trusted uplink Gi0/1; legitimate Offer/Ack returns on Gi0/1 and populates the DHCP Snooping Binding Table.';
  };

  const bannerClasses =
    !uplinkTrusted || !disableOpt82
      ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
      : isRogue || isStarvation
      ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
      : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses =
    !uplinkTrusted || !disableOpt82
      ? 'animate-pulse bg-amber-600'
      : isRogue || isStarvation
      ? 'animate-pulse bg-rose-600'
      : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Layer 2 Security · DHCP Snooping
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DHCP Snooping: Trusted vs. Untrusted Ports &amp; Binding Table
            </h3>
          </div>

          {/* Primary Scenario Switcher */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setScenario('legit-dhcp')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isLegit
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Normal Lease (DORA)
            </button>
            <button
              type="button"
              onClick={() => setScenario('rogue-server')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isRogue
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Rogue DHCP Attack
            </button>
            <button
              type="button"
              onClick={() => setScenario('starvation')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isStarvation
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              DHCP Starvation
            </button>
          </div>
        </div>

        {/* Interactive Controls Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setUplinkTrusted((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                uplinkTrusted
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              Gi0/1 Uplink: {uplinkTrusted ? 'TRUSTED ✓' : 'UNTRUSTED (Trap) ✕'}
            </button>

            <button
              type="button"
              onClick={() => setDisableOpt82((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                disableOpt82
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-950'
                  : 'border-amber-400 bg-amber-50 text-amber-950'
              }`}
            >
              Option 82 (L2): {disableOpt82 ? 'Disabled (Safe) ✓' : 'Inserted (giaddr=0) !'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!uplinkTrusted || !disableOpt82 || bindings.length >= 2}
              onClick={handleAddPc2}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-700"
            >
              + Lease PC2 ({bindings.length}/2)
            </button>
            <button
              type="button"
              onClick={handleResetBindings}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-900 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Trusted Server <-> SW1 Snooping Engine <-> Clients & Rogue Port */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 296" className="h-auto w-full select-none">
              {/* Uplink Wire: Legitimate DHCP Server <-> SW1 Gi0/1 */}
              <line
                x1="330"
                y1="62"
                x2="330"
                y2="98"
                stroke={uplinkTrusted && disableOpt82 ? '#059669' : '#e11d48'}
                strokeWidth="4.2"
                strokeDasharray={uplinkTrusted && disableOpt82 ? undefined : '5 4'}
              />
              <rect
                x="252"
                y="68"
                width="156"
                height="20"
                rx="10"
                fill={uplinkTrusted ? '#059669' : '#e11d48'}
              />
              <text x="330" y="81" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                {uplinkTrusted
                  ? disableOpt82
                    ? 'Gi0/1: TRUSTED (OFFER/ACK ✓)'
                    : 'Gi0/1: OPT 82 DROPPED !'
                  : 'Gi0/1: UNTRUSTED (DROPPED ✕)'}
              </text>

              {/* Legitimate DHCP Server Box (Top Center) */}
              <g transform="translate(215, 10)">
                <rect
                  width="230"
                  height="52"
                  rx="10"
                  fill="#0f172a"
                  stroke={uplinkTrusted && disableOpt82 ? '#059669' : '#d97706'}
                  strokeWidth="2.2"
                />
                <text x="115" y="21" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  Legitimate DHCP Server
                </text>
                <text x="115" y="38" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                  192.168.10.100 · Pool VLAN 10
                </text>
              </g>

              {/* SW1 Snooping Switch Chassis (Middle) */}
              <g transform="translate(50, 98)">
                <rect
                  width="560"
                  height="64"
                  rx="12"
                  fill="#0f172a"
                  stroke="#4f46e5"
                  strokeWidth="2.4"
                />
                <text x="280" y="21" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW1 (Access Switch) · ip dhcp snooping vlan 10
                </text>

                {/* Port Trust Pills inside Switch */}
                <g transform="translate(16, 30)">
                  <rect width="124" height="24" rx="5" fill="#1e293b" stroke="#64748b" />
                  <text x="62" y="15.5" textAnchor="middle" className="fill-sky-200 font-mono text-[8px] font-bold">
                    Fa0/1: UNTRUSTED
                  </text>
                </g>
                <g transform="translate(150, 30)">
                  <rect width="124" height="24" rx="5" fill="#1e293b" stroke="#64748b" />
                  <text x="62" y="15.5" textAnchor="middle" className="fill-sky-200 font-mono text-[8px] font-bold">
                    Fa0/2: UNTRUSTED
                  </text>
                </g>
                <g transform="translate(284, 30)">
                  <rect
                    width="124"
                    height="24"
                    rx="5"
                    fill={uplinkTrusted ? '#065f46' : '#4c0519'}
                    stroke={uplinkTrusted ? '#34d399' : '#fb7185'}
                  />
                  <text x="62" y="15.5" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                    Gi0/1: {uplinkTrusted ? 'TRUSTED ✓' : 'UNTRUSTED ✕'}
                  </text>
                </g>
                <g transform="translate(418, 30)">
                  <rect
                    width="126"
                    height="24"
                    rx="5"
                    fill={isRogue || isStarvation ? '#4c0519' : '#1e293b'}
                    stroke={isRogue || isStarvation ? '#fb7185' : '#64748b'}
                  />
                  <text
                    x="63"
                    y="15.5"
                    textAnchor="middle"
                    className={`font-mono text-[8px] font-bold ${
                      isRogue || isStarvation ? 'fill-rose-200' : 'fill-amber-200'
                    }`}
                  >
                    Fa0/3: UNTRUSTED
                  </text>
                </g>
              </g>

              {/* Access Port Wires: SW1 -> PC1, PC2, Rogue/Attacker */}
              <line
                x1="128"
                y1="162"
                x2="112"
                y2="188"
                stroke={uplinkTrusted && disableOpt82 ? '#059669' : '#94a3b8'}
                strokeWidth="3.2"
              />
              <line
                x1="262"
                y1="162"
                x2="310"
                y2="188"
                stroke={bindings.length >= 2 ? '#059669' : '#94a3b8'}
                strokeWidth={bindings.length >= 2 ? '3.2' : '2.2'}
              />
              <line
                x1="530"
                y1="162"
                x2="538"
                y2="188"
                stroke={isRogue || isStarvation ? '#e11d48' : '#94a3b8'}
                strokeWidth={isRogue || isStarvation ? '3.8' : '2.2'}
                strokeDasharray={isRogue || isStarvation ? '5 4' : undefined}
              />

              {/* Client PC1 (Bottom Left) */}
              <g transform="translate(24, 188)">
                <rect
                  width="176"
                  height="52"
                  rx="9"
                  fill={uplinkTrusted && disableOpt82 ? '#ecfdf5' : '#fffbeb'}
                  stroke={uplinkTrusted && disableOpt82 ? '#059669' : '#d97706'}
                  strokeWidth="2"
                />
                <text x="88" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  Client PC1 (Fa0/1)
                </text>
                <text
                  x="88"
                  y="34"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    uplinkTrusted && disableOpt82 ? 'fill-emerald-900' : 'fill-amber-950'
                  }`}
                >
                  {uplinkTrusted && disableOpt82
                    ? 'Leased: 192.168.10.11 ✓'
                    : 'No ACK (APIPA 169.254.x.x)'}
                </text>
                <text x="88" y="46" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px]">
                  Discover allowed on untrusted port
                </text>
              </g>

              {/* Client PC2 (Bottom Center) */}
              <g transform="translate(222, 188)">
                <rect
                  width="176"
                  height="52"
                  rx="9"
                  fill={bindings.length >= 2 ? '#ecfdf5' : '#f8fafc'}
                  stroke={bindings.length >= 2 ? '#059669' : '#cbd5e1'}
                  strokeWidth={bindings.length >= 2 ? '2' : '1.4'}
                />
                <text x="88" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  Client PC2 (Fa0/2)
                </text>
                <text
                  x="88"
                  y="34"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    bindings.length >= 2 ? 'fill-emerald-900' : 'fill-slate-700'
                  }`}
                >
                  {bindings.length >= 2 ? 'Leased: 192.168.10.12 ✓' : 'Idle · Click "+ Lease PC2"'}
                </text>
                <text x="88" y="46" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px]">
                  MAC: 00:50:56:AA:10:02
                </text>
              </g>

              {/* Rogue Server / Starvation Attacker (Bottom Right) */}
              <g transform="translate(420, 188)">
                <rect
                  width="216"
                  height="52"
                  rx="9"
                  fill={isRogue || isStarvation ? '#fff1f2' : '#f8fafc'}
                  stroke={isRogue || isStarvation ? '#e11d48' : '#cbd5e1'}
                  strokeWidth={isRogue || isStarvation ? '2.2' : '1.4'}
                />
                <text x="108" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  {isStarvation
                    ? 'Starvation Attacker (Fa0/3)'
                    : 'Rogue DHCP Server (Fa0/3)'}
                </text>
                <text
                  x="108"
                  y="34"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    isRogue || isStarvation ? 'fill-rose-800' : 'fill-slate-700'
                  }`}
                >
                  {isStarvation
                    ? 'DISCOVER FLOOD BLOCKED ✕'
                    : isRogue
                    ? 'FAKE OFFER DROPPED ✕'
                    : 'Untrusted Access Port'}
                </text>
                <text x="108" y="46" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px]">
                  {isStarvation
                    ? 'MAC verify + limit rate 15 pps'
                    : 'Offer/Ack blocked on untrusted'}
                </text>
              </g>

              {/* Bottom Rule Strip */}
              <g transform="translate(24, 252)">
                <rect width="612" height="32" rx="8" fill="#0f172a" />
                <text x="306" y="20" textAnchor="middle" className="fill-slate-100 font-mono text-[9.5px] font-semibold">
                  Binding Table records MAC · IP · Lease · VLAN · Port on legitimate ACKs — later used by DAI &amp; IP Source Guard.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS Config & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS DHCP Snooping Config */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Cisco IOS DHCP Snooping Configuration</span>
            <span className="text-emerald-300">VLAN 10</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! 1. Enable DHCP Snooping globally &amp; per VLAN</div>
            <div className="font-bold text-emerald-300">(conf)# ip dhcp snooping</div>
            <div className="font-bold text-emerald-300">(conf)# ip dhcp snooping vlan 10</div>

            <div className="pt-1 text-amber-300">
              ! 2. Disable Option 82 insertion on pure L2 access switch
            </div>
            <div
              className={
                disableOpt82
                  ? 'font-bold text-indigo-200'
                  : 'text-rose-300 line-through'
              }
            >
              (conf)# no ip dhcp snooping information option
            </div>

            <div className="pt-1 text-amber-300">
              ! 3. Trust uplink port leading to legitimate DHCP server
            </div>
            <div className="text-indigo-300">(conf)# interface GigabitEthernet0/1</div>
            <div
              className={
                uplinkTrusted
                  ? 'font-bold text-emerald-300'
                  : 'font-bold text-rose-300 line-through'
              }
            >
              (conf-if)# ip dhcp snooping trust
            </div>

            <div className="pt-1 text-amber-300">
              ! 4. Rate-limit untrusted access ports (anti-starvation)
            </div>
            <div className="text-indigo-300">(conf)# interface range FastEthernet0/1 - 24</div>
            <div className="text-sky-300">(conf-if-range)# ip dhcp snooping limit rate 15</div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification Commands
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'binding', label: 'snooping binding' },
                  { id: 'snooping', label: 'ip dhcp snooping' },
                  { id: 'stats', label: 'statistics' },
                  { id: 'opt82', label: 'Option 82 Rule' },
                ] as { id: VerifyCmd; label: string }[]
              ).map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => setVerifyCmd(cmd.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                    verifyCmd === cmd.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {cmd.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-100">
            {verifyCmd === 'binding' && (
              <div className="space-y-1">
                <div className="text-slate-200">SW1# show ip dhcp snooping binding</div>
                <div className="text-slate-300">
                  MacAddress         IpAddress      Lease(sec) Type           VLAN Interface
                </div>
                {uplinkTrusted && disableOpt82 ? (
                  bindings.map((b) => (
                    <div key={b.ip} className="font-bold text-emerald-300">
                      {b.mac}  {b.ip}  {b.lease}      {b.type}  {b.vlan}   {b.iface}
                    </div>
                  ))
                ) : (
                  <div className="font-bold text-amber-300">
                    ! Binding table empty — fix Gi0/1 trust and Option 82 settings first.
                  </div>
                )}
              </div>
            )}

            {verifyCmd === 'snooping' && (
              <div className="space-y-0.5">
                <div className="text-slate-200">SW1# show ip dhcp snooping</div>
                <div className="text-emerald-300">Switch DHCP snooping is enabled</div>
                <div>DHCP snooping is configured on following VLANs: 10</div>
                <div className={disableOpt82 ? 'text-sky-300' : 'text-amber-300'}>
                  Insertion of option 82 is {disableOpt82 ? 'disabled' : 'enabled'}
                </div>
                <div className="text-slate-300">Interface          Trusted   Rate limit (pps)</div>
                <div className={uplinkTrusted ? 'text-emerald-300' : 'text-rose-300'}>
                  GigabitEthernet0/1 {uplinkTrusted ? 'yes       unlimited' : 'no        unlimited'}
                </div>
                <div className="text-slate-200">FastEthernet0/1-3  no        15</div>
              </div>
            )}

            {verifyCmd === 'stats' && (
              <div className="space-y-1">
                <div className="text-slate-200">SW1# show ip dhcp snooping statistics</div>
                <div className="text-emerald-300">
                  Packets Forwarded                         = {uplinkTrusted && disableOpt82 ? bindings.length * 4 : 2}
                </div>
                <div className={isRogue || isStarvation || !uplinkTrusted ? 'font-bold text-rose-300' : 'text-slate-200'}>
                  Packets Dropped                           = {isRogue ? 14 : isStarvation ? 482 : !uplinkTrusted ? 6 : 0}
                </div>
                <div className="text-amber-300">
                  Untrusted port with source bindings drops = {isRogue ? 14 : 0}
                </div>
                <div className="text-sky-300">
                  MAC verification / rate-limit drops       = {isStarvation ? 482 : 0}
                </div>
              </div>
            )}

            {verifyCmd === 'opt82' && (
              <div className="space-y-1">
                <div className="text-amber-300">
                  ! Why L2 switches commonly disable Option 82:
                </div>
                <div className="text-slate-100">
                  1. L2 switch inserts Option 82 but leaves GIADDR = 0.0.0.0.
                </div>
                <div className="text-rose-300">
                  2. Cisco IOS DHCP server drops packets with Option 82 + GIADDR 0.0.0.0 by default.
                </div>
                <div className="text-emerald-300">
                  3. Fix: &quot;no ip dhcp snooping information option&quot; on L2 switch (or &quot;ip dhcp relay information trust-all&quot; on router).
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Default State
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            All switchports Untrusted by default
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Trusted Uplink
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            ip dhcp snooping trust (Server side)
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Untrusted Ports
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Drop Offer/Ack · Rate-limit Discover
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Binding Table
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            MAC + IP + VLAN + Port (DAI / IPSG)
          </div>
        </div>
      </div>
    </div>
  );
}
