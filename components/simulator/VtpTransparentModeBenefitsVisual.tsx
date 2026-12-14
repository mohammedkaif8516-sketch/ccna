'use client';

import React, { useState } from 'react';

type BenefitScenario =
  | 'rogue-rev-shield'
  | 'ext-vlan-1006'
  | 'transit-relay'
  | 'zero-rev-safety';

type VerifyTab = 'sh-vtp-status' | 'sh-vlan-brief' | 'transparent-vs-off' | 'best-practice';

interface BenefitSpec {
  id: BenefitScenario;
  label: string;
  badge: string;
  accentHex: string;
  sw2Status: string;
  sw3Status: string;
  linkLabel: string;
  caption: string;
  cliNote: string[];
}

const BENEFITS: Record<BenefitScenario, BenefitSpec> = {
  'rogue-rev-shield': {
    id: 'rogue-rev-shield',
    label: '1. Rogue Rev Shield',
    badge: 'IMMUNE TO REVISION OVERWRITE ✓',
    accentHex: '#059669',
    sw2Status: 'Transp (Rev 0) · Unchanged ✓',
    sw3Status: 'Client · VLAN 10, 20 Intact ✓',
    linkLabel: 'Rogue Rev 45 Ignored',
    caption:
      'Protection Against Revision Overwrite: Even if a switch with Revision 45 is plugged into a Transparent switch (SW2), SW2 ignores the update for its own VLAN database and stays at Revision 0.',
    cliNote: [
      '! Transparent switches never accept VTP VLAN overwrites:',
      'SW2(conf)# vtp mode transparent',
      '! Configuration revision remains 0 regardless of incoming advertisements',
    ],
  },
  'ext-vlan-1006': {
    id: 'ext-vlan-1006',
    label: '2. Extended VLANs (1006+)',
    badge: 'EXTENDED VLAN 1050 SUPPORTED ✓',
    accentHex: '#4f46e5',
    sw2Status: 'Local VLAN 1050 in running-cfg ✓',
    sw3Status: 'Client · Normal VLANs Only',
    linkLabel: 'Saved in NVRAM / Config',
    caption:
      'Extended-Range VLANs (1006–4094): In VTPv1/v2, Transparent mode lets you configure extended VLANs locally (such as VLAN 1050) and stores them in running-config / startup-config.',
    cliNote: [
      '! Create extended VLAN 1050 locally in Transparent mode:',
      'SW2(conf)# vtp mode transparent',
      'SW2(conf)# vlan 1050',
      'SW2(conf-vlan)# name EXT_LAB_1050',
    ],
  },
  'transit-relay': {
    id: 'transit-relay',
    label: '3. Transit Relay',
    badge: 'FORWARDS VTP OVER TRUNKS ✓',
    accentHex: '#d97706',
    sw2Status: 'Relays VTP (Rev stays 0) ✓',
    sw3Status: 'Client · Syncs VLAN 30 from SW1 ✓',
    linkLabel: 'SW1 → SW2 → SW3 Relay',
    caption:
      'Transparent Transit Relay: A Transparent switch sitting between a VTP Server (SW1) and VTP Client (SW3) still forwards VTP advertisements out its trunk ports (in VTPv2/v3, or matching version in VTPv1).',
    cliNote: [
      '! SW2 bridges VTP advertisements between SW1 and SW3:',
      'SW2# show vtp status',
      '! VTP Operating Mode : Transparent | Revision : 0',
    ],
  },
  'zero-rev-safety': {
    id: 'zero-rev-safety',
    label: '4. Revision Reset (0)',
    badge: 'RESETS REVISION TO 0 ON ENTRY ✓',
    accentHex: '#0284c7',
    sw2Status: 'Rev Reset: 28 → 0 ✓',
    sw3Status: 'Client · Protected from Stale Rev ✓',
    linkLabel: 'Safe Lab / Switch Prep',
    caption:
      'Automatic Revision Reset: Switching a used switch into VTP Transparent mode immediately resets its configuration revision to 0 — preventing accidental stale-VLAN pushes when redeploying switches.',
    cliNote: [
      '! Reset a switch revision to 0 before joining a domain:',
      'SW2(conf)# vtp mode transparent',
      'SW2(conf)# vtp mode client   ! Starts fresh at Revision 0',
    ],
  },
};

export default function VtpTransparentModeBenefitsVisual() {
  const [benefit, setBenefit] = useState<BenefitScenario>('rogue-rev-shield');
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-vtp-status');

  const active = BENEFITS[benefit];

  const bannerClasses =
    benefit === 'transit-relay'
      ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
      : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses =
    benefit === 'transit-relay' ? 'bg-amber-600' : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · VTP Transparent
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VTP Transparent Mode Benefits: Safety, Extended VLANs &amp; Relay
            </h3>
          </div>

          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: active.accentHex }}
          >
            {active.badge}
          </span>
        </div>

        {/* Benefit Scenario Selector */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Explore Benefit:</span>
            {(Object.keys(BENEFITS) as BenefitScenario[]).map((key) => {
              const b = BENEFITS[key];
              const isSelected = benefit === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBenefit(key)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {b.label}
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

      {/* Main Visual Stage: SW1 <-> SW2 (Transparent) <-> SW3 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 222" className="h-auto w-full select-none">
              {/* Trunk Wires */}
              <line x1="198" y1="90" x2="236" y2="90" stroke={active.accentHex} strokeWidth="4.5" />
              <line x1="424" y1="90" x2="462" y2="90" stroke={active.accentHex} strokeWidth="4.5" />

              <text x="217" y="74" textAnchor="middle" className="fill-slate-900 font-mono text-[7.5px] font-bold">
                Trunk
              </text>
              <text x="443" y="74" textAnchor="middle" className="fill-slate-900 font-mono text-[7.5px] font-bold">
                Trunk
              </text>

              {/* SW1 Card (Left) */}
              <g transform="translate(16, 20)">
                <rect width="182" height="140" rx="12" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.2" />
                <text x="91" y="22" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  {benefit === 'rogue-rev-shield' ? 'Rogue Switch (Rev 45)' : 'SW1 · VTP Server'}
                </text>
                <rect x="10" y="34" width="162" height="94" rx="6" fill="#1e293b" />
                <text x="91" y="54" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  {benefit === 'rogue-rev-shield'
                    ? 'Advertises High Rev 45'
                    : benefit === 'ext-vlan-1006'
                    ? 'Normal Range (1–1005)'
                    : 'Advertises VLAN 30'}
                </text>
                <text x="91" y="76" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  {benefit === 'rogue-rev-shield'
                    ? 'Wants to Overwrite DB'
                    : benefit === 'ext-vlan-1006'
                    ? 'Cannot Push VLAN 1050'
                    : 'Rev Increments (4 → 5)'}
                </text>
                <text x="91" y="102" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                  802.1Q Trunk Active
                </text>
              </g>

              {/* SW2 Card: Transparent Mode Spotlight (Center) */}
              <g transform="translate(236, 16)">
                <rect
                  width="188"
                  height="148"
                  rx="12"
                  fill="#0f172a"
                  stroke={active.accentHex}
                  strokeWidth="2.8"
                />
                <text x="94" y="22" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW2 · TRANSPARENT
                </text>
                <text x="94" y="36" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  {active.sw2Status}
                </text>
                <rect x="10" y="46" width="168" height="90" rx="6" fill="#1e293b" />
                <text x="94" y="64" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  {active.linkLabel}
                </text>
                <text x="18" y="84" className="fill-emerald-300 font-mono text-[7.5px] font-bold">
                  ✓ Ignores VTP DB overwrites
                </text>
                <text x="18" y="100" className="fill-sky-300 font-mono text-[7.5px] font-bold">
                  ✓ Allows local &amp; ext VLANs
                </text>
                <text x="18" y="116" className="fill-indigo-200 font-mono text-[7.5px] font-bold">
                  ✓ Forwards VTP on trunks
                </text>
              </g>

              {/* SW3 Card (Right) */}
              <g transform="translate(462, 20)">
                <rect width="182" height="140" rx="12" fill="#0f172a" stroke="#059669" strokeWidth="2.2" />
                <text x="91" y="22" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW3 · Downstream
                </text>
                <rect x="10" y="34" width="162" height="94" rx="6" fill="#1e293b" />
                <text x="91" y="56" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  {active.sw3Status}
                </text>
                <text x="91" y="80" textAnchor="middle" className="fill-sky-200 font-mono text-[7.5px]">
                  {benefit === 'transit-relay'
                    ? 'Receives relayed VTP frame'
                    : benefit === 'rogue-rev-shield'
                    ? 'Domain remains safe'
                    : 'Independent VLAN config'}
                </text>
              </g>

              {/* Bottom Rule Strip */}
              <g transform="translate(16, 178)">
                <rect width="628" height="34" rx="8" fill="#0f172a" />
                <text x="314" y="21" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  Enterprise Best Practice: Use VTP Transparent (or VTPv3 Off) on distribution/core switches to eliminate accidental VLAN wipeouts.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced CLI & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS Transparent Configuration */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS Transparent Mode CLI ({active.label})</span>
            <span className="text-emerald-300">SW2</span>
          </div>
          <div className="space-y-1 text-[11px]">
            {active.cliNote.map((line, idx) => (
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
              Verification &amp; Design Notes
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-vtp-status', label: 'vtp status' },
                  { id: 'sh-vlan-brief', label: 'vlan brief' },
                  { id: 'transparent-vs-off', label: 'Transp vs Off' },
                  { id: 'best-practice', label: 'Design Tip' },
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
                <div className="text-emerald-300">VTP Operating Mode      : Transparent</div>
                <div className="font-bold text-amber-300">Configuration Revision  : 0</div>
                <div className="text-sky-300">VTP Domain Name         : CORP_CAMPUS</div>
              </div>
            )}

            {verifyTab === 'sh-vlan-brief' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW2# show vlan brief</div>
                <div className="text-emerald-300">10   HR        active   Gi0/2</div>
                <div className="text-sky-300">
                  {benefit === 'ext-vlan-1006'
                    ? '1050 EXT_LAB_1050 active  (Stored in running-config ✓)'
                    : '20   IT        active   Gi0/3'}
                </div>
              </div>
            )}

            {verifyTab === 'transparent-vs-off' && (
              <div className="space-y-1">
                <div className="text-amber-300">
                  • Transparent relays VTP frames across trunks; VTPv3 &quot;Off&quot; stops VTP frames completely.
                </div>
                <div className="text-emerald-300">
                  • Both keep local VLANs in running-config/startup-config and stay at Revision 0.
                </div>
              </div>
            )}

            {verifyTab === 'best-practice' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • Always set new/lab switches to Transparent (or Off) before cabling them into production trunks.
                </div>
                <div className="text-sky-300">
                  • Remember to run &quot;write memory&quot; so local Transparent VLANs persist across reboots.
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
            Loop / Wipeout Shield
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Ignores higher revision overwrites
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Extended VLANs
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Supports local 1006–4094 VLANs
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Trunk Relay
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Forwards VTP frames out trunks
          </div>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-sky-900">
            Revision Counter
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            Always 0 · Saved in config file
          </div>
        </div>
      </div>
    </div>
  );
}
