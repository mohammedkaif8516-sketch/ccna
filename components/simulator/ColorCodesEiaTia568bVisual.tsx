'use client';

import React, { useState } from 'react';

interface PinSpec {
  pin: number;
  color: string;
  fill: string;
  stripe?: string;
  role: 'TX+' | 'TX-' | 'RX+' | 'RX-' | 'Unused';
  used: boolean;
}

const PINS_568B: PinSpec[] = [
  { pin: 1, color: 'Orange White', fill: '#fed7aa', stripe: '#f97316', role: 'TX+', used: true },
  { pin: 2, color: 'Orange', fill: '#f97316', role: 'TX-', used: true },
  { pin: 3, color: 'Green White', fill: '#bbf7d0', stripe: '#16a34a', role: 'RX+', used: true },
  { pin: 4, color: 'Blue', fill: '#2563eb', role: 'Unused', used: false },
  { pin: 5, color: 'Blue White', fill: '#bfdbfe', stripe: '#2563eb', role: 'Unused', used: false },
  { pin: 6, color: 'Green', fill: '#16a34a', role: 'RX-', used: true },
  { pin: 7, color: 'Brown White', fill: '#fde68a', stripe: '#92400e', role: 'Unused', used: false },
  { pin: 8, color: 'Brown', fill: '#92400e', role: 'Unused', used: false },
];

export default function ColorCodesEiaTia568bVisual() {
  const [standardOn, setStandardOn] = useState<boolean>(true);
  const [highlightDataOnly, setHighlightDataOnly] = useState<boolean>(false);
  const [selectedPin, setSelectedPin] = useState<number>(1);

  const activePin = PINS_568B.find((p) => p.pin === selectedPin) ?? PINS_568B[0];

  const getCaption = (): string => {
    if (!standardOn) {
      return 'No Color Standard: mismatched pin crimping breaks TX/RX alignment—link stays DOWN.';
    }
    if (highlightDataOnly) {
      return 'Only 4 of 8 wires carry Ethernet data: Pins 1–2 (TX) and Pins 3 & 6 (RX).';
    }
    return `Pin ${activePin.pin} (${activePin.color}): ${
      activePin.used ? `Active ${activePin.role} data wire.` : 'Not used for standard Ethernet data.'
    }`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Cabling · RJ-45
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              EIA/TIA-568B Color Codes &amp; Crimping
            </h3>
          </div>

          {/* Why It Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setStandardOn(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !standardOn
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Random Crimping
            </button>
            <button
              type="button"
              onClick={() => setStandardOn(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                standardOn
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EIA/TIA-568B
            </button>
          </div>
        </div>

        {/* Filter & Pin Controls */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 transition-opacity ${
            standardOn ? 'opacity-100' : 'pointer-events-none opacity-40'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1">
            {PINS_568B.map((p) => (
              <button
                key={p.pin}
                type="button"
                onClick={() => {
                  setHighlightDataOnly(false);
                  setSelectedPin(p.pin);
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  selectedPin === p.pin && !highlightDataOnly
                    ? 'bg-slate-900 text-white'
                    : p.used
                    ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                P{p.pin}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setHighlightDataOnly((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              highlightDataOnly
                ? 'border-indigo-300 bg-indigo-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {highlightDataOnly ? 'Showing 4 Data Pins (TX/RX)' : 'Highlight 4 Data Pins'}
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !standardOn
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !standardOn ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: RJ-45 Connector & 8-Wire Pinout SVG */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* RJ-45 Connector Housing */}
              <rect
                x="110"
                y="18"
                width="440"
                height="112"
                rx="14"
                fill={standardOn ? '#f8fafc' : '#fff1f2'}
                stroke={standardOn ? '#64748b' : '#e11d48'}
                strokeWidth="2.5"
              />
              <text
                x="330"
                y="38"
                textAnchor="middle"
                className={`text-[10px] font-bold uppercase tracking-wide ${
                  standardOn ? 'fill-slate-500' : 'fill-rose-600'
                }`}
              >
                {standardOn
                  ? 'RJ-45 Connector (Crimped to EIA/TIA-568B)'
                  : 'Mismatched Crimping — TX/RX Misaligned ✕'}
              </text>

              {/* 8 Gold Pins + Color-Coded Wires */}
              {PINS_568B.map((p, idx) => {
                // In non-standard mode, scramble wire colors visually
                const displayPin = standardOn
                  ? p
                  : PINS_568B[(idx * 3 + 2) % PINS_568B.length];
                const x = 148 + idx * 52;
                const isSelected = standardOn && !highlightDataOnly && selectedPin === p.pin;
                const isDimmed = standardOn && highlightDataOnly && !p.used;

                return (
                  <g
                    key={p.pin}
                    onClick={() => {
                      if (!standardOn) return;
                      setHighlightDataOnly(false);
                      setSelectedPin(p.pin);
                    }}
                    className={standardOn ? 'cursor-pointer' : ''}
                    style={{ opacity: isDimmed ? 0.25 : 1 }}
                  >
                    {/* Gold Contact Pin */}
                    <rect
                      x={x - 10}
                      y="50"
                      width="20"
                      height="32"
                      rx="3"
                      fill="#f59e0b"
                      stroke={isSelected ? '#4f46e5' : '#b45309'}
                      strokeWidth={isSelected ? '2.5' : '1.2'}
                    />
                    <text
                      x={x}
                      y="70"
                      textAnchor="middle"
                      className="fill-white font-mono text-[10px] font-bold"
                    >
                      {p.pin}
                    </text>

                    {/* Insulated Wire running down from Pin */}
                    <rect
                      x={x - 7}
                      y="82"
                      width="14"
                      height="96"
                      rx="3"
                      fill={displayPin.fill}
                      stroke={displayPin.stripe ?? displayPin.fill}
                      strokeWidth={displayPin.stripe ? '2.5' : '1'}
                      strokeDasharray={displayPin.stripe ? '6 4' : undefined}
                    />

                    {/* Role Badge (TX / RX / Unused) */}
                    <rect
                      x={x - 20}
                      y="186"
                      width="40"
                      height="20"
                      rx="4"
                      fill={
                        !standardOn
                          ? '#ffe4e6'
                          : p.role.startsWith('TX')
                          ? '#eef2ff'
                          : p.role.startsWith('RX')
                          ? '#ecfdf5'
                          : '#f1f5f9'
                      }
                      stroke={
                        !standardOn
                          ? '#e11d48'
                          : p.role.startsWith('TX')
                          ? '#4f46e5'
                          : p.role.startsWith('RX')
                          ? '#10b981'
                          : '#cbd5e1'
                      }
                    />
                    <text
                      x={x}
                      y="199"
                      textAnchor="middle"
                      className={`font-mono text-[9px] font-bold ${
                        !standardOn
                          ? 'fill-rose-700'
                          : p.role.startsWith('TX')
                          ? 'fill-indigo-700'
                          : p.role.startsWith('RX')
                          ? 'fill-emerald-700'
                          : 'fill-slate-400'
                      }`}
                    >
                      {!standardOn ? 'ERR' : p.role}
                    </text>
                  </g>
                );
              })}

              {/* Cable Outer Jacket at Bottom */}
              <rect x="260" y="216" width="140" height="24" rx="6" fill="#334155" />
              <text x="330" y="231" textAnchor="middle" className="fill-slate-200 font-mono text-[9.5px] font-bold">
                4 Pairs (8 Wires)
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Compact Pinout Reference Grid */}
      <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
        {PINS_568B.map((p) => (
          <div
            key={p.pin}
            onClick={() => {
              setStandardOn(true);
              setHighlightDataOnly(false);
              setSelectedPin(p.pin);
            }}
            className={`cursor-pointer rounded-lg border px-3 py-2 text-xs transition-colors ${
              standardOn && selectedPin === p.pin && !highlightDataOnly
                ? 'border-indigo-400 bg-indigo-50/60'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-slate-900">Pin {p.pin}</span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                  p.role.startsWith('TX')
                    ? 'bg-indigo-100 text-indigo-700'
                    : p.role.startsWith('RX')
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {p.role}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border"
                style={{
                  backgroundColor: p.fill,
                  borderColor: p.stripe ?? p.fill,
                }}
              />
              <span>{p.color}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
