'use client';

import React, { useState } from 'react';

type ArchMode = 'vtp-enabled' | 'manual-only';
type VerifyTab = 'sh-vtp-status' | 'vtp-messages' | 'vlan-dat' | 'arch-facts';

interface VlanItem {
  id: number;
  name: string;
}

const BASE_VLANS: VlanItem[] = [
  { id: 10, name: 'HR' },
  { id: 20, name: 'IT' },
  { id: 30, name: 'SALES' },
];

const EXTRA_VLANS: VlanItem[] = [
  { id: 40, name: 'VOICE' },
  { id: 50, name: 'GUEST' },
  { id: 60, name: 'IOT' },
];

export default function VtpArchitectureVisual() {
  const [archMode, setArchMode] = useState<ArchMode>('vtp-enabled');
  const [trunkActive, setTrunkActive] = useState<boolean>(true);
  const [addedCount, setAddedCount] = useState<number>(0);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-vtp-status');

  const isVtp = archMode === 'vtp-enabled';
  const serverVlans = [...BASE_VLANS, ...EXTRA_VLANS.slice(0, addedCount)];
  const revision = 3 + addedCount;

  // Clients sync only when VTP is enabled AND trunk link is active
  const canPropagate = isVtp && trunkActive;
  const clientVlans = canPropagate ? serverVlans : BASE_VLANS;
  const clientRev = canPropagate ? revision : 3;

  const handleAddVlan = () => {
    setAddedCount((c) => (c < EXTRA_VLANS.length ? c + 1 : 0));
  };

  const getCaption = (): string => {
    if (!isVtp) {
      return `Manual VLAN Management (No VTP): Creating VLAN ${serverVlans[serverVlans.length - 1].id} on SW1 does NOT update SW2 or SW3 — an admin must manually configure every switch in the campus.`;
    }
    if (!trunkActive) {
      return 'Trunk Required for VTP: VTP advertisements ONLY travel across Layer 2 trunk links (using VLAN 1 multicast 0100.0CCC.CCCC) — an access link blocks synchronization.';
    }
    return `Centralized VTP Architecture (Domain: CORP_CAMPUS · Rev ${revision}): SW1 (Server) stores VLANs in flash:vlan.dat and advertises updates over trunks so SW2 and SW3 (Clients) stay synchronized automatically.`;
  };

  const statusColor = !isVtp
    ? '#4f46e5'
    : !trunkActive
    ? '#e11d48'
    : '#059669';

  const bannerClasses = !isVtp
    ? 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
    : !trunkActive
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = !isVtp
    ? 'bg-indigo-600'
    : !trunkActive
    ? 'animate-pulse bg-rose-600'
    : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · VTP Architecture
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VTP (VLAN Trunking Protocol) Domain &amp; Centralized Database Architecture
            </h3>
          </div>

          {/* VTP vs Manual Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setArchMode('vtp-enabled')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isVtp
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              With VTP (Auto-Sync)
            </button>
            <button
              type="button"
              onClick={() => setArchMode('manual-only')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isVtp
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Without VTP (Manual)
            </button>
          </div>
        </div>

        {/* Sub-Controls: Trunk Toggle & Add VLAN Trigger */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!isVtp}
              onClick={() => setTrunkActive((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                trunkActive
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              Inter-Switch Link: {trunkActive ? '802.1Q Trunk ✓' : 'Access Port (Blocks VTP) ✕'}
            </button>

            <span className="font-mono text-[11px] font-bold text-slate-800">
              Multicast MAC: 0100.0CCC.CCCC (VLAN 1)
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddVlan}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            {addedCount < EXTRA_VLANS.length
              ? `+ Create VLAN ${EXTRA_VLANS[addedCount].id} (${EXTRA_VLANS[addedCount].name}) on SW1`
              : 'Reset Added VLANs'}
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

      {/* Main Visual Stage: VTP Domain Container with SW1 (Server) -> SW2 (Client) -> SW3 (Client) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 278" className="h-auto w-full select-none">
              {/* Outer VTP Domain Boundary Box */}
              <rect
                x="10"
                y="8"
                width="640"
                height="214"
                rx="14"
                fill={isVtp ? '#f8fafc' : '#f1f5f9'}
                stroke={isVtp ? statusColor : '#94a3b8'}
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text
                x="24"
                y="26"
                className="fill-slate-900 font-mono text-[9.5px] font-bold"
              >
                {isVtp
                  ? 'VTP DOMAIN: CORP_CAMPUS  ·  CISCO PROPRIETARY L2 MESSAGING PROTOCOL'
                  : 'NO VTP DOMAIN  ·  INDEPENDENT PER-SWITCH VLAN DATABASES'}
              </text>

              {/* Trunk Link 1: SW1 <-> SW2 */}
              <line
                x1="204"
                y1="112"
                x2="238"
                y2="112"
                stroke={canPropagate ? '#059669' : !isVtp ? '#64748b' : '#e11d48'}
                strokeWidth="4.5"
                strokeDasharray={!canPropagate ? '5 4' : undefined}
              />
              <text x="221" y="96" textAnchor="middle" className="fill-slate-900 font-mono text-[7.5px] font-bold">
                {trunkActive ? 'Trunk' : 'Access'}
              </text>
              <text
                x="221"
                y="128"
                textAnchor="middle"
                className={`font-mono text-[7px] font-bold ${
                  canPropagate ? 'fill-emerald-900' : 'fill-rose-800'
                }`}
              >
                {canPropagate ? 'VTP Adv →' : isVtp ? 'Blocked ✕' : 'Manual'}
              </text>

              {/* Trunk Link 2: SW2 <-> SW3 */}
              <line
                x1="422"
                y1="112"
                x2="456"
                y2="112"
                stroke={canPropagate ? '#059669' : !isVtp ? '#64748b' : '#e11d48'}
                strokeWidth="4.5"
                strokeDasharray={!canPropagate ? '5 4' : undefined}
              />
              <text x="439" y="96" textAnchor="middle" className="fill-slate-900 font-mono text-[7.5px] font-bold">
                {trunkActive ? 'Trunk' : 'Access'}
              </text>
              <text
                x="439"
                y="128"
                textAnchor="middle"
                className={`font-mono text-[7px] font-bold ${
                  canPropagate ? 'fill-emerald-900' : 'fill-rose-800'
                }`}
              >
                {canPropagate ? 'VTP Adv →' : isVtp ? 'Blocked ✕' : 'Manual'}
              </text>

              {/* SW1 Card: VTP Server (Left) */}
              <g transform="translate(22, 40)">
                <rect
                  width="182"
                  height="168"
                  rx="11"
                  fill="#0f172a"
                  stroke="#059669"
                  strokeWidth="2.4"
                />
                <text x="91" y="20" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW1 · {isVtp ? 'VTP SERVER' : 'Standalone'}
                </text>
                <text x="91" y="34" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  {isVtp ? `Rev: ${revision} · Admin Point` : 'Local Config Only'}
                </text>
                <rect x="10" y="44" width="162" height="114" rx="6" fill="#1e293b" />
                <text x="91" y="59" textAnchor="middle" className="fill-amber-300 font-mono text-[7.5px] font-bold">
                  flash:vlan.dat ({serverVlans.length} VLANs)
                </text>
                {serverVlans.map((v, i) => (
                  <text
                    key={`sw1-${v.id}`}
                    x="18"
                    y={74 + i * 14}
                    className={`font-mono text-[8px] font-semibold ${
                      i >= 3 ? 'fill-emerald-300' : 'fill-white'
                    }`}
                  >
                    • VLAN {v.id} ({v.name}) {i >= 3 ? '★ NEW' : ''}
                  </text>
                ))}
              </g>

              {/* SW2 Card: VTP Client (Center) */}
              <g transform="translate(238, 40)">
                <rect
                  width="184"
                  height="168"
                  rx="11"
                  fill="#0f172a"
                  stroke={canPropagate ? '#4f46e5' : '#e11d48'}
                  strokeWidth="2.4"
                />
                <text x="92" y="20" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW2 · {isVtp ? 'VTP CLIENT' : 'Standalone'}
                </text>
                <text
                  x="92"
                  y="34"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    canPropagate ? 'fill-indigo-200' : 'fill-rose-300'
                  }`}
                >
                  {isVtp
                    ? `Rev: ${clientRev} · ${canPropagate ? 'Synced ✓' : 'Out of Sync ✕'}`
                    : 'Not Synced (Manual)'}
                </text>
                <rect x="10" y="44" width="164" height="114" rx="6" fill="#1e293b" />
                <text x="92" y="59" textAnchor="middle" className="fill-sky-300 font-mono text-[7.5px] font-bold">
                  RAM VLAN DB ({clientVlans.length} VLANs)
                </text>
                {clientVlans.map((v, i) => (
                  <text
                    key={`sw2-${v.id}`}
                    x="18"
                    y={74 + i * 14}
                    className={`font-mono text-[8px] font-semibold ${
                      i >= 3 ? 'fill-emerald-300' : 'fill-white'
                    }`}
                  >
                    • VLAN {v.id} ({v.name}) {i >= 3 ? '✓ SYNC' : ''}
                  </text>
                ))}
              </g>

              {/* SW3 Card: VTP Client (Right) */}
              <g transform="translate(456, 40)">
                <rect
                  width="182"
                  height="168"
                  rx="11"
                  fill="#0f172a"
                  stroke={canPropagate ? '#4f46e5' : '#e11d48'}
                  strokeWidth="2.4"
                />
                <text x="91" y="20" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW3 · {isVtp ? 'VTP CLIENT' : 'Standalone'}
                </text>
                <text
                  x="91"
                  y="34"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    canPropagate ? 'fill-indigo-200' : 'fill-rose-300'
                  }`}
                >
                  {isVtp
                    ? `Rev: ${clientRev} · ${canPropagate ? 'Synced ✓' : 'Out of Sync ✕'}`
                    : 'Not Synced (Manual)'}
                </text>
                <rect x="10" y="44" width="162" height="114" rx="6" fill="#1e293b" />
                <text x="91" y="59" textAnchor="middle" className="fill-sky-300 font-mono text-[7.5px] font-bold">
                  RAM VLAN DB ({clientVlans.length} VLANs)
                </text>
                {clientVlans.map((v, i) => (
                  <text
                    key={`sw3-${v.id}`}
                    x="18"
                    y={74 + i * 14}
                    className={`font-mono text-[8px] font-semibold ${
                      i >= 3 ? 'fill-emerald-300' : 'fill-white'
                    }`}
                  >
                    • VLAN {v.id} ({v.name}) {i >= 3 ? '✓ SYNC' : ''}
                  </text>
                ))}
              </g>

              {/* Bottom Architecture Summary Strip */}
              <g transform="translate(10, 232)">
                <rect width="640" height="36" rx="9" fill="#0f172a" />
                <text x="320" y="21.5" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  VTP reduces human error in large campuses by advertising VLAN additions, renames, and deletions from one Server to all Clients.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS VTP Domain Setup */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS VTP Architecture Setup</span>
            <span className="text-emerald-300">CORP_CAMPUS</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! SW1: Central VTP Server</div>
            <div className="font-bold text-emerald-300">SW1(conf)# vtp domain CORP_CAMPUS</div>
            <div className="text-sky-300">SW1(conf)# vtp mode server</div>
            <div className="text-slate-100">
              SW1(conf)# vlan {serverVlans[serverVlans.length - 1].id} · name {serverVlans[serverVlans.length - 1].name}
            </div>

            <div className="pt-1.5 text-amber-300">! SW2 &amp; SW3: Access Switches (VTP Clients)</div>
            <div className="text-indigo-300">SW2(conf)# vtp domain CORP_CAMPUS</div>
            <div className="text-sky-300">SW2(conf)# vtp mode client</div>
            <div className="text-slate-200">
              ! Remember: Inter-switch links MUST be 802.1Q Trunks!
            </div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Internals
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-vtp-status', label: 'vtp status' },
                  { id: 'vtp-messages', label: '3 Adv Types' },
                  { id: 'vlan-dat', label: 'vlan.dat' },
                  { id: 'arch-facts', label: 'Key Facts' },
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
                <div className="text-emerald-300">VTP Domain Name                : CORP_CAMPUS</div>
                <div className="text-sky-300">VTP Operating Mode             : Server</div>
                <div className="font-bold text-amber-300">
                  Configuration Revision         : {revision}  ·  Existing VLANs: {serverVlans.length + 5}
                </div>
              </div>
            )}

            {verifyTab === 'vtp-messages' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  1. Summary Advertisement: Sent every 5 mins (or on change) with domain &amp; revision #.
                </div>
                <div className="text-sky-300">
                  2. Subset Advertisement: Carries the actual detailed VLAN list &amp; names.
                </div>
                <div className="text-amber-300">
                  3. Advertisement Request: Sent by a client when it sees a higher revision # than its own.
                </div>
              </div>
            )}

            {verifyTab === 'vlan-dat' && (
              <div className="space-y-1">
                <div className="text-sky-300">
                  • Normal-range VLANs (1–1005) are stored in flash:vlan.dat (not in startup-config).
                </div>
                <div className="text-amber-300">
                  • Erasing startup-config does NOT delete VLANs or VTP domain — you must also run &quot;delete flash:vlan.dat&quot;.
                </div>
              </div>
            )}

            {verifyTab === 'arch-facts' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • Cisco Proprietary Layer 2 protocol using multicast MAC 0100.0CCC.CCCC over VLAN 1.
                </div>
                <div className="text-sky-300">
                  • Does NOT assign switchports to VLANs — it only synchronizes the VLAN database (IDs &amp; names).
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
            Primary Purpose
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Centralized VLAN DB synchronization
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Transport Link
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            802.1Q / ISL Trunks only (VLAN 1)
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Database Storage
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            flash:vlan.dat (Not startup-config)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Summary Interval
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Every 5 minutes or on VLAN change
          </div>
        </div>
      </div>
    </div>
  );
}
