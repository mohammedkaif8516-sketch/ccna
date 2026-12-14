'use client';

import React, { useState } from 'react';

type VtpMode = 'server' | 'client' | 'transparent' | 'off';
type ScenarioPreset = 'normal-sync' | 'higher-rev-wipe' | 'domain-mismatch' | 'pruning-demo';
type VerifyCmd = 'sh-vtp-status' | 'vtp-modes' | 'vtp-reset' | 'rev-trap';

interface VlanEntry {
  id: number;
  name: string;
  activeOnSw2: boolean;
}

const DOMAIN_NAME = 'CORP_CAMPUS';

export default function VtpProtocolVisual() {
  const [scenario, setScenario] = useState<ScenarioPreset>('normal-sync');
  const [sw1Mode, setSw1Mode] = useState<VtpMode>('server');
  const [sw2Mode, setSw2Mode] = useState<VtpMode>('client');
  const [sw3Mode, setSw3Mode] = useState<VtpMode>('transparent');
  const [sw1Rev, setSw1Rev] = useState<number>(4);
  const [sw2Rev, setSw2Rev] = useState<number>(4);
  const [sw3Rev, setSw3Rev] = useState<number>(0);
  const [domainMatch, setDomainMatch] = useState<boolean>(true);
  const [pruningEnabled, setPruningEnabled] = useState<boolean>(false);
  const [extraVlans, setExtraVlans] = useState<VlanEntry[]>([
    { id: 10, name: 'HR', activeOnSw2: true },
    { id: 20, name: 'IT', activeOnSw2: false },
  ]);
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('sh-vtp-status');

  const applyPreset = (next: ScenarioPreset) => {
    setScenario(next);
    if (next === 'normal-sync') {
      setSw1Mode('server');
      setSw2Mode('client');
      setSw3Mode('transparent');
      setSw1Rev(4);
      setSw2Rev(4);
      setSw3Rev(0);
      setDomainMatch(true);
      setPruningEnabled(false);
    } else if (next === 'higher-rev-wipe') {
      setSw1Mode('server');
      setSw2Mode('server');
      setSw3Mode('client');
      setSw1Rev(5);
      setSw2Rev(12);
      setSw3Rev(5);
      setDomainMatch(true);
      setPruningEnabled(false);
    } else if (next === 'domain-mismatch') {
      setSw1Mode('server');
      setSw2Mode('client');
      setSw3Mode('transparent');
      setSw1Rev(4);
      setSw2Rev(1);
      setSw3Rev(0);
      setDomainMatch(false);
      setPruningEnabled(false);
    } else {
      setSw1Mode('server');
      setSw2Mode('client');
      setSw3Mode('transparent');
      setSw1Rev(5);
      setSw2Rev(5);
      setSw3Rev(0);
      setDomainMatch(true);
      setPruningEnabled(true);
    }
  };

  const handleAddVlan = () => {
    const nextId = 30 + extraVlans.length * 10;
    setExtraVlans((prev) => [
      ...prev,
      { id: nextId, name: `APP_${nextId}`, activeOnSw2: false },
    ]);
    setSw1Rev((r) => r + 1);
  };

  const sw2HigherRevTrap =
    domainMatch &&
    sw2Rev > sw1Rev &&
    (sw1Mode === 'server' || sw1Mode === 'client') &&
    (sw2Mode === 'server' || sw2Mode === 'client');

  const effectiveSw1Rev = sw2HigherRevTrap ? sw2Rev : sw1Rev;
  const effectiveSw2Rev =
    domainMatch && sw1Mode === 'server' && sw2Mode === 'client' && !sw2HigherRevTrap
      ? sw1Rev
      : sw2Rev;

  const sw1Vlans = sw2HigherRevTrap ? [] : extraVlans;
  const sw2Vlans = !domainMatch
    ? []
    : sw2Mode === 'transparent' || sw2Mode === 'off'
    ? [{ id: 10, name: 'LOCAL_ONLY', activeOnSw2: true }]
    : sw1Mode === 'server' || sw2HigherRevTrap
    ? sw1Vlans
    : extraVlans;

  const sw3Vlans = [{ id: 99, name: 'TRANSPARENT_DB', activeOnSw2: true }];

  const getCaption = (): string => {
    if (!domainMatch) {
      return `VTP Domain Mismatch: SW1 uses "${DOMAIN_NAME}" while SW2 is in "OTHER_DOMAIN" — VTP advertisements are ignored across mismatched domains.`;
    }
    if (sw2HigherRevTrap) {
      return `Higher Revision Trap (Rev ${sw2Rev} > ${sw1Rev}): A switch with a higher VTP configuration revision in the same domain overwrites existing VLANs — reset its revision to 0 before connecting to production.`;
    }
    if (pruningEnabled) {
      return `VTP Pruning Active: SW2 has no active ports in VLAN 20, so SW2 asks SW1 to prune VLAN 20 flooded traffic from the trunk — saving bandwidth while VLAN 10 stays active.`;
    }
    return `VTP Sync Active (Rev ${effectiveSw1Rev}): SW1 (Server) creates/modifies VLANs and advertises over trunks; SW2 (Client) syncs automatically, while SW3 (Transparent) keeps its local DB and relays VTP frames.`;
  };

  const bannerClasses =
    !domainMatch || sw2HigherRevTrap
      ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
      : pruningEnabled
      ? 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
      : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses =
    !domainMatch || sw2HigherRevTrap
      ? 'animate-pulse bg-rose-600'
      : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · VTP Protocol
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VLAN Trunking Protocol (VTP): Server, Client, Transparent &amp; Pruning
            </h3>
          </div>

          {/* Scenario Presets */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'normal-sync', label: 'Normal Sync', activeCls: 'bg-emerald-600 text-white' },
                { id: 'higher-rev-wipe', label: 'Higher Rev Trap!', activeCls: 'bg-rose-600 text-white' },
                { id: 'domain-mismatch', label: 'Domain Mismatch', activeCls: 'bg-amber-600 text-white' },
                { id: 'pruning-demo', label: 'VTP Pruning', activeCls: 'bg-indigo-600 text-white' },
              ] as { id: ScenarioPreset; label: string; activeCls: string }[]
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  scenario === p.id
                    ? `${p.activeCls} shadow-sm`
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Controls: SW2 Mode + Domain + Pruning + Add VLAN */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <span className="px-1 text-[10.5px] font-bold text-slate-800">SW2 Mode:</span>
              {(['server', 'client', 'transparent', 'off'] as VtpMode[]).map((m) => (
                <button
                  key={`sw2-${m}`}
                  type="button"
                  onClick={() => setSw2Mode(m)}
                  className={`rounded-md px-2 py-1 font-mono text-[10.5px] font-semibold capitalize ${
                    sw2Mode === m
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDomainMatch((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                domainMatch
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              Domain: {domainMatch ? `${DOMAIN_NAME} ✓` : 'MISMATCH ✕'}
            </button>

            <button
              type="button"
              onClick={() => setPruningEnabled((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                pruningEnabled
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-950'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              Pruning: {pruningEnabled ? 'ON ✓' : 'OFF'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddVlan}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            + Add VLAN on SW1 (Rev {effectiveSw1Rev + 1})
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

      {/* Main Visual Stage: SW1 (Server) <-> Trunk <-> SW2 (Client) <-> Trunk <-> SW3 (Transparent) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 256" className="h-auto w-full select-none">
              {/* Trunk 1: SW1 <-> SW2 */}
              <line
                x1="202"
                y1="96"
                x2="234"
                y2="96"
                stroke={!domainMatch ? '#e11d48' : sw2HigherRevTrap ? '#d97706' : '#059669'}
                strokeWidth="4.5"
                strokeDasharray={!domainMatch ? '5 4' : undefined}
              />
              <text x="218" y="80" textAnchor="middle" className="fill-slate-900 font-mono text-[7.5px] font-bold">
                Trunk
              </text>
              <text
                x="218"
                y="112"
                textAnchor="middle"
                className={`font-mono text-[7px] font-bold ${
                  !domainMatch ? 'fill-rose-800' : pruningEnabled ? 'fill-indigo-800' : 'fill-emerald-800'
                }`}
              >
                {!domainMatch ? 'Ignored' : pruningEnabled ? 'V20 Pruned' : 'VTP Sync'}
              </text>

              {/* Trunk 2: SW2 <-> SW3 */}
              <line
                x1="426"
                y1="96"
                x2="458"
                y2="96"
                stroke={!domainMatch ? '#e11d48' : '#4f46e5'}
                strokeWidth="4.5"
                strokeDasharray={!domainMatch ? '5 4' : undefined}
              />
              <text x="442" y="80" textAnchor="middle" className="fill-slate-900 font-mono text-[7.5px] font-bold">
                Trunk
              </text>
              <text x="442" y="112" textAnchor="middle" className="fill-indigo-900 font-mono text-[7px] font-bold">
                {!domainMatch ? 'Ignored' : 'Relays VTP'}
              </text>

              {/* SW1 Card (Left) */}
              <g transform="translate(14, 20)">
                <rect
                  width="188"
                  height="168"
                  rx="12"
                  fill="#0f172a"
                  stroke={sw2HigherRevTrap ? '#e11d48' : '#059669'}
                  strokeWidth="2.4"
                />
                <text x="94" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW1 · Mode: {sw1Mode.toUpperCase()}
                </text>
                <text x="94" y="38" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                  Rev: {effectiveSw1Rev} · Domain: {DOMAIN_NAME}
                </text>
                <rect x="12" y="48" width="164" height="108" rx="7" fill="#1e293b" />
                <text x="94" y="64" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  VLAN DB (Creates/Edits/Dels)
                </text>
                {sw1Vlans.length === 0 ? (
                  <text x="94" y="96" textAnchor="middle" className="fill-rose-300 font-mono text-[8.5px] font-bold">
                    WIPED BY REV {sw2Rev} !
                  </text>
                ) : (
                  sw1Vlans.slice(0, 4).map((v, i) => (
                    <text
                      key={v.id}
                      x="20"
                      y={82 + i * 16}
                      className="fill-white font-mono text-[8.5px] font-semibold"
                    >
                      • VLAN {v.id} ({v.name})
                    </text>
                  ))
                )}
              </g>

              {/* SW2 Card (Center) */}
              <g transform="translate(234, 20)">
                <rect
                  width="192"
                  height="168"
                  rx="12"
                  fill="#0f172a"
                  stroke={!domainMatch ? '#e11d48' : sw2HigherRevTrap ? '#fbbf24' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="96" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW2 · Mode: {sw2Mode.toUpperCase()}
                </text>
                <text
                  x="96"
                  y="38"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    !domainMatch ? 'fill-rose-300' : 'fill-indigo-200'
                  }`}
                >
                  Rev: {effectiveSw2Rev} · {domainMatch ? DOMAIN_NAME : 'OTHER_DOMAIN'}
                </text>
                <rect x="12" y="48" width="168" height="108" rx="7" fill="#1e293b" />
                <text x="96" y="64" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  {sw2Mode === 'client' ? 'Synced VLANs (No Local Edit)' : 'Switch VLAN Table'}
                </text>
                {!domainMatch ? (
                  <text x="96" y="96" textAnchor="middle" className="fill-rose-300 font-mono text-[8.5px] font-bold">
                    DOMAIN MISMATCH ✕
                  </text>
                ) : (
                  sw2Vlans.slice(0, 4).map((v, i) => (
                    <text
                      key={v.id}
                      x="20"
                      y={82 + i * 16}
                      className={`font-mono text-[8.5px] font-semibold ${
                        pruningEnabled && !v.activeOnSw2 ? 'fill-amber-300' : 'fill-emerald-300'
                      }`}
                    >
                      • VLAN {v.id}{' '}
                      {pruningEnabled && !v.activeOnSw2 ? '(Pruned)' : '(Active ✓)'}
                    </text>
                  ))
                )}
              </g>

              {/* SW3 Card (Right — Transparent Mode) */}
              <g transform="translate(458, 20)">
                <rect
                  width="188"
                  height="168"
                  rx="12"
                  fill="#0f172a"
                  stroke="#d97706"
                  strokeWidth="2.4"
                />
                <text x="94" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW3 · Mode: {sw3Mode.toUpperCase()}
                </text>
                <text x="94" y="38" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  Rev: {sw3Rev} · Local DB Only
                </text>
                <rect x="12" y="48" width="164" height="108" rx="7" fill="#1e293b" />
                <text x="94" y="64" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Local VLAN DB (Saved in NVRAM)
                </text>
                {sw3Vlans.map((v, i) => (
                  <text
                    key={v.id}
                    x="20"
                    y={84 + i * 18}
                    className="fill-white font-mono text-[8.5px] font-semibold"
                  >
                    • VLAN {v.id} ({v.name})
                  </text>
                ))}
                <text x="94" y="122" textAnchor="middle" className="fill-sky-200 font-mono text-[7.5px]">
                  Does NOT sync w/ Server
                </text>
                <text x="94" y="138" textAnchor="middle" className="fill-emerald-300 font-mono text-[7.5px] font-bold">
                  Forwards VTP frames across trunks ✓
                </text>
              </g>

              {/* Bottom Mode Summary Strip */}
              <g transform="translate(14, 204)">
                <rect width="632" height="40" rx="9" fill="#0f172a" />
                <text x="316" y="18" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  Server: Creates/Edits/Deletes &amp; Advertises  ·  Client: Syncs Only (No Edit)  ·  Transparent: Local DB + Forwards VTP
                </text>
                <text x="316" y="32" textAnchor="middle" className="fill-amber-300 font-mono text-[8px]">
                  Off Mode: Does not participate in VTP, does not sync, and does NOT forward VTP advertisements.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS VTP Configuration */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS VTP Configuration</span>
            <span className="text-emerald-300">v1 / v2 / v3</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! Set VTP domain &amp; mode (SW1 Server / SW2 Client)</div>
            <div className="font-bold text-emerald-300">
              SW1(conf)# vtp domain {domainMatch ? DOMAIN_NAME : 'OTHER_DOMAIN'}
            </div>
            <div className="text-sky-300">SW1(conf)# vtp mode {sw1Mode}</div>
            <div className="text-indigo-200">SW2(conf)# vtp mode {sw2Mode}</div>

            <div className="pt-1 text-amber-300">! Transparent switch (local DB only, forwards VTP)</div>
            <div className="text-amber-200">SW3(conf)# vtp mode transparent</div>

            <div className="pt-1 text-amber-300">! Optional VTP Pruning (configured on Server)</div>
            <div className={pruningEnabled ? 'font-bold text-emerald-300' : 'text-slate-100'}>
              SW1(conf)# vtp pruning
            </div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Best Practices
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-vtp-status', label: 'vtp status' },
                  { id: 'vtp-modes', label: '4 Modes' },
                  { id: 'vtp-reset', label: 'Reset Rev' },
                  { id: 'rev-trap', label: 'Rev Warning' },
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
            {verifyCmd === 'sh-vtp-status' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW2# show vtp status</div>
                <div className="text-emerald-300">
                  VTP Version capable             : 1 to 3 · Running VTP Version : 2
                </div>
                <div className="text-sky-300">
                  VTP Domain Name                : {domainMatch ? DOMAIN_NAME : 'OTHER_DOMAIN'}
                </div>
                <div className="text-amber-300">
                  VTP Pruning Mode               : {pruningEnabled ? 'Enabled' : 'Disabled'}
                </div>
                <div className="font-bold text-white">
                  VTP Operating Mode             : {sw2Mode[0].toUpperCase() + sw2Mode.slice(1)} · Configuration Revision : {effectiveSw2Rev}
                </div>
              </div>
            )}

            {verifyCmd === 'vtp-modes' && (
              <div className="space-y-1">
                <div className="text-emerald-300">• Server      → Creates/modifies/deletes VLANs, advertises &amp; syncs.</div>
                <div className="text-sky-300">• Client      → Receives &amp; syncs VLANs; cannot edit local VLAN DB.</div>
                <div className="text-amber-300">• Transparent → Local VLAN DB only; does not sync, forwards VTP frames.</div>
                <div className="text-slate-100">• Off         → Does not sync and does NOT forward VTP advertisements.</div>
              </div>
            )}

            {verifyCmd === 'vtp-reset' && (
              <div className="space-y-1">
                <div className="text-amber-300">
                  ! Safe way to reset a lab switch&apos;s VTP revision to 0 before connecting:
                </div>
                <div className="text-emerald-300">SW_NEW(conf)# vtp mode transparent</div>
                <div className="text-sky-300">SW_NEW(conf)# vtp domain TEMP_NULL</div>
                <div className="text-indigo-200">SW_NEW(conf)# vtp mode client</div>
                <div className="text-slate-100">SW_NEW# show vtp status  ! Verify Revision = 0</div>
              </div>
            )}

            {verifyCmd === 'rev-trap' && (
              <div className="space-y-1">
                <div className="font-bold text-rose-300">
                  ! Why VTP v1/v2 can wipe a production network:
                </div>
                <div className="text-slate-100">
                  • Even a VTP Client with a higher revision number overwrites a VTP Server in the same domain.
                </div>
                <div className="text-emerald-300">
                  • VTPv3 prevents accidental overwrites by requiring a single explicit Primary Server.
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
            VTP Server
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Create/edit VLANs &amp; advertise
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            VTP Client
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Syncs automatically · No local edits
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Transparent
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Local DB only · Relays VTP frames
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Revision Rule
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Higher revision overwrites domain
          </div>
        </div>
      </div>
    </div>
  );
}
