'use client';

import React, { useState } from 'react';

type RootScenario = 'sw1-default' | 'sw2-priority' | 'sw3-mac-tie';
type LinkSpeed = '100m' | '1g';
type VerifyTab = 'sh-stp' | 'costs-timers' | 'states-flow' | 'config-cli';

interface SwitchElectionSpec {
  id: 'SW1' | 'SW2' | 'SW3';
  priority: number;
  sysIdExt: number;
  mac: string;
  bridgeIdDisplay: string;
}

export default function SpanningTreeFundamentalsVisual() {
  const [scenario, setScenario] = useState<RootScenario>('sw1-default');
  const [linkSpeed, setLinkSpeed] = useState<LinkSpeed>('100m');
  const [stpOffLoop, setStpOffLoop] = useState<boolean>(false);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-stp');

  const pathCost = linkSpeed === '100m' ? 19 : 4;
  const speedLabel = linkSpeed === '100m' ? '100 Mbps (Fa)' : '1 Gbps (Gi)';

  // Build switch Bridge IDs (Priority + System ID Ext 10 = 32778 by default)
  const switches: Record<'SW1' | 'SW2' | 'SW3', SwitchElectionSpec> = {
    SW1: {
      id: 'SW1',
      priority: 32768,
      sysIdExt: 10,
      mac: '0050.5600.0001',
      bridgeIdDisplay: '32778.0050.5600.0001',
    },
    SW2: {
      id: 'SW2',
      priority: scenario === 'sw2-priority' ? 24576 : 32768,
      sysIdExt: 10,
      mac: '0050.5600.0002',
      bridgeIdDisplay:
        scenario === 'sw2-priority'
          ? '24586.0050.5600.0002'
          : '32778.0050.5600.0002',
    },
    SW3: {
      id: 'SW3',
      priority: 32768,
      sysIdExt: 10,
      mac: scenario === 'sw3-mac-tie' ? '0050.5600.0000' : '0050.5600.0003',
      bridgeIdDisplay:
        scenario === 'sw3-mac-tie'
          ? '32778.0050.5600.0000'
          : '32778.0050.5600.0003',
    },
  };

  const rootId: 'SW1' | 'SW2' | 'SW3' =
    scenario === 'sw1-default'
      ? 'SW1'
      : scenario === 'sw2-priority'
      ? 'SW2'
      : 'SW3';

  // Determine port roles on the 3 triangle links (SW1-SW2, SW1-SW3, SW2-SW3)
  // Rule: Root Bridge has all Designated Ports (DP).
  // Non-root switches pick lowest Root Path Cost -> Root Port (RP).
  // On the link between the two non-root switches, the switch with lower BID wins DP; the higher BID blocks (BLK).
  const getRoles = () => {
    if (rootId === 'SW1') {
      // SW1 is Root (all DP). SW2 & SW3 tie on cost (pathCost) to SW1; SW2 has lower BID than SW3 -> SW2 wins DP on SW2-SW3, SW3 blocks.
      return {
        sw1Left: 'DP', // to SW2
        sw1Right: 'DP', // to SW3
        sw2Top: 'RP', // to SW1
        sw2Bottom: 'DP', // to SW3 (SW2 BID < SW3 BID)
        sw3Top: 'RP', // to SW1
        sw3Bottom: 'BLK', // to SW2 (Blocked!)
        blockedLink: 'SW2-SW3' as const,
        blockedPortLabel: 'SW3 Fa0/2 (BLK)',
      };
    }
    if (rootId === 'SW2') {
      // SW2 is Root (all DP). SW1 & SW3 tie on cost to SW2; SW1 BID (32778.0001) < SW3 BID (32778.0003) -> SW1 wins DP on SW1-SW3, SW3 blocks.
      return {
        sw1Left: 'RP', // to SW2
        sw1Right: 'DP', // to SW3 (SW1 BID < SW3 BID)
        sw2Top: 'DP', // to SW1
        sw2Bottom: 'DP', // to SW3
        sw3Top: 'BLK', // to SW1 (Blocked!)
        sw3Bottom: 'RP', // to SW2
        blockedLink: 'SW1-SW3' as const,
        blockedPortLabel: 'SW3 Fa0/1 (BLK)',
      };
    }
    // SW3 is Root (all DP). SW1 & SW2 tie on cost to SW3; SW1 BID (32778.0001) < SW2 BID (32778.0002) -> SW1 wins DP on SW1-SW2, SW2 blocks.
    return {
      sw1Left: 'DP', // to SW2 (SW1 BID < SW2 BID)
      sw1Right: 'RP', // to SW3
      sw2Top: 'BLK', // to SW1 (Blocked!)
      sw2Bottom: 'RP', // to SW3
      sw3Top: 'DP', // to SW1
      sw3Bottom: 'DP', // to SW2
      blockedLink: 'SW1-SW2' as const,
      blockedPortLabel: 'SW2 Fa0/1 (BLK)',
    };
  };

  const roles = getRoles();

  const roleBadgeColor = (role: string) => {
    if (stpOffLoop) return '#e11d48';
    if (role === 'DP') return '#059669';
    if (role === 'RP') return '#4f46e5';
    return '#d97706';
  };

  const getCaption = (): string => {
    if (stpOffLoop) {
      return 'STP Disabled (Layer 2 Loop!): Broadcast frames circle endlessly across SW1–SW2–SW3, causing a broadcast storm, MAC table instability, and duplicate frames.';
    }
    if (scenario === 'sw1-default') {
      return `Default Priority Tie-Break (Root = SW1): All three switches share Priority 32768 (+ VLAN 10 = 32778), so SW1 wins via lowest MAC (0001); SW3 Fa0/2 transitions to Blocking (BLK) to break the loop.`;
    }
    if (scenario === 'sw2-priority') {
      return `Lower Priority Wins (Root = SW2): Setting SW2 priority to 24576 (BID 24586) beats default 32778—SW2 becomes Root Bridge with all Designated Ports, and SW3 Fa0/1 blocks.`;
    }
    return `Lowest MAC Tie-Break (Root = SW3): SW3’s MAC (0050.5600.0000) beats SW1 and SW2 at equal priority 32778—SW3 becomes Root Bridge and SW2 Fa0/1 blocks to keep the topology loop-free.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Spanning Tree · IEEE 802.1D
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              STP Fundamentals: Root Bridge Election, Port Roles (RP/DP/BLK) &amp; States
            </h3>
          </div>

          {/* Root Bridge Election Scenario Switcher */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'sw1-default', label: 'Default Tie → SW1 Root' },
                { id: 'sw2-priority', label: 'SW2 Priority 24576 → SW2' },
                { id: 'sw3-mac-tie', label: 'SW3 Lowest MAC → SW3' },
              ] as { id: RootScenario; label: string }[]
            ).map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setStpOffLoop(false);
                  setScenario(sc.id);
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  !stpOffLoop && scenario === sc.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Controls: Link Speed (Path Cost) & Loop Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-slate-800">Link Bandwidth (Cost):</span>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setLinkSpeed('100m')}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  linkSpeed === '100m'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                100 Mbps (Cost 19)
              </button>
              <button
                type="button"
                onClick={() => setLinkSpeed('1g')}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  linkSpeed === '1g'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                1 Gbps (Cost 4)
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStpOffLoop((v) => !v)}
            className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors ${
              stpOffLoop
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {stpOffLoop ? 'Re-Enable STP (Break Loop)' : '⚡ Simulate STP Off (L2 Loop)'}
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            stpOffLoop
              ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              stpOffLoop ? 'animate-pulse bg-rose-600' : 'bg-emerald-600'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: 3-Switch Redundant Triangle Topology */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 288" className="h-auto w-full select-none">
              {/* LINK 1: SW1 (Top) <-> SW2 (Bottom Left) */}
              <line
                x1="256"
                y1="78"
                x2="152"
                y2="178"
                stroke={
                  stpOffLoop
                    ? '#e11d48'
                    : roles.blockedLink === 'SW1-SW2'
                    ? '#d97706'
                    : '#059669'
                }
                strokeWidth="4.2"
                strokeDasharray={!stpOffLoop && roles.blockedLink === 'SW1-SW2' ? '6 5' : undefined}
              />
              {/* Port Role Pills on SW1-SW2 Link */}
              <g transform="translate(204, 88)">
                <rect width="34" height="18" rx="5" fill={roleBadgeColor(roles.sw1Left)} />
                <text x="17" y="12.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {stpOffLoop ? 'FWD' : roles.sw1Left}
                </text>
              </g>
              <g transform="translate(142, 148)">
                <rect width="34" height="18" rx="5" fill={roleBadgeColor(roles.sw2Top)} />
                <text x="17" y="12.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {stpOffLoop ? 'FWD' : roles.sw2Top}
                </text>
              </g>
              <text x="158" y="122" textAnchor="end" className="fill-slate-800 font-mono text-[8px] font-bold">
                Cost {pathCost}
              </text>

              {/* LINK 2: SW1 (Top) <-> SW3 (Bottom Right) */}
              <line
                x1="404"
                y1="78"
                x2="508"
                y2="178"
                stroke={
                  stpOffLoop
                    ? '#e11d48'
                    : roles.blockedLink === 'SW1-SW3'
                    ? '#d97706'
                    : '#059669'
                }
                strokeWidth="4.2"
                strokeDasharray={!stpOffLoop && roles.blockedLink === 'SW1-SW3' ? '6 5' : undefined}
              />
              {/* Port Role Pills on SW1-SW3 Link */}
              <g transform="translate(422, 88)">
                <rect width="34" height="18" rx="5" fill={roleBadgeColor(roles.sw1Right)} />
                <text x="17" y="12.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {stpOffLoop ? 'FWD' : roles.sw1Right}
                </text>
              </g>
              <g transform="translate(484, 148)">
                <rect width="34" height="18" rx="5" fill={roleBadgeColor(roles.sw3Top)} />
                <text x="17" y="12.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {stpOffLoop ? 'FWD' : roles.sw3Top}
                </text>
              </g>
              <text x="502" y="122" className="fill-slate-800 font-mono text-[8px] font-bold">
                Cost {pathCost}
              </text>

              {/* LINK 3: SW2 (Bottom Left) <-> SW3 (Bottom Right) */}
              <line
                x1="236"
                y1="210"
                x2="424"
                y2="210"
                stroke={
                  stpOffLoop
                    ? '#e11d48'
                    : roles.blockedLink === 'SW2-SW3'
                    ? '#d97706'
                    : '#059669'
                }
                strokeWidth="4.2"
                strokeDasharray={!stpOffLoop && roles.blockedLink === 'SW2-SW3' ? '6 5' : undefined}
              />
              {/* Port Role Pills on SW2-SW3 Link */}
              <g transform="translate(244, 186)">
                <rect width="34" height="18" rx="5" fill={roleBadgeColor(roles.sw2Bottom)} />
                <text x="17" y="12.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {stpOffLoop ? 'FWD' : roles.sw2Bottom}
                </text>
              </g>
              <g transform="translate(382, 186)">
                <rect width="34" height="18" rx="5" fill={roleBadgeColor(roles.sw3Bottom)} />
                <text x="17" y="12.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {stpOffLoop ? 'FWD' : roles.sw3Bottom}
                </text>
              </g>
              <text x="330" y="227" textAnchor="middle" className="fill-slate-800 font-mono text-[8px] font-bold">
                {speedLabel} · Cost {pathCost}
              </text>

              {/* Center Triangle Status Badge */}
              <g transform="translate(248, 118)">
                <rect
                  width="164"
                  height="48"
                  rx="10"
                  fill={stpOffLoop ? '#9f1239' : '#0f172a'}
                  stroke={stpOffLoop ? '#fb7185' : '#34d399'}
                  strokeWidth="1.8"
                />
                <text x="82" y="19" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  {stpOffLoop ? 'BROADCAST STORM !' : `ROOT BRIDGE: ${rootId} ✓`}
                </text>
                <text
                  x="82"
                  y="36"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    stpOffLoop ? 'fill-rose-200' : 'fill-amber-300'
                  }`}
                >
                  {stpOffLoop ? 'Infinite L2 Frame Loop' : `Blocked: ${roles.blockedPortLabel}`}
                </text>
              </g>

              {/* SWITCH 1 CARD (Top Center) */}
              <g transform="translate(230, 12)">
                <rect
                  width="200"
                  height="68"
                  rx="11"
                  fill="#0f172a"
                  stroke={rootId === 'SW1' && !stpOffLoop ? '#10b981' : '#475569'}
                  strokeWidth={rootId === 'SW1' && !stpOffLoop ? '2.8' : '1.8'}
                />
                <text x="100" y="20" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW1 {rootId === 'SW1' && !stpOffLoop ? '★ ROOT BRIDGE' : '(Non-Root)'}
                </text>
                <text x="100" y="36" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-bold">
                  BID: {switches.SW1.bridgeIdDisplay}
                </text>
                <text
                  x="100"
                  y="53"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    rootId === 'SW1' && !stpOffLoop ? 'fill-emerald-300' : 'fill-sky-300'
                  }`}
                >
                  {rootId === 'SW1' && !stpOffLoop
                    ? 'Root Cost: 0 · All Ports DP'
                    : `Root Path Cost: ${pathCost}`}
                </text>
              </g>

              {/* SWITCH 2 CARD (Bottom Left) */}
              <g transform="translate(36, 176)">
                <rect
                  width="200"
                  height="68"
                  rx="11"
                  fill="#0f172a"
                  stroke={rootId === 'SW2' && !stpOffLoop ? '#10b981' : '#475569'}
                  strokeWidth={rootId === 'SW2' && !stpOffLoop ? '2.8' : '1.8'}
                />
                <text x="100" y="20" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW2 {rootId === 'SW2' && !stpOffLoop ? '★ ROOT BRIDGE' : '(Non-Root)'}
                </text>
                <text x="100" y="36" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-bold">
                  BID: {switches.SW2.bridgeIdDisplay}
                </text>
                <text
                  x="100"
                  y="53"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    rootId === 'SW2' && !stpOffLoop ? 'fill-emerald-300' : 'fill-sky-300'
                  }`}
                >
                  {rootId === 'SW2' && !stpOffLoop
                    ? 'Root Cost: 0 · All Ports DP'
                    : `Root Path Cost: ${pathCost}`}
                </text>
              </g>

              {/* SWITCH 3 CARD (Bottom Right) */}
              <g transform="translate(424, 176)">
                <rect
                  width="200"
                  height="68"
                  rx="11"
                  fill="#0f172a"
                  stroke={rootId === 'SW3' && !stpOffLoop ? '#10b981' : '#475569'}
                  strokeWidth={rootId === 'SW3' && !stpOffLoop ? '2.8' : '1.8'}
                />
                <text x="100" y="20" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW3 {rootId === 'SW3' && !stpOffLoop ? '★ ROOT BRIDGE' : '(Non-Root)'}
                </text>
                <text x="100" y="36" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-bold">
                  BID: {switches.SW3.bridgeIdDisplay}
                </text>
                <text
                  x="100"
                  y="53"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    rootId === 'SW3' && !stpOffLoop ? 'fill-emerald-300' : 'fill-sky-300'
                  }`}
                >
                  {rootId === 'SW3' && !stpOffLoop
                    ? 'Root Cost: 0 · All Ports DP'
                    : `Root Path Cost: ${pathCost}`}
                </text>
              </g>

              {/* Bottom Port Roles Legend */}
              <g transform="translate(36, 254)">
                <rect width="588" height="26" rx="7" fill="#0f172a" />
                <text x="294" y="16.5" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  Port Roles:  RP = Root Port (Best path to Root)  ·  DP = Designated Port (1 per segment)  ·  BLK = Blocking (Stops L2 loop)
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Interactive Reference & Verification Console */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900">
            STP Reference, Timers, States &amp; IOS Commands
          </span>
          <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'sh-stp', label: 'show spanning-tree' },
                { id: 'states-flow', label: '5 STP Port States' },
                { id: 'costs-timers', label: 'Path Costs & Timers' },
                { id: 'config-cli', label: 'Root Election CLI' },
              ] as { id: VerifyTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setVerifyTab(t.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-[10.5px] font-semibold transition-all ${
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

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-[11px] text-slate-100">
          {verifyTab === 'sh-stp' && (
            <div className="space-y-1">
              <div className="text-slate-200">{rootId}# show spanning-tree vlan 10</div>
              <div className="font-bold text-emerald-300">
                Root ID    Priority    {switches[rootId].priority + 10} (32768 + sys-id-ext 10)
              </div>
              <div className="text-emerald-300">
                {'           '}Address     {switches[rootId].mac}
              </div>
              <div className="text-amber-300">
                {'           '}This bridge is the root  ·  Hello Time 2 sec  Max Age 20 sec  Forward Delay 15 sec
              </div>
              <div className="pt-1 text-slate-300">
                Interface        Role Sts Cost      Prio.Nbr Type
              </div>
              <div className="text-sky-300">
                Fa0/1            Desg FWD {String(pathCost).padEnd(9, ' ')} 128.1    P2p
              </div>
              <div className="text-sky-300">
                Fa0/2            Desg FWD {String(pathCost).padEnd(9, ' ')} 128.2    P2p
              </div>
            </div>
          )}

          {verifyTab === 'states-flow' && (
            <div className="space-y-1">
              <div className="text-amber-300">
                ! Classic 802.1D Port States (30–50s convergence from Blocking → Forwarding):
              </div>
              <div className="text-rose-300">
                1. Blocking (20s Max Age)  → Listens to BPDUs only; drops user data &amp; does NOT learn MACs.
              </div>
              <div className="text-amber-200">
                2. Listening (15s Fwd Dly) → Sends/receives BPDUs to elect Root/RP/DP; no MAC learning yet.
              </div>
              <div className="text-sky-300">
                3. Learning (15s Fwd Dly)  → Populates MAC address table; still drops user data frames.
              </div>
              <div className="font-bold text-emerald-300">
                4. Forwarding              → Normal operation: forwards user traffic &amp; learns MACs.
              </div>
              <div className="text-slate-300">
                5. Disabled                → Administratively shut down (&quot;shutdown&quot;).
              </div>
            </div>
          )}

          {verifyTab === 'costs-timers' && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="space-y-1">
                <div className="text-emerald-300 font-bold">IEEE 802.1D Path Costs:</div>
                <div>• 10 Mbps (Ethernet)     → Cost 100</div>
                <div>• 100 Mbps (FastEth)     → Cost 19</div>
                <div>• 1 Gbps (GigabitEth)    → Cost 4</div>
                <div>• 10 Gbps (TenGigEth)    → Cost 2</div>
              </div>
              <div className="space-y-1">
                <div className="text-amber-300 font-bold">Default STP BPDU Timers:</div>
                <div>• Hello Timer            → 2 seconds</div>
                <div>• Forward Delay          → 15 seconds (x2 = 30s)</div>
                <div>• Max Age Timer          → 20 seconds</div>
                <div>• BPDU Multicast MAC     → 0180.C200.0000</div>
              </div>
            </div>
          )}

          {verifyTab === 'config-cli' && (
            <div className="space-y-1">
              <div className="text-amber-300">
                ! Bridge ID = Priority (multiples of 4096, default 32768) + VLAN ID + Base MAC
              </div>
              <div className="text-emerald-300">
                SW2(conf)# spanning-tree vlan 10 priority 24576
              </div>
              <div className="text-sky-300">
                ! Or auto-calculate primary / secondary Root Bridge:
              </div>
              <div className="text-indigo-200">
                SW2(conf)# spanning-tree vlan 10 root primary
              </div>
              <div className="text-slate-200">
                SW1(conf)# spanning-tree vlan 10 root secondary
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Bridge ID (BID)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Priority (32768) + VLAN + MAC
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Root Election
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Lowest BID wins · All ports DP
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Classic Timers
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            Hello 2s · Fwd 15s · MaxAge 20s
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            IEEE Path Costs
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            100M=19 · 1G=4 · 10G=2
          </div>
        </div>
      </div>
    </div>
  );
}
