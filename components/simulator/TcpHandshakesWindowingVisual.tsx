'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabId = '3-way' | '4-way' | 'window';

interface WindowStep {
  step: number;
  label: string;
  ackedSegs: number;
  inFlightSegs: number;
  rwndBytes: number;
  caption: string;
}

const WINDOW_STEPS: WindowStep[] = [
  {
    step: 0,
    label: 'Initial (rwnd 3000B)',
    ackedSegs: 0,
    inFlightSegs: 3,
    rwndBytes: 3000,
    caption: 'Sender transmits Segs 1–3 (3000B). Window is full—sender waits for ACKs.',
  },
  {
    step: 1,
    label: 'ACK 1001 (rwnd 3000B)',
    ackedSegs: 1,
    inFlightSegs: 3,
    rwndBytes: 3000,
    caption: 'Seg 1 confirmed → window slides right, allowing Seg 4 to be sent.',
  },
  {
    step: 2,
    label: 'ACK 2001 (rwnd 3000B)',
    ackedSegs: 2,
    inFlightSegs: 3,
    rwndBytes: 3000,
    caption: 'Seg 2 confirmed → window slides right, allowing Seg 5 to be sent.',
  },
  {
    step: 3,
    label: 'ACK 3001 (rwnd 2000B)',
    ackedSegs: 3,
    inFlightSegs: 2,
    rwndBytes: 2000,
    caption: 'Receiver buffer filling up → advertised window shrinks to 2000B.',
  },
  {
    step: 4,
    label: 'ACK 5001 (rwnd 0B)',
    ackedSegs: 5,
    inFlightSegs: 0,
    rwndBytes: 0,
    caption: 'Zero Window (0B): receive buffer full—sender must stop transmitting.',
  },
  {
    step: 5,
    label: 'Update (rwnd 4000B)',
    ackedSegs: 5,
    inFlightSegs: 4,
    rwndBytes: 4000,
    caption: 'App reads data → receiver reopens window to 4000B; Segs 6–9 flow.',
  },
];

export default function TcpHandshakesWindowingVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('3-way');
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = activeTab === '3-way' ? 3 : activeTab === '4-way' ? 4 : WINDOW_STEPS.length - 1;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleTabChange = (next: TabId) => {
    setActiveTab(next);
    setStep(0);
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
  }, [isPlaying, maxStep]);

  // Client & Server TCP states for 3-way & 4-way
  const getStates = (): { client: string; server: string } => {
    if (activeTab === '3-way') {
      if (step === 0) return { client: 'CLOSED', server: 'LISTEN' };
      if (step === 1) return { client: 'SYN-SENT', server: 'SYN-RECEIVED' };
      if (step === 2) return { client: 'SYN-SENT', server: 'SYN-RECEIVED' };
      return { client: 'ESTABLISHED', server: 'ESTABLISHED' };
    }
    if (step === 0) return { client: 'ESTABLISHED', server: 'ESTABLISHED' };
    if (step === 1) return { client: 'FIN-WAIT-1', server: 'CLOSE-WAIT' };
    if (step === 2) return { client: 'FIN-WAIT-2', server: 'CLOSE-WAIT' };
    if (step === 3) return { client: 'FIN-WAIT-2', server: 'LAST-ACK' };
    return { client: 'TIME-WAIT → CLOSED', server: 'CLOSED' };
  };

  const states = getStates();

  const getCaption = (): string => {
    if (activeTab === 'window') {
      return WINDOW_STEPS[Math.min(step, WINDOW_STEPS.length - 1)].caption;
    }
    if (activeTab === '3-way') {
      if (step === 0) return 'Before data flows, TCP needs both sides to agree on sequence numbers & options.';
      if (step === 1) return '1) SYN (seq=1000): Client requests connection and sends its ISN + MSS/Window options.';
      if (step === 2) return '2) SYN, ACK (seq=5000, ack=1001): Server confirms Client SYN (+1) and sends its own ISN.';
      return '3) ACK (seq=1001, ack=5001): Both sides reach ESTABLISHED—full-duplex data can now flow.';
    }
    if (step === 0) return 'Full-duplex connection: each direction must close independently (4 segments total).';
    if (step === 1) return '1) FIN, ACK (seq=x): Active closer signals it has no more data to send.';
    if (step === 2) return '2) ACK (ack=x+1): Half-close—Server confirms FIN but may still send remaining data.';
    if (step === 3) return '3) FIN, ACK (seq=y): Passive closer finishes sending and requests to close its side.';
    return '4) ACK (ack=y+1): Active closer enters TIME-WAIT (2×MSL) so stray segments die out.';
  };

  const activeWin = WINDOW_STEPS[Math.min(step, WINDOW_STEPS.length - 1)];

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Layer 4 · TCP State
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              TCP 3-Way / 4-Way Handshakes &amp; Sliding Window
            </h3>
          </div>

          {/* Mode Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: '3-way', label: '3-Way Establish' },
                { id: '4-way', label: '4-Way Terminate' },
                { id: 'window', label: 'Sliding Window' },
              ] as { id: TabId; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTabChange(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === t.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            {activeTab === '3-way'
              ? 'SYN → SYN-ACK → ACK (SYN consumes 1 seq)'
              : activeTab === '4-way'
              ? 'FIN → ACK → FIN → ACK (FIN consumes 1 seq)'
              : 'MSS = 1000B · Receiver controls rwnd (Flow Control)'}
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
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            activeTab === 'window' && activeWin.rwndBytes === 0
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : step === maxStep
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              activeTab === 'window' && activeWin.rwndBytes === 0
                ? 'animate-pulse bg-rose-500'
                : step === maxStep
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {activeTab !== 'window' ? (
              /* SEQUENCE DIAGRAM: 3-WAY OR 4-WAY HANDSHAKE */
              <svg viewBox="0 0 660 275" className="h-auto w-full select-none">
                {/* Client Header & Lifeline */}
                <g transform="translate(40, 12)">
                  <rect width="150" height="50" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="75" y="21" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Client ({activeTab === '3-way' ? 'Active Open' : 'Active Closer'})
                  </text>
                  <text x="75" y="39" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                    {states.client}
                  </text>
                </g>
                <line x1="115" y1="62" x2="115" y2="255" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="5 4" />

                {/* Server Header & Lifeline */}
                <g transform="translate(470, 12)">
                  <rect width="150" height="50" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                  <text x="75" y="21" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Server ({activeTab === '3-way' ? 'Passive Open' : 'Passive Closer'})
                  </text>
                  <text x="75" y="39" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                    {states.server}
                  </text>
                </g>
                <line x1="545" y1="62" x2="545" y2="255" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="5 4" />

                {activeTab === '3-way' ? (
                  <>
                    {/* Step 1: SYN */}
                    <g style={{ opacity: step >= 1 ? 1 : 0.2 }} className="transition-opacity duration-500">
                      <line x1="120" y1="100" x2="532" y2="100" stroke="#4f46e5" strokeWidth="3" />
                      <polygon points="540,100 528,94 528,106" fill="#4f46e5" />
                      <rect x="225" y="84" width="210" height="22" rx="5" fill="#4f46e5" />
                      <text x="330" y="98" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                        1) SYN · seq=1000
                      </text>
                    </g>

                    {/* Step 2: SYN, ACK */}
                    <g style={{ opacity: step >= 2 ? 1 : 0.2 }} className="transition-opacity duration-500">
                      <line x1="540" y1="152" x2="128" y2="152" stroke="#0284c7" strokeWidth="3" />
                      <polygon points="120,152 132,146 132,158" fill="#0284c7" />
                      <rect x="200" y="136" width="260" height="22" rx="5" fill="#0284c7" />
                      <text x="330" y="150" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                        2) SYN, ACK · seq=5000, ack=1001
                      </text>
                    </g>

                    {/* Step 3: ACK */}
                    <g style={{ opacity: step >= 3 ? 1 : 0.2 }} className="transition-opacity duration-500">
                      <line x1="120" y1="204" x2="532" y2="204" stroke="#10b981" strokeWidth="3" />
                      <polygon points="540,204 528,198 528,210" fill="#10b981" />
                      <rect x="205" y="188" width="250" height="22" rx="5" fill="#10b981" />
                      <text x="330" y="202" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                        3) ACK · seq=1001, ack=5001
                      </text>
                    </g>

                    {/* Established Banner */}
                    {step === 3 && (
                      <g transform="translate(185, 232)">
                        <rect width="290" height="26" rx="6" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
                        <text x="145" y="17" textAnchor="middle" className="fill-emerald-800 text-[10px] font-bold">
                          ESTABLISHED — Full-Duplex Data Flows Both Ways ✓
                        </text>
                      </g>
                    )}
                  </>
                ) : (
                  <>
                    {/* Step 1: FIN */}
                    <g style={{ opacity: step >= 1 ? 1 : 0.2 }} className="transition-opacity duration-500">
                      <line x1="120" y1="92" x2="532" y2="92" stroke="#4f46e5" strokeWidth="3" />
                      <polygon points="540,92 528,86 528,98" fill="#4f46e5" />
                      <rect x="230" y="77" width="200" height="20" rx="5" fill="#4f46e5" />
                      <text x="330" y="90" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                        1) FIN, ACK · seq=x
                      </text>
                    </g>

                    {/* Step 2: ACK (Half-Close) */}
                    <g style={{ opacity: step >= 2 ? 1 : 0.2 }} className="transition-opacity duration-500">
                      <line x1="540" y1="136" x2="128" y2="136" stroke="#d97706" strokeWidth="3" />
                      <polygon points="120,136 132,130 132,142" fill="#d97706" />
                      <rect x="210" y="121" width="240" height="20" rx="5" fill="#d97706" />
                      <text x="330" y="134" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                        2) ACK · ack=x+1 (Half-Close)
                      </text>
                    </g>

                    {/* Step 3: 2nd FIN */}
                    <g style={{ opacity: step >= 3 ? 1 : 0.2 }} className="transition-opacity duration-500">
                      <line x1="540" y1="180" x2="128" y2="180" stroke="#0284c7" strokeWidth="3" />
                      <polygon points="120,180 132,174 132,186" fill="#0284c7" />
                      <rect x="230" y="165" width="200" height="20" rx="5" fill="#0284c7" />
                      <text x="330" y="178" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                        3) FIN, ACK · seq=y
                      </text>
                    </g>

                    {/* Step 4: 2nd ACK */}
                    <g style={{ opacity: step >= 4 ? 1 : 0.2 }} className="transition-opacity duration-500">
                      <line x1="120" y1="224" x2="532" y2="224" stroke="#10b981" strokeWidth="3" />
                      <polygon points="540,224 528,218 528,230" fill="#10b981" />
                      <rect x="200" y="209" width="260" height="20" rx="5" fill="#10b981" />
                      <text x="330" y="222" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                        4) ACK · ack=y+1 (TIME-WAIT 2×MSL)
                      </text>
                    </g>
                  </>
                )}
              </svg>
            ) : (
              /* TAB 3: SLIDING WINDOW FLOW CONTROL (9 SEGMENTS × 1000B) */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                <text x="20" y="24" className="fill-slate-900 text-xs font-bold">
                  Sender Byte Stream (Each Block = 1000B Segment) · Advertised Window (rwnd) ={' '}
                  <tspan
                    className={
                      activeWin.rwndBytes === 0 ? 'fill-rose-600 font-mono' : 'fill-indigo-700 font-mono'
                    }
                  >
                    {activeWin.rwndBytes} Bytes
                  </tspan>
                </text>

                {/* 9 Segments (Seg 1..9) */}
                {Array.from({ length: 9 }).map((_, idx) => {
                  const segNum = idx + 1;
                  const x = 20 + idx * 69;
                  const isAcked = idx < activeWin.ackedSegs;
                  const isInFlight =
                    idx >= activeWin.ackedSegs &&
                    idx < activeWin.ackedSegs + activeWin.inFlightSegs;

                  return (
                    <g key={segNum} transform={`translate(${x}, 48)`}>
                      <rect
                        width="62"
                        height="74"
                        rx="8"
                        fill={
                          isAcked
                            ? '#ecfdf5'
                            : isInFlight
                            ? '#eef2ff'
                            : '#f8fafc'
                        }
                        stroke={
                          isAcked
                            ? '#10b981'
                            : isInFlight
                            ? '#4f46e5'
                            : '#cbd5e1'
                        }
                        strokeWidth={isInFlight ? '2.4' : '1.5'}
                        className="transition-all duration-500"
                      />
                      <text x="31" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                        Seg {segNum}
                      </text>
                      <text x="31" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                        1000B
                      </text>
                      <text
                        x="31"
                        y="61"
                        textAnchor="middle"
                        className={`text-[8.5px] font-bold ${
                          isAcked
                            ? 'fill-emerald-700'
                            : isInFlight
                            ? 'fill-indigo-700'
                            : 'fill-slate-400'
                        }`}
                      >
                        {isAcked ? 'ACKed ✓' : isInFlight ? 'In Window' : 'Wait'}
                      </text>
                    </g>
                  );
                })}

                {/* Sliding Window Bracket */}
                {activeWin.inFlightSegs > 0 ? (
                  <g
                    style={{
                      transform: `translate(${20 + activeWin.ackedSegs * 69}px, 132px)`,
                      transition: 'transform 700ms ease-in-out',
                    }}
                  >
                    <rect
                      width={activeWin.inFlightSegs * 69 - 7}
                      height="26"
                      rx="6"
                      fill="#4f46e5"
                    />
                    <text
                      x={(activeWin.inFlightSegs * 69 - 7) / 2}
                      y="17"
                      textAnchor="middle"
                      className="fill-white font-mono text-[9.5px] font-bold"
                    >
                      Sliding Window ({activeWin.rwndBytes}B)
                    </text>
                  </g>
                ) : (
                  <g transform="translate(215, 132)">
                    <rect width="230" height="26" rx="6" fill="#e11d48" />
                    <text x="115" y="17" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                      ZERO WINDOW (0B) — SENDER PAUSED ✕
                    </text>
                  </g>
                )}

                {/* Legend Strip */}
                <g transform="translate(20, 178)">
                  <rect width="620" height="34" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
                  <circle cx="24" cy="17" r="5" fill="#10b981" />
                  <text x="36" y="20" className="fill-slate-700 text-[10px] font-semibold">
                    Sent &amp; ACKed (Freed)
                  </text>
                  <circle cx="195" cy="17" r="5" fill="#4f46e5" />
                  <text x="207" y="20" className="fill-slate-700 text-[10px] font-semibold">
                    In-Flight / Inside Window
                  </text>
                  <circle cx="385" cy="17" r="5" fill="#cbd5e1" />
                  <text x="397" y="20" className="fill-slate-700 text-[10px] font-semibold">
                    Beyond Window (Must Wait)
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Establish', value: '3-Way (SYN, SYN-ACK, ACK)' },
          { label: 'Terminate', value: '4-Way (FIN, ACK, FIN, ACK)' },
          { label: 'Abrupt Close', value: 'RST (No Handshake)' },
          { label: 'Max Window', value: '65,535B (~1 GiB w/ Scale)' },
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
