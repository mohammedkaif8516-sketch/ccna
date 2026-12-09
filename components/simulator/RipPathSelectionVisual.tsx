'use client';

import React, { useState, useEffect, useCallback } from 'react';

type CostMode = 'equal' | 'unequal';

export default function RipPathSelectionVisual() {
  const [costMode, setCostMode] = useState<CostMode>('equal');
  const [step, setStep] = useState<number>(0); // 0..3
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleModeChange = (next: CostMode) => {
    setCostMode(next);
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
    }, 1350);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const topHops = costMode === 'equal' ? 3 : 2;
  const bottomHops = costMode === 'equal' ? 3 : 4;

  const getCaption = (): string => {
    if (costMode === 'equal') {
      if (step === 0) {
        return 'Equal-Cost Paths (3 hops via R5, 3 hops via R6): RIP installs both in R1’s routing table.';
      }
      if (step === 1) {
        return 'Packet #1 takes the upper path (R1 → R5 → R3 → R8) to reach 192.168.4.0/24.';
      }
      if (step === 2) {
        return 'Packet #2 takes the lower path (R1 → R6 → R7 → R8) — equal-cost load balancing in action.';
      }
      return 'Both paths stay active by default in RIP (unlike BGP, where load balancing is disabled by default).';
    }

    if (step === 0) {
      return 'Unequal-Cost Paths (2 hops via R5 vs. 4 hops via R6): RIP only installs the lowest-hop path.';
    }
    if (step === 1) {
      return 'R1 compares hop counts: 2 hops (via R5) < 4 hops (via R6) → upper path wins.';
    }
    if (step === 2) {
      return 'All traffic forwards through R1 → R5 → R8; the 4-hop path via R6 remains a standby backup.';
    }
    return 'Result: only the 2-hop path appears in R1’s routing table until a failure triggers reconvergence.';
  };

  // Packet coordinates along the hexagonal topology
  const getTopPacketPos = (): { x: number; y: number } => {
    if (step === 0) return { x: 84, y: 120 };
    if (step === 1) return { x: 230, y: 46 };
    if (step === 2) return { x: 410, y: 46 };
    return { x: 556, y: 120 };
  };

  const getBottomPacketPos = (): { x: number; y: number } => {
    if (step === 0) return { x: 84, y: 120 };
    if (step === 1) return { x: 230, y: 194 };
    if (step === 2) return { x: 410, y: 194 };
    return { x: 556, y: 120 };
  };

  const topPkt = getTopPacketPos();
  const botPkt = getBottomPacketPos();

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              RIP · Path Selection
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Equal-Cost Load Balancing (Hexagonal Topology)
            </h3>
          </div>

          {/* Equal vs Unequal Cost Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeChange('equal')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                costMode === 'equal'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Equal Cost (3 vs 3 Hops)
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('unequal')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                costMode === 'unequal'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unequal Cost (2 vs 4 Hops)
            </button>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            Destination: 192.168.4.0/24 (behind R8) · Metric: Hop Count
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Send Traffic'}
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
            costMode === 'equal'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              costMode === 'equal' ? 'bg-emerald-500' : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Hexagonal Topology Stage (R1 -> R8) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
              {/* Upper Path Links: R1 -> R5 -> (R3 if equal) -> R8 */}
              <line
                x1="122"
                y1="102"
                x2="200"
                y2="52"
                stroke="#10b981"
                strokeWidth="3.5"
              />
              {costMode === 'equal' ? (
                <>
                  <line x1="264" y1="46" x2="376" y2="46" stroke="#10b981" strokeWidth="3.5" />
                  <line x1="440" y1="52" x2="518" y2="102" stroke="#10b981" strokeWidth="3.5" />
                </>
              ) : (
                <line x1="264" y1="52" x2="518" y2="102" stroke="#10b981" strokeWidth="3.5" />
              )}

              {/* Lower Path Links: R1 -> R6 -> R7 -> R8 */}
              <line
                x1="122"
                y1="138"
                x2="200"
                y2="188"
                stroke={costMode === 'equal' ? '#10b981' : '#cbd5e1'}
                strokeWidth={costMode === 'equal' ? '3.5' : '2.5'}
                strokeDasharray={costMode === 'equal' ? undefined : '6 4'}
              />
              <line
                x1="264"
                y1="194"
                x2="376"
                y2="194"
                stroke={costMode === 'equal' ? '#10b981' : '#cbd5e1'}
                strokeWidth={costMode === 'equal' ? '3.5' : '2.5'}
                strokeDasharray={costMode === 'equal' ? undefined : '6 4'}
              />
              <line
                x1="440"
                y1="188"
                x2="518"
                y2="138"
                stroke={costMode === 'equal' ? '#10b981' : '#cbd5e1'}
                strokeWidth={costMode === 'equal' ? '3.5' : '2.5'}
                strokeDasharray={costMode === 'equal' ? undefined : '6 4'}
              />

              {/* Path Metric Badges */}
              <g transform="translate(260, 8)">
                <rect width="120" height="22" rx="11" fill="#ecfdf5" stroke="#10b981" />
                <text x="60" y="14" textAnchor="middle" className="fill-emerald-800 font-mono text-[9px] font-bold">
                  Upper: {topHops} Hops ✓
                </text>
              </g>
              <g transform="translate(260, 214)">
                <rect
                  width="120"
                  height="22"
                  rx="11"
                  fill={costMode === 'equal' ? '#ecfdf5' : '#f8fafc'}
                  stroke={costMode === 'equal' ? '#10b981' : '#cbd5e1'}
                />
                <text
                  x="60"
                  y="14"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${
                    costMode === 'equal' ? 'fill-emerald-800' : 'fill-slate-500'
                  }`}
                >
                  Lower: {bottomHops} Hops {costMode === 'equal' ? '✓' : '(Backup)'}
                </text>
              </g>

              {/* R1 (Left) */}
              <g transform="translate(30, 88)">
                <rect width="92" height="64" rx="11" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                <text x="46" y="27" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R1
                </text>
                <text x="46" y="46" textAnchor="middle" className="fill-indigo-700 text-[9px] font-semibold">
                  Source Router
                </text>
              </g>

              {/* R5 (Top Left) */}
              <g transform="translate(200, 28)">
                <rect width="64" height="38" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                <text x="32" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R5
                </text>
              </g>

              {/* R3 (Top Right — shown in Equal Cost 3-hop mode) */}
              {costMode === 'equal' && (
                <g transform="translate(376, 28)">
                  <rect width="64" height="38" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                  <text x="32" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    R3
                  </text>
                </g>
              )}

              {/* R6 (Bottom Left) */}
              <g transform="translate(200, 174)">
                <rect
                  width="64"
                  height="38"
                  rx="8"
                  fill={costMode === 'equal' ? '#ecfdf5' : '#f8fafc'}
                  stroke={costMode === 'equal' ? '#10b981' : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="32" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R6
                </text>
              </g>

              {/* R7 (Bottom Right) */}
              <g transform="translate(376, 174)">
                <rect
                  width="64"
                  height="38"
                  rx="8"
                  fill={costMode === 'equal' ? '#ecfdf5' : '#f8fafc'}
                  stroke={costMode === 'equal' ? '#10b981' : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="32" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R7
                </text>
              </g>

              {/* R8 + Destination Network (Right) */}
              <g transform="translate(518, 84)">
                <rect width="124" height="72" rx="11" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                <text x="62" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R8
                </text>
                <text x="62" y="42" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                  192.168.4.0/24
                </text>
                <text x="62" y="59" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  Destination LAN
                </text>
              </g>

              {/* Animated Packet(s) */}
              {step >= 1 && (
                <circle
                  cx={topPkt.x}
                  cy={topPkt.y}
                  r="8"
                  fill="#4f46e5"
                  className="transition-all duration-700"
                />
              )}
              {costMode === 'equal' && step >= 1 && (
                <circle
                  cx={botPkt.x}
                  cy={botPkt.y}
                  r="8"
                  fill="#10b981"
                  className="transition-all duration-700"
                />
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Live R1 Routing Table */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-900">
            R1 Routing Table (show ip route rip)
          </span>
          <span className="font-mono text-[10.5px] text-slate-500">
            AD = 120 · Load Balancing: {costMode === 'equal' ? 'ACTIVE (2 Paths)' : 'OFF (1 Best Path)'}
          </span>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                <th className="py-1.5 pr-2 font-semibold">Code</th>
                <th className="py-1.5 px-2 font-semibold">Destination</th>
                <th className="py-1.5 px-2 font-semibold">Next Hop</th>
                <th className="py-1.5 px-2 font-semibold">[AD / Hops]</th>
                <th className="py-1.5 pl-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              <tr className="bg-emerald-50/70 font-bold text-emerald-950">
                <td className="py-2 pr-2 text-emerald-700">R</td>
                <td className="py-2 px-2">192.168.4.0/24</td>
                <td className="py-2 px-2">via R5</td>
                <td className="py-2 px-2">[120/{topHops}]</td>
                <td className="py-2 pl-2 font-sans text-emerald-700">
                  {costMode === 'equal' ? 'Best Path (Load-Balanced) ✓' : 'Best Path (Lowest Hops) ✓'}
                </td>
              </tr>
              <tr
                className={
                  costMode === 'equal'
                    ? 'bg-emerald-50/70 font-bold text-emerald-950'
                    : 'text-slate-400'
                }
              >
                <td className="py-2 pr-2">{costMode === 'equal' ? 'R' : '—'}</td>
                <td className="py-2 px-2">192.168.4.0/24</td>
                <td className="py-2 px-2">via R6</td>
                <td className="py-2 px-2">[120/{bottomHops}]</td>
                <td className="py-2 pl-2 font-sans">
                  {costMode === 'equal' ? 'Best Path (Load-Balanced) ✓' : 'Not Installed (Higher Hops — Backup)'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            RIP Metric
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Hop Count (Lower = Better)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Equal-Cost Default
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Load-Balances Across All Best Paths
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Protocol Exception
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            BGP (Disabled by Default)
          </div>
        </div>
      </div>
    </div>
  );
}
