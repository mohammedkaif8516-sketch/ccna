'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ForwardingMode = 'store-forward' | 'cut-through' | 'fragment-free';

interface ModeSpec {
  id: ForwardingMode;
  label: string;
  bufferedBytes: string;
  progressPct: number;
  errorCheck: string;
  latency: string;
  useCase: string;
  color: 'emerald' | 'indigo' | 'amber';
  caption: string;
}

const MODES: ModeSpec[] = [
  {
    id: 'store-forward',
    label: 'Store & Forward',
    bufferedBytes: 'Entire Frame + CRC',
    progressPct: 100,
    errorCheck: 'Full CRC check (reliable)',
    latency: 'Highest latency',
    useCase: 'Sensitive environments where zero corrupted frames can pass',
    color: 'emerald',
    caption:
      'Store & Forward: buffers the full frame, runs a CRC check, and only forwards if intact—highest latency, strongest error checking.',
  },
  {
    id: 'cut-through',
    label: 'Cut-Through',
    bufferedBytes: 'First 6 Bytes (Dst MAC)',
    progressPct: 18,
    errorCheck: 'No error checking',
    latency: 'Lowest latency',
    useCase: 'Real-time voice & video where speed beats error inspection',
    color: 'indigo',
    caption:
      'Cut-Through: reads the destination MAC (first ~6 bytes) and forwards immediately without error checking—lowest latency.',
  },
  {
    id: 'fragment-free',
    label: 'Modified Cut-Through',
    bufferedBytes: 'First 64 Bytes',
    progressPct: 55,
    errorCheck: 'Partial check (collision window)',
    latency: 'Moderate (between both)',
    useCase: 'Balanced speed and basic collision/runts filtering',
    color: 'amber',
    caption:
      'Modified Cut-Through (Fragment-Free): buffers the first 64 bytes—where most collisions/runts occur—before forwarding.',
  },
];

export default function SwitchForwardingMethodsVisual() {
  const [mode, setMode] = useState<ForwardingMode>('store-forward');
  const [step, setStep] = useState<number>(0); // 0: Arriving, 1: Buffering/Inspecting, 2: Forwarding Out
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 2;
  const active = MODES.find((m) => m.id === mode) ?? MODES[0];

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleModeChange = (next: ForwardingMode) => {
    setMode(next);
    setStep(1);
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

  const hexColor =
    active.color === 'emerald'
      ? '#10b981'
      : active.color === 'indigo'
      ? '#4f46e5'
      : '#d97706';

  const bannerClasses =
    active.color === 'emerald'
      ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
      : active.color === 'indigo'
      ? 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
      : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200';

  const bufferedWidth = Math.round((active.progressPct / 100) * 188);

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Switching · Forwarding
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Switch Traffic Forwarding Methods
            </h3>
          </div>

          {/* 3-Mode Toggle */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  mode === m.id
                    ? 'text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                style={mode === m.id ? { backgroundColor: m.color === 'emerald' ? '#059669' : m.color === 'indigo' ? '#4f46e5' : '#d97706' } : undefined}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            Buffer Threshold: {active.bufferedBytes}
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Play Frame'}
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
        <div className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}>
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: hexColor }}
          />
          <span>{active.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: Ingress -> Switchport Buffer -> Egress */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[560px]">
            <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
              {/* Ingress Wire */}
              <line
                x1="128"
                y1="96"
                x2="216"
                y2="96"
                stroke={step >= 1 ? hexColor : '#94a3b8'}
                strokeWidth="3.5"
              />
              <polygon
                points="220,96 211,91 211,101"
                fill={step >= 1 ? hexColor : '#94a3b8'}
              />
              <text x="172" y="82" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px] font-bold">
                Ingress Frame
              </text>

              {/* Egress Wire */}
              <line
                x1="440"
                y1="96"
                x2="528"
                y2="96"
                stroke={step >= 2 ? hexColor : '#cbd5e1'}
                strokeWidth={step >= 2 ? '4' : '2.5'}
                strokeDasharray={step >= 2 ? undefined : '5 4'}
              />
              <polygon
                points="532,96 523,91 523,101"
                fill={step >= 2 ? hexColor : '#cbd5e1'}
              />
              <text x="486" y="82" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px] font-bold">
                {step >= 2 ? 'Forwarding ✓' : 'Waiting'}
              </text>

              {/* Source Host */}
              <g transform="translate(20, 56)">
                <rect width="108" height="80" rx="11" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
                <text x="54" y="34" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  Host A
                </text>
                <text x="54" y="54" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Sends Frame
                </text>
              </g>

              {/* Switchport Buffer Box */}
              <g transform="translate(220, 34)">
                <rect width="220" height="124" rx="12" fill="#0f172a" stroke={hexColor} strokeWidth="2.4" />
                <text x="110" y="24" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  {active.label}
                </text>
                <text x="110" y="42" textAnchor="middle" className="fill-slate-400 font-mono text-[8.5px]">
                  Trigger: {active.bufferedBytes}
                </text>

                {/* Frame Buffer Bar */}
                <rect x="16" y="54" width="188" height="22" rx="5" fill="#1e293b" />
                <rect
                  x="16"
                  y="54"
                  width={step >= 1 ? bufferedWidth : 20}
                  height="22"
                  rx="5"
                  fill={hexColor}
                  className="transition-all duration-500"
                />
                <text x="110" y="68.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {step === 0 ? 'Frame Entering...' : active.bufferedBytes}
                </text>

                {/* Phase Status */}
                <text x="110" y="98" textAnchor="middle" className="fill-slate-300 font-mono text-[8.5px]">
                  {step === 0
                    ? 'Stage 0: Arrival'
                    : step === 1
                    ? 'Stage 1: Inspect / Buffer'
                    : 'Stage 2: Egress Switched'}
                </text>
              </g>

              {/* Destination Host */}
              <g transform="translate(532, 56)">
                <rect
                  width="108"
                  height="80"
                  rx="11"
                  fill={step >= 2 ? '#ecfdf5' : '#f8fafc'}
                  stroke={step >= 2 ? '#10b981' : '#64748b'}
                  strokeWidth="2"
                />
                <text x="54" y="34" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  Host B
                </text>
                <text x="54" y="54" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {step >= 2 ? 'Received ✓' : 'Target Port'}
                </text>
              </g>

              {/* Bottom Trade-off Strip */}
              <g transform="translate(20, 176)">
                <rect width="620" height="32" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
                <text x="310" y="20" textAnchor="middle" className="fill-slate-700 font-mono text-[9.5px] font-semibold">
                  Error Check: {active.errorCheck}  ·  Latency: {active.latency}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Buffered Point
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            {active.bufferedBytes}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Error Checking
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            {active.errorCheck}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Best Fit
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            {active.useCase}
          </div>
        </div>
      </div>
    </div>
  );
}
