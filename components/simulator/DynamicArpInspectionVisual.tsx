'use client';

import React, { useState } from 'react';

type ScenarioMode = 'valid-arp' | 'arp-spoof' | 'static-host';
type VerifyCmd = 'dai-vlan' | 'dai-stats' | 'dai-int' | 'snooping-bind';

interface BindingRow {
  mac: string;
  ip: string;
  vlan: number;
  iface: string;
  source: 'DHCP Snooping' | 'ARP ACL (Static)';
}

const DHCP_BINDINGS: BindingRow[] = [
  {
    mac: '00:50:56:AA:10:01',
    ip: '192.168.10.11',
    vlan: 10,
    iface: 'Fa0/1',
    source: 'DHCP Snooping',
  },
  {
    mac: '00:50:56:AA:10:03',
    ip: '192.168.10.13',
    vlan: 10,
    iface: 'Fa0/3',
    source: 'DHCP Snooping',
  },
];

const STATIC_ACL_ENTRY: BindingRow = {
  mac: '00:50:56:BB:50:50',
  ip: '192.168.10.50',
  vlan: 10,
  iface: 'Fa0/2',
  source: 'ARP ACL (Static)',
};

export default function DynamicArpInspectionVisual() {
  const [scenario, setScenario] = useState<ScenarioMode>('arp-spoof');
  const [uplinkTrusted, setUplinkTrusted] = useState<boolean>(true);
  const [arpAclApplied, setArpAclApplied] = useState<boolean>(true);
  const [valSrcMac, setValSrcMac] = useState<boolean>(true);
  const [valDstMac, setValDstMac] = useState<boolean>(true);
  const [valIp, setValIp] = useState<boolean>(true);
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('dai-vlan');

  const isValidArp = scenario === 'valid-arp';
  const isSpoof = scenario === 'arp-spoof';
  const isStatic = scenario === 'static-host';

  const activeValidateFlags = [
    valSrcMac ? 'src-mac' : null,
    valDstMac ? 'dst-mac' : null,
    valIp ? 'ip' : null,
  ].filter(Boolean) as string[];

  const staticPassed = arpAclApplied;

  const getInspectionResult = (): {
    allowed: boolean;
    verdictLabel: string;
    packetSummary: string;
    lookupMatch: string;
    accentHex: string;
  } => {
    if (isSpoof) {
      return {
        allowed: false,
        verdictLabel: 'ARP SPOOF DROPPED ✕',
        packetSummary: 'Fa0/3 ARP Reply: Sender IP 192.168.10.1 | Sender MAC EE:66:66',
        lookupMatch: 'MISMATCH: Fa0/3 is bound to 192.168.10.13 (AA:10:03) — Logged & Dropped!',
        accentHex: '#e11d48',
      };
    }

    if (isStatic) {
      if (staticPassed) {
        return {
          allowed: true,
          verdictLabel: 'PERMITTED BY ARP ACL ✓',
          packetSummary: 'Fa0/2 ARP Request: Sender IP 192.168.10.50 | Sender MAC BB:50:50',
          lookupMatch: 'MATCHED: arp access-list STATIC_HOSTS permits 192.168.10.50 ↔ BB:50:50',
          accentHex: '#059669',
        };
      }
      return {
        allowed: false,
        verdictLabel: 'STATIC HOST DROPPED ✕',
        packetSummary: 'Fa0/2 ARP Request: Sender IP 192.168.10.50 | Sender MAC BB:50:50',
        lookupMatch: 'NOT IN BINDING TABLE: Static hosts lack DHCP leases — apply an ARP ACL!',
        accentHex: '#d97706',
      };
    }

    // Valid ARP scenario
    if (!uplinkTrusted) {
      return {
        allowed: false,
        verdictLabel: 'UPLINK ARP DROPPED ✕',
        packetSummary: 'Gi0/1 Gateway ARP Reply: Sender IP 192.168.10.1 | MAC 00:11:22:33:44:01',
        lookupMatch: 'TRAP: Gi0/1 is UNTRUSTED and router GW has no DHCP lease — trust Gi0/1!',
        accentHex: '#d97706',
      };
    }

    return {
      allowed: true,
      verdictLabel: 'VALID ARP FORWARDED ✓',
      packetSummary: 'Fa0/1 ARP Request: 192.168.10.11 (AA:10:01) ↔ Gi0/1 Trusted GW (.1)',
      lookupMatch: 'VERIFIED: Fa0/1 matches DHCP Snooping Binding Table; Gi0/1 is Trusted',
      accentHex: '#059669',
    };
  };

  const result = getInspectionResult();

  const getCaption = (): string => {
    if (isSpoof) {
      return 'ARP Spoofing Blocked: Attacker on untrusted Fa0/3 sends a forged ARP Reply claiming Gateway IP 192.168.10.1 — DAI checks the DHCP Snooping Binding Table, detects the mismatch, and drops the frame.';
    }
    if (isStatic) {
      return staticPassed
        ? 'Static Host Exception (ARP ACL): Static server 192.168.10.50 has no DHCP lease, so DAI validates it against "arp access-list STATIC_HOSTS" and forwards its ARP traffic.'
        : 'Static Host Trap: Because static-IP servers never use DHCP, they are absent from the DHCP Snooping Binding Table — DAI drops their ARP packets until an ARP ACL is configured.';
    }
    return uplinkTrusted
      ? 'Normal DAI Operation: Client PC1 (Fa0/1) passes DHCP Snooping Binding validation, while Gateway R1 ARP replies bypass inspection on trusted uplink Gi0/1.'
      : 'Untrusted Uplink Trap: Leaving switch/router uplink Gi0/1 untrusted causes DAI to inspect and drop legitimate Gateway ARP replies — always configure "ip arp inspection trust" on uplinks.';
  };

  const bannerClasses = isSpoof
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : !result.allowed
    ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = isSpoof
    ? 'animate-pulse bg-rose-600'
    : !result.allowed
    ? 'animate-pulse bg-amber-600'
    : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Layer 2 Security · DAI
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Dynamic ARP Inspection (DAI), ARP Spoofing Mitigation &amp; ARP ACLs
            </h3>
          </div>

          {/* Primary Scenario Switcher */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setScenario('valid-arp')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isValidArp
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Valid ARP (DHCP)
            </button>
            <button
              type="button"
              onClick={() => setScenario('arp-spoof')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isSpoof
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              ARP Spoofing Attack
            </button>
            <button
              type="button"
              onClick={() => setScenario('static-host')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isStatic
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Static Host (ARP ACL)
            </button>
          </div>
        </div>

        {/* Sub-Controls: Uplink Trust, ARP ACL & Extra Validation Checks */}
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
              Gi0/1 Uplink: {uplinkTrusted ? 'TRUSTED ✓' : 'UNTRUSTED ✕'}
            </button>

            <button
              type="button"
              onClick={() => setArpAclApplied((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                arpAclApplied
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-950'
                  : 'border-amber-400 bg-amber-50 text-amber-950'
              }`}
            >
              ARP ACL (Static): {arpAclApplied ? 'APPLIED ✓' : 'MISSING !'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-800">Validate:</span>
            <button
              type="button"
              onClick={() => setValSrcMac((v) => !v)}
              className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                valSrcMac
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              src-mac
            </button>
            <button
              type="button"
              onClick={() => setValDstMac((v) => !v)}
              className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                valDstMac
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              dst-mac
            </button>
            <button
              type="button"
              onClick={() => setValIp((v) => !v)}
              className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                valIp
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              ip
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

      {/* Main Visual Stage: Gateway R1 <-> SW1 DAI Inspection Engine <-> PC1, Static Server & Attacker */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 314" className="h-auto w-full select-none">
              {/* Uplink Wire: Gateway R1 <-> SW1 Gi0/1 */}
              <line
                x1="330"
                y1="62"
                x2="330"
                y2="98"
                stroke={uplinkTrusted ? '#059669' : '#e11d48'}
                strokeWidth="4.2"
                strokeDasharray={uplinkTrusted ? undefined : '5 4'}
              />
              <rect
                x="244"
                y="68"
                width="172"
                height="20"
                rx="10"
                fill={uplinkTrusted ? '#059669' : '#e11d48'}
              />
              <text x="330" y="81" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                {uplinkTrusted ? 'Gi0/1: DAI TRUSTED ✓' : 'Gi0/1: DAI UNTRUSTED ✕'}
              </text>

              {/* Default Gateway Router R1 (Top Center) */}
              <g transform="translate(205, 10)">
                <rect
                  width="250"
                  height="52"
                  rx="10"
                  fill="#0f172a"
                  stroke={uplinkTrusted ? '#059669' : '#d97706'}
                  strokeWidth="2.2"
                />
                <text x="125" y="21" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  Gateway Router R1 (192.168.10.1)
                </text>
                <text x="125" y="38" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                  Real MAC: 00:11:22:33:44:01
                </text>
              </g>

              {/* SW1 DAI Inspection Switch Chassis (Middle) */}
              <g transform="translate(36, 98)">
                <rect
                  width="588"
                  height="74"
                  rx="12"
                  fill="#0f172a"
                  stroke={result.accentHex}
                  strokeWidth="2.5"
                />
                <text x="20" y="22" className="fill-white font-mono text-[10.5px] font-bold">
                  SW1 · ip arp inspection vlan 10
                </text>
                <text x="568" y="22" textAnchor="end" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  Rate Limit: 15 pps (Default)
                </text>

                {/* 3 Inspection Databases / Engines inside SW1 */}
                <g transform="translate(16, 32)">
                  <rect width="184" height="30" rx="6" fill="#1e293b" stroke="#34d399" />
                  <text x="92" y="13" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                    1. DHCP Snooping Binding DB
                  </text>
                  <text x="92" y="24.5" textAnchor="middle" className="fill-slate-100 font-mono text-[7.5px]">
                    Checks Sender IP + MAC + Port
                  </text>
                </g>

                <g transform="translate(210, 32)">
                  <rect
                    width="176"
                    height="30"
                    rx="6"
                    fill={arpAclApplied ? '#1e1b4b' : '#1e293b'}
                    stroke={arpAclApplied ? '#818cf8' : '#64748b'}
                  />
                  <text x="88" y="13" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                    2. ARP ACL (STATIC_HOSTS)
                  </text>
                  <text x="88" y="24.5" textAnchor="middle" className="fill-slate-100 font-mono text-[7.5px]">
                    {arpAclApplied ? 'Applied to VLAN 10 ✓' : 'Not Configured'}
                  </text>
                </g>

                <g transform="translate(396, 32)">
                  <rect width="176" height="30" rx="6" fill="#1e293b" stroke="#fbbf24" />
                  <text x="88" y="13" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                    3. Header Validation
                  </text>
                  <text x="88" y="24.5" textAnchor="middle" className="fill-slate-100 font-mono text-[7.5px]">
                    {activeValidateFlags.length > 0
                      ? activeValidateFlags.join(' · ')
                      : 'Basic binding check only'}
                  </text>
                </g>
              </g>

              {/* Access Port Wires: SW1 -> PC1 (Fa0/1), Static Server (Fa0/2), Attacker (Fa0/3) */}
              <line
                x1="126"
                y1="172"
                x2="118"
                y2="198"
                stroke={isValidArp && uplinkTrusted ? '#059669' : '#94a3b8'}
                strokeWidth={isValidArp ? '3.8' : '2.2'}
              />
              <line
                x1="330"
                y1="172"
                x2="330"
                y2="198"
                stroke={isStatic ? (staticPassed ? '#059669' : '#d97706') : '#94a3b8'}
                strokeWidth={isStatic ? '3.8' : '2.2'}
                strokeDasharray={isStatic && !staticPassed ? '5 4' : undefined}
              />
              <line
                x1="534"
                y1="172"
                x2="542"
                y2="198"
                stroke={isSpoof ? '#e11d48' : '#94a3b8'}
                strokeWidth={isSpoof ? '4.2' : '2.2'}
                strokeDasharray={isSpoof ? '5 4' : undefined}
              />

              {/* Host 1: Client PC1 (Fa0/1 — Untrusted) */}
              <g
                transform="translate(20, 198)"
                onClick={() => setScenario('valid-arp')}
                className="cursor-pointer"
              >
                <rect
                  width="196"
                  height="56"
                  rx="9"
                  fill={isValidArp ? '#ecfdf5' : '#f8fafc'}
                  stroke={isValidArp ? '#059669' : '#cbd5e1'}
                  strokeWidth={isValidArp ? '2.2' : '1.4'}
                />
                <text x="98" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  PC1 · Fa0/1 (Untrusted)
                </text>
                <text x="98" y="34" textAnchor="middle" className="fill-emerald-900 font-mono text-[8.5px] font-bold">
                  192.168.10.11 · AA:10:01
                </text>
                <text x="98" y="48" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px]">
                  In DHCP Binding DB ✓
                </text>
              </g>

              {/* Host 2: Static Server (Fa0/2 — Untrusted) */}
              <g
                transform="translate(232, 198)"
                onClick={() => setScenario('static-host')}
                className="cursor-pointer"
              >
                <rect
                  width="196"
                  height="56"
                  rx="9"
                  fill={
                    isStatic
                      ? staticPassed
                        ? '#ecfdf5'
                        : '#fffbeb'
                      : '#f8fafc'
                  }
                  stroke={
                    isStatic
                      ? staticPassed
                        ? '#059669'
                        : '#d97706'
                      : '#cbd5e1'
                  }
                  strokeWidth={isStatic ? '2.2' : '1.4'}
                />
                <text x="98" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  Static Server · Fa0/2 (Untrusted)
                </text>
                <text x="98" y="34" textAnchor="middle" className="fill-indigo-900 font-mono text-[8.5px] font-bold">
                  192.168.10.50 · BB:50:50
                </text>
                <text
                  x="98"
                  y="48"
                  textAnchor="middle"
                  className={`font-mono text-[7.5px] font-bold ${
                    arpAclApplied ? 'fill-emerald-800' : 'fill-amber-900'
                  }`}
                >
                  {arpAclApplied ? 'Permitted via ARP ACL ✓' : 'No DHCP Lease (Needs ACL)'}
                </text>
              </g>

              {/* Host 3: ARP Spoofing Attacker (Fa0/3 — Untrusted) */}
              <g
                transform="translate(444, 198)"
                onClick={() => setScenario('arp-spoof')}
                className="cursor-pointer"
              >
                <rect
                  width="196"
                  height="56"
                  rx="9"
                  fill={isSpoof ? '#fff1f2' : '#f8fafc'}
                  stroke={isSpoof ? '#e11d48' : '#cbd5e1'}
                  strokeWidth={isSpoof ? '2.2' : '1.4'}
                />
                <text x="98" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  Attacker · Fa0/3 (Untrusted)
                </text>
                <text x="98" y="34" textAnchor="middle" className="fill-rose-800 font-mono text-[8.5px] font-bold">
                  Spoofs 192.168.10.1 (EE:66:66)
                </text>
                <text x="98" y="48" textAnchor="middle" className="fill-rose-800 font-mono text-[7.5px] font-bold">
                  Real Lease: .10.13 (AA:10:03) ✕
                </text>
              </g>

              {/* Live DAI Packet Decision Banner */}
              <g transform="translate(20, 266)">
                <rect width="620" height="38" rx="9" fill="#0f172a" stroke={result.accentHex} strokeWidth="1.8" />
                <text x="14" y="16" className="fill-white font-mono text-[9px] font-bold">
                  {result.packetSummary}
                </text>
                <text x="606" y="16" textAnchor="end" className="fill-amber-300 font-mono text-[9px] font-bold">
                  {result.verdictLabel}
                </text>
                <text x="14" y="30" className="fill-slate-200 font-mono text-[8px]">
                  {result.lookupMatch}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS Config & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS DAI Configuration */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Cisco IOS Dynamic ARP Inspection Configuration</span>
            <span className="text-emerald-300">Requires DHCP Snooping</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! 1. Enable DAI on target VLAN(s)</div>
            <div className="font-bold text-emerald-300">(conf)# ip arp inspection vlan 10</div>

            <div className="pt-1 text-amber-300">! 2. Trust uplinks to routers / switches</div>
            <div className="text-indigo-300">(conf)# interface GigabitEthernet0/1</div>
            <div
              className={
                uplinkTrusted
                  ? 'font-bold text-emerald-300'
                  : 'font-bold text-rose-300 line-through'
              }
            >
              (conf-if)# ip arp inspection trust
            </div>

            {activeValidateFlags.length > 0 && (
              <>
                <div className="pt-1 text-amber-300">! 3. Optional additional ARP header checks</div>
                <div className="text-sky-300">
                  (conf)# ip arp inspection validate {activeValidateFlags.join(' ')}
                </div>
              </>
            )}

            <div className="pt-1 text-amber-300">
              ! 4. Permit static-IP hosts via ARP ACL (no DHCP lease)
            </div>
            <div className={arpAclApplied ? 'text-indigo-200' : 'text-rose-300 line-through'}>
              (conf)# arp access-list STATIC_HOSTS
            </div>
            <div className={arpAclApplied ? 'text-slate-100' : 'text-rose-300 line-through'}>
              (conf-arp-nacl)# permit ip host 192.168.10.50 mac host 0050.56bb.5050
            </div>
            <div className={arpAclApplied ? 'font-bold text-emerald-300' : 'text-rose-300 line-through'}>
              (conf)# ip arp inspection filter STATIC_HOSTS vlan 10
            </div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Binding Table
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'dai-vlan', label: 'arp inspection vlan' },
                  { id: 'dai-stats', label: 'statistics' },
                  { id: 'dai-int', label: 'interfaces' },
                  { id: 'snooping-bind', label: 'bindings' },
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
            {verifyCmd === 'dai-vlan' && (
              <div className="space-y-1">
                <div className="text-slate-200">SW1# show ip arp inspection vlan 10</div>
                <div className="text-slate-300">
                  Source Mac Validation      : {valSrcMac ? 'Enabled' : 'Disabled'}
                </div>
                <div className="text-slate-300">
                  Destination Mac Validation : {valDstMac ? 'Enabled' : 'Disabled'}
                </div>
                <div className="text-slate-300">
                  IP Address Validation      : {valIp ? 'Enabled' : 'Disabled'}
                </div>
                <div className="pt-1 text-emerald-300">
                  Vlan  Configuration  Operation  ACL Match     Static ACL
                </div>
                <div className="font-bold text-white">
                  10    Enabled        Active     {arpAclApplied ? 'STATIC_HOSTS  No' : '              No'}
                </div>
              </div>
            )}

            {verifyCmd === 'dai-stats' && (
              <div className="space-y-1">
                <div className="text-slate-200">SW1# show ip arp inspection statistics vlan 10</div>
                <div className="text-emerald-300">
                  Forwarded       : {isValidArp && uplinkTrusted ? 24 : isStatic && staticPassed ? 18 : 12}
                </div>
                <div className={isSpoof || !result.allowed ? 'font-bold text-rose-300' : 'text-slate-200'}>
                  Dropped         : {isSpoof ? 9 : !result.allowed ? 4 : 0}
                </div>
                <div className="text-amber-300">
                  DHCP Drops      : {isSpoof ? 9 : isStatic && !staticPassed ? 4 : 0}
                </div>
                <div className="text-indigo-200">
                  ACL Permits     : {isStatic && staticPassed ? 6 : 0}
                </div>
              </div>
            )}

            {verifyCmd === 'dai-int' && (
              <div className="space-y-1">
                <div className="text-slate-200">SW1# show ip arp inspection interfaces</div>
                <div className="text-slate-300">
                  Interface        Trust State     Rate (pps)    Burst Interval
                </div>
                <div className={uplinkTrusted ? 'font-bold text-emerald-300' : 'font-bold text-rose-300'}>
                  GigabitEthernet0/1  {uplinkTrusted ? 'Trusted         None          N/A' : 'Untrusted       15            1'}
                </div>
                <div className="text-slate-200">FastEthernet0/1     Untrusted       15            1</div>
                <div className="text-slate-200">FastEthernet0/2     Untrusted       15            1</div>
                <div className="text-slate-200">FastEthernet0/3     Untrusted       15            1</div>
              </div>
            )}

            {verifyCmd === 'snooping-bind' && (
              <div className="space-y-1">
                <div className="text-slate-200">! Trusted IP-to-MAC Sources Checked by DAI:</div>
                {[...DHCP_BINDINGS, ...(arpAclApplied ? [STATIC_ACL_ENTRY] : [])].map((row) => (
                  <div key={row.ip} className="text-emerald-300">
                    {row.ip.padEnd(15, ' ')} → {row.mac} ({row.iface} · {row.source})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Attack Mitigated
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            ARP Spoofing / Poisoning (MitM)
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Validation Database
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            DHCP Snooping Binding Table
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Static Hosts
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            arp access-list + filter vlan
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Default Rate Limit
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            15 pps on untrusted ports
          </div>
        </div>
      </div>
    </div>
  );
}
