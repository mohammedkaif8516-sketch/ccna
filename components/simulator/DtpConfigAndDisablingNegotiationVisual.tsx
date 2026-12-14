'use client';

import React, { useState } from 'react';

type PortRole = 'host-access' | 'switch-trunk';
type HardeningState = 'default-dtp' | 'static-only' | 'hardened-noneg';
type VerifyTab = 'sh-switchport' | 'sh-dtp' | 'cli-trap' | 'hardening-steps';

export default function DtpConfigAndDisablingNegotiationVisual() {
  const [portRole, setPortRole] = useState<PortRole>('switch-trunk');
  const [hardening, setHardening] = useState<HardeningState>('hardened-noneg');
  const [attackerActive, setAttackerActive] = useState<boolean>(false);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-switchport');

  const isHostPort = portRole === 'host-access';
  const isDefault = hardening === 'default-dtp';
  const isStaticOnly = hardening === 'static-only';
  const isHardened = hardening === 'hardened-noneg';

  // Determine DTP negotiation status & security outcome
  const dtpFramesSent = isHostPort ? isDefault : !isHardened;
  const rogueTrunkFormed = isHostPort && isDefault && attackerActive;
  const trunkDtpLeak = !isHostPort && !isHardened && attackerActive;

  const portLabel = isHostPort ? 'Fa0/10 (Host Port)' : 'Gi0/1 (Uplink Trunk)';

  const statusColor =
    rogueTrunkFormed || trunkDtpLeak
      ? '#e11d48'
      : isDefault || (!isHostPort && isStaticOnly)
      ? '#d97706'
      : '#059669';

  const getStatusBadge = (): string => {
    if (rogueTrunkFormed) return 'ROGUE TRUNK FORMED (VLAN HOPPING) ✕';
    if (trunkDtpLeak) return 'DTP FRAMES LEAKING EVERY 30s !';
    if (isHostPort && !isDefault) return 'HARDENED ACCESS (DTP OFF) ✓';
    if (!isHostPort && isHardened) return 'HARDENED TRUNK (NONEGOTIATE) ✓';
    if (!isHostPort && isStaticOnly) return 'STATIC TRUNK (DTP STILL ON) !';
    return 'DEFAULT DYNAMIC AUTO (DTP ON) !';
  };

  const getCaption = (): string => {
    if (isHostPort) {
      if (isDefault) {
        return attackerActive
          ? 'VLAN Hopping Risk: Fa0/10 is in default Dynamic Auto—an attacker sending spoofed DTP Desirable frames negotiates a rogue 802.1Q trunk and gains access to all VLANs.'
          : 'Unsecured Host Port: Fa0/10 defaults to Dynamic Auto (DTP ON). Run "switchport mode access" to lock it as an access port and stop DTP negotiation.';
      }
      return 'Hardened Access Port: "switchport mode access" statically forces Fa0/10 into access mode and automatically disables DTP—spoofed DTP frames from end hosts are ignored.';
    }

    // Switch-to-Switch Trunk Port
    if (isDefault) {
      return 'Default Dynamic Trunking: Gi0/1 relies on DTP to negotiate trunking—both ends should be statically forced to trunk and have DTP disabled.';
    }
    if (isStaticOnly) {
      return 'Common Exam Trap: "switchport mode trunk" forces trunking, but the port STILL sends DTP frames every 30 seconds until you add "switchport nonegotiate".';
    }
    return 'Hardened Static Trunk: "switchport mode trunk" + "switchport nonegotiate" locks Gi0/1 as an 802.1Q trunk and stops all DTP frame transmission (recommended on both ends).';
  };

  const bannerClasses =
    rogueTrunkFormed || trunkDtpLeak
      ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
      : dtpFramesSent
      ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
      : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses =
    rogueTrunkFormed || trunkDtpLeak
      ? 'animate-pulse bg-rose-600'
      : dtpFramesSent
      ? 'bg-amber-600'
      : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · DTP Hardening
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DTP Configuration &amp; Disabling Negotiation (switchport nonegotiate)
            </h3>
          </div>

          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: statusColor }}
          >
            {getStatusBadge()}
          </span>
        </div>

        {/* Port Type & Hardening Level Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setPortRole('switch-trunk');
                  setAttackerActive(false);
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  !isHostPort
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                Switch Uplink (Gi0/1)
              </button>
              <button
                type="button"
                onClick={() => {
                  setPortRole('host-access');
                  setHardening('default-dtp');
                  setAttackerActive(true);
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  isHostPort
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                Host Access Port (Fa0/10)
              </button>
            </div>

            <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setHardening('default-dtp')}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                  isDefault
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                1. Default (Dynamic Auto)
              </button>
              <button
                type="button"
                onClick={() => setHardening('static-only')}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                  isStaticOnly
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {isHostPort ? '2. mode access' : '2. mode trunk (DTP On)'}
              </button>
              {!isHostPort && (
                <button
                  type="button"
                  onClick={() => setHardening('hardened-noneg')}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                    isHardened
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  3. trunk + nonegotiate ✓
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAttackerActive((v) => !v)}
            className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors ${
              attackerActive
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {attackerActive
              ? 'Stop DTP Spoof Test'
              : isHostPort
              ? '⚡ Send Spoofed DTP Frame'
              : '⚡ Sniff / Test DTP on Link'}
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: SW1 Port <-> Link <-> Peer Switch / Host */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 222" className="h-auto w-full select-none">
              {/* Primary Link Wire */}
              <line
                x1="214"
                y1="92"
                x2="446"
                y2="92"
                stroke={statusColor}
                strokeWidth="5"
                strokeDasharray={rogueTrunkFormed || trunkDtpLeak ? '6 5' : undefined}
              />

              {/* Top Wire Annotation */}
              <text
                x="330"
                y="42"
                textAnchor="middle"
                className={`font-mono text-[8.5px] font-bold ${
                  dtpFramesSent ? 'fill-amber-900' : 'fill-emerald-900'
                }`}
              >
                {dtpFramesSent
                  ? 'SW1 → DTP Frames Active (Every 30s) →'
                  : 'SW1: Zero DTP Frames Transmitted ✓'}
              </text>

              {/* Center Status Pill */}
              <g transform="translate(226, 66)">
                <rect width="208" height="52" rx="11" fill={statusColor} />
                <text x="104" y="22" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {rogueTrunkFormed
                    ? 'ROGUE TRUNK ACTIVE ✕'
                    : isHostPort
                    ? isDefault
                      ? 'VULNERABLE ACCESS !'
                      : 'LOCKED ACCESS ✓'
                    : isHardened
                    ? 'STATIC TRUNK · DTP OFF ✓'
                    : 'TRUNK · DTP STILL ON !'}
                </text>
                <text x="104" y="38" textAnchor="middle" className="fill-white font-mono text-[8px] font-semibold">
                  Negotiation of Trunking: {dtpFramesSent ? 'On' : 'Off'}
                </text>
              </g>

              {/* Bottom Wire Annotation */}
              <text
                x="330"
                y="148"
                textAnchor="middle"
                className={`font-mono text-[8.5px] font-bold ${
                  rogueTrunkFormed ? 'fill-rose-800' : 'fill-slate-800'
                }`}
              >
                {rogueTrunkFormed
                  ? '← Attacker Spoofs DTP Desirable → Trunk Negotiated!'
                  : attackerActive && isHostPort
                  ? '← Spoofed DTP Frame Ignored by Static Access Port ✓'
                  : !isHostPort
                  ? 'Best Practice: Configure nonegotiate on BOTH SW1 & SW2'
                  : 'Host ports should never negotiate trunking'}
              </text>

              {/* SW1 Card (Left) */}
              <g transform="translate(18, 26)">
                <rect
                  width="196"
                  height="132"
                  rx="12"
                  fill="#0f172a"
                  stroke={statusColor}
                  strokeWidth="2.4"
                />
                <text x="98" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW1 · {portLabel}
                </text>

                <rect x="12" y="34" width="172" height="36" rx="6" fill="#1e293b" stroke="#64748b" />
                <text x="98" y="49" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Admin Mode:
                </text>
                <text x="98" y="63" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {isDefault
                    ? 'dynamic auto (default)'
                    : isHostPort
                    ? 'static access'
                    : isHardened
                    ? 'trunk + nonegotiate'
                    : 'trunk (DTP active)'}
                </text>

                <rect
                  x="12"
                  y="78"
                  width="172"
                  height="42"
                  rx="6"
                  fill={dtpFramesSent ? '#78350f' : '#065f46'}
                />
                <text x="98" y="95" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  DTP Status: {dtpFramesSent ? 'NEGOTIATING' : 'DISABLED ✓'}
                </text>
                <text x="98" y="110" textAnchor="middle" className="fill-amber-200 font-mono text-[7.5px]">
                  {isHostPort && !isDefault
                    ? 'mode access disables DTP'
                    : isHardened
                    ? 'nonegotiate stops DTP'
                    : 'Sends DTP every 30s'}
                </text>
              </g>

              {/* Peer Card (Right): SW2 or Host/Attacker */}
              <g transform="translate(446, 26)">
                <rect
                  width="196"
                  height="132"
                  rx="12"
                  fill="#0f172a"
                  stroke={rogueTrunkFormed ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="98" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  {isHostPort
                    ? attackerActive
                      ? 'Rogue Host / Attacker'
                      : 'End Host (PC1)'
                    : 'SW2 · Gi0/1 (Peer)'}
                </text>

                <rect
                  x="12"
                  y="34"
                  width="172"
                  height="36"
                  rx="6"
                  fill={rogueTrunkFormed ? '#4c0519' : '#1e293b'}
                  stroke={rogueTrunkFormed ? '#fb7185' : '#64748b'}
                />
                <text x="98" y="49" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  {isHostPort ? 'Behavior:' : 'Peer Config:'}
                </text>
                <text x="98" y="63" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {isHostPort
                    ? attackerActive
                      ? 'Injects DTP Desirable!'
                      : 'Normal Access Traffic'
                    : 'trunk + nonegotiate'}
                </text>

                <rect
                  x="12"
                  y="78"
                  width="172"
                  height="42"
                  rx="6"
                  fill={rogueTrunkFormed ? '#9f1239' : '#1e1b4b'}
                />
                <text x="98" y="95" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {rogueTrunkFormed
                    ? 'ACCESSES ALL VLANS ✕'
                    : isHostPort
                    ? 'Restricted to VLAN 10 ✓'
                    : '802.1Q Trunk Active ✓'}
                </text>
                <text x="98" y="110" textAnchor="middle" className="fill-indigo-200 font-mono text-[7.5px]">
                  {isHostPort
                    ? 'No trunking allowed on edge'
                    : 'Static match on both ends'}
                </text>
              </g>

              {/* Bottom Rule Strip */}
              <g transform="translate(18, 174)">
                <rect width="624" height="34" rx="8" fill="#0f172a" />
                <text x="312" y="21" textAnchor="middle" className="fill-slate-100 font-mono text-[9px] font-semibold">
                  Rule: &quot;switchport nonegotiate&quot; only works after &quot;switchport mode trunk&quot; or &quot;switchport mode access&quot; — never on dynamic ports.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS Configuration Block */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS Configuration ({portLabel})</span>
            <span className="text-emerald-300">SW1</span>
          </div>
          <div className="space-y-1 text-[11px]">
            {isHostPort ? (
              <>
                <div className="text-indigo-300">(conf)# interface FastEthernet0/10</div>
                {isDefault ? (
                  <>
                    <div className="text-amber-300">
                      ! Default state: switchport mode dynamic auto (DTP enabled!)
                    </div>
                    <div className="text-rose-300">
                      ! Risk: Vulnerable to spoofed DTP trunk negotiation
                    </div>
                  </>
                ) : (
                  <>
                    <div className="font-bold text-emerald-300">
                      (conf-if)# switchport mode access
                    </div>
                    <div className="text-sky-300">
                      (conf-if)# switchport access vlan 10
                    </div>
                    <div className="text-slate-200">
                      ! DTP is automatically disabled in static access mode
                    </div>
                  </>
                )}
              </>
            ) : (
              <>
                <div className="text-indigo-300">(conf)# interface GigabitEthernet0/1</div>
                {isDefault ? (
                  <div className="text-amber-300">
                    ! Default state: switchport mode dynamic auto (DTP enabled)
                  </div>
                ) : (
                  <>
                    <div className="text-slate-200">
                      ! Older Catalyst switches may require: switchport trunk encapsulation dot1q
                    </div>
                    <div className="font-bold text-emerald-300">
                      (conf-if)# switchport mode trunk
                    </div>
                    <div
                      className={
                        isHardened
                          ? 'font-bold text-amber-300'
                          : 'text-rose-300 line-through'
                      }
                    >
                      (conf-if)# switchport nonegotiate
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; CLI Traps
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-switchport', label: 'switchport' },
                  { id: 'sh-dtp', label: 'show dtp int' },
                  { id: 'cli-trap', label: 'CLI Trap' },
                  { id: 'hardening-steps', label: 'Checklist' },
                ] as { id: VerifyTab; label: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setVerifyTab(c.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                    verifyTab === c.id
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
            {verifyTab === 'sh-switchport' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">
                  SW1# show interfaces {isHostPort ? 'Fa0/10' : 'Gi0/1'} switchport
                </div>
                <div className="text-indigo-200">
                  Administrative Mode:{' '}
                  {isDefault
                    ? 'dynamic auto'
                    : isHostPort
                    ? 'static access'
                    : 'trunk'}
                </div>
                <div className="font-bold text-emerald-300">
                  Operational Mode:{' '}
                  {rogueTrunkFormed || !isHostPort ? 'trunk' : 'static access'}
                </div>
                <div className={dtpFramesSent ? 'font-bold text-amber-300' : 'font-bold text-emerald-300'}>
                  Negotiation of Trunking: {dtpFramesSent ? 'On' : 'Off'}
                </div>
              </div>
            )}

            {verifyTab === 'sh-dtp' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">
                  SW1# show dtp interface {isHostPort ? 'Fa0/10' : 'Gi0/1'}
                </div>
                <div className="text-sky-300">
                  DTP packets sent: {dtpFramesSent ? '142 (Active every 30s)' : '0 (Disabled ✓)'}
                </div>
                <div className="text-amber-300">
                  Negotiation state: {dtpFramesSent ? 'Negotiating' : 'Off (Static)'}
                </div>
              </div>
            )}

            {verifyTab === 'cli-trap' && (
              <div className="space-y-1">
                <div className="text-slate-100">
                  SW1(conf-if)# switchport nonegotiate
                </div>
                <div className="font-bold text-rose-300">
                  Command rejected: Conflict between &apos;nonegotiate&apos; and &apos;dynamic&apos; status.
                </div>
                <div className="text-emerald-300">
                  ! Fix: Run &quot;switchport mode trunk&quot; (or &quot;mode access&quot;) FIRST, then &quot;switchport nonegotiate&quot;.
                </div>
              </div>
            )}

            {verifyTab === 'hardening-steps' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  1. Host ports: set &quot;switchport mode access&quot; (disables DTP).
                </div>
                <div className="text-sky-300">
                  2. Uplinks: set &quot;switchport mode trunk&quot; + &quot;switchport nonegotiate&quot; on BOTH ends.
                </div>
                <div className="text-amber-300">
                  3. Verify &quot;Negotiation of Trunking: Off&quot; in &quot;show interfaces switchport&quot;.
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
            Host Ports
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            switchport mode access (DTP Off)
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Trunk Ports
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            mode trunk + switchport nonegotiate
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Order Trap
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            nonegotiate rejected on dynamic ports
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Verify Command
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show int &lt;port&gt; switchport
          </div>
        </div>
      </div>
    </div>
  );
}
