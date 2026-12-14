'use client';

import React, { useState } from 'react';

type VtpVersionOpt = '1' | '2' | '3';
type VerifyTab = 'sh-vtp-status' | 'sh-vtp-counters' | 'sh-vlan-brief' | 'reset-guide';

export default function VtpConfigAndVerificationVisual() {
  const [version, setVersion] = useState<VtpVersionOpt>('2');
  const [domainName, setDomainName] = useState<string>('CAMPUS_NET');
  const [passwordSet, setPasswordSet] = useState<boolean>(true);
  const [vlanCount, setVlanCount] = useState<number>(3); // Base 5 default VLANs + up to 4 custom VLANs
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-vtp-status');

  const revision = 1 + (vlanCount - 1);
  const totalVlans = 5 + vlanCount;

  const cycleDomain = () => {
    setDomainName((prev) => (prev === 'CAMPUS_NET' ? 'HQ_BUILDING' : 'CAMPUS_NET'));
  };

  const handleAddVlan = () => {
    setVlanCount((c) => (c < 4 ? c + 1 : 1));
  };

  const customVlanList = Array.from({ length: vlanCount }, (_, idx) => `${(idx + 1) * 10}`);

  const getCaption = (): string => {
    return `VTP Configured (Domain: ${domainName} · Version ${version} · Revision ${revision}): SW1 is set to Server mode with ${passwordSet ? 'MD5 password "Cisco123"' : 'no password'}, advertising VLANs ${customVlanList.join(', ')} over trunk Gi0/1.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · VTP CLI &amp; Show Commands
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VTP Configuration &amp; Verification (show vtp status / counters)
            </h3>
          </div>

          <span className="rounded-md bg-emerald-600 px-2.5 py-1 font-mono text-xs font-bold text-white">
            {domainName} · VTPv{version} · REV {revision} ✓
          </span>
        </div>

        {/* Interactive Config Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Version:</span>
              {(['1', '2', '3'] as VtpVersionOpt[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVersion(v)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                    version === v
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  v{v}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={cycleDomain}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-900 hover:bg-slate-50"
            >
              Domain: {domainName} ↻
            </button>

            <button
              type="button"
              onClick={() => setPasswordSet((p) => !p)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                passwordSet
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-amber-400 bg-amber-50 text-amber-950'
              }`}
            >
              Auth Pass: {passwordSet ? 'Cisco123 ✓' : 'None'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddVlan}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            + Add VLAN (Rev → {vlanCount < 4 ? revision + 1 : 1})
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-950 ring-1 ring-emerald-200 transition-colors duration-500">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: SW1 Server Config State <-> Trunk <-> SW2 Client Sync State */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
              {/* Trunk Link Between SW1 and SW2 */}
              <line x1="208" y1="90" x2="452" y2="90" stroke="#059669" strokeWidth="4.5" />
              <text x="330" y="54" textAnchor="middle" className="fill-slate-900 font-mono text-[8.5px] font-bold">
                Gi0/1 (802.1Q Trunk) · Summary + Subset Advertisements
              </text>
              <g transform="translate(242, 68)">
                <rect width="176" height="44" rx="9" fill="#065f46" />
                <text x="88" y="19" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  VTPv{version} · Rev {revision}
                </text>
                <text x="88" y="34" textAnchor="middle" className="fill-emerald-200 font-mono text-[8px]">
                  VLANs: {customVlanList.join(', ')}
                </text>
              </g>

              {/* SW1 Server Card (Left) */}
              <g transform="translate(16, 18)">
                <rect width="192" height="148" rx="12" fill="#0f172a" stroke="#059669" strokeWidth="2.4" />
                <text x="96" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW1 · VTP Server
                </text>
                <rect x="12" y="32" width="168" height="104" rx="7" fill="#1e293b" />
                <text x="20" y="50" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  • Domain: {domainName}
                </text>
                <text x="20" y="67" className="fill-sky-300 font-mono text-[8px] font-bold">
                  • Mode: server · Ver: {version}
                </text>
                <text x="20" y="84" className="fill-amber-300 font-mono text-[8px] font-bold">
                  • Pass: {passwordSet ? 'Cisco123' : 'Unset'}
                </text>
                <text x="20" y="102" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  • Revision: {revision} · VLANs: {totalVlans}
                </text>
                <text x="20" y="122" className="fill-white font-mono text-[7.5px]">
                  Configured VLANs: {customVlanList.join(', ')}
                </text>
              </g>

              {/* SW2 Client Card (Right) */}
              <g transform="translate(452, 18)">
                <rect width="192" height="148" rx="12" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.4" />
                <text x="96" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW2 · VTP Client
                </text>
                <rect x="12" y="32" width="168" height="104" rx="7" fill="#1e293b" />
                <text x="20" y="50" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  • Domain: {domainName} ✓
                </text>
                <text x="20" y="67" className="fill-sky-300 font-mono text-[8px] font-bold">
                  • Mode: client · Ver: {version}
                </text>
                <text x="20" y="84" className="fill-amber-300 font-mono text-[8px] font-bold">
                  • Pass: {passwordSet ? 'Cisco123 ✓' : 'None'}
                </text>
                <text x="20" y="102" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  • Revision: {revision} · VLANs: {totalVlans}
                </text>
                <text x="20" y="122" className="fill-emerald-300 font-mono text-[7.5px] font-bold">
                  Synced VLANs: {customVlanList.join(', ')}
                </text>
              </g>

              {/* Bottom Rule Strip */}
              <g transform="translate(16, 178)">
                <rect width="628" height="32" rx="8" fill="#0f172a" />
                <text x="314" y="20" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  Always verify &quot;show vtp status&quot; and &quot;show vlan brief&quot; after creating or deleting VLANs on a VTP Server.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS VTP Configuration Steps */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS VTP Configuration Steps</span>
            <span className="text-emerald-300">SW1 &amp; SW2</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! SW1: Set VTP Domain, Version, Mode &amp; Password</div>
            <div className="font-bold text-emerald-300">SW1(conf)# vtp domain {domainName}</div>
            <div className="text-sky-300">SW1(conf)# vtp version {version}</div>
            <div className="text-sky-300">SW1(conf)# vtp mode server</div>
            {passwordSet && (
              <div className="text-amber-300">SW1(conf)# vtp password Cisco123</div>
            )}

            <div className="pt-1 text-amber-300">! Create VLANs on SW1 (increments revision)</div>
            <div className="text-indigo-300">
              SW1(conf)# vlan {customVlanList.join(',')}
            </div>

            <div className="pt-1 text-amber-300">! SW2: Join Same Domain &amp; Mode Client</div>
            <div className="text-indigo-200">SW2(conf)# vtp domain {domainName}</div>
            <div className="text-indigo-200">SW2(conf)# vtp mode client</div>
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
                  { id: 'sh-vtp-counters', label: 'vtp counters' },
                  { id: 'sh-vlan-brief', label: 'vlan brief' },
                  { id: 'reset-guide', label: 'Reset VTP' },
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
                <div className="text-emerald-300">VTP Version capable      : 1 to 3</div>
                <div className="text-emerald-300">VTP version running      : {version}</div>
                <div className="text-sky-300">VTP Domain Name          : {domainName}</div>
                <div className="text-amber-300">
                  VTP Operating Mode       : Server  ·  Configuration Revision : {revision}
                </div>
                <div className="text-indigo-200">
                  Number of existing VLANs : {totalVlans}
                </div>
              </div>
            )}

            {verifyTab === 'sh-vtp-counters' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW1# show vtp counters</div>
                <div className="text-emerald-300">
                  Summary advertisements received/sent: {revision} / {revision * 2}
                </div>
                <div className="text-sky-300">
                  Subset advertisements received/sent : {revision} / {revision * 2}
                </div>
                <div className="text-amber-300">
                  VTP advertisements dropped due to MD5 digest error: 0
                </div>
              </div>
            )}

            {verifyTab === 'sh-vlan-brief' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW2# show vlan brief</div>
                <div className="text-slate-200">VLAN  Name           Status    Ports</div>
                <div className="text-slate-200">1     default        active    Gi0/2</div>
                {customVlanList.map((vid) => (
                  <div key={vid} className="font-bold text-emerald-300">
                    {vid.padEnd(6, ' ')}VLAN_{vid.padEnd(10, ' ')}active
                  </div>
                ))}
              </div>
            )}

            {verifyTab === 'reset-guide' && (
              <div className="space-y-1">
                <div className="text-amber-300">! To wipe VTP domain &amp; VLAN database cleanly on a switch:</div>
                <div className="text-rose-300">SW1# delete flash:vlan.dat</div>
                <div className="text-sky-300">SW1# erase startup-config</div>
                <div className="text-emerald-300">SW1# reload</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Status Check
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show vtp status
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Packet Counters
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show vtp counters
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            VLAN Database Check
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show vlan brief
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Full DB Reset
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            delete flash:vlan.dat + reload
          </div>
        </div>
      </div>
    </div>
  );
}
