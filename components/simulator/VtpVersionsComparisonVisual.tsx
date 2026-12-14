'use client';

import React, { useState } from 'react';

type VtpVer = 'v1' | 'v2' | 'v3';
type FeatureTest = 'extended-vlan' | 'rogue-rev' | 'private-vlan' | 'transparent-relay';
type VerifyTab = 'sh-vtp-status' | 'v3-primary' | 'v1-vs-v2' | 'migration';

interface ComparisonRow {
  feature: string;
  v1: string;
  v2: string;
  v3: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: 'VLAN Range',
    v1: '1–1005 (Normal only)',
    v2: '1–1005 (Normal only)',
    v3: '1–4094 (Normal + Extended)',
  },
  {
    feature: 'Server Protection',
    v1: 'None (Any higher rev wins)',
    v2: 'None (Any higher rev wins)',
    v3: 'Single Primary Server ✓',
  },
  {
    feature: 'Private VLANs (PVLAN)',
    v1: 'Not supported',
    v2: 'Not supported',
    v3: 'Supported ✓',
  },
  {
    feature: 'Password Storage',
    v1: 'Plaintext (MD5 on wire)',
    v2: 'Plaintext (MD5 on wire)',
    v3: 'Plaintext, Hidden, Secret ✓',
  },
  {
    feature: 'Transparent Relay',
    v1: 'Checks domain + version',
    v2: 'Relays without version check',
    v3: 'Relays without version check',
  },
  {
    feature: 'Off Mode / MST Sync',
    v1: 'No',
    v2: 'No',
    v3: 'Yes (VTP Off + MST DB) ✓',
  },
];

export default function VtpVersionsComparisonVisual() {
  const [selectedVer, setSelectedVer] = useState<VtpVer>('v3');
  const [featureTest, setFeatureTest] = useState<FeatureTest>('extended-vlan');
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-vtp-status');

  const verNum = selectedVer === 'v1' ? '1' : selectedVer === 'v2' ? '2' : '3';

  const getTestOutcome = (): {
    supported: boolean;
    badge: string;
    linkText: string;
    sw1Note: string;
    sw2Note: string;
    sw3Note: string;
    caption: string;
  } => {
    if (featureTest === 'extended-vlan') {
      if (selectedVer === 'v3') {
        return {
          supported: true,
          badge: 'VTPv3 · EXTENDED VLAN 2000 SYNCED ✓',
          linkText: 'VTPv3 Syncs VLAN 2000 →',
          sw1Note: 'Primary: VLAN 2000 Created',
          sw2Note: 'Transparent: Relays VTPv3',
          sw3Note: 'Client: VLAN 2000 Synced ✓',
          caption:
            'Extended VLANs (1006–4094): VTPv3 propagates the full 1–4094 VLAN range across Server and Client switches without forcing Transparent mode.',
        };
      }
      return {
        supported: false,
        badge: `${selectedVer.toUpperCase()} · EXTENDED VLAN 2000 BLOCKED ✕`,
        linkText: 'Normal Range (1–1005) Only ✕',
        sw1Note: 'Error: Extended VLANs Rejected',
        sw2Note: 'Only Transparent Allows Ext',
        sw3Note: 'Client: Cannot Learn 2000 ✕',
        caption: `${selectedVer.toUpperCase()} Limitation: Normal-range VLANs (1–1005) only. Creating VLAN 2000 on a ${selectedVer.toUpperCase()} Server fails — you must switch to Transparent mode or upgrade to VTPv3.`,
      };
    }

    if (featureTest === 'rogue-rev') {
      if (selectedVer === 'v3') {
        return {
          supported: true,
          badge: 'VTPv3 · ROGUE SWITCH BLOCKED BY PRIMARY ✓',
          linkText: 'Secondary Server Ignored ✓',
          sw1Note: 'Primary Server (Authoritative)',
          sw2Note: 'Rogue Switch (Rev 99 Blocked)',
          sw3Note: 'Client: Keeps Production DB ✓',
          caption:
            'Higher Revision Protection (VTPv3): Only the explicitly promoted Primary Server can advertise VLAN changes — a rogue switch with Revision 99 joins as a Secondary Server and cannot wipe the domain.',
        };
      }
      return {
        supported: false,
        badge: `${selectedVer.toUpperCase()} · PRODUCTION VLANS WIPED ✕`,
        linkText: 'Rev 99 Overwrites Domain !',
        sw1Note: 'SW1 Server Overwritten ✕',
        sw2Note: 'Rogue Switch (Rev 99 Wins!)',
        sw3Note: 'Client: Production DB Wiped ✕',
        caption: `${selectedVer.toUpperCase()} Vulnerability: Neither VTPv1 nor VTPv2 has a Primary Server concept — any switch in the same domain with a higher revision number overwrites all Servers and Clients.`,
      };
    }

    if (featureTest === 'private-vlan') {
      if (selectedVer === 'v3') {
        return {
          supported: true,
          badge: 'VTPv3 · PRIVATE VLANS PROPAGATED ✓',
          linkText: 'PVLAN Primary/Isolated Sync →',
          sw1Note: 'Primary: PVLAN 100/101/102',
          sw2Note: 'Transparent: Relays Frames',
          sw3Note: 'Client: PVLANs Synced ✓',
          caption:
            'Private VLANs (VTPv3): VTPv3 natively synchronizes Primary, Isolated, and Community Private VLANs across the domain, whereas VTPv1/v2 require Transparent mode for PVLANs.',
        };
      }
      return {
        supported: false,
        badge: `${selectedVer.toUpperCase()} · PVLAN NOT SUPPORTED ✕`,
        linkText: 'Must Use Transparent Mode ✕',
        sw1Note: 'PVLAN Rejected in Server Mode',
        sw2Note: 'Transparent Required for PVLAN',
        sw3Note: 'Client: No PVLAN Sync ✕',
        caption: `${selectedVer.toUpperCase()} Limitation: Private VLANs cannot be configured or advertised in ${selectedVer.toUpperCase()} Server/Client mode — switches must be set to VTP Transparent.`,
      };
    }

    // transparent-relay
    if (selectedVer === 'v1') {
      return {
        supported: false,
        badge: 'VTPv1 · TRANSPARENT CHECKS VERSION !',
        linkText: 'Version Mismatch = Dropped ✕',
        sw1Note: 'Server: Sends VTPv1 Frame',
        sw2Note: 'Transp: Checks Domain + Ver',
        sw3Note: 'Dropped if Ver Differs ✕',
        caption:
          'VTPv1 Transparent Relay: A VTPv1 Transparent switch inspects BOTH the VTP domain name and VTP version before forwarding advertisements — mismatched versions are dropped.',
      };
    }
    return {
      supported: true,
      badge: `${selectedVer.toUpperCase()} · TRANSPARENT RELAYS FREELY ✓`,
      linkText: 'Relays Without Version Check →',
      sw1Note: `Server: Sends ${selectedVer.toUpperCase()} Frame`,
      sw2Note: 'Transp: Ignores Version Check',
      sw3Note: 'Client: Receives VTP Frame ✓',
      caption: `${selectedVer.toUpperCase()} Transparent Relay: Transparent switches forward incoming VTP advertisements out other trunk ports without checking the VTP version number.`,
    };
  };

  const outcome = getTestOutcome();
  const accentHex = outcome.supported ? '#059669' : '#e11d48';

  const bannerClasses = outcome.supported
    ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
    : 'bg-rose-50 text-rose-950 ring-1 ring-rose-200';

  const dotClasses = outcome.supported ? 'bg-emerald-600' : 'animate-pulse bg-rose-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · VTP Evolution
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VTP Versions Comparison: VTPv1 vs. VTPv2 vs. VTPv3
            </h3>
          </div>

          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: accentHex }}
          >
            {outcome.badge}
          </span>
        </div>

        {/* Version Switcher & Feature Stress-Test Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Version:</span>
            {(['v1', 'v2', 'v3'] as VtpVer[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setSelectedVer(v)}
                className={`rounded-md px-3 py-1 font-mono text-xs font-semibold uppercase transition-all ${
                  selectedVer === v
                    ? v === 'v3'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                VTP{v}
              </button>
            ))}
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Test Feature:</span>
            {(
              [
                { id: 'extended-vlan', label: 'Extended VLAN 2000' },
                { id: 'rogue-rev', label: 'Rogue Rev 99' },
                { id: 'private-vlan', label: 'Private VLANs' },
                { id: 'transparent-relay', label: 'Transparent Relay' },
              ] as { id: FeatureTest; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFeatureTest(t.id)}
                className={`rounded-md px-2 py-1 font-mono text-[10.5px] font-semibold transition-all ${
                  featureTest === t.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{outcome.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: Live 3-Switch Behavior Under Selected VTP Version */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 202" className="h-auto w-full select-none">
              {/* Trunk 1: SW1 <-> SW2 */}
              <line
                x1="204"
                y1="78"
                x2="240"
                y2="78"
                stroke={accentHex}
                strokeWidth="4.5"
                strokeDasharray={outcome.supported ? undefined : '5 4'}
              />
              {/* Trunk 2: SW2 <-> SW3 */}
              <line
                x1="420"
                y1="78"
                x2="456"
                y2="78"
                stroke={accentHex}
                strokeWidth="4.5"
                strokeDasharray={outcome.supported ? undefined : '5 4'}
              />

              {/* SW1 Card (Left) */}
              <g transform="translate(18, 18)">
                <rect width="186" height="118" rx="11" fill="#0f172a" stroke={accentHex} strokeWidth="2.4" />
                <text x="93" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW1 · VTPv{verNum} {selectedVer === 'v3' ? 'Primary' : 'Server'}
                </text>
                <rect x="10" y="32" width="166" height="74" rx="6" fill="#1e293b" />
                <text x="93" y="54" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Active Test Behavior:
                </text>
                <text
                  x="93"
                  y="74"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    outcome.supported ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  {outcome.sw1Note}
                </text>
                <text x="93" y="94" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                  Domain: CORP_CAMPUS
                </text>
              </g>

              {/* SW2 Card (Center) */}
              <g transform="translate(240, 18)">
                <rect width="180" height="118" rx="11" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.4" />
                <text x="90" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  {featureTest === 'rogue-rev' ? 'SW_ROGUE (Rev 99)' : 'SW2 · Transparent'}
                </text>
                <rect x="10" y="32" width="160" height="74" rx="6" fill="#1e293b" />
                <text x="90" y="54" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  Transit / Peer Action:
                </text>
                <text
                  x="90"
                  y="74"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    outcome.supported ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  {outcome.sw2Note}
                </text>
                <text x="90" y="94" textAnchor="middle" className="fill-amber-200 font-mono text-[7.5px]">
                  {outcome.linkText}
                </text>
              </g>

              {/* SW3 Card (Right) */}
              <g transform="translate(456, 18)">
                <rect width="186" height="118" rx="11" fill="#0f172a" stroke={accentHex} strokeWidth="2.4" />
                <text x="93" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW3 · VTPv{verNum} Client
                </text>
                <rect x="10" y="32" width="166" height="74" rx="6" fill="#1e293b" />
                <text x="93" y="54" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  Final Client Result:
                </text>
                <text
                  x="93"
                  y="74"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    outcome.supported ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  {outcome.sw3Note}
                </text>
                <text x="93" y="94" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                  {selectedVer === 'v3' ? 'Full 1–4094 + PVLANs' : 'Normal 1–1005 Only'}
                </text>
              </g>

              {/* Bottom Version Highlight Bar */}
              <g transform="translate(18, 152)">
                <rect width="624" height="38" rx="9" fill="#0f172a" stroke={accentHex} strokeWidth="1.6" />
                <text x="312" y="22.5" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  VTPv3 is the modern Cisco standard — it fixes VTPv1/v2&apos;s accidental overwrite risk and adds Extended VLAN, PVLAN, and MST sync.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Full Side-by-Side Comparison Matrix + Interactive CLI/Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Side-by-Side Comparison Table */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              VTPv1 vs. VTPv2 vs. VTPv3 Feature Matrix
            </span>
            <span className="font-mono text-[10px] font-semibold text-indigo-900">
              Highlighted: VTP{selectedVer}
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-[10.5px]">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-800">
                  <th className="py-1.5 pr-2 font-bold">Feature</th>
                  <th className={`py-1.5 px-1.5 font-bold ${selectedVer === 'v1' ? 'bg-indigo-50 text-indigo-950' : ''}`}>
                    VTPv1
                  </th>
                  <th className={`py-1.5 px-1.5 font-bold ${selectedVer === 'v2' ? 'bg-indigo-50 text-indigo-950' : ''}`}>
                    VTPv2
                  </th>
                  <th className={`py-1.5 pl-1.5 font-bold ${selectedVer === 'v3' ? 'bg-emerald-50 text-emerald-950' : ''}`}>
                    VTPv3
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="text-slate-900">
                    <td className="py-1.5 pr-2 font-bold">{row.feature}</td>
                    <td className={`py-1.5 px-1.5 ${selectedVer === 'v1' ? 'bg-indigo-50/70 font-semibold' : ''}`}>
                      {row.v1}
                    </td>
                    <td className={`py-1.5 px-1.5 ${selectedVer === 'v2' ? 'bg-indigo-50/70 font-semibold' : ''}`}>
                      {row.v2}
                    </td>
                    <td className={`py-1.5 pl-1.5 ${selectedVer === 'v3' ? 'bg-emerald-50/70 font-bold text-emerald-950' : ''}`}>
                      {row.v3}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive CLI & Verification Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              CLI &amp; Upgrade Notes
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-vtp-status', label: 'vtp status' },
                  { id: 'v3-primary', label: 'v3 Primary' },
                  { id: 'v1-vs-v2', label: 'v1 vs v2' },
                  { id: 'migration', label: 'Upgrade' },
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
                <div className="text-slate-100">SW1# show vtp status</div>
                <div className="text-emerald-300">
                  VTP Version capable : 1 to 3  ·  Running VTP Version : {verNum}
                </div>
                <div className="text-sky-300">VTP Domain Name     : CORP_CAMPUS</div>
                <div className="text-amber-300">
                  VTP Operating Mode  : {selectedVer === 'v3' ? 'Primary Server' : 'Server'}
                </div>
              </div>
            )}

            {verifyTab === 'v3-primary' && (
              <div className="space-y-1">
                <div className="text-amber-300">! VTPv3 servers start as Secondary (read-only) until promoted:</div>
                <div className="text-indigo-300">SW1(conf)# vtp version 3</div>
                <div className="font-bold text-emerald-300">SW1# vtp primary vlan</div>
                <div className="text-slate-200">
                  ! Only 1 Primary Server can exist per domain — prevents rogue overwrites.
                </div>
              </div>
            )}

            {verifyTab === 'v1-vs-v2' && (
              <div className="space-y-1">
                <div className="text-sky-300">
                  • VTPv1 vs VTPv2 differences are minor for Ethernet networks:
                </div>
                <div className="text-slate-100">
                  1. VTPv2 adds legacy Token Ring VLAN support.
                </div>
                <div className="text-emerald-300">
                  2. VTPv2 Transparent switches forward VTP frames without verifying the VTP version.
                </div>
              </div>
            )}

            {verifyTab === 'migration' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • VTPv3 is backward-compatible with VTPv2 on a per-link basis, but NOT with VTPv1.
                </div>
                <div className="text-amber-300">
                  • Set the VTP domain name BEFORE running &quot;vtp version 3&quot; (v3 requires a non-null domain).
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
            VTPv1
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Normal VLANs (1–1005) · Legacy
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            VTPv2
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Token Ring + Version-free Transp.
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            VTPv3
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Primary Server · Ext VLANs · PVLAN
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            VTPv3 Promotion
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            SW1# vtp primary vlan
          </div>
        </div>
      </div>
    </div>
  );
}
