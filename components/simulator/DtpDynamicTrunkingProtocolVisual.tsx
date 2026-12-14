'use client';

import React, { useState } from 'react';

type DtpMode = 'trunk' | 'desirable' | 'auto' | 'access';
type VerifyCmd = 'sh-dtp' | 'sh-switchport' | 'sh-trunk' | 'dtp-rules';

interface ModeMeta {
  id: DtpMode;
  label: string;
  shortLabel: string;
  cli: string;
  sendsDtp: boolean;
}

const MODES: ModeMeta[] = [
  {
    id: 'trunk',
    label: 'Trunk (On)',
    shortLabel: 'Trunk',
    cli: 'switchport mode trunk',
    sendsDtp: true,
  },
  {
    id: 'desirable',
    label: 'Dynamic Desirable',
    shortLabel: 'Desirable',
    cli: 'switchport mode dynamic desirable',
    sendsDtp: true,
  },
  {
    id: 'auto',
    label: 'Dynamic Auto',
    shortLabel: 'Auto',
    cli: 'switchport mode dynamic auto',
    sendsDtp: true,
  },
  {
    id: 'access',
    label: 'Access (Off)',
    shortLabel: 'Access',
    cli: 'switchport mode access',
    sendsDtp: false,
  },
];

type LinkOutcome = 'trunk' | 'access' | 'mismatch';

function evaluateDtp(
  sw1: DtpMode,
  sw2: DtpMode,
  sw1Nonegotiate: boolean
): {
  outcome: LinkOutcome;
  label: string;
  detail: string;
  sw1Op: 'Trunk' | 'Access';
  sw2Op: 'Trunk' | 'Access';
} {
  // If SW1 is Trunk with nonegotiate, it stops sending DTP frames
  if (sw1 === 'trunk' && sw1Nonegotiate) {
    if (sw2 === 'trunk') {
      return {
        outcome: 'trunk',
        label: 'STATIC TRUNK (NO DTP) ✓',
        detail:
          'Both sides are statically forced to Trunk. With "switchport nonegotiate" on SW1, no DTP frames are sent—this is the Cisco security best practice.',
        sw1Op: 'Trunk',
        sw2Op: 'Trunk',
      };
    }
    return {
      outcome: 'mismatch',
      label: 'LIMITED CONNECTIVITY (MISMATCH) ✕',
      detail:
        'SW1 is Trunk with "nonegotiate" (sends no DTP), so SW2 stays Access while SW1 tags 802.1Q frames—causing broken connectivity for non-native VLANs.',
      sw1Op: 'Trunk',
      sw2Op: 'Access',
    };
  }

  // Standard DTP negotiation matrix
  if (
    (sw1 === 'trunk' && sw2 === 'access') ||
    (sw1 === 'access' && sw2 === 'trunk')
  ) {
    return {
      outcome: 'mismatch',
      label: 'LIMITED CONNECTIVITY (MISMATCH) ✕',
      detail:
        'Trunk vs. Access mismatch: one switch sends 802.1Q tagged frames while the other expects untagged access frames—traffic breaks.',
      sw1Op: sw1 === 'trunk' ? 'Trunk' : 'Access',
      sw2Op: sw2 === 'trunk' ? 'Trunk' : 'Access',
    };
  }

  if (
    sw1 === 'trunk' ||
    sw2 === 'trunk' ||
    (sw1 === 'desirable' && (sw2 === 'desirable' || sw2 === 'auto')) ||
    (sw2 === 'desirable' && sw1 === 'auto')
  ) {
    return {
      outcome: 'trunk',
      label: '802.1Q TRUNK FORMED ✓',
      detail:
        sw1 === 'trunk' && sw2 === 'trunk'
          ? 'Both ends are configured as unconditional Trunk—802.1Q trunking is active (DTP frames still sent every 30s unless nonegotiate is added).'
          : 'At least one side actively initiates DTP (Trunk or Dynamic Desirable) and the peer agrees—802.1Q trunk forms dynamically.',
      sw1Op: 'Trunk',
      sw2Op: 'Trunk',
    };
  }

  if (sw1 === 'auto' && sw2 === 'auto') {
    return {
      outcome: 'access',
      label: 'ACCESS LINK (BOTH PASSIVE)',
      detail:
        'Dynamic Auto + Dynamic Auto: both switches passively wait for the other to initiate DTP—neither starts negotiation, so the link settles as Access.',
      sw1Op: 'Access',
      sw2Op: 'Access',
    };
  }

  return {
    outcome: 'access',
    label: 'ACCESS LINK',
    detail:
      'One or both ends are statically set to Access—DTP negotiation does not form a trunk, so both sides operate as an untagged Access link.',
    sw1Op: 'Access',
    sw2Op: 'Access',
  };
}

export default function DtpDynamicTrunkingProtocolVisual() {
  const [sw1Mode, setSw1Mode] = useState<DtpMode>('desirable');
  const [sw2Mode, setSw2Mode] = useState<DtpMode>('auto');
  const [sw1Nonegotiate, setSw1Nonegotiate] = useState<boolean>(false);
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('sh-dtp');

  const effectiveNonegotiate = sw1Mode === 'trunk' && sw1Nonegotiate;
  const result = evaluateDtp(sw1Mode, sw2Mode, effectiveNonegotiate);

  const wireColor =
    result.outcome === 'trunk'
      ? '#059669'
      : result.outcome === 'mismatch'
      ? '#e11d48'
      : '#4f46e5';

  const bannerClasses =
    result.outcome === 'trunk'
      ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
      : result.outcome === 'mismatch'
      ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
      : 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200';

  const dotClasses =
    result.outcome === 'trunk'
      ? 'bg-emerald-600'
      : result.outcome === 'mismatch'
      ? 'animate-pulse bg-rose-600'
      : 'bg-indigo-600';

  const sw1Meta = MODES.find((m) => m.id === sw1Mode) ?? MODES[0];
  const sw2Meta = MODES.find((m) => m.id === sw2Mode) ?? MODES[0];

  const sw1SendsDtp = sw1Meta.sendsDtp && !effectiveNonegotiate;
  const sw2SendsDtp = sw2Meta.sendsDtp;

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · Cisco DTP
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Dynamic Trunking Protocol (DTP): Negotiation Matrix &amp; Nonegotiate
            </h3>
          </div>

          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: wireColor }}
          >
            {result.label}
          </span>
        </div>

        {/* SW1 & SW2 Mode Selectors + Nonegotiate Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <span className="px-1.5 text-[10.5px] font-bold text-slate-800">SW1 Gi0/1:</span>
              {MODES.map((m) => (
                <button
                  key={`sw1-${m.id}`}
                  type="button"
                  onClick={() => {
                    setSw1Mode(m.id);
                    if (m.id !== 'trunk') setSw1Nonegotiate(false);
                  }}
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

            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <span className="px-1.5 text-[10.5px] font-bold text-slate-800">SW2 Gi0/1:</span>
              {MODES.map((m) => (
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

          <button
            type="button"
            disabled={sw1Mode !== 'trunk'}
            onClick={() => setSw1Nonegotiate((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-600 ${
              effectiveNonegotiate
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                : 'border-amber-400 bg-amber-50 text-amber-950'
            }`}
          >
            SW1 nonegotiate: {effectiveNonegotiate ? 'ON (No DTP) ✓' : 'OFF (DTP Sent)'}
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{result.detail}</span>
        </div>
      </div>

      {/* Main Visual Stage: SW1 <-> DTP Link <-> SW2 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 218" className="h-auto w-full select-none">
              {/* Primary Link Line */}
              <line
                x1="210"
                y1="92"
                x2="450"
                y2="92"
                stroke={wireColor}
                strokeWidth="5"
                strokeDasharray={result.outcome === 'mismatch' ? '6 5' : undefined}
              />

              {/* DTP Frame Indicators (Top & Bottom of Link) */}
              <text
                x="330"
                y="42"
                textAnchor="middle"
                className={`font-mono text-[8.5px] font-bold ${
                  sw1SendsDtp ? 'fill-emerald-900' : 'fill-slate-700'
                }`}
              >
                {sw1SendsDtp
                  ? 'SW1 → DTP Frame (Every 30s · 0100.0CCC.CCCC) →'
                  : 'SW1: No DTP Frames Sent'}
              </text>

              <text
                x="330"
                y="148"
                textAnchor="middle"
                className={`font-mono text-[8.5px] font-bold ${
                  sw2SendsDtp ? 'fill-indigo-900' : 'fill-slate-700'
                }`}
              >
                {sw2SendsDtp
                  ? '← DTP Frame (Every 30s · 0100.0CCC.CCCC) ← SW2'
                  : 'SW2: No DTP Frames Sent'}
              </text>

              {/* Center Outcome Pill */}
              <g transform="translate(226, 66)">
                <rect width="208" height="52" rx="11" fill={wireColor} />
                <text x="104" y="22" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  {result.label}
                </text>
                <text x="104" y="38" textAnchor="middle" className="fill-white font-mono text-[8px] font-semibold">
                  SW1: {result.sw1Op}  |  SW2: {result.sw2Op}
                </text>
              </g>

              {/* SW1 Card (Left) */}
              <g transform="translate(18, 26)">
                <rect
                  width="192"
                  height="132"
                  rx="12"
                  fill="#0f172a"
                  stroke={result.sw1Op === 'Trunk' ? '#10b981' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="96" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW1 (Gi0/1)
                </text>
                <rect x="12" y="34" width="168" height="36" rx="6" fill="#1e293b" stroke="#64748b" />
                <text x="96" y="49" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Admin Mode:
                </text>
                <text x="96" y="63" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {sw1Meta.label}
                </text>

                <rect
                  x="12"
                  y="78"
                  width="168"
                  height="42"
                  rx="6"
                  fill={result.sw1Op === 'Trunk' ? '#065f46' : '#1e1b4b'}
                />
                <text x="96" y="95" textAnchor="middle" className="fill-emerald-200 font-mono text-[8.5px] font-bold">
                  Operational: {result.sw1Op.toUpperCase()}
                </text>
                <text x="96" y="110" textAnchor="middle" className="fill-white font-mono text-[7.5px]">
                  {effectiveNonegotiate
                    ? 'nonegotiate: DTP OFF ✓'
                    : sw1SendsDtp
                    ? 'DTP Negotiation: ON'
                    : 'DTP Negotiation: OFF'}
                </text>
              </g>

              {/* SW2 Card (Right) */}
              <g transform="translate(450, 26)">
                <rect
                  width="192"
                  height="132"
                  rx="12"
                  fill="#0f172a"
                  stroke={result.sw2Op === 'Trunk' ? '#10b981' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="96" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW2 (Gi0/1)
                </text>
                <rect x="12" y="34" width="168" height="36" rx="6" fill="#1e293b" stroke="#64748b" />
                <text x="96" y="49" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Admin Mode:
                </text>
                <text x="96" y="63" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {sw2Meta.label}
                </text>

                <rect
                  x="12"
                  y="78"
                  width="168"
                  height="42"
                  rx="6"
                  fill={result.sw2Op === 'Trunk' ? '#065f46' : '#1e1b4b'}
                />
                <text x="96" y="95" textAnchor="middle" className="fill-emerald-200 font-mono text-[8.5px] font-bold">
                  Operational: {result.sw2Op.toUpperCase()}
                </text>
                <text x="96" y="110" textAnchor="middle" className="fill-white font-mono text-[7.5px]">
                  {sw2SendsDtp ? 'DTP Negotiation: ON' : 'DTP Negotiation: OFF'}
                </text>
              </g>

              {/* Bottom Rule Strip */}
              <g transform="translate(18, 174)">
                <rect width="624" height="32" rx="8" fill="#0f172a" />
                <text x="312" y="20" textAnchor="middle" className="fill-slate-100 font-mono text-[9px] font-semibold">
                  Cisco Proprietary · Default on most modern Catalyst switches is Dynamic Auto (older models: Dynamic Desirable).
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Interactive 4x4 DTP Negotiation Matrix + Synced CLI & Verification */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Clickable 4x4 DTP Matrix */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              DTP Negotiation Matrix (Click Any Cell to Test)
            </span>
            <span className="font-mono text-[10px] font-semibold text-indigo-900">
              Rows = SW1 · Cols = SW2
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-center font-mono text-[11px]">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] text-slate-800">
                  <th className="py-1.5 pr-2 text-left font-bold">SW1 \ SW2</th>
                  {MODES.map((m) => (
                    <th key={`col-${m.id}`} className="py-1.5 px-1.5 font-bold">
                      {m.shortLabel}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MODES.map((rowMode) => (
                  <tr key={`row-${rowMode.id}`}>
                    <td className="py-2 pr-2 text-left font-bold text-slate-900">
                      {rowMode.shortLabel}
                    </td>
                    {MODES.map((colMode) => {
                      const cell = evaluateDtp(rowMode.id, colMode.id, false);
                      const isSelected = sw1Mode === rowMode.id && sw2Mode === colMode.id;
                      const cellClasses =
                        cell.outcome === 'trunk'
                          ? 'bg-emerald-50 text-emerald-950'
                          : cell.outcome === 'mismatch'
                          ? 'bg-rose-50 text-rose-950'
                          : 'bg-indigo-50 text-indigo-950';

                      return (
                        <td key={`${rowMode.id}-${colMode.id}`} className="p-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSw1Mode(rowMode.id);
                              setSw2Mode(colMode.id);
                              setSw1Nonegotiate(false);
                            }}
                            className={`w-full rounded-md px-1.5 py-1.5 text-[10.5px] font-bold transition-all ${cellClasses} ${
                              isSelected
                                ? 'ring-2 ring-slate-900'
                                : 'hover:opacity-90'
                            }`}
                          >
                            {cell.outcome === 'trunk'
                              ? 'Trunk'
                              : cell.outcome === 'mismatch'
                              ? 'Mismatch'
                              : 'Access'}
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

        {/* Synced CLI & Verification Console */}
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
            <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
              <span>Cisco IOS DTP Configuration</span>
              <span className="text-emerald-300">SW1 &amp; SW2</span>
            </div>
            <div className="space-y-1 text-[11px]">
              <div className="text-indigo-300">SW1(conf)# interface GigabitEthernet0/1</div>
              <div className="font-bold text-emerald-300">SW1(conf-if)# {sw1Meta.cli}</div>
              {effectiveNonegotiate && (
                <div className="font-bold text-amber-300">
                  SW1(conf-if)# switchport nonegotiate
                </div>
              )}
              <div className="pt-1 text-indigo-300">SW2(conf)# interface GigabitEthernet0/1</div>
              <div className="font-bold text-sky-300">SW2(conf-if)# {sw2Meta.cli}</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-xs font-semibold text-slate-900">Verification</span>
              <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
                {(
                  [
                    { id: 'sh-dtp', label: 'dtp int' },
                    { id: 'sh-switchport', label: 'switchport' },
                    { id: 'sh-trunk', label: 'int trunk' },
                    { id: 'dtp-rules', label: 'Security' },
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
              {verifyCmd === 'sh-dtp' && (
                <div className="space-y-0.5">
                  <div className="text-slate-100">SW1# show dtp interface GigabitEthernet0/1</div>
                  <div className="text-emerald-300">
                    TOS/TAS/TNS: {result.sw1Op.toUpperCase()}/{sw1Mode.toUpperCase()}/{sw1SendsDtp ? 'NEGOTIATING' : 'OFF'}
                  </div>
                  <div className="text-sky-300">
                    Hello timer: {sw1SendsDtp ? '30 seconds' : 'Disabled'} · Multicast: 0100.0CCC.CCCC
                  </div>
                </div>
              )}

              {verifyCmd === 'sh-switchport' && (
                <div className="space-y-0.5">
                  <div className="text-slate-100">SW1# show interfaces Gi0/1 switchport</div>
                  <div className="text-indigo-200">Administrative Mode: {sw1Meta.label}</div>
                  <div className="font-bold text-emerald-300">
                    Operational Mode: {result.sw1Op === 'Trunk' ? 'trunk' : 'static access'}
                  </div>
                  <div className="text-amber-300">
                    Negotiation of Trunking: {sw1SendsDtp ? 'On' : 'Off'}
                  </div>
                </div>
              )}

              {verifyCmd === 'sh-trunk' && (
                <div className="space-y-0.5">
                  <div className="text-slate-100">SW1# show interfaces trunk</div>
                  {result.sw1Op === 'Trunk' ? (
                    <div className="font-bold text-emerald-300">
                      Gi0/1  {sw1Mode === 'trunk' ? 'on       ' : `${sw1Mode.slice(0, 9).padEnd(9, ' ')}`}802.1q  trunking  1
                    </div>
                  ) : (
                    <div className="text-amber-300">! Gi0/1 is operating as Access (not listed in trunk table).</div>
                  )}
                </div>
              )}

              {verifyCmd === 'dtp-rules' && (
                <div className="space-y-1">
                  <div className="text-rose-300">
                    • Risk: Leaving DTP enabled allows an attacker to spoof DTP frames and form a rogue trunk (VLAN hopping).
                  </div>
                  <div className="text-emerald-300">
                    • Hardening: Set static &quot;switchport mode access&quot; on host ports and &quot;switchport mode trunk&quot; + &quot;switchport nonegotiate&quot; on uplinks.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Dynamic Auto
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Passive · Waits for peer to initiate
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Dynamic Desirable
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Active · Initiates trunk negotiation
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Disable DTP
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            switchport nonegotiate
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Auto + Auto
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Results in an Access link
          </div>
        </div>
      </div>
    </div>
  );
}
