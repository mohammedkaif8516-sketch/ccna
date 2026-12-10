'use client';

import React, { useState, useEffect } from 'react';

type ProtocolMode = 'eigrp' | 'ospf';

export default function OspfProcessIdVsEigrpAsVisual() {
  const [protocol, setProtocol] = useState<ProtocolMode>('eigrp');
  const [r2Id, setR2Id] = useState<100 | 200>(200);
  const [pulsePhase, setPulsePhase] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPulsePhase((p) => ((p + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const isOspf = protocol === 'ospf';
  const idsMatch = r2Id === 100;
  const adjacencyUp = isOspf || idsMatch;

  const caption = isOspf
    ? idsMatch
      ? 'OSPF Process IDs match (100 = 100) — Process ID is never sent in Hello packets anyway.'
      : 'OSPF Process IDs differ (100 vs 200) — still UP because Process ID is locally significant only.'
    : idsMatch
    ? 'EIGRP AS numbers match (100 = 100) — R2 accepts the Hello and forms neighborship.'
    : 'EIGRP AS numbers differ (100 vs 200) — Hello carries AS 100, so R2 drops it immediately.';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            Process ID vs AS Number
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
              adjacencyUp
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                adjacencyUp ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            {adjacencyUp ? 'ADJACENCY UP' : 'NEIGHBOR DOWN'}
          </span>
        </div>

        {/* Protocol Toggle */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setProtocol('eigrp')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              !isOspf
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            EIGRP (AS Number)
          </button>
          <button
            type="button"
            onClick={() => setProtocol('ospf')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              isOspf
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            OSPF (Process ID)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            adjacencyUp
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
          }`}
        >
          <span>{caption}</span>
          <span className="font-mono text-[11px] font-bold">
            {isOspf ? '16-bit (1–65536)' : 'Must Match'}
          </span>
        </div>

        {/* R2 Value Switch */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            R2 {isOspf ? 'Process ID' : 'AS Number'}:
          </span>
          <button
            type="button"
            onClick={() => setR2Id(200)}
            className={`rounded-md px-3 py-1 text-xs font-mono font-semibold border transition-colors ${
              r2Id === 200
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            200 (Different from R1)
          </button>
          <button
            type="button"
            onClick={() => setR2Id(100)}
            className={`rounded-md px-3 py-1 text-xs font-mono font-semibold border transition-colors ${
              r2Id === 100
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            100 (Same as R1)
          </button>
        </div>

        {/* Animated SVG */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 620 190" className="w-full h-auto select-none">
              {/* Link */}
              <line
                x1="145"
                y1="95"
                x2="475"
                y2="95"
                stroke={adjacencyUp ? '#10b981' : '#e11d48'}
                strokeWidth="3.5"
                strokeDasharray={adjacencyUp ? '0' : '8 6'}
                className="transition-colors duration-700"
              />

              {/* Animated Hello Packet */}
              <g
                style={{
                  transform: `translateX(${
                    adjacencyUp
                      ? pulsePhase === 0
                        ? 175
                        : pulsePhase === 1
                        ? 310
                        : 430
                      : pulsePhase === 0
                      ? 175
                      : 270
                  }px)`,
                  transition: 'transform 1400ms ease-in-out',
                }}
              >
                <rect
                  x="-54"
                  y="32"
                  width="108"
                  height="34"
                  rx="8"
                  fill={adjacencyUp ? '#4f46e5' : '#e11d48'}
                />
                <text
                  x="0"
                  y="46"
                  textAnchor="middle"
                  className="fill-white text-[10px] font-bold"
                >
                  {isOspf ? 'OSPF HELLO' : 'EIGRP HELLO'}
                </text>
                <text
                  x="0"
                  y="59"
                  textAnchor="middle"
                  className="fill-indigo-100 text-[9px] font-mono"
                >
                  {isOspf ? 'No Process ID' : 'Carries AS: 100'}
                </text>
              </g>

              {/* Center Status Pill */}
              <g transform="translate(310, 138)">
                <rect
                  x="-92"
                  y="-16"
                  width="184"
                  height="32"
                  rx="8"
                  fill={adjacencyUp ? '#ecfdf5' : '#fff1f2'}
                  stroke={adjacencyUp ? '#10b981' : '#e11d48'}
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  className={`text-[11px] font-mono font-bold ${
                    adjacencyUp ? 'fill-emerald-700' : 'fill-rose-700'
                  }`}
                >
                  {isOspf
                    ? 'Local Only → Ignored on Wire'
                    : idsMatch
                    ? 'AS 100 == AS 100 → Match'
                    : 'AS 100 != AS 200 → Dropped'}
                </text>
              </g>

              {/* R1 */}
              <g transform="translate(88, 95)">
                <rect
                  x="-56"
                  y="-40"
                  width="112"
                  height="80"
                  rx="12"
                  fill="#f8fafc"
                  stroke="#4f46e5"
                  strokeWidth="2.5"
                />
                <text x="0" y="-12" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">
                  R1
                </text>
                <text x="0" y="7" textAnchor="middle" className="fill-slate-700 text-[11px] font-mono font-semibold">
                  {isOspf ? 'OSPF PID 100' : 'EIGRP AS 100'}
                </text>
                <text x="0" y="24" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
                  {isOspf ? 'Area 0' : '150.10.12.1'}
                </text>
              </g>

              {/* R2 */}
              <g transform="translate(532, 95)">
                <rect
                  x="-56"
                  y="-40"
                  width="112"
                  height="80"
                  rx="12"
                  fill="#f8fafc"
                  stroke={adjacencyUp ? '#10b981' : '#e11d48'}
                  strokeWidth="2.5"
                  className="transition-colors duration-700"
                />
                <text
                  x="0"
                  y="-12"
                  textAnchor="middle"
                  className={`text-sm font-bold ${
                    adjacencyUp ? 'fill-emerald-700' : 'fill-rose-700'
                  }`}
                >
                  R2
                </text>
                <text x="0" y="7" textAnchor="middle" className="fill-slate-700 text-[11px] font-mono font-semibold">
                  {isOspf ? `OSPF PID ${r2Id}` : `EIGRP AS ${r2Id}`}
                </text>
                <text x="0" y="24" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
                  {isOspf ? 'Area 0' : '150.10.12.2'}
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Compact Comparison Table */}
        <div className="w-full overflow-x-auto">
          <table className="min-w-[500px] w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3 font-semibold">Property</th>
                <th className="py-2 px-3 font-semibold">EIGRP AS Number</th>
                <th className="py-2 pl-3 font-semibold">OSPF Process ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              <tr>
                <td className="py-2 pr-3 font-sans font-semibold text-slate-700 dark:text-slate-300">
                  Sent in Packets?
                </td>
                <td className="py-2 px-3 text-rose-600 dark:text-rose-400 font-semibold">Yes</td>
                <td className="py-2 pl-3 text-emerald-600 dark:text-emerald-400 font-semibold">No</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-sans font-semibold text-slate-700 dark:text-slate-300">
                  Must Match Neighbors?
                </td>
                <td className="py-2 px-3 text-rose-600 dark:text-rose-400 font-semibold">Yes (Required)</td>
                <td className="py-2 pl-3 text-emerald-600 dark:text-emerald-400 font-semibold">No (Local Only)</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-sans font-semibold text-slate-700 dark:text-slate-300">
                  Range
                </td>
                <td className="py-2 px-3 text-slate-600 dark:text-slate-400">1 – 65535</td>
                <td className="py-2 pl-3 text-slate-600 dark:text-slate-400">1 – 65536 (16-bit)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
