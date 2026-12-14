'use client';

import React, { useState } from 'react';

type VtpTrap =
  | 'stale-high-rev'
  | 'domain-mismatch'
  | 'password-mismatch'
  | 'access-link-block'
  | 'transparent-mode';

type VerifyTab = 'sh-vtp-status' | 'sh-vtp-counters' | 'sh-int-trunk' | 'safe-join-fix';

interface TrapSpec {
  id: VtpTrap;
  label: string;
  badge: string;
  accentHex: string;
  sw2Role: string;
  sw2RevBefore: number;
  sw2RevAfter: number;
  sw2VlansBefore: string;
  sw2VlansAfter: string;
  linkLabel: string;
  caption: string;
  fixCli: string[];
  rootCause: string;
}

const TRAPS: Record<VtpTrap, TrapSpec> = {
  'stale-high-rev': {
    id: 'stale-high-rev',
    label: '1. High Revision Wipeout',
    badge: 'HIGH REVISION OVERWROTE CAMPUS VLANS ✕',
    accentHex: '#e11d48',
    sw2Role: 'Lab SW2 (Stale Rev 24)',
    sw2RevBefore: 24,
    sw2RevAfter: 24,
    sw2VlansBefore: 'VLAN 99 (Lab Only)',
    sw2VlansAfter: 'VLAN 99 (Pushed to SW1!)',
    linkLabel: 'Rev 24 > Rev 6 · Overwrote!',
    caption:
      'Classic VTP Revision Trap: Plugging in a used switch with Revision 24 (same domain) caused it to overwrite SW1’s Revision 6 VLAN database — deleting production VLANs 10 and 20.',
    fixCli: [
      '! Always reset a switch revision to 0 BEFORE trunking into a VTP domain:',
      'SW2(conf)# vtp mode transparent',
      'SW2(conf)# vtp domain TEMP_RESET',
      'SW2(conf)# vtp mode client',
      'SW2(conf)# vtp domain CORP_CAMPUS   ! Now Revision = 0 ✓',
    ],
    rootCause: 'A newly connected switch carried a higher configuration revision number in the same VTP domain.',
  },
  'domain-mismatch': {
    id: 'domain-mismatch',
    label: '2. Domain Mismatch',
    badge: 'VTP DOMAIN MISMATCH · NO SYNC ✕',
    accentHex: '#d97706',
    sw2Role: 'SW2 (Domain: WRONG_DOM)',
    sw2RevBefore: 2,
    sw2RevAfter: 2,
    sw2VlansBefore: 'VLAN 10 (Stale)',
    sw2VlansAfter: 'VLAN 10 (Not Updated)',
    linkLabel: 'Domain Mismatch · Ignored',
    caption:
      'Domain Name Mismatch: SW1 advertises domain "CORP_CAMPUS" while SW2 is configured with "WRONG_DOM" — SW2 discards all incoming VTP advertisements.',
    fixCli: [
      '! Match the exact case-sensitive VTP domain name on SW2:',
      'SW2(conf)# vtp domain CORP_CAMPUS',
      'SW2# show vtp status',
    ],
    rootCause: 'VTP domain name on SW2 does not match SW1 (case-sensitive).',
  },
  'password-mismatch': {
    id: 'password-mismatch',
    label: '3. Password Mismatch',
    badge: 'MD5 PASSWORD MISMATCH · DROPPED ✕',
    accentHex: '#d97706',
    sw2Role: 'SW2 (Wrong VTP Pass)',
    sw2RevBefore: 2,
    sw2RevAfter: 2,
    sw2VlansBefore: 'VLAN 10 (Stale)',
    sw2VlansAfter: 'VLAN 10 (MD5 Failed)',
    linkLabel: 'MD5 Digest Failed',
    caption:
      'VTP Password Mismatch: SW2’s MD5 hash of the VTP password does not match the digest inside SW1’s summary advertisements — SW2 drops the updates silently.',
    fixCli: [
      '! Configure the exact matching VTP password on SW2:',
      'SW2(conf)# vtp password Cisco123',
      'SW2# show vtp counters   ! Check MD5 digest errors',
    ],
    rootCause: 'Mismatched VTP password caused MD5 authentication failure on incoming advertisements.',
  },
  'access-link-block': {
    id: 'access-link-block',
    label: '4. Access Link Block',
    badge: 'LINK IS ACCESS MODE · VTP BLOCKED ✕',
    accentHex: '#e11d48',
    sw2Role: 'SW2 (Gi0/1 Access)',
    sw2RevBefore: 2,
    sw2RevAfter: 2,
    sw2VlansBefore: 'VLAN 10 (Stale)',
    sw2VlansAfter: 'VLAN 10 (No VTP Heard)',
    linkLabel: 'Access Port · Blocks VTP',
    caption:
      'Non-Trunk Inter-Switch Link: Gi0/1 between SW1 and SW2 is set to "switchport mode access" instead of trunk — VTP advertisements only travel across active trunk links.',
    fixCli: [
      '! Convert the inter-switch link to an 802.1Q trunk:',
      'SW1(conf)# interface GigabitEthernet0/1',
      'SW1(conf-if)# switchport mode trunk',
      'SW2(conf)# interface GigabitEthernet0/1',
      'SW2(conf-if)# switchport mode trunk',
    ],
    rootCause: 'Inter-switch link is not operating as a Layer 2 trunk.',
  },
  'transparent-mode': {
    id: 'transparent-mode',
    label: '5. Transparent Mode',
    badge: 'SW2 IN TRANSPARENT MODE · NO SYNC !',
    accentHex: '#4f46e5',
    sw2Role: 'SW2 (Mode: Transparent)',
    sw2RevBefore: 0,
    sw2RevAfter: 0,
    sw2VlansBefore: 'VLAN 10, 77 (Local)',
    sw2VlansAfter: 'VLAN 10, 77 (Not Synced)',
    linkLabel: 'Relays Only · Local Rev 0',
    caption:
      'Transparent Mode Behavior: SW2 is in Transparent mode (Revision 0), so it ignores SW1’s VLAN 30 update locally — verify whether SW2 was intentionally set to Transparent or left there by mistake.',
    fixCli: [
      '! If SW2 should receive VTP updates, set it to client mode:',
      'SW2(conf)# vtp mode client',
      'SW2# show vtp status',
    ],
    rootCause: 'SW2 is in VTP Transparent mode, which does not synchronize its local VLAN database from VTP advertisements.',
  },
};

export default function VtpTroubleshootingAndRevisionTrapsVisual() {
  const [trap, setTrap] = useState<VtpTrap>('stale-high-rev');
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-vtp-status');

  const active = TRAPS[trap];
  const isCritical = trap === 'stale-high-rev' || trap === 'access-link-block';

  const bannerClasses = isCritical
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : trap === 'transparent-mode'
    ? 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
    : 'bg-amber-50 text-amber-950 ring-1 ring-amber-200';

  const dotClasses = isCritical
    ? 'animate-pulse bg-rose-600'
    : trap === 'transparent-mode'
    ? 'bg-indigo-600'
    : 'animate-pulse bg-amber-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · VTP Troubleshooting
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VTP Troubleshooting &amp; Revision Traps
            </h3>
          </div>

          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: active.accentHex }}
          >
            {active.badge}
          </span>
        </div>

        {/* Trap Selector */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Simulate Trap:</span>
            {(Object.keys(TRAPS) as VtpTrap[]).map((key) => {
              const t = TRAPS[key];
              const isSelected = trap === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTrap(key)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                    isSelected
                      ? key === 'stale-high-rev' || key === 'access-link-block'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : key === 'transparent-mode'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {t.label}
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

      {/* Main Visual Stage: SW1 <-> Fault Link <-> SW2 Diagnostic View */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 236" className="h-auto w-full select-none">
              {/* Link Between SW1 and SW2 */}
              <line
                x1="210"
                y1="88"
                x2="450"
                y2="88"
                stroke={active.accentHex}
                strokeWidth="4.8"
                strokeDasharray="6 5"
              />

              {/* Center Fault Pill */}
              <g transform="translate(232, 62)">
                <rect width="196" height="52" rx="10" fill={active.accentHex} />
                <text x="98" y="21" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {active.linkLabel}
                </text>
                <text x="98" y="37" textAnchor="middle" className="fill-white font-mono text-[8px]">
                  Domain: CORP_CAMPUS
                </text>
              </g>

              {/* SW1 Card (Left) */}
              <g transform="translate(16, 18)">
                <rect width="194" height="146" rx="12" fill="#0f172a" stroke="#10b981" strokeWidth="2.4" />
                <text x="97" y="22" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW1 · Campus VTP Server
                </text>
                <rect x="12" y="32" width="170" height="102" rx="7" fill="#1e293b" />
                <text x="20" y="50" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  • Domain: CORP_CAMPUS
                </text>
                <text x="20" y="67" className="fill-sky-300 font-mono text-[8px] font-bold">
                  • Revision: {trap === 'stale-high-rev' ? '24 (Overwritten!)' : '6'}
                </text>
                <text x="20" y="84" className="fill-amber-300 font-mono text-[8px] font-bold">
                  • Password: Cisco123
                </text>
                <text
                  x="20"
                  y="104"
                  className={`font-mono text-[8px] font-bold ${
                    trap === 'stale-high-rev' ? 'fill-rose-300' : 'fill-emerald-300'
                  }`}
                >
                  {trap === 'stale-high-rev'
                    ? 'DB: VLAN 10, 20 WIPED!'
                    : 'DB: VLAN 10, 20, 30'}
                </text>
              </g>

              {/* SW2 Card (Right) */}
              <g transform="translate(450, 18)">
                <rect
                  width="194"
                  height="146"
                  rx="12"
                  fill="#0f172a"
                  stroke={active.accentHex}
                  strokeWidth="2.4"
                />
                <text x="97" y="22" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  {active.sw2Role}
                </text>
                <rect x="12" y="32" width="170" height="102" rx="7" fill="#1e293b" />
                <text x="20" y="50" className="fill-amber-300 font-mono text-[8px] font-bold">
                  • Rev: {active.sw2RevBefore} → {active.sw2RevAfter}
                </text>
                <text x="20" y="68" className="fill-sky-300 font-mono text-[8px] font-bold">
                  • Before: {active.sw2VlansBefore}
                </text>
                <text
                  x="20"
                  y="86"
                  className={`font-mono text-[8px] font-bold ${
                    trap === 'stale-high-rev' ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  • After: {active.sw2VlansAfter}
                </text>
                <text x="20" y="108" className="fill-slate-200 font-mono text-[7.5px]">
                  Check show vtp status
                </text>
              </g>

              {/* Root Cause Strip (Bottom) */}
              <g transform="translate(16, 176)">
                <rect width="628" height="46" rx="9" fill="#0f172a" stroke={active.accentHex} strokeWidth="1.6" />
                <text x="14" y="19" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  ROOT CAUSE:
                </text>
                <text x="14" y="35" className="fill-slate-100 font-mono text-[8.5px]">
                  {active.rootCause}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Remediation CLI + Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Remediation / Fix CLI */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Remediation Commands ({active.label})</span>
            <span className="text-emerald-300">Fix</span>
          </div>
          <div className="space-y-1 text-[11px]">
            {active.fixCli.map((line, idx) => (
              <div
                key={idx}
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
              Diagnostic Show Outputs
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-vtp-status', label: 'vtp status' },
                  { id: 'sh-vtp-counters', label: 'vtp counters' },
                  { id: 'sh-int-trunk', label: 'int trunk' },
                  { id: 'safe-join-fix', label: 'Safe Join' },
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
            {verifyTab === 'sh-vtp-status' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW2# show vtp status</div>
                <div className={trap === 'domain-mismatch' ? 'font-bold text-rose-300' : 'text-emerald-300'}>
                  VTP Domain Name          : {trap === 'domain-mismatch' ? 'WRONG_DOM' : 'CORP_CAMPUS'}
                </div>
                <div className={trap === 'transparent-mode' ? 'font-bold text-indigo-200' : 'text-sky-300'}>
                  VTP Operating Mode       : {trap === 'transparent-mode' ? 'Transparent' : 'Client'}
                </div>
                <div className={trap === 'stale-high-rev' ? 'font-bold text-rose-300' : 'text-amber-300'}>
                  Configuration Revision   : {active.sw2RevAfter}
                </div>
              </div>
            )}

            {verifyTab === 'sh-vtp-counters' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW2# show vtp counters</div>
                {trap === 'password-mismatch' ? (
                  <div className="font-bold text-rose-300">
                    VTP advertisements dropped due to MD5 digest error: 14 !
                  </div>
                ) : trap === 'access-link-block' ? (
                  <div className="text-amber-300">
                    Summary advertisements received: 0  (Gi0/1 is not a trunk!)
                  </div>
                ) : (
                  <div className="text-emerald-300">
                    Summary advertisements received: 8 · MD5 errors: 0
                  </div>
                )}
              </div>
            )}

            {verifyTab === 'sh-int-trunk' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW2# show interfaces trunk</div>
                {trap === 'access-link-block' ? (
                  <div className="font-bold text-rose-300">
                    ! Gi0/1 is in access mode — no trunking interfaces found.
                  </div>
                ) : (
                  <div className="text-emerald-300">
                    Gi0/1   on   802.1q   trunking   1
                  </div>
                )}
              </div>
            )}

            {verifyTab === 'safe-join-fix' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • Before adding a switch to an existing VTP domain, set mode to Transparent or change domain twice to reset Revision to 0.
                </div>
                <div className="text-amber-300">
                  • Or upgrade to VTPv3 with &quot;vtp primary vlan&quot; so only the promoted Primary Server can push VLAN changes.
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
            #1 Trap: High Revision
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Reset rev to 0 before joining domain
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Auth &amp; Domain Check
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show vtp status · show vtp counters
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Trunk Prerequisite
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show interfaces trunk
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Safest Alternative
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            VTPv3 Primary or Transparent/Off
          </div>
        </div>
      </div>
    </div>
  );
}
