'use client';

import React, { useState } from 'react';

type DevicePair = 'diff' | 'same';
type CableType = 'straight' | 'crossover';

interface WireRow {
  pin: number;
  side1: string;
  side2Straight: string;
  side2Cross: string;
  color1: string;
  color2Cross: string;
  crossed: boolean;
}

const WIRES: WireRow[] = [
  { pin: 1, side1: 'Orange White', side2Straight: 'Orange White', side2Cross: 'Green White', color1: '#fb923c', color2Cross: '#4ade80', crossed: true },
  { pin: 2, side1: 'Orange', side2Straight: 'Orange', side2Cross: 'Green', color1: '#ea580c', color2Cross: '#16a34a', crossed: true },
  { pin: 3, side1: 'Green White', side2Straight: 'Green White', side2Cross: 'Orange White', color1: '#4ade80', color2Cross: '#fb923c', crossed: true },
  { pin: 4, side1: 'Blue', side2Straight: 'Blue', side2Cross: 'Blue', color1: '#2563eb', color2Cross: '#2563eb', crossed: false },
  { pin: 5, side1: 'Blue White', side2Straight: 'Blue White', side2Cross: 'Blue White', color1: '#93c5fd', color2Cross: '#93c5fd', crossed: false },
  { pin: 6, side1: 'Green', side2Straight: 'Green', side2Cross: 'Orange', color1: '#16a34a', color2Cross: '#ea580c', crossed: true },
  { pin: 7, side1: 'Brown White', side2Straight: 'Brown White', side2Cross: 'Brown White', color1: '#d97706', color2Cross: '#d97706', crossed: false },
  { pin: 8, side1: 'Brown', side2Straight: 'Brown', side2Cross: 'Brown', color1: '#92400e', color2Cross: '#92400e', crossed: false },
];

export default function CablingTypesVisual() {
  const [devicePair, setDevicePair] = useState<DevicePair>('same');
  const [cableType, setCableType] = useState<CableType>('straight');
  const [autoMdix, setAutoMdix] = useState<boolean>(false);

  // Link logic:
  // Different devices (Switch <-> PC): Straight works; Crossover fails unless Auto MDI-X
  // Same devices (Switch <-> Switch): Crossover works; Straight fails unless Auto MDI-X
  const naturalMatch =
    (devicePair === 'diff' && cableType === 'straight') ||
    (devicePair === 'same' && cableType === 'crossover');

  const linkUp = naturalMatch || autoMdix;
  const fixedByMdix = !naturalMatch && autoMdix;

  const leftLabel = 'Switch 1';
  const rightLabel = devicePair === 'diff' ? 'PC' : 'Switch 2';

  const getCaption = (): string => {
    if (fixedByMdix) {
      return `Auto MDI-X active: modern devices auto-flip TX/RX pins so ${cableType} works!`;
    }
    if (linkUp) {
      return cableType === 'straight'
        ? 'Link UP: Straight-Through connects different device types (Switch ↔ PC) cleanly.'
        : 'Link UP: Crossover swaps Pins 1↔3 and 2↔6 so same-type devices align TX to RX.';
    }
    return devicePair === 'same'
      ? 'Link DOWN: Straight-Through on Switch ↔ Switch connects TX to TX—use Crossover or Auto MDI-X.'
      : 'Link DOWN: Crossover on Switch ↔ PC misaligns TX/RX—use Straight-Through or Auto MDI-X.';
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
              Straight-Through, Crossover &amp; Auto MDI-X
            </h3>
          </div>

          {/* Auto MDI-X Toggle (Modern Solution) */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setAutoMdix(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !autoMdix
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Legacy (No MDI-X)
            </button>
            <button
              type="button"
              onClick={() => setAutoMdix(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                autoMdix
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Auto MDI-X ON
            </button>
          </div>
        </div>

        {/* Device Pair & Cable Selectors */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Devices:</span>
            <button
              type="button"
              onClick={() => setDevicePair('diff')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                devicePair === 'diff'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Different (Switch ↔ PC)
            </button>
            <button
              type="button"
              onClick={() => setDevicePair('same')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                devicePair === 'same'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Same (Switch ↔ Switch)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Cable:</span>
            <button
              type="button"
              onClick={() => setCableType('straight')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                cableType === 'straight'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Straight-Through
            </button>
            <button
              type="button"
              onClick={() => setCableType('crossover')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                cableType === 'crossover'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Crossover
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            linkUp
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              linkUp ? 'bg-emerald-500' : 'animate-pulse bg-rose-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Pin-to-Pin Wiring SVG Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 270" className="h-auto w-full select-none">
              {/* Left Device Box */}
              <g transform="translate(20, 22)">
                <rect
                  width="135"
                  height="226"
                  rx="12"
                  fill="#eef2ff"
                  stroke="#4f46e5"
                  strokeWidth="2"
                />
                <text x="67" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {leftLabel}
                </text>
                <text x="67" y="40" textAnchor="middle" className="fill-indigo-600 font-mono text-[9px] font-semibold">
                  Side 1 (568B)
                </text>
              </g>

              {/* Right Device Box */}
              <g transform="translate(505, 22)">
                <rect
                  width="135"
                  height="226"
                  rx="12"
                  fill={linkUp ? '#ecfdf5' : '#fff1f2'}
                  stroke={linkUp ? '#10b981' : '#e11d48'}
                  strokeWidth="2"
                  className="transition-all duration-500"
                />
                <text x="67" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {rightLabel}
                </text>
                <text
                  x="67"
                  y="40"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-semibold ${
                    fixedByMdix ? 'fill-emerald-700' : 'fill-slate-500'
                  }`}
                >
                  {fixedByMdix ? 'Auto MDI-X Flip ✓' : 'Side 2'}
                </text>
              </g>

              {/* 8 Pin Wires (y = 76 + idx * 22) */}
              {WIRES.map((w, idx) => {
                const yLeft = 76 + idx * 22;
                // In Crossover: Pin 1->3, 2->6, 3->1, 6->2; others straight
                const targetPin =
                  cableType === 'straight'
                    ? w.pin
                    : w.pin === 1
                    ? 3
                    : w.pin === 2
                    ? 6
                    : w.pin === 3
                    ? 1
                    : w.pin === 6
                    ? 2
                    : w.pin;
                const yRight = 76 + (targetPin - 1) * 22;
                const isData = w.crossed;

                return (
                  <g key={w.pin}>
                    {/* Left Pin Pill */}
                    <rect
                      x="118"
                      y={yLeft - 8}
                      width="37"
                      height="16"
                      rx="3"
                      fill={isData ? '#4f46e5' : '#e2e8f0'}
                    />
                    <text
                      x="136"
                      y={yLeft + 3}
                      textAnchor="middle"
                      className={`font-mono text-[8.5px] font-bold ${
                        isData ? 'fill-white' : 'fill-slate-600'
                      }`}
                    >
                      P{w.pin}
                    </text>

                    {/* Wire Path */}
                    <path
                      d={`M 155 ${yLeft} C 265 ${yLeft}, 395 ${yRight}, 505 ${yRight}`}
                      fill="none"
                      stroke={w.color1}
                      strokeWidth={isData ? '3' : '1.6'}
                      opacity={isData ? 1 : 0.35}
                      className="transition-all duration-700"
                    />

                    {/* Right Pin Pill */}
                    <rect
                      x="505"
                      y={yLeft - 8}
                      width="37"
                      height="16"
                      rx="3"
                      fill={isData ? (linkUp ? '#10b981' : '#e11d48') : '#e2e8f0'}
                    />
                    <text
                      x="523"
                      y={yLeft + 3}
                      textAnchor="middle"
                      className={`font-mono text-[8.5px] font-bold ${
                        isData ? 'fill-white' : 'fill-slate-600'
                      }`}
                    >
                      P{w.pin}
                    </text>
                  </g>
                );
              })}

              {/* Center Status Badge */}
              <g transform="translate(248, 12)">
                <rect
                  width="164"
                  height="26"
                  rx="6"
                  fill={linkUp ? '#10b981' : '#e11d48'}
                />
                <text x="82" y="16" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                  {fixedByMdix
                    ? 'LINK UP (AUTO MDI-X) ✓'
                    : linkUp
                    ? 'LINK UP · TX → RX ✓'
                    : 'LINK DOWN · TX ↔ TX ✕'}
                </text>
              </g>

              {/* Bottom Wire Note */}
              <text x="330" y="258" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-semibold">
                {cableType === 'straight'
                  ? 'Straight-Through: Pins 1–8 map 1-to-1 on both ends'
                  : 'Crossover: Pins 1↔3 and 2↔6 cross; Pins 4, 5, 7, 8 stay straight'}
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Quick Reference Cards */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-600">
            Straight-Through
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Different Devices
          </div>
          <div className="text-[10.5px] text-slate-500">
            Switch ↔ PC, Switch ↔ Router, Router ↔ Firewall
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-600">
            Crossover
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Same Devices
          </div>
          <div className="text-[10.5px] text-slate-500">
            Switch ↔ Switch, Router ↔ Router (Pins 1↔3, 2↔6)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Auto MDI-X
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Automatic Pin Detection
          </div>
          <div className="text-[10.5px] text-slate-500">
            Modern devices auto-adjust TX/RX for either cable
          </div>
        </div>
      </div>
    </div>
  );
}
