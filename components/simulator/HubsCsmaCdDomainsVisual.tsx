'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabId = 'traffic' | 'loop';
type TrafficScenario = 'broadcast' | 'collision' | 'corrupt';

export default function HubsCsmaCdDomainsVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('traffic');
  const [scenario, setScenario] = useState<TrafficScenario>('broadcast');
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Tab 2: Hub Loop (No STP)
  const [loopClosed, setLoopClosed] = useState<boolean>(true);
  const [loopTick, setLoopTick] = useState<number>(0);

  const maxStep = 2;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isPlaying || activeTab !== 'traffic') return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1600);
    return () => clearInterval(timer);
  }, [isPlaying, activeTab]);

  useEffect(() => {
    if (activeTab !== 'loop' || !loopClosed) return;
    const timer = setInterval(() => {
      setLoopTick((t) => (t + 1) % 3);
    }, 800);
    return () => clearInterval(timer);
  }, [activeTab, loopClosed]);

  const getCaption = (): string => {
    if (activeTab === 'loop') {
      return loopClosed
        ? 'No STP in Hubs: closed connection creates an infinite broadcast loop consuming all bandwidth!'
        : 'Open topology: without a closed loop, hub traffic stops at endpoints.';
    }
    if (scenario === 'collision') {
      if (step === 0) return 'Half-Duplex + 1 Collision Domain: PC-A and PC-C transmit at the same instant.';
      if (step === 1) return 'COLLISION! Signals clash inside the shared hub medium.';
      return 'CSMA/CD detects the collision—devices back off, listen for a free medium, and retry.';
    }
    if (scenario === 'corrupt') {
      if (step === 0) return 'PC-A sends a corrupted frame into the Layer 1 Hub.';
      if (step === 1) return 'No Error Checking: Hub cannot inspect headers—forwards the corrupted frame to all ports.';
      return 'Every port receives the corrupted frame; host NICs must discard it.';
    }
    if (step === 0) return 'PC-A sends a frame addressed to PC-B (Hub has no MAC table to look up).';
    if (step === 1) return '1 Broadcast Domain: Hub floods the frame out every port except the incoming port.';
    return 'PC-B checks L2/L3 headers and accepts; PC-C and PC-D discard it.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Layer 1 · Hub
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Hubs: CSMA/CD, Domains &amp; Loops
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('traffic');
                setIsPlaying(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'traffic'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Broadcast &amp; Collision
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('loop');
                setIsPlaying(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'loop'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              No STP (Hub Loop)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {activeTab === 'traffic' ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'broadcast', label: 'Always Broadcasts' },
                    { id: 'collision', label: 'Collision (CSMA/CD)' },
                    { id: 'corrupt', label: 'Corrupt Frame' },
                  ] as { id: TrafficScenario; label: string }[]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setScenario(s.id);
                      setStep(0);
                      setIsPlaying(false);
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      scenario === s.id
                        ? s.id === 'broadcast'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-rose-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (step >= maxStep) setStep(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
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
            </>
          ) : (
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setLoopClosed(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  !loopClosed
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Open Chain (No Loop)
              </button>
              <button
                type="button"
                onClick={() => setLoopClosed(true)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  loopClosed
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Closed Connection (Loop Storm)
              </button>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            (activeTab === 'loop' && loopClosed) ||
            (activeTab === 'traffic' && scenario !== 'broadcast' && step >= 1)
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : activeTab === 'loop' && !loopClosed
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              (activeTab === 'loop' && loopClosed) ||
              (activeTab === 'traffic' && scenario !== 'broadcast' && step >= 1)
                ? 'animate-pulse bg-rose-500'
                : activeTab === 'loop' && !loopClosed
                ? 'bg-emerald-500'
                : 'bg-amber-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {activeTab === 'traffic' ? (
              /* TAB 1: 4-PC HUB SINGLE BROADCAST & COLLISION DOMAIN */
              <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
                {/* Single Broadcast + Single Collision Domain Boundary */}
                <rect
                  x="18"
                  y="14"
                  width="624"
                  height="222"
                  rx="16"
                  fill="#fffbeb"
                  fillOpacity="0.45"
                  stroke={scenario === 'collision' && step >= 1 ? '#e11d48' : '#d97706'}
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
                <rect
                  x="175"
                  y="4"
                  width="310"
                  height="20"
                  rx="5"
                  fill={scenario === 'collision' && step >= 1 ? '#e11d48' : '#d97706'}
                />
                <text x="330" y="17" textAnchor="middle" className="fill-white text-[9px] font-bold uppercase tracking-wide">
                  1 Single Broadcast Domain · 1 Single Collision Domain
                </text>

                {/* Links from Hub (330, 125) to 4 PCs */}
                <line
                  x1="150"
                  y1="72"
                  x2="270"
                  y2="112"
                  stroke={step >= 1 ? (scenario === 'broadcast' ? '#4f46e5' : '#e11d48') : '#94a3b8'}
                  strokeWidth={step >= 1 ? '3.5' : '2.5'}
                />
                <line
                  x1="150"
                  y1="178"
                  x2="270"
                  y2="138"
                  stroke={
                    step >= 1
                      ? scenario === 'collision'
                        ? '#e11d48'
                        : '#f59e0b'
                      : '#94a3b8'
                  }
                  strokeWidth={step >= 1 ? '3.5' : '2.5'}
                />
                <line
                  x1="390"
                  y1="112"
                  x2="510"
                  y2="72"
                  stroke={
                    step >= 1 && scenario !== 'collision'
                      ? scenario === 'corrupt'
                        ? '#e11d48'
                        : '#10b981'
                      : '#94a3b8'
                  }
                  strokeWidth={step >= 1 && scenario !== 'collision' ? '3.5' : '2.5'}
                />
                <line
                  x1="390"
                  y1="138"
                  x2="510"
                  y2="178"
                  stroke={
                    step >= 1 && scenario !== 'collision'
                      ? scenario === 'corrupt'
                        ? '#e11d48'
                        : '#f59e0b'
                      : '#94a3b8'
                  }
                  strokeWidth={step >= 1 && scenario !== 'collision' ? '3.5' : '2.5'}
                />

                {/* Central Layer 1 Hub */}
                <g transform="translate(270, 86)">
                  <rect
                    width="120"
                    height="78"
                    rx="12"
                    fill={scenario === 'collision' && step >= 1 ? '#fff1f2' : '#ffffff'}
                    stroke={scenario === 'collision' && step >= 1 ? '#e11d48' : '#d97706'}
                    strokeWidth="2.5"
                  />
                  <text x="60" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    L1 Hub
                  </text>
                  <text x="60" y="43" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    No MAC Table
                  </text>
                  <rect
                    x="12"
                    y="52"
                    width="96"
                    height="18"
                    rx="4"
                    fill={scenario === 'collision' && step >= 1 ? '#e11d48' : '#d97706'}
                  />
                  <text x="60" y="64" textAnchor="middle" className="fill-white text-[8.5px] font-bold">
                    {scenario === 'collision' && step >= 1
                      ? 'COLLISION! ✕'
                      : 'HALF-DUPLEX'}
                  </text>
                </g>

                {/* PC-A (Top Left - Sender) */}
                <g transform="translate(36, 42)">
                  <rect width="114" height="60" rx="9" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="57" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    PC-A
                  </text>
                  <text x="57" y="43" textAnchor="middle" className="fill-indigo-700 text-[9px] font-semibold">
                    {scenario === 'corrupt' ? 'Sends Corrupt' : 'Sender → PC-B'}
                  </text>
                </g>

                {/* PC-C (Bottom Left - Colliding Sender / Bystander) */}
                <g transform="translate(36, 148)">
                  <rect
                    width="114"
                    height="60"
                    rx="9"
                    fill={scenario === 'collision' ? '#fff1f2' : '#f8fafc'}
                    stroke={scenario === 'collision' ? '#e11d48' : '#64748b'}
                    strokeWidth="1.8"
                  />
                  <text x="57" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    PC-C
                  </text>
                  <text
                    x="57"
                    y="43"
                    textAnchor="middle"
                    className={`text-[9px] font-semibold ${
                      scenario === 'collision'
                        ? 'fill-rose-600'
                        : step === 2
                        ? 'fill-amber-700'
                        : 'fill-slate-500'
                    }`}
                  >
                    {scenario === 'collision'
                      ? step === 2
                        ? 'CSMA/CD Backoff'
                        : 'Also Sends!'
                      : step === 2
                      ? 'Discards ✕'
                      : 'Listening'}
                  </text>
                </g>

                {/* PC-B (Top Right - Intended Target) */}
                <g transform="translate(510, 42)">
                  <rect
                    width="114"
                    height="60"
                    rx="9"
                    fill={
                      step === 2 && scenario === 'broadcast'
                        ? '#ecfdf5'
                        : step === 2 && scenario === 'corrupt'
                        ? '#fff1f2'
                        : '#f8fafc'
                    }
                    stroke={
                      step === 2 && scenario === 'broadcast'
                        ? '#10b981'
                        : step === 2 && scenario === 'corrupt'
                        ? '#e11d48'
                        : '#64748b'
                    }
                    strokeWidth="2"
                  />
                  <text x="57" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    PC-B (Target)
                  </text>
                  <text
                    x="57"
                    y="43"
                    textAnchor="middle"
                    className={`text-[9px] font-semibold ${
                      step === 2 && scenario === 'broadcast'
                        ? 'fill-emerald-700'
                        : step === 2 && scenario === 'corrupt'
                        ? 'fill-rose-600'
                        : 'fill-slate-500'
                    }`}
                  >
                    {step === 2
                      ? scenario === 'broadcast'
                        ? 'Accepts ✓'
                        : scenario === 'corrupt'
                        ? 'Corrupt ✕'
                        : 'No Frame'
                      : 'Waiting'}
                  </text>
                </g>

                {/* PC-D (Bottom Right - Bystander) */}
                <g transform="translate(510, 148)">
                  <rect width="114" height="60" rx="9" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" />
                  <text x="57" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    PC-D
                  </text>
                  <text
                    x="57"
                    y="43"
                    textAnchor="middle"
                    className={`text-[9px] font-semibold ${
                      step === 2 && scenario !== 'collision'
                        ? 'fill-amber-700'
                        : 'fill-slate-500'
                    }`}
                  >
                    {step === 2 && scenario !== 'collision' ? 'Discards ✕' : 'Listening'}
                  </text>
                </g>

                {/* Animated Frame Badges */}
                {step >= 1 && scenario !== 'collision' && (
                  <>
                    <circle
                      cx={step === 1 ? 450 : 500}
                      cy={step === 1 ? 92 : 76}
                      r="7"
                      fill={scenario === 'corrupt' ? '#e11d48' : '#10b981'}
                      className="transition-all duration-700"
                    />
                    <circle
                      cx={step === 1 ? 450 : 500}
                      cy={step === 1 ? 158 : 174}
                      r="7"
                      fill={scenario === 'corrupt' ? '#e11d48' : '#f59e0b'}
                      className="transition-all duration-700"
                    />
                    <circle
                      cx={step === 1 ? 210 : 160}
                      cy={step === 1 ? 158 : 174}
                      r="7"
                      fill={scenario === 'corrupt' ? '#e11d48' : '#f59e0b'}
                      className="transition-all duration-700"
                    />
                  </>
                )}
              </svg>
            ) : (
              /* TAB 2: MULTIPLE HUBS LOOP (NO STP) */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                {/* Hub 1 -> Hub 2 */}
                <line x1="275" y1="68" x2="185" y2="152" stroke={loopClosed ? '#e11d48' : '#4f46e5'} strokeWidth="3.5" />
                {/* Hub 1 -> Hub 3 */}
                <line x1="385" y1="68" x2="475" y2="152" stroke={loopClosed ? '#e11d48' : '#4f46e5'} strokeWidth="3.5" />
                {/* Hub 2 -> Hub 3 (Loop Link) */}
                <line
                  x1="230"
                  y1="176"
                  x2="430"
                  y2="176"
                  stroke={loopClosed ? '#e11d48' : '#cbd5e1'}
                  strokeWidth={loopClosed ? '4' : '2'}
                  strokeDasharray={loopClosed ? undefined : '6 5'}
                />

                {/* Hub 1 (Top) */}
                <g transform="translate(275, 24)">
                  <rect width="110" height="54" rx="10" fill={loopClosed ? '#fff1f2' : '#eef2ff'} stroke={loopClosed ? '#e11d48' : '#4f46e5'} strokeWidth="2.2" />
                  <text x="55" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Hub 1
                  </text>
                  <text x="55" y="42" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    No STP
                  </text>
                </g>

                {/* Hub 2 (Bottom Left) */}
                <g transform="translate(120, 148)">
                  <rect width="110" height="54" rx="10" fill={loopClosed ? '#fff1f2' : '#eef2ff'} stroke={loopClosed ? '#e11d48' : '#4f46e5'} strokeWidth="2.2" />
                  <text x="55" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Hub 2
                  </text>
                  <text x="55" y="42" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    No STP
                  </text>
                </g>

                {/* Hub 3 (Bottom Right) */}
                <g transform="translate(430, 148)">
                  <rect width="110" height="54" rx="10" fill={loopClosed ? '#fff1f2' : '#eef2ff'} stroke={loopClosed ? '#e11d48' : '#4f46e5'} strokeWidth="2.2" />
                  <text x="55" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Hub 3
                  </text>
                  <text x="55" y="42" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    No STP
                  </text>
                </g>

                {/* Center Status Badge */}
                <g transform="translate(238, 106)">
                  <rect width="184" height="28" rx="6" fill={loopClosed ? '#e11d48' : '#10b981'} />
                  <text x="92" y="17" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    {loopClosed ? 'INFINITE LOOP · 100% BW ✕' : 'OPEN LINK · NO LOOP ✓'}
                  </text>
                </g>

                {/* Looping Packet Dot */}
                {loopClosed && (
                  <circle
                    cx={loopTick === 0 ? 330 : loopTick === 1 ? 485 : 175}
                    cy={loopTick === 0 ? 52 : 176}
                    r="8"
                    fill="#e11d48"
                    className="transition-all duration-700"
                  />
                )}
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Layer', value: 'Layer 1 (Physical)' },
          { label: 'Duplex / Access', value: 'Half-Duplex · CSMA/CD' },
          { label: 'Wireless Equiv.', value: 'CSMA/CA (Avoidance)' },
          { label: 'Domains', value: '1 Broadcast · 1 Collision' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm"
          >
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {item.label}
            </div>
            <div className="mt-0.5 text-xs font-bold text-slate-900">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
