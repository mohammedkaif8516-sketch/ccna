'use client';

import React, { useState } from 'react';

type IpMode = 'ipv4' | 'ipv6';

interface Ipv4Preset {
  id: string;
  label: string;
  octets: [number, number, number, number];
  netOctets: number; // e.g., 3 for 192.168.1 | 1
}

const IPV4_PRESETS: Ipv4Preset[] = [
  { id: 'lan', label: '192.168.1.1', octets: [192, 168, 1, 1], netOctets: 3 },
  { id: 'dns', label: '8.8.8.8', octets: [8, 8, 8, 8], netOctets: 3 },
  { id: 'corp', label: '10.20.30.4', octets: [10, 20, 30, 4], netOctets: 1 },
];

const IPV6_FIELDS = ['AD12', '1306', '1034', '0000', '1111', '2222', '3333', '4444'];

function to8BitBinary(n: number): string {
  return n.toString(2).padStart(8, '0');
}

export default function Ipv4VsIpv6BasicsVisual() {
  const [ipMode, setIpMode] = useState<IpMode>('ipv4');
  const [presetIdx, setPresetIdx] = useState<number>(0);
  const [selectedOctet, setSelectedOctet] = useState<number>(0);
  const [selectedField, setSelectedField] = useState<number>(0);

  const preset = IPV4_PRESETS[presetIdx];

  const getCaption = (): string => {
    if (ipMode === 'ipv4') {
      const val = preset.octets[selectedOctet];
      const side = selectedOctet < preset.netOctets ? 'Network side' : 'Host side';
      return `IPv4 Octet ${selectedOctet + 1} (${side}): decimal ${val} = binary ${to8BitBinary(val)} (8 bits).`;
    }
    const field = IPV6_FIELDS[selectedField];
    const side = selectedField < 4 ? 'Network side' : 'Host side';
    return `IPv6 Field ${selectedField + 1}/8 (${side}): hex ${field} = 16 bits (4 hex digits).`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              IP Addressing · L3
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              IPv4 vs. IPv6 Basics &amp; Memory Units
            </h3>
          </div>

          {/* Why IPv6 Exists Toggle: 32-bit (~4B) vs 128-bit (2^128) */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setIpMode('ipv4')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                ipMode === 'ipv4'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              IPv4 (32-Bit · ~4B)
            </button>
            <button
              type="button"
              onClick={() => setIpMode('ipv6')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                ipMode === 'ipv6'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              IPv6 (128-Bit · 2¹²⁸)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {ipMode === 'ipv4' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500">Example IP:</span>
              {IPV4_PRESETS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPresetIdx(idx);
                    setSelectedOctet(idx === 1 ? 0 : 3);
                  }}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                    presetIdx === idx
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700">
                IPv6: 8 Hex Fields (16 bits each)
              </span>
              <span className="text-slate-400">vs.</span>
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                MAC: 6 Hex Fields (48 bits total)
              </span>
            </div>
          )}

          <span className="font-mono text-[11px] font-semibold text-slate-500">
            1 Byte = 8 bits
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            ipMode === 'ipv4'
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              ipMode === 'ipv4' ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Interactive Anatomy Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {ipMode === 'ipv4' ? (
              /* IPv4: NETWORK SIDE VS HOST SIDE + 8-BIT OCTET BINARY */
              <svg viewBox="0 0 660 230" className="h-auto w-full select-none">
                {/* Network Side Bracket (Left) */}
                <rect
                  x="36"
                  y="16"
                  width={preset.netOctets * 145 - 10}
                  height="112"
                  rx="12"
                  fill="#eef2ff"
                  stroke="#4f46e5"
                  strokeWidth="2"
                />
                <text
                  x={36 + (preset.netOctets * 145 - 10) / 2}
                  y="35"
                  textAnchor="middle"
                  className="fill-indigo-700 text-[10px] font-bold uppercase tracking-wide"
                >
                  Network Side
                </text>

                {/* Host Side Bracket (Right) */}
                <rect
                  x={36 + preset.netOctets * 145}
                  y="16"
                  width={(4 - preset.netOctets) * 145 - 10}
                  height="112"
                  rx="12"
                  fill="#ecfdf5"
                  stroke="#10b981"
                  strokeWidth="2"
                />
                <text
                  x={
                    36 +
                    preset.netOctets * 145 +
                    ((4 - preset.netOctets) * 145 - 10) / 2
                  }
                  y="35"
                  textAnchor="middle"
                  className="fill-emerald-700 text-[10px] font-bold uppercase tracking-wide"
                >
                  Host Side
                </text>

                {/* 4 Clickable Octet Cards */}
                {preset.octets.map((octetVal, idx) => {
                  const x = 44 + idx * 145;
                  const isNet = idx < preset.netOctets;
                  const isSelected = selectedOctet === idx;

                  return (
                    <g
                      key={idx}
                      transform={`translate(${x}, 46)`}
                      onClick={() => setSelectedOctet(idx)}
                      className="cursor-pointer"
                    >
                      <rect
                        width="124"
                        height="70"
                        rx="9"
                        fill="#ffffff"
                        stroke={
                          isSelected
                            ? '#0f172a'
                            : isNet
                            ? '#818cf8'
                            : '#34d399'
                        }
                        strokeWidth={isSelected ? '2.5' : '1.5'}
                      />
                      <text
                        x="62"
                        y="26"
                        textAnchor="middle"
                        className="fill-slate-900 font-mono text-lg font-bold"
                      >
                        {octetVal}
                      </text>
                      <text
                        x="62"
                        y="44"
                        textAnchor="middle"
                        className="fill-slate-500 font-mono text-[9.5px] font-semibold"
                      >
                        {to8BitBinary(octetVal)}
                      </text>
                      <text
                        x="62"
                        y="60"
                        textAnchor="middle"
                        className={`text-[8.5px] font-bold ${
                          isNet ? 'fill-indigo-600' : 'fill-emerald-700'
                        }`}
                      >
                        Octet {idx + 1} · 8 bits
                      </text>

                      {/* Dot Separator */}
                      {idx < 3 && (
                        <circle cx="134" cy="36" r="3.5" fill="#475569" />
                      )}
                    </g>
                  );
                })}

                {/* Bottom Selected Octet Bit-Weight Inspector */}
                <g transform="translate(36, 146)">
                  <rect
                    width="570"
                    height="68"
                    rx="10"
                    fill="#f8fafc"
                    stroke="#e2e8f0"
                    strokeWidth="1.5"
                  />
                  <text x="16" y="22" className="fill-slate-700 text-[10px] font-bold">
                    Octet {selectedOctet + 1} ({preset.octets[selectedOctet]}) = 1 Byte (8 Bits):
                  </text>

                  {[128, 64, 32, 16, 8, 4, 2, 1].map((weight, bitIdx) => {
                    const bitChar = to8BitBinary(preset.octets[selectedOctet])[bitIdx];
                    const isOne = bitChar === '1';
                    const bx = 250 + bitIdx * 38;
                    return (
                      <g key={weight} transform={`translate(${bx}, 12)`}>
                        <rect
                          width="32"
                          height="44"
                          rx="6"
                          fill={isOne ? '#4f46e5' : '#ffffff'}
                          stroke={isOne ? '#4f46e5' : '#cbd5e1'}
                        />
                        <text
                          x="16"
                          y="16"
                          textAnchor="middle"
                          className={`font-mono text-[8.5px] ${
                            isOne ? 'fill-indigo-200' : 'fill-slate-400'
                          }`}
                        >
                          {weight}
                        </text>
                        <text
                          x="16"
                          y="34"
                          textAnchor="middle"
                          className={`font-mono text-xs font-bold ${
                            isOne ? 'fill-white' : 'fill-slate-600'
                          }`}
                        >
                          {bitChar}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            ) : (
              /* IPv6: 8 HEXADECIMAL FIELDS (128-BIT) */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                {/* Network Side (First 4 Fields = 64 bits) */}
                <rect
                  x="16"
                  y="16"
                  width="308"
                  height="112"
                  rx="12"
                  fill="#eef2ff"
                  stroke="#4f46e5"
                  strokeWidth="2"
                />
                <text x="170" y="34" textAnchor="middle" className="fill-indigo-700 text-[10px] font-bold uppercase">
                  Network Side (64 Bits)
                </text>

                {/* Host Side (Last 4 Fields = 64 bits) */}
                <rect
                  x="336"
                  y="16"
                  width="308"
                  height="112"
                  rx="12"
                  fill="#ecfdf5"
                  stroke="#10b981"
                  strokeWidth="2"
                />
                <text x="490" y="34" textAnchor="middle" className="fill-emerald-700 text-[10px] font-bold uppercase">
                  Host Side (64 Bits)
                </text>

                {/* 8 Clickable 16-Bit Hex Fields */}
                {IPV6_FIELDS.map((field, idx) => {
                  const x = idx < 4 ? 22 + idx * 75 : 342 + (idx - 4) * 75;
                  const isNet = idx < 4;
                  const isSelected = selectedField === idx;

                  return (
                    <g
                      key={idx}
                      transform={`translate(${x}, 46)`}
                      onClick={() => setSelectedField(idx)}
                      className="cursor-pointer"
                    >
                      <rect
                        width="66"
                        height="70"
                        rx="8"
                        fill="#ffffff"
                        stroke={
                          isSelected
                            ? '#0f172a'
                            : isNet
                            ? '#818cf8'
                            : '#34d399'
                        }
                        strokeWidth={isSelected ? '2.5' : '1.5'}
                      />
                      <text
                        x="33"
                        y="29"
                        textAnchor="middle"
                        className="fill-slate-900 font-mono text-xs font-bold"
                      >
                        {field}
                      </text>
                      <text
                        x="33"
                        y="46"
                        textAnchor="middle"
                        className="fill-slate-500 font-mono text-[8.5px]"
                      >
                        16 bits
                      </text>
                      <text
                        x="33"
                        y="60"
                        textAnchor="middle"
                        className={`text-[8px] font-bold ${
                          isNet ? 'fill-indigo-600' : 'fill-emerald-700'
                        }`}
                      >
                        Field {idx + 1}
                      </text>
                      {idx < 7 && idx !== 3 && (
                        <text x="70.5" y="34" textAnchor="middle" className="fill-slate-500 font-mono text-xs font-bold">
                          :
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Bottom IPv6 vs MAC Field Comparison Bar */}
                <g transform="translate(16, 146)">
                  <rect width="628" height="64" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
                  <text x="20" y="26" className="fill-slate-900 text-xs font-bold">
                    Selected Field {selectedField + 1}: {IPV6_FIELDS[selectedField]} (Hexadecimal · 16 bits)
                  </text>
                  <text x="20" y="46" className="fill-slate-500 text-[10.5px]">
                    8 fields × 16 bits = 128 bits (2¹²⁸ addresses) · Compare: MAC address has 6 fields (48 bits)
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Memory Units & Size Comparison Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            IPv4 Address
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-amber-700">
            32 bits (4 Octets) · ~4B IPs
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            IPv6 Address
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-emerald-700">
            128 bits (8 Hex Fields) · 2¹²⁸
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Memory Unit
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-indigo-700">
            1 Byte = 8 bits (1 Octet)
          </div>
        </div>
      </div>
    </div>
  );
}
