'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type SimMode = 'healthy' | 'failure';
type Stage = 'hello' | 'max-age' | 'listening' | 'learning' | 'forwarding';

interface TimerMeta {
  id: 'hello' | 'max-age' | 'fwd-delay';
  label: string;
  defaultVal: string;
  role: string;
}

const TIMER_CARDS: TimerMeta[] = [
  { id: 'hello', label: 'Hello Timer', defaultVal: '2 sec', role: 'BPDU interval' },
  { id: 'max-age', label: 'Max-Age Timer', defaultVal: '20 sec', role: 'BPDU hold limit' },
  { id: 'fwd-delay', label: 'Forward Delay', defaultVal: '15s × 2 = 30s', role: 'LIS (15s) + LRN (15s)' },
];

export default function StpTimersVisual() {
  const [simMode, setSimMode] = useState<SimMode>('failure');
  const [stage, setStage] = useState<Stage>('hello');
  const [elapsed, setElapsed] = useState<number>(0); // 0..50s in failure mode, 0..2s loop in healthy mode
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  // Derive stage from elapsed seconds in failure mode
  const deriveStage = (sec: number, mode: SimMode): Stage => {
    if (mode === 'healthy') return 'hello';
    if (sec === 0) return 'hello';
    if (sec <= 20) return 'max-age';
    if (sec <= 35) return 'listening';
    if (sec < 50) return 'learning';
    return 'forwarding';
  };

  useEffect(() => {
    if (!autoPlay) return;
    clearTimer();

    timerRef.current = setInterval(() => {
      setElapsed((prev) => {
        if (simMode === 'healthy') {
          const next = prev >= 2 ? 0 : +(prev + 0.5).toFixed(1);
          setStage('hello');
          return next;
        }
        const next = prev >= 50 ? 0 : prev + 2;
        setStage(deriveStage(next, 'failure'));
        return next;
      });
    }, 650);

    return () => clearTimer();
  }, [autoPlay, simMode, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleModeToggle = (next: SimMode) => {
    clearTimer();
    setAutoPlay(false);
    setSimMode(next);
    setElapsed(0);
    setStage('hello');
  };

  const handleJumpStage = (target: Stage) => {
    clearTimer();
    setAutoPlay(false);
    if (target === 'hello') {
      setElapsed(0);
      setStage('hello');
      return;
    }
    setSimMode('failure');
    if (target === 'max-age') {
      setElapsed(20);
      setStage('max-age');
    } else if (target === 'listening') {
      setElapsed(35);
      setStage('listening');
    } else if (target === 'learning') {
      setElapsed(49);
      setStage('learning');
    } else {
      setElapsed(50);
      setStage('forwarding');
    }
  };

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    if (simMode === 'healthy') {
      setElapsed((prev) => (prev >= 2 ? 0 : +(prev + 1).toFixed(1)));
      setStage('hello');
      return;
    }
    const stops = [0, 20, 35, 50];
    const nextStop = stops.find((s) => s > elapsed) ?? 0;
    setElapsed(nextStop);
    setStage(deriveStage(nextStop, 'failure'));
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setElapsed(0);
    setStage('hello');
  };

  // Progress percentages for each timer bar
  const helloPct = simMode === 'healthy' ? (elapsed / 2) * 100 : elapsed === 0 ? 100 : 0;
  const maxAgeSec = simMode === 'failure' ? Math.min(20, elapsed) : 0;
  const lisSec = simMode === 'failure' ? Math.max(0, Math.min(15, elapsed - 20)) : 0;
  const lrnSec = simMode === 'failure' ? Math.max(0, Math.min(15, elapsed - 35)) : 0;

  const getCaption = () => {
    if (simMode === 'healthy') {
      return 'Healthy link: BPDUs arrive every 2s (Hello Timer), resetting Max-Age before it expires.';
    }
    if (stage === 'hello') {
      return 'Link failure: BPDUs stop arriving — switch waits for Max-Age (20s) before reacting.';
    }
    if (stage === 'max-age') {
      return `Max-Age counting (${maxAgeSec}s / 20s): old BPDU discarded at 20s → topology change detected.`;
    }
    if (stage === 'listening') {
      return `Forward Delay 1 — Listening (${lisSec}s / 15s): STP recalculates loop-free paths.`;
    }
    if (stage === 'learning') {
      return `Forward Delay 2 — Learning (${lrnSec}s / 15s): switch learns MAC addresses before forwarding.`;
    }
    return 'Converged at 50s total (20s Max-Age + 15s Listening + 15s Learning) → Forwarding.';
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">STP Timers: Hello, Max-Age & Forward Delay</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            2s • 20s • 15s
          </span>
        </div>

        {/* Healthy vs Failure Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('healthy')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              simMode === 'healthy'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Normal (Hello 2s)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('failure')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              simMode === 'failure'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            BPDU Lost (50s Total)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Stage Jump Chips + Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'hello', label: 'Hello (2s)' },
                { id: 'max-age', label: 'Max-Age (20s)' },
                { id: 'listening', label: 'Listening (15s)' },
                { id: 'learning', label: 'Learning (15s)' },
                { id: 'forwarding', label: 'Forwarding (50s)' },
              ] as Array<{ id: Stage; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJumpStage(item.id)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                  stage === item.id
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                {item.label}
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

        {/* 3 Timer Meters */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[560px] space-y-3">
            {/* Timer Cards Row */}
            <div className="grid grid-cols-3 gap-2.5">
              {TIMER_CARDS.map((t) => {
                const isActive =
                  (t.id === 'hello' && stage === 'hello') ||
                  (t.id === 'max-age' && stage === 'max-age') ||
                  (t.id === 'fwd-delay' && (stage === 'listening' || stage === 'learning'));

                return (
                  <div
                    key={t.id}
                    className={`rounded-xl border p-3 transition-all duration-500 ${
                      isActive
                        ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/50 ring-2 ring-indigo-500/30'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold">{t.label}</span>
                      <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {t.defaultVal}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{t.role}</div>

                    {/* Individual Progress Bar */}
                    <div className="mt-2.5 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${
                          t.id === 'hello'
                            ? 'bg-emerald-500'
                            : t.id === 'max-age'
                            ? 'bg-rose-500'
                            : 'bg-amber-500'
                        }`}
                        style={{
                          width: `${
                            t.id === 'hello'
                              ? helloPct
                              : t.id === 'max-age'
                              ? (maxAgeSec / 20) * 100
                              : ((lisSec + lrnSec) / 30) * 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Combined 50-Second Convergence Timeline */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {simMode === 'healthy' ? 'Periodic BPDU Heartbeat' : 'Total Outage Timeline (50s)'}
                </span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  {simMode === 'healthy' ? `${elapsed.toFixed(1)}s / 2.0s` : `${elapsed}s / 50s`}
                </span>
              </div>

              <div className="grid grid-cols-10 gap-1 h-6 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 p-0.5 font-mono text-[10px] font-bold">
                {/* 20s = 4 cols */}
                <div
                  className={`col-span-4 rounded flex items-center justify-center transition-colors duration-500 ${
                    simMode === 'failure' && elapsed > 0
                      ? 'bg-rose-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                  }`}
                >
                  Max-Age: 20s
                </div>
                {/* 15s = 3 cols */}
                <div
                  className={`col-span-3 rounded flex items-center justify-center transition-colors duration-500 ${
                    simMode === 'failure' && elapsed > 20
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                  }`}
                >
                  Listening: 15s
                </div>
                {/* 15s = 3 cols */}
                <div
                  className={`col-span-3 rounded flex items-center justify-center transition-colors duration-500 ${
                    simMode === 'failure' && elapsed > 35
                      ? elapsed >= 50
                        ? 'bg-emerald-500 text-white'
                        : 'bg-amber-400 text-slate-900'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                  }`}
                >
                  Learning: 15s
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                stage === 'forwarding' || simMode === 'healthy'
                  ? 'bg-emerald-500'
                  : stage === 'max-age'
                  ? 'bg-rose-500'
                  : 'bg-amber-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
