'use client';

import React, { useState } from 'react';

type CostStandard = 'ieee-802-1t' | 'legacy-802-1d';
type LinkSpeed = '1g' | '100m' | '10g';
type VerifyTab = 'sh-spanning-tree' | 'cost-table' | 'port-roles' | 'tie-breakers';

export default function StpPortRolesAndPathCostVisual() {
  const [costStd, setCostStd] = useState<CostStandard>('ieee-802-1t');
  const [uplinkSpeed, setUplinkSpeed] = useState<LinkSpeed>('1g');
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-spanning-tree');

  const getCost = (spd: LinkSpeed): number => {
    if (costStd === 'ieee-802-1t') {
      if (spd === '10g') return 2;
      if (spd === '1g') return 4;
      return 19; // 100 Mbps
    }
    // Legacy 802.1d
    if (spd === '10g') return 1;
    if (spd === '1g') return 4;
    return 19; // 100 Mbps
  };

  // SW1 is Root Bridge. SW2 has two paths to Root:
  // Direct link Gi0/1 (configured speed) vs. Via SW3 (100M cost 19 + Gi0/2 cost 4)
  const directCost = getCost(uplinkSpeed);
  const sw3ToRootCost = getCost('1g');
  const sw2ToSw3Cost = getCost('100m');
  const indirectCost = sw2ToSw3Cost + sw3ToRootCost;

  const directWinsRootPort = directCost <= indirectCost;

  const getCaption = (): string => {
    return `Path Cost Calculation (${costStd === 'ieee-802-1t' ? 'IEEE 802.1t / RSTP' : 'Legacy 802.1d'}): SW2’s direct ${uplinkSpeed.toUpperCase()} path to Root SW1 has cost ${directCost}, while the path via SW3 has cumulative cost ${indirectCost} (${sw2ToSw3Cost} + ${sw3ToRootCost}) — ${
      directWinsRootPort ? 'Gi0/1 becomes SW2’s Root Port (RP)' : 'Gi0/2 becomes SW2’s Root Port (RP)'
    }.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · STP Port Roles &amp; Cost
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              STP Port Roles (RP, DP, BLK) &amp; Root Path Cost
            </h3>
          </div>

          <span className="rounded-md bg-emerald-600 px-2.5 py-1 font-mono text-xs font-bold text-white">
            SW2 RP: {directWinsRootPort ? `Gi0/1 (Cost ${directCost})` : `Gi0/2 (Cost ${indirectCost})`} ✓
          </span>
        </div>

        {/* Sub-Controls: Path Cost Standard & SW1-SW2 Link Speed */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Cost Standard:</span>
            <button
              type="button"
              onClick={() => setCostStd('ieee-802-1t')}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                costStd === 'ieee-802-1t'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              IEEE 802.1t (Modern)
            </button>
            <button
              type="button"
              onClick={() => setCostStd('legacy-802-1d')}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                costStd === 'legacy-802-1d'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Legacy 802.1d
            </button>
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">SW1–SW2 Link:</span>
            {(
              [
                { id: '10g', label: '10 Gbps' },
                { id: '1g', label: '1 Gbps' },
                { id: '100m', label: '100 Mbps' },
              ] as { id: LinkSpeed; label: string }[]
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setUplinkSpeed(s.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                  uplinkSpeed === s.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {s.label}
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

      {/* Main Visual Stage: Root SW1 <-> SW2 & SW3 with Port Roles & Costs */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 256" className="h-auto w-full select-none">
              {/* Leg 1: SW1 (330, 52) <-> SW2 (156, 176) */}
              <line
                x1="330"
                y1="52"
                x2="156"
                y2="176"
                stroke={directWinsRootPort ? '#059669' : '#e11d48'}
                strokeWidth={directWinsRootPort ? '4.5' : '3.2'}
                strokeDasharray={directWinsRootPort ? undefined : '5 4'}
              />
              <text x="196" y="102" className="fill-slate-900 font-mono text-[8.5px] font-bold">
                {uplinkSpeed.toUpperCase()} · Cost {directCost}
              </text>
              <text
                x="196"
                y="116"
                className={`font-mono text-[8px] font-bold ${
                  directWinsRootPort ? 'fill-emerald-900' : 'fill-rose-800'
                }`}
              >
                {directWinsRootPort ? 'SW2: RP (FWD) ✓' : 'SW2: Alt (BLK) ✕'}
              </text>

              {/* Leg 2: SW1 (330, 52) <-> SW3 (504, 176) */}
              <line x1="330" y1="52" x2="504" y2="176" stroke="#059669" strokeWidth="4.2" />
              <text x="434" y="102" className="fill-slate-900 font-mono text-[8.5px] font-bold">
                1G · Cost {sw3ToRootCost}
              </text>
              <text x="434" y="116" className="fill-emerald-900 font-mono text-[8px] font-bold">
                SW3: RP (FWD) ✓
              </text>

              {/* Leg 3: SW2 (156, 176) <-> SW3 (504, 176) */}
              <line
                x1="156"
                y1="176"
                x2="504"
                y2="176"
                stroke={directWinsRootPort ? '#e11d48' : '#059669'}
                strokeWidth="3.8"
                strokeDasharray={directWinsRootPort ? '6 4' : undefined}
              />
              <g transform="translate(242, 160)">
                <rect
                  width="176"
                  height="32"
                  rx="7"
                  fill={directWinsRootPort ? '#9f1239' : '#065f46'}
                />
                <text x="88" y="14" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  100M Link (Cost {sw2ToSw3Cost}) · Cum: {indirectCost}
                </text>
                <text x="88" y="25.5" textAnchor="middle" className="fill-amber-200 font-mono text-[7.5px]">
                  {directWinsRootPort ? 'SW3 Port: BLK (Loop Cut) ✕' : 'SW2 Uses Via SW3 (RP) ✓'}
                </text>
              </g>

              {/* SW1 Root Bridge Card (Top) */}
              <g transform="translate(235, 10)">
                <rect width="190" height="48" rx="10" fill="#0f172a" stroke="#10b981" strokeWidth="2.4" />
                <text x="95" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW1 · ROOT BRIDGE
                </text>
                <text x="95" y="37" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  Root Cost = 0 · Designated Ports (DP)
                </text>
              </g>

              {/* SW2 Card (Bottom Left) */}
              <g transform="translate(24, 150)">
                <rect width="168" height="52" rx="10" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.2" />
                <text x="84" y="20" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW2 (Non-Root)
                </text>
                <text x="84" y="37" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  Best Path Cost: {directWinsRootPort ? directCost : indirectCost}
                </text>
              </g>

              {/* SW3 Card (Bottom Right) */}
              <g transform="translate(468, 150)">
                <rect width="168" height="52" rx="10" fill="#0f172a" stroke="#059669" strokeWidth="2.2" />
                <text x="84" y="20" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW3 (Non-Root)
                </text>
                <text x="84" y="37" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  Root Path Cost: {sw3ToRootCost}
                </text>
              </g>

              {/* Bottom Port Role Legend Strip */}
              <g transform="translate(24, 216)">
                <rect width="612" height="30" rx="8" fill="#0f172a" />
                <text x="306" y="19.5" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  RP = Root Port (best path to Root on non-root SW) · DP = Designated Port (best path per segment) · BLK = Blocking/Alternate
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Path Cost Reference Table + Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Speed vs Path Cost Table */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Link Speed vs. STP Path Cost
            </span>
            <span className="font-mono text-[10px] font-semibold text-indigo-900">
              Lower Cost = Faster Link
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-[11px]">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-800">
                  <th className="py-1.5 pr-2 font-bold">Link Speed</th>
                  <th className="py-1.5 px-2 font-bold">IEEE 802.1t (RSTP)</th>
                  <th className="py-1.5 pl-2 font-bold">Legacy 802.1d</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-900">
                <tr>
                  <td className="py-1.5 pr-2 font-bold">10 Mbps</td>
                  <td className="py-1.5 px-2">2,000,000</td>
                  <td className="py-1.5 pl-2">100</td>
                </tr>
                <tr>
                  <td className="py-1.5 pr-2 font-bold">100 Mbps</td>
                  <td className="py-1.5 px-2">200,000 (19 in IOS)</td>
                  <td className="py-1.5 pl-2">19</td>
                </tr>
                <tr className="bg-emerald-50/70 font-bold text-emerald-950">
                  <td className="py-1.5 pr-2">1 Gbps</td>
                  <td className="py-1.5 px-2">20,000 (4 in IOS)</td>
                  <td className="py-1.5 pl-2">4</td>
                </tr>
                <tr>
                  <td className="py-1.5 pr-2 font-bold">10 Gbps</td>
                  <td className="py-1.5 px-2">2,000 (2 in IOS)</td>
                  <td className="py-1.5 pl-2">2</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Port Role Rules
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-spanning-tree', label: 'spanning-tree' },
                  { id: 'cost-table', label: 'Cost Override' },
                  { id: 'port-roles', label: '3 Port Roles' },
                  { id: 'tie-breakers', label: 'RP Ties' },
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
                <div className="text-slate-100">SW2# show spanning-tree vlan 10</div>
                <div className="text-slate-200">
                  Interface        Role        Sts       Cost      Prio.Nbr
                </div>
                <div className={directWinsRootPort ? 'font-bold text-emerald-300' : 'text-rose-300'}>
                  Gi0/1            {directWinsRootPort ? 'Root        FWD' : 'Altn        BLK'}       {directCost}         128.1
                </div>
                <div className={!directWinsRootPort ? 'font-bold text-emerald-300' : 'text-sky-300'}>
                  Gi0/2            {!directWinsRootPort ? 'Root        FWD' : 'Desg        FWD'}       {sw2ToSw3Cost}        128.2
                </div>
              </div>
            )}

            {verifyTab === 'cost-table' && (
              <div className="space-y-1">
                <div className="text-amber-300">! Manually influence path selection on an interface:</div>
                <div className="text-emerald-300">SW2(conf-if)# spanning-tree cost 50</div>
                <div className="text-slate-200">
                  ! Raising the cost on a port makes STP prefer an alternate lower-cost path.
                </div>
              </div>
            )}

            {verifyTab === 'port-roles' && (
              <div className="space-y-1">
                <div className="text-emerald-300">• Root Port (RP): Best path toward Root Bridge (1 per non-root switch).</div>
                <div className="text-sky-300">• Designated Port (DP): Best path away from Root on each LAN segment.</div>
                <div className="text-rose-300">• Alternate / Blocking (BLK): Backup port placed in blocking to prevent loops.</div>
              </div>
            )}

            {verifyTab === 'tie-breakers' && (
              <div className="space-y-1">
                <div className="text-amber-300">! If two ports on a switch have equal Root Path Cost, STP checks:</div>
                <div className="text-emerald-300">1. Lowest Sender Bridge ID → 2. Lowest Sender Port ID → 3. Lowest Local Port ID.</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Root Port (RP)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Lowest cumulative cost to Root
          </div>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-sky-900">
            Designated Port (DP)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Lowest cost to Root per segment
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Blocking Port (BLK)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Drops data frames · Cuts loop
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Cost Tuning CLI
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            spanning-tree cost &lt;value&gt;
          </div>
        </div>
      </div>
    </div>
  );
}
