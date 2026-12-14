'use client';

import React, { useState } from 'react';

type ScenarioMode = 'valid-ip' | 'ip-spoof' | 'static-host';
type VerifyMode = 'ip-only' | 'ip-mac';
type VerifyCmd = 'verify-source' | 'source-binding' | 'snooping-bind' | 'layer-compare';

interface SourceBindingRow {
  mac: string;
  ip: string;
  leaseType: 'dhcp-snooping' | 'static';
  vlan: number;
  iface: string;
}

const DYNAMIC_BINDINGS: SourceBindingRow[] = [
  {
    mac: '00:50:56:AA:10:01',
    ip: '192.168.10.11',
    leaseType: 'dhcp-snooping',
    vlan: 10,
    iface: 'Fa0/1',
  },
  {
    mac: '00:50:56:AA:10:03',
    ip: '192.168.10.13',
    leaseType: 'dhcp-snooping',
    vlan: 10,
    iface: 'Fa0/3',
  },
];

const STATIC_BINDING_ROW: SourceBindingRow = {
  mac: '00:50:56:BB:50:50',
  ip: '192.168.10.50',
  leaseType: 'static',
  vlan: 10,
  iface: 'Fa0/2',
};

export default function IpSourceGuardVisual() {
  const [scenario, setScenario] = useState<ScenarioMode>('ip-spoof');
  const [verifyMode, setVerifyMode] = useState<VerifyMode>('ip-mac');
  const [staticBindingSet, setStaticBindingSet] = useState<boolean>(true);
  const [pc1SpoofedMac, setPc1SpoofedMac] = useState<boolean>(false);
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('verify-source');

  const isValidIp = scenario === 'valid-ip';
  const isSpoof = scenario === 'ip-spoof';
  const isStatic = scenario === 'static-host';
  const isIpMac = verifyMode === 'ip-mac';

  const getEvaluation = (): {
    allowed: boolean;
    verdictBadge: string;
    packetHeader: string;
    paclRule: string;
    accentHex: string;
  } => {
    if (isSpoof) {
      return {
        allowed: false,
        verdictBadge: 'IP SPOOF BLOCKED BY PACL ✕',
        packetHeader: 'Fa0/3 IPv4 Data: Src IP 192.168.10.11 | Src MAC AA:10:03',
        paclRule:
          'DENY: Fa0/3 PACL only permits Src IP 192.168.10.13 — spoofed .10.11 dropped at ingress!',
        accentHex: '#e11d48',
      };
    }

    if (isStatic) {
      if (staticBindingSet) {
        return {
          allowed: true,
          verdictBadge: 'PERMITTED VIA STATIC BINDING ✓',
          packetHeader: 'Fa0/2 IPv4 Data: Src IP 192.168.10.50 | Src MAC BB:50:50',
          paclRule:
            'PERMIT: Manual "ip source binding" programs Fa0/2 PACL for 192.168.10.50 (BB:50:50)',
          accentHex: '#059669',
        };
      }
      return {
        allowed: false,
        verdictBadge: 'UNBOUND STATIC IP DROPPED ✕',
        packetHeader: 'Fa0/2 IPv4 Data: Src IP 192.168.10.50 | Src MAC BB:50:50',
        paclRule:
          'DENY: No DHCP lease & no static "ip source binding" — Fa0/2 PACL blocks non-DHCP IP!',
        accentHex: '#d97706',
      };
    }

    // Valid IP scenario on Fa0/1 (with optional MAC change test)
    if (pc1SpoofedMac && isIpMac) {
      return {
        allowed: false,
        verdictBadge: 'SPOOFED MAC BLOCKED ✕',
        packetHeader: 'Fa0/1 IPv4 Data: Src IP 192.168.10.11 | Src MAC EE:99:99',
        paclRule:
          'DENY (port-security): IP 192.168.10.11 matches, but MAC EE:99:99 ≠ bound AA:10:01!',
        accentHex: '#e11d48',
      };
    }

    if (pc1SpoofedMac && !isIpMac) {
      return {
        allowed: true,
        verdictBadge: 'ALLOWED (IP-ONLY MODE) !',
        packetHeader: 'Fa0/1 IPv4 Data: Src IP 192.168.10.11 | Src MAC EE:99:99',
        paclRule:
          'PERMIT (ip verify source): Checks Source IP only — switch to "IP + MAC" to block MAC spoofing!',
        accentHex: '#d97706',
      };
    }

    return {
      allowed: true,
      verdictBadge: 'VALID IPv4 DATA FORWARDED ✓',
      packetHeader: 'Fa0/1 IPv4 Data: Src IP 192.168.10.11 | Src MAC AA:10:01',
      paclRule: isIpMac
        ? 'PERMIT: Src IP 192.168.10.11 + Src MAC AA:10:01 both match Fa0/1 binding entry'
        : 'PERMIT: Src IP 192.168.10.11 matches Fa0/1 DHCP Snooping binding entry',
      accentHex: '#059669',
    };
  };

  const evalResult = getEvaluation();

  const getCaption = (): string => {
    if (isSpoof) {
      return 'IP Spoofing Blocked: Attacker on Fa0/3 (leased 192.168.10.13) sends IPv4 data packets forging PC1’s Source IP (192.168.10.11) — IPSG’s dynamic Port ACL on Fa0/3 immediately drops them.';
    }
    if (isStatic) {
      return staticBindingSet
        ? 'Static Host Binding: Static server 192.168.10.50 never uses DHCP, so a manual "ip source binding" entry programs Fa0/2’s Port ACL to permit its traffic.'
        : 'Static Host Blocked: Without a DHCP Snooping lease or manual "ip source binding", IPSG blocks all non-DHCP IPv4 traffic on Fa0/2 by default.';
    }
    if (pc1SpoofedMac) {
      return isIpMac
        ? 'IP + MAC Filtering (port-security): Even with a valid Source IP (192.168.10.11), changing the Source MAC to EE:99:99 triggers a port-security/IPSG violation on Fa0/1.'
        : 'IP-Only Filtering Warning: "ip verify source" without "port-security" verifies Source IP only, so a host keeping its leased IP can still spoof its MAC address.';
    }
    return 'Normal IPSG Enforcement: SW1 translates the DHCP Snooping Binding Table into hardware Port ACLs (PACLs) on untrusted access ports, permitting legitimate IPv4 traffic toward Gi0/1.';
  };

  const bannerClasses =
    !evalResult.allowed && isSpoof
      ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
      : !evalResult.allowed || pc1SpoofedMac
      ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
      : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses =
    !evalResult.allowed && isSpoof
      ? 'animate-pulse bg-rose-600'
      : !evalResult.allowed || pc1SpoofedMac
      ? 'animate-pulse bg-amber-600'
      : 'bg-emerald-600';

  const activeRows: SourceBindingRow[] = [
    ...DYNAMIC_BINDINGS,
    ...(staticBindingSet ? [STATIC_BINDING_ROW] : []),
  ];

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Layer 2 Security · IPSG
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              IP Source Guard (IPSG): Dynamic Port ACLs &amp; IP/MAC Spoofing Prevention
            </h3>
          </div>

          {/* Primary Scenario Switcher */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setScenario('valid-ip')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isValidIp
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Valid IPv4 Traffic
            </button>
            <button
              type="button"
              onClick={() => setScenario('ip-spoof')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isSpoof
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              IP Spoofing Attack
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
              Static Host Binding
            </button>
          </div>
        </div>

        {/* Sub-Controls: Filter Mode, Static Binding & MAC Spoof Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-slate-800">IPSG Filter Mode:</span>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setVerifyMode('ip-only')}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  !isIpMac
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                IP Only (verify source)
              </button>
              <button
                type="button"
                onClick={() => setVerifyMode('ip-mac')}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  isIpMac
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                IP + MAC (port-security)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStaticBindingSet((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                staticBindingSet
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-amber-400 bg-amber-50 text-amber-950'
              }`}
            >
              Static Binding (Fa0/2): {staticBindingSet ? 'SET ✓' : 'NONE !'}
            </button>

            <button
              type="button"
              onClick={() => {
                setScenario('valid-ip');
                setPc1SpoofedMac((v) => !v);
              }}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                pc1SpoofedMac
                  ? 'border-rose-300 bg-rose-50 text-rose-950'
                  : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
              }`}
            >
              PC1 MAC: {pc1SpoofedMac ? 'Spoofed (EE:99:99)' : 'Real (AA:10:01)'}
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

      {/* Main Visual Stage: Uplink Router <-> SW1 IPSG Port ACL Engine <-> Access Hosts */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 318" className="h-auto w-full select-none">
              {/* Uplink Wire: Gateway R1 <-> SW1 Gi0/1 */}
              <line
                x1="330"
                y1="60"
                x2="330"
                y2="96"
                stroke={evalResult.allowed ? '#059669' : '#64748b'}
                strokeWidth={evalResult.allowed ? '4.2' : '2.8'}
              />
              <rect x="234" y="66" width="192" height="20" rx="10" fill="#0f172a" stroke="#34d399" />
              <text x="330" y="79" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                Gi0/1: Trusted Trunk (No IPSG)
              </text>

              {/* Upstream Router R1 (Top Center) */}
              <g transform="translate(205, 10)">
                <rect width="250" height="50" rx="10" fill="#0f172a" stroke="#059669" strokeWidth="2.2" />
                <text x="125" y="21" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  Gateway / Distribution Router R1
                </text>
                <text x="125" y="37" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                  Receives Only Verified Source IPs ✓
                </text>
              </g>

              {/* SW1 IPSG Enforcement Switch Chassis (Middle) */}
              <g transform="translate(28, 96)">
                <rect
                  width="604"
                  height="80"
                  rx="12"
                  fill="#0f172a"
                  stroke={evalResult.accentHex}
                  strokeWidth="2.5"
                />
                <text x="18" y="21" className="fill-white font-mono text-[10.5px] font-bold">
                  SW1 · Hardware Port ACLs (PACLs) Built From Binding DB
                </text>
                <text x="586" y="21" textAnchor="end" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  {isIpMac ? 'Mode: IP + MAC' : 'Mode: IP Only'}
                </text>

                {/* 3 Dynamic Port ACL Filter Slots Inside SW1 */}
                <g transform="translate(14, 30)">
                  <rect width="184" height="38" rx="6" fill="#1e293b" stroke="#34d399" />
                  <text x="92" y="15" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                    Fa0/1 PACL (DHCP Learned)
                  </text>
                  <text x="92" y="29" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-semibold">
                    Permit: 192.168.10.11 {isIpMac ? '+ AA:10:01' : ''}
                  </text>
                </g>

                <g transform="translate(210, 30)">
                  <rect
                    width="184"
                    height="38"
                    rx="6"
                    fill={staticBindingSet ? '#1e1b4b' : '#1e293b'}
                    stroke={staticBindingSet ? '#818cf8' : '#64748b'}
                  />
                  <text x="92" y="15" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                    Fa0/2 PACL (Static Binding)
                  </text>
                  <text x="92" y="29" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-semibold">
                    {staticBindingSet
                      ? `Permit: .10.50 ${isIpMac ? '+ BB:50:50' : ''}`
                      : 'Permit: DHCP Only (Deny All IP)'}
                  </text>
                </g>

                <g transform="translate(406, 30)">
                  <rect width="184" height="38" rx="6" fill="#1e293b" stroke="#fb7185" />
                  <text x="92" y="15" textAnchor="middle" className="fill-rose-300 font-mono text-[8px] font-bold">
                    Fa0/3 PACL (DHCP Learned)
                  </text>
                  <text x="92" y="29" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-semibold">
                    Permit: 192.168.10.13 {isIpMac ? '+ AA:10:03' : ''}
                  </text>
                </g>
              </g>

              {/* Access Port Wires: SW1 -> PC1, Static Server, Attacker */}
              <line
                x1="134"
                y1="176"
                x2="118"
                y2="202"
                stroke={
                  isValidIp
                    ? evalResult.allowed
                      ? '#059669'
                      : '#e11d48'
                    : '#94a3b8'
                }
                strokeWidth={isValidIp ? '4' : '2.2'}
                strokeDasharray={isValidIp && !evalResult.allowed ? '5 4' : undefined}
              />
              <line
                x1="330"
                y1="176"
                x2="330"
                y2="202"
                stroke={isStatic ? (staticBindingSet ? '#059669' : '#d97706') : '#94a3b8'}
                strokeWidth={isStatic ? '4' : '2.2'}
                strokeDasharray={isStatic && !staticBindingSet ? '5 4' : undefined}
              />
              <line
                x1="526"
                y1="176"
                x2="542"
                y2="202"
                stroke={isSpoof ? '#e11d48' : '#94a3b8'}
                strokeWidth={isSpoof ? '4.2' : '2.2'}
                strokeDasharray={isSpoof ? '5 4' : undefined}
              />

              {/* Host 1: Client PC1 (Fa0/1) */}
              <g
                transform="translate(20, 202)"
                onClick={() => setScenario('valid-ip')}
                className="cursor-pointer"
              >
                <rect
                  width="196"
                  height="56"
                  rx="9"
                  fill={
                    isValidIp
                      ? evalResult.allowed
                        ? '#ecfdf5'
                        : '#fff1f2'
                      : '#f8fafc'
                  }
                  stroke={
                    isValidIp
                      ? evalResult.allowed
                        ? '#059669'
                        : '#e11d48'
                      : '#cbd5e1'
                  }
                  strokeWidth={isValidIp ? '2.2' : '1.4'}
                />
                <text x="98" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  PC1 · Fa0/1 (Access)
                </text>
                <text x="98" y="34" textAnchor="middle" className="fill-emerald-900 font-mono text-[8.5px] font-bold">
                  IP: 192.168.10.11
                </text>
                <text
                  x="98"
                  y="48"
                  textAnchor="middle"
                  className={`font-mono text-[7.5px] font-bold ${
                    pc1SpoofedMac ? 'fill-rose-800' : 'fill-slate-800'
                  }`}
                >
                  MAC: {pc1SpoofedMac ? 'EE:99:99 (Spoofed!)' : 'AA:10:01 (Bound ✓)'}
                </text>
              </g>

              {/* Host 2: Static Host (Fa0/2) */}
              <g
                transform="translate(232, 202)"
                onClick={() => setScenario('static-host')}
                className="cursor-pointer"
              >
                <rect
                  width="196"
                  height="56"
                  rx="9"
                  fill={
                    isStatic
                      ? staticBindingSet
                        ? '#ecfdf5'
                        : '#fffbeb'
                      : '#f8fafc'
                  }
                  stroke={
                    isStatic
                      ? staticBindingSet
                        ? '#059669'
                        : '#d97706'
                      : '#cbd5e1'
                  }
                  strokeWidth={isStatic ? '2.2' : '1.4'}
                />
                <text x="98" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  Static Host · Fa0/2 (Access)
                </text>
                <text x="98" y="34" textAnchor="middle" className="fill-indigo-900 font-mono text-[8.5px] font-bold">
                  192.168.10.50 · BB:50:50
                </text>
                <text
                  x="98"
                  y="48"
                  textAnchor="middle"
                  className={`font-mono text-[7.5px] font-bold ${
                    staticBindingSet ? 'fill-emerald-800' : 'fill-amber-900'
                  }`}
                >
                  {staticBindingSet ? 'Static Binding Active ✓' : 'Missing Static Binding'}
                </text>
              </g>

              {/* Host 3: IP Spoofer (Fa0/3) */}
              <g
                transform="translate(444, 202)"
                onClick={() => setScenario('ip-spoof')}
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
                  Attacker · Fa0/3 (Access)
                </text>
                <text x="98" y="34" textAnchor="middle" className="fill-rose-800 font-mono text-[8.5px] font-bold">
                  Sends Src IP: 192.168.10.11 !
                </text>
                <text x="98" y="48" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px] font-semibold">
                  Real Lease: .10.13 (AA:10:03)
                </text>
              </g>

              {/* Live PACL Decision Banner */}
              <g transform="translate(20, 270)">
                <rect width="620" height="38" rx="9" fill="#0f172a" stroke={evalResult.accentHex} strokeWidth="1.8" />
                <text x="14" y="16" className="fill-white font-mono text-[9px] font-bold">
                  {evalResult.packetHeader}
                </text>
                <text x="606" y="16" textAnchor="end" className="fill-amber-300 font-mono text-[9px] font-bold">
                  {evalResult.verdictBadge}
                </text>
                <text x="14" y="30" className="fill-slate-200 font-mono text-[8px]">
                  {evalResult.paclRule}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS Config & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS IPSG Configuration */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Cisco IOS IP Source Guard Configuration</span>
            <span className="text-emerald-300">Requires DHCP Snooping</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! 1. Prerequisite: DHCP Snooping active on VLAN 10</div>
            <div className="text-slate-200">(conf)# ip dhcp snooping</div>
            <div className="text-slate-200">(conf)# ip dhcp snooping vlan 10</div>

            <div className="pt-1 text-amber-300">
              ! 2. Enable IPSG on untrusted access ports (never on uplinks)
            </div>
            <div className="text-indigo-300">(conf)# interface range FastEthernet0/1 - 3</div>
            <div className="text-slate-200">(conf-if-range)# switchport mode access</div>
            {isIpMac ? (
              <>
                <div className="text-sky-300">(conf-if-range)# switchport port-security</div>
                <div className="font-bold text-emerald-300">
                  (conf-if-range)# ip verify source port-security
                </div>
              </>
            ) : (
              <div className="font-bold text-emerald-300">
                (conf-if-range)# ip verify source
              </div>
            )}

            <div className="pt-1 text-amber-300">
              ! 3. Static IP host binding (global config)
            </div>
            <div
              className={
                staticBindingSet
                  ? 'font-bold text-indigo-200'
                  : 'text-rose-300 line-through'
              }
            >
              (conf)# ip source binding 0050.56bb.5050 vlan 10 192.168.10.50 interface Fa0/2
            </div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Layer 2 Defense Stack
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'verify-source', label: 'ip verify source' },
                  { id: 'source-binding', label: 'ip source binding' },
                  { id: 'snooping-bind', label: 'snooping binding' },
                  { id: 'layer-compare', label: 'Snooping vs DAI vs IPSG' },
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
            {verifyCmd === 'verify-source' && (
              <div className="space-y-1">
                <div className="text-slate-200">SW1# show ip verify source</div>
                <div className="text-slate-300">
                  Interface  Filter-type  Filter-mode  IP-address     Mac-address        Vlan
                </div>
                <div className="font-bold text-emerald-300">
                  Fa0/1      {isIpMac ? 'ip-mac       ' : 'ip           '}active       192.168.10.11  {isIpMac ? '00:50:56:AA:10:01' : 'permit-all       '}  10
                </div>
                <div className={staticBindingSet ? 'text-indigo-200' : 'text-amber-300'}>
                  Fa0/2      {isIpMac ? 'ip-mac       ' : 'ip           '}active       {staticBindingSet ? '192.168.10.50  ' : 'deny-all       '}{staticBindingSet ? (isIpMac ? '00:50:56:BB:50:50' : 'permit-all       ') : 'deny-all         '}  10
                </div>
                <div className="text-slate-200">
                  Fa0/3      {isIpMac ? 'ip-mac       ' : 'ip           '}active       192.168.10.13  {isIpMac ? '00:50:56:AA:10:03' : 'permit-all       '}  10
                </div>
              </div>
            )}

            {verifyCmd === 'source-binding' && (
              <div className="space-y-1">
                <div className="text-slate-200">SW1# show ip source binding</div>
                <div className="text-slate-300">
                  MacAddress         IpAddress      Lease(sec)  Type           VLAN  Interface
                </div>
                {activeRows.map((row) => (
                  <div
                    key={row.ip}
                    className={
                      row.leaseType === 'static'
                        ? 'font-bold text-indigo-200'
                        : 'font-bold text-emerald-300'
                    }
                  >
                    {row.mac}  {row.ip}  {row.leaseType === 'static' ? 'infinite    ' : '86210       '}
                    {row.leaseType.padEnd(15, ' ')}{row.vlan}    {row.iface}
                  </div>
                ))}
              </div>
            )}

            {verifyCmd === 'snooping-bind' && (
              <div className="space-y-1">
                <div className="text-slate-200">SW1# show ip dhcp snooping binding</div>
                <div className="text-amber-300">
                  ! Note: Only dynamic DHCP leases appear here (static bindings show in &quot;show ip source binding&quot;).
                </div>
                {DYNAMIC_BINDINGS.map((row) => (
                  <div key={row.ip} className="text-emerald-300">
                    {row.mac}  {row.ip}  86210  dhcp-snooping  {row.vlan}  {row.iface}
                  </div>
                ))}
              </div>
            )}

            {verifyCmd === 'layer-compare' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  1. DHCP Snooping → Filters DHCP (UDP 67/68) &amp; builds Binding DB.
                </div>
                <div className="text-sky-300">
                  2. DAI (Dynamic ARP Inspection) → Filters ARP frames against Binding DB.
                </div>
                <div className="text-indigo-200">
                  3. IPSG (IP Source Guard) → Filters non-ARP IPv4 data packets via Port ACL.
                </div>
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
            IP &amp; MAC Spoofing on access ports
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Interface Commands
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            ip verify source [port-security]
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Static Hosts
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            ip source binding &lt;mac&gt; vlan ...
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Placement Rule
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Untrusted access ports only (not uplinks)
          </div>
        </div>
      </div>
    </div>
  );
}
