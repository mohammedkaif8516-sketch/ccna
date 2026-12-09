'use client';

import React, { useState } from 'react';

const PRESET_ADS = [
  { label: 'AD 2000 (Pass)', value: 2000 },
  { label: 'AD 2800 (Pass)', value: 2800 },
  { label: 'AD 3000 (Tie · Fail)', value: 3000 },
  { label: 'AD 3500 (Fail)', value: 3500 },
];

export default function EigrpTerminologyVisual() {
  const [r3Ad, setR3Ad] = useState<number>(2000);

  // Successor (Best Path via R2)
  const r1ToR2Cost = 1000;
  const r2Ad = 2000;
  const bestFd = r1ToR2Cost + r2Ad; // 3000

  // Candidate Backup Path via R3
  const r1ToR3Cost = 1500;
  const r3TotalMetric = r1ToR3Cost + r3Ad;

  // Feasibility Condition: FD > AD
  const qualifiesAsFs = bestFd > r3Ad;

  const getCaption = (): string => {
    if (qualifiesAsFs) {
      return `Feasibility Condition PASSED (FD ${bestFd} > R3 AD ${r3Ad}): R3 is guaranteed loop-free and becomes a Feasible Successor (instant backup).`;
    }
    if (r3Ad === bestFd) {
      return `Feasibility Condition FAILED (FD ${bestFd} is NOT > R3 AD ${r3Ad}): a tie does not qualify—R3 cannot be a Feasible Successor.`;
    }
    return `Feasibility Condition FAILED (FD ${bestFd} < R3 AD ${r3Ad}): R3 could loop back through R1, so it is excluded as a Feasible Successor.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              EIGRP · DUAL Terms
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Successor, Feasible Successor, AD, FD &amp; Feasibility Condition
            </h3>
          </div>

          <span
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
              qualifiesAsFs
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            FD ({bestFd}) {qualifiesAsFs ? '>' : '≤'} AD ({r3Ad}) →{' '}
            {qualifiesAsFs ? 'FEASIBLE SUCCESSOR ✓' : 'NOT FEASIBLE ✕'}
          </span>
        </div>

        {/* Interactive R3 AD Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">
              Test R3 Advertised Distance (AD):
            </span>
            {PRESET_ADS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setR3Ad(p.value)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  r3Ad === p.value
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <input
              type="range"
              min={1500}
              max={4000}
              step={100}
              value={r3Ad}
              onChange={(e) => setR3Ad(Number(e.target.value))}
              className="h-1.5 w-32 cursor-pointer accent-indigo-600"
            />
            <span className="w-16 font-mono font-bold text-slate-900">AD {r3Ad}</span>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            qualifiesAsFs
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              qualifiesAsFs ? 'bg-emerald-500' : 'animate-pulse bg-rose-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: R1 -> R2 (Successor) & R3 (Candidate Backup) -> Dest */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* Top Path: R1 -> R2 -> Dest (Successor) */}
              <line x1="148" y1="98" x2="264" y2="54" stroke="#10b981" strokeWidth="4" />
              <line x1="396" y1="54" x2="512" y2="98" stroke="#10b981" strokeWidth="4" />

              {/* Cost Labels on Top Path */}
              <text x="198" y="64" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                Link: {r1ToR2Cost}
              </text>
              <text x="462" y="64" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                AD: {r2Ad}
              </text>

              {/* Bottom Path: R1 -> R3 -> Dest (Candidate Feasible Successor) */}
              <line
                x1="148"
                y1="146"
                x2="264"
                y2="190"
                stroke={qualifiesAsFs ? '#4f46e5' : '#e11d48'}
                strokeWidth={qualifiesAsFs ? '3.5' : '2.5'}
                strokeDasharray={qualifiesAsFs ? '6 4' : '4 4'}
                className="transition-all duration-500"
              />
              <line
                x1="396"
                y1="190"
                x2="512"
                y2="146"
                stroke={qualifiesAsFs ? '#4f46e5' : '#e11d48'}
                strokeWidth={qualifiesAsFs ? '3.5' : '2.5'}
                strokeDasharray={qualifiesAsFs ? '6 4' : '4 4'}
                className="transition-all duration-500"
              />

              {/* Cost Labels on Bottom Path */}
              <text x="198" y="186" textAnchor="middle" className="fill-slate-600 font-mono text-[9.5px] font-bold">
                Link: {r1ToR3Cost}
              </text>
              <text
                x="462"
                y="186"
                textAnchor="middle"
                className={`font-mono text-[9.5px] font-bold ${
                  qualifiesAsFs ? 'fill-indigo-700' : 'fill-rose-700'
                }`}
              >
                AD: {r3Ad}
              </text>

              {/* R1 (Evaluating Router — Left) */}
              <g transform="translate(24, 78)">
                <rect width="124" height="88" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
                <text x="62" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R1 (Local)
                </text>
                <text x="62" y="45" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Best Path Metric:
                </text>
                <rect x="14" y="54" width="96" height="22" rx="5" fill="#10b981" />
                <text x="62" y="68" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  FD = {bestFd}
                </text>
              </g>

              {/* R2 (Successor — Top Center) */}
              <g transform="translate(264, 18)">
                <rect width="132" height="72" rx="11" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.4" />
                <text x="66" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R2 · Successor
                </text>
                <text x="66" y="39" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px] font-bold">
                  AD: {r2Ad} · Total: {bestFd}
                </text>
                <rect x="16" y="47" width="100" height="17" rx="4" fill="#10b981" />
                <text x="66" y="58.5" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  BEST PATH ✓
                </text>
              </g>

              {/* R3 (Candidate Backup — Bottom Center) */}
              <g transform="translate(264, 154)">
                <rect
                  width="132"
                  height="72"
                  rx="11"
                  fill={qualifiesAsFs ? '#eef2ff' : '#fff1f2'}
                  stroke={qualifiesAsFs ? '#4f46e5' : '#e11d48'}
                  strokeWidth="2.4"
                  className="transition-all duration-500"
                />
                <text x="66" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R3 · Backup?
                </text>
                <text
                  x="66"
                  y="39"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${
                    qualifiesAsFs ? 'fill-indigo-700' : 'fill-rose-700'
                  }`}
                >
                  AD: {r3Ad} · Total: {r3TotalMetric}
                </text>
                <rect
                  x="10"
                  y="47"
                  width="112"
                  height="17"
                  rx="4"
                  fill={qualifiesAsFs ? '#4f46e5' : '#e11d48'}
                />
                <text x="66" y="58.5" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  {qualifiesAsFs ? 'FEASIBLE SUCCESSOR ✓' : 'REJECTED (FD ≤ AD) ✕'}
                </text>
              </g>

              {/* Center Feasibility Formula Pill */}
              <g transform="translate(230, 108)">
                <rect
                  width="200"
                  height="28"
                  rx="14"
                  fill={qualifiesAsFs ? '#ecfdf5' : '#fff1f2'}
                  stroke={qualifiesAsFs ? '#10b981' : '#e11d48'}
                  strokeWidth="1.6"
                />
                <text
                  x="100"
                  y="17.5"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    qualifiesAsFs ? 'fill-emerald-800' : 'fill-rose-800'
                  }`}
                >
                  Rule: FD ({bestFd}) &gt; AD ({r3Ad}) ?{' '}
                  {qualifiesAsFs ? 'YES ✓' : 'NO ✕'}
                </text>
              </g>

              {/* Destination Network (Right) */}
              <g transform="translate(512, 78)">
                <rect width="124" height="88" rx="12" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
                <text x="62" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Destination
                </text>
                <text x="62" y="48" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                  192.168.40.0/24
                </text>
                <text x="62" y="68" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  Remote Network
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* 4-Term Quick Reference Grid */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            term: 'Successor',
            val: 'Best Path (R2)',
            desc: 'Lowest total metric; installed in the Routing Table.',
            tone: 'emerald',
          },
          {
            term: 'Feasible Successor',
            val: qualifiesAsFs ? 'Backup Ready (R3)' : 'None (R3 Failed)',
            desc: 'Loop-free backup stored in the Topology Table.',
            tone: qualifiesAsFs ? 'indigo' : 'rose',
          },
          {
            term: 'Advertised Distance (AD)',
            val: `R2: ${r2Ad} · R3: ${r3Ad}`,
            desc: 'Metric to destination as advertised by the neighbor.',
            tone: 'amber',
          },
          {
            term: 'Feasible Distance (FD)',
            val: `FD = ${bestFd}`,
            desc: 'R1’s own calculated total metric for the best path.',
            tone: 'emerald',
          },
        ].map((item) => (
          <div
            key={item.term}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm"
          >
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {item.term}
            </div>
            <div
              className={`mt-0.5 font-mono text-xs font-bold ${
                item.tone === 'emerald'
                  ? 'text-emerald-700'
                  : item.tone === 'indigo'
                  ? 'text-indigo-700'
                  : item.tone === 'rose'
                  ? 'text-rose-700'
                  : 'text-amber-700'
              }`}
            >
              {item.val}
            </div>
            <div className="mt-0.5 text-[10.5px] text-slate-500">{item.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
