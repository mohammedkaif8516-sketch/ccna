'use client';

import React, { useState } from 'react';

type HsrpScenario = 'normal' | 'r1-down' | 'r1-recovered';
type HsrpVersion = 'v2' | 'v1';
type VerifyCmd = 'sh-standby-br' | 'sh-standby' | 'vmac-multicast' | 'fhrp-compare';

export default function HsrpFirstHopRedundancyVisual() {
  const [scenario, setScenario] = useState<HsrpScenario>('normal');
  const [preemptOn, setPreemptOn] = useState<boolean>(true);
  const [version, setVersion] = useState<HsrpVersion>('v2');
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('sh-standby-br');

  const isNormal = scenario === 'normal';
  const isR1Down = scenario === 'r1-down';
  const isR1Recovered = scenario === 'r1-recovered';

  // Determine which router is Active and which is Standby
  const r1IsActive = isNormal || (isR1Recovered && preemptOn);
  const activeRouter = r1IsActive ? 'R1' : 'R2';
  const standbyRouter = isR1Down ? 'None (R1 Down)' : r1IsActive ? 'R2' : 'R1';

  const vmac =
    version === 'v2' ? '0000.0C9F.F00A (Group 10)' : '0000.0C07.AC0A (Group 10)';
  const multicastIp = version === 'v2' ? '224.0.0.102 (UDP 1985)' : '224.0.0.2 (UDP 1985)';

  const getCaption = (): string => {
    if (isNormal) {
      return 'Normal HSRP Operation: R1 (Priority 110 > default 100) is Active and owns Virtual IP 192.168.10.1 + Virtual MAC; R2 sits in Standby sending Hellos every 3s (Hold 10s).';
    }
    if (isR1Down) {
      return 'R1 Failure (10s Hold Timer Expires): R2 misses 3 consecutive Hellos from R1, seamlessly assumes the Active role, and sends a Gratuitous ARP so PC1 keeps using 192.168.10.1 uninterrupted.';
    }
    if (preemptOn) {
      return 'R1 Recovered WITH Preempt ("standby 10 preempt"): Because R1 has higher priority (110 > 100), R1 immediately reclaims the Active gateway role from R2.';
    }
    return 'R1 Recovered WITHOUT Preempt: Even though R1 has higher priority (110 > 100), R2 remains Active until R2 fails or "standby 10 preempt" is configured on R1.';
  };

  const bannerClasses = isR1Down
    ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
    : isR1Recovered && !preemptOn
    ? 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = isR1Down
    ? 'animate-pulse bg-amber-600'
    : isR1Recovered && !preemptOn
    ? 'bg-indigo-600'
    : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              First Hop Redundancy · HSRP
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              HSRP (Hot Standby Router Protocol): Active/Standby Gateways &amp; Preemption
            </h3>
          </div>

          {/* Primary Failover & Recovery Scenario Switcher */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setScenario('normal')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isNormal
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              1. Normal (R1 Active)
            </button>
            <button
              type="button"
              onClick={() => setScenario('r1-down')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isR1Down
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              2. Fail R1 (R2 Takes Over)
            </button>
            <button
              type="button"
              onClick={() => setScenario('r1-recovered')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                isR1Recovered
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              3. R1 Recovers (Preempt Test)
            </button>
          </div>
        </div>

        {/* Sub-Controls: Preempt Toggle & HSRPv1 vs HSRPv2 */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreemptOn((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                preemptOn
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-amber-400 bg-amber-50 text-amber-950'
              }`}
            >
              R1 Preempt: {preemptOn ? 'ON (standby 10 preempt) ✓' : 'OFF (Default) !'}
            </button>

            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setVersion('v2')}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  version === 'v2'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                HSRPv2 (Recommended)
              </button>
              <button
                type="button"
                onClick={() => setVersion('v1')}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  version === 'v1'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                HSRPv1
              </button>
            </div>
          </div>

          <span className="font-mono text-[11px] font-bold text-slate-800">
            Active: {activeRouter} · Standby: {standbyRouter}
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: R1 & R2 Virtual Router Group 10 <-> SW1 <-> PC1 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 296" className="h-auto w-full select-none">
              {/* Upstream WAN / Core Cloud (Top Center) */}
              <g transform="translate(225, 8)">
                <rect width="210" height="36" rx="18" fill="#0f172a" stroke="#64748b" strokeWidth="1.6" />
                <text x="105" y="22" textAnchor="middle" className="fill-sky-300 font-mono text-[9.5px] font-bold">
                  Enterprise Core / Internet WAN
                </text>
              </g>

              {/* WAN Uplinks from R1 & R2 */}
              <line
                x1="150"
                y1="66"
                x2="265"
                y2="44"
                stroke={isR1Down ? '#e11d48' : r1IsActive ? '#059669' : '#94a3b8'}
                strokeWidth={r1IsActive ? '3.5' : '2'}
                strokeDasharray={isR1Down ? '5 4' : undefined}
              />
              <line
                x1="510"
                y1="66"
                x2="395"
                y2="44"
                stroke={!r1IsActive ? '#059669' : '#94a3b8'}
                strokeWidth={!r1IsActive ? '3.5' : '2'}
              />

              {/* HSRP Hello Heartbeat Link Between R1 & R2 */}
              <line
                x1="234"
                y1="104"
                x2="426"
                y2="104"
                stroke={isR1Down ? '#e11d48' : '#4f46e5'}
                strokeWidth="2.6"
                strokeDasharray="5 4"
              />
              <rect
                x="248"
                y="84"
                width="164"
                height="38"
                rx="9"
                fill={isR1Down ? '#9f1239' : '#1e1b4b'}
                stroke={isR1Down ? '#fb7185' : '#818cf8'}
                strokeWidth="1.6"
              />
              <text x="330" y="100" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                {isR1Down ? 'HOLD TIMER (10s) EXPIRED !' : 'HSRP HELLO (3s / Hold 10s)'}
              </text>
              <text x="330" y="113" textAnchor="middle" className="fill-indigo-200 font-mono text-[7.5px]">
                {multicastIp}
              </text>

              {/* R1 Gateway Card (Left) */}
              <g transform="translate(24, 60)">
                <rect
                  width="210"
                  height="92"
                  rx="12"
                  fill={isR1Down ? '#4c0519' : '#0f172a'}
                  stroke={isR1Down ? '#fb7185' : r1IsActive ? '#10b981' : '#4f46e5'}
                  strokeWidth={r1IsActive ? '2.8' : '2'}
                />
                <text x="105" y="21" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  R1 · Gi0/0 (192.168.10.2)
                </text>
                <rect
                  x="16"
                  y="30"
                  width="178"
                  height="22"
                  rx="5"
                  fill={isR1Down ? '#9f1239' : r1IsActive ? '#065f46' : '#1e1b4b'}
                />
                <text x="105" y="44.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {isR1Down
                    ? 'STATE: INIT / DOWN ✕'
                    : r1IsActive
                    ? 'STATE: ACTIVE (Owns VIP) ★'
                    : 'STATE: STANDBY (No Preempt)'}
                </text>
                <text x="105" y="68" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  Priority: 110 · Preempt: {preemptOn ? 'ON' : 'OFF'}
                </text>
                <text x="105" y="82" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                  Physical MAC: 0011.2233.0001
                </text>
              </g>

              {/* R2 Gateway Card (Right) */}
              <g transform="translate(426, 60)">
                <rect
                  width="210"
                  height="92"
                  rx="12"
                  fill="#0f172a"
                  stroke={!r1IsActive ? '#10b981' : '#4f46e5'}
                  strokeWidth={!r1IsActive ? '2.8' : '2'}
                />
                <text x="105" y="21" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  R2 · Gi0/0 (192.168.10.3)
                </text>
                <rect
                  x="16"
                  y="30"
                  width="178"
                  height="22"
                  rx="5"
                  fill={!r1IsActive ? '#065f46' : '#1e1b4b'}
                />
                <text x="105" y="44.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {!r1IsActive ? 'STATE: ACTIVE (Owns VIP) ★' : 'STATE: STANDBY (Backup)'}
                </text>
                <text x="105" y="68" textAnchor="middle" className="fill-sky-300 font-mono text-[8.5px] font-bold">
                  Priority: 100 (Default)
                </text>
                <text x="105" y="82" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                  Physical MAC: 0011.2233.0002
                </text>
              </g>

              {/* Data Forwarding Wires: R1/R2 <-> Access Switch SW1 */}
              <line
                x1="150"
                y1="152"
                x2="260"
                y2="196"
                stroke={isR1Down ? '#e11d48' : r1IsActive ? '#059669' : '#94a3b8'}
                strokeWidth={r1IsActive ? '4.5' : '2.4'}
                strokeDasharray={r1IsActive ? undefined : '5 4'}
              />
              <line
                x1="510"
                y1="152"
                x2="400"
                y2="196"
                stroke={!r1IsActive ? '#059669' : '#94a3b8'}
                strokeWidth={!r1IsActive ? '4.5' : '2.4'}
                strokeDasharray={!r1IsActive ? undefined : '5 4'}
              />

              {/* Virtual Router Overlay Pill (Shared VIP + VMAC) */}
              <g transform="translate(226, 134)">
                <rect width="208" height="48" rx="10" fill="#065f46" stroke="#34d399" strokeWidth="1.8" />
                <text x="104" y="17" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  Virtual IP: 192.168.10.1
                </text>
                <text x="104" y="31" textAnchor="middle" className="fill-emerald-200 font-mono text-[8px] font-bold">
                  vMAC: {vmac}
                </text>
                <text x="104" y="42.5" textAnchor="middle" className="fill-amber-200 font-mono text-[7.5px]">
                  Answered by: {activeRouter}
                </text>
              </g>

              {/* Access Switch SW1 (Bottom Center) */}
              <g transform="translate(215, 196)">
                <rect width="230" height="36" rx="9" fill="#0f172a" stroke="#4f46e5" strokeWidth="1.8" />
                <text x="115" y="16" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  SW1 (L2 Access Switch · VLAN 10)
                </text>
                <text x="115" y="29" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px]">
                  Learns vMAC on {activeRouter}’s trunk port
                </text>
              </g>

              {/* Wire SW1 -> PC1 */}
              <line x1="330" y1="232" x2="330" y2="246" stroke="#059669" strokeWidth="4" />

              {/* End Host PC1 (Bottom) */}
              <g transform="translate(135, 246)">
                <rect width="390" height="42" rx="9" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
                <text x="195" y="17" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  PC1 (192.168.10.25)  ·  Default Gateway: 192.168.10.1 (Never Changes!)
                </text>
                <text x="195" y="32" textAnchor="middle" className="fill-emerald-900 font-mono text-[8.5px] font-bold">
                  ARP Cache: 192.168.10.1 → {vmac.split(' ')[0]}  (Routed via {activeRouter} ✓)
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS Config & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS HSRP Config (R1 Active + R2 Standby) */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Cisco IOS HSRP Configuration (R1 &amp; R2)</span>
            <span className="text-emerald-300">Group 10 · {version.toUpperCase()}</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! R1 (Primary Gateway — Priority 110)</div>
            <div className="text-indigo-300">R1(conf)# interface GigabitEthernet0/0</div>
            <div>R1(conf-if)# ip address 192.168.10.2 255.255.255.0</div>
            {version === 'v2' && (
              <div className="text-sky-300">R1(conf-if)# standby version 2</div>
            )}
            <div className="font-bold text-emerald-300">R1(conf-if)# standby 10 ip 192.168.10.1</div>
            <div className="text-emerald-300">R1(conf-if)# standby 10 priority 110</div>
            <div
              className={
                preemptOn
                  ? 'font-bold text-amber-300'
                  : 'text-rose-300 line-through'
              }
            >
              R1(conf-if)# standby 10 preempt
            </div>

            <div className="pt-1 text-amber-300">! R2 (Backup Gateway — Default Priority 100)</div>
            <div className="text-indigo-300">R2(conf)# interface GigabitEthernet0/0</div>
            <div>R2(conf-if)# ip address 192.168.10.3 255.255.255.0</div>
            {version === 'v2' && (
              <div className="text-sky-300">R2(conf-if)# standby version 2</div>
            )}
            <div className="text-slate-200">R2(conf-if)# standby 10 ip 192.168.10.1</div>
          </div>
        </div>

        {/* Interactive Verification & Comparison Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Protocol Reference
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-standby-br', label: 'standby brief' },
                  { id: 'sh-standby', label: 'show standby' },
                  { id: 'vmac-multicast', label: 'v1 vs v2' },
                  { id: 'fhrp-compare', label: 'HSRP vs VRRP vs GLBP' },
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
            {verifyCmd === 'sh-standby-br' && (
              <div className="space-y-1">
                <div className="text-slate-200">R2# show standby brief</div>
                <div className="text-slate-300">
                  Interface   Grp  Pri P State   Active          Standby         Virtual IP
                </div>
                <div className="font-bold text-emerald-300">
                  Gi0/0       10   100   {r1IsActive ? 'Standby' : 'Active '} {r1IsActive ? '192.168.10.2    local           ' : 'local           ' + (isR1Down ? 'unknown         ' : '192.168.10.2    ')}192.168.10.1
                </div>
              </div>
            )}

            {verifyCmd === 'sh-standby' && (
              <div className="space-y-0.5">
                <div className="text-slate-200">{activeRouter}# show standby</div>
                <div className="text-emerald-300">
                  GigabitEthernet0/0 - Group 10 (version {version === 'v2' ? '2' : '1'})
                </div>
                <div className="font-bold text-white">State is Active</div>
                <div className="text-sky-300">Virtual IP address is 192.168.10.1</div>
                <div className="text-indigo-200">Active virtual MAC address is {vmac.split(' ')[0]}</div>
                <div className="text-amber-300">
                  Hello time 3 sec, hold time 10 sec · Preemption {preemptOn ? 'enabled' : 'disabled'}
                </div>
              </div>
            )}

            {verifyCmd === 'vmac-multicast' && (
              <div className="space-y-1">
                <div className="text-amber-300">
                  • HSRPv1: Groups 0–255 · Virtual MAC 0000.0C07.ACxx · Multicast 224.0.0.2
                </div>
                <div className="text-emerald-300">
                  • HSRPv2: Groups 0–4095 · Virtual MAC 0000.0C9F.Fxxx · Multicast 224.0.0.102
                </div>
                <div className="text-slate-200">
                  • Both versions use UDP port 1985 and default 3s Hello / 10s Hold timers.
                </div>
              </div>
            )}

            {verifyCmd === 'fhrp-compare' && (
              <div className="space-y-1">
                <div className="text-indigo-200">
                  • HSRP (Cisco Proprietary): 1 Active + 1 Standby · Preempt OFF by default.
                </div>
                <div className="text-emerald-300">
                  • VRRP (Open Standard RFC 5798): 1 Master + Backups · Preempt ON by default.
                </div>
                <div className="text-sky-300">
                  • GLBP (Cisco Proprietary): 1 AVG + up to 4 AVFs (active-active load balancing).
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
            Virtual Gateway
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Shared VIP + Virtual MAC (Active owns)
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Election &amp; Preempt
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Highest Priority (def 100) · Preempt OFF
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Timers &amp; Port
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            Hello 3s · Hold 10s · UDP 1985
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            HSRPv2 vMAC
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            0000.0C9F.Fxxx (224.0.0.102)
          </div>
        </div>
      </div>
    </div>
  );
}
