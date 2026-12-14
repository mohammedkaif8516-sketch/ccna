'use client';

import React, { useState } from 'react';

type ConfigMethod = 'lacp' | 'pagp' | 'manual';
type ChannelLayer = 'l2-trunk' | 'l3-routed';
type PeerPairing = 'symmetric' | 'asymmetric';
type VerifyTab = 'sh-ec-sum' | 'sh-ec-pc' | 'sh-run-po1' | 'best-practices';

export default function EtherChannelConfigManualLacpPagpVisual() {
  const [method, setMethod] = useState<ConfigMethod>('lacp');
  const [layer, setLayer] = useState<ChannelLayer>('l2-trunk');
  const [pairing, setPairing] = useState<PeerPairing>('symmetric');
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-ec-sum');

  const isL2 = layer === 'l2-trunk';

  const getModes = (): {
    sw1Mode: string;
    sw2Mode: string;
    protoLabel: string;
    summaryProto: string;
    frameNote: string;
  } => {
    if (method === 'lacp') {
      return {
        sw1Mode: 'active',
        sw2Mode: pairing === 'symmetric' ? 'active' : 'passive',
        protoLabel: 'LACP (IEEE 802.3ad)',
        summaryProto: 'LACP',
        frameNote: 'LACPDUs exchanged on Gi0/1–2',
      };
    }
    if (method === 'pagp') {
      return {
        sw1Mode: 'desirable',
        sw2Mode: pairing === 'symmetric' ? 'desirable' : 'auto',
        protoLabel: 'PAgP (Cisco Proprietary)',
        summaryProto: 'PAgP',
        frameNote: 'PAgP frames exchanged on Gi0/1–2',
      };
    }
    return {
      sw1Mode: 'on',
      sw2Mode: 'on',
      protoLabel: 'Static / Manual (No Protocol)',
      summaryProto: '-',
      frameNote: 'Forced bundle · Zero negotiation frames',
    };
  };

  const cfg = getModes();
  const poFlag = isL2 ? 'SU' : 'RU';

  const getCaption = (): string => {
    if (method === 'lacp') {
      return `LACP Configuration (${cfg.sw1Mode} ↔ ${cfg.sw2Mode}): Use "channel-group 1 mode ${cfg.sw1Mode}" on member interfaces, then apply ${isL2 ? '802.1Q trunking' : 'no switchport + IP addressing'} directly on interface Port-channel 1.`;
    }
    if (method === 'pagp') {
      return `PAgP Configuration (${cfg.sw1Mode} ↔ ${cfg.sw2Mode}): Cisco-proprietary bundling using "channel-group 1 mode ${cfg.sw1Mode}" on SW1 and "${cfg.sw2Mode}" on SW2 — configure ${isL2 ? 'trunk parameters' : 'routed IP settings'} on Po1.`;
    }
    return `Manual Static Configuration (on ↔ on): "channel-group 1 mode on" unconditionally forces Gi0/1–2 into Po1 without LACP/PAgP negotiation — both ends must be set to "on" to avoid loops.`;
  };

  const accentHex =
    method === 'lacp' ? '#059669' : method === 'pagp' ? '#4f46e5' : '#d97706';

  const bannerClasses =
    method === 'lacp'
      ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
      : method === 'pagp'
      ? 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
      : 'bg-amber-50 text-amber-950 ring-1 ring-amber-200';

  const dotClasses =
    method === 'lacp'
      ? 'bg-emerald-600'
      : method === 'pagp'
      ? 'bg-indigo-600'
      : 'bg-amber-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · EtherChannel CLI
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              EtherChannel Configuration: Manual (On), LACP &amp; PAgP
            </h3>
          </div>

          {/* Protocol Method Switcher */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'lacp', label: 'LACP (Active/Passive)', activeCls: 'bg-emerald-600 text-white' },
                { id: 'pagp', label: 'PAgP (Desirable/Auto)', activeCls: 'bg-indigo-600 text-white' },
                { id: 'manual', label: 'Manual (Static On)', activeCls: 'bg-amber-600 text-white' },
              ] as { id: ConfigMethod; label: string; activeCls: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethod(m.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  method === m.id
                    ? `${m.activeCls} shadow-sm`
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Controls: L2 vs L3 & Symmetric vs Asymmetric Pairing */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setLayer('l2-trunk')}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  isL2
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                Layer 2 (Trunk Po1)
              </button>
              <button
                type="button"
                onClick={() => setLayer('l3-routed')}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  !isL2
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                Layer 3 (Routed Po1)
              </button>
            </div>

            {method !== 'manual' && (
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setPairing('symmetric')}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                    pairing === 'symmetric'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {method === 'lacp' ? 'Active ↔ Active' : 'Desirable ↔ Desirable'}
                </button>
                <button
                  type="button"
                  onClick={() => setPairing('asymmetric')}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                    pairing === 'asymmetric'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {method === 'lacp' ? 'Active ↔ Passive' : 'Desirable ↔ Auto'}
                </button>
              </div>
            )}
          </div>

          <span className="font-mono text-xs font-bold text-slate-800">
            Status: Po1({poFlag}) · 2 Gbps
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: SW1 <-> Bundled Gi0/1-2 (Po1) <-> SW2 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 226" className="h-auto w-full select-none">
              {/* Member Links: Gi0/1 and Gi0/2 */}
              <line x1="212" y1="68" x2="448" y2="68" stroke={accentHex} strokeWidth="4.5" />
              <line x1="212" y1="118" x2="448" y2="118" stroke={accentHex} strokeWidth="4.5" />

              {/* Logical Bundle Ring */}
              <ellipse
                cx="330"
                cy="93"
                rx="26"
                ry="38"
                fill={accentHex}
                fillOpacity="0.16"
                stroke={accentHex}
                strokeWidth="2.5"
              />

              {/* Top & Link Labels */}
              <text x="330" y="36" textAnchor="middle" className="fill-slate-900 font-mono text-[8.5px] font-bold">
                {cfg.protoLabel}
              </text>
              <text x="224" y="58" className="fill-slate-900 font-mono text-[8px] font-bold">
                Gi0/1(P)
              </text>
              <text x="224" y="135" className="fill-slate-900 font-mono text-[8px] font-bold">
                Gi0/2(P)
              </text>
              <text x="436" y="58" textAnchor="end" className="fill-slate-900 font-mono text-[8px] font-bold">
                Gi0/1(P)
              </text>
              <text x="436" y="135" textAnchor="end" className="fill-slate-900 font-mono text-[8px] font-bold">
                Gi0/2(P)
              </text>

              {/* Center Po1 Pill */}
              <g transform="translate(238, 70)">
                <rect width="184" height="46" rx="10" fill={accentHex} />
                <text x="92" y="19" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  Port-channel 1 ({poFlag})
                </text>
                <text x="92" y="34" textAnchor="middle" className="fill-white font-mono text-[8px] font-semibold">
                  {cfg.frameNote}
                </text>
              </g>

              {/* SW1 Card (Left) */}
              <g transform="translate(16, 22)">
                <rect width="196" height="140" rx="12" fill="#0f172a" stroke={accentHex} strokeWidth="2.4" />
                <text x="98" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW1 · Port-channel 1
                </text>
                <rect x="12" y="34" width="172" height="40" rx="6" fill="#1e293b" stroke="#64748b" />
                <text x="98" y="49" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Member Command (Gi0/1–2):
                </text>
                <text x="98" y="64" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  channel-group 1 mode {cfg.sw1Mode}
                </text>
                <rect x="12" y="82" width="172" height="46" rx="6" fill="#064e3b" />
                <text x="98" y="99" textAnchor="middle" className="fill-emerald-200 font-mono text-[8px] font-bold">
                  Logical Po1 Config:
                </text>
                <text x="98" y="115" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {isL2 ? '802.1Q Trunk (VLAN 10,20)' : 'IP: 10.1.1.1 /30 (Routed)'}
                </text>
              </g>

              {/* SW2 Card (Right) */}
              <g transform="translate(448, 22)">
                <rect width="196" height="140" rx="12" fill="#0f172a" stroke={accentHex} strokeWidth="2.4" />
                <text x="98" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW2 · Port-channel 1
                </text>
                <rect x="12" y="34" width="172" height="40" rx="6" fill="#1e293b" stroke="#64748b" />
                <text x="98" y="49" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  Member Command (Gi0/1–2):
                </text>
                <text x="98" y="64" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  channel-group 1 mode {cfg.sw2Mode}
                </text>
                <rect x="12" y="82" width="172" height="46" rx="6" fill="#1e1b4b" />
                <text x="98" y="99" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  Logical Po1 Config:
                </text>
                <text x="98" y="115" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {isL2 ? '802.1Q Trunk (VLAN 10,20)' : 'IP: 10.1.1.2 /30 (Routed)'}
                </text>
              </g>

              {/* Bottom Workflow Strip */}
              <g transform="translate(16, 178)">
                <rect width="628" height="36" rx="8" fill="#0f172a" />
                <text x="314" y="22" textAnchor="middle" className="fill-slate-100 font-mono text-[9px] font-semibold">
                  Order of Operations: 1) Select range Gi0/1–2 → 2) Set L2/L3 + channel-group → 3) Configure trunk/IP on interface Port-channel 1.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced SW1 & SW2 CLI Configs + Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Complete SW1 & SW2 IOS Configuration */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS Configuration ({cfg.protoLabel})</span>
            <span className="text-emerald-300">{isL2 ? 'Layer 2' : 'Layer 3'}</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! --- SW1 Configuration ---</div>
            <div className="text-indigo-300">SW1(conf)# interface range GigabitEthernet0/1 - 2</div>
            {!isL2 && <div className="font-bold text-amber-300">SW1(conf-if-range)# no switchport</div>}
            <div className="font-bold text-emerald-300">
              SW1(conf-if-range)# channel-group 1 mode {cfg.sw1Mode}
            </div>
            <div className="text-indigo-300">SW1(conf)# interface Port-channel 1</div>
            {isL2 ? (
              <>
                <div className="text-sky-300">SW1(conf-if)# switchport mode trunk</div>
                <div className="text-slate-100">SW1(conf-if)# switchport trunk allowed vlan 10,20</div>
              </>
            ) : (
              <>
                <div className="text-amber-300">SW1(conf-if)# no switchport</div>
                <div className="text-sky-300">SW1(conf-if)# ip address 10.1.1.1 255.255.255.252</div>
              </>
            )}

            <div className="pt-1.5 text-amber-300">! --- SW2 Configuration ---</div>
            <div className="text-indigo-300">SW2(conf)# interface range GigabitEthernet0/1 - 2</div>
            {!isL2 && <div className="font-bold text-amber-300">SW2(conf-if-range)# no switchport</div>}
            <div className="font-bold text-emerald-300">
              SW2(conf-if-range)# channel-group 1 mode {cfg.sw2Mode}
            </div>
            <div className="text-indigo-300">SW2(conf)# interface Port-channel 1</div>
            {isL2 ? (
              <>
                <div className="text-sky-300">SW2(conf-if)# switchport mode trunk</div>
                <div className="text-slate-100">SW2(conf-if)# switchport trunk allowed vlan 10,20</div>
              </>
            ) : (
              <>
                <div className="text-amber-300">SW2(conf-if)# no switchport</div>
                <div className="text-sky-300">SW2(conf-if)# ip address 10.1.1.2 255.255.255.252</div>
              </>
            )}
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
                  { id: 'sh-ec-sum', label: 'ec summary' },
                  { id: 'sh-ec-pc', label: 'port-channel' },
                  { id: 'sh-run-po1', label: 'run int Po1' },
                  { id: 'best-practices', label: 'Best Practices' },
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
                  Flags: S=Layer2 · R=Layer3 · U=in use · P=bundled in port-channel
                </div>
                <div className="text-slate-200">Group  Port-channel  Protocol    Ports</div>
                <div className="font-bold text-emerald-300">
                  1      Po1({poFlag})       {cfg.summaryProto.padEnd(12, ' ')}Gi0/1(P)  Gi0/2(P)
                </div>
              </div>
            )}

            {verifyTab === 'sh-ec-pc' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW1# show etherchannel port-channel</div>
                <div className="text-emerald-300">Port-channel: Po1</div>
                <div className="text-sky-300">
                  Logical slot/port = 2/1 · Number of ports = 2 · Protocol = {cfg.summaryProto}
                </div>
                <div className="text-amber-300">
                  Ports in the group: Gi0/1 ({cfg.sw1Mode}), Gi0/2 ({cfg.sw1Mode})
                </div>
              </div>
            )}

            {verifyTab === 'sh-run-po1' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW1# show running-config interface Port-channel 1</div>
                <div className="text-indigo-300">interface Port-channel1</div>
                {isL2 ? (
                  <>
                    <div className="text-emerald-300"> switchport mode trunk</div>
                    <div className="text-sky-300"> switchport trunk allowed vlan 10,20</div>
                  </>
                ) : (
                  <>
                    <div className="text-amber-300"> no switchport</div>
                    <div className="text-emerald-300"> ip address 10.1.1.1 255.255.255.252</div>
                  </>
                )}
              </div>
            )}

            {verifyTab === 'best-practices' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  1. Prefer LACP (active) over Static (on) so misconfigurations don&apos;t cause loops.
                </div>
                <div className="text-sky-300">
                  2. For L3 EtherChannel, run &quot;no switchport&quot; on member interfaces BEFORE &quot;channel-group&quot;.
                </div>
                <div className="text-amber-300">
                  3. Shut down member ports before changing channel settings, then &quot;no shutdown&quot; together.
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
            LACP Syntax
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            channel-group &lt;#&gt; mode active|passive
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            PAgP Syntax
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            channel-group &lt;#&gt; mode desirable|auto
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Static Syntax
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            channel-group &lt;#&gt; mode on
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            L2 vs L3 Flags
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            Po1(SU) = L2 Up · Po1(RU) = L3 Up
          </div>
        </div>
      </div>
    </div>
  );
}
