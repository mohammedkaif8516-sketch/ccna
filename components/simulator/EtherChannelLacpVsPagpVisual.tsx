'use client';

import React, { useState } from 'react';

type EcMode = 'active' | 'passive' | 'desirable' | 'auto' | 'on';
type VerifyTab = 'sh-ec-sum' | 'compare-table' | 'lacp-standby' | 'traps';

interface ModeInfo {
  id: EcMode;
  label: string;
  shortLabel: string;
  protocol: 'LACP' | 'PAgP' | 'Static';
  initiates: boolean;
}

const EC_MODES: ModeInfo[] = [
  { id: 'active', label: 'Active (LACP)', shortLabel: 'Active', protocol: 'LACP', initiates: true },
  { id: 'passive', label: 'Passive (LACP)', shortLabel: 'Passive', protocol: 'LACP', initiates: false },
  { id: 'desirable', label: 'Desirable (PAgP)', shortLabel: 'Desirable', protocol: 'PAgP', initiates: true },
  { id: 'auto', label: 'Auto (PAgP)', shortLabel: 'Auto', protocol: 'PAgP', initiates: false },
  { id: 'on', label: 'On (Static)', shortLabel: 'On', protocol: 'Static', initiates: false },
];

type EvalStatus = 'formed' | 'wait-fail' | 'mismatch';

function evaluateChannel(sw1: EcMode, sw2: EcMode): {
  status: EvalStatus;
  protocolUsed: 'LACP' | 'PAgP' | 'Static' | 'None';
  badge: string;
  caption: string;
} {
  const isLacp1 = sw1 === 'active' || sw1 === 'passive';
  const isLacp2 = sw2 === 'active' || sw2 === 'passive';
  const isPagp1 = sw1 === 'desirable' || sw1 === 'auto';
  const isPagp2 = sw2 === 'desirable' || sw2 === 'auto';

  if (isLacp1 && isLacp2) {
    if (sw1 === 'passive' && sw2 === 'passive') {
      return {
        status: 'wait-fail',
        protocolUsed: 'None',
        badge: 'NO CHANNEL (PASSIVE + PASSIVE) ✕',
        caption:
          'LACP Stalemate: Both switches are Passive and wait for the peer to send LACPDUs first — at least one side must be set to Active.',
      };
    }
    return {
      status: 'formed',
      protocolUsed: 'LACP',
      badge: 'LACP ETHERCHANNEL FORMED ✓',
      caption:
        sw1 === 'active' && sw2 === 'active'
          ? 'LACP Active + Active (Recommended): Both switches actively exchange IEEE 802.3ad/802.1AX LACPDUs and bundle Gi0/1–2 into Po1.'
          : 'LACP Active + Passive: The Active switch initiates LACPDU negotiation and the Passive peer responds — Po1 forms cleanly.',
    };
  }

  if (isPagp1 && isPagp2) {
    if (sw1 === 'auto' && sw2 === 'auto') {
      return {
        status: 'wait-fail',
        protocolUsed: 'None',
        badge: 'NO CHANNEL (AUTO + AUTO) ✕',
        caption:
          'PAgP Stalemate: Both Cisco switches are set to Auto and passively listen — at least one side must be Desirable to initiate PAgP.',
      };
    }
    return {
      status: 'formed',
      protocolUsed: 'PAgP',
      badge: 'PAgP ETHERCHANNEL FORMED ✓',
      caption:
        sw1 === 'desirable' && sw2 === 'desirable'
          ? 'PAgP Desirable + Desirable: Both Cisco switches actively negotiate via Cisco-proprietary PAgP frames and form Po1.'
          : 'PAgP Desirable + Auto: The Desirable switch initiates PAgP negotiation and the Auto peer joins the bundle.',
    };
  }

  if (sw1 === 'on' && sw2 === 'on') {
    return {
      status: 'formed',
      protocolUsed: 'Static',
      badge: 'STATIC ETHERCHANNEL (ON + ON) ✓',
      caption:
        'Static Mode (On + On): Both switches unconditionally bundle links without LACP or PAgP negotiation — no protocol health checks, so verify parameters carefully.',
    };
  }

  return {
    status: 'mismatch',
    protocolUsed: 'None',
    badge: 'PROTOCOL MISMATCH (NO CHANNEL) ✕',
    caption:
      'Incompatible Modes: You cannot mix LACP (Active/Passive), PAgP (Desirable/Auto), or Static (On) across the same EtherChannel link — Po1 stays down.',
  };
}

export default function EtherChannelLacpVsPagpVisual() {
  const [sw1Mode, setSw1Mode] = useState<EcMode>('active');
  const [sw2Mode, setSw2Mode] = useState<EcMode>('passive');
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-ec-sum');

  const result = evaluateChannel(sw1Mode, sw2Mode);
  const sw1Info = EC_MODES.find((m) => m.id === sw1Mode) ?? EC_MODES[0];
  const sw2Info = EC_MODES.find((m) => m.id === sw2Mode) ?? EC_MODES[1];

  const wireColor =
    result.status === 'formed'
      ? '#059669'
      : result.status === 'wait-fail'
      ? '#d97706'
      : '#e11d48';

  const bannerClasses =
    result.status === 'formed'
      ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
      : result.status === 'wait-fail'
      ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
      : 'bg-rose-50 text-rose-950 ring-1 ring-rose-200';

  const dotClasses =
    result.status === 'formed'
      ? 'bg-emerald-600'
      : result.status === 'wait-fail'
      ? 'animate-pulse bg-amber-600'
      : 'animate-pulse bg-rose-600';

  const frameLabel =
    result.protocolUsed === 'LACP'
      ? 'LACPDU (IEEE 802.3ad / 802.1AX)'
      : result.protocolUsed === 'PAgP'
      ? 'PAgP Frames (Cisco Proprietary)'
      : result.protocolUsed === 'Static'
      ? 'No Negotiation Protocol (Forced On)'
      : 'Negotiation Failed / Incompatible';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · EtherChannel Protocols
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              LACP (Open Standard) vs. PAgP (Cisco) vs. Static On
            </h3>
          </div>

          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: wireColor }}
          >
            {result.badge}
          </span>
        </div>

        {/* SW1 & SW2 Mode Selectors */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">SW1 Mode:</span>
            {EC_MODES.map((m) => (
              <button
                key={`sw1-${m.id}`}
                type="button"
                onClick={() => setSw1Mode(m.id)}
                className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-all ${
                  sw1Mode === m.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {m.shortLabel}
              </button>
            ))}
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">SW2 Mode:</span>
            {EC_MODES.map((m) => (
              <button
                key={`sw2-${m.id}`}
                type="button"
                onClick={() => setSw2Mode(m.id)}
                className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-all ${
                  sw2Mode === m.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {m.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{result.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: SW1 <-> Dual Member Links & Negotiation Status <-> SW2 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
              {/* Two Member Links (Gi0/1 and Gi0/2) */}
              <line
                x1="208"
                y1="72"
                x2="452"
                y2="72"
                stroke={wireColor}
                strokeWidth={result.status === 'formed' ? '4.5' : '3'}
                strokeDasharray={result.status === 'formed' ? undefined : '6 5'}
              />
              <line
                x1="208"
                y1="112"
                x2="452"
                y2="112"
                stroke={wireColor}
                strokeWidth={result.status === 'formed' ? '4.5' : '3'}
                strokeDasharray={result.status === 'formed' ? undefined : '6 5'}
              />

              {/* Bundle Ring when Formed */}
              {result.status === 'formed' && (
                <ellipse
                  cx="330"
                  cy="92"
                  rx="24"
                  ry="34"
                  fill="#10b981"
                  fillOpacity="0.16"
                  stroke="#059669"
                  strokeWidth="2.4"
                />
              )}

              {/* Top & Bottom Negotiation Annotations */}
              <text x="330" y="38" textAnchor="middle" className="fill-slate-900 font-mono text-[8.5px] font-bold">
                {frameLabel}
              </text>
              <text x="234" y="62" className="fill-slate-800 font-mono text-[7.5px] font-bold">
                Gi0/1
              </text>
              <text x="234" y="128" className="fill-slate-800 font-mono text-[7.5px] font-bold">
                Gi0/2
              </text>

              {/* Center Outcome Pill */}
              <g transform="translate(232, 69)">
                <rect width="196" height="46" rx="10" fill={wireColor} />
                <text x="98" y="20" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  {result.status === 'formed'
                    ? `Po1(SU) · ${result.protocolUsed}`
                    : 'Po1(SD) · NOT BUNDLED'}
                </text>
                <text x="98" y="35" textAnchor="middle" className="fill-white font-mono text-[8px] font-semibold">
                  {sw1Info.shortLabel} ↔ {sw2Info.shortLabel}
                </text>
              </g>

              {/* SW1 Card (Left) */}
              <g transform="translate(18, 24)">
                <rect
                  width="190"
                  height="136"
                  rx="12"
                  fill="#0f172a"
                  stroke={wireColor}
                  strokeWidth="2.4"
                />
                <text x="95" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW1 (Po1)
                </text>
                <rect x="12" y="34" width="166" height="38" rx="6" fill="#1e293b" stroke="#64748b" />
                <text x="95" y="49" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Configured Mode:
                </text>
                <text x="95" y="64" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {sw1Info.label}
                </text>
                <rect
                  x="12"
                  y="80"
                  width="166"
                  height="44"
                  rx="6"
                  fill={sw1Info.initiates ? '#065f46' : '#1e1b4b'}
                />
                <text x="95" y="98" textAnchor="middle" className="fill-emerald-200 font-mono text-[8.5px] font-bold">
                  Protocol: {sw1Info.protocol}
                </text>
                <text x="95" y="113" textAnchor="middle" className="fill-white font-mono text-[7.5px]">
                  {sw1Info.id === 'on'
                    ? 'Forced On (No packets)'
                    : sw1Info.initiates
                    ? 'Initiates Negotiation →'
                    : 'Waits Passively for Peer'}
                </text>
              </g>

              {/* SW2 Card (Right) */}
              <g transform="translate(452, 24)">
                <rect
                  width="190"
                  height="136"
                  rx="12"
                  fill="#0f172a"
                  stroke={wireColor}
                  strokeWidth="2.4"
                />
                <text x="95" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW2 (Po1)
                </text>
                <rect x="12" y="34" width="166" height="38" rx="6" fill="#1e293b" stroke="#64748b" />
                <text x="95" y="49" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  Configured Mode:
                </text>
                <text x="95" y="64" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {sw2Info.label}
                </text>
                <rect
                  x="12"
                  y="80"
                  width="166"
                  height="44"
                  rx="6"
                  fill={sw2Info.initiates ? '#065f46' : '#1e1b4b'}
                />
                <text x="95" y="98" textAnchor="middle" className="fill-emerald-200 font-mono text-[8.5px] font-bold">
                  Protocol: {sw2Info.protocol}
                </text>
                <text x="95" y="113" textAnchor="middle" className="fill-white font-mono text-[7.5px]">
                  {sw2Info.id === 'on'
                    ? 'Forced On (No packets)'
                    : sw2Info.initiates
                    ? '← Initiates Negotiation'
                    : 'Waits Passively for Peer'}
                </text>
              </g>

              {/* Bottom Rule Strip */}
              <g transform="translate(18, 174)">
                <rect width="624" height="34" rx="8" fill="#0f172a" />
                <text x="312" y="21" textAnchor="middle" className="fill-slate-100 font-mono text-[9px] font-semibold">
                  LACP (Open Standard): Active/Passive (8 active + 8 standby)  ·  PAgP (Cisco): Desirable/Auto (8 active)  ·  Static: On + On
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Interactive 5x5 Compatibility Matrix + Synced CLI & Verification */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Clickable 5x5 Negotiation Matrix */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Mode Compatibility Matrix (Click Any Cell)
            </span>
            <span className="font-mono text-[10px] font-semibold text-indigo-900">
              Rows = SW1 · Cols = SW2
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-center font-mono text-[10.5px]">
              <thead>
                <tr className="border-b border-slate-200 text-[9.5px] text-slate-800">
                  <th className="py-1.5 pr-1 text-left font-bold">SW1 \ SW2</th>
                  {EC_MODES.map((m) => (
                    <th key={`c-${m.id}`} className="py-1.5 px-1 font-bold">
                      {m.shortLabel}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {EC_MODES.map((row) => (
                  <tr key={`r-${row.id}`}>
                    <td className="py-1.5 pr-1 text-left font-bold text-slate-900">
                      {row.shortLabel}
                    </td>
                    {EC_MODES.map((col) => {
                      const cell = evaluateChannel(row.id, col.id);
                      const isSel = sw1Mode === row.id && sw2Mode === col.id;
                      const cls =
                        cell.status === 'formed'
                          ? 'bg-emerald-50 text-emerald-950'
                          : cell.status === 'wait-fail'
                          ? 'bg-amber-50 text-amber-950'
                          : 'bg-rose-50 text-rose-950';

                      return (
                        <td key={`${row.id}-${col.id}`} className="p-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSw1Mode(row.id);
                              setSw2Mode(col.id);
                            }}
                            className={`w-full rounded px-1 py-1.5 text-[10px] font-bold transition-all ${cls} ${
                              isSel ? 'ring-2 ring-slate-900' : 'hover:opacity-90'
                            }`}
                          >
                            {cell.status === 'formed'
                              ? cell.protocolUsed
                              : cell.status === 'wait-fail'
                              ? 'No'
                              : '✕'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Synced CLI & Verification Tabs */}
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
            <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
              <span>Cisco IOS Channel-Group Configuration</span>
              <span className="text-emerald-300">Po1</span>
            </div>
            <div className="space-y-1 text-[11px]">
              <div className="text-indigo-300">SW1(conf)# interface range GigabitEthernet0/1 - 2</div>
              <div className="font-bold text-emerald-300">
                SW1(conf-if-range)# channel-group 1 mode {sw1Mode}
              </div>
              <div className="pt-1 text-indigo-300">SW2(conf)# interface range GigabitEthernet0/1 - 2</div>
              <div className="font-bold text-sky-300">
                SW2(conf-if-range)# channel-group 1 mode {sw2Mode}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-xs font-semibold text-slate-900">
                Verification &amp; Comparison
              </span>
              <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
                {(
                  [
                    { id: 'sh-ec-sum', label: 'ec summary' },
                    { id: 'compare-table', label: 'LACP vs PAgP' },
                    { id: 'lacp-standby', label: 'LACP 8+8' },
                    { id: 'traps', label: 'Exam Traps' },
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
              {verifyTab === 'sh-ec-sum' && (
                <div className="space-y-1">
                  <div className="text-slate-100">SW1# show etherchannel summary</div>
                  <div className="text-slate-200">
                    Group  Port-channel  Protocol    Ports
                  </div>
                  <div
                    className={
                      result.status === 'formed'
                        ? 'font-bold text-emerald-300'
                        : 'font-bold text-rose-300'
                    }
                  >
                    1      Po1({result.status === 'formed' ? 'SU' : 'SD'})      
                    {(result.protocolUsed === 'Static'
                      ? '-'
                      : result.protocolUsed === 'None'
                      ? sw1Info.protocol
                      : result.protocolUsed
                    ).padEnd(12, ' ')}
                    Gi0/1({result.status === 'formed' ? 'P' : 'I'}) Gi0/2({result.status === 'formed' ? 'P' : 'I'})
                  </div>
                </div>
              )}

              {verifyTab === 'compare-table' && (
                <div className="space-y-1">
                  <div className="text-emerald-300">
                    • LACP: IEEE 802.3ad / 802.1AX (Open Standard) · Active / Passive · 8 active + 8 standby.
                  </div>
                  <div className="text-sky-300">
                    • PAgP: Cisco Proprietary · Desirable / Auto · Up to 8 active links.
                  </div>
                  <div className="text-amber-300">
                    • Static On: No negotiation · On + On only · Risk of loops if peer misconfigured.
                  </div>
                </div>
              )}

              {verifyTab === 'lacp-standby' && (
                <div className="space-y-1">
                  <div className="text-emerald-300">
                    • LACP supports up to 16 links per channel: 8 active + 8 hot standby (H flag).
                  </div>
                  <div className="text-sky-300">
                    • System Priority (lower wins, default 32768) decides which switch picks active ports.
                  </div>
                  <div className="text-amber-300">
                    • Port Priority (lower wins, default 32768) selects which 8 ports stay active.
                  </div>
                </div>
              )}

              {verifyTab === 'traps' && (
                <div className="space-y-1">
                  <div className="text-rose-300">
                    1. Mixing LACP (active) with PAgP (desirable) or Static (on) never forms a channel.
                  </div>
                  <div className="text-amber-300">
                    2. Channel-group numbers (e.g., Po1 on SW1, Po2 on SW2) are locally significant and do NOT need to match.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            LACP (IEEE Open)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Active / Passive · 8 active + 8 standby
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            PAgP (Cisco Only)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Desirable / Auto · Up to 8 active
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Static Mode
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            On + On only · Zero negotiation
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Group Number
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Locally significant (SW1 ≠ SW2 OK)
          </div>
        </div>
      </div>
    </div>
  );
}
