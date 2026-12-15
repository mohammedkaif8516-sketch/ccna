'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type ArchMode = 'stp' | 'spine-leaf';
type FaultState = 'healthy' | 'spine1-down';

const LEAVES = [
  { id: 'l1', label: 'Leaf 1', x: 105 },
  { id: 'l2', label: 'Leaf 2', x: 262 },
  { id: 'l3', label: 'Leaf 3', x: 418 },
  { id: 'l4', label: 'Leaf 4', x: 575 },
];

const SPINES = [
  { id: 's1', label: 'Spine 1', x: 230 },
  { id: 's2', label: 'Spine 2', x: 450 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export default function StpSpineLeafArchitectureVisual() {
  const [archMode, setArchMode] = useState<ArchMode>('spine-leaf');
  const [fault, setFault] = useState<FaultState>('healthy');
  const [pulseProgress, setPulseProgress] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [tourStep, setTourStep] = useState<number>(0);

  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    rafRef.current = null;
    timerRef.current = null;
  }, []);

  // Calm continuous traffic pulse
  useEffect(() => {
    let start = performance.now();
    const duration = 2000;
    const tick = (now: number) => {
      const elapsed = (now - start) % duration;
      setPulseProgress(elapsed / duration);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Auto-play tour cycling through STP vs Spine-Leaf & Spine 1 failure
  useEffect(() => {
    if (!autoPlay) return;
    const states: Array<{ mode: ArchMode; fault: FaultState }> = [
      { mode: 'stp', fault: 'healthy' },
      { mode: 'spine-leaf', fault: 'healthy' },
      { mode: 'spine-leaf', fault: 'spine1-down' },
      { mode: 'stp', fault: 'spine1-down' },
    ];
    const current = states[tourStep % states.length];
    setArchMode(current.mode);
    setFault(current.fault);

    timerRef.current = setTimeout(() => {
      setTourStep((s) => (s + 1) % states.length);
    }, 2400);

    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, [autoPlay, tourStep]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleModeToggle = (next: ArchMode) => {
    setAutoPlay(false);
    setArchMode(next);
  };

  const handleStep = () => {
    setAutoPlay(false);
    const states: Array<{ mode: ArchMode; fault: FaultState }> = [
      { mode: 'stp', fault: 'healthy' },
      { mode: 'spine-leaf', fault: 'healthy' },
      { mode: 'spine-leaf', fault: 'spine1-down' },
      { mode: 'stp', fault: 'spine1-down' },
    ];
    const nextIdx = (tourStep + 1) % states.length;
    setTourStep(nextIdx);
    setArchMode(states[nextIdx].mode);
    setFault(states[nextIdx].fault);
  };

  const handleReset = () => {
    setAutoPlay(false);
    setTourStep(0);
    setArchMode('spine-leaf');
    setFault('healthy');
  };

  const activeLinkCount =
    archMode === 'spine-leaf'
      ? fault === 'healthy'
        ? 8
        : 4
      : fault === 'healthy'
      ? 4
      : 4;

  const getCaption = () => {
    if (archMode === 'stp' && fault === 'healthy') {
      return 'Classic STP blocks 4 of 8 uplinks to prevent loops — 50% of data-centre bandwidth sits idle.';
    }
    if (archMode === 'stp' && fault === 'spine1-down') {
      return 'Spine 1 failed under STP: blocked links must reconverge (30s–50s outage).';
    }
    if (archMode === 'spine-leaf' && fault === 'healthy') {
      return 'Spine-Leaf (STP disabled): clustered spines + bundled links forward on all 8 uplinks.';
    }
    return 'Spine 1 failed in Spine-Leaf: bundled links shift instantly to Spine 2 with High Availability.';
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Spine & Leaf Architecture</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            Data Centre HA
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('stp')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              archMode === 'stp'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Classic STP (Blocked)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('spine-leaf')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              archMode === 'spine-leaf'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Spine-Leaf (No STP)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setFault((f) => (f === 'healthy' ? 'spine1-down' : 'healthy'));
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                fault === 'spine1-down'
                  ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-rose-400'
              }`}
            >
              {fault === 'spine1-down' ? 'Restore Spine 1' : 'Fail Spine 1 (Test HA)'}
            </button>

            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px] font-mono text-slate-600 dark:text-slate-300">
              Active Uplinks: {activeLinkCount}/8
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                autoPlay
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90'
              }`}
            >
              {autoPlay ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={handleStep}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Step
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </div>

        {/* SVG Spine & Leaf Topology */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
          <svg
            viewBox="0 0 680 280"
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="Spine and Leaf architecture with device clustering and link bundling"
          >
            {/* Device Clustering Box around Spines (Spine-Leaf Mode) */}
            {archMode === 'spine-leaf' && (
              <g>
                <rect
                  x="146"
                  y="20"
                  width="388"
                  height="80"
                  rx="14"
                  fill="#6366f1"
                  fillOpacity="0.08"
                  stroke="#6366f1"
                  strokeWidth="1.6"
                  strokeDasharray="6 4"
                />
                <text x="340" y="36" textAnchor="middle" fontSize="10" fontWeight="700" fill="#4f46e5">
                  DEVICE CLUSTERING (1 LOGICAL SPINE • STP DISABLED)
                </text>
              </g>
            )}

            {/* Spine-to-Leaf Links */}
            {LEAVES.map((leaf) =>
              SPINES.map((spine) => {
                const isS1Down = spine.id === 's1' && fault === 'spine1-down';
                const isStpBlocked = archMode === 'stp' && spine.id === 's2' && fault === 'healthy';
                const isActive = !isS1Down && !isStpBlocked;

                const stroke = isS1Down
                  ? '#f43f5e'
                  : isStpBlocked
                  ? '#f59e0b'
                  : archMode === 'spine-leaf'
                  ? '#10b981'
                  : '#6366f1';

                const px = lerp(leaf.x, spine.x, pulseProgress);
                const py = lerp(212, 86, pulseProgress);

                return (
                  <g key={`${leaf.id}-${spine.id}`}>
                    <line
                      x1={leaf.x}
                      y1={212}
                      x2={spine.x}
                      y2={86}
                      stroke={stroke}
                      strokeWidth={isActive ? 2.5 : 1.8}
                      strokeDasharray={isS1Down || isStpBlocked ? '5 4' : undefined}
                      opacity={isS1Down ? 0.45 : isStpBlocked ? 0.65 : 0.9}
                    />
                    {/* STP Blocked Indicator */}
                    {isStpBlocked && (
                      <g transform={`translate(${lerp(leaf.x, spine.x, 0.28)}, ${lerp(212, 86, 0.28)})`}>
                        <circle r="8" fill="#f59e0b" />
                        <text y="3.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ffffff">
                          ✕
                        </text>
                      </g>
                    )}
                    {/* Active Traffic Pulse */}
                    {isActive && (
                      <circle cx={px} cy={py} r="4.5" fill={archMode === 'spine-leaf' ? '#10b981' : '#6366f1'} />
                    )}
                  </g>
                );
              })
            )}

            {/* Link Bundling Ring on Each Leaf (Spine-Leaf Mode) */}
            {archMode === 'spine-leaf' &&
              LEAVES.map((leaf) => (
                <ellipse
                  key={`lag-${leaf.id}`}
                  cx={leaf.x}
                  cy={196}
                  rx="22"
                  ry="8"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="1.6"
                  strokeDasharray="3 2"
                />
              ))}

            {/* Spine Switches */}
            {SPINES.map((spine) => {
              const isDown = spine.id === 's1' && fault === 'spine1-down';
              return (
                <g key={spine.id}>
                  <rect
                    x={spine.x - 62}
                    y="46"
                    width="124"
                    height="44"
                    rx="10"
                    fill={isDown ? '#fff1f2' : '#0f172a'}
                    stroke={isDown ? '#f43f5e' : '#4f46e5'}
                    strokeWidth="2.2"
                  />
                  <text
                    x={spine.x}
                    y="66"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill={isDown ? '#be123c' : '#f8fafc'}
                  >
                    {spine.label}
                  </text>
                  <text
                    x={spine.x}
                    y="81"
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily="monospace"
                    fill={isDown ? '#e11d48' : '#38bdf8'}
                  >
                    {isDown ? 'OFFLINE' : archMode === 'spine-leaf' ? 'CLUSTER MEMBER' : spine.id === 's1' ? 'ROOT BRIDGE' : 'SECONDARY'}
                  </text>
                </g>
              );
            })}

            {/* Leaf Switches */}
            {LEAVES.map((leaf) => (
              <g key={leaf.id}>
                <rect
                  x={leaf.x - 52}
                  y="212"
                  width="104"
                  height="44"
                  rx="10"
                  fill="#ffffff"
                  stroke={archMode === 'spine-leaf' ? '#10b981' : '#64748b'}
                  strokeWidth="2"
                />
                <text x={leaf.x} y="232" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                  {leaf.label}
                </text>
                <text x={leaf.x} y="247" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#64748b">
                  {archMode === 'spine-leaf' ? 'Bundled (HA)' : '1 RP / 1 BP'}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                fault === 'spine1-down'
                  ? archMode === 'spine-leaf'
                    ? 'bg-emerald-500'
                    : 'bg-rose-500'
                  : archMode === 'spine-leaf'
                  ? 'bg-emerald-500'
                  : 'bg-amber-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Clustering + Link Bundling = No STP needed
          </span>
        </div>
      </div>
    </div>
  );
}
