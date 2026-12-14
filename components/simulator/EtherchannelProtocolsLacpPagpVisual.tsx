'use client';

import React, { useState } from 'react';

type ViewTab = 'negotiation' | 'topology';
type PortConfigMode = 'active' | 'passive' | 'desirable' | 'auto' | 'on';
type SegmentId = 'srv-sw1' | 'sw1-sw2' | 'sw2-rtr' | 'rtr-fw';

interface ModeMeta {
  id: PortConfigMode;
  label: string;
  protocol: 'LACP' | 'PAgP' | 'Manual';
  role: string;
}

interface ComboPreset {
  label: string;
  protocolLabel: string;
  sw1: PortConfigMode;
  sw2: PortConfigMode;
  forms: boolean;
  note: string;
}

interface TopologySegment {
  id: SegmentId;
  title: string;
  linkType: string;
  endpoints: string;
  detail: string;
  tone: 'emerald' | 'indigo' | 'amber';
}

const MODE_META: Record<PortConfigMode, ModeMeta> = {
  active: { id: 'active', label: 'Active', protocol: 'LACP', role: 'Initiates LACP' },
  passive: { id: 'passive', label: 'Passive', protocol: 'LACP', role: 'Listens & responds' },
  desirable: { id: 'desirable', label: 'Desirable', protocol: 'PAgP', role: 'Initiates PAgP' },
  auto: { id: 'auto', label: 'Auto', protocol: 'PAgP', role: 'Listens & responds' },
  on: { id: 'on', label: 'On (Manual)', protocol: 'Manual', role: 'No negotiation' },
};

const COMBO_PRESETS: ComboPreset[] = [
  {
    label: 'Active + Active',
    protocolLabel: 'LACP (802.3ad)',
    sw1: 'active',
    sw2: 'active',
    forms: true,
    note: 'Both initiate LACP negotiation',
  },
  {
    label: 'Active + Passive',
    protocolLabel: 'LACP (802.3ad)',
    sw1: 'active',
    sw2: 'passive',
    forms: true,
    note: 'SW1 initiates, SW2 responds',
  },
  {
    label: 'Passive + Passive',
    protocolLabel: 'LACP (802.3ad)',
    sw1: 'passive',
    sw2: 'passive',
    forms: false,
    note: 'Both wait passively — No bundle',
  },
  {
    label: 'Desirable + Desirable',
    protocolLabel: 'PAgP (Cisco)',
    sw1: 'desirable',
    sw2: 'desirable',
    forms: true,
    note: 'Both initiate PAgP negotiation',
  },
  {
    label: 'Desirable + Auto',
    protocolLabel: 'PAgP (Cisco)',
    sw1: 'desirable',
    sw2: 'auto',
    forms: true,
    note: 'SW1 initiates, SW2 responds',
  },
  {
    label: 'Auto + Auto',
    protocolLabel: 'PAgP (Cisco)',
    sw1: 'auto',
    sw2: 'auto',
    forms: false,
    note: 'Both wait passively — No bundle',
  },
  {
    label: 'On + On',
    protocolLabel: 'Manual',
    sw1: 'on',
    sw2: 'on',
    forms: true,
    note: 'Static bundle, no negotiation frames',
  },
  {
    label: 'On + Active / LACP + PAgP',
    protocolLabel: 'Mismatch',
    sw1: 'on',
    sw2: 'active',
    forms: false,
    note: 'On does not negotiate with LACP/PAgP',
  },
];

const TOPOLOGY_SEGMENTS: TopologySegment[] = [
  {
    id: 'srv-sw1',
    title: 'Server ↔ SW1',
    linkType: 'L2 EtherChannel (Trunk)',
    endpoints: 'NIC Teaming ↔ SW1 Port-Channel',
    detail: 'Bundles server uplinks into a Layer 2 trunk EtherChannel for high throughput and NIC redundancy.',
    tone: 'emerald',
  },
  {
    id: 'sw1-sw2',
    title: 'SW1 ↔ SW2 (MLS)',
    linkType: 'L2 EtherChannel (Trunk)',
    endpoints: 'Access Switch ↔ Multilayer Switch',
    detail: 'Carries multiple VLANs across a Layer 2 trunk EtherChannel between SW1 and the MLS.',
    tone: 'emerald',
  },
  {
    id: 'sw2-rtr',
    title: 'SW2 (MLS) ↔ Router',
    linkType: 'L3 EtherChannel (Routed)',
    endpoints: 'SW2: .10.1  ↔  Router: .10.2',
    detail: 'Layer 3 routed Port-Channel between the MLS and Router—IP addresses are assigned directly to the Port-Channel.',
    tone: 'indigo',
  },
  {
    id: 'rtr-fw',
    title: 'Router ↔ Firewall (FW)',
    linkType: 'Direct L3 Link',
    endpoints: 'Router: .20.1  ↔  FW: .20.2',
    detail: 'Direct routed point-to-point handoff from the edge Router (.20.1) to the Firewall (.20.2).',
    tone: 'amber',
  },
];

function evaluatePair(a: PortConfigMode, b: PortConfigMode): {
  forms: boolean;
  protocol: 'LACP' | 'PAgP' | 'Manual' | 'Mismatch';
  reason: string;
} {
  const mA = MODE_META[a];
  const mB = MODE_META[b];

  if (mA.protocol !== mB.protocol) {
    return {
      forms: false,
      protocol: 'Mismatch',
      reason: `Protocol mismatch (${mA.protocol} vs. ${mB.protocol}): both ends of a point-to-point bundle must use the same protocol; "On" never negotiates with LACP or PAgP.`,
    };
  }

  if (a === 'on' && b === 'on') {
    return {
      forms: true,
      protocol: 'Manual',
      reason: 'On + On = Manual EtherChannel formed with zero negotiation protocol frames.',
    };
  }

  if (mA.protocol === 'LACP') {
    if (a === 'passive' && b === 'passive') {
      return {
        forms: false,
        protocol: 'LACP',
        reason: 'LACP Passive + Passive = No EtherChannel: both switches only listen and never initiate negotiation.',
      };
    }
    return {
      forms: true,
      protocol: 'LACP',
      reason: `LACP (${mA.label} + ${mB.label}) = EtherChannel formed (IEEE 802.3ad open standard: up to 16 links, 8 active + 8 standby).`,
    };
  }

  if (a === 'auto' && b === 'auto') {
    return {
      forms: false,
      protocol: 'PAgP',
      reason: 'PAgP Auto + Auto = No EtherChannel: both switches wait passively for PAgP frames.',
    };
  }
  return {
    forms: true,
    protocol: 'PAgP',
    reason: `PAgP (${mA.label} + ${mB.label}) = EtherChannel formed (Cisco proprietary: up to 8 links, all 8 active forwarding).`,
  };
}

export default function EtherchannelProtocolsLacpPagpVisual() {
  const [tab, setTab] = useState<ViewTab>('negotiation');
  const [sw1Mode, setSw1Mode] = useState<PortConfigMode>('active');
  const [sw2Mode, setSw2Mode] = useState<PortConfigMode>('passive');
  const [selectedSeg, setSelectedSeg] = useState<SegmentId>('sw2-rtr');

  const result = evaluatePair(sw1Mode, sw2Mode);
  const activeSeg =
    TOPOLOGY_SEGMENTS.find((s) => s.id === selectedSeg) ?? TOPOLOGY_SEGMENTS[2];

  const statusHex = !result.forms
    ? '#e11d48'
    : result.protocol === 'LACP'
    ? '#059669'
    : result.protocol === 'PAgP'
    ? '#4f46e5'
    : '#d97706';

  const isLacpView = result.protocol === 'LACP' || (MODE_META[sw1Mode].protocol === 'LACP' && !result.forms);
  const totalSlots = isLacpView ? 16 : 8;

  const getCaption = (): string => {
    if (tab === 'topology') {
      return `${activeSeg.title} (${activeSeg.linkType}): ${activeSeg.detail}`;
    }
    return result.reason;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200">
              EtherChannel · Protocols
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              LACP (IEEE 802.3ad) vs. PAgP (Cisco) &amp; L2/L3 Architecture
            </h3>
          </div>

          {/* Primary Tab Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('negotiation')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'negotiation'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              LACP vs. PAgP Lab
            </button>
            <button
              type="button"
              onClick={() => setTab('topology')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'topology'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              L2 &amp; L3 Topology
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {tab === 'negotiation' ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-bold text-slate-800">SW1:</span>
                <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
                  {(['active', 'passive', 'desirable', 'auto', 'on'] as PortConfigMode[]).map(
                    (m) => (
                      <button
                        key={`sw1-${m}`}
                        type="button"
                        onClick={() => setSw1Mode(m)}
                        className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-all ${
                          sw1Mode === m
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {MODE_META[m].label}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-bold text-slate-800">SW2:</span>
                <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
                  {(['active', 'passive', 'desirable', 'auto', 'on'] as PortConfigMode[]).map(
                    (m) => (
                      <button
                        key={`sw2-${m}`}
                        type="button"
                        onClick={() => setSw2Mode(m)}
                        className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-all ${
                          sw2Mode === m
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {MODE_META[m].label}
                      </button>
                    )
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-700">Inspect Segment:</span>
                {TOPOLOGY_SEGMENTS.map((seg) => (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => setSelectedSeg(seg.id)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                      selectedSeg === seg.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {seg.title}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-700">
                Endpoints: {activeSeg.endpoints}
              </span>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            tab === 'negotiation' && !result.forms
              ? 'bg-rose-50 text-rose-900 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              tab === 'negotiation' && !result.forms
                ? 'animate-pulse bg-rose-600'
                : 'bg-emerald-600'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {tab === 'negotiation' ? (
              /* TAB 1: LACP vs PAgP NEGOTIATION + LINK SLOT CAPACITY + PER-SEGMENT RULE */
              <svg viewBox="0 0 660 275" className="h-auto w-full select-none">
                {/* Link between SW1 & SW2 */}
                <line
                  x1="176"
                  y1="76"
                  x2="484"
                  y2="76"
                  stroke={statusHex}
                  strokeWidth={result.forms ? '4.5' : '3'}
                  strokeDasharray={result.forms ? undefined : '6 5'}
                  className="transition-all duration-500"
                />

                {/* Center Result Pill */}
                <g transform="translate(210, 44)">
                  <rect width="240" height="64" rx="12" fill={statusHex} className="transition-colors duration-500" />
                  <text x="120" y="23" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                    {result.forms ? 'ETHERCHANNEL FORMED ✓' : 'NO ETHERCHANNEL ✕'}
                  </text>
                  <text x="120" y="40" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-semibold">
                    {MODE_META[sw1Mode].label} + {MODE_META[sw2Mode].label}
                  </text>
                  <text x="120" y="54" textAnchor="middle" className="fill-white font-mono text-[8px]">
                    Protocol: {result.protocol}
                  </text>
                </g>

                {/* SW1 Card */}
                <g transform="translate(18, 22)">
                  <rect width="158" height="106" rx="12" fill="#0f172a" stroke={statusHex} strokeWidth="2.4" />
                  <text x="79" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SW1
                  </text>
                  <rect x="14" y="34" width="130" height="24" rx="5" fill="#1e293b" />
                  <text x="79" y="49.5" textAnchor="middle" className="fill-emerald-300 font-mono text-[9.5px] font-bold">
                    {MODE_META[sw1Mode].label}
                  </text>
                  <text x="79" y="76" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px]">
                    {MODE_META[sw1Mode].protocol}
                  </text>
                  <text x="79" y="93" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px]">
                    {MODE_META[sw1Mode].role}
                  </text>
                </g>

                {/* SW2 Card */}
                <g transform="translate(484, 22)">
                  <rect width="158" height="106" rx="12" fill="#0f172a" stroke={statusHex} strokeWidth="2.4" />
                  <text x="79" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SW2
                  </text>
                  <rect x="14" y="34" width="130" height="24" rx="5" fill="#1e293b" />
                  <text x="79" y="49.5" textAnchor="middle" className="fill-indigo-300 font-mono text-[9.5px] font-bold">
                    {MODE_META[sw2Mode].label}
                  </text>
                  <text x="79" y="76" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px]">
                    {MODE_META[sw2Mode].protocol}
                  </text>
                  <text x="79" y="93" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px]">
                    {MODE_META[sw2Mode].role}
                  </text>
                </g>

                {/* Link Capacity Visual Bar (16 slots for LACP vs 8 slots for PAgP) */}
                <g transform="translate(18, 144)">
                  <rect width="624" height="72" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
                  <text x="16" y="22" className="fill-white font-mono text-[10px] font-bold">
                    {isLacpView
                      ? 'LACP BUNDLE CAPACITY: 16 LINKS MAX (8 ACTIVE FORWARDING + 8 STANDBY)'
                      : 'PAgP / MANUAL CAPACITY: 8 LINKS MAX (ALL 8 ACTIVE FORWARDING)'}
                  </text>

                  {Array.from({ length: totalSlots }).map((_, i) => {
                    const isActiveSlot = i < 8;
                    const slotW = totalSlots === 16 ? 33 : 69;
                    const gap = 4;
                    const x = 16 + i * (slotW + gap);
                    return (
                      <g key={`slot-${i}`} transform={`translate(${x}, 32)`}>
                        <rect
                          width={slotW}
                          height="28"
                          rx="5"
                          fill={isActiveSlot ? '#059669' : '#d97706'}
                        />
                        <text
                          x={slotW / 2}
                          y="13"
                          textAnchor="middle"
                          className="fill-white font-mono text-[8.5px] font-bold"
                        >
                          L{i + 1}
                        </text>
                        <text
                          x={slotW / 2}
                          y="23"
                          textAnchor="middle"
                          className="fill-white font-mono text-[6.5px] font-semibold"
                        >
                          {isActiveSlot ? 'ACT' : 'STBY'}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Per-Segment Multi-Protocol Rule Banner */}
                <g transform="translate(18, 228)">
                  <rect width="624" height="36" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.6" />
                  <text x="312" y="15" textAnchor="middle" className="fill-indigo-950 font-mono text-[9.5px] font-bold">
                    Per-Segment Rule: SW1 ══[LACP]══ SW2 ══[PAgP]══ SW3 is VALID ✓
                  </text>
                  <text x="312" y="29" textAnchor="middle" className="fill-slate-800 font-mono text-[8.5px]">
                    Protocols can differ per segment, but both ends of each point-to-point bundle must match.
                  </text>
                </g>
              </svg>
            ) : (
              /* TAB 2: END-TO-END L2 TRUNK & L3 ROUTED ETHERCHANNEL TOPOLOGY */
              <svg viewBox="0 0 660 240" className="h-auto w-full select-none">
                {/* Segment 1: Server <-> SW1 (L2 Trunk EtherChannel) */}
                <g
                  onClick={() => setSelectedSeg('srv-sw1')}
                  className="cursor-pointer"
                >
                  <line
                    x1="96"
                    y1="92"
                    x2="152"
                    y2="92"
                    stroke={selectedSeg === 'srv-sw1' ? '#059669' : '#64748b'}
                    strokeWidth={selectedSeg === 'srv-sw1' ? '4' : '2.4'}
                  />
                  <line
                    x1="96"
                    y1="106"
                    x2="152"
                    y2="106"
                    stroke={selectedSeg === 'srv-sw1' ? '#059669' : '#64748b'}
                    strokeWidth={selectedSeg === 'srv-sw1' ? '4' : '2.4'}
                  />
                  <ellipse
                    cx="124"
                    cy="99"
                    rx="11"
                    ry="18"
                    fill="#059669"
                    fillOpacity="0.18"
                    stroke="#059669"
                    strokeWidth="2"
                  />
                  <text x="124" y="68" textAnchor="middle" className="fill-emerald-900 font-mono text-[8px] font-bold">
                    L2 EC
                  </text>
                  <text x="124" y="132" textAnchor="middle" className="fill-slate-700 font-mono text-[7.5px] font-semibold">
                    Trunk
                  </text>
                </g>

                {/* Segment 2: SW1 <-> SW2 (MLS) (L2 Trunk EtherChannel) */}
                <g
                  onClick={() => setSelectedSeg('sw1-sw2')}
                  className="cursor-pointer"
                >
                  <line
                    x1="234"
                    y1="92"
                    x2="290"
                    y2="92"
                    stroke={selectedSeg === 'sw1-sw2' ? '#059669' : '#64748b'}
                    strokeWidth={selectedSeg === 'sw1-sw2' ? '4' : '2.4'}
                  />
                  <line
                    x1="234"
                    y1="106"
                    x2="290"
                    y2="106"
                    stroke={selectedSeg === 'sw1-sw2' ? '#059669' : '#64748b'}
                    strokeWidth={selectedSeg === 'sw1-sw2' ? '4' : '2.4'}
                  />
                  <ellipse
                    cx="262"
                    cy="99"
                    rx="11"
                    ry="18"
                    fill="#059669"
                    fillOpacity="0.18"
                    stroke="#059669"
                    strokeWidth="2"
                  />
                  <text x="262" y="68" textAnchor="middle" className="fill-emerald-900 font-mono text-[8px] font-bold">
                    L2 EC
                  </text>
                  <text x="262" y="132" textAnchor="middle" className="fill-slate-700 font-mono text-[7.5px] font-semibold">
                    Trunk
                  </text>
                </g>

                {/* Segment 3: SW2 (MLS) <-> Router (L3 EtherChannel .10.1 <-> .10.2) */}
                <g
                  onClick={() => setSelectedSeg('sw2-rtr')}
                  className="cursor-pointer"
                >
                  <line
                    x1="382"
                    y1="92"
                    x2="452"
                    y2="92"
                    stroke={selectedSeg === 'sw2-rtr' ? '#4f46e5' : '#64748b'}
                    strokeWidth={selectedSeg === 'sw2-rtr' ? '4' : '2.4'}
                  />
                  <line
                    x1="382"
                    y1="106"
                    x2="452"
                    y2="106"
                    stroke={selectedSeg === 'sw2-rtr' ? '#4f46e5' : '#64748b'}
                    strokeWidth={selectedSeg === 'sw2-rtr' ? '4' : '2.4'}
                  />
                  <ellipse
                    cx="417"
                    cy="99"
                    rx="12"
                    ry="18"
                    fill="#4f46e5"
                    fillOpacity="0.18"
                    stroke="#4f46e5"
                    strokeWidth="2"
                  />
                  <text x="417" y="66" textAnchor="middle" className="fill-indigo-900 font-mono text-[8.5px] font-bold">
                    L3 EC (Routed)
                  </text>
                  <text x="394" y="132" textAnchor="middle" className="fill-indigo-800 font-mono text-[8px] font-bold">
                    .10.1
                  </text>
                  <text x="440" y="132" textAnchor="middle" className="fill-indigo-800 font-mono text-[8px] font-bold">
                    .10.2
                  </text>
                </g>

                {/* Segment 4: Router <-> Firewall (Direct L3 .20.1 <-> .20.2) */}
                <g
                  onClick={() => setSelectedSeg('rtr-fw')}
                  className="cursor-pointer"
                >
                  <line
                    x1="532"
                    y1="99"
                    x2="582"
                    y2="99"
                    stroke={selectedSeg === 'rtr-fw' ? '#d97706' : '#64748b'}
                    strokeWidth={selectedSeg === 'rtr-fw' ? '4.5' : '2.8'}
                  />
                  <text x="557" y="68" textAnchor="middle" className="fill-amber-900 font-mono text-[8px] font-bold">
                    L3 Link
                  </text>
                  <text x="540" y="132" textAnchor="middle" className="fill-amber-900 font-mono text-[8px] font-bold">
                    .20.1
                  </text>
                  <text x="574" y="132" textAnchor="middle" className="fill-amber-900 font-mono text-[8px] font-bold">
                    .20.2
                  </text>
                </g>

                {/* Node 1: Server */}
                <g transform="translate(14, 60)">
                  <rect width="82" height="78" rx="10" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
                  <text x="41" y="34" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                    Server
                  </text>
                  <text x="41" y="54" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                    Host / NICs
                  </text>
                </g>

                {/* Node 2: SW1 */}
                <g transform="translate(152, 60)">
                  <rect width="82" height="78" rx="10" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
                  <text x="41" y="34" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                    SW1
                  </text>
                  <text x="41" y="54" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                    L2 Switch
                  </text>
                </g>

                {/* Node 3: SW2 (MLS) */}
                <g transform="translate(290, 52)">
                  <rect width="92" height="94" rx="11" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.4" />
                  <text x="46" y="30" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                    SW2 (MLS)
                  </text>
                  <text x="46" y="49" textAnchor="middle" className="fill-emerald-300 font-mono text-[7.5px] font-bold">
                    L2 Trunk In
                  </text>
                  <text x="46" y="64" textAnchor="middle" className="fill-indigo-300 font-mono text-[7.5px] font-bold">
                    L3 EC Out (.10.1)
                  </text>
                </g>

                {/* Node 4: Router */}
                <g transform="translate(452, 60)">
                  <rect width="80" height="78" rx="10" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="40" y="32" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                    Router
                  </text>
                  <text x="40" y="50" textAnchor="middle" className="fill-indigo-300 font-mono text-[7.5px] font-bold">
                    .10.2 | .20.1
                  </text>
                </g>

                {/* Node 5: Firewall */}
                <g transform="translate(582, 60)">
                  <rect width="66" height="78" rx="10" fill="#0f172a" stroke="#d97706" strokeWidth="2.2" />
                  <text x="33" y="32" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                    FW
                  </text>
                  <text x="33" y="50" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                    .20.2
                  </text>
                </g>

                {/* Active Segment Inspector Banner */}
                <g transform="translate(14, 166)">
                  <rect width="634" height="58" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
                  <text x="16" y="23" className="fill-emerald-300 font-mono text-[10px] font-bold">
                    SELECTED HOP: {activeSeg.title}  ·  {activeSeg.linkType}
                  </text>
                  <text x="16" y="43" className="fill-slate-100 font-mono text-[9.5px]">
                    {activeSeg.endpoints}  —  Click any link above to inspect L2 vs. L3 EtherChannel boundaries.
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Mode Combinations Interactive Matrix (Shown on Lab Tab) */}
      {tab === 'negotiation' && (
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-900">
              Mode Combinations (Click Any Row to Test)
            </span>
            <span className="font-mono text-[10.5px] font-semibold text-slate-700">
              No bundle: Passive+Passive · Auto+Auto · Protocol Mismatch
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[500px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-700">
                  <th className="py-1.5 pr-3 font-semibold">Protocol</th>
                  <th className="py-1.5 px-3 font-semibold">Combination</th>
                  <th className="py-1.5 px-3 font-semibold">Result</th>
                  <th className="py-1.5 pl-3 font-semibold">Behavior</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {COMBO_PRESETS.map((row) => {
                  const isMatch = sw1Mode === row.sw1 && sw2Mode === row.sw2;
                  return (
                    <tr
                      key={row.label}
                      onClick={() => {
                        setSw1Mode(row.sw1);
                        setSw2Mode(row.sw2);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isMatch
                          ? row.forms
                            ? 'bg-emerald-50 font-bold text-emerald-950'
                            : 'bg-rose-50 font-bold text-rose-950'
                          : 'text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2 pr-3 font-mono font-semibold">{row.protocolLabel}</td>
                      <td className="py-2 px-3 font-mono font-bold">{row.label}</td>
                      <td className="py-2 px-3 font-mono font-bold">
                        {row.forms ? (
                          <span className="text-emerald-700">EtherChannel ✓</span>
                        ) : (
                          <span className="text-rose-700">No Bundle ✕</span>
                        )}
                      </td>
                      <td className="py-2 pl-3">{row.note}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Reference Comparison Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
            LACP (IEEE 802.3ad)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Open · 16 Links (8 Act / 8 Stby)
          </div>
          <div className="mt-0.5 font-mono text-[10.5px] text-slate-700">
            Active / Passive
          </div>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-800">
            PAgP (Cisco)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Cisco Only · 8 Links (All Active)
          </div>
          <div className="mt-0.5 font-mono text-[10.5px] text-slate-700">
            Desirable / Auto
          </div>
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-800">
            No Bundle Formed
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Passive+Passive · Auto+Auto
          </div>
          <div className="mt-0.5 font-mono text-[10.5px] text-slate-700">
            On won&apos;t pair w/ LACP/PAgP
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-800">
            L3 Support
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Supported on MLS &amp; Routers
          </div>
          <div className="mt-0.5 font-mono text-[10.5px] text-slate-700">
            L3 EC (.10.1 ↔ .10.2)
          </div>
        </div>
      </div>
    </div>
  );
}
