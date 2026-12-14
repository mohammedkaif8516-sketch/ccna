'use client';

import React, { useState } from 'react';

type ViewTab = 'segmentation' | 'ranges';
type NetworkMode = 'flat' | 'vlan';
type TrafficType = 'broadcast' | 'inter-vlan';
type RangeMode = 'normal' | 'extended';

interface VlanPlanItem {
  id: number;
  name: string;
  subnet: string;
  purpose: string;
  tone: 'emerald' | 'indigo' | 'sky' | 'amber' | 'violet' | 'rose' | 'slate';
}

const VLAN_PLAN: VlanPlanItem[] = [
  { id: 10, name: 'HR', subnet: '192.168.10.0/24', purpose: 'Human Resources department', tone: 'emerald' },
  { id: 20, name: 'IT', subnet: '192.168.20.0/24', purpose: 'IT operations & support', tone: 'indigo' },
  { id: 30, name: 'Mgmt', subnet: '192.168.30.0/24', purpose: 'Device management plane', tone: 'sky' },
  { id: 40, name: 'R&D', subnet: '192.168.40.0/24', purpose: 'Research & development', tone: 'amber' },
  { id: 50, name: 'Sales', subnet: '192.168.50.0/24', purpose: 'Sales & customer teams', tone: 'violet' },
  { id: 60, name: 'CCTV', subnet: '192.168.60.0/24', purpose: 'Security cameras isolated', tone: 'rose' },
  { id: 999, name: 'Unused', subnet: 'No IP / Parked', purpose: 'Best practice: park unused ports here', tone: 'slate' },
];

export default function VlanConceptsRangesAdvantagesVisual() {
  const [tab, setTab] = useState<ViewTab>('segmentation');
  const [networkMode, setNetworkMode] = useState<NetworkMode>('vlan');
  const [trafficType, setTrafficType] = useState<TrafficType>('broadcast');
  const [l3Enabled, setL3Enabled] = useState<boolean>(false);
  const [rangeMode, setRangeMode] = useState<RangeMode>('extended');
  const [selectedVlan, setSelectedVlan] = useState<number>(10);

  const isFlat = networkMode === 'flat';
  const isBroadcast = trafficType === 'broadcast';

  // Derived traffic flow indicators for SVG
  const hitsPc2 = isFlat || (!isBroadcast && l3Enabled);
  const hitsPc3 = isBroadcast;
  const hitsUnused = isFlat && isBroadcast;
  const crossesTrunk = isBroadcast;
  const usesL3 = !isFlat && !isBroadcast && l3Enabled;
  const blockedAtL2 = !isFlat && !isBroadcast && !l3Enabled;

  const getCaption = (): string => {
    if (tab === 'ranges') {
      if (rangeMode === 'normal') {
        return 'Old (Normal) VLAN Range (1–1005): VLAN 1 is the default broadcast domain and cannot be deleted.';
      }
      return 'New (Extended) VLAN Range (1–4094): expands logical segmentation while keeping VLAN 1 as the non-deletable default VLAN.';
    }

    if (isFlat) {
      return isBroadcast
        ? 'Default VLAN 1 (Flat Network): every switchport shares one broadcast domain—a broadcast from PC1 floods all ports on SW1 and SW2.'
        : 'Default VLAN 1 (Flat Network): PC1 and PC2 sit in the same VLAN 1 broadcast domain, so L2 switching forwards directly between them.';
    }

    if (isBroadcast) {
      return 'VLAN Broadcast Containment: PC1’s broadcast stays strictly inside VLAN 10 (reaching PC3 across SW2), sparing VLAN 20 (IT) and VLAN 999 (Unused).';
    }

    if (l3Enabled) {
      return 'Inter-VLAN Routing (L3 ON): VLAN 10 and VLAN 20 are separate networks—traffic routes through the Layer 3 device (where ACLs can filter it).';
    }

    return 'Inter-VLAN Blocked (L2 Only): VLAN 10 (192.168.10.0/24) cannot reach VLAN 20 (192.168.20.0/24) without a Layer 3 device.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Switching · VLANs
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VLAN Concepts, Ranges &amp; Advantages
            </h3>
          </div>

          {/* Primary Tab Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('segmentation')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'segmentation'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Broadcast &amp; Isolation
            </button>
            <button
              type="button"
              onClick={() => setTab('ranges')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'ranges'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ranges &amp; VLAN Plan
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {tab === 'segmentation' ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setNetworkMode('flat')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                      isFlat
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Flat (VLAN 1)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNetworkMode('vlan')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                      !isFlat
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Segmented VLANs
                  </button>
                </div>

                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setTrafficType('broadcast')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                      isBroadcast
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    VLAN 10 Broadcast
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrafficType('inter-vlan')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                      !isBroadcast
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    HR → IT (Inter-VLAN)
                  </button>
                </div>
              </div>

              {!isFlat && !isBroadcast && (
                <button
                  type="button"
                  onClick={() => setL3Enabled((v) => !v)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    l3Enabled
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-rose-300 bg-rose-50 text-rose-800'
                  }`}
                >
                  L3 Device: {l3Enabled ? 'ENABLED ✓' : 'OFF (L2 Only)'}
                </button>
              )}
            </>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setRangeMode('normal')}
                  className={`rounded-md px-3 py-1 font-mono text-xs font-semibold transition-all ${
                    rangeMode === 'normal'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Old / Normal (1–1005)
                </button>
                <button
                  type="button"
                  onClick={() => setRangeMode('extended')}
                  className={`rounded-md px-3 py-1 font-mono text-xs font-semibold transition-all ${
                    rangeMode === 'extended'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  New / Extended (1–4094)
                </button>
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                VLAN 1 = Default (Cannot be deleted)
              </span>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            blockedAtL2
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isFlat && isBroadcast
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              blockedAtL2
                ? 'animate-pulse bg-rose-500'
                : isFlat && isBroadcast
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {tab === 'segmentation' ? (
          <div className="w-full overflow-x-auto">
            <div className="min-w-[580px]">
              <svg viewBox="0 0 660 255" className="h-auto w-full select-none">
                {/* L3 Router Links */}
                <line
                  x1="195"
                  y1="94"
                  x2="290"
                  y2="60"
                  stroke={usesL3 ? '#4f46e5' : '#e2e8f0'}
                  strokeWidth={usesL3 ? '3.5' : '2'}
                  strokeDasharray={usesL3 ? undefined : '5 4'}
                  className="transition-all duration-500"
                />
                <line
                  x1="465"
                  y1="94"
                  x2="370"
                  y2="60"
                  stroke="#e2e8f0"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />

                {/* Inter-Switch Trunk Link (SW1 <-> SW2) */}
                <line
                  x1="245"
                  y1="117"
                  x2="415"
                  y2="117"
                  stroke={
                    crossesTrunk
                      ? isFlat
                        ? '#d97706'
                        : '#10b981'
                      : '#cbd5e1'
                  }
                  strokeWidth={crossesTrunk ? '4' : '2.5'}
                  className="transition-all duration-500"
                />
                <text x="330" y="108" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px] font-bold">
                  {isFlat ? 'VLAN 1 Uplink' : 'Trunk (VLANs 10, 20...)'}
                </text>

                {/* SW1 -> PC1 & PC2 Links */}
                <line
                  x1="135"
                  y1="140"
                  x2="91"
                  y2="178"
                  stroke={isFlat && isBroadcast ? '#d97706' : '#10b981'}
                  strokeWidth="3.5"
                />
                <line
                  x1="205"
                  y1="140"
                  x2="249"
                  y2="178"
                  stroke={
                    blockedAtL2
                      ? '#e11d48'
                      : hitsPc2
                      ? usesL3
                        ? '#4f46e5'
                        : '#d97706'
                      : '#cbd5e1'
                  }
                  strokeWidth={hitsPc2 || blockedAtL2 ? '3.5' : '2'}
                  strokeDasharray={hitsPc2 ? undefined : '5 4'}
                  className="transition-all duration-500"
                />

                {/* SW2 -> PC3 & Unused Port Links */}
                <line
                  x1="455"
                  y1="140"
                  x2="411"
                  y2="178"
                  stroke={
                    hitsPc3
                      ? isFlat
                        ? '#d97706'
                        : '#10b981'
                      : '#cbd5e1'
                  }
                  strokeWidth={hitsPc3 ? '3.5' : '2'}
                  strokeDasharray={hitsPc3 ? undefined : '5 4'}
                />
                <line
                  x1="525"
                  y1="140"
                  x2="569"
                  y2="178"
                  stroke={hitsUnused ? '#d97706' : '#cbd5e1'}
                  strokeWidth={hitsUnused ? '3.5' : '2'}
                  strokeDasharray={hitsUnused ? undefined : '5 4'}
                />

                {/* L3 Device Box (Top Center) */}
                <g transform="translate(245, 12)">
                  <rect
                    width="170"
                    height="48"
                    rx="10"
                    fill={usesL3 ? '#eef2ff' : '#f8fafc'}
                    stroke={usesL3 ? '#4f46e5' : '#cbd5e1'}
                    strokeWidth={usesL3 ? '2.4' : '1.5'}
                  />
                  <text x="85" y="21" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                    L3 Device (Router / MLS)
                  </text>
                  <text
                    x="85"
                    y="37"
                    textAnchor="middle"
                    className={`font-mono text-[8.5px] font-bold ${
                      usesL3 ? 'fill-indigo-700' : 'fill-slate-400'
                    }`}
                  >
                    {usesL3 ? 'ROUTING VLAN 10 ↔ 20 ✓' : 'Inter-VLAN Routing + ACLs'}
                  </text>
                </g>

                {/* SW1 Box */}
                <g transform="translate(95, 94)">
                  <rect width="150" height="46" rx="10" fill="#0f172a" stroke="#4f46e5" strokeWidth="2" />
                  <text x="75" y="20" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SW1 (L2 Switch)
                  </text>
                  <text x="75" y="36" textAnchor="middle" className="fill-indigo-300 font-mono text-[8.5px]">
                    {isFlat ? 'All Ports: VLAN 1' : 'VLAN 10 & VLAN 20'}
                  </text>
                </g>

                {/* SW2 Box */}
                <g transform="translate(415, 94)">
                  <rect width="150" height="46" rx="10" fill="#0f172a" stroke="#4f46e5" strokeWidth="2" />
                  <text x="75" y="20" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SW2 (L2 Switch)
                  </text>
                  <text x="75" y="36" textAnchor="middle" className="fill-indigo-300 font-mono text-[8.5px]">
                    {isFlat ? 'All Ports: VLAN 1' : 'VLAN 10 & VLAN 999'}
                  </text>
                </g>

                {/* Blocked Badge if L2-only Inter-VLAN */}
                {blockedAtL2 && (
                  <g transform="translate(185, 146)">
                    <rect width="98" height="20" rx="5" fill="#e11d48" />
                    <text x="49" y="13" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                      NO L3 ROUTE ✕
                    </text>
                  </g>
                )}

                {/* Bottom Card 1: PC1 (Sender) */}
                <g transform="translate(18, 178)">
                  <rect width="146" height="64" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <text x="73" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                    PC1 · {isFlat ? 'VLAN 1' : 'VLAN 10 (HR)'}
                  </text>
                  <text x="73" y="35" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                    192.168.10.11
                  </text>
                  <rect x="20" y="42" width="106" height="16" rx="4" fill="#10b981" />
                  <text x="73" y="53" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                    {isBroadcast ? 'SENDS BROADCAST' : 'PINGS PC2 (IT)'}
                  </text>
                </g>

                {/* Bottom Card 2: PC2 (IT) */}
                <g transform="translate(176, 178)">
                  <rect
                    width="146"
                    height="64"
                    rx="10"
                    fill={
                      blockedAtL2
                        ? '#fff1f2'
                        : hitsPc2
                        ? usesL3
                          ? '#eef2ff'
                          : '#fffbeb'
                        : '#f8fafc'
                    }
                    stroke={
                      blockedAtL2
                        ? '#e11d48'
                        : hitsPc2
                        ? usesL3
                          ? '#4f46e5'
                          : '#d97706'
                        : '#cbd5e1'
                    }
                    strokeWidth={hitsPc2 || blockedAtL2 ? '2.2' : '1.5'}
                  />
                  <text x="73" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                    PC2 · {isFlat ? 'VLAN 1' : 'VLAN 20 (IT)'}
                  </text>
                  <text x="73" y="35" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                    192.168.20.11
                  </text>
                  <rect
                    x="18"
                    y="42"
                    width="110"
                    height="16"
                    rx="4"
                    fill={
                      blockedAtL2
                        ? '#e11d48'
                        : hitsPc2
                        ? usesL3
                          ? '#4f46e5'
                          : '#d97706'
                        : '#10b981'
                    }
                  />
                  <text x="73" y="53" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                    {isFlat
                      ? isBroadcast
                        ? 'FLOODED (NOISE) !'
                        : 'REACHABLE (L2)'
                      : isBroadcast
                      ? 'ISOLATED (CLEAN) ✓'
                      : l3Enabled
                      ? 'REACHED VIA L3 ✓'
                      : 'UNREACHABLE ✕'}
                  </text>
                </g>

                {/* Bottom Card 3: PC3 (HR on SW2) */}
                <g transform="translate(338, 178)">
                  <rect
                    width="146"
                    height="64"
                    rx="10"
                    fill={hitsPc3 ? (isFlat ? '#fffbeb' : '#ecfdf5') : '#f8fafc'}
                    stroke={hitsPc3 ? (isFlat ? '#d97706' : '#10b981') : '#cbd5e1'}
                    strokeWidth={hitsPc3 ? '2.2' : '1.5'}
                  />
                  <text x="73" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                    PC3 · {isFlat ? 'VLAN 1' : 'VLAN 10 (HR)'}
                  </text>
                  <text x="73" y="35" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                    192.168.10.12 (SW2)
                  </text>
                  <rect
                    x="16"
                    y="42"
                    width="114"
                    height="16"
                    rx="4"
                    fill={hitsPc3 ? (isFlat ? '#d97706' : '#10b981') : '#94a3b8'}
                  />
                  <text x="73" y="53" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                    {hitsPc3
                      ? isFlat
                        ? 'FLOODED (VLAN 1)'
                        : 'SAME VLAN (L2) ✓'
                      : 'IDLE'}
                  </text>
                </g>

                {/* Bottom Card 4: Unused Port */}
                <g transform="translate(496, 178)">
                  <rect
                    width="146"
                    height="64"
                    rx="10"
                    fill={hitsUnused ? '#fffbeb' : '#f8fafc'}
                    stroke={hitsUnused ? '#d97706' : '#cbd5e1'}
                    strokeWidth={hitsUnused ? '2.2' : '1.5'}
                  />
                  <text x="73" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                    Fa0/24 · {isFlat ? 'VLAN 1' : 'VLAN 999'}
                  </text>
                  <text x="73" y="35" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                    Unused Port
                  </text>
                  <rect
                    x="18"
                    y="42"
                    width="110"
                    height="16"
                    rx="4"
                    fill={hitsUnused ? '#d97706' : '#475569'}
                  />
                  <text x="73" y="53" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                    {hitsUnused ? 'WASTED FLOOD !' : 'PARKED SAFELY ✓'}
                  </text>
                </g>
              </svg>
            </div>
          </div>
        ) : (
          /* TAB 2: VLAN RANGES & EXAMPLE ENTERPRISE VLAN PLAN */
          <div className="space-y-4">
            {/* Visual VLAN ID Scale */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-100">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-400">
                <span>IEEE / Cisco VLAN ID Scale</span>
                <span>Active View: {rangeMode === 'normal' ? '1 – 1005 (Old / Normal)' : '1 – 4094 (New / Extended)'}</span>
              </div>

              <div className="relative h-9 w-full overflow-hidden rounded-lg bg-slate-900 ring-1 ring-slate-800">
                {/* VLAN 1 Marker */}
                <div
                  className="absolute left-0 top-0 flex h-full items-center justify-center bg-amber-500 px-2 text-[9.5px] font-bold text-slate-950"
                  style={{ width: '14%' }}
                >
                  VLAN 1
                </div>

                {/* Normal Range Segment */}
                <div
                  className="absolute top-0 flex h-full items-center justify-center bg-emerald-600 text-[10px] font-bold text-white transition-all duration-500"
                  style={{
                    left: '14%',
                    width: rangeMode === 'normal' ? '86%' : '30%',
                  }}
                >
                  Normal: 2–1005
                </div>

                {/* Extended Range Segment */}
                {rangeMode === 'extended' && (
                  <div
                    className="absolute right-0 top-0 flex h-full items-center justify-center bg-indigo-600 text-[10px] font-bold text-white transition-all duration-500"
                    style={{ width: '56%' }}
                  >
                    Extended: 1006–4094
                  </div>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
                <span>VLAN 1: Default VLAN (non-deletable)</span>
                <span>Max VLAN IDs: {rangeMode === 'normal' ? '1,005' : '4,094'}</span>
              </div>
            </div>

            {/* Interactive Example VLAN Plan Grid */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">
                  Example Enterprise VLAN Plan (Click Any VLAN)
                </span>
                <span className="font-mono text-[10.5px] text-slate-500">
                  1 VLAN = 1 Broadcast Domain = 1 IP Subnet
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {VLAN_PLAN.map((v) => {
                  const isSel = selectedVlan === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVlan(v.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                        isSel
                          ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-300'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          VLAN {v.id}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-slate-700">
                          {v.name}
                        </span>
                      </div>
                      <div className="mt-1 font-mono text-[10.5px] font-semibold text-indigo-700">
                        {v.subnet}
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-500">{v.purpose}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3 Core Advantages Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            1. Performance
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Smaller Broadcast Domains
          </div>
          <div className="mt-0.5 text-[10.5px] text-slate-500">
            Limits unnecessary broadcast traffic to its own VLAN
          </div>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            2. Security
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Logical Isolation &amp; ACLs
          </div>
          <div className="mt-0.5 text-[10.5px] text-slate-500">
            Separates departments and filters inter-VLAN traffic via ACLs
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            3. Flexibility
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            No Physical Boundaries
          </div>
          <div className="mt-0.5 text-[10.5px] text-slate-500">
            Users on different switches can share the same VLAN
          </div>
        </div>
      </div>
    </div>
  );
}
