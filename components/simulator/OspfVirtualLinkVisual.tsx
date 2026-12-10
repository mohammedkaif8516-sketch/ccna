'use client';

import React, { useState, useEffect } from 'react';

export default function OspfVirtualLinkVisual() {
  const [abr1Configured, setAbr1Configured] = useState<boolean>(false);
  const [abr2Configured, setAbr2Configured] = useState<boolean>(false);
  const [step, setStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const isVirtualLinkUp = abr1Configured && abr2Configured;
  const isHalfConfigured = abr1Configured !== abr2Configured;

  const caption = isVirtualLinkUp
    ? 'Virtual Link UP across Transit Area 11 — Area 5 now reaches Area 0 and exchanges routes.'
    : isHalfConfigured
    ? 'Half-configured: Virtual Links are bidirectional — configure BOTH ABR1 and ABR2.'
    : 'Area 5 is disconnected from Area 0 — inter-area routes are blocked until a Virtual Link is added.';

  const applyPreset = (mode: 'broken' | 'fixed') => {
    if (mode === 'broken') {
      setAbr1Configured(false);
      setAbr2Configured(false);
    } else {
      setAbr1Configured(true);
      setAbr2Configured(true);
    }
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            OSPF Virtual Link
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-mono font-semibold border ${
              isVirtualLinkUp
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : isHalfConfigured
                ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isVirtualLinkUp
                  ? 'bg-emerald-500'
                  : isHalfConfigured
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
            />
            {isVirtualLinkUp
              ? 'VLINK FULL (UP)'
              : isHalfConfigured
              ? 'ONE-SIDED (DOWN)'
              : 'AREA 5 ISOLATED'}
          </span>
        </div>

        {/* Problem vs Fix Toggle */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => applyPreset('broken')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              !isVirtualLinkUp && !isHalfConfigured
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Disconnected (Problem)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('fixed')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              isVirtualLinkUp
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Virtual Link (Fixed)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            isVirtualLinkUp
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
              : isHalfConfigured
              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
              : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
          }`}
        >
          <span>{caption}</span>
          <span className="font-mono text-[11px] font-bold">Transit: Area 11</span>
        </div>

        {/* Bidirectional ABR Switches */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAbr1Configured((v) => !v)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
              abr1Configured
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            ABR1 (1.1.1.1) VLink: {abr1Configured ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => setAbr2Configured((v) => !v)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
              abr2Configured
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            ABR2 (2.2.2.2) VLink: {abr2Configured ? 'ON' : 'OFF'}
          </button>
          <span className="text-[11px] font-mono text-slate-400 ml-auto">
            Each side points to the remote ABR&apos;s Router-ID
          </span>
        </div>

        {/* SVG Topology */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[620px]">
            <svg viewBox="0 0 640 225" className="w-full h-auto select-none">
              {/* Area 0 Box */}
              <rect
                x="18"
                y="24"
                width="172"
                height="176"
                rx="14"
                fill="#ecfdf5"
                stroke="#10b981"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text x="104" y="46" textAnchor="middle" className="fill-emerald-700 text-xs font-bold">
                Area 0 (Backbone)
              </text>

              {/* Transit Area 11 Box */}
              <rect
                x="212"
                y="24"
                width="216"
                height="176"
                rx="14"
                fill="#eef2ff"
                stroke="#818cf8"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text x="320" y="46" textAnchor="middle" className="fill-indigo-700 text-xs font-bold">
                Area 11 (Transit Area)
              </text>

              {/* Disconnected Area 5 Box */}
              <rect
                x="450"
                y="24"
                width="172"
                height="176"
                rx="14"
                fill={isVirtualLinkUp ? '#ecfdf5' : '#fff1f2'}
                stroke={isVirtualLinkUp ? '#10b981' : '#f43f5e'}
                strokeWidth="2"
                strokeDasharray="6 4"
                className="transition-colors duration-700"
              />
              <text
                x="536"
                y="46"
                textAnchor="middle"
                className={`text-xs font-bold ${
                  isVirtualLinkUp ? 'fill-emerald-700' : 'fill-rose-700'
                }`}
              >
                Area 5 ({isVirtualLinkUp ? 'Connected' : 'Isolated'})
              </text>

              {/* Physical Links */}
              <line x1="92" y1="126" x2="200" y2="126" stroke="#64748b" strokeWidth="3" />
              <line x1="200" y1="126" x2="440" y2="126" stroke="#64748b" strokeWidth="3" />
              <line
                x1="440"
                y1="126"
                x2="548"
                y2="126"
                stroke={isVirtualLinkUp ? '#10b981' : '#e11d48'}
                strokeWidth="3"
                strokeDasharray={isVirtualLinkUp ? '0' : '6 5'}
              />

              {/* Logical Virtual Link Tunnel Arc */}
              <path
                d="M 200 94 Q 320 48 440 94"
                fill="none"
                stroke={
                  isVirtualLinkUp
                    ? '#10b981'
                    : isHalfConfigured
                    ? '#f59e0b'
                    : '#cbd5e1'
                }
                strokeWidth={isVirtualLinkUp ? '4' : '2.5'}
                strokeDasharray={isVirtualLinkUp ? '8 4' : '4 6'}
                className="transition-all duration-700"
              />
              <rect
                x="252"
                y="58"
                width="136"
                height="22"
                rx="6"
                fill={isVirtualLinkUp ? '#10b981' : isHalfConfigured ? '#f59e0b' : '#f1f5f9'}
              />
              <text
                x="320"
                y="73"
                textAnchor="middle"
                className={`text-[10px] font-mono font-bold ${
                  isVirtualLinkUp || isHalfConfigured ? 'fill-white' : 'fill-slate-400'
                }`}
              >
                {isVirtualLinkUp
                  ? 'VIRTUAL LINK (UP)'
                  : isHalfConfigured
                  ? 'WAITING ON PEER'
                  : 'NO VIRTUAL LINK'}
              </text>

              {/* Animated Route Packet */}
              <circle
                r="6.5"
                fill={isVirtualLinkUp ? '#10b981' : '#e11d48'}
                cx={
                  isVirtualLinkUp
                    ? step === 0
                      ? 548
                      : step === 1
                      ? 320
                      : 92
                    : step === 0
                    ? 548
                    : 472
                }
                cy={isVirtualLinkUp && step === 1 ? 72 : 126}
                style={{ transition: 'all 1400ms ease-in-out' }}
              />

              {/* R0 (Inside Area 0) */}
              <g transform="translate(86, 126)">
                <rect x="-38" y="-24" width="76" height="48" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
                <text x="0" y="-2" textAnchor="middle" className="fill-emerald-700 text-xs font-bold">R0</text>
                <text x="0" y="13" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">Area 0</text>
              </g>

              {/* ABR1 (Border of Area 0 & Area 11) */}
              <g transform="translate(200, 126)">
                <rect
                  x="-44"
                  y="-30"
                  width="88"
                  height="60"
                  rx="10"
                  fill={abr1Configured ? '#eef2ff' : '#ffffff'}
                  stroke={abr1Configured ? '#4f46e5' : '#64748b'}
                  strokeWidth="2.5"
                />
                <text x="0" y="-8" textAnchor="middle" className="fill-indigo-700 text-xs font-bold">ABR1</text>
                <text x="0" y="7" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">RID 1.1.1.1</text>
                <text
                  x="0"
                  y="21"
                  textAnchor="middle"
                  className={`text-[9px] font-mono font-bold ${
                    abr1Configured ? 'fill-emerald-600' : 'fill-slate-400'
                  }`}
                >
                  {abr1Configured ? 'VLink ON' : 'VLink OFF'}
                </text>
              </g>

              {/* ABR2 (Border of Area 11 & Area 5) */}
              <g transform="translate(440, 126)">
                <rect
                  x="-44"
                  y="-30"
                  width="88"
                  height="60"
                  rx="10"
                  fill={abr2Configured ? '#eef2ff' : '#ffffff'}
                  stroke={abr2Configured ? '#4f46e5' : '#64748b'}
                  strokeWidth="2.5"
                />
                <text x="0" y="-8" textAnchor="middle" className="fill-indigo-700 text-xs font-bold">ABR2</text>
                <text x="0" y="7" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">RID 2.2.2.2</text>
                <text
                  x="0"
                  y="21"
                  textAnchor="middle"
                  className={`text-[9px] font-mono font-bold ${
                    abr2Configured ? 'fill-emerald-600' : 'fill-slate-400'
                  }`}
                >
                  {abr2Configured ? 'VLink ON' : 'VLink OFF'}
                </text>
              </g>

              {/* R5 (Inside Area 5) */}
              <g transform="translate(554, 126)">
                <rect
                  x="-38"
                  y="-24"
                  width="76"
                  height="48"
                  rx="10"
                  fill="#ffffff"
                  stroke={isVirtualLinkUp ? '#10b981' : '#e11d48'}
                  strokeWidth="2"
                />
                <text x="0" y="-2" textAnchor="middle" className="fill-slate-800 text-xs font-bold">R5</text>
                <text
                  x="0"
                  y="13"
                  textAnchor="middle"
                  className={`text-[9px] font-mono font-semibold ${
                    isVirtualLinkUp ? 'fill-emerald-600' : 'fill-rose-600'
                  }`}
                >
                  {isVirtualLinkUp ? 'Routes OK' : 'No Routes'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Bidirectional CLI Config */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">ABR1 (1.1.1.1)</span>
            <span className="font-mono text-[10px] text-slate-400">Points to ABR2</span>
          </div>
          <div className="w-full overflow-x-auto">
            <pre className="min-w-[260px] rounded-lg bg-slate-950 p-2.5 font-mono text-[11px] text-slate-100">
{`router ospf 100
  area 11 virtual-link 2.2.2.2`}
            </pre>
          </div>
        </div>

        <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">ABR2 (2.2.2.2)</span>
            <span className="font-mono text-[10px] text-slate-400">Points to ABR1</span>
          </div>
          <div className="w-full overflow-x-auto">
            <pre className="min-w-[260px] rounded-lg bg-slate-950 p-2.5 font-mono text-[11px] text-slate-100">
{`router ospf 100
  area 11 virtual-link 1.1.1.1`}
            </pre>
          </div>
        </div>
      </div>

      {/* Verification Footer */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-300">Verify Virtual Link:</span>
        <code className="rounded bg-slate-950 px-2.5 py-1 font-mono text-[11px] text-sky-300">
          show ip ospf virtual-link
        </code>
      </div>
    </div>
  );
}
