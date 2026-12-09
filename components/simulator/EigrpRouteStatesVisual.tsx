'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ScenarioMode = 'passive' | 'active-recover' | 'sia';

export default function EigrpRouteStatesVisual() {
  const [scenario, setScenario] = useState<ScenarioMode>('passive');
  const [step, setStep] = useState<number>(0); // 0..2
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 2;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleScenarioChange = (next: ScenarioMode) => {
    setScenario(next);
    setStep(next === 'passive' ? 0 : 1);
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
    }, 1500);
    return () => clearInterval(timer);
  }, [isPlaying]);

  // Derived visual state
  const currentState: 'passive' | 'active' | 'sia' =
    scenario === 'passive'
      ? 'passive'
      : scenario === 'active-recover'
      ? step === 2
        ? 'passive'
        : 'active'
      : step === 2
      ? 'sia'
      : 'active';

  const getCaption = (): string => {
    if (scenario === 'passive') {
      return 'Passive State (P): learning is complete—route is stable and actively forwarding traffic (ideal state).';
    }
    if (scenario === 'active-recover') {
      if (step === 0) {
        return 'Best path to 192.168.40.0/24 is up and in Passive (P) state.';
      }
      if (step === 1) {
        return 'Active State (A): best path failed with NO Feasible Successor—R1 sends a Query to neighbors.';
      }
      return 'Reply Received! R1 installs the alternate path and returns the route to Passive (P) state.';
    }
    // SIA
    if (step === 0) {
      return 'Best path failed with no Feasible Successor—R1 prepares to query neighbors.';
    }
    if (step === 1) {
      return 'Active State (A): R1 sends Query to R2 and waits for a Reply before it can forward traffic.';
    }
    return 'Stuck In Active (SIA): no Reply arrives—route stays stuck in Active state waiting on the neighbor!';
  };

  const isPassive = currentState === 'passive';
  const isActive = currentState === 'active';
  const isSia = currentState === 'sia';

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              EIGRP · Route States
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Active vs. Passive States &amp; Stuck In Active (SIA)
            </h3>
          </div>

          {/* 3-Scenario Toggle */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleScenarioChange('passive')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                scenario === 'passive'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Passive (Converged)
            </button>
            <button
              type="button"
              onClick={() => handleScenarioChange('active-recover')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                scenario === 'active-recover'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active → Passive
            </button>
            <button
              type="button"
              onClick={() => handleScenarioChange('sia')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                scenario === 'sia'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Stuck In Active (SIA)
            </button>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            Tip: In EIGRP, &quot;Passive&quot; = Good (Stable) · &quot;Active&quot; = Searching
          </span>

          {scenario !== 'passive' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (step >= maxStep) setStep(0);
                  setIsPlaying((p) => !p);
                }}
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Play'}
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
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isSia
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isActive
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isSia
                ? 'animate-pulse bg-rose-500'
                : isActive
                ? 'animate-pulse bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: 3-State Lifecycle SVG */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
              {/* Arrow: Passive -> Active (Link fails, no FS) */}
              <line
                x1="206"
                y1="76"
                x2="246"
                y2="76"
                stroke={isActive || isSia ? '#d97706' : '#cbd5e1'}
                strokeWidth="3"
              />
              <polygon
                points="252,76 242,71 242,81"
                fill={isActive || isSia ? '#d97706' : '#cbd5e1'}
              />
              <text x="229" y="64" textAnchor="middle" className="fill-amber-700 font-mono text-[8px] font-bold">
                No FS
              </text>

              {/* Return Arrow: Active -> Passive (Reply received) */}
              <line
                x1="252"
                y1="112"
                x2="212"
                y2="112"
                stroke={scenario === 'active-recover' && step === 2 ? '#10b981' : '#cbd5e1'}
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              <polygon
                points="206,112 216,107 216,117"
                fill={scenario === 'active-recover' && step === 2 ? '#10b981' : '#cbd5e1'}
              />
              <text x="229" y="128" textAnchor="middle" className="fill-emerald-700 font-mono text-[8px] font-bold">
                Reply ✓
              </text>

              {/* Arrow: Active -> SIA (No Reply) */}
              <line
                x1="418"
                y1="94"
                x2="458"
                y2="94"
                stroke={isSia ? '#e11d48' : '#cbd5e1'}
                strokeWidth="3"
              />
              <polygon
                points="464,94 454,89 454,99"
                fill={isSia ? '#e11d48' : '#cbd5e1'}
              />
              <text x="441" y="82" textAnchor="middle" className="fill-rose-700 font-mono text-[8px] font-bold">
                No Reply
              </text>

              {/* STATE 1: PASSIVE (P) */}
              <g
                transform="translate(20, 32)"
                onClick={() => handleScenarioChange('passive')}
                className="cursor-pointer"
              >
                <rect
                  width="186"
                  height="122"
                  rx="12"
                  fill={isPassive ? '#ecfdf5' : '#f8fafc'}
                  stroke={isPassive ? '#10b981' : '#cbd5e1'}
                  strokeWidth={isPassive ? '2.6' : '1.5'}
                  className="transition-all duration-500"
                />
                <text x="93" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Passive State (P)
                </text>
                <rect
                  x="33"
                  y="38"
                  width="120"
                  height="24"
                  rx="6"
                  fill={isPassive ? '#10b981' : '#94a3b8'}
                />
                <text x="93" y="54" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  FORWARDING ✓
                </text>
                <text x="93" y="84" textAnchor="middle" className="fill-slate-600 text-[9.5px]">
                  Converged &amp; stable
                </text>
                <text x="93" y="102" textAnchor="middle" className="fill-emerald-700 font-mono text-[8.5px] font-semibold">
                  Target state for all routes
                </text>
              </g>

              {/* STATE 2: ACTIVE (A) */}
              <g
                transform="translate(252, 32)"
                onClick={() => handleScenarioChange('active-recover')}
                className="cursor-pointer"
              >
                <rect
                  width="166"
                  height="122"
                  rx="12"
                  fill={isActive ? '#fffbeb' : '#f8fafc'}
                  stroke={isActive ? '#d97706' : '#cbd5e1'}
                  strokeWidth={isActive ? '2.6' : '1.5'}
                  className="transition-all duration-500"
                />
                <text x="83" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Active State (A)
                </text>
                <rect
                  x="23"
                  y="38"
                  width="120"
                  height="24"
                  rx="6"
                  fill={isActive ? '#d97706' : '#94a3b8'}
                />
                <text x="83" y="54" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  QUERYING...
                </text>
                <text x="83" y="84" textAnchor="middle" className="fill-slate-600 text-[9.5px]">
                  Learning / searching
                </text>
                <text x="83" y="102" textAnchor="middle" className="fill-amber-700 font-mono text-[8.5px] font-semibold">
                  Calculating new path
                </text>
              </g>

              {/* STATE 3: STUCK IN ACTIVE (SIA) */}
              <g
                transform="translate(464, 32)"
                onClick={() => {
                  setScenario('sia');
                  setStep(2);
                  setIsPlaying(false);
                }}
                className="cursor-pointer"
              >
                <rect
                  width="176"
                  height="122"
                  rx="12"
                  fill={isSia ? '#fff1f2' : '#f8fafc'}
                  stroke={isSia ? '#e11d48' : '#cbd5e1'}
                  strokeWidth={isSia ? '2.6' : '1.5'}
                  className="transition-all duration-500"
                />
                <text x="88" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Stuck In Active (SIA)
                </text>
                <rect
                  x="28"
                  y="38"
                  width="120"
                  height="24"
                  rx="6"
                  fill={isSia ? '#e11d48' : '#94a3b8'}
                />
                <text x="88" y="54" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  STUCK WAITING ✕
                </text>
                <text x="88" y="84" textAnchor="middle" className="fill-slate-600 text-[9.5px]">
                  Query unanswered
                </text>
                <text x="88" y="102" textAnchor="middle" className="fill-rose-700 font-mono text-[8.5px] font-semibold">
                  Triggers SIA Query cycle
                </text>
              </g>

              {/* Bottom Live Topology Table Line */}
              <g transform="translate(20, 172)">
                <rect width="620" height="36" rx="8" fill="#0f172a" />
                <text x="16" y="22" className="fill-slate-400 font-mono text-[10px]">
                  R1# show ip eigrp topology →
                </text>
                <text
                  x="206"
                  y="22"
                  className={`font-mono text-[10.5px] font-bold ${
                    isPassive
                      ? 'fill-emerald-400'
                      : isActive
                      ? 'fill-amber-300'
                      : 'fill-rose-400'
                  }`}
                >
                  {isPassive
                    ? 'P 192.168.40.0/24, 1 successors, FD is 3000 (via R2)'
                    : isActive
                    ? 'A 192.168.40.0/24, 0 successors, Querying neighbors...'
                    : 'A 192.168.40.0/24, 0 successors, STUCK IN ACTIVE (r = R2)'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Passive (P)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Stable &amp; Ready to Forward
          </div>
          <div className="text-[10.5px] text-slate-500">Every converged route is Passive</div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Active (A)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Searching for a New Path
          </div>
          <div className="text-[10.5px] text-slate-500">Exchanging updates or Queries</div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-700">
            Stuck In Active (SIA)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Stuck Waiting for a Reply
          </div>
          <div className="text-[10.5px] text-slate-500">No Feasible Successor &amp; no Reply</div>
        </div>
      </div>
    </div>
  );
}
