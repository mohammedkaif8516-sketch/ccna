'use client';

import React, { useState, useEffect } from 'react';

type DuplexMode = 'simplex' | 'half-duplex' | 'full-duplex';
type SessionStage = 'idle' | 'established' | 'active' | 'dropped' | 'recovered' | 'terminated';

interface DuplexMeta {
  id: DuplexMode;
  label: string;
  example: string;
  direction: string;
  leftDevice: string;
  rightDevice: string;
}

const DUPLEX_MODES: DuplexMeta[] = [
  {
    id: 'simplex',
    label: 'Simplex',
    example: 'FM Radio',
    direction: 'One-way only',
    leftDevice: 'FM Tower',
    rightDevice: 'FM Radio',
  },
  {
    id: 'half-duplex',
    label: 'Half-Duplex',
    example: 'Walkie-Talkie',
    direction: 'Two-way, one at a time',
    leftDevice: 'Unit A',
    rightDevice: 'Unit B',
  },
  {
    id: 'full-duplex',
    label: 'Full-Duplex',
    example: 'Mobile Phone',
    direction: 'Two-way, simultaneous',
    leftDevice: 'Phone A',
    rightDevice: 'Phone B',
  },
];

export default function SessionLayerDuplexVisual() {
  const [sessionManaged, setSessionManaged] = useState<boolean>(true);
  const [duplex, setDuplex] = useState<DuplexMode>('full-duplex');
  const [stage, setStage] = useState<SessionStage>('active');
  const [halfTurn, setHalfTurn] = useState<'A' | 'B'>('A');
  const [tick, setTick] = useState<number>(0);

  const activeDuplex = DUPLEX_MODES.find((d) => d.id === duplex) ?? DUPLEX_MODES[2];

  // Calm packet animation pulse
  useEffect(() => {
    if (stage === 'dropped' || stage === 'terminated' || stage === 'idle') return;
    const timer = setInterval(() => {
      setTick((t) => (t + 1) % 2);
    }, 1500);
    return () => clearInterval(timer);
  }, [stage]);

  // Auto-alternate turns in Half-Duplex when active
  useEffect(() => {
    if (duplex !== 'half-duplex' || (stage !== 'active' && stage !== 'recovered')) return;
    const timer = setInterval(() => {
      setHalfTurn((prev) => (prev === 'A' ? 'B' : 'A'));
    }, 3000);
    return () => clearInterval(timer);
  }, [duplex, stage]);

  const handleToggleManaged = (enabled: boolean) => {
    setSessionManaged(enabled);
    setStage('active');
  };

  const handleSimulateDrop = () => {
    if (stage === 'dropped') {
      if (sessionManaged) {
        setStage('recovered');
      } else {
        setStage('active');
      }
    } else {
      setStage('dropped');
    }
  };

  const isFlowing = stage === 'active' || stage === 'recovered' || stage === 'established';
  const isLost = stage === 'dropped' && !sessionManaged;

  const getCaption = (): string => {
    if (stage === 'terminated') {
      return 'Session Terminated: Layer 5 cleanly closes the dialogue and releases resources.';
    }
    if (stage === 'dropped') {
      return sessionManaged
        ? 'Link hiccup! Layer 5 pauses the session—click "Recover Session" to resume.'
        : 'No Session Layer: Link dropped and entire conversation is lost permanently.';
    }
    if (stage === 'recovered') {
      return 'Session Recovered: Layer 5 resumes right where communication left off.';
    }
    if (duplex === 'simplex') {
      return 'Simplex (FM Radio): One-way traffic only—receiver can never transmit back.';
    }
    if (duplex === 'half-duplex') {
      return `Half-Duplex (Walkie-Talkie): Two-way, taking turns — ${
        halfTurn === 'A' ? 'Unit A' : 'Unit B'
      } speaking now.`;
    }
    return 'Full-Duplex (Mobile Phone): Both devices send and receive simultaneously.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSI Layer 5
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Session Layer &amp; Duplex Modes
            </h3>
          </div>

          {/* Why Layer 5 Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleToggleManaged(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !sessionManaged
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No Session Control
            </button>
            <button
              type="button"
              onClick={() => handleToggleManaged(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                sessionManaged
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Managed Session
            </button>
          </div>
        </div>

        {/* Duplex Mode Selector + Session Lifecycle Triggers */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {DUPLEX_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setDuplex(m.id);
                  if (stage === 'terminated') setStage('active');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  duplex === m.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSimulateDrop}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors ${
                stage === 'dropped'
                  ? sessionManaged
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {stage === 'dropped'
                ? sessionManaged
                  ? 'Recover Session'
                  : 'Restart From Scratch'
                : 'Drop Connection'}
            </button>

            <button
              type="button"
              onClick={() =>
                setStage((s) => (s === 'terminated' ? 'active' : 'terminated'))
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {stage === 'terminated' ? 'Establish Session' : 'Terminate'}
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isLost
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : stage === 'dropped'
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : stage === 'terminated'
              ? 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isLost
                ? 'animate-pulse bg-rose-500'
                : stage === 'dropped'
                ? 'bg-amber-500'
                : stage === 'terminated'
                ? 'bg-slate-400'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {/* Session Lifecycle Pill Strip */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'established', label: '1. Establish' },
              { id: 'active', label: '2. Maintain' },
              { id: 'recovered', label: '3. Recover' },
              { id: 'terminated', label: '4. Terminate' },
            ].map((item) => {
              const active =
                stage === item.id ||
                (item.id === 'established' && (stage === 'active' || stage === 'recovered'));
              return (
                <span
                  key={item.id}
                  className={`rounded-md px-2 py-0.5 font-semibold ${
                    active
                      ? 'bg-indigo-100 text-indigo-800'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {item.label}
                </span>
              );
            })}
          </div>

          {duplex === 'half-duplex' && isFlowing && (
            <button
              type="button"
              onClick={() => setHalfTurn((t) => (t === 'A' ? 'B' : 'A'))}
              className="rounded-md bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800 hover:bg-amber-200"
            >
              Switch Turn ({halfTurn === 'A' ? 'A → B' : 'B → A'})
            </button>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
              {/* Session Tunnel Backdrop when Managed */}
              {sessionManaged && stage !== 'terminated' && (
                <rect
                  x="175"
                  y="44"
                  width="310"
                  height="132"
                  rx="16"
                  fill={stage === 'dropped' ? '#fffbeb' : '#f8fafc'}
                  stroke={stage === 'dropped' ? '#d97706' : '#6366f1'}
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                  className="transition-all duration-700"
                />
              )}

              {/* Top Channel (Left -> Right) */}
              <line
                x1="190"
                y1="92"
                x2="470"
                y2="92"
                stroke={
                  !isFlowing
                    ? '#e11d48'
                    : duplex === 'half-duplex' && halfTurn === 'B'
                    ? '#cbd5e1'
                    : '#4f46e5'
                }
                strokeWidth="3.5"
                strokeDasharray={!isFlowing ? '6 5' : undefined}
                className="transition-all duration-700"
              />

              {/* Bottom Channel (Right -> Left) */}
              <line
                x1="190"
                y1="138"
                x2="470"
                y2="138"
                stroke={
                  duplex === 'simplex'
                    ? '#e2e8f0'
                    : !isFlowing
                    ? '#e11d48'
                    : duplex === 'half-duplex' && halfTurn === 'A'
                    ? '#cbd5e1'
                    : '#10b981'
                }
                strokeWidth={duplex === 'simplex' ? '2' : '3.5'}
                strokeDasharray={
                  duplex === 'simplex' || !isFlowing ? '6 5' : undefined
                }
                className="transition-all duration-700"
              />

              {/* Left Device */}
              <g transform="translate(30, 62)">
                <rect
                  width="160"
                  height="106"
                  rx="12"
                  fill="#eef2ff"
                  stroke="#4f46e5"
                  strokeWidth="2.2"
                />
                <text x="80" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {activeDuplex.leftDevice}
                </text>
                <text x="80" y="54" textAnchor="middle" className="fill-indigo-600 text-[10px] font-semibold">
                  {duplex === 'simplex' ? 'Transmitter Only' : 'Client / Sender'}
                </text>
                <rect x="28" y="68" width="104" height="20" rx="5" fill="#4f46e5" />
                <text x="80" y="81" textAnchor="middle" className="fill-white text-[9px] font-bold">
                  {activeDuplex.example}
                </text>
              </g>

              {/* Right Device */}
              <g transform="translate(470, 62)">
                <rect
                  width="160"
                  height="106"
                  rx="12"
                  fill="#ecfdf5"
                  stroke="#10b981"
                  strokeWidth="2.2"
                />
                <text x="80" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {activeDuplex.rightDevice}
                </text>
                <text x="80" y="54" textAnchor="middle" className="fill-emerald-700 text-[10px] font-semibold">
                  {duplex === 'simplex' ? 'Receiver Only' : 'Server / Receiver'}
                </text>
                <rect x="28" y="68" width="104" height="20" rx="5" fill="#10b981" />
                <text x="80" y="81" textAnchor="middle" className="fill-white text-[9px] font-bold">
                  {activeDuplex.direction}
                </text>
              </g>

              {/* Animated Forward Packet (Left -> Right) */}
              {isFlowing && (duplex !== 'half-duplex' || halfTurn === 'A') && (
                <g
                  style={{
                    transform:
                      tick === 0
                        ? 'translate(245px, 92px)'
                        : 'translate(415px, 92px)',
                    transition: 'transform 1300ms ease-in-out',
                  }}
                >
                  <rect x="-38" y="-11" width="76" height="22" rx="11" fill="#4f46e5" />
                  <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    Data →
                  </text>
                </g>
              )}

              {/* Animated Return Packet (Right -> Left) */}
              {isFlowing &&
                duplex !== 'simplex' &&
                (duplex === 'full-duplex' || halfTurn === 'B') && (
                  <g
                    style={{
                      transform:
                        tick === 0
                          ? 'translate(415px, 138px)'
                          : 'translate(245px, 138px)',
                      transition: 'transform 1300ms ease-in-out',
                    }}
                  >
                    <rect x="-38" y="-11" width="76" height="22" rx="11" fill="#10b981" />
                    <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                      ← Reply
                    </text>
                  </g>
                )}

              {/* Simplex Blocked Return Label */}
              {duplex === 'simplex' && isFlowing && (
                <text x="330" y="156" textAnchor="middle" className="fill-slate-400 text-[9px] font-semibold">
                  No return path in Simplex
                </text>
              )}

              {/* Dropped / Terminated Center Badge */}
              {(stage === 'dropped' || stage === 'terminated') && (
                <g transform="translate(262, 100)">
                  <rect
                    width="136"
                    height="28"
                    rx="6"
                    fill={
                      stage === 'terminated'
                        ? '#64748b'
                        : sessionManaged
                        ? '#d97706'
                        : '#e11d48'
                    }
                  />
                  <text x="68" y="17" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    {stage === 'terminated'
                      ? 'SESSION CLOSED'
                      : sessionManaged
                      ? 'PAUSED (RECOVERABLE)'
                      : 'SESSION LOST ✕'}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Quick Comparison Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        {DUPLEX_MODES.map((m) => (
          <div
            key={m.id}
            onClick={() => setDuplex(m.id)}
            className={`cursor-pointer rounded-xl border px-3.5 py-2.5 shadow-sm transition-colors ${
              duplex === m.id
                ? 'border-indigo-300 bg-indigo-50/50'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="text-xs font-bold text-slate-900">
              {m.label}{' '}
              <span className="font-normal text-indigo-600">({m.example})</span>
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600">{m.direction}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
