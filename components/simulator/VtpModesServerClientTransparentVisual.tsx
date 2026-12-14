'use client';

import React, { useState } from 'react';

type VtpMode = 'server' | 'client' | 'transparent' | 'off';
type TestAction = 'sw1-advertise' | 'sw2-local-create';
type VerifyTab = 'sh-vtp-status' | 'mode-matrix' | 'storage-note' | 'exam-tips';

interface ModeBehavior {
  id: VtpMode;
  label: string;
  canCreateLocal: boolean;
  syncsFromServer: boolean;
  forwardsVtp: boolean;
  storage: string;
  revisionNote: string;
  accentHex: string;
}

const MODE_SPECS: Record<VtpMode, ModeBehavior> = {
  server: {
    id: 'server',
    label: 'Server (Default)',
    canCreateLocal: true,
    syncsFromServer: true,
    forwardsVtp: true,
    storage: 'flash:vlan.dat',
    revisionNote: 'Increments on VLAN change',
    accentHex: '#059669',
  },
  client: {
    id: 'client',
    label: 'Client',
    canCreateLocal: false,
    syncsFromServer: true,
    forwardsVtp: true,
    storage: 'RAM (or vlan.dat on newer IOS)',
    revisionNote: 'Matches Server revision',
    accentHex: '#4f46e5',
  },
  transparent: {
    id: 'transparent',
    label: 'Transparent',
    canCreateLocal: true,
    syncsFromServer: false,
    forwardsVtp: true,
    storage: 'running-config / startup-config',
    revisionNote: 'Always 0 (Local only)',
    accentHex: '#d97706',
  },
  off: {
    id: 'off',
    label: 'Off (VTPv3)',
    canCreateLocal: true,
    syncsFromServer: false,
    forwardsVtp: false,
    storage: 'running-config / startup-config',
    revisionNote: 'Always 0 (VTP disabled)',
    accentHex: '#e11d48',
  },
};

export default function VtpModesServerClientTransparentVisual() {
  const [sw2Mode, setSw2Mode] = useState<VtpMode>('transparent');
  const [action, setAction] = useState<TestAction>('sw1-advertise');
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-vtp-status');

  const spec = MODE_SPECS[sw2Mode];

  // Determine outcomes for SW2 and SW3 based on SW2's mode and the active test
  const sw2LearnsV40 = action === 'sw1-advertise' && spec.syncsFromServer;
  const sw3LearnsV40 = action === 'sw1-advertise' && spec.forwardsVtp;
  const sw2CreatesV50 = action === 'sw2-local-create' && spec.canCreateLocal;
  const sw3LearnsV50 = action === 'sw2-local-create' && sw2Mode === 'server';

  const getCaption = (): string => {
    if (action === 'sw1-advertise') {
      if (sw2Mode === 'server') {
        return 'SW2 in Server Mode: SW2 accepts VLAN 40 from SW1 (higher revision), updates its own vlan.dat, and forwards the VTP advertisement on to SW3.';
      }
      if (sw2Mode === 'client') {
        return 'SW2 in Client Mode: SW2 synchronizes VLAN 40 from SW1 into its local VLAN database and relays the VTP advertisement downstream to SW3.';
      }
      if (sw2Mode === 'transparent') {
        return 'SW2 in Transparent Mode: SW2 ignores VLAN 40 for its own local database (keeps Revision 0), but STILL relays SW1’s VTP advertisement over trunks so SW3 learns VLAN 40.';
      }
      return 'SW2 in Off Mode (VTPv3): SW2 ignores VLAN 40 locally AND drops the VTP advertisement — SW3 is completely isolated from SW1’s VTP updates.';
    }

    // action === 'sw2-local-create'
    if (sw2Mode === 'client') {
      return 'CLI Rejected on VTP Client: Running "vlan 50" on SW2 fails with "% VTP VLAN configuration not allowed when device is in CLIENT mode."';
    }
    if (sw2Mode === 'server') {
      return 'Local Creation on VTP Server: SW2 creates VLAN 50, increments its revision number, saves to flash:vlan.dat, and advertises VLAN 50 to both SW1 and SW3.';
    }
    if (sw2Mode === 'transparent') {
      return 'Local Creation on VTP Transparent: SW2 creates VLAN 50 locally and saves it in running-config/startup-config — it does NOT advertise VLAN 50 to SW1 or SW3.';
    }
    return 'Local Creation in VTP Off Mode: SW2 manages VLAN 50 completely independently in running-config with zero VTP advertisements sent or received.';
  };

  const isErrorState =
    (action === 'sw2-local-create' && !spec.canCreateLocal) ||
    (action === 'sw1-advertise' && sw2Mode === 'off');

  const bannerClasses = isErrorState
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : sw2Mode === 'transparent'
    ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = isErrorState
    ? 'animate-pulse bg-rose-600'
    : sw2Mode === 'transparent'
    ? 'bg-amber-600'
    : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · VTP Operating Modes
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VTP Modes: Server vs. Client vs. Transparent (and VTPv3 Off)
            </h3>
          </div>

          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: spec.accentHex }}
          >
            SW2 MODE: {spec.label.toUpperCase()}
          </span>
        </div>

        {/* SW2 Mode Selector + Test Action Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">SW2 Mode:</span>
            {(['server', 'client', 'transparent', 'off'] as VtpMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSw2Mode(m)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold capitalize transition-all ${
                  sw2Mode === m
                    ? m === 'server'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : m === 'client'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : m === 'transparent'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setAction('sw1-advertise')}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                action === 'sw1-advertise'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Test 1: SW1 Advertises VLAN 40
            </button>
            <button
              type="button"
              onClick={() => setAction('sw2-local-create')}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                action === 'sw2-local-create'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Test 2: Create VLAN 50 on SW2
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

      {/* Main Visual Stage: SW1 (Server) <-> SW2 (Tested Mode) <-> SW3 (Client) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 232" className="h-auto w-full select-none">
              {/* Trunk 1: SW1 <-> SW2 */}
              <line
                x1="198"
                y1="92"
                x2="236"
                y2="92"
                stroke={
                  action === 'sw1-advertise'
                    ? '#059669'
                    : sw3LearnsV50
                    ? '#059669'
                    : '#94a3b8'
                }
                strokeWidth="4.5"
              />
              <text x="217" y="76" textAnchor="middle" className="fill-slate-900 font-mono text-[7.5px] font-bold">
                {action === 'sw1-advertise' ? 'V40 →' : sw3LearnsV50 ? '← V50' : 'Trunk'}
              </text>

              {/* Trunk 2: SW2 <-> SW3 */}
              <line
                x1="424"
                y1="92"
                x2="462"
                y2="92"
                stroke={
                  action === 'sw1-advertise'
                    ? sw3LearnsV40
                      ? '#059669'
                      : '#e11d48'
                    : sw3LearnsV50
                    ? '#059669'
                    : '#94a3b8'
                }
                strokeWidth="4.5"
                strokeDasharray={
                  action === 'sw1-advertise' && !sw3LearnsV40 ? '5 4' : undefined
                }
              />
              <text
                x="443"
                y="76"
                textAnchor="middle"
                className={`font-mono text-[7.5px] font-bold ${
                  action === 'sw1-advertise' && !sw3LearnsV40
                    ? 'fill-rose-800'
                    : 'fill-emerald-900'
                }`}
              >
                {action === 'sw1-advertise'
                  ? sw3LearnsV40
                    ? 'Relay →'
                    : 'Drop ✕'
                  : sw3LearnsV50
                  ? 'V50 →'
                  : 'No Adv'}
              </text>

              {/* SW1 Card: VTP Server (Left) */}
              <g transform="translate(16, 18)">
                <rect width="182" height="148" rx="12" fill="#0f172a" stroke="#059669" strokeWidth="2.4" />
                <text x="91" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW1 · VTP Server
                </text>
                <text x="91" y="35" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  Rev: {action === 'sw1-advertise' ? '6' : sw3LearnsV50 ? '6' : '5'} · Authoritative
                </text>
                <rect x="10" y="45" width="162" height="92" rx="6" fill="#1e293b" />
                <text x="91" y="62" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  VLAN Database:
                </text>
                <text x="18" y="80" className="fill-white font-mono text-[8px]">
                  • VLAN 10 (HR)
                </text>
                <text x="18" y="95" className="fill-white font-mono text-[8px]">
                  • VLAN 20 (IT)
                </text>
                {action === 'sw1-advertise' && (
                  <text x="18" y="110" className="fill-emerald-300 font-mono text-[8px] font-bold">
                    • VLAN 40 (VOICE) ★
                  </text>
                )}
                {sw3LearnsV50 && (
                  <text x="18" y="110" className="fill-sky-300 font-mono text-[8px] font-bold">
                    • VLAN 50 (LOCAL) ✓
                  </text>
                )}
              </g>

              {/* SW2 Card: Tested Mode (Center) */}
              <g transform="translate(236, 18)">
                <rect
                  width="188"
                  height="148"
                  rx="12"
                  fill="#0f172a"
                  stroke={spec.accentHex}
                  strokeWidth="2.6"
                />
                <text x="94" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW2 · {spec.label}
                </text>
                <text x="94" y="35" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  {sw2Mode === 'transparent' || sw2Mode === 'off'
                    ? 'Rev: 0 (Always)'
                    : `Rev: ${sw2LearnsV40 || sw3LearnsV50 ? '6' : '5'}`}
                </text>
                <rect x="10" y="45" width="168" height="92" rx="6" fill="#1e293b" />
                <text x="94" y="62" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  Local DB Result:
                </text>
                <text x="18" y="79" className="fill-white font-mono text-[8px]">
                  • VLAN 10, 20
                </text>
                {action === 'sw1-advertise' && (
                  <text
                    x="18"
                    y="95"
                    className={`font-mono text-[8px] font-bold ${
                      sw2LearnsV40 ? 'fill-emerald-300' : 'fill-amber-300'
                    }`}
                  >
                    {sw2LearnsV40
                      ? '• VLAN 40 Synced ✓'
                      : '• VLAN 40 Ignored Locally'}
                  </text>
                )}
                {action === 'sw2-local-create' && (
                  <text
                    x="18"
                    y="95"
                    className={`font-mono text-[8px] font-bold ${
                      sw2CreatesV50 ? 'fill-emerald-300' : 'fill-rose-300'
                    }`}
                  >
                    {sw2CreatesV50
                      ? '• VLAN 50 Created ✓'
                      : '• VLAN 50 Rejected ✕'}
                  </text>
                )}
                <text x="18" y="120" className="fill-slate-200 font-mono text-[7.5px]">
                  Store: {spec.storage.split(' ')[0]}
                </text>
              </g>

              {/* SW3 Card: VTP Client (Right) */}
              <g transform="translate(462, 18)">
                <rect
                  width="182"
                  height="148"
                  rx="12"
                  fill="#0f172a"
                  stroke={
                    action === 'sw1-advertise' && !sw3LearnsV40 ? '#e11d48' : '#4f46e5'
                  }
                  strokeWidth="2.4"
                />
                <text x="91" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW3 · VTP Client
                </text>
                <text x="91" y="35" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  Rev: {sw3LearnsV40 || sw3LearnsV50 ? '6 ✓' : '5'} · Downstream
                </text>
                <rect x="10" y="45" width="162" height="92" rx="6" fill="#1e293b" />
                <text x="91" y="62" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  Client DB Result:
                </text>
                <text x="18" y="80" className="fill-white font-mono text-[8px]">
                  • VLAN 10, 20
                </text>
                {action === 'sw1-advertise' && (
                  <text
                    x="18"
                    y="98"
                    className={`font-mono text-[8px] font-bold ${
                      sw3LearnsV40 ? 'fill-emerald-300' : 'fill-rose-300'
                    }`}
                  >
                    {sw3LearnsV40
                      ? '• VLAN 40 Synced ✓'
                      : '• No VLAN 40 (Blocked ✕)'}
                  </text>
                )}
                {action === 'sw2-local-create' && (
                  <text
                    x="18"
                    y="98"
                    className={`font-mono text-[8px] font-bold ${
                      sw3LearnsV50 ? 'fill-emerald-300' : 'fill-slate-200'
                    }`}
                  >
                    {sw3LearnsV50
                      ? '• VLAN 50 Synced ✓'
                      : '• VLAN 50 Not Received'}
                  </text>
                )}
              </g>

              {/* Bottom Rule Strip */}
              <g transform="translate(16, 182)">
                <rect width="628" height="36" rx="8" fill="#0f172a" />
                <text x="314" y="21.5" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  Key Exam Distinction: Transparent switches DO forward VTP advertisements (in VTPv2/v3), whereas VTPv3 Off switches do NOT.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced CLI & Interactive Mode Comparison Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS Mode Configuration */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS VTP Mode Configuration (SW2)</span>
            <span className="text-emerald-300">{spec.label}</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300">SW2(conf)# vtp domain CORP_CAMPUS</div>
            {sw2Mode === 'off' && (
              <div className="text-sky-300">SW2(conf)# vtp version 3</div>
            )}
            <div className="font-bold text-emerald-300">
              SW2(conf)# vtp mode {sw2Mode}
            </div>
            {action === 'sw2-local-create' && (
              <>
                <div className="pt-1 text-indigo-300">SW2(conf)# vlan 50</div>
                {sw2Mode === 'client' ? (
                  <div className="font-bold text-rose-300">
                    % VTP VLAN configuration not allowed when device is in CLIENT mode.
                  </div>
                ) : (
                  <div className="text-emerald-300">
                    SW2(conf-vlan)# name LOCAL_TEST  ! Saved to {spec.storage}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Interactive Verification & Comparison Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Mode Matrix
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-vtp-status', label: 'vtp status' },
                  { id: 'mode-matrix', label: '4-Mode Table' },
                  { id: 'storage-note', label: 'Storage' },
                  { id: 'exam-tips', label: 'Exam Tips' },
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
                <div className="text-emerald-300">
                  VTP Operating Mode      : {spec.label}
                </div>
                <div className="text-sky-300">
                  Configuration Revision  : {sw2Mode === 'transparent' || sw2Mode === 'off' ? '0' : sw2LearnsV40 || sw3LearnsV50 ? '6' : '5'}
                </div>
                <div className="text-amber-300">
                  Local VLAN Creation     : {spec.canCreateLocal ? 'Allowed ✓' : 'Blocked ✕'}
                </div>
              </div>
            )}

            {verifyTab === 'mode-matrix' && (
              <div className="space-y-1">
                <div className="text-slate-200">
                  Mode        Create?  Sync?  Relay?  Rev #
                </div>
                <div className="text-emerald-300">Server      Yes      Yes    Yes     Increments</div>
                <div className="text-indigo-200">Client      No       Yes    Yes     Matches Srv</div>
                <div className="text-amber-300">Transparent Yes*     No     Yes     Always 0</div>
                <div className="text-rose-300">Off (v3)    Yes*     No     No      Always 0</div>
              </div>
            )}

            {verifyTab === 'storage-note' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • Server: Saves normal-range VLANs (1–1005) to flash:vlan.dat.
                </div>
                <div className="text-amber-300">
                  • Transparent / Off: Saves VLANs (including Extended 1006–4094) in running-config / startup-config.
                </div>
              </div>
            )}

            {verifyTab === 'exam-tips' && (
              <div className="space-y-1">
                <div className="text-amber-300">
                  • A VTP Client CAN overwrite a VTP Server if the Client has a higher revision number (in VTPv1/v2).
                </div>
                <div className="text-emerald-300">
                  • Switching a switch to &quot;vtp mode transparent&quot; immediately resets its revision number to 0.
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
            Server (Default)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Create · Sync · Advertise · vlan.dat
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Client
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            No local edits · Syncs &amp; Relays
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Transparent
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Local edits · No sync · Relays · Rev 0
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Off (VTPv3)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Local edits · No sync · No relay
          </div>
        </div>
      </div>
    </div>
  );
}
