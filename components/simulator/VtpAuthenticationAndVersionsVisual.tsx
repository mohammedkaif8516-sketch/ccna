'use client';

import React, { useState } from 'react';

type VtpVersion = '1' | '2' | '3';
type PassStorage = 'plaintext' | 'hidden' | 'secret';
type VerifyTab = 'sh-vtp-status' | 'sh-vtp-pass' | 'auth-flow' | 'version-notes';

export default function VtpAuthenticationAndVersionsVisual() {
  const [version, setVersion] = useState<VtpVersion>('3');
  const [passMatch, setPassMatch] = useState<boolean>(true);
  const [passStorage, setPassStorage] = useState<PassStorage>('hidden');
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-vtp-status');

  const isV3 = version === '3';
  const effectiveStorage: PassStorage = isV3 ? passStorage : 'plaintext';

  const sw1Digest = '0x9A 0x4F 0x1C 0x82';
  const sw2Digest = passMatch ? '0x9A 0x4F 0x1C 0x82' : '0x3E 0x7B 0x09 0xD1';

  const statusColor = !passMatch ? '#e11d48' : isV3 ? '#059669' : '#4f46e5';

  const getCaption = (): string => {
    if (!passMatch) {
      return `Authentication Failed (MD5 Digest Mismatch): SW1 sends ${sw1Digest} while SW2 computes ${sw2Digest} — SW2 silently drops the VTP advertisement and refuses to sync VLANs.`;
    }
    if (version === '1') {
      return 'VTPv1 + MD5 Authentication: Passwords are stored in plaintext in vlan.dat and hashed with MD5 in advertisements. Transparent switches check domain AND version before forwarding.';
    }
    if (version === '2') {
      return 'VTPv2 + MD5 Authentication: Adds Token Ring support and lets Transparent switches forward VTP frames without checking version. Passwords are still stored in plaintext locally.';
    }
    return `VTPv3 + Enhanced Security (${effectiveStorage.toUpperCase()}): Supports hidden/secret password storage (not visible in plaintext via "show vtp password"), Primary Server protection, and Extended VLANs (1006–4094).`;
  };

  const bannerClasses = !passMatch
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : isV3
    ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
    : 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200';

  const dotClasses = !passMatch
    ? 'animate-pulse bg-rose-600'
    : isV3
    ? 'bg-emerald-600'
    : 'bg-indigo-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · VTP Security &amp; Versions
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VTP Authentication (MD5 / Hidden / Secret) &amp; Versions (v1, v2, v3)
            </h3>
          </div>

          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: statusColor }}
          >
            {passMatch ? `VTPv${version} · MD5 AUTH PASSED ✓` : `VTPv${version} · MD5 MISMATCH ✕`}
          </span>
        </div>

        {/* Version Selector + Password Match & VTPv3 Storage Mode */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Version:</span>
              {(['1', '2', '3'] as VtpVersion[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVersion(v)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                    version === v
                      ? v === '3'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  VTPv{v}
                </button>
              ))}
            </div>

            {isV3 && (
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <span className="px-1.5 text-[10.5px] font-bold text-slate-800">v3 Storage:</span>
                {(['plaintext', 'hidden', 'secret'] as PassStorage[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setPassStorage(st)}
                    className={`rounded-md px-2 py-1 font-mono text-[10.5px] font-semibold capitalize transition-all ${
                      passStorage === st
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-800 hover:text-slate-950'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setPassMatch((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
              passMatch
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                : 'border-rose-300 bg-rose-50 text-rose-950'
            }`}
          >
            SW2 Password: {passMatch ? 'Cisco123 (Match ✓)' : 'WrongKey (Mismatch ✕)'}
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

      {/* Main Visual Stage: SW1 -> MD5 Digest Verification -> SW2 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 232" className="h-auto w-full select-none">
              {/* Trunk Line */}
              <line
                x1="210"
                y1="92"
                x2="450"
                y2="92"
                stroke={statusColor}
                strokeWidth="4.8"
                strokeDasharray={passMatch ? undefined : '6 5'}
              />

              {/* Top Wire Label */}
              <text x="330" y="42" textAnchor="middle" className="fill-slate-900 font-mono text-[8.5px] font-bold">
                VTPv{version} Summary Advertisement (Carries MD5 Digest)
              </text>

              {/* Center MD5 Check Pill */}
              <g transform="translate(228, 65)">
                <rect width="204" height="54" rx="10" fill={statusColor} />
                <text x="102" y="21" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {passMatch ? 'MD5 DIGEST MATCH ✓' : 'MD5 DIGEST FAILED ✕'}
                </text>
                <text x="102" y="36" textAnchor="middle" className="fill-amber-200 font-mono text-[8px] font-bold">
                  Sent: {sw1Digest}
                </text>
                <text x="102" y="48" textAnchor="middle" className="fill-white font-mono text-[7.5px]">
                  {passMatch ? 'VLAN DB Accepted & Synced' : 'Frame Silently Dropped'}
                </text>
              </g>

              {/* SW1 Card (Left) */}
              <g transform="translate(16, 20)">
                <rect width="194" height="148" rx="12" fill="#0f172a" stroke="#10b981" strokeWidth="2.4" />
                <text x="97" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW1 · VTPv{version} {isV3 ? 'Primary' : 'Server'}
                </text>
                <rect x="12" y="32" width="170" height="50" rx="6" fill="#1e293b" stroke="#64748b" />
                <text x="97" y="47" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Password ({effectiveStorage}):
                </text>
                <text x="97" y="62" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {effectiveStorage === 'plaintext'
                    ? 'Cisco123 (Clear)'
                    : effectiveStorage === 'hidden'
                    ? 'Hashed in vlan.dat ✓'
                    : 'Pre-hashed Hex Key ✓'}
                </text>
                <text x="97" y="75" textAnchor="middle" className="fill-emerald-300 font-mono text-[7.5px]">
                  MD5: {sw1Digest}
                </text>

                <rect x="12" y="90" width="170" height="46" rx="6" fill="#064e3b" />
                <text x="97" y="107" textAnchor="middle" className="fill-emerald-200 font-mono text-[8px] font-bold">
                  VLAN Range Supported:
                </text>
                <text x="97" y="123" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {isV3 ? '1–4094 (Normal + Ext)' : '1–1005 (Normal Only)'}
                </text>
              </g>

              {/* SW2 Card (Right) */}
              <g transform="translate(450, 20)">
                <rect
                  width="194"
                  height="148"
                  rx="12"
                  fill="#0f172a"
                  stroke={statusColor}
                  strokeWidth="2.4"
                />
                <text x="97" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW2 · VTPv{version} Client
                </text>
                <rect x="12" y="32" width="170" height="50" rx="6" fill="#1e293b" stroke="#64748b" />
                <text x="97" y="47" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  Local Password Check:
                </text>
                <text
                  x="97"
                  y="62"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    passMatch ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  {passMatch ? 'Cisco123 (Match ✓)' : 'WrongKey (Mismatch ✕)'}
                </text>
                <text
                  x="97"
                  y="75"
                  textAnchor="middle"
                  className={`font-mono text-[7.5px] ${
                    passMatch ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  MD5: {sw2Digest}
                </text>

                <rect
                  x="12"
                  y="90"
                  width="170"
                  height="46"
                  rx="6"
                  fill={passMatch ? '#1e1b4b' : '#4c0519'}
                />
                <text x="97" y="107" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  Sync Result:
                </text>
                <text x="97" y="123" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {passMatch ? 'VLAN DB Updated ✓' : 'Ignored · Out of Sync ✕'}
                </text>
              </g>

              {/* Bottom Rule Strip */}
              <g transform="translate(16, 182)">
                <rect width="628" height="36" rx="8" fill="#0f172a" />
                <text x="314" y="21.5" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  VTP passwords are never sent in clear text on the wire (always MD5 hashed) — VTPv3 adds &quot;hidden&quot; &amp; &quot;secret&quot; local storage.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS VTP Auth & Version Config */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS VTPv{version} Authentication Config</span>
            <span className="text-emerald-300">SW1</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300">SW1(conf)# vtp domain CORP_CAMPUS</div>
            <div className="font-bold text-sky-300">SW1(conf)# vtp version {version}</div>
            <div className="pt-1 text-amber-300">
              ! Configure VTP password ({effectiveStorage})
            </div>
            {effectiveStorage === 'plaintext' && (
              <div className="font-bold text-emerald-300">
                SW1(conf)# vtp password Cisco123
              </div>
            )}
            {effectiveStorage === 'hidden' && (
              <div className="font-bold text-emerald-300">
                SW1(conf)# vtp password Cisco123 hidden
              </div>
            )}
            {effectiveStorage === 'secret' && (
              <div className="font-bold text-emerald-300">
                SW1(conf)# vtp password 9A4F1C82... secret
              </div>
            )}
            {isV3 && (
              <>
                <div className="pt-1 text-amber-300">
                  ! VTPv3: Promote SW1 to Primary Server (privileged EXEC)
                </div>
                <div className="text-indigo-200">SW1# vtp primary vlan</div>
              </>
            )}
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Security Notes
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-vtp-status', label: 'vtp status' },
                  { id: 'sh-vtp-pass', label: 'vtp password' },
                  { id: 'auth-flow', label: 'MD5 Flow' },
                  { id: 'version-notes', label: 'v1 / v2 / v3' },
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
                  VTP Version capable : 1 to 3  ·  Running VTP Version : {version}
                </div>
                <div className="text-sky-300">
                  VTP Domain Name     : CORP_CAMPUS
                </div>
                <div className="text-amber-300">
                  MD5 digest          : {sw1Digest}
                </div>
              </div>
            )}

            {verifyTab === 'sh-vtp-pass' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW1# show vtp password</div>
                {effectiveStorage === 'plaintext' ? (
                  <div className="font-bold text-amber-300">
                    VTP Password: Cisco123   (Visible in clear text!)
                  </div>
                ) : (
                  <div className="font-bold text-emerald-300">
                    VTP Password: 9A4F1C82E4B1...   (Hidden / Secret Hash ✓)
                  </div>
                )}
              </div>
            )}

            {verifyTab === 'auth-flow' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  1. Sender hashes (Domain + VLAN DB + Password) using MD5.
                </div>
                <div className="text-sky-300">
                  2. Receiver computes its own MD5 hash using its local VTP password.
                </div>
                <div className="text-amber-300">
                  3. If digests match, VLANs sync; if not, the frame is silently discarded.
                </div>
              </div>
            )}

            {verifyTab === 'version-notes' && (
              <div className="space-y-1">
                <div className="text-slate-100">
                  • VTPv1: Basic normal VLANs (1–1005); Transparent checks version before relaying.
                </div>
                <div className="text-sky-300">
                  • VTPv2: Adds Token Ring; Transparent relays VTP without version check.
                </div>
                <div className="text-emerald-300">
                  • VTPv3: Primary Server role, Extended VLANs (1006–4094), Private VLANs, hidden/secret passwords.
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
            Wire Protection
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            MD5 Digest in every VTP frame
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            VTPv3 Hidden/Secret
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Hides plaintext in show vtp password
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Primary Server
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            vtp primary vlan (VTPv3 only)
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Case Sensitivity
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Domain &amp; Password must match exactly
          </div>
        </div>
      </div>
    </div>
  );
}
