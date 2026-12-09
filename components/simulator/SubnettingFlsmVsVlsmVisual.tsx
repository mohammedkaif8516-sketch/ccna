'use client';

import React, { useState } from 'react';

type SubnetMode = 'flsm' | 'vlsm';

interface VlsmSubnet {
  id: string;
  name: string;
  needHosts: number;
  prefix: number;
  blockSize: number;
  usable: number;
  wasted: number;
  color: string;
  stroke: string;
}

const VLSM_SUBNETS: VlsmSubnet[] = [
  { id: 's1', name: 'LAN A', needHosts: 50, prefix: 26, blockSize: 64, usable: 62, wasted: 12, color: '#eef2ff', stroke: '#4f46e5' },
  { id: 's2', name: 'LAN B', needHosts: 25, prefix: 27, blockSize: 32, usable: 30, wasted: 5, color: '#ecfdf5', stroke: '#10b981' },
  { id: 's3', name: 'LAN C', needHosts: 10, prefix: 28, blockSize: 16, usable: 14, wasted: 4, color: '#f0f9ff', stroke: '#0284c7' },
  { id: 's4', name: 'WAN Link', needHosts: 2, prefix: 30, blockSize: 4, usable: 2, wasted: 0, color: '#fffbeb', stroke: '#d97706' },
];

function prefixToMask(prefix: number): string {
  const octets: number[] = [];
  for (let i = 0; i < 4; i++) {
    const bitsInOctet = Math.max(0, Math.min(8, prefix - i * 8));
    const val = bitsInOctet === 0 ? 0 : 256 - Math.pow(2, 8 - bitsInOctet);
    octets.push(val);
  }
  return octets.join('.');
}

export default function SubnettingFlsmVsVlsmVisual() {
  const [mode, setMode] = useState<SubnetMode>('flsm');
  const [flsmPrefix, setFlsmPrefix] = useState<number>(25); // /25 = 255.255.255.128, 2 blocks of 128
  const [selectedVlsmId, setSelectedVlsmId] = useState<string>('s1');

  const hostBits = 32 - flsmPrefix;
  const totalAddrsPerBlock = Math.pow(2, hostBits);
  const usablePerBlock = Math.max(0, totalAddrsPerBlock - 2);
  const numFlsmBlocks = Math.min(8, Math.pow(2, Math.max(0, flsmPrefix - 24)));

  // Total hosts needed in VLSM demo = 50 + 25 + 10 + 2 = 87; FLSM /26 gives 4 blocks of 62 (248 usable, 161 wasted)
  const flsmFourBlockWaste = 4 * 62 - 87; // 161 wasted vs VLSM 21 wasted
  const vlsmTotalWaste = VLSM_SUBNETS.reduce((acc, s) => acc + s.wasted, 0);

  const activeVlsm = VLSM_SUBNETS.find((s) => s.id === selectedVlsmId) ?? VLSM_SUBNETS[0];

  const getCaption = (): string => {
    if (mode === 'flsm') {
      return `FLSM /${flsmPrefix} (${prefixToMask(flsmPrefix)}): equal blocks of ${totalAddrsPerBlock} IPs (${usablePerBlock} usable each)—wastes IPs on small subnets.`;
    }
    return `VLSM (${activeVlsm.name}): /${activeVlsm.prefix} (${prefixToMask(activeVlsm.prefix)}) gives ${activeVlsm.usable} usable IPs for ${activeVlsm.needHosts} hosts (only ${activeVlsm.wasted} wasted).`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Subnetting
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Subnetting Concepts: FLSM vs. VLSM
            </h3>
          </div>

          {/* FLSM vs VLSM Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('flsm')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'flsm'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              FLSM (Equal Size)
            </button>
            <button
              type="button"
              onClick={() => setMode('vlsm')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'vlsm'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              VLSM (Matched to Need)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {mode === 'flsm' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500">Class C Prefix:</span>
              {[25, 26, 27, 28].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setFlsmPrefix(p)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                    flsmPrefix === p
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  /{p} ({Math.pow(2, 32 - p)})
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500">Inspect Subnet:</span>
              {VLSM_SUBNETS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedVlsmId(s.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    selectedVlsmId === s.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {s.name} ({s.needHosts} hosts)
                </button>
              ))}
            </div>
          )}

          <span className="font-mono text-[11px] font-semibold text-indigo-700">
            Mask: {mode === 'flsm' ? prefixToMask(flsmPrefix) : prefixToMask(activeVlsm.prefix)}
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            mode === 'flsm'
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              mode === 'flsm' ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {mode === 'flsm' ? (
              /* FLSM: EQUAL-SIZED BLOCKS + 128-64-32-16-8-4-2-1 BIT BAR */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                <text x="20" y="24" className="fill-slate-800 text-xs font-bold">
                  FLSM Equal Blocks: /{flsmPrefix} → {numFlsmBlocks} Equal Blocks of {totalAddrsPerBlock} Addresses Each
                </text>

                {/* Equal Subnet Blocks */}
                {Array.from({ length: numFlsmBlocks }).map((_, idx) => {
                  const totalW = 620;
                  const gap = 8;
                  const bw = (totalW - gap * (numFlsmBlocks - 1)) / numFlsmBlocks;
                  const bx = 20 + idx * (bw + gap);
                  return (
                    <g key={idx} transform={`translate(${bx}, 38)`}>
                      <rect
                        width={bw}
                        height="76"
                        rx="8"
                        fill="#fffbeb"
                        stroke="#d97706"
                        strokeWidth="2"
                      />
                      <text
                        x={bw / 2}
                        y="28"
                        textAnchor="middle"
                        className="fill-amber-950 font-mono text-xs font-bold"
                      >
                        Subnet {idx + 1}
                      </text>
                      <text
                        x={bw / 2}
                        y="46"
                        textAnchor="middle"
                        className="fill-amber-700 font-mono text-[10px] font-semibold"
                      >
                        {totalAddrsPerBlock} IPs ({usablePerBlock} usable)
                      </text>
                      <text
                        x={bw / 2}
                        y="63"
                        textAnchor="middle"
                        className="fill-slate-500 font-mono text-[9px]"
                      >
                        /{flsmPrefix}
                      </text>
                    </g>
                  );
                })}

                {/* 4th Octet Host Bits (128 64 32 16 8 4 2 1) */}
                <g transform="translate(20, 134)">
                  <rect width="620" height="76" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
                  <text x="16" y="22" className="fill-slate-600 text-[10px] font-bold uppercase">
                    4th Octet Bits (128 64 32 16 8 4 2 1) · /{flsmPrefix} = {prefixToMask(flsmPrefix)}
                  </text>

                  {[128, 64, 32, 16, 8, 4, 2, 1].map((w, bIdx) => {
                    const bitPos = 24 + bIdx + 1;
                    const isNetBit = bitPos <= flsmPrefix;
                    const bx = 16 + bIdx * 74;
                    return (
                      <g key={w} transform={`translate(${bx}, 32)`}>
                        <rect
                          width="66"
                          height="34"
                          rx="6"
                          fill={isNetBit ? '#4f46e5' : '#ecfdf5'}
                          stroke={isNetBit ? '#4f46e5' : '#10b981'}
                        />
                        <text
                          x="33"
                          y="14"
                          textAnchor="middle"
                          className={`font-mono text-[8.5px] font-bold ${
                            isNetBit ? 'fill-indigo-100' : 'fill-emerald-800'
                          }`}
                        >
                          {isNetBit ? 'NET (1)' : 'HOST (0)'}
                        </text>
                        <text
                          x="33"
                          y="27"
                          textAnchor="middle"
                          className={`font-mono text-[10px] font-bold ${
                            isNetBit ? 'fill-white' : 'fill-emerald-700'
                          }`}
                        >
                          {w}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            ) : (
              /* VLSM: VARIABLE-SIZED BLOCKS MATCHED TO ACTUAL HOST NEEDS */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                <text x="20" y="24" className="fill-slate-800 text-xs font-bold">
                  VLSM Variable Blocks: Sized to Actual Host Need (50, 25, 10, 2 Hosts)
                </text>

                {/* Proportional Variable Subnet Blocks (Total width = 620 for 64+32+16+4 = 116 block sum) */}
                {(() => {
                  const totalSum = VLSM_SUBNETS.reduce((a, b) => a + b.blockSize, 0);
                  let curX = 20;
                  return VLSM_SUBNETS.map((s) => {
                    const w = Math.max(82, Math.round((s.blockSize / totalSum) * 610));
                    const x = curX;
                    curX += w + 3.3;
                    const isSelected = s.id === selectedVlsmId;
                    return (
                      <g
                        key={s.id}
                        transform={`translate(${x}, 40)`}
                        onClick={() => setSelectedVlsmId(s.id)}
                        className="cursor-pointer"
                      >
                        <rect
                          width={w}
                          height="94"
                          rx="8"
                          fill={s.color}
                          stroke={isSelected ? '#0f172a' : s.stroke}
                          strokeWidth={isSelected ? '2.8' : '1.8'}
                        />
                        <text
                          x={w / 2}
                          y="24"
                          textAnchor="middle"
                          className="fill-slate-900 text-xs font-bold"
                        >
                          {s.name} (/{s.prefix})
                        </text>
                        <text
                          x={w / 2}
                          y="44"
                          textAnchor="middle"
                          className="fill-slate-700 font-mono text-[10px] font-bold"
                        >
                          Need {s.needHosts} · {s.usable} Usable
                        </text>
                        <text
                          x={w / 2}
                          y="62"
                          textAnchor="middle"
                          className="fill-slate-500 font-mono text-[9.5px]"
                        >
                          Block: {s.blockSize}
                        </text>
                        <text
                          x={w / 2}
                          y="80"
                          textAnchor="middle"
                          className="fill-emerald-700 font-mono text-[9px] font-bold"
                        >
                          Waste: {s.wasted} IPs
                        </text>
                      </g>
                    );
                  });
                })()}

                {/* Waste Comparison Bar (Bottom) */}
                <g transform="translate(20, 152)">
                  <rect width="620" height="56" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
                  <text x="18" y="24" className="fill-slate-900 text-xs font-bold">
                    Address Efficiency: VLSM wastes only{' '}
                    <tspan className="font-mono text-emerald-700">{vlsmTotalWaste} usable IPs</tspan> vs. FLSM /26
                    wasting <tspan className="font-mono text-rose-600">{flsmFourBlockWaste} usable IPs</tspan>
                  </text>
                  <text x="18" y="43" className="fill-slate-500 text-[10px]">
                    Class boundaries: Class A = N|H|H|H (/8) · Class B = N|N|H|H (/16) · Class C = N|N|N|H (/24)
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Powers-of-Two Host Bits Quick Strip */}
      <div className="grid w-full grid-cols-4 gap-2 sm:grid-cols-8">
        {[
          { bits: '1b', addrs: '2', c: '/31' },
          { bits: '2b', addrs: '4', c: '/30' },
          { bits: '3b', addrs: '8', c: '/29' },
          { bits: '4b', addrs: '16', c: '/28' },
          { bits: '5b', addrs: '32', c: '/27' },
          { bits: '6b', addrs: '64', c: '/26' },
          { bits: '7b', addrs: '128', c: '/25' },
          { bits: '8b', addrs: '256', c: '/24' },
        ].map((item) => (
          <div
            key={item.c}
            className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-center shadow-sm"
          >
            <div className="font-mono text-xs font-bold text-indigo-700">{item.c}</div>
            <div className="font-mono text-[10.5px] font-semibold text-slate-800">{item.addrs} IPs</div>
            <div className="text-[9px] text-slate-400">{item.bits} host</div>
          </div>
        ))}
      </div>
    </div>
  );
}
