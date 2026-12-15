'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type SafetyMode = 'no-delay' | 'stp-states';
type PortStateId = 'disabled' | 'blocking' | 'listening' | 'learning' | 'forwarding';

interface StateDef {
  id: PortStateId;
  code: string;
  label: string;
  led: 'off' | 'red' | 'amber' | 'green';
  duration: string;
  bpdus: boolean;
  macLearn: boolean;
  dataFwd: boolean;
  stsCli: string;
  caption: string;
}

const STATES: StateDef[] = [
  {
    id: 'disabled',
    code: 'DIS',
    label: '1. Disabled',
    led: 'off',
    duration: 'Admin Down',
    bpdus: false,
    macLearn: false,
    dataFwd: false,
    stsCli: 'DIS (shutdown / err-disabled)',
    caption: 'Disabled: port is shutdown or err-disabled — no BPDUs or data traffic.',
  },
  {
    id: 'blocking',
    code: 'BLK',
    label: '2. Blocking',
    led: 'red',
    duration: 'Initial',
    bpdus: true,
    macLearn: false,
    dataFwd: false,
    stsCli: 'BLK',
    caption: 'Blocking: initial state after no shutdown — BPDUs only, no MAC learning or data.',
  },
  {
    id: 'listening',
    code: 'LIS',
    label: '3. Listening',
    led: 'amber',
    duration: '15 sec',
    bpdus: true,
    macLearn: false,
    dataFwd: false,
    stsCli: 'LIS',
    caption: 'Listening (15s Amber): exchanges BPDUs to elect Root Bridge, RP, DP, and BP.',
  },
  {
    id: 'learning',
    code: 'LRN',
    label: '4. Learning',
    led: 'amber',
    duration: '15 sec',
    bpdus: true,
    macLearn: true,
    dataFwd: false,
    stsCli: 'LRN',
    caption: 'Learning (15s Amber): builds MAC address table before forwarding data frames.',
  },
  {
    id: 'forwarding',
    code: 'FWD',
    label: '5. Forwarding',
    led: 'green',
    duration: 'Active',
    bpdus: true,
    macLearn: true,
    dataFwd: true,
    stsCli: 'FWD',
    caption: 'Forwarding (Green): fully active — forwards data frames and BPDUs (RP / DP).',
  },
];

export default function StpSwitchportStatesVisual() {
  const [safetyMode, setSafetyMode] = useState<SafetyMode>('stp-states');
  const [stateIdx, setStateIdx] = useState<number>(1); // Start at Blocking
  const [timerPct, setTimerPct] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const rafRef = useRef<number | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (timeoutRef.current !== null) clearTimeout(timeoutRef.current);
    rafRef.current = null;
    timeoutRef.current = null;
  }, []);

  const current = STATES[stateIdx];
  const isTimedState = current.id === 'listening' || current.id === 'learning';

  // Animate 15s Forward Delay bar calmly when in Listening or Learning
  useEffect(() => {
    clearTimers();
    if (safetyMode === 'no-delay') {
      setTimerPct(0);
      return;
    }

    if (isTimedState) {
      const start = performance.now();
      const durationMs = 2000;
      const tick = (now: number) => {
        const pct = Math.min(100, ((now - start) / durationMs) * 100);
        setTimerPct(pct);
        if (pct < 100) {
          rafRef.current = requestAnimationFrame(tick);
        } else if (autoPlay) {
          timeoutRef.current = setTimeout(() => {
            setStateIdx((prev) => (prev + 1) % STATES.length);
          }, 800);
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    } else {
      setTimerPct(current.id === 'forwarding' ? 100 : 0);
      if (autoPlay) {
        timeoutRef.current = setTimeout(() => {
          setStateIdx((prev) => (prev + 1) % STATES.length);
        }, 1800);
      }
    }

    return () => clearTimers();
  }, [stateIdx, autoPlay, safetyMode, isTimedState, current.id, clearTimers]);

  const handleModeToggle = (next: SafetyMode) => {
    clearTimers();
    setAutoPlay(false);
    setSafetyMode(next);
    if (next === 'no-delay') {
      setStateIdx(4);
    } else {
      setStateIdx(1);
    }
  };

  const handleStep = () => {
    clearTimers();
    setAutoPlay(false);
    setSafetyMode('stp-states');
    setStateIdx((prev) => (prev + 1) % STATES.length);
  };

  const handleReset = () => {
    clearTimers();
    setAutoPlay(false);
    setSafetyMode('stp-states');
    setStateIdx(1);
    setTimerPct(0);
  };

  const ledColor = (led: StateDef['led']) => {
    if (led === 'green') return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]';
    if (led === 'amber') return 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.7)]';
    if (led === 'red') return 'bg-rose-500';
    return 'bg-slate-400 dark:bg-slate-600';
  };

  const elapsedSec =
    current.id === 'listening'
      ? Math.round((timerPct / 100) * 15)
      : current.id === 'learning'
      ? 15 + Math.round((timerPct / 100) * 15)
      : current.id === 'forwarding'
      ? 30
      : 0;

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">STP Switchport States</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            15s + 15s = 30s
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('no-delay')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              safetyMode === 'no-delay'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Instant Forward (Loop Risk)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('stp-states')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              safetyMode === 'stp-states'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            5 STP States (Safe)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${ledColor(current.led)}`} />
            <span className="font-bold">Port f0/0:</span>
            <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5">
              {safetyMode === 'no-delay' ? 'FWD (0s — Unchecked)' : `${current.code} (${elapsedSec}s / 30s)`}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSafetyMode('stp-states');
                setAutoPlay((v) => !v);
              }}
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

        {/* 5-State Transition Pipeline */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          {safetyMode === 'no-delay' ? (
            <div className="min-w-[560px] rounded-xl border-2 border-dashed border-rose-400 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/30 p-5 text-center space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                Listening & Learning Bypassed on Inter-Switch Link
              </div>
              <div className="font-mono text-xs text-slate-700 dark:text-slate-300">
                Port jumped straight to Forwarding before BPDUs finished → temporary Layer 2 broadcast loop!
              </div>
            </div>
          ) : (
            <div className="min-w-[600px] space-y-3">
              {/* Clickable State Nodes */}
              <div className="grid grid-cols-5 gap-2">
                {STATES.map((st, idx) => {
                  const isActive = idx === stateIdx;
                  const isPast = idx < stateIdx;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        clearTimers();
                        setAutoPlay(false);
                        setStateIdx(idx);
                      }}
                      className={`rounded-xl border p-2.5 text-left transition-all duration-500 ${
                        isActive
                          ? st.led === 'green'
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 ring-2 ring-emerald-500/40'
                            : st.led === 'amber'
                            ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 ring-2 ring-amber-500/40'
                            : st.led === 'red'
                            ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-2 ring-rose-500/40'
                            : 'border-slate-500 bg-slate-100 dark:bg-slate-800 ring-2 ring-slate-400/40'
                          : isPast
                          ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 opacity-80'
                          : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 opacity-55 hover:opacity-90'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold text-slate-500">
                          {st.duration}
                        </span>
                        <span className={`h-2.5 w-2.5 rounded-full ${ledColor(st.led)}`} />
                      </div>
                      <div className="mt-1 text-xs font-bold">{st.label}</div>
                      <div className="mt-1 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {st.code}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Forward Delay Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-slate-500">
                  <span>Blocking (0s)</span>
                  <span>Listening (15s Amber)</span>
                  <span>Learning (15s Amber)</span>
                  <span>Forwarding (30s Green)</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      current.id === 'forwarding' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${(elapsedSec / 30) * 100}%` }}
                  />
                </div>
              </div>

              {/* Capability Matrix for Active State */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { label: 'Send / Recv BPDUs', ok: current.bpdus },
                  { label: 'Learn MAC Addresses', ok: current.macLearn },
                  { label: 'Forward Data Frames', ok: current.dataFwd },
                ].map((cap) => (
                  <div
                    key={cap.label}
                    className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2"
                  >
                    <span className="font-medium text-slate-700 dark:text-slate-300">{cap.label}</span>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                        cap.ok
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {cap.ok ? 'YES' : 'NO'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live Verification CLI */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200">
          <div className="min-w-[540px] space-y-1">
            <div className="text-emerald-400 font-bold">
              SW1# show spanning-tree interface f0/0
            </div>
            <div className="text-slate-400">
              Vlan        Role Sts Cost      Prio.Nbr Type
            </div>
            <div className="text-sky-300">
              VLAN0010    Desg <span className="font-bold text-amber-300">{current.stsCli}</span> 19        128.1    P2p
            </div>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                safetyMode === 'no-delay'
                  ? 'bg-rose-500'
                  : current.led === 'green'
                  ? 'bg-emerald-500'
                  : current.led === 'amber'
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
            />
            <span>
              {safetyMode === 'no-delay'
                ? 'Listening & Learning exist to prevent temporary L2 loops while STP converges.'
                : current.caption}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
