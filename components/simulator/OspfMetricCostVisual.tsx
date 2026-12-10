'use client';

import React, { useState } from 'react';

type RefBwId = 'default100' | 'g1000' | 'g10000';

interface RefBwPreset {
  id: RefBwId;
  label: string;
  refMbps: number;
  cliValue: number;
}

interface LinkItem {
  id: string;
  name: string;
  speedLabel: string;
  bwMbps: number;
}

const REF_BW_PRESETS: RefBwPreset[] = [
  { id: 'default100', label: 'Default (100 Mbps)', refMbps: 100, cliValue: 100 },
  { id: 'g1000', label: '1 Gbps (1000 Mbps)', refMbps: 1000, cliValue: 1000 },
  { id: 'g10000', label: '10 Gbps (10000 Mbps)', refMbps: 10000, cliValue: 10000 },
];

const LINKS: LinkItem[] = [
  { id: 'eth10', name: 'Ethernet', speedLabel: '10 Mbps', bwMbps: 10 },
  { id: 'fast100', name: 'FastEthernet', speedLabel: '100 Mbps', bwMbps: 100 },
  { id: 'gig1000', name: 'GigabitEthernet', speedLabel: '1,000 Mbps', bwMbps: 1000 },
  { id: 'ten10000', name: '10GigabitEthernet', speedLabel: '10,000 Mbps', bwMbps: 10000 },
];

export default function OspfMetricCostVisual() {
  const [refId, setRefId] = useState<RefBwId>('default100');
  const [selectedLinkId, setSelectedLinkId] = useState<string>('gig1000');

  const activeRef = REF_BW_PRESETS.find((r) => r.id === refId) ?? REF_BW_PRESETS[0];
  const activeLink = LINKS.find((l) => l.id === selectedLinkId) ?? LINKS[2];

  const calcCost = (bwMbps: number): number => {
    const raw = activeRef.refMbps / bwMbps;
    return raw < 1 ? 1 : Math.floor(raw);
  };

  const selectedCost = calcCost(activeLink.bwMbps);
  const isClampedToOne = activeRef.refMbps < activeLink.bwMbps;

  const getCaption = (): string => {
    if (isClampedToOne) {
      return `Cost Clamped to 1: with Reference BW ${activeRef.refMbps} Mbps, ${activeLink.name} (${activeLink.speedLabel}) computes ${activeRef.refMbps}/${activeLink.bwMbps} (< 1) and floors to minimum cost 1—hiding faster links!`;
    }
    return `Cost = ${activeRef.refMbps} Mbps / ${activeLink.bwMbps} Mbps = ${selectedCost}: higher link bandwidth produces a lower OSPF cost (lower cost wins).`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSPF · Cost Metric
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              OSPF Cost Calculation via Reference Bandwidth
            </h3>
          </div>

          <span className="rounded-md bg-emerald-100 px-2.5 py-1 font-mono text-xs font-bold text-emerald-800">
            Cost = Ref BW ({activeRef.refMbps}) ÷ Link BW ({activeLink.bwMbps}) = {selectedCost}
          </span>
        </div>

        {/* Reference Bandwidth Selector */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">
              Reference Bandwidth:
            </span>
            {REF_BW_PRESETS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRefId(r.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  refId === r.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-[11px] font-semibold text-slate-500">
            Min Cost = 1 · Lower Cost = Preferred
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isClampedToOne
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isClampedToOne ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Interface Costs Comparison Bar Chart */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[560px]">
            <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
              <text x="20" y="22" className="fill-slate-900 text-xs font-bold">
                Interface Cost Comparison (Click Any Row to Inspect)
              </text>
              <text x="640" y="22" textAnchor="end" className="fill-slate-500 font-mono text-[9.5px] font-semibold">
                Ref BW: {activeRef.refMbps} Mbps
              </text>

              {LINKS.map((lnk, idx) => {
                const cost = calcCost(lnk.bwMbps);
                const isSel = lnk.id === selectedLinkId;
                const y = 38 + idx * 44;
                const maxBar = 340;
                const barWidth = Math.max(24, Math.min(maxBar, (cost / 1000) * maxBar));

                return (
                  <g
                    key={lnk.id}
                    transform={`translate(20, ${y})`}
                    onClick={() => setSelectedLinkId(lnk.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      width="620"
                      height="36"
                      rx="8"
                      fill={isSel ? '#eef2ff' : '#f8fafc'}
                      stroke={isSel ? '#4f46e5' : '#e2e8f0'}
                      strokeWidth={isSel ? '2' : '1.2'}
                    />

                    {/* Interface Name & Speed */}
                    <text x="12" y="16" className="fill-slate-900 font-mono text-[10px] font-bold">
                      {lnk.name}
                    </text>
                    <text x="12" y="29" className="fill-slate-500 font-mono text-[8.5px]">
                      {lnk.speedLabel}
                    </text>

                    {/* Cost Bar */}
                    <rect
                      x="170"
                      y="10"
                      width={barWidth}
                      height="16"
                      rx="4"
                      fill={cost === 1 ? '#10b981' : isSel ? '#4f46e5' : '#94a3b8'}
                      className="transition-all duration-500"
                    />

                    {/* Cost Readout */}
                    <text
                      x={178 + barWidth}
                      y="22"
                      className="fill-slate-900 font-mono text-[10px] font-bold"
                    >
                      Cost: {cost}
                    </text>

                    {/* Formula Hint on Right */}
                    <text
                      x="608"
                      y="22"
                      textAnchor="end"
                      className="fill-slate-500 font-mono text-[8.5px]"
                    >
                      {activeRef.refMbps}/{lnk.bwMbps}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI Block */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
          <span>Cisco IOS OSPF Reference Bandwidth CLI</span>
          <span>Apply consistently across all OSPF routers</span>
        </div>
        <div className="space-y-1 text-[11px]">
          <div>(conf)# <span className="font-bold text-indigo-300">router ospf 1</span></div>
          <div>
            (conf-router)#{' '}
            <span className="font-bold text-emerald-400">
              auto-cost reference-bandwidth {activeRef.cliValue}
            </span>{' '}
            <span className="text-slate-400">! Configured in Mbps</span>
          </div>
          <div className="text-slate-400">
            ! Selected {activeLink.name} ({activeLink.speedLabel}) → Cost = {selectedCost}
          </div>
        </div>
      </div>
    </div>
  );
}
