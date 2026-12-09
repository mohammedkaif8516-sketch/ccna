'use client';

import React, { useState, useEffect, useCallback } from 'react';

type HsrpStateId =
  | 'disabled'
  | 'initial'
  | 'learned'
  | 'listen'
  | 'speak'
  | 'standby'
  | 'active';

interface StateMeta {
  id: HsrpStateId;
  num: number;
  label: string;
  vipKnown: boolean;
  sendingHello: boolean;
  virtualMac: boolean;
  forwarding: boolean;
  caption: string;
}

const STATES: StateMeta[] = [
  {
    id: 'disabled',
    num: 1,
    label: 'Disabled',
    vipKnown: false,
    sendingHello: false,
    virtualMac: false,
    forwarding: false,
    caption: 'Disabled: HSRP is unconfigured or the interface is administratively down.',
  },
  {
    id: 'initial',
    num: 2,
    label: 'Initial',
    vipKnown: false,
    sendingHello: false,
    virtualMac: false,
    forwarding: false,
    caption: 'Initial: Interface comes UP and starts the HSRP state machine.',
  },
  {
    id: 'learned',
    num: 3,
    label: 'Learned',
    vipKnown: false,
    sendingHello: false,
    virtualMac: false,
    forwarding: false,
    caption: 'Learned: Waiting to learn the Virtual IP from config or incoming Hellos.',
  },
  {
    id: 'listen',
    num: 4,
    label: 'Listen',
    vipKnown: true,
    sendingHello: false,
    virtualMac: false,
    forwarding: false,
    caption: 'Listen: Virtual IP is known; monitoring Hellos without being Active or Standby.',
  },
  {
    id: 'speak',
    num: 5,
    label: 'Speak',
    vipKnown: true,
    sendingHello: true,
    virtualMac: false,
    forwarding: false,
    caption: 'Speak: Participating in election by sending HSRP Hellos every 3 seconds.',
  },
  {
    id: 'standby',
    num: 6,
    label: 'Standby',
    vipKnown: true,
    sendingHello: true,
    virtualMac: false,
    forwarding: false,
    caption: 'Standby: Elected backup; exchanges Hellos and takes over if Active fails.',
  },
  {
    id: 'active',
    num: 7,
    label: 'Active',
    vipKnown: true,
    sendingHello: true,
    virtualMac: true,
    forwarding: true,
    caption: 'Active: Live gateway; answers with Virtual MAC and forwards client traffic.',
  },
];

export default function HsrpStatesVisual() {
  const [stateMachineOn, setStateMachineOn] = useState<boolean>(true);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [helloPulse, setHelloPulse] = useState<boolean>(false);

  const current = STATES[stepIndex];

  const resetSim = useCallback(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, []);

  const handleModeToggle = (enabled: boolean) => {
    setStateMachineOn(enabled);
    setStepIndex(0);
    setIsPlaying(false);
  };

  // Auto-play progression through the 7 states
  useEffect(() => {
    if (!isPlaying || !stateMachineOn) return;
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= STATES.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1700);
    return () => clearInterval(timer);
  }, [isPlaying, stateMachineOn]);

  // Calm Hello pulse animation during Speak / Standby / Active
  useEffect(() => {
    if (!stateMachineOn || !current.sendingHello) {
      setHelloPulse(false);
      return;
    }
    const timer = setInterval(() => {
      setHelloPulse((p) => !p);
    }, 1200);
    return () => clearInterval(timer);
  }, [stateMachineOn, current.sendingHello]);

  const getCaption = (): string => {
    if (!stateMachineOn) {
      return 'Without HSRP states: both routers claim Virtual IP 1.150—causing MAC flapping!';
    }
    return current.caption;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Top Control Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              FHRP · HSRP
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              7 HSRP Interface States
            </h3>
          </div>

          {/* Why It Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeToggle(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !stateMachineOn
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No State Machine
            </button>
            <button
              type="button"
              onClick={() => handleModeToggle(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                stateMachineOn
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              7-State Progression
            </button>
          </div>
        </div>

        {/* Playback Controls */}
        {stateMachineOn && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {STATES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(idx);
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    stepIndex === idx
                      ? idx === 6
                        ? 'bg-emerald-600 text-white'
                        : idx === 5
                        ? 'bg-amber-500 text-white'
                        : 'bg-indigo-600 text-white'
                      : idx < stepIndex
                      ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {s.num}. {s.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (stepIndex >= STATES.length - 1) setStepIndex(0);
                  setIsPlaying((p) => !p);
                }}
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                {isPlaying ? 'Pause' : stepIndex >= STATES.length - 1 ? 'Replay' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex((i) => (i < STATES.length - 1 ? i + 1 : 0));
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Step ({stepIndex + 1}/7)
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
        )}

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !stateMachineOn
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : stepIndex === 6
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : stepIndex === 5
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !stateMachineOn
                ? 'animate-pulse bg-rose-500'
                : stepIndex === 6
                ? 'bg-emerald-500'
                : stepIndex === 5
                ? 'bg-amber-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px]">
            {!stateMachineOn ? (
              /* WHY IT EXISTS: SPLIT-BRAIN CONFLICT SVG */
              <svg viewBox="0 0 640 200" className="h-auto w-full select-none">
                <line x1="160" y1="100" x2="275" y2="100" stroke="#e11d48" strokeWidth="3" strokeDasharray="6 4" />
                <line x1="365" y1="100" x2="480" y2="100" stroke="#e11d48" strokeWidth="3" strokeDasharray="6 4" />

                <g transform="translate(30, 56)">
                  <rect width="130" height="88" rx="10" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                  <text x="65" y="28" textAnchor="middle" className="fill-rose-900 text-xs font-bold">
                    Router R1
                  </text>
                  <text x="65" y="48" textAnchor="middle" className="fill-rose-600 font-mono text-[9px]">
                    Claims VIP 1.150
                  </text>
                  <rect x="20" y="58" width="90" height="18" rx="4" fill="#e11d48" />
                  <text x="65" y="70" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    ACTIVE!
                  </text>
                </g>

                <g transform="translate(275, 62)">
                  <rect width="90" height="76" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                  <text x="45" y="30" textAnchor="middle" className="fill-amber-950 text-xs font-bold">
                    Switch
                  </text>
                  <text x="45" y="50" textAnchor="middle" className="fill-rose-700 text-[9px] font-bold">
                    MAC FLAP ✕
                  </text>
                </g>

                <g transform="translate(480, 56)">
                  <rect width="130" height="88" rx="10" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                  <text x="65" y="28" textAnchor="middle" className="fill-rose-900 text-xs font-bold">
                    Router R2
                  </text>
                  <text x="65" y="48" textAnchor="middle" className="fill-rose-600 font-mono text-[9px]">
                    Claims VIP 1.150
                  </text>
                  <rect x="20" y="58" width="90" height="18" rx="4" fill="#e11d48" />
                  <text x="65" y="70" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    ACTIVE!
                  </text>
                </g>
              </svg>
            ) : (
              /* 7-STATE PROGRESSION PIPELINE SVG */
              <svg viewBox="0 0 680 215" className="h-auto w-full select-none">
                {/* Connecting Track Line */}
                <line x1="56" y1="68" x2="624" y2="68" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
                <line
                  x1="56"
                  y1="68"
                  x2={56 + stepIndex * 94.6}
                  y2="68"
                  stroke={stepIndex === 6 ? '#10b981' : stepIndex === 5 ? '#f59e0b' : '#4f46e5'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />

                {/* 7 State Nodes */}
                {STATES.map((s, idx) => {
                  const cx = 56 + idx * 94.6;
                  const isCurrent = idx === stepIndex;
                  const isDone = idx < stepIndex;
                  const activeFill =
                    idx === 6
                      ? '#10b981'
                      : idx === 5
                      ? '#f59e0b'
                      : '#4f46e5';

                  return (
                    <g
                      key={s.id}
                      transform={`translate(${cx}, 68)`}
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIndex(idx);
                      }}
                      className="cursor-pointer"
                    >
                      {/* Outer Pulse Ring for Current State */}
                      {isCurrent && (
                        <circle
                          cx="0"
                          cy="0"
                          r="24"
                          fill="none"
                          stroke={activeFill}
                          strokeWidth="2"
                          opacity="0.35"
                        />
                      )}

                      <circle
                        cx="0"
                        cy="0"
                        r={isCurrent ? '18' : '15'}
                        fill={isCurrent ? activeFill : isDone ? '#eef2ff' : '#ffffff'}
                        stroke={isCurrent || isDone ? activeFill : '#cbd5e1'}
                        strokeWidth="2.5"
                        className="transition-all duration-500"
                      />
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        className={`text-xs font-bold ${
                          isCurrent
                            ? 'fill-white'
                            : isDone
                            ? 'fill-indigo-700'
                            : 'fill-slate-400'
                        }`}
                      >
                        {s.num}
                      </text>
                      <text
                        x="0"
                        y="36"
                        textAnchor="middle"
                        className={`text-[10px] font-bold ${
                          isCurrent ? 'fill-slate-900' : 'fill-slate-500'
                        }`}
                      >
                        {s.label}
                      </text>
                    </g>
                  );
                })}

                {/* Live Interface Behavior Bar below Pipeline */}
                <g transform="translate(24, 130)">
                  <rect width="632" height="68" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />

                  {/* Indicator 1: Virtual IP Known */}
                  <g transform="translate(18, 14)">
                    <text x="0" y="12" className="fill-slate-400 text-[9px] font-semibold uppercase">
                      Virtual IP
                    </text>
                    <rect
                      x="0"
                      y="20"
                      width="132"
                      height="22"
                      rx="5"
                      fill={current.vipKnown ? '#ecfdf5' : '#f1f5f9'}
                      stroke={current.vipKnown ? '#10b981' : '#cbd5e1'}
                    />
                    <text
                      x="66"
                      y="34"
                      textAnchor="middle"
                      className={`text-[10px] font-bold ${
                        current.vipKnown ? 'fill-emerald-700' : 'fill-slate-500'
                      }`}
                    >
                      {current.vipKnown ? 'KNOWN (1.150)' : 'UNKNOWN'}
                    </text>
                  </g>

                  {/* Indicator 2: Hello TX (3s) */}
                  <g transform="translate(172, 14)">
                    <text x="0" y="12" className="fill-slate-400 text-[9px] font-semibold uppercase">
                      HSRP Hello (3s)
                    </text>
                    <rect
                      x="0"
                      y="20"
                      width="132"
                      height="22"
                      rx="5"
                      fill={
                        current.sendingHello
                          ? helloPulse
                            ? '#4f46e5'
                            : '#eef2ff'
                          : '#f1f5f9'
                      }
                      stroke={current.sendingHello ? '#4f46e5' : '#cbd5e1'}
                      className="transition-colors duration-700"
                    />
                    <text
                      x="66"
                      y="34"
                      textAnchor="middle"
                      className={`text-[10px] font-bold ${
                        current.sendingHello
                          ? helloPulse
                            ? 'fill-white'
                            : 'fill-indigo-700'
                          : 'fill-slate-500'
                      }`}
                    >
                      {current.sendingHello ? 'SENDING HELLO' : 'SILENT'}
                    </text>
                  </g>

                  {/* Indicator 3: Virtual MAC Reply */}
                  <g transform="translate(326, 14)">
                    <text x="0" y="12" className="fill-slate-400 text-[9px] font-semibold uppercase">
                      Virtual MAC
                    </text>
                    <rect
                      x="0"
                      y="20"
                      width="132"
                      height="22"
                      rx="5"
                      fill={current.virtualMac ? '#ecfdf5' : '#f1f5f9'}
                      stroke={current.virtualMac ? '#10b981' : '#cbd5e1'}
                    />
                    <text
                      x="66"
                      y="34"
                      textAnchor="middle"
                      className={`text-[10px] font-bold ${
                        current.virtualMac ? 'fill-emerald-700' : 'fill-slate-500'
                      }`}
                    >
                      {current.virtualMac ? 'ANSWERING ✓' : 'INACTIVE'}
                    </text>
                  </g>

                  {/* Indicator 4: Client Traffic */}
                  <g transform="translate(480, 14)">
                    <text x="0" y="12" className="fill-slate-400 text-[9px] font-semibold uppercase">
                      Client Traffic
                    </text>
                    <rect
                      x="0"
                      y="20"
                      width="132"
                      height="22"
                      rx="5"
                      fill={current.forwarding ? '#10b981' : '#f1f5f9'}
                      stroke={current.forwarding ? '#10b981' : '#cbd5e1'}
                    />
                    <text
                      x="66"
                      y="34"
                      textAnchor="middle"
                      className={`text-[10px] font-bold ${
                        current.forwarding ? 'fill-white' : 'fill-slate-500'
                      }`}
                    >
                      {current.forwarding ? 'FORWARDING →' : 'NOT FORWARDING'}
                    </text>
                  </g>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
