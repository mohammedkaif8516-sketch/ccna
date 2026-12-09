'use client';

import React, { useState, useEffect } from 'react';

type FiberMode = 'single' | 'multi';
type TransceiverId = 'sfp' | 'sfp-plus' | 'qsfp';

interface TransceiverMeta {
  id: TransceiverId;
  name: string;
  full: string;
  speed: string;
}

const TRANSCEIVERS: TransceiverMeta[] = [
  { id: 'sfp', name: 'SFP', full: 'Small Form-factor Pluggable', speed: '1 Gbps' },
  { id: 'sfp-plus', name: 'SFP+', full: 'Enhanced SFP', speed: '10 Gbps' },
  { id: 'qsfp', name: 'QSFP', full: 'Quad SFP', speed: '100 Gbps' },
];

export default function FiberOpticCablesVisual() {
  const [fiberEnabled, setFiberEnabled] = useState<boolean>(true);
  const [fiberMode, setFiberMode] = useState<FiberMode>('single');
  const [transceiver, setTransceiver] = useState<TransceiverId>('sfp-plus');
  const [pulseTick, setPulseTick] = useState<number>(0);

  const activeXcvr = TRANSCEIVERS.find((t) => t.id === transceiver) ?? TRANSCEIVERS[1];

  // Calm light pulse animation
  useEffect(() => {
    if (!fiberEnabled) return;
    const timer = setInterval(() => {
      setPulseTick((t) => (t + 1) % 2);
    }, 1500);
    return () => clearInterval(timer);
  }, [fiberEnabled, fiberMode]);

  const getCaption = (): string => {
    if (!fiberEnabled) {
      return 'Copper Limit: Twisted pair stops at 100m—cannot connect distant cities or countries.';
    }
    if (fiberMode === 'single') {
      return `Single-Mode: Small glass core carries 1 light ray over 40–100 km via ${activeXcvr.name} (${activeXcvr.speed}).`;
    }
    return `Multi-Mode: Larger glass core carries multiple light rays over shorter LAN/WAN links (${activeXcvr.name}).`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Cabling · Fiber
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Fiber Optic Cables &amp; Transceivers
            </h3>
          </div>

          {/* Why Fiber Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setFiberEnabled(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !fiberEnabled
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Copper (100m Max)
            </button>
            <button
              type="button"
              onClick={() => setFiberEnabled(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                fiberEnabled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Fiber Optic (Light)
            </button>
          </div>
        </div>

        {/* Fiber Mode & Transceiver Controls */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 transition-opacity ${
            fiberEnabled ? 'opacity-100' : 'pointer-events-none opacity-40'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFiberMode('single')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                fiberMode === 'single'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Single-Mode (Long KM)
            </button>
            <button
              type="button"
              onClick={() => setFiberMode('multi')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                fiberMode === 'multi'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Multi-Mode (LAN / WAN)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">
              Transceiver:
            </span>
            {TRANSCEIVERS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTransceiver(t.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  transceiver === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !fiberEnabled
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !fiberEnabled ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Device -> Transceiver -> Glass Core -> Transceiver -> Device */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
              {/* Left Switch / Device */}
              <g transform="translate(16, 62)">
                <rect width="108" height="100" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                <text x="54" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Switch A
                </text>
                <text x="54" y="54" textAnchor="middle" className="fill-indigo-600 font-mono text-[9.5px] font-semibold">
                  Digital 0 / 1
                </text>
                <text x="54" y="76" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {fiberEnabled ? 'TX + RX Port' : 'RJ-45 Copper'}
                </text>
              </g>

              {/* Left Transceiver Module (Plugged into Switch A) */}
              {fiberEnabled && (
                <g transform="translate(124, 78)">
                  <rect width="74" height="68" rx="6" fill="#0f172a" stroke="#4f46e5" strokeWidth="2" />
                  <text x="37" y="25" textAnchor="middle" className="fill-emerald-300 font-mono text-[10px] font-bold">
                    {activeXcvr.name}
                  </text>
                  <text x="37" y="42" textAnchor="middle" className="fill-slate-300 text-[8.5px]">
                    Bits → Light
                  </text>
                  <text x="37" y="57" textAnchor="middle" className="fill-indigo-300 font-mono text-[8.5px] font-bold">
                    {activeXcvr.speed}
                  </text>
                </g>
              )}

              {/* Center Cable / Glass Core */}
              {!fiberEnabled ? (
                <g>
                  <line
                    x1="124"
                    y1="112"
                    x2="345"
                    y2="112"
                    stroke="#d97706"
                    strokeWidth="6"
                  />
                  <line
                    x1="345"
                    y1="112"
                    x2="536"
                    y2="112"
                    stroke="#e11d48"
                    strokeWidth="4"
                    strokeDasharray="6 5"
                  />
                  <rect x="260" y="88" width="140" height="46" rx="8" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                  <text x="330" y="108" textAnchor="middle" className="fill-rose-800 text-[10px] font-bold">
                    100m Copper Limit ✕
                  </text>
                  <text x="330" y="124" textAnchor="middle" className="fill-rose-600 text-[9px]">
                    Signal Lost Over Distance
                  </text>
                </g>
              ) : (
                <g>
                  {/* Outer Cladding */}
                  <rect
                    x="198"
                    y="62"
                    width="264"
                    height="100"
                    rx="8"
                    fill="#f1f5f9"
                    stroke="#94a3b8"
                    strokeWidth="1.5"
                  />

                  {/* Glass Core (Small for Single-mode, Large for Multi-mode) */}
                  <rect
                    x="198"
                    y={fiberMode === 'single' ? 98 : 78}
                    width="264"
                    height={fiberMode === 'single' ? 28 : 68}
                    fill={fiberMode === 'single' ? '#fef9c3' : '#e0f2fe'}
                    stroke={fiberMode === 'single' ? '#eab308' : '#0284c7'}
                    strokeWidth="2"
                    className="transition-all duration-700"
                  />

                  {/* Light Rays */}
                  {fiberMode === 'single' ? (
                    <>
                      <line
                        x1="202"
                        y1="112"
                        x2="458"
                        y2="112"
                        stroke="#eab308"
                        strokeWidth="3.5"
                      />
                      <circle
                        cx={pulseTick === 0 ? 235 : 425}
                        cy="112"
                        r="6"
                        fill="#ca8a04"
                        className="transition-all duration-1200"
                      />
                    </>
                  ) : (
                    <>
                      {/* Multiple Reflecting Light Rays */}
                      <polyline
                        points="202,112 246,82 290,142 334,82 378,142 422,82 458,112"
                        fill="none"
                        stroke="#0284c7"
                        strokeWidth="2.5"
                      />
                      <polyline
                        points="202,112 268,142 334,82 400,142 458,112"
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="2.5"
                        opacity="0.85"
                      />
                      <line
                        x1="202"
                        y1="112"
                        x2="458"
                        y2="112"
                        stroke="#10b981"
                        strokeWidth="2"
                        strokeDasharray="5 4"
                      />
                      <circle
                        cx={pulseTick === 0 ? 245 : 415}
                        cy={pulseTick === 0 ? 94 : 126}
                        r="5.5"
                        fill="#0284c7"
                        className="transition-all duration-1200"
                      />
                    </>
                  )}

                  {/* Core & Distance Label */}
                  <text x="330" y="48" textAnchor="middle" className="fill-slate-700 text-[10px] font-bold">
                    {fiberMode === 'single'
                      ? 'Small Glass Core · 1 Ray · 40–100 KM (Countries / Distant Sites)'
                      : 'Larger Glass Core · Multiple Rays · Short Distance (LAN / WAN)'}
                  </text>
                </g>
              )}

              {/* Right Transceiver Module (Plugged into Switch B) */}
              {fiberEnabled && (
                <g transform="translate(462, 78)">
                  <rect width="74" height="68" rx="6" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
                  <text x="37" y="25" textAnchor="middle" className="fill-emerald-300 font-mono text-[10px] font-bold">
                    {activeXcvr.name}
                  </text>
                  <text x="37" y="42" textAnchor="middle" className="fill-slate-300 text-[8.5px]">
                    Light → Bits
                  </text>
                  <text x="37" y="57" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                    {activeXcvr.speed}
                  </text>
                </g>
              )}

              {/* Right Switch / Device */}
              <g transform="translate(536, 62)">
                <rect
                  width="108"
                  height="100"
                  rx="10"
                  fill={fiberEnabled ? '#ecfdf5' : '#f8fafc'}
                  stroke={fiberEnabled ? '#10b981' : '#cbd5e1'}
                  strokeWidth="2"
                />
                <text x="54" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Switch B
                </text>
                <text
                  x="54"
                  y="54"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-semibold ${
                    fiberEnabled ? 'fill-emerald-700' : 'fill-rose-600'
                  }`}
                >
                  {fiberEnabled ? 'Digital 0 / 1 ✓' : 'No Signal ✕'}
                </text>
                <text x="54" y="76" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {fiberEnabled
                    ? fiberMode === 'single'
                      ? 'Remote City'
                      : 'Local LAN'
                    : 'Too Far'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Transceiver Speeds Comparison Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        {TRANSCEIVERS.map((t) => (
          <div
            key={t.id}
            onClick={() => {
              setFiberEnabled(true);
              setTransceiver(t.id);
            }}
            className={`cursor-pointer rounded-xl border px-3.5 py-2.5 shadow-sm transition-colors ${
              fiberEnabled && transceiver === t.id
                ? 'border-indigo-300 bg-indigo-50/50'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-900">{t.name}</span>
              <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700">
                {t.speed}
              </span>
            </div>
            <div className="mt-1 text-[10.5px] text-slate-500">{t.full}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
