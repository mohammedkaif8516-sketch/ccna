'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabMode = 'spf' | 'areas';

export default function OspfFundamentalsVisual() {
  const [tab, setTab] = useState<TabMode>('spf');
  const [step, setStep] = useState<number>(0); // 0..3
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleTabChange = (next: TabMode) => {
    setTab(next);
    setStep(0);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1450);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const getCaption = (): string => {
    if (tab === 'spf') {
      if (step === 0) {
        return 'OSPF Link-State: routers flood LSAs over IP Protocol 89 (Multicast 224.0.0.5 / 224.0.0.6) to build a shared LSDB.';
      }
      if (step === 1) {
        return 'SPF Step 1 (Root R1): R1 places itself as root of the Shortest Path Tree (cost = 0).';
      }
      if (step === 2) {
        return 'SPF Step 2 (Cumulative Cost): R1 → R2 → R4 costs 10 + 10 = 20, while R1 → R3 → R4 costs 50 + 10 = 60.';
      }
      return 'SPF Step 3 (Dijkstra Tree): R1 picks the lowest cumulative cost path (20 via R2) to reach 10.4.0.0/24.';
    }

    if (step === 0) {
      return 'Multi-Area OSPF: divides a large network into areas to shrink LSDB size and limit SPF recalculations.';
    }
    if (step === 1) {
      return 'Area 0 (Backbone): central transit area; all non-backbone areas must connect directly or via a virtual link to Area 0.';
    }
    if (step === 2) {
      return 'ABR (Area Border Router): connects Area 0 to Area 1 or Area 2 and summarizes/advertises inter-area routes.';
    }
    return 'Localized Convergence: a link flap in Area 1 stays contained to Area 1 without flooding the entire AS.';
  };

  const topPathActive = tab === 'spf' && step >= 2;

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSPF · Link-State
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              OSPF Fundamentals: SPF (Dijkstra), Areas &amp; Protocol 89
            </h3>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleTabChange('spf')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'spf'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              SPF / Dijkstra Tree
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('areas')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'areas'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Areas &amp; ABRs
            </button>
          </div>
        </div>

        {/* Playback & Info Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            IP Protocol 89 · AD 110 · Metric: Cost (Ref BW / BW) · Open Standard
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (step >= maxStep) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Run Sim'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStep((s) => (s < maxStep ? s + 1 : 0));
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Step ({step}/{maxStep})
            </button>
            <button
              type="button"
              onClick={resetSim}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            step === maxStep
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              step === maxStep ? 'bg-emerald-500' : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {tab === 'spf' ? (
              /* TAB 1: DIJKSTRA / SPF SHORTEST PATH TREE */
              <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
                {/* Top Path: R1 -> R2 (cost 10) -> R4 (cost 10) = Total 20 */}
                <line
                  x1="138"
                  y1="96"
                  x2="262"
                  y2="48"
                  stroke={topPathActive ? '#10b981' : '#94a3b8'}
                  strokeWidth={topPathActive ? '4' : '2.5'}
                />
                <line
                  x1="374"
                  y1="48"
                  x2="498"
                  y2="96"
                  stroke={topPathActive ? '#10b981' : '#94a3b8'}
                  strokeWidth={topPathActive ? '4' : '2.5'}
                />

                {/* Bottom Path: R1 -> R3 (cost 50) -> R4 (cost 10) = Total 60 */}
                <line
                  x1="138"
                  y1="134"
                  x2="262"
                  y2="182"
                  stroke="#cbd5e1"
                  strokeWidth="2.5"
                  strokeDasharray="5 4"
                />
                <line
                  x1="374"
                  y1="182"
                  x2="498"
                  y2="134"
                  stroke="#cbd5e1"
                  strokeWidth="2.5"
                  strokeDasharray="5 4"
                />

                {/* Cost Badges */}
                <g transform="translate(154, 46)">
                  <rect width="74" height="20" rx="5" fill="#ecfdf5" stroke="#10b981" />
                  <text x="37" y="13" textAnchor="middle" className="fill-emerald-800 font-mono text-[8.5px] font-bold">
                    Cost: 10
                  </text>
                </g>
                <g transform="translate(408, 46)">
                  <rect width="74" height="20" rx="5" fill="#ecfdf5" stroke="#10b981" />
                  <text x="37" y="13" textAnchor="middle" className="fill-emerald-800 font-mono text-[8.5px] font-bold">
                    Cost: 10
                  </text>
                </g>
                <g transform="translate(154, 164)">
                  <rect width="74" height="20" rx="5" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="37" y="13" textAnchor="middle" className="fill-slate-600 font-mono text-[8.5px] font-bold">
                    Cost: 50
                  </text>
                </g>
                <g transform="translate(408, 164)">
                  <rect width="74" height="20" rx="5" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="37" y="13" textAnchor="middle" className="fill-slate-600 font-mono text-[8.5px] font-bold">
                    Cost: 10
                  </text>
                </g>

                {/* R1 Root */}
                <g transform="translate(24, 78)">
                  <rect
                    width="114"
                    height="76"
                    rx="12"
                    fill={step >= 1 ? '#eef2ff' : '#f8fafc'}
                    stroke="#4f46e5"
                    strokeWidth="2.4"
                  />
                  <text x="57" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    R1 (SPF Root)
                  </text>
                  <text x="57" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">
                    Cum Cost: 0
                  </text>
                  <text x="57" y="62" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    LSDB → SPF Tree
                  </text>
                </g>

                {/* R2 (Top) */}
                <g transform="translate(262, 22)">
                  <rect
                    width="112"
                    height="52"
                    rx="10"
                    fill={topPathActive ? '#ecfdf5' : '#ffffff'}
                    stroke={topPathActive ? '#10b981' : '#94a3b8'}
                    strokeWidth="2"
                  />
                  <text x="56" y="21" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    R2 (Cum: 10)
                  </text>
                  <text x="56" y="38" textAnchor="middle" className="fill-emerald-700 font-mono text-[8.5px] font-bold">
                    {topPathActive ? 'SELECTED ✓' : 'Fast Link'}
                  </text>
                </g>

                {/* R3 (Bottom) */}
                <g transform="translate(262, 160)">
                  <rect width="112" height="52" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.6" />
                  <text x="56" y="21" textAnchor="middle" className="fill-slate-700 font-mono text-xs font-bold">
                    R3 (Cum: 50)
                  </text>
                  <text x="56" y="38" textAnchor="middle" className="fill-slate-400 font-mono text-[8.5px]">
                    Higher Cost (60)
                  </text>
                </g>

                {/* R4 Destination */}
                <g transform="translate(498, 78)">
                  <rect
                    width="138"
                    height="76"
                    rx="12"
                    fill={step === 3 ? '#ecfdf5' : '#f8fafc'}
                    stroke={step === 3 ? '#10b981' : '#64748b'}
                    strokeWidth="2.2"
                  />
                  <text x="69" y="25" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    R4 · 10.4.0.0/24
                  </text>
                  <text x="69" y="44" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                    Best Cost: 20
                  </text>
                  <text x="69" y="62" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    via R2 (beats 60)
                  </text>
                </g>
              </svg>
            ) : (
              /* TAB 2: MULTI-AREA OSPF (AREA 1 <-> ABR1 <-> AREA 0 <-> ABR2 <-> AREA 2) */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                {/* Area 1 Box (Left) */}
                <rect
                  x="16"
                  y="24"
                  width="164"
                  height="174"
                  rx="14"
                  fill={step === 3 ? '#fffbeb' : '#f8fafc'}
                  stroke={step === 3 ? '#d97706' : '#94a3b8'}
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <text x="98" y="46" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Area 1 (Branch)
                </text>
                <g transform="translate(48, 86)">
                  <rect width="100" height="54" rx="9" fill="#ffffff" stroke="#64748b" strokeWidth="1.8" />
                  <text x="50" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">R1</text>
                  <text x="50" y="39" textAnchor="middle" className="fill-slate-500 text-[8.5px]">Internal Router</text>
                </g>

                {/* Area 0 Backbone Box (Center) */}
                <rect
                  x="234"
                  y="24"
                  width="192"
                  height="174"
                  rx="14"
                  fill={step >= 1 ? '#eef2ff' : '#f8fafc'}
                  stroke={step >= 1 ? '#4f46e5' : '#94a3b8'}
                  strokeWidth="2.4"
                />
                <text x="330" y="46" textAnchor="middle" className="fill-indigo-900 text-xs font-bold">
                  Area 0 (Backbone)
                </text>

                {/* ABR1 & ABR2 */}
                <g transform="translate(154, 86)">
                  <rect
                    width="104"
                    height="54"
                    rx="9"
                    fill={step >= 2 ? '#ecfdf5' : '#ffffff'}
                    stroke={step >= 2 ? '#10b981' : '#4f46e5'}
                    strokeWidth="2.2"
                  />
                  <text x="52" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">ABR1</text>
                  <text x="52" y="39" textAnchor="middle" className="fill-emerald-700 font-mono text-[8px] font-bold">Area 1 ↔ Area 0</text>
                </g>

                <g transform="translate(402, 86)">
                  <rect
                    width="104"
                    height="54"
                    rx="9"
                    fill={step >= 2 ? '#ecfdf5' : '#ffffff'}
                    stroke={step >= 2 ? '#10b981' : '#4f46e5'}
                    strokeWidth="2.2"
                  />
                  <text x="52" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">ABR2</text>
                  <text x="52" y="39" textAnchor="middle" className="fill-emerald-700 font-mono text-[8px] font-bold">Area 0 ↔ Area 2</text>
                </g>

                {/* Area 2 Box (Right) */}
                <rect
                  x="480"
                  y="24"
                  width="164"
                  height="174"
                  rx="14"
                  fill="#f8fafc"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <text x="562" y="46" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Area 2 (Remote)
                </text>
                <g transform="translate(512, 86)">
                  <rect width="100" height="54" rx="9" fill="#ffffff" stroke="#64748b" strokeWidth="1.8" />
                  <text x="50" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">R4</text>
                  <text x="50" y="39" textAnchor="middle" className="fill-slate-500 text-[8.5px]">Internal Router</text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Protocol #', val: '89 (IP)' },
          { label: 'Algorithm', val: 'SPF (Dijkstra)' },
          { label: 'Backbone', val: 'Area 0 (Required)' },
          { label: 'Default AD', val: '110' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center shadow-sm"
          >
            <div className="text-[9.5px] font-semibold uppercase tracking-wide text-slate-400">
              {item.label}
            </div>
            <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">{item.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
