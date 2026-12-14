'use client';

import React, { useState } from 'react';

type ConditionFault =
  | 'all-met'
  | 'no-trunk'
  | 'domain-mismatch'
  | 'password-mismatch'
  | 'mode-transparent'
  | 'equal-revision';

type VerifyTab = 'sh-vtp-status' | 'sh-vtp-pass' | 'sh-int-trunk' | 'five-rules';

interface ConditionCheck {
  label: string;
  sw1: string;
  sw2: string;
  passed: boolean;
}

export default function VtpOperationalConditionsVisual() {
  const [fault, setFault] = useState<ConditionFault>('all-met');
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-vtp-status');

  const isSynced = fault === 'all-met';

  const checks: ConditionCheck[] = [
    {
      label: '1. Trunk Link',
      sw1: 'Gi0/1 Trunk',
      sw2: fault === 'no-trunk' ? 'Gi0/1 Access ✕' : 'Gi0/1 Trunk',
      passed: fault !== 'no-trunk',
    },
    {
      label: '2. VTP Domain',
      sw1: 'CORP',
      sw2: fault === 'domain-mismatch' ? 'corp (Case!)' : 'CORP',
      passed: fault !== 'domain-mismatch',
    },
    {
      label: '3. VTP Password',
      sw1: 'Cisco123 (MD5)',
      sw2: fault === 'password-mismatch' ? 'WrongPass ✕' : 'Cisco123 (MD5)',
      passed: fault !== 'password-mismatch',
    },
    {
      label: '4. VTP Mode',
      sw1: 'Server',
      sw2: fault === 'mode-transparent' ? 'Transparent' : 'Client',
      passed: fault !== 'mode-transparent',
    },
    {
      label: '5. Higher Revision',
      sw1: 'Rev 5',
      sw2: fault === 'equal-revision' ? 'Rev 5 (Equal)' : 'Rev 4 → 5',
      passed: fault !== 'equal-revision',
    },
  ];

  const getStatusMeta = (): {
    badge: string;
    accentHex: string;
    caption: string;
    linkNote: string;
  } => {
    if (fault === 'all-met') {
      return {
        badge: 'ALL 5 CONDITIONS MET · VLAN DB SYNCED ✓',
        accentHex: '#059669',
        caption:
          'VTP Sync Successful: Trunk is active, domain ("CORP") and MD5 password match exactly, SW2 is in Client mode, and SW1 has a higher revision (5 > 4) — SW2 updates its VLAN database.',
        linkNote: '802.1Q Trunk · VTP Sync ✓',
      };
    }
    if (fault === 'no-trunk') {
      return {
        badge: 'BLOCKED · INTER-SWITCH LINK IS NOT A TRUNK ✕',
        accentHex: '#e11d48',
        caption:
          'Condition 1 Failed (Trunk Required): VTP frames are only transmitted over active Layer 2 trunk links (VLAN 1 multicast 0100.0CCC.CCCC) — access ports never carry VTP advertisements.',
        linkNote: 'Access Link · VTP Blocked ✕',
      };
    }
    if (fault === 'domain-mismatch') {
      return {
        badge: 'IGNORED · VTP DOMAIN CASE MISMATCH ✕',
        accentHex: '#e11d48',
        caption:
          'Condition 2 Failed (Case-Sensitive Domain): SW1 is in "CORP" while SW2 is in "corp" — VTP domain names are strictly case-sensitive, so SW2 drops all advertisements.',
        linkNote: 'Domain Mismatch · Dropped ✕',
      };
    }
    if (fault === 'password-mismatch') {
      return {
        badge: 'REJECTED · MD5 PASSWORD DIGEST MISMATCH ✕',
        accentHex: '#e11d48',
        caption:
          'Condition 3 Failed (Password Mismatch): When a VTP password is configured, switches compare an MD5 hash in every advertisement — mismatched passwords cause silent rejection.',
        linkNote: 'MD5 Digest Failed ✕',
      };
    }
    if (fault === 'mode-transparent') {
      return {
        badge: 'NO LOCAL SYNC · SW2 IS TRANSPARENT !',
        accentHex: '#d97706',
        caption:
          'Condition 4 Failed (Transparent Mode): SW2 ignores SW1’s VLAN updates for its own local database (keeps Rev 0), though in VTPv2 it still relays VTP frames out other trunks.',
        linkNote: 'Relays Only · No Local Sync',
      };
    }
    return {
      badge: 'NO UPDATE · REVISION NOT HIGHER (5 = 5)',
      accentHex: '#4f46e5',
      caption:
        'Condition 5 (Revision Check): SW2 already has Revision 5, which is equal to SW1’s Revision 5 — VTP only overwrites a switch’s VLAN database when it receives a strictly higher revision number.',
      linkNote: 'Rev 5 = Rev 5 (Up to Date)',
    };
  };

  const meta = getStatusMeta();

  const bannerClasses = isSynced
    ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
    : fault === 'equal-revision'
    ? 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
    : fault === 'mode-transparent'
    ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
    : 'bg-rose-50 text-rose-950 ring-1 ring-rose-200';

  const dotClasses = isSynced
    ? 'bg-emerald-600'
    : fault === 'equal-revision'
    ? 'bg-indigo-600'
    : fault === 'mode-transparent'
    ? 'bg-amber-600'
    : 'animate-pulse bg-rose-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · VTP Prerequisites
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VTP Operational Conditions: 5 Requirements for VLAN Synchronization
            </h3>
          </div>

          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: meta.accentHex }}
          >
            {meta.badge}
          </span>
        </div>

        {/* Fault / Condition Selector */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Test Condition:</span>
            {(
              [
                { id: 'all-met', label: 'All 5 Met ✓' },
                { id: 'no-trunk', label: '1. No Trunk' },
                { id: 'domain-mismatch', label: '2. Domain Case' },
                { id: 'password-mismatch', label: '3. Password' },
                { id: 'mode-transparent', label: '4. Transparent' },
                { id: 'equal-revision', label: '5. Same Rev' },
              ] as { id: ConditionFault; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFault(opt.id)}
                className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-all ${
                  fault === opt.id
                    ? opt.id === 'all-met'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : opt.id === 'equal-revision'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : opt.id === 'mode-transparent'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{meta.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: SW1 (Server) <-> Trunk Gate <-> SW2 (Peer) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 226" className="h-auto w-full select-none">
              {/* Inter-switch Link */}
              <line
                x1="216"
                y1="94"
                x2="444"
                y2="94"
                stroke={meta.accentHex}
                strokeWidth="5"
                strokeDasharray={isSynced ? undefined : '6 5'}
              />

              {/* Center Gate Pill */}
              <g transform="translate(236, 68)">
                <rect width="188" height="52" rx="10" fill={meta.accentHex} />
                <text x="94" y="21" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {meta.linkNote}
                </text>
                <text x="94" y="37" textAnchor="middle" className="fill-white font-mono text-[8px]">
                  {isSynced ? 'VLAN 10, 20, 30 Synced ✓' : 'SW2 DB Unchanged'}
                </text>
              </g>

              {/* SW1 Card (Left) */}
              <g transform="translate(16, 18)">
                <rect width="200" height="152" rx="12" fill="#0f172a" stroke="#10b981" strokeWidth="2.4" />
                <text x="100" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW1 · VTP Server
                </text>
                <rect x="12" y="32" width="176" height="108" rx="7" fill="#1e293b" />
                <text x="20" y="49" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  • Link: Gi0/1 (802.1Q Trunk)
                </text>
                <text x="20" y="66" className="fill-sky-300 font-mono text-[8px] font-bold">
                  • Domain: CORP
                </text>
                <text x="20" y="83" className="fill-amber-300 font-mono text-[8px] font-bold">
                  • Password: Cisco123 (MD5)
                </text>
                <text x="20" y="100" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  • Mode: Server · Rev: 5
                </text>
                <text x="20" y="120" className="fill-white font-mono text-[8px] font-bold">
                  DB: VLAN 10, 20, 30 (New!)
                </text>
              </g>

              {/* SW2 Card (Right) */}
              <g transform="translate(444, 18)">
                <rect
                  width="200"
                  height="152"
                  rx="12"
                  fill="#0f172a"
                  stroke={meta.accentHex}
                  strokeWidth="2.4"
                />
                <text x="100" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW2 · {fault === 'mode-transparent' ? 'VTP Transparent' : 'VTP Client'}
                </text>
                <rect x="12" y="32" width="176" height="108" rx="7" fill="#1e293b" />
                <text
                  x="20"
                  y="49"
                  className={`font-mono text-[8px] font-bold ${
                    fault === 'no-trunk' ? 'fill-rose-300' : 'fill-emerald-300'
                  }`}
                >
                  • Link: Gi0/1 ({fault === 'no-trunk' ? 'Access ✕' : 'Trunk'})
                </text>
                <text
                  x="20"
                  y="66"
                  className={`font-mono text-[8px] font-bold ${
                    fault === 'domain-mismatch' ? 'fill-rose-300' : 'fill-sky-300'
                  }`}
                >
                  • Domain: {fault === 'domain-mismatch' ? 'corp (Case ✕)' : 'CORP'}
                </text>
                <text
                  x="20"
                  y="83"
                  className={`font-mono text-[8px] font-bold ${
                    fault === 'password-mismatch' ? 'fill-rose-300' : 'fill-amber-300'
                  }`}
                >
                  • Password: {fault === 'password-mismatch' ? 'WrongPass ✕' : 'Cisco123'}
                </text>
                <text
                  x="20"
                  y="100"
                  className={`font-mono text-[8px] font-bold ${
                    fault === 'mode-transparent' || fault === 'equal-revision'
                      ? 'fill-amber-300'
                      : 'fill-indigo-200'
                  }`}
                >
                  • Mode: {fault === 'mode-transparent' ? 'Transp.' : 'Client'} · Rev:{' '}
                  {isSynced ? '5 ✓' : fault === 'mode-transparent' ? '0' : fault === 'equal-revision' ? '5' : '4'}
                </text>
                <text
                  x="20"
                  y="120"
                  className={`font-mono text-[8px] font-bold ${
                    isSynced ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  DB: {isSynced ? 'VLAN 10, 20, 30 ✓' : 'VLAN 10, 20 (No 30)'}
                </text>
              </g>

              {/* Bottom Rule Strip */}
              <g transform="translate(16, 184)">
                <rect width="628" height="32" rx="8" fill="#0f172a" />
                <text x="314" y="20" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  Null Domain Rule: A switch with an unconfigured (null) VTP domain automatically adopts the first VTP domain name it hears over a trunk.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* 5-Condition Checklist Table + Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Live 5-Condition Table */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              VTP Operational Conditions Checklist
            </span>
            <span className="font-mono text-[10px] font-semibold text-indigo-900">
              All 5 Must Pass
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-[11px]">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-800">
                  <th className="py-1.5 pr-2 font-bold">Condition</th>
                  <th className="py-1.5 px-2 font-bold">SW1</th>
                  <th className="py-1.5 px-2 font-bold">SW2</th>
                  <th className="py-1.5 pl-2 font-bold">Check</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {checks.map((c) => (
                  <tr
                    key={c.label}
                    className={!c.passed ? 'bg-rose-50 font-bold text-rose-950' : 'text-slate-900'}
                  >
                    <td className="py-1.5 pr-2 font-bold">{c.label}</td>
                    <td className="py-1.5 px-2">{c.sw1}</td>
                    <td className="py-1.5 px-2">{c.sw2}</td>
                    <td className="py-1.5 pl-2 font-bold">
                      {c.passed ? (
                        <span className="text-emerald-800">Pass ✓</span>
                      ) : (
                        <span className="text-rose-800">Fail ✕</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification Commands
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-vtp-status', label: 'vtp status' },
                  { id: 'sh-vtp-pass', label: 'vtp password' },
                  { id: 'sh-int-trunk', label: 'int trunk' },
                  { id: 'five-rules', label: 'Summary' },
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
                <div className={fault === 'domain-mismatch' ? 'font-bold text-rose-300' : 'text-emerald-300'}>
                  VTP Domain Name                : {fault === 'domain-mismatch' ? 'corp' : 'CORP'}
                </div>
                <div className={fault === 'mode-transparent' ? 'font-bold text-amber-300' : 'text-sky-300'}>
                  VTP Operating Mode             : {fault === 'mode-transparent' ? 'Transparent' : 'Client'}
                </div>
                <div className="text-amber-300">
                  Configuration Revision         : {isSynced ? '5' : fault === 'mode-transparent' ? '0' : fault === 'equal-revision' ? '5' : '4'}
                </div>
              </div>
            )}

            {verifyTab === 'sh-vtp-pass' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW2# show vtp password</div>
                <div className={fault === 'password-mismatch' ? 'font-bold text-rose-300' : 'text-emerald-300'}>
                  VTP Password: {fault === 'password-mismatch' ? 'WrongPass (Mismatch w/ SW1!)' : 'Cisco123'}
                </div>
                <div className="text-slate-200">
                  ! VTP passwords are case-sensitive and hashed via MD5 in advertisements.
                </div>
              </div>
            )}

            {verifyTab === 'sh-int-trunk' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW2# show interfaces trunk</div>
                {fault === 'no-trunk' ? (
                  <div className="font-bold text-rose-300">
                    ! Empty output — Gi0/1 is an Access port; VTP cannot traverse it.
                  </div>
                ) : (
                  <div className="font-bold text-emerald-300">
                    Gi0/1   on   802.1q   trunking   1  (Carries VTP frames ✓)
                  </div>
                )}
              </div>
            )}

            {verifyTab === 'five-rules' && (
              <div className="space-y-1">
                <div className="text-emerald-300">1. Active Trunk link between switches (802.1Q / ISL).</div>
                <div className="text-sky-300">2. Exact case-sensitive VTP Domain Name match.</div>
                <div className="text-amber-300">3. Exact case-sensitive VTP Password match (if configured).</div>
                <div className="text-indigo-200">4. Compatible VTP Mode (Server/Client) &amp; higher Revision #.</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Link Requirement
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Active 802.1Q / ISL Trunk only
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Domain &amp; Password
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Strictly case-sensitive match
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Revision Trigger
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Strictly higher revision overwrites
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Version Rule
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Compatible VTP version (v1/v2/v3)
          </div>
        </div>
      </div>
    </div>
  );
}
