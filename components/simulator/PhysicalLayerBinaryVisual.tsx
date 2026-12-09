'use client';

import React, { useState, useEffect } from 'react';

type SignalMedium = 'copper' | 'fiber' | 'hub';

interface HardwareItem {
  name: string;
  role: string;
}

const L1_HARDWARE: HardwareItem[] = [
  { name: 'Cables', role: 'Carries raw signals' },
  { name: 'Consoles', role: 'Direct physical link' },
  { name: 'Transceivers', role: 'Converts signal type' },
  { name: 'Hubs', role: 'Repeats bits to all ports' },
  { name: 'CCTV Cameras', role: 'Raw physical endpoint' },
  { name: 'Auth Terminals', role: 'Physical input device' },
];

export default function PhysicalLayerBinaryVisual() {
  const [layer1On, setLayer1On] = useState<boolean>(true);
  const [medium, setMedium] = useState<SignalMedium>('copper');
  const [bits, setBits] = useState<number[]>([1, 0, 1, 1, 0, 0, 1, 0]);
  const [activeBitIdx, setActiveBitIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Calm bit-by-bit transmission animation
  useEffect(() => {
    if (!layer1On || !isPlaying) return;
    const timer = setInterval(() => {
      setActiveBitIdx((prev) => (prev + 1) % bits.length);
    }, 1200);
    return () => clearInterval(timer);
  }, [layer1On, isPlaying, bits.length]);

  const toggleBit = (idx: number) => {
    setBits((prev) => prev.map((b, i) => (i === idx ? (b === 1 ? 0 : 1) : b)));
  };

  const handleModeToggle = (enabled: boolean) => {
    setLayer1On(enabled);
    setActiveBitIdx(0);
  };

  // Build SVG polyline points for digital square-wave signal
  const buildWavePath = (): string => {
    const startX = 185;
    const stepW = 36;
    const highY = 72;
    const lowY = 128;
    const pts: string[] = [];

    bits.forEach((bit, idx) => {
      const x1 = startX + idx * stepW;
      const x2 = x1 + stepW;
      const y = bit === 1 ? highY : lowY;
      pts.push(`${x1},${y}`);
      pts.push(`${x2},${y}`);
    });
    return pts.join(' ');
  };

  const getCaption = (): string => {
    if (!layer1On) {
      return 'No Physical Layer: Frames stay trapped in memory—no medium or signal to move bits.';
    }
    if (medium === 'copper') {
      return `Sending bit ${activeBitIdx + 1}/8 (${bits[activeBitIdx]}) as electrical voltage pulses over copper cable.`;
    }
    if (medium === 'fiber') {
      return `Transceiver converts bit ${activeBitIdx + 1}/8 (${bits[activeBitIdx]}) into light pulses over fiber.`;
    }
    return `Dumb Hub repeats bit ${activeBitIdx + 1}/8 (${bits[activeBitIdx]}) blindly—zero MAC/IP intelligence.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSI Layer 1
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Physical Layer: Binary &amp; Signal Transmission
            </h3>
          </div>

          {/* Why Layer 1 Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeToggle(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !layer1On
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No Physical Link
            </button>
            <button
              type="button"
              onClick={() => handleModeToggle(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                layer1On
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Layer 1 Active
            </button>
          </div>
        </div>

        {/* Medium Selector & Playback Controls */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 transition-opacity ${
            layer1On ? 'opacity-100' : 'pointer-events-none opacity-40'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'copper', label: 'Copper Cable' },
                { id: 'fiber', label: 'Fiber Transceiver' },
                { id: 'hub', label: 'Dumb Hub' },
              ] as { id: SignalMedium; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMedium(m.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  medium === m.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveBitIdx((i) => (i + 1) % bits.length);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Step ({activeBitIdx + 1}/8)
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !layer1On
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !layer1On ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Signal & Binary Transmission Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {/* Clickable 8-Bit Binary Strip */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700">
            Click any bit to flip 0 / 1:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {bits.map((b, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toggleBit(idx)}
                className={`h-8 w-8 rounded-md font-mono text-xs font-bold transition-all ${
                  layer1On && activeBitIdx === idx
                    ? 'scale-105 bg-indigo-600 text-white ring-2 ring-indigo-300'
                    : b === 1
                    ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 205" className="h-auto w-full select-none">
              {/* Sender Box */}
              <g transform="translate(20, 48)">
                <rect width="145" height="108" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                <text x="72" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Sender NIC
                </text>
                <text x="72" y="48" textAnchor="middle" className="fill-indigo-600 text-[9.5px] font-semibold">
                  Encodes Binary
                </text>
                <rect x="20" y="62" width="105" height="26" rx="5" fill="#4f46e5" />
                <text x="72" y="79" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  TX Bit: {layer1On ? bits[activeBitIdx] : '—'}
                </text>
              </g>

              {/* Physical Medium Channel */}
              <g>
                <rect
                  x="178"
                  y="44"
                  width="304"
                  height="116"
                  rx="12"
                  fill={layer1On ? '#f8fafc' : '#fff1f2'}
                  stroke={layer1On ? '#cbd5e1' : '#e11d48'}
                  strokeWidth="1.8"
                  strokeDasharray={layer1On ? undefined : '6 5'}
                />

                {layer1On ? (
                  <>
                    {/* High (1) and Low (0) Guide Lines */}
                    <line x1="185" y1="72" x2="473" y2="72" stroke="#e2e8f0" strokeDasharray="3 3" />
                    <line x1="185" y1="128" x2="473" y2="128" stroke="#e2e8f0" strokeDasharray="3 3" />

                    {/* Signal Waveform */}
                    <polyline
                      points={buildWavePath()}
                      fill="none"
                      stroke={
                        medium === 'fiber'
                          ? '#0284c7'
                          : medium === 'hub'
                          ? '#d97706'
                          : '#4f46e5'
                      }
                      strokeWidth="3"
                      strokeLinejoin="round"
                    />

                    {/* Active Bit Pulse Marker */}
                    <circle
                      cx={185 + activeBitIdx * 36 + 18}
                      cy={bits[activeBitIdx] === 1 ? 72 : 128}
                      r="7"
                      fill="#10b981"
                      className="transition-all duration-700"
                    />

                    {/* Bit Labels under Wave */}
                    {bits.map((b, idx) => (
                      <text
                        key={idx}
                        x={185 + idx * 36 + 18}
                        y="148"
                        textAnchor="middle"
                        className={`font-mono text-[10px] font-bold ${
                          activeBitIdx === idx ? 'fill-indigo-700' : 'fill-slate-400'
                        }`}
                      >
                        {b}
                      </text>
                    ))}

                    <text x="330" y="182" textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
                      {medium === 'copper'
                        ? 'Electrical Signal (Copper Cable)'
                        : medium === 'fiber'
                        ? 'Optical Light Signal (Transceiver)'
                        : 'Dumb Hub Repeater (No Intelligence)'}
                    </text>
                  </>
                ) : (
                  <g>
                    <text x="330" y="96" textAnchor="middle" className="fill-rose-700 text-xs font-bold">
                      NO PHYSICAL MEDIUM ✕
                    </text>
                    <text x="330" y="116" textAnchor="middle" className="fill-rose-500 text-[10px]">
                      Bits cannot be transmitted or received
                    </text>
                  </g>
                )}
              </g>

              {/* Receiver Box */}
              <g transform="translate(495, 48)">
                <rect
                  width="145"
                  height="108"
                  rx="12"
                  fill={layer1On ? '#ecfdf5' : '#f8fafc'}
                  stroke={layer1On ? '#10b981' : '#cbd5e1'}
                  strokeWidth="2"
                />
                <text x="72" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Receiver NIC
                </text>
                <text x="72" y="48" textAnchor="middle" className="fill-emerald-700 text-[9.5px] font-semibold">
                  Decodes Signal
                </text>
                <rect
                  x="20"
                  y="62"
                  width="105"
                  height="26"
                  rx="5"
                  fill={layer1On ? '#10b981' : '#94a3b8'}
                />
                <text x="72" y="79" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  RX Bit: {layer1On ? bits[activeBitIdx] : '—'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Layer 1 "Dumb" Hardware Grid */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900">
            Layer 1 Hardware (No Intelligence)
          </span>
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
            PDU: Bits (0 &amp; 1)
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {L1_HARDWARE.map((hw) => (
            <div
              key={hw.name}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            >
              <div className="text-xs font-bold text-slate-900">{hw.name}</div>
              <div className="text-[10.5px] text-slate-500">{hw.role}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
