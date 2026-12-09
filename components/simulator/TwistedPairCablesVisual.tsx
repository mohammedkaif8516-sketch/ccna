'use client';

import React, { useState } from 'react';

type TabId = 'shielding' | 'categories';
type ShieldType = 'utp' | 'stp';
type CatId = 'cat3' | 'cat5' | 'cat5e' | 'cat6';

interface CatMeta {
  id: CatId;
  label: string;
  twists: number;
  note: string;
  hasSeparator: boolean;
  caption: string;
}

const CATEGORIES: CatMeta[] = [
  {
    id: 'cat3',
    label: 'Category 3',
    twists: 3,
    note: '3 twists / inch',
    hasSeparator: false,
    caption: 'Cat 3: 3 twists per inch — basic twist rate for legacy low-speed links.',
  },
  {
    id: 'cat5',
    label: 'Category 5',
    twists: 5,
    note: '5 twists / inch',
    hasSeparator: false,
    caption: 'Cat 5: 5 twists per inch — tighter twists reduce crosstalk interference.',
  },
  {
    id: 'cat5e',
    label: 'Cat 5e',
    twists: 5,
    note: 'Pairs twisted around each other',
    hasSeparator: true,
    caption: 'Cat 5e: Pairs are also twisted around each other for cleaner Gigabit signals.',
  },
  {
    id: 'cat6',
    label: 'Category 6',
    twists: 6,
    note: '6 twists / inch + improved insulation',
    hasSeparator: true,
    caption: 'Cat 6: 6 twists per inch with improved insulation for minimal noise.',
  },
];

const PAIR_COLORS = [
  { name: 'Orange', primary: '#f97316', stripe: '#fed7aa' },
  { name: 'Blue', primary: '#2563eb', stripe: '#bfdbfe' },
  { name: 'Green', primary: '#16a34a', stripe: '#bbf7d0' },
  { name: 'Brown', primary: '#92400e', stripe: '#fde68a' },
];

export default function TwistedPairCablesVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('shielding');
  const [shieldType, setShieldType] = useState<ShieldType>('utp');
  const [interferenceOn, setInterferenceOn] = useState<boolean>(true);
  const [selectedCat, setSelectedCat] = useState<CatId>('cat5e');
  const [distanceM, setDistanceM] = useState<number>(80);

  const activeCat = CATEGORIES.find((c) => c.id === selectedCat) ?? CATEGORIES[2];
  const exceedsDistance = distanceM > 100;

  const getCaption = (): string => {
    if (activeTab === 'categories') {
      return exceedsDistance
        ? `Distance ${distanceM}m exceeds 100m twisted-pair limit — signal degrades!`
        : activeCat.caption;
    }
    if (shieldType === 'utp') {
      return interferenceOn
        ? 'UTP (2 insulation layers): lighter and cheaper, but exposed to heavy EMI noise.'
        : 'UTP (Unshielded): 8 wires in 4 pairs with 2 insulation layers.';
    }
    return interferenceOn
      ? 'STP (3 insulation layers): foil around each pair blocks external EMI noise.'
      : 'STP (Shielded): 3 layers — wire jacket, per-pair shield, and outer jacket.';
  };

  // Generate sinusoidal twist path for visual twist-rate comparison
  const buildTwistPath = (cycles: number, phaseOffset: number, yCenter: number): string => {
    const startX = 70;
    const width = 520;
    const amp = 14;
    const steps = 64;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = startX + t * width;
      const y = yCenter + Math.sin(t * cycles * Math.PI * 2 + phaseOffset) * amp;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Cabling · L1
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Twisted Pair Cables: Shielding &amp; Categories
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('shielding')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'shielding'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              UTP vs. STP Shielding
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'categories'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Categories (Cat 3–6)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {activeTab === 'shielding' ? (
            <>
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setShieldType('utp')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    shieldType === 'utp'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  UTP (2 Layers)
                </button>
                <button
                  type="button"
                  onClick={() => setShieldType('stp')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    shieldType === 'stp'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  STP (3 Layers)
                </button>
              </div>

              <button
                type="button"
                onClick={() => setInterferenceOn((v) => !v)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  interferenceOn
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                EMI Noise: {interferenceOn ? 'ON' : 'OFF'}
              </button>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCat(c.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      selectedCat === c.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              {/* Interactive Distance Slider (100m Limit) */}
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-500">Length:</span>
                <input
                  type="range"
                  min={20}
                  max={140}
                  step={10}
                  value={distanceM}
                  onChange={(e) => setDistanceM(Number(e.target.value))}
                  className="h-1.5 w-24 cursor-pointer accent-indigo-600"
                />
                <span
                  className={`font-mono font-bold ${
                    exceedsDistance ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                >
                  {distanceM}m
                </span>
              </div>
            </>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            (activeTab === 'shielding' && shieldType === 'utp' && interferenceOn) ||
            (activeTab === 'categories' && exceedsDistance)
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              (activeTab === 'shielding' && shieldType === 'utp' && interferenceOn) ||
              (activeTab === 'categories' && exceedsDistance)
                ? 'bg-rose-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {activeTab === 'shielding' ? (
              /* TAB 1: CABLE CROSS-SECTION (UTP vs STP) */
              <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
                {/* External EMI Noise Waves when ON */}
                {interferenceOn && (
                  <g>
                    <path
                      d="M 42 75 Q 68 62 94 75 T 146 75"
                      fill="none"
                      stroke="#e11d48"
                      strokeWidth="2.5"
                      strokeDasharray="4 3"
                    />
                    <path
                      d="M 42 125 Q 68 112 94 125 T 146 125"
                      fill="none"
                      stroke="#e11d48"
                      strokeWidth="2.5"
                      strokeDasharray="4 3"
                    />
                    <path
                      d="M 42 175 Q 68 162 94 175 T 146 175"
                      fill="none"
                      stroke="#e11d48"
                      strokeWidth="2.5"
                      strokeDasharray="4 3"
                    />
                    <text x="94" y="52" textAnchor="middle" className="fill-rose-600 text-[10px] font-bold">
                      External EMI Noise
                    </text>
                  </g>
                )}

                {/* Cable Cross-Section Center (275, 125) */}
                {/* Layer 3 / Outer Jacket (Above all pairs) */}
                <circle
                  cx="275"
                  cy="125"
                  r="96"
                  fill={shieldType === 'stp' ? '#e2e8f0' : '#f1f5f9'}
                  stroke={shieldType === 'stp' ? '#475569' : '#64748b'}
                  strokeWidth="8"
                  className="transition-all duration-500"
                />

                {/* 4 Wire Pairs arranged in 4 quadrants */}
                {[
                  { cx: 242, cy: 92, color: PAIR_COLORS[0] },
                  { cx: 308, cy: 92, color: PAIR_COLORS[1] },
                  { cx: 242, cy: 158, color: PAIR_COLORS[2] },
                  { cx: 308, cy: 158, color: PAIR_COLORS[3] },
                ].map((pair, idx) => (
                  <g key={idx}>
                    {/* Per-Pair Metallic Shield (STP Only) */}
                    {shieldType === 'stp' && (
                      <circle
                        cx={pair.cx}
                        cy={pair.cy}
                        r="28"
                        fill="#cbd5e1"
                        stroke="#10b981"
                        strokeWidth="2.5"
                        strokeDasharray="4 2"
                      />
                    )}

                    {/* Wire 1 (Solid Color) */}
                    <circle
                      cx={pair.cx - 10}
                      cy={pair.cy}
                      r="10"
                      fill={pair.color.primary}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <circle cx={pair.cx - 10} cy={pair.cy} r="4" fill="#d97706" />

                    {/* Wire 2 (Striped / Light Color) */}
                    <circle
                      cx={pair.cx + 10}
                      cy={pair.cy}
                      r="10"
                      fill={pair.color.stripe}
                      stroke={pair.color.primary}
                      strokeWidth="1.5"
                    />
                    <circle cx={pair.cx + 10} cy={pair.cy} r="4" fill="#d97706" />
                  </g>
                ))}

                {/* Right Side Layer Breakdown Callouts */}
                <g transform="translate(410, 38)">
                  <rect width="225" height="174" rx="12" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
                  <text x="16" y="26" className="fill-slate-900 text-xs font-bold">
                    {shieldType === 'stp' ? 'STP: 3 Insulation Layers' : 'UTP: 2 Insulation Layers'}
                  </text>

                  {/* Layer 1 */}
                  <g transform="translate(16, 42)">
                    <rect width="193" height="32" rx="6" fill="#ffffff" stroke="#cbd5e1" />
                    <text x="10" y="20" className="fill-slate-800 text-[10px] font-semibold">
                      1. Above each thin copper wire ✓
                    </text>
                  </g>

                  {/* Layer 2 (STP Only) */}
                  <g transform="translate(16, 84)">
                    <rect
                      width="193"
                      height="32"
                      rx="6"
                      fill={shieldType === 'stp' ? '#ecfdf5' : '#fff1f2'}
                      stroke={shieldType === 'stp' ? '#10b981' : '#fda4af'}
                    />
                    <text
                      x="10"
                      y="20"
                      className={`text-[10px] font-bold ${
                        shieldType === 'stp' ? 'fill-emerald-800' : 'fill-rose-600'
                      }`}
                    >
                      {shieldType === 'stp'
                        ? '2. Foil shield above each pair ✓'
                        : '2. Per-pair shield: NONE ✕'}
                    </text>
                  </g>

                  {/* Layer 3 */}
                  <g transform="translate(16, 126)">
                    <rect width="193" height="32" rx="6" fill="#ffffff" stroke="#cbd5e1" />
                    <text x="10" y="20" className="fill-slate-800 text-[10px] font-semibold">
                      {shieldType === 'stp'
                        ? '3. Outer jacket above all pairs ✓'
                        : '2. Outer jacket above all pairs ✓'}
                    </text>
                  </g>
                </g>
              </svg>
            ) : (
              /* TAB 2: TWIST RATE PER INCH (CAT 3, 5, 5e, 6) */
              <svg viewBox="0 0 660 215" className="h-auto w-full select-none">
                {/* 1-Inch Ruler Guide */}
                <line x1="70" y1="28" x2="590" y2="28" stroke="#94a3b8" strokeWidth="1.5" />
                <line x1="70" y1="22" x2="70" y2="34" stroke="#94a3b8" strokeWidth="1.5" />
                <line x1="590" y1="22" x2="590" y2="34" stroke="#94a3b8" strokeWidth="1.5" />
                <rect x="255" y="16" width="150" height="22" rx="5" fill="#eef2ff" />
                <text x="330" y="30" textAnchor="middle" className="fill-indigo-700 font-mono text-[10px] font-bold">
                  1 Inch · {activeCat.twists} Twists
                </text>

                {/* Pair 1 (Orange / Orange-White) */}
                <path
                  d={buildTwistPath(activeCat.twists, 0, 82)}
                  fill="none"
                  stroke="#f97316"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d={buildTwistPath(activeCat.twists, Math.PI, 82)}
                  fill="none"
                  stroke="#fdba74"
                  strokeWidth="4"
                  strokeDasharray="8 4"
                  strokeLinecap="round"
                />

                {/* Optional Plastic Separator / Improved Insulation (Cat 5e / Cat 6) */}
                {activeCat.hasSeparator && (
                  <g>
                    <line
                      x1="70"
                      y1="115"
                      x2="590"
                      y2="115"
                      stroke="#10b981"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                    />
                    <rect x="225" y="104" width="210" height="20" rx="4" fill="#ecfdf5" stroke="#10b981" />
                    <text x="330" y="117" textAnchor="middle" className="fill-emerald-800 text-[9px] font-bold">
                      {activeCat.id === 'cat6'
                        ? 'Improved Insulation / Spline'
                        : 'Pairs Twisted Around Each Other'}
                    </text>
                  </g>
                )}

                {/* Pair 2 (Blue / Blue-White) */}
                <path
                  d={buildTwistPath(activeCat.twists, 0.4, 148)}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d={buildTwistPath(activeCat.twists, Math.PI + 0.4, 148)}
                  fill="none"
                  stroke="#93c5fd"
                  strokeWidth="4"
                  strokeDasharray="8 4"
                  strokeLinecap="round"
                />

                {/* Distance Limit Status Bar */}
                <g transform="translate(70, 180)">
                  <rect width="520" height="24" rx="6" fill={exceedsDistance ? '#fff1f2' : '#f8fafc'} stroke={exceedsDistance ? '#e11d48' : '#cbd5e1'} />
                  <text
                    x="260"
                    y="15"
                    textAnchor="middle"
                    className={`font-mono text-[10px] font-bold ${
                      exceedsDistance ? 'fill-rose-700' : 'fill-slate-700'
                    }`}
                  >
                    {exceedsDistance
                      ? `Cable Run: ${distanceM}m — EXCEEDS 100m MAX LIMIT ✕`
                      : `Cable Run: ${distanceM}m / 100m Max · Up to 1 Gbps ✓`}
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Limitations & Quick Specs Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Construction
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            8 Wires (4 Color-Coded Pairs)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Max Distance
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-indigo-700">
            100 Metres
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Max Speed
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-emerald-700">
            1 Gbps
          </div>
        </div>
      </div>
    </div>
  );
}
