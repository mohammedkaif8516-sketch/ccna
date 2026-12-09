'use client';

import React, { useState, useEffect } from 'react';

interface SpeedTier {
  id: string;
  name: string;
  speedLabel: string;
  mbps: number;
  transferLabel: string;
  barPct: number;
}

const SPEED_TIERS: SpeedTier[] = [
  { id: '10m', name: 'Ethernet', speedLabel: '10 Mbps', mbps: 10, transferLabel: '13 min 20s', barPct: 12 },
  { id: '100m', name: 'Fast Ethernet', speedLabel: '100 Mbps', mbps: 100, transferLabel: '1 min 20s', barPct: 24 },
  { id: '1g', name: 'Gigabit Ethernet', speedLabel: '1 Gbps (1000 Mbps)', mbps: 1000, transferLabel: '8 sec', barPct: 38 },
  { id: '10g', name: '10 Gigabit Ethernet', speedLabel: '10 Gbps', mbps: 10000, transferLabel: '0.8 sec', barPct: 52 },
  { id: '25g', name: '25 Gigabit Ethernet', speedLabel: '25 Gbps', mbps: 25000, transferLabel: '0.32 sec', barPct: 62 },
  { id: '40g', name: '40 Gigabit Ethernet', speedLabel: '40 Gbps', mbps: 40000, transferLabel: '0.20 sec', barPct: 72 },
  { id: '100g', name: '100 Gigabit Ethernet', speedLabel: '100 Gbps', mbps: 100000, transferLabel: '0.08 sec', barPct: 82 },
  { id: '200g', name: '200 Gigabit Ethernet', speedLabel: '200 Gbps', mbps: 200000, transferLabel: '0.04 sec', barPct: 91 },
  { id: '400g', name: '400 Gigabit Ethernet', speedLabel: '400 Gbps', mbps: 400000, transferLabel: '0.02 sec', barPct: 100 },
];

const ADVANTAGES = [
  'Open-source',
  'Simple to install & manage',
  'Inexpensive',
  'Flexible',
  'Scalable',
  'Multi-vendor interoperable',
];

export default function EthernetStandardsSpeedsVisual() {
  const [ieeeMode, setIeeeMode] = useState<boolean>(true);
  const [selectedIdx, setSelectedIdx] = useState<number>(2); // Default: Gigabit Ethernet (1000 Mbps)
  const [pulseTick, setPulseTick] = useState<number>(0);

  const activeTier = SPEED_TIERS[selectedIdx];

  useEffect(() => {
    if (!ieeeMode) return;
    const timer = setInterval(() => {
      setPulseTick((t) => (t + 1) % 2);
    }, 1400);
    return () => clearInterval(timer);
  }, [ieeeMode, selectedIdx]);

  const getCaption = (): string => {
    if (!ieeeMode) {
      return 'Before IEEE Ethernet: proprietary vendor LANs could not connect or scale together.';
    }
    return `${activeTier.name} (${activeTier.speedLabel}): transfers a 1 GB file in ~${activeTier.transferLabel}.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Ethernet · IEEE
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Ethernet Standards &amp; Speeds (10 Mbps – 400 Gbps)
            </h3>
          </div>

          {/* Why It Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setIeeeMode(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !ieeeMode
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pre-Standard LANs
            </button>
            <button
              type="button"
              onClick={() => setIeeeMode(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                ieeeMode
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              IEEE Ethernet
            </button>
          </div>
        </div>

        {/* Speed Tier Selector Pills */}
        <div
          className={`mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 transition-opacity ${
            ieeeMode ? 'opacity-100' : 'pointer-events-none opacity-40'
          }`}
        >
          {SPEED_TIERS.map((tier, idx) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                selectedIdx === idx
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tier.speedLabel.split(' ')[0]} {tier.speedLabel.split(' ')[1]}
            </button>
          ))}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !ieeeMode
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !ieeeMode ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {!ieeeMode ? (
              /* PRE-STANDARD PROPRIETARY LANS */
              <svg viewBox="0 0 660 205" className="h-auto w-full select-none">
                <line x1="205" y1="102" x2="455" y2="102" stroke="#e11d48" strokeWidth="3" strokeDasharray="6 5" />

                <g transform="translate(35, 52)">
                  <rect width="170" height="100" rx="12" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                  <text x="85" y="34" textAnchor="middle" className="fill-rose-900 text-xs font-bold">
                    Vendor A LAN
                  </text>
                  <text x="85" y="54" textAnchor="middle" className="fill-rose-600 font-mono text-[10px]">
                    Closed Proprietary
                  </text>
                  <rect x="28" y="66" width="114" height="20" rx="5" fill="#e11d48" />
                  <text x="85" y="79" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    LOCKED-IN
                  </text>
                </g>

                <g transform="translate(268, 86)">
                  <rect width="124" height="32" rx="6" fill="#e11d48" />
                  <text x="62" y="20" textAnchor="middle" className="fill-white text-[10px] font-bold">
                    INCOMPATIBLE ✕
                  </text>
                </g>

                <g transform="translate(455, 52)">
                  <rect width="170" height="100" rx="12" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                  <text x="85" y="34" textAnchor="middle" className="fill-rose-900 text-xs font-bold">
                    Vendor B LAN
                  </text>
                  <text x="85" y="54" textAnchor="middle" className="fill-rose-600 font-mono text-[10px]">
                    Different Standard
                  </text>
                  <rect x="28" y="66" width="114" height="20" rx="5" fill="#e11d48" />
                  <text x="85" y="79" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    NO INTEROP
                  </text>
                </g>
              </svg>
            ) : (
              /* IEEE ETHERNET SPEED & EVOLUTION STAGE */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                {/* Origin Timeline Strip (Top) */}
                <g transform="translate(20, 12)">
                  <rect width="620" height="52" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
                  <text x="20" y="22" className="fill-slate-400 text-[9px] font-bold uppercase tracking-wide">
                    Origin
                  </text>
                  <text x="20" y="39" className="fill-slate-800 text-[10.5px] font-bold">
                    1. Xerox (2.94 Mbps)
                  </text>
                  <text x="172" y="39" className="fill-indigo-500 text-xs font-bold">→</text>
                  <text x="195" y="39" className="fill-slate-800 text-[10.5px] font-bold">
                    2. 3-Company Consortium (10 Mbps)
                  </text>
                  <text x="415" y="39" className="fill-indigo-500 text-xs font-bold">→</text>
                  <text x="438" y="39" className="fill-emerald-700 text-[10.5px] font-bold">
                    3. IEEE Ethernet V2 (Open)
                  </text>
                </g>

                {/* Active Speed Pipe (Middle) */}
                <g transform="translate(20, 84)">
                  {/* Left Device */}
                  <rect x="0" y="16" width="115" height="72" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="57" y="46" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Vendor A
                  </text>
                  <text x="57" y="64" textAnchor="middle" className="fill-indigo-600 text-[9.5px] font-semibold">
                    LAN / WAN
                  </text>

                  {/* Throughput Pipe */}
                  <rect x="125" y="30" width="370" height="44" rx="22" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1.5" />
                  <rect
                    x="125"
                    y="30"
                    width={Math.max(54, Math.round((activeTier.barPct / 100) * 370))}
                    height="44"
                    rx="22"
                    fill="#4f46e5"
                    className="transition-all duration-700"
                  />
                  <text x="310" y="56" textAnchor="middle" className="fill-white font-mono text-xs font-bold drop-shadow-sm">
                    {activeTier.name} · {activeTier.speedLabel}
                  </text>

                  {/* Animated Frame Dot */}
                  <circle
                    cx={pulseTick === 0 ? 155 : 465}
                    cy="52"
                    r="6"
                    fill="#10b981"
                    className="transition-all duration-1200"
                  />

                  {/* Right Device */}
                  <rect x="505" y="16" width="115" height="72" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                  <text x="562" y="46" textAnchor="middle" className="fill-emerald-950 text-xs font-bold">
                    Vendor B
                  </text>
                  <text x="562" y="64" textAnchor="middle" className="fill-emerald-700 text-[9.5px] font-semibold">
                    Interoperable ✓
                  </text>
                </g>

                {/* 1 GB Transfer Estimate Badge */}
                <g transform="translate(195, 184)">
                  <rect width="270" height="28" rx="6" fill="#eef2ff" stroke="#c7d2fe" />
                  <text x="135" y="18" textAnchor="middle" className="fill-indigo-800 font-mono text-[10px] font-bold">
                    1 GB File Transfer Time: ~{activeTier.transferLabel}
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Advantages Strip */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 text-xs font-semibold text-slate-900">
          Why Ethernet Dominates (Advantages)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ADVANTAGES.map((adv) => (
            <span
              key={adv}
              className="rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200"
            >
              ✓ {adv}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
