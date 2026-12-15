'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type TechTab = 'portfast' | 'uplinkfast' | 'backbonefast';
type SpeedMode = 'classic' | 'fast';
type Phase = 'idle' | 'event' | 'waiting' | 'converged';

interface TechMeta {
  id: TechTab;
  label: string;
  triggerLabel: string;
  classicSec: number;
  fastSec: number;
  skipped: string;
  cli: string[];
}

const TECHS: Record<TechTab, TechMeta> = {
  portfast: {
    id: 'portfast',
    label: '1. PortFast',
    triggerLabel: 'Plug PC into Access Port',
    classicSec: 30,
    fastSec: 0,
    skipped: 'Skips 30s Listening + Learning',
    cli: [
      '(conf)# spanning-tree portfast default     ! All access ports',
      '(conf-if)# spanning-tree portfast          ! Single interface',
    ],
  },
  uplinkfast: {
    id: 'uplinkfast',
    label: '2. UplinkFast',
    triggerLabel: 'Fail Direct Root Port (SW1–SW3)',
    classicSec: 30,
    fastSec: 0,
    skipped: 'Direct failure → Standby BP to FWD',
    cli: ['(conf)# spanning-tree uplinkfast           ! Non-Root switches'],
  },
  backbonefast: {
    id: 'backbonefast',
    label: '3. BackboneFast',
    triggerLabel: 'Fail Indirect Link (SW1–SW2)',
    classicSec: 50,
    fastSec: 30,
    skipped: 'Indirect failure → Skips 20s Max-Age',
    cli: ['(conf)# spanning-tree backbonefast         ! All switches'],
  },
};

const TAB_ORDER: TechTab[] = ['portfast', 'uplinkfast', 'backbonefast'];

export default function StpConvergenceTechnologiesVisual() {
  const [tech, setTech] = useState<TechTab>('portfast');
  const [speedMode, setSpeedMode] = useState<SpeedMode>('fast');
  const [phase, setPhase] = useState<Phase>('idle');
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    if (intervalRef.current !== null) clearInterval(intervalRef.current);
    timerRef.current = null;
    intervalRef.current = null;
  }, []);

  const meta = TECHS[tech];
  const targetSec = speedMode === 'classic' ? meta.classicSec : meta.fastSec;

  const runSimulation = useCallback(
    (activeTech: TechTab, mode: SpeedMode, onComplete?: () => void) => {
      clearTimers();
      const target = mode === 'classic' ? TECHS[activeTech].classicSec : TECHS[activeTech].fastSec;
      setPhase('event');
      setElapsedSec(0);

      timerRef.current = setTimeout(() => {
        if (target === 0) {
          setPhase('converged');
          setElapsedSec(0);
          timerRef.current = setTimeout(() => {
            if (onComplete) onComplete();
          }, 1500);
          return;
        }

        setPhase('waiting');
        let current = 0;
        const stepSize = target >= 50 ? 5 : 3;
        intervalRef.current = setInterval(() => {
          current = Math.min(target, current + stepSize);
          setElapsedSec(current);
          if (current >= target) {
            if (intervalRef.current !== null) clearInterval(intervalRef.current);
            setPhase('converged');
            timerRef.current = setTimeout(() => {
              if (onComplete) onComplete();
            }, 1500);
          }
        }, 280);
      }, 900);
    },
    [clearTimers]
  );

  useEffect(() => {
    if (!autoPlay) return;
    runSimulation(tech, speedMode, () => {
      const idx = TAB_ORDER.indexOf(tech);
      setTech(TAB_ORDER[(idx + 1) % TAB_ORDER.length]);
    });
    return () => clearTimers();
  }, [autoPlay, tech, speedMode, runSimulation, clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleTechChange = (next: TechTab) => {
    clearTimers();
    setAutoPlay(false);
    setTech(next);
    setPhase('idle');
    setElapsedSec(0);
  };

  const handleSpeedToggle = (next: SpeedMode) => {
    clearTimers();
    setAutoPlay(false);
    setSpeedMode(next);
    setPhase('idle');
    setElapsedSec(0);
  };

  const handleStep = () => {
    clearTimers();
    setAutoPlay(false);
    if (phase === 'idle' || phase === 'converged') {
      runSimulation(tech, speedMode);
    } else {
      setElapsedSec(targetSec);
      setPhase('converged');
    }
  };

  const handleReset = () => {
    clearTimers();
    setAutoPlay(false);
    setPhase('idle');
    setElapsedSec(0);
  };

  const isFailed = phase !== 'idle';
  const isRecovered = phase === 'converged';

  const getCaption = () => {
    if (phase === 'idle') {
      return speedMode === 'classic'
        ? `Classic STP: ${meta.label} scenario takes ${meta.classicSec}s outage.`
        : `${meta.label}: ${meta.skipped} (${meta.fastSec}s outage).`;
    }
    if (phase === 'event') {
      return `Event triggered: ${meta.triggerLabel}.`;
    }
    if (phase === 'waiting') {
      if (tech === 'backbonefast' && speedMode === 'classic' && elapsedSec <= 20) {
        return `Classic STP waiting out 20s Max-Age timer (${elapsedSec}s / 50s)...`;
      }
      return `Waiting for Forward Delay (${elapsedSec}s / ${targetSec}s)...`;
    }
    return speedMode === 'classic'
      ? `Converged after ${meta.classicSec}s outage — too slow for production.`
      : `${meta.label} converged in ${meta.fastSec}s (${meta.skipped}).`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">STP Convergence Technologies</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            Cut 50s Outage
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleSpeedToggle('classic')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              speedMode === 'classic'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Classic STP (Slow)
          </button>
          <button
            type="button"
            onClick={() => handleSpeedToggle('fast')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              speedMode === 'fast'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Fast Convergence (Fix)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Tech Tabs + Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {TAB_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => handleTechChange(id)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  tech === id
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                {TECHS[id].label}
              </button>
            ))}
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
              Trigger / Step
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

        {/* SVG Topology Stage */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
          <svg
            viewBox="0 0 680 230"
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="STP PortFast, UplinkFast, and BackboneFast convergence topology"
          >
            {tech === 'portfast' ? (
              <>
                {/* Access Switch -> PC */}
                <line
                  x1="270"
                  y1="115"
                  x2="450"
                  y2="115"
                  stroke={
                    phase === 'idle'
                      ? '#cbd5e1'
                      : isRecovered
                      ? '#10b981'
                      : '#f59e0b'
                  }
                  strokeWidth="3.5"
                  strokeDasharray={phase === 'idle' ? '6 4' : undefined}
                />
                <rect x="130" y="83" width="140" height="64" rx="12" fill="#0f172a" stroke="#4f46e5" strokeWidth="2" />
                <text x="200" y="110" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f8fafc">
                  Access Switch
                </text>
                <text x="200" y="128" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#38bdf8">
                  f0/0 (Access)
                </text>

                {/* Port LED */}
                <circle
                  cx="282"
                  cy="115"
                  r="8"
                  fill={phase === 'idle' ? '#94a3b8' : isRecovered ? '#10b981' : '#f59e0b'}
                />
                <text x="360" y="98" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill={isRecovered ? '#059669' : '#d97706'}>
                  {phase === 'idle'
                    ? 'UNPLUGGED'
                    : isRecovered
                    ? 'FWD (GREEN)'
                    : 'LIS / LRN (30s AMBER)'}
                </text>

                <rect x="450" y="83" width="110" height="64" rx="10" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
                <text x="505" y="110" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                  Client PC
                </text>
                <text x="505" y="128" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#64748b">
                  End Host
                </text>
              </>
            ) : (
              <>
                {/* Triangle Topology: SW1 (Root, top), SW2 (left), SW3 (right) */}
                {/* SW1 - SW2 */}
                <line
                  x1="310"
                  y1="72"
                  x2="180"
                  y2="165"
                  stroke={tech === 'backbonefast' && isFailed ? '#f43f5e' : '#10b981'}
                  strokeWidth="3"
                  strokeDasharray={tech === 'backbonefast' && isFailed ? '6 4' : undefined}
                />
                {tech === 'backbonefast' && isFailed && (
                  <g transform="translate(245, 118)">
                    <circle r="11" fill="#f43f5e" />
                    <text y="4" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">✕</text>
                  </g>
                )}

                {/* SW1 - SW3 */}
                <line
                  x1="370"
                  y1="72"
                  x2="500"
                  y2="165"
                  stroke={tech === 'uplinkfast' && isFailed ? '#f43f5e' : '#10b981'}
                  strokeWidth="3"
                  strokeDasharray={tech === 'uplinkfast' && isFailed ? '6 4' : undefined}
                />
                {tech === 'uplinkfast' && isFailed && (
                  <g transform="translate(435, 118)">
                    <circle r="11" fill="#f43f5e" />
                    <text y="4" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">✕</text>
                  </g>
                )}

                {/* SW2 - SW3 (Backup Link with BP on SW3) */}
                <line
                  x1="220"
                  y1="186"
                  x2="460"
                  y2="186"
                  stroke={isRecovered ? '#10b981' : '#f59e0b'}
                  strokeWidth={isRecovered ? 3.5 : 2.2}
                  strokeDasharray={isRecovered ? undefined : '6 4'}
                />
                <text x="340" y="176" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill={isRecovered ? '#059669' : '#d97706'}>
                  {isRecovered ? 'BACKUP PORT → FWD' : 'BLOCKING PORT (STANDBY)'}
                </text>

                {/* SW1 (Root) */}
                <rect x="275" y="24" width="130" height="48" rx="10" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.2" />
                <text x="340" y="45" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f8fafc">SW1 (Root)</text>
                <text x="340" y="61" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#38bdf8">Root Bridge</text>

                {/* SW2 */}
                <rect x="105" y="160" width="115" height="50" rx="10" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
                <text x="162" y="182" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">SW2</text>
                <text x="162" y="198" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#64748b">
                  {tech === 'backbonefast' && isFailed ? 'Indirect Fail' : 'Transit'}
                </text>

                {/* SW3 */}
                <rect x="460" y="160" width="115" height="50" rx="10" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
                <text x="517" y="182" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">SW3</text>
                <text x="517" y="198" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#4f46e5">
                  {tech === 'uplinkfast' ? 'UplinkFast' : 'BackboneFast'}
                </text>
              </>
            )}
          </svg>
        </div>

        {/* Outage Timer Comparison Bar */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-semibold">
              {speedMode === 'classic' ? 'Classic STP Outage' : `${meta.label} Convergence`}
            </span>
            <span
              className={`font-bold ${
                speedMode === 'classic' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {elapsedSec}s / {targetSec}s
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                speedMode === 'classic' ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
              style={{
                width:
                  targetSec === 0
                    ? phase === 'converged'
                      ? '100%'
                      : '0%'
                    : `${(elapsedSec / 50) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* CLI Reference */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-emerald-400 space-y-1">
          <div className="min-w-[460px]">
            {meta.cli.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                phase === 'converged'
                  ? speedMode === 'classic'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
