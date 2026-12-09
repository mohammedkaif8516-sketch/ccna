'use client';

import React, { useState, useEffect, useCallback } from 'react';

type RoutingMode = 'static' | 'dynamic';

export default function StaticVsDynamicRoutingVisual() {
  const [mode, setMode] = useState<RoutingMode>('static');
  const [primaryFailed, setPrimaryFailed] = useState<boolean>(false);
  const [step, setStep] = useState<number>(0); // 0=normal, 1=link fails / detect, 2=result
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 2;

  const resetSim = useCallback(() => {
    setStep(0);
    setPrimaryFailed(false);
    setIsPlaying(false);
  }, []);

  const handleModeChange = (next: RoutingMode) => {
    setMode(next);
    setStep(0);
    setPrimaryFailed(false);
    setIsPlaying(false);
  };

  const handleTriggerFailover = () => {
    setPrimaryFailed(true);
    setStep(1);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      setStep((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1450);
    return () => clearTimeout(timer);
  }, [isPlaying, step]);

  const isStaticBroken = mode === 'static' && primaryFailed;
  const isDynamicRerouted = mode === 'dynamic' && primaryFailed && step >= 2;

  const getCaption = (): string => {
    if (mode === 'static') {
      if (!primaryFailed) {
        return 'Static Routing: zero update bandwidth, minimal CPU, and total engineer control over the path.';
      }
      if (step === 1) {
        return 'Primary link (R1–R2) failed! Static router has no fault tolerance—still points to R2.';
      }
      return 'Traffic DROPPED: an engineer must manually reconfigure routes to use R4.';
    }

    if (!primaryFailed) {
      return 'Dynamic Routing: exchanges protocol updates (uses CPU & bandwidth) to track topology automatically.';
    }
    if (step === 1) {
      return 'Primary link (R1–R2) failed! Dynamic protocol detects the drop and recalculates an alternate path.';
    }
    return 'Fault-Tolerant Recovery: traffic automatically reroutes via R1 → R4 → R3 with zero manual edits.';
  };

  const getPacketPos = (): { x: number; y: number } => {
    if (!primaryFailed) return { x: 330, y: 52 }; // Normal top path via R2
    if (mode === 'static') return { x: 225, y: 80 }; // Stuck at broken R1-R2 link
    if (step === 1) return { x: 118, y: 120 }; // Recalculating at R1
    return { x: 330, y: 188 }; // Rerouted bottom path via R4
  };

  const pkt = getPacketPos();

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Routing Comparison
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Static vs. Dynamic Routing (Trade-offs &amp; Failover)
            </h3>
          </div>

          {/* Static vs Dynamic Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeChange('static')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'static'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Static Routing
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('dynamic')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'dynamic'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Dynamic Routing
            </button>
          </div>
        </div>

        {/* Failover Test Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="text-xs font-medium text-slate-500">
            Test fault tolerance: break the R1–R2 link to compare how each method reacts.
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={primaryFailed ? resetSim : handleTriggerFailover}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-colors ${
                primaryFailed
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {primaryFailed ? 'Restore R1–R2 Link' : '⚡ Fail Primary Link (R1–R2)'}
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isStaticBroken
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isDynamicRerouted
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isStaticBroken
                ? 'animate-pulse bg-rose-500'
                : isDynamicRerouted
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Topology Stage: Diamond Failover (R1 -> R2/R4 -> R3) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
              {/* Primary Top Path: R1 -> R2 -> R3 */}
              <line
                x1="164"
                y1="104"
                x2="274"
                y2="52"
                stroke={primaryFailed ? '#e11d48' : '#10b981'}
                strokeWidth={primaryFailed ? '3' : '4'}
                strokeDasharray={primaryFailed ? '6 5' : undefined}
                className="transition-all duration-500"
              />
              <line
                x1="386"
                y1="52"
                x2="496"
                y2="104"
                stroke={primaryFailed ? '#cbd5e1' : '#10b981'}
                strokeWidth={primaryFailed ? '2.5' : '4'}
                className="transition-all duration-500"
              />

              {/* Backup Bottom Path: R1 -> R4 -> R3 */}
              <line
                x1="164"
                y1="136"
                x2="274"
                y2="188"
                stroke={isDynamicRerouted ? '#10b981' : '#cbd5e1'}
                strokeWidth={isDynamicRerouted ? '4' : '2.5'}
                strokeDasharray={isDynamicRerouted ? undefined : '5 4'}
                className="transition-all duration-500"
              />
              <line
                x1="386"
                y1="188"
                x2="496"
                y2="136"
                stroke={isDynamicRerouted ? '#10b981' : '#cbd5e1'}
                strokeWidth={isDynamicRerouted ? '4' : '2.5'}
                strokeDasharray={isDynamicRerouted ? undefined : '5 4'}
                className="transition-all duration-500"
              />

              {/* Failed Link X Badge */}
              {primaryFailed && (
                <g transform="translate(182, 64)">
                  <rect width="74" height="22" rx="5" fill="#e11d48" />
                  <text x="37" y="14" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    LINK DOWN ✕
                  </text>
                </g>
              )}

              {/* R1 (Left) */}
              <g transform="translate(52, 84)">
                <rect
                  width="112"
                  height="72"
                  rx="11"
                  fill={isStaticBroken ? '#fff1f2' : '#eef2ff'}
                  stroke={isStaticBroken ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.2"
                />
                <text x="56" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R1 (Source)
                </text>
                <text x="56" y="48" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">
                  {mode === 'static' ? 'Manual Table' : 'Auto Protocol'}
                </text>
              </g>

              {/* R2 (Top — Primary) */}
              <g transform="translate(274, 22)">
                <rect
                  width="112"
                  height="58"
                  rx="10"
                  fill={primaryFailed ? '#f8fafc' : '#ecfdf5'}
                  stroke={primaryFailed ? '#cbd5e1' : '#10b981'}
                  strokeWidth="2"
                />
                <text x="56" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R2 (Primary)
                </text>
                <text x="56" y="43" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  {primaryFailed ? 'Unreachable' : 'Active Path ✓'}
                </text>
              </g>

              {/* R3 (Right — Destination) */}
              <g transform="translate(496, 84)">
                <rect
                  width="112"
                  height="72"
                  rx="11"
                  fill={isStaticBroken ? '#fff1f2' : '#ecfdf5'}
                  stroke={isStaticBroken ? '#e11d48' : '#10b981'}
                  strokeWidth="2.2"
                />
                <text x="56" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R3 (Dest)
                </text>
                <text
                  x="56"
                  y="48"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${
                    isStaticBroken ? 'fill-rose-700' : 'fill-emerald-700'
                  }`}
                >
                  {isStaticBroken ? 'Traffic Lost ✕' : 'Connected ✓'}
                </text>
              </g>

              {/* R4 (Bottom — Backup) */}
              <g transform="translate(274, 158)">
                <rect
                  width="112"
                  height="58"
                  rx="10"
                  fill={isDynamicRerouted ? '#ecfdf5' : '#f8fafc'}
                  stroke={isDynamicRerouted ? '#10b981' : '#cbd5e1'}
                  strokeWidth={isDynamicRerouted ? '2.2' : '1.5'}
                />
                <text x="56" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R4 (Backup)
                </text>
                <text
                  x="56"
                  y="43"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-semibold ${
                    isDynamicRerouted ? 'fill-emerald-700' : 'fill-slate-400'
                  }`}
                >
                  {isDynamicRerouted ? 'Auto Rerouted ✓' : 'Standby Path'}
                </text>
              </g>

              {/* Animated Traffic Packet */}
              <circle
                cx={pkt.x}
                cy={pkt.y}
                r="8"
                fill={isStaticBroken ? '#e11d48' : '#4f46e5'}
                className="transition-all duration-700"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Live Trade-off Meters (4 Core Comparison Dimensions) */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'CPU & Bandwidth',
            value: mode === 'static' ? 'Minimal (Zero Updates)' : 'Higher (Protocol Updates)',
            pct: mode === 'static' ? 15 : 70,
            barColor: mode === 'static' ? 'bg-emerald-500' : 'bg-amber-500',
          },
          {
            label: 'Fault Tolerance',
            value: mode === 'static' ? 'None (Manual Fix)' : 'Automatic Failover ✓',
            pct: mode === 'static' ? 10 : 95,
            barColor: mode === 'static' ? 'bg-rose-500' : 'bg-emerald-500',
          },
          {
            label: 'Engineer Path Control',
            value: mode === 'static' ? 'Total Control ✓' : 'Protocol Decides',
            pct: mode === 'static' ? 100 : 40,
            barColor: mode === 'static' ? 'bg-emerald-500' : 'bg-amber-500',
          },
          {
            label: 'Large Network Scale',
            value: mode === 'static' ? 'Impractical (High Effort)' : 'Easy to Scale ✓',
            pct: mode === 'static' ? 20 : 95,
            barColor: mode === 'static' ? 'bg-rose-500' : 'bg-emerald-500',
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm"
          >
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {metric.label}
            </div>
            <div className="mt-0.5 text-xs font-bold text-slate-900">{metric.value}</div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-700 ${metric.barColor}`}
                style={{ width: `${metric.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
