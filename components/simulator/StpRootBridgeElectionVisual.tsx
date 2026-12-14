'use client';

import React, { useState } from 'react';

type PriorityPreset = 'default-mac' | 'sw2-root' | 'sw3-primary';
type VerifyTab = 'sh-spanning-tree' | 'bid-anatomy' | 'election-cli' | 'tie-breaker';

interface SwitchCandidate {
  id: 'SW1' | 'SW2' | 'SW3';
  name: string;
  basePriority: number;
  sysIdExt: number;
  mac: string;
}

const BASE_SWITCHES: SwitchCandidate[] = [
  {
    id: 'SW1',
    name: 'SW1 (Distribution)',
    basePriority: 32768,
    sysIdExt: 10,
    mac: '0050.56AA.0001',
  },
  {
    id: 'SW2',
    name: 'SW2 (Access-1)',
    basePriority: 32768,
    sysIdExt: 10,
    mac: '0050.56AA.0002',
  },
  {
    id: 'SW3',
    name: 'SW3 (Access-2)',
    basePriority: 32768,
    sysIdExt: 10,
    mac: '0050.56AA.0003',
  },
];

export default function StpRootBridgeElectionVisual() {
  const [preset, setPreset] = useState<PriorityPreset>('sw2-root');
  const [vlanId, setVlanId] = useState<number>(10);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-spanning-tree');

  const computedSwitches = BASE_SWITCHES.map((sw) => {
    let prio = sw.basePriority;
    if (preset === 'sw2-root' && sw.id === 'SW2') {
      prio = 4096;
    } else if (preset === 'sw3-primary' && sw.id === 'SW3') {
      prio = 24576;
    }
    const bridgeId = prio + vlanId;
    return {
      ...sw,
      priority: prio,
      sysIdExt: vlanId,
      bridgeId,
    };
  });

  // Lowest Bridge ID wins Root Bridge election; tie-breaker is lowest MAC
  const sorted = [...computedSwitches].sort((a, b) => {
    if (a.bridgeId !== b.bridgeId) return a.bridgeId - b.bridgeId;
    return a.mac.localeCompare(b.mac);
  });

  const rootSwitch = sorted[0];

  const getCaption = (): string => {
    if (preset === 'default-mac') {
      return `Default Priority Tie (${32768 + vlanId} for VLAN ${vlanId}): All three switches share Bridge Priority ${32768 + vlanId} (32768 + ${vlanId}), so lowest MAC address breaks the tie — ${rootSwitch.id} (${rootSwitch.mac}) wins Root Bridge.`;
    }
    if (preset === 'sw2-root') {
      return `Explicit Priority Override: ${rootSwitch.id} has Bridge ID ${rootSwitch.bridgeId} (Priority ${rootSwitch.priority} + VLAN ${vlanId}), which is lower than SW1 (${32768 + vlanId}) and SW3 (${32768 + vlanId}) — ${rootSwitch.id} is elected Root Bridge.`;
    }
    return `Macro "root primary" Election: Configuring "spanning-tree vlan ${vlanId} root primary" sets ${rootSwitch.id} to Bridge ID ${rootSwitch.bridgeId} (24576 + ${vlanId}), making it the active Root Bridge for VLAN ${vlanId}.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · STP Root Election
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              STP Root Bridge Election: Bridge ID (Priority + Sys ID + MAC)
            </h3>
          </div>

          <span className="rounded-md bg-emerald-600 px-2.5 py-1 font-mono text-xs font-bold text-white">
            ROOT BRIDGE: {rootSwitch.id} (BID {rootSwitch.bridgeId}) ✓
          </span>
        </div>

        {/* Sub-Controls: Election Preset & VLAN ID Switcher */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Election Mode:</span>
            {(
              [
                { id: 'sw2-root', label: 'SW2 Priority 4096' },
                { id: 'sw3-primary', label: 'SW3 Root Primary' },
                { id: 'default-mac', label: 'Default (Lowest MAC)' },
              ] as { id: PriorityPreset; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPreset(opt.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                  preset === opt.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">VLAN ID:</span>
            {[10, 20, 100].map((vid) => (
              <button
                key={vid}
                type="button"
                onClick={() => setVlanId(vid)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                  vlanId === vid
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                V{vid}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-950 ring-1 ring-emerald-200 transition-colors duration-500">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: 3 Candidate Switches & Bridge ID Comparison */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 236" className="h-auto w-full select-none">
              {/* Inter-switch Topology Links */}
              <line x1="114" y1="126" x2="330" y2="66" stroke="#059669" strokeWidth="3.5" />
              <line x1="546" y1="126" x2="330" y2="66" stroke="#059669" strokeWidth="3.5" />
              <line x1="114" y1="126" x2="546" y2="126" stroke="#94a3b8" strokeWidth="2.6" strokeDasharray="5 4" />

              {computedSwitches.map((sw, idx) => {
                const isRoot = sw.id === rootSwitch.id;
                const pos =
                  idx === 0
                    ? { x: 230, y: 12 }
                    : idx === 1
                    ? { x: 18, y: 112 }
                    : { x: 442, y: 112 };

                return (
                  <g key={sw.id} transform={`translate(${pos.x}, ${pos.y})`}>
                    <rect
                      width="200"
                      height="82"
                      rx="11"
                      fill="#0f172a"
                      stroke={isRoot ? '#10b981' : '#475569'}
                      strokeWidth={isRoot ? '2.8' : '1.8'}
                    />
                    <text x="100" y="19" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                      {sw.name} {isRoot ? '★ ROOT' : ''}
                    </text>
                    <text
                      x="100"
                      y="35"
                      textAnchor="middle"
                      className={`font-mono text-[8.5px] font-bold ${
                        isRoot ? 'fill-emerald-300' : 'fill-amber-300'
                      }`}
                    >
                      Bridge ID: {sw.bridgeId} ({sw.priority} + V{vlanId})
                    </text>
                    <text x="100" y="51" textAnchor="middle" className="fill-sky-300 font-mono text-[8px]">
                      MAC: {sw.mac}
                    </text>
                    <text
                      x="100"
                      y="67"
                      textAnchor="middle"
                      className={`font-mono text-[8px] font-bold ${
                        isRoot ? 'fill-emerald-300' : 'fill-slate-200'
                      }`}
                    >
                      {isRoot ? 'Elected Root (All Ports DP)' : 'Non-Root Switch'}
                    </text>
                  </g>
                );
              })}

              {/* Bridge ID Formula Strip (Bottom) */}
              <g transform="translate(18, 202)">
                <rect width="624" height="28" rx="7" fill="#0f172a" />
                <text x="312" y="18.5" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  Bridge ID = Configured Priority (multiple of 4096) + Extended System ID (VLAN ID) + Base MAC Address · LOWEST WINS!
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced CLI & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS Root Election Configuration */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS Root Bridge Configuration</span>
            <span className="text-emerald-300">VLAN {vlanId}</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! Method 1: Set explicit priority (increments of 4096)</div>
            <div className="font-bold text-emerald-300">
              SW2(conf)# spanning-tree vlan {vlanId} priority 4096
            </div>

            <div className="pt-1 text-amber-300">! Method 2: IOS macro (sets 24576 or 4096 lower than lowest)</div>
            <div className="text-sky-300">
              SW3(conf)# spanning-tree vlan {vlanId} root primary
            </div>
            <div className="text-indigo-200">
              SW1(conf)# spanning-tree vlan {vlanId} root secondary
            </div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; BID Anatomy
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-spanning-tree', label: 'st root' },
                  { id: 'bid-anatomy', label: 'BID Fields' },
                  { id: 'election-cli', label: 'Macros' },
                  { id: 'tie-breaker', label: 'Tie-Breaker' },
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
            {verifyTab === 'sh-spanning-tree' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">SW1# show spanning-tree vlan {vlanId} root</div>
                <div className="text-emerald-300">
                  Root ID    Priority {rootSwitch.bridgeId} · Address {rootSwitch.mac}
                </div>
                <div className="text-sky-300">
                  Cost       {rootSwitch.id === 'SW1' ? '0 (This bridge is the root)' : '4 (Via Gi0/1)'}
                </div>
                <div className="text-amber-300">
                  Hello Time 2 sec  Max Age 20 sec  Forward Delay 15 sec
                </div>
              </div>
            )}

            {verifyTab === 'bid-anatomy' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • Priority (4 bits, step 4096): 0 to 61440 (default 32768).
                </div>
                <div className="text-sky-300">
                  • Extended System ID (12 bits): Carries the VLAN ID ({vlanId}) in PVST+/Rapid-PVST+.
                </div>
                <div className="text-amber-300">
                  • System ID / MAC (48 bits): Switch’s burned-in MAC address.
                </div>
              </div>
            )}

            {verifyTab === 'election-cli' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • &quot;root primary&quot; sets priority to 24576 (or 4096 below current root if needed).
                </div>
                <div className="text-sky-300">
                  • &quot;root secondary&quot; sets priority to 28672 so it takes over if Primary fails.
                </div>
              </div>
            )}

            {verifyTab === 'tie-breaker' && (
              <div className="space-y-1">
                <div className="text-amber-300">
                  • Lowest Bridge ID always wins Root Bridge election.
                </div>
                <div className="text-emerald-300">
                  • If two switches have the exact same Bridge ID, the switch with the lowest MAC address wins.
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
            Election Winner
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Lowest Bridge ID wins Root
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Priority Step
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            Multiples of 4096 (Default 32768)
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Extended System ID
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Embeds VLAN ID in Bridge ID
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Tie-Breaker
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Lowest MAC address wins tie
          </div>
        </div>
      </div>
    </div>
  );
}
