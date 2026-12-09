'use client';

import React, { useEffect, useState } from 'react';

type Mode = 'problem' | 'solution';
type Scenario = 'normal' | 'timer-mismatch' | 'mtu-mismatch';

interface StepMeta {
  id: number;
  packet: string;
  direction: 'none' | 'both' | 'r2-to-r1' | 'r1-to-r2';
  stateLabel: string;
  stateTone: 'slate' | 'sky' | 'indigo' | 'amber' | 'emerald' | 'rose';
  pillColor: string;
  payload: string;
  caption: string;
}

const NORMAL_STEPS: StepMeta[] = [
  {
    id: 0,
    packet: 'Ready',
    direction: 'none',
    stateLabel: 'Down',
    stateTone: 'slate',
    pillColor: 'bg-slate-600',
    payload: 'Idle',
    caption: 'Press Play or pick a packet to sync R1 and R2.',
  },
  {
    id: 1,
    packet: 'Hello',
    direction: 'both',
    stateLabel: '2-Way',
    stateTone: 'sky',
    pillColor: 'bg-sky-600',
    payload: 'Hello · 10s / 40s',
    caption: 'Hello discovers neighbours and verifies matching 10s/40s (1:4) timers.',
  },
  {
    id: 2,
    packet: 'DBD',
    direction: 'r2-to-r1',
    stateLabel: 'Exchange',
    stateTone: 'indigo',
    pillColor: 'bg-indigo-600',
    payload: 'DBD · Summary + MTU 1500',
    caption: 'DBD shares lightweight LSDB summaries and checks MTU before full transfer.',
  },
  {
    id: 3,
    packet: 'LSR',
    direction: 'r1-to-r2',
    stateLabel: 'Loading',
    stateTone: 'amber',
    pillColor: 'bg-amber-600',
    payload: 'LSR · Need LSA-3, LSA-4',
    caption: 'In Loading state, LSR asks only for the missing LSAs.',
  },
  {
    id: 4,
    packet: 'LSU',
    direction: 'r2-to-r1',
    stateLabel: 'Loading',
    stateTone: 'indigo',
    pillColor: 'bg-violet-600',
    payload: 'LSU · Full LSA-3, LSA-4',
    caption: 'LSU delivers the actual requested LSAs to fill the LSDB.',
  },
  {
    id: 5,
    packet: 'LSAck',
    direction: 'r1-to-r2',
    stateLabel: 'Full',
    stateTone: 'emerald',
    pillColor: 'bg-emerald-600',
    payload: 'LSAck · Confirmed',
    caption: 'LSAck confirms error-free receipt—both routers reach Full converged state.',
  },
];

const LSAS_R2 = ['LSA-1', 'LSA-2', 'LSA-3', 'LSA-4'];

function toneBadgeClass(tone: StepMeta['stateTone']) {
  switch (tone) {
    case 'sky':
      return 'border-sky-200 bg-sky-50 text-sky-700';
    case 'indigo':
      return 'border-indigo-200 bg-indigo-50 text-indigo-700';
    case 'amber':
      return 'border-amber-200 bg-amber-50 text-amber-700';
    case 'emerald':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'rose':
      return 'border-rose-200 bg-rose-50 text-rose-700';
    default:
      return 'border-slate-200 bg-slate-100 text-slate-600';
  }
}

export default function OspfPacketTypesVisual() {
  const [mode, setMode] = useState<Mode>('solution');
  const [scenario, setScenario] = useState<Scenario>('normal');
  const [step, setStep] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [animKey, setAnimKey] = useState<number>(0);
  const [floodTick, setFloodTick] = useState<number>(0);

  // Calm auto-play for Normal Sync (2.8s per step)
  useEffect(() => {
    if (mode !== 'solution' || scenario !== 'normal' || !isPlaying) return;
    const timer = setInterval(() => {
      setStep((prev) => {
        const next = prev >= 5 ? 1 : prev + 1;
        setAnimKey((k) => k + 1);
        return next;
      });
    }, 2800);
    return () => clearInterval(timer);
  }, [mode, scenario, isPlaying]);

  // Calm looping flood pulse in Problem mode (2.4s cycle)
  useEffect(() => {
    if (mode !== 'problem') return;
    const timer = setInterval(() => {
      setFloodTick((t) => t + 1);
    }, 2400);
    return () => clearInterval(timer);
  }, [mode]);

  const selectMode = (nextMode: Mode) => {
    setMode(nextMode);
    setIsPlaying(false);
    setAnimKey((k) => k + 1);
  };

  const selectScenario = (nextScenario: Scenario) => {
    setScenario(nextScenario);
    setIsPlaying(false);
    setStep(nextScenario === 'normal' ? 1 : 0);
    setAnimKey((k) => k + 1);
  };

  const selectStep = (targetStep: number) => {
    setScenario('normal');
    setIsPlaying(false);
    setStep(targetStep);
    setAnimKey((k) => k + 1);
  };

  const handleNextStep = () => {
    setScenario('normal');
    setIsPlaying(false);
    setStep((prev) => (prev >= 5 ? 1 : prev + 1));
    setAnimKey((k) => k + 1);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setScenario('normal');
    setStep(0);
    setAnimKey((k) => k + 1);
  };

  const currentStepMeta: StepMeta =
    mode === 'problem'
      ? {
          id: -1,
          packet: 'Blind Dump',
          direction: 'r2-to-r1',
          stateLabel: 'Congested',
          stateTone: 'rose',
          pillColor: 'bg-rose-600',
          payload: 'FULL LSDB ×4 (No Ack)',
          caption: 'Blind full-database dumps waste bandwidth, duplicate records, and never confirm delivery.',
        }
      : scenario === 'timer-mismatch'
        ? {
            id: -2,
            packet: 'Hello',
            direction: 'both',
            stateLabel: 'Down',
            stateTone: 'rose',
            pillColor: 'bg-rose-600',
            payload: '10s/40s ≠ 15s/60s',
            caption: 'Mismatched Hello/Dead timers prevent OSPF neighborship from forming.',
          }
        : scenario === 'mtu-mismatch'
          ? {
              id: -3,
              packet: 'DBD',
              direction: 'both',
              stateLabel: 'Stuck: ExStart',
              stateTone: 'rose',
              pillColor: 'bg-rose-600',
              payload: 'MTU 1500 ≠ 1400',
              caption: 'MTU mismatch during DBD exchange leaves neighbours stuck in ExStart.',
            }
          : NORMAL_STEPS[step];

  // Determine R1's visible LSDB items
  const r1HasMissingHighlighted = mode === 'solution' && scenario === 'normal' && (step === 2 || step === 3);
  const r1HasSynced = mode === 'solution' && scenario === 'normal' && step >= 4;
  const r1FullyConverged = mode === 'solution' && scenario === 'normal' && step === 5;

  return (
    <div className="w-full space-y-3 select-none">
      <style>{`
        @keyframes ospfMoveR2ToR1 {
          0% { transform: translateX(175px); opacity: 0; }
          12% { opacity: 1; }
          88% { opacity: 1; }
          100% { transform: translateX(-175px); opacity: 0.95; }
        }
        @keyframes ospfMoveR1ToR2 {
          0% { transform: translateX(-175px); opacity: 0; }
          12% { opacity: 1; }
          88% { opacity: 1; }
          100% { transform: translateX(175px); opacity: 0.95; }
        }
        @keyframes ospfCollideLeft {
          0% { transform: translateX(-155px); opacity: 0; }
          15% { opacity: 1; }
          65% { transform: translateX(-18px); opacity: 1; }
          100% { transform: translateX(-32px); opacity: 0.9; }
        }
        @keyframes ospfCollideRight {
          0% { transform: translateX(155px); opacity: 0; }
          15% { opacity: 1; }
          65% { transform: translateX(18px); opacity: 1; }
          100% { transform: translateX(32px); opacity: 0.9; }
        }
        .ospf-anim-r2-r1 {
          animation: ospfMoveR2ToR1 1600ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        .ospf-anim-r1-r2 {
          animation: ospfMoveR1ToR2 1600ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        .ospf-anim-collide-l {
          animation: ospfCollideLeft 1500ms ease-out forwards;
        }
        .ospf-anim-collide-r {
          animation: ospfCollideRight 1500ms ease-out forwards;
        }
      `}</style>

      {/* Main Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {/* Top Bar: Title + Why It Exists Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              OSPF Packet Exchange
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${toneBadgeClass(
                currentStepMeta.stateTone
              )}`}
            >
              {currentStepMeta.stateLabel}
            </span>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => selectMode('problem')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === 'problem'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Blind Flooding
            </button>
            <button
              type="button"
              onClick={() => selectMode('solution')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === 'solution'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              5-Packet Sync
            </button>
          </div>
        </div>

        {/* Scenario Chips (Only in Solution Mode) */}
        {mode === 'solution' && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-white px-4 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectScenario('normal')}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  scenario === 'normal'
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                Normal Sync
              </button>
              <button
                type="button"
                onClick={() => selectScenario('timer-mismatch')}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  scenario === 'timer-mismatch'
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                Timer Mismatch
              </button>
              <button
                type="button"
                onClick={() => selectScenario('mtu-mismatch')}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  scenario === 'mtu-mismatch'
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                MTU Mismatch
              </button>
            </div>

            {scenario === 'normal' && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (!isPlaying && step === 0) {
                      setStep(1);
                      setAnimKey((k) => k + 1);
                    }
                    setIsPlaying((p) => !p);
                  }}
                  className="rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800"
                >
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Step
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>
            )}
          </div>
        )}

        {/* Interactive Stage */}
        <div className="w-full overflow-x-auto bg-slate-50/40 p-4">
          <div className="min-w-[600px]">
            {/* Topology + Animated Link */}
            <div className="grid grid-cols-[160px_1fr_160px] items-center gap-3">
              {/* Router R1 Card */}
              <div
                className={`rounded-xl border p-3 transition-colors duration-500 ${
                  r1FullyConverged
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : mode === 'problem' || scenario !== 'normal'
                      ? 'border-rose-200 bg-white'
                      : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                      R1
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-800">Router 1</div>
                      <div className="text-[10px] font-mono text-slate-500">1.1.1.1</div>
                    </div>
                  </div>
                </div>

                {/* Interface Params */}
                <div className="mt-2.5 flex flex-wrap gap-1 border-t border-slate-100 pt-2 text-[10px] font-mono">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">
                    H:10s / D:40s
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">
                    MTU 1500
                  </span>
                </div>

                {/* R1 LSDB */}
                <div className="mt-2.5">
                  <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    <span>R1 LSDB</span>
                    {r1FullyConverged && <span className="text-emerald-600">Synced</span>}
                    {mode === 'problem' && <span className="text-rose-600">Dup Flood</span>}
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {LSAS_R2.map((lsa, idx) => {
                      const initiallyHas = idx < 2;
                      const isMissing = !initiallyHas && !r1HasSynced;
                      const isNewlyAdded = !initiallyHas && r1HasSynced;
                      return (
                        <div
                          key={lsa}
                          className={`rounded border px-1.5 py-1 text-center font-mono text-[10px] font-semibold transition-all duration-700 ${
                            mode === 'problem' && initiallyHas
                              ? 'border-rose-300 bg-rose-50 text-rose-700'
                              : isNewlyAdded
                                ? 'border-emerald-300 bg-emerald-100 text-emerald-800'
                                : isMissing && r1HasMissingHighlighted
                                  ? 'border-dashed border-amber-400 bg-amber-50 text-amber-700'
                                  : initiallyHas
                                    ? 'border-slate-200 bg-slate-50 text-slate-700'
                                    : 'border-dashed border-slate-200 bg-white text-slate-300'
                          }`}
                        >
                          {lsa}
                          {mode === 'problem' && initiallyHas ? ' ×2' : ''}
                          {isMissing && r1HasMissingHighlighted ? ' ?' : ''}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Center Wire & Animated Packets */}
              <div className="relative flex h-40 flex-col items-center justify-center">
                {/* Link Line */}
                <div
                  className={`h-1 w-full rounded-full transition-colors duration-500 ${
                    mode === 'problem' || scenario !== 'normal'
                      ? 'bg-rose-200'
                      : r1FullyConverged
                        ? 'bg-emerald-300'
                        : 'bg-slate-200'
                  }`}
                />

                {/* Animated Packet Layer */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
                  {/* Problem Mode: Repeated Heavy Blind Dump */}
                  {mode === 'problem' && (
                    <div
                      key={`flood-${floodTick}`}
                      className="ospf-anim-r2-r1 flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-md"
                    >
                      <span>←</span>
                      <span>FULL DB DUMP (LSA 1–4)</span>
                    </div>
                  )}

                  {/* Normal Sync: Bidirectional Hello */}
                  {mode === 'solution' && scenario === 'normal' && step === 1 && (
                    <div key={`step1-${animKey}`} className="relative flex w-full flex-col items-center gap-2">
                      <div className="ospf-anim-r1-r2 rounded-full bg-sky-600 px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                        Hello (10s/40s) →
                      </div>
                      <div className="ospf-anim-r2-r1 rounded-full bg-sky-600 px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                        ← Hello (10s/40s)
                      </div>
                    </div>
                  )}

                  {/* Normal Sync: R2 -> R1 (DBD / LSU) */}
                  {mode === 'solution' &&
                    scenario === 'normal' &&
                    (step === 2 || step === 4) && (
                      <div
                        key={`step-${step}-${animKey}`}
                        className={`ospf-anim-r2-r1 rounded-full px-3 py-1.5 text-[11px] font-bold text-white shadow-md ${currentStepMeta.pillColor}`}
                      >
                        ← {currentStepMeta.payload}
                      </div>
                    )}

                  {/* Normal Sync: R1 -> R2 (LSR / LSAck) */}
                  {mode === 'solution' &&
                    scenario === 'normal' &&
                    (step === 3 || step === 5) && (
                      <div
                        key={`step-${step}-${animKey}`}
                        className={`ospf-anim-r1-r2 rounded-full px-3 py-1.5 text-[11px] font-bold text-white shadow-md ${currentStepMeta.pillColor}`}
                      >
                        {currentStepMeta.payload} →
                      </div>
                    )}

                  {/* Fault Scenarios: Collide & Drop */}
                  {mode === 'solution' && scenario !== 'normal' && (
                    <div key={`fault-${scenario}-${animKey}`} className="relative flex items-center justify-center">
                      <div className="ospf-anim-collide-l rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-bold text-white shadow">
                        {scenario === 'timer-mismatch' ? '10s / 40s' : 'MTU 1500'}
                      </div>
                      <span className="z-10 mx-1 flex h-6 w-6 items-center justify-center rounded-full border border-rose-300 bg-rose-100 text-xs font-black text-rose-700">
                        ✕
                      </span>
                      <div className="ospf-anim-collide-r rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-bold text-white shadow">
                        {scenario === 'timer-mismatch' ? '15s / 60s' : 'MTU 1400'}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Wire Telemetry Pill */}
                <div className="absolute bottom-1 flex items-center gap-2">
                  {mode === 'problem' ? (
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-semibold text-rose-700">
                      Link Load: 94% Wasted · Unacknowledged
                    </span>
                  ) : (
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-medium text-slate-600">
                      {step === 4
                        ? 'LSA Pool: 7 Basic / 9 Total Types'
                        : step === 1 || scenario === 'timer-mismatch'
                          ? 'Timer Ratio · 1:4 (Hello 10s : Dead 40s)'
                          : 'IP Protocol 89 · Targeted Sync'}
                    </span>
                  )}
                </div>
              </div>

              {/* Router R2 Card */}
              <div
                className={`rounded-xl border p-3 transition-colors duration-500 ${
                  r1FullyConverged
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                    R2
                  </span>
                  <div>
                    <div className="text-xs font-bold text-slate-800">Router 2</div>
                    <div className="text-[10px] font-mono text-slate-500">2.2.2.2</div>
                  </div>
                </div>

                {/* Interface Params */}
                <div className="mt-2.5 flex flex-wrap gap-1 border-t border-slate-100 pt-2 text-[10px] font-mono">
                  <span
                    className={`rounded px-1.5 py-0.5 ${
                      mode === 'solution' && scenario === 'timer-mismatch'
                        ? 'bg-rose-100 font-bold text-rose-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {mode === 'solution' && scenario === 'timer-mismatch'
                      ? 'H:15s / D:60s'
                      : 'H:10s / D:40s'}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 ${
                      mode === 'solution' && scenario === 'mtu-mismatch'
                        ? 'bg-rose-100 font-bold text-rose-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {mode === 'solution' && scenario === 'mtu-mismatch'
                      ? 'MTU 1400'
                      : 'MTU 1500'}
                  </span>
                </div>

                {/* R2 LSDB */}
                <div className="mt-2.5">
                  <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    <span>R2 LSDB</span>
                    <span className="text-emerald-600">4 LSAs</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {LSAS_R2.map((lsa, idx) => {
                      const requested =
                        mode === 'solution' &&
                        scenario === 'normal' &&
                        (step === 3 || step === 4) &&
                        idx >= 2;
                      return (
                        <div
                          key={lsa}
                          className={`rounded border px-1.5 py-1 text-center font-mono text-[10px] font-semibold transition-all duration-500 ${
                            requested
                              ? 'border-indigo-300 bg-indigo-100 text-indigo-800'
                              : r1FullyConverged
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          {lsa}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* 5-Packet Interactive Stepper (Solution Mode) */}
            {mode === 'solution' && (
              <div className="mt-4 grid grid-cols-5 gap-2">
                {NORMAL_STEPS.slice(1).map((item) => {
                  const active = scenario === 'normal' && step === item.id;
                  const passed = scenario === 'normal' && step > item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectStep(item.id)}
                      className={`flex flex-col items-start rounded-lg border p-2 text-left transition-all ${
                        active
                          ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500'
                          : passed
                            ? 'border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-800">
                          {item.id}. {item.packet}
                        </span>
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            active
                              ? 'bg-indigo-600'
                              : passed
                                ? 'bg-emerald-500'
                                : 'bg-slate-300'
                          }`}
                        />
                      </div>
                      <span className="mt-0.5 text-[10px] font-medium text-slate-500">
                        {item.id === 1 && 'Discover (1:4)'}
                        {item.id === 2 && 'LSDB Summary'}
                        {item.id === 3 && 'Ask Missing'}
                        {item.id === 4 && 'Send LSAs'}
                        {item.id === 5 && 'Confirm → Full'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic 1-Line Caption Bar */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-2.5">
          <p className="text-xs font-medium text-slate-700">{currentStepMeta.caption}</p>
          <span className="shrink-0 font-mono text-[10px] font-semibold text-slate-400">
            {mode === 'problem'
              ? 'NO SYNC'
              : scenario === 'normal'
                ? `STEP ${step}/5`
                : 'FAULT'}
          </span>
        </div>
      </div>
    </div>
  );
}