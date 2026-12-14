'use client';

import React, { useState } from 'react';

type FaultScenario =
  | 'healthy'
  | 'pool-exhausted'
  | 'ip-conflict'
  | 'wrong-gateway'
  | 'service-off';

type VerifyTab = 'sh-binding' | 'sh-pool' | 'sh-conflict' | 'debug-events';

interface ScenarioSpec {
  id: FaultScenario;
  label: string;
  badge: string;
  accentHex: string;
  clientIp: string;
  clientGw: string;
  clientStatus: string;
  serverStatus: string;
  caption: string;
  fixCli: string[];
  rootCause: string;
}

const SCENARIOS: Record<FaultScenario, ScenarioSpec> = {
  healthy: {
    id: 'healthy',
    label: '1. Healthy ✓',
    badge: 'DHCP HEALTHY · LEASE ACTIVE ✓',
    accentHex: '#059669',
    clientIp: '192.168.10.11 /24',
    clientGw: '192.168.10.1',
    clientStatus: 'Connected · Internet Reachable ✓',
    serverStatus: 'Pool 12/244 Leased · 0 Conflicts',
    caption:
      'Normal Operation: PC1 holds a valid lease (192.168.10.11), R1 shows 0 conflicts and plenty of free addresses in LAN_VLAN10, and traffic routes cleanly via 192.168.10.1.',
    fixCli: [
      '! No remediation needed — verify health with:',
      'R1# show ip dhcp binding',
      'R1# show ip dhcp pool LAN_VLAN10',
      'R1# show ip dhcp conflict',
    ],
    rootCause: 'All DHCP parameters, exclusions, and pool capacity are healthy.',
  },
  'pool-exhausted': {
    id: 'pool-exhausted',
    label: '2. Pool Exhausted',
    badge: 'POOL EXHAUSTED · 0 FREE IPS ✕',
    accentHex: '#e11d48',
    clientIp: '169.254.44.12 (APIPA)',
    clientGw: 'None (Local Only)',
    clientStatus: 'APIPA Fallback · No WAN Access ✕',
    serverStatus: '244/244 Leased · 0 Available !',
    caption:
      'Pool Exhaustion: All 244 usable addresses in LAN_VLAN10 are leased or held in conflict — new clients receive no DHCPOFFER and self-assign 169.254.x.x (APIPA).',
    fixCli: [
      '! 1. Shorten lease duration or clear stale bindings:',
      'R1# clear ip dhcp binding *',
      'R1(conf)# ip dhcp pool LAN_VLAN10',
      'R1(dhcp-config)# lease 0 4   ! Reduce to 4 hours for high turnover',
    ],
    rootCause: 'High client churn with long leases exhausted all available IPs in the /24 pool.',
  },
  'ip-conflict': {
    id: 'ip-conflict',
    label: '3. IP Conflict',
    badge: 'IP CONFLICT DETECTED (PING) !',
    accentHex: '#d97706',
    clientIp: '192.168.10.15 (Delayed)',
    clientGw: '192.168.10.1',
    clientStatus: 'Static Printer Stole .10.11 !',
    serverStatus: '1 Conflict Logged (.10.11)',
    caption:
      'DHCP Conflict Detected: Before offering 192.168.10.11, R1 sent an ICMP Ping and got a reply from a static printer — R1 logged .10.11 as a conflict and skipped to .10.15.',
    fixCli: [
      '! 1. Exclude the static device IP globally:',
      'R1(conf)# ip dhcp excluded-address 192.168.10.1 192.168.10.14',
      '! 2. Clear the conflict table after fixing:',
      'R1# clear ip dhcp conflict *',
    ],
    rootCause: 'A device was manually configured with an IP inside the dynamic DHCP range.',
  },
  'wrong-gateway': {
    id: 'wrong-gateway',
    label: '4. Wrong Gateway',
    badge: 'BAD DEFAULT-ROUTER (.10.254) !',
    accentHex: '#d97706',
    clientIp: '192.168.10.11 /24',
    clientGw: '192.168.10.254 (Wrong!)',
    clientStatus: 'LAN Works · Remote Networks Fail ✕',
    serverStatus: 'Pool Typo: default-router .10.254',
    caption:
      'Misconfigured Option 3 (Default-Router): PC1 receives a valid IP and can ping local VLAN 10 hosts, but cannot reach other VLANs or the internet because the pool advertises .10.254 instead of .10.1.',
    fixCli: [
      '! Correct default-router inside the DHCP pool:',
      'R1(conf)# ip dhcp pool LAN_VLAN10',
      'R1(dhcp-config)# default-router 192.168.10.1',
      '! Then run ipconfig /renew on affected clients',
    ],
    rootCause: 'Typo in "default-router" inside the DHCP pool configuration.',
  },
  'service-off': {
    id: 'service-off',
    label: '5. Service Off',
    badge: 'no service dhcp · DAEMON DOWN ✕',
    accentHex: '#e11d48',
    clientIp: '169.254.81.20 (APIPA)',
    clientGw: 'None',
    clientStatus: 'DHCP Discover Ignored (Timeout) ✕',
    serverStatus: 'DHCP Daemon Administratively Off',
    caption:
      'DHCP Service Disabled: "no service dhcp" was entered on R1 — the router stops listening on UDP port 67 and drops all DHCPDISCOVER broadcasts.',
    fixCli: [
      '! Re-enable the IOS DHCP server & relay service globally:',
      'R1(conf)# service dhcp',
      '! Verify with: R1# show ip dhcp server statistics',
    ],
    rootCause: 'Global "no service dhcp" command disabled both DHCP server and relay functions.',
  },
};

export default function DhcpVerificationAndTroubleshootingVisual() {
  const [scenario, setScenario] = useState<FaultScenario>('healthy');
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-binding');

  const active = SCENARIOS[scenario];
  const isHealthy = scenario === 'healthy';
  const isCritical = scenario === 'pool-exhausted' || scenario === 'service-off';

  const bannerClasses = isHealthy
    ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
    : isCritical
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : 'bg-amber-50 text-amber-950 ring-1 ring-amber-200';

  const dotClasses = isHealthy
    ? 'bg-emerald-600'
    : isCritical
    ? 'animate-pulse bg-rose-600'
    : 'animate-pulse bg-amber-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              IP Services · DHCP Troubleshooting
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DHCP Verification Commands &amp; Common Failure Scenarios
            </h3>
          </div>

          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: active.accentHex }}
          >
            {active.badge}
          </span>
        </div>

        {/* Fault Scenario Selector */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Simulate Fault:</span>
            {(Object.keys(SCENARIOS) as FaultScenario[]).map((key) => {
              const s = SCENARIOS[key];
              const isSelected = scenario === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScenario(key)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                    isSelected
                      ? key === 'healthy'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : key === 'pool-exhausted' || key === 'service-off'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{active.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: R1 DHCP Server <-> SW1 <-> PC1 Diagnostic View */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 236" className="h-auto w-full select-none">
              {/* Link 1: R1 <-> SW1 */}
              <line
                x1="212"
                y1="88"
                x2="278"
                y2="88"
                stroke={active.accentHex}
                strokeWidth="4.5"
                strokeDasharray={isCritical ? '6 5' : undefined}
              />
              {/* Link 2: SW1 <-> PC1 */}
              <line
                x1="382"
                y1="88"
                x2="448"
                y2="88"
                stroke={active.accentHex}
                strokeWidth="4.5"
                strokeDasharray={isCritical ? '6 5' : undefined}
              />

              {/* R1 DHCP Server Card (Left) */}
              <g transform="translate(16, 20)">
                <rect
                  width="196"
                  height="136"
                  rx="12"
                  fill={scenario === 'service-off' ? '#4c0519' : '#0f172a'}
                  stroke={active.accentHex}
                  strokeWidth="2.4"
                />
                <text x="98" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  R1 · DHCP Server (.10.1)
                </text>
                <rect x="12" y="34" width="172" height="40" rx="6" fill="#1e293b" stroke="#64748b" />
                <text x="98" y="49" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Pool: LAN_VLAN10
                </text>
                <text x="98" y="64" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  {active.serverStatus}
                </text>
                <rect
                  x="12"
                  y="82"
                  width="172"
                  height="42"
                  rx="6"
                  fill={isHealthy ? '#065f46' : isCritical ? '#9f1239' : '#78350f'}
                />
                <text x="98" y="99" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  UDP 67: {scenario === 'service-off' ? 'CLOSED ✕' : 'LISTENING ✓'}
                </text>
                <text x="98" y="114" textAnchor="middle" className="fill-amber-200 font-mono text-[7.5px]">
                  {scenario === 'pool-exhausted'
                    ? '0 Free IPs Remaining'
                    : scenario === 'ip-conflict'
                    ? 'Ping Check Caught .10.11'
                    : scenario === 'wrong-gateway'
                    ? 'Option 3: .10.254 (!)'
                    : 'Excl: .10.1 – .10.10'}
                </text>
              </g>

              {/* SW1 Center Switch */}
              <g transform="translate(278, 52)">
                <rect width="104" height="72" rx="10" fill="#0f172a" stroke="#4f46e5" strokeWidth="2" />
                <text x="52" y="26" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW1 (L2)
                </text>
                <text x="52" y="43" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  VLAN 10
                </text>
                <text x="52" y="59" textAnchor="middle" className="fill-sky-300 font-mono text-[7.5px]">
                  Forwards DORA
                </text>
              </g>

              {/* PC1 Client Card (Right) */}
              <g transform="translate(448, 20)">
                <rect
                  width="196"
                  height="136"
                  rx="12"
                  fill="#0f172a"
                  stroke={active.accentHex}
                  strokeWidth="2.4"
                />
                <text x="98" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  PC1 · DHCP Client
                </text>
                <rect x="12" y="34" width="172" height="40" rx="6" fill="#1e293b" stroke="#64748b" />
                <text x="98" y="49" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  Assigned IP / GW:
                </text>
                <text
                  x="98"
                  y="64"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    isCritical ? 'fill-rose-300' : 'fill-emerald-300'
                  }`}
                >
                  {active.clientIp}
                </text>
                <rect
                  x="12"
                  y="82"
                  width="172"
                  height="42"
                  rx="6"
                  fill={isHealthy ? '#065f46' : isCritical ? '#9f1239' : '#78350f'}
                />
                <text x="98" y="98" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  GW: {active.clientGw}
                </text>
                <text x="98" y="113" textAnchor="middle" className="fill-amber-200 font-mono text-[7.5px]">
                  {active.clientStatus}
                </text>
              </g>

              {/* Root Cause Diagnosis Banner (Bottom) */}
              <g transform="translate(16, 174)">
                <rect width="628" height="48" rx="9" fill="#0f172a" stroke={active.accentHex} strokeWidth="1.6" />
                <text x="16" y="19" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  DIAGNOSIS &amp; ROOT CAUSE:
                </text>
                <text x="16" y="36" className="fill-slate-100 font-mono text-[8.5px]">
                  {active.rootCause}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Remediation CLI + Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Remediation CLI Block */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Remediation / Fix Commands ({active.label})</span>
            <span className="text-emerald-300">R1</span>
          </div>
          <div className="space-y-1 text-[11px]">
            {active.fixCli.map((line, i) => (
              <div
                key={i}
                className={
                  line.startsWith('!')
                    ? 'text-amber-300'
                    : 'font-bold text-emerald-300'
                }
              >
                {line}
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Live IOS Verification Outputs
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-binding', label: 'binding' },
                  { id: 'sh-pool', label: 'pool' },
                  { id: 'sh-conflict', label: 'conflict' },
                  { id: 'debug-events', label: 'debug events' },
                ] as { id: VerifyTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setVerifyTab(t.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                    verifyTab === t.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-100">
            {verifyTab === 'sh-binding' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">R1# show ip dhcp binding</div>
                <div className="text-slate-200">
                  IP address       Client-ID           Lease expiration  Type
                </div>
                {scenario === 'service-off' ? (
                  <div className="font-bold text-rose-300">
                    ! No bindings — DHCP service is administratively disabled.
                  </div>
                ) : scenario === 'pool-exhausted' ? (
                  <div className="font-bold text-rose-300">
                    192.168.10.11 ... 192.168.10.254  (244/244 active — FULL!)
                  </div>
                ) : (
                  <div className="font-bold text-emerald-300">
                    {scenario === 'ip-conflict' ? '192.168.10.15' : '192.168.10.11'}    0100.5056.aa10.01   24 hours          Automatic
                  </div>
                )}
              </div>
            )}

            {verifyTab === 'sh-pool' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">R1# show ip dhcp pool LAN_VLAN10</div>
                <div className={scenario === 'pool-exhausted' ? 'font-bold text-rose-300' : 'text-emerald-300'}>
                  Pool LAN_VLAN10 : Total = 254 · Leased = {scenario === 'pool-exhausted' ? '244 (100% FULL!)' : '12'}
                </div>
                <div className="text-sky-300">
                  Subnet: 192.168.10.0 /24 · Excluded: .10.1 – .10.10
                </div>
              </div>
            )}

            {verifyTab === 'sh-conflict' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">R1# show ip dhcp conflict</div>
                {scenario === 'ip-conflict' ? (
                  <div className="font-bold text-amber-300">
                    192.168.10.11    Ping    Dec 14 2026 07:42 PM  (Static printer!)
                  </div>
                ) : (
                  <div className="text-emerald-300">
                    ! 0 IP conflicts logged in DHCP conflict database.
                  </div>
                )}
              </div>
            )}

            {verifyTab === 'debug-events' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">R1# debug ip dhcp server events</div>
                {scenario === 'pool-exhausted' && (
                  <div className="font-bold text-rose-300">
                    DHCPD: there is no address pool for 192.168.10.0 (all addresses leased).
                  </div>
                )}
                {scenario === 'ip-conflict' && (
                  <div className="font-bold text-amber-300">
                    DHCPD: pinged 192.168.10.11 — conflict detected! Offering 192.168.10.15 instead.
                  </div>
                )}
                {scenario === 'service-off' && (
                  <div className="font-bold text-rose-300">
                    ! No debug output — UDP 67 listener is stopped (no service dhcp).
                  </div>
                )}
                {(scenario === 'healthy' || scenario === 'wrong-gateway') && (
                  <div className="text-emerald-300">
                    DHCPD: assigned 192.168.10.11 to client 0100.5056.aa10.01 (GW: {active.clientGw}).
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Active Leases
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show ip dhcp binding
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Pool Utilization
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show ip dhcp pool
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            IP Conflicts
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show ip dhcp conflict
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Clear Tables
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            clear ip dhcp binding|conflict *
          </div>
        </div>
      </div>
    </div>
  );
}
