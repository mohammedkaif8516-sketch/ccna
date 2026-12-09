'use client';

import React, { useState } from 'react';

type LayerId = 'copper' | 'rubber' | 'mesh' | 'plastic';

interface LayerMeta {
  id: LayerId;
  num: string;
  label: string;
  role: string;
  caption: string;
}

const LAYERS: LayerMeta[] = [
  {
    id: 'copper',
    num: 'Core',
    label: 'Thick Copper Wire',
    role: 'Carries the signal',
    caption: 'Thick Copper Core: central conductor that carries the electrical signal.',
  },
  {
    id: 'rubber',
    num: 'Layer 1',
    label: 'Synthetic Rubber Insulation',
    role: 'Separates core from mesh',
    caption: 'Layer 1 (Synthetic Rubber): insulates and spaces the thick copper core.',
  },
  {
    id: 'mesh',
    num: 'Layer 2',
    label: 'Metallic Mesh Insulation',
    role: 'Blocks external interference',
    caption: 'Layer 2 (Metallic Mesh): braided metal shield blocking electromagnetic noise.',
  },
  {
    id: 'plastic',
    num: 'Layer 3',
    label: 'Plastic Insulation',
    role: 'Outer physical protection',
    caption: 'Layer 3 (Plastic Jacket): tough outer sheath protecting all inner layers.',
  },
];

export default function CoaxialCablesVisual() {
  const [shieldedMode, setShieldedMode] = useState<boolean>(true);
  const [selectedLayer, setSelectedLayer] = useState<LayerId>('copper');

  const activeLayer = LAYERS.find((l) => l.id === selectedLayer) ?? LAYERS[0];

  const getCaption = (): string => {
    if (!shieldedMode) {
      return 'Unshielded Copper: external noise corrupts the signal without the 3 insulation layers.';
    }
    return activeLayer.caption;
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
              Coaxial Cable Construction &amp; Modern Use
            </h3>
          </div>

          {/* Why 3 Insulation Layers Exist Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setShieldedMode(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !shieldedMode
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bare Copper Only
            </button>
            <button
              type="button"
              onClick={() => setShieldedMode(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                shieldedMode
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3-Layer Coaxial
            </button>
          </div>
        </div>

        {/* Interactive Layer Selector Pills */}
        <div
          className={`mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 transition-opacity ${
            shieldedMode ? 'opacity-100' : 'pointer-events-none opacity-40'
          }`}
        >
          <span className="mr-1 text-[11px] font-semibold text-slate-500">
            Inspect:
          </span>
          {LAYERS.map((layer) => (
            <button
              key={layer.id}
              type="button"
              onClick={() => setSelectedLayer(layer.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                selectedLayer === layer.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {layer.num}: {layer.label.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !shieldedMode
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !shieldedMode ? 'animate-pulse bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Stepped Cutaway & Cross-Section SVG */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
              {/* External Interference Waves when Bare Copper */}
              {!shieldedMode && (
                <g>
                  <path
                    d="M 190 36 Q 230 22 270 36 T 350 36 T 430 36"
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="2.5"
                    strokeDasharray="5 4"
                  />
                  <path
                    d="M 190 198 Q 230 212 270 198 T 350 198 T 430 198"
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="2.5"
                    strokeDasharray="5 4"
                  />
                  <text x="310" y="20" textAnchor="middle" className="fill-rose-600 text-[10px] font-bold">
                    External EMI Corrupts Signal ✕
                  </text>
                </g>
              )}

              {/* LEFT: Cross-Section View (cx=105, cy=118) */}
              <text x="105" y="28" textAnchor="middle" className="fill-slate-500 text-[10px] font-bold uppercase tracking-wide">
                Cross-Section
              </text>

              {shieldedMode && (
                <>
                  {/* Layer 3: Plastic Outer Jacket */}
                  <circle
                    cx="105"
                    cy="118"
                    r="66"
                    fill={selectedLayer === 'plastic' ? '#334155' : '#475569'}
                    stroke={selectedLayer === 'plastic' ? '#4f46e5' : '#1e293b'}
                    strokeWidth={selectedLayer === 'plastic' ? '4' : '2'}
                    onClick={() => setSelectedLayer('plastic')}
                    className="cursor-pointer transition-all duration-300"
                  />
                  {/* Layer 2: Metallic Mesh */}
                  <circle
                    cx="105"
                    cy="118"
                    r="50"
                    fill={selectedLayer === 'mesh' ? '#cbd5e1' : '#94a3b8'}
                    stroke={selectedLayer === 'mesh' ? '#4f46e5' : '#64748b'}
                    strokeWidth={selectedLayer === 'mesh' ? '3.5' : '2'}
                    strokeDasharray="5 3"
                    onClick={() => setSelectedLayer('mesh')}
                    className="cursor-pointer transition-all duration-300"
                  />
                  {/* Layer 1: Synthetic Rubber */}
                  <circle
                    cx="105"
                    cy="118"
                    r="35"
                    fill={selectedLayer === 'rubber' ? '#e0e7ff' : '#f8fafc'}
                    stroke={selectedLayer === 'rubber' ? '#4f46e5' : '#cbd5e1'}
                    strokeWidth={selectedLayer === 'rubber' ? '3.5' : '1.5'}
                    onClick={() => setSelectedLayer('rubber')}
                    className="cursor-pointer transition-all duration-300"
                  />
                </>
              )}

              {/* Core: Thick Copper Wire */}
              <circle
                cx="105"
                cy="118"
                r="14"
                fill="#d97706"
                stroke={selectedLayer === 'copper' ? '#4f46e5' : '#92400e'}
                strokeWidth={selectedLayer === 'copper' ? '3.5' : '2'}
                onClick={() => setSelectedLayer('copper')}
                className="cursor-pointer transition-all duration-300"
              />

              {/* RIGHT: Stepped Cutaway View */}
              <text x="415" y="28" textAnchor="middle" className="fill-slate-500 text-[10px] font-bold uppercase tracking-wide">
                Stepped Cutaway (Click Any Layer)
              </text>

              {shieldedMode && (
                <>
                  {/* Layer 3: Plastic Insulation (Leftmost outer block) */}
                  <rect
                    x="220"
                    y="62"
                    width="125"
                    height="112"
                    rx="6"
                    fill={selectedLayer === 'plastic' ? '#334155' : '#475569'}
                    stroke={selectedLayer === 'plastic' ? '#4f46e5' : '#1e293b'}
                    strokeWidth={selectedLayer === 'plastic' ? '3' : '1.5'}
                    onClick={() => setSelectedLayer('plastic')}
                    className="cursor-pointer transition-all duration-300"
                  />
                  <text x="282" y="122" textAnchor="middle" className="fill-white text-[10px] font-bold">
                    3. Plastic
                  </text>

                  {/* Layer 2: Metallic Mesh */}
                  <rect
                    x="345"
                    y="76"
                    width="95"
                    height="84"
                    rx="4"
                    fill={selectedLayer === 'mesh' ? '#cbd5e1' : '#94a3b8'}
                    stroke={selectedLayer === 'mesh' ? '#4f46e5' : '#64748b'}
                    strokeWidth={selectedLayer === 'mesh' ? '3' : '1.5'}
                    strokeDasharray="6 3"
                    onClick={() => setSelectedLayer('mesh')}
                    className="cursor-pointer transition-all duration-300"
                  />
                  <text x="392" y="122" textAnchor="middle" className="fill-slate-900 text-[10px] font-bold">
                    2. Mesh
                  </text>

                  {/* Layer 1: Synthetic Rubber */}
                  <rect
                    x="440"
                    y="90"
                    width="90"
                    height="56"
                    rx="4"
                    fill={selectedLayer === 'rubber' ? '#e0e7ff' : '#f8fafc'}
                    stroke={selectedLayer === 'rubber' ? '#4f46e5' : '#cbd5e1'}
                    strokeWidth={selectedLayer === 'rubber' ? '3' : '1.5'}
                    onClick={() => setSelectedLayer('rubber')}
                    className="cursor-pointer transition-all duration-300"
                  />
                  <text x="485" y="122" textAnchor="middle" className="fill-slate-800 text-[10px] font-bold">
                    1. Rubber
                  </text>
                </>
              )}

              {/* Core: Thick Copper Wire */}
              <rect
                x={shieldedMode ? 530 : 220}
                y="107"
                width={shieldedMode ? 95 : 405}
                height="22"
                rx="6"
                fill="#d97706"
                stroke={selectedLayer === 'copper' ? '#4f46e5' : '#92400e'}
                strokeWidth={selectedLayer === 'copper' ? '3' : '1.5'}
                onClick={() => setSelectedLayer('copper')}
                className="cursor-pointer transition-all duration-500"
              />
              <text
                x={shieldedMode ? 577 : 422}
                y="121"
                textAnchor="middle"
                className="fill-white text-[9.5px] font-bold"
              >
                Copper Core
              </text>

              {/* Bottom Status Label */}
              <text
                x="415"
                y="214"
                textAnchor="middle"
                className={`text-[10px] font-semibold ${
                  shieldedMode ? 'fill-emerald-700' : 'fill-rose-600'
                }`}
              >
                {shieldedMode
                  ? '3 Insulation Layers Protect Signal Integrity ✓'
                  : 'No Insulation — Exposed to Noise & Damage ✕'}
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Modern Usage Context Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-600">
            Computer Networking
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            No longer used (replaced by Twisted Pair &amp; Fiber)
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Modern Use
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Widely used for Television (TV) Service
          </div>
        </div>
      </div>
    </div>
  );
}
