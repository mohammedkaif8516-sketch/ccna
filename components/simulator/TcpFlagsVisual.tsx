'use client';

import React, { useState } from 'react';

type FlagId = 'SYN' | 'ACK' | 'FIN' | 'PSH' | 'URG' | 'RST';

interface FlagMeta {
  id: FlagId;
  name: string;
  bitOrder: number;
  shortRole: string;
  color: 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky';
  caption: string;
}

const FLAGS: FlagMeta[] = [
  {
    id: 'URG',
    name: 'Urgent',
    bitOrder: 0,
    shortRole: 'Jump Queue (Ctrl+C)',
    color: 'rose',
    caption: 'URG=1: Urgent data bypasses the TCP queue and goes straight to the app (e.g. Ctrl+C).',
  },
  {
    id: 'ACK',
    name: 'Acknowledgement',
    bitOrder: 1,
    shortRole: 'Confirm Receipt',
    color: 'emerald',
    caption: 'ACK=1: Confirms the previous segment arrived safely, ensuring reliable delivery.',
  },
  {
    id: 'PSH',
    name: 'Push',
    bitOrder: 2,
    shortRole: 'Flush Queue Now',
    color: 'amber',
    caption: 'PSH=1: Pushes buffered data out of the TCP queue to the app immediately in sequence order.',
  },
  {
    id: 'RST',
    name: 'Reset',
    bitOrder: 3,
    shortRole: 'Forceful Kill',
    color: 'rose',
    caption: 'RST=1: Forcefully terminates a broken or unreliable connection immediately—no handshake.',
  },
  {
    id: 'SYN',
    name: 'Synchronization',
    bitOrder: 4,
    shortRole: 'Start Connection',
    color: 'indigo',
    caption: 'SYN=1: Requests a new TCP connection and synchronizes starting sequence numbers.',
  },
  {
    id: 'FIN',
    name: 'Finish',
    bitOrder: 5,
    shortRole: 'Graceful Close',
    color: 'sky',
    caption: 'FIN=1: Signals no more data to send and begins a graceful connection close.',
  },
];

const RST_TRIGGERS = [
  'Unreliable connection',
  'Excessive retransmissions',
  'Out-of-order packets',
  'Corrupted packets',
  'Heavy packet drops',
  'Intentional high delay',
];

export default function TcpFlagsVisual() {
  const [flagsEnabled, setFlagsEnabled] = useState<boolean>(true);
  const [activeFlag, setActiveFlag] = useState<FlagId>('SYN');

  const meta = FLAGS.find((f) => f.id === activeFlag) ?? FLAGS[4];

  const getCaption = (): string => {
    if (!flagsEnabled) {
      return 'Without TCP Flags: receiver gets raw segments with no way to open, close, push, or reset sessions.';
    }
    return meta.caption;
  };

  const badgeTone = (color: FlagMeta['color']) => {
    if (color === 'rose') return 'bg-rose-600 text-white';
    if (color === 'emerald') return 'bg-emerald-600 text-white';
    if (color === 'amber') return 'bg-amber-600 text-white';
    if (color === 'sky') return 'bg-sky-600 text-white';
    return 'bg-indigo-600 text-white';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Layer 4 · TCP Header
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              TCP Control Flags (URG, ACK, PSH, RST, SYN, FIN)
            </h3>
          </div>

          {/* Why Flags Exist Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setFlagsEnabled(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !flagsEnabled
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No Control Flags
            </button>
            <button
              type="button"
              onClick={() => setFlagsEnabled(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                flagsEnabled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              TCP Flags Active
            </button>
          </div>
        </div>

        {/* Interactive 6-Bit TCP Flag Register */}
        <div
          className={`mt-4 border-t border-slate-100 pt-3 transition-opacity ${
            flagsEnabled ? 'opacity-100' : 'pointer-events-none opacity-40'
          }`}
        >
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>Click any TCP Flag bit to set it to 1:</span>
            <span className="font-mono text-indigo-700">
              Header Bits:{' '}
              {FLAGS.map((f) => (f.id === activeFlag ? '1' : '0')).join('')}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {FLAGS.map((f) => {
              const isOn = activeFlag === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFlag(f.id)}
                  className={`flex flex-col items-center rounded-lg border px-2 py-2 transition-all ${
                    isOn
                      ? `${badgeTone(f.color)} border-transparent shadow-sm`
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="font-mono text-xs font-bold">{f.id}</span>
                  <span
                    className={`mt-0.5 font-mono text-[10px] font-bold ${
                      isOn ? 'opacity-90' : 'text-slate-400'
                    }`}
                  >
                    bit = {isOn ? '1' : '0'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !flagsEnabled || activeFlag === 'RST'
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : activeFlag === 'PSH'
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : activeFlag === 'ACK'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !flagsEnabled || activeFlag === 'RST'
                ? 'animate-pulse bg-rose-500'
                : activeFlag === 'PSH'
                ? 'bg-amber-500'
                : activeFlag === 'ACK'
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Sender -> TCP Queue -> Application Behavior */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
              {/* Sender Host (Left) */}
              <g transform="translate(20, 52)">
                <rect
                  width="136"
                  height="126"
                  rx="12"
                  fill="#eef2ff"
                  stroke="#4f46e5"
                  strokeWidth="2"
                />
                <text x="68" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Sender
                </text>
                <text x="68" y="48" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
                  TCP Segment
                </text>
                <rect
                  x="18"
                  y="62"
                  width="100"
                  height="26"
                  rx="6"
                  fill={
                    !flagsEnabled
                      ? '#94a3b8'
                      : activeFlag === 'RST' || activeFlag === 'URG'
                      ? '#e11d48'
                      : activeFlag === 'ACK'
                      ? '#10b981'
                      : activeFlag === 'PSH'
                      ? '#d97706'
                      : '#4f46e5'
                  }
                  className="transition-colors duration-500"
                />
                <text x="68" y="79" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  {!flagsEnabled ? 'FLAGS: 000000' : `${activeFlag} = 1`}
                </text>
                <text x="68" y="108" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {!flagsEnabled ? 'No Intent Signal' : meta.name}
                </text>
              </g>

              {/* Wire from Sender -> Receiver TCP Queue */}
              <line
                x1="156"
                y1="115"
                x2="262"
                y2="115"
                stroke={
                  !flagsEnabled
                    ? '#cbd5e1'
                    : activeFlag === 'RST'
                    ? '#e11d48'
                    : '#4f46e5'
                }
                strokeWidth="3.5"
                strokeDasharray={!flagsEnabled || activeFlag === 'RST' ? '6 4' : undefined}
              />

              {/* Receiver TCP Queue / State Engine (Center) */}
              <g transform="translate(262, 34)">
                <rect
                  width="180"
                  height="162"
                  rx="12"
                  fill={
                    !flagsEnabled || activeFlag === 'RST'
                      ? '#fff1f2'
                      : '#f8fafc'
                  }
                  stroke={
                    !flagsEnabled || activeFlag === 'RST'
                      ? '#e11d48'
                      : '#64748b'
                  }
                  strokeWidth="2"
                  className="transition-all duration-500"
                />
                <text x="90" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Receiver TCP Queue
                </text>

                {/* Buffered Queue Slots (Seq 1, Seq 2, Seq 3) */}
                {['Seq 1', 'Seq 2', 'Seq 3'].map((seq, idx) => {
                  const sx = 16 + idx * 52;
                  const flushed = flagsEnabled && activeFlag === 'PSH';
                  const killed = flagsEnabled && activeFlag === 'RST';
                  return (
                    <g key={seq} transform={`translate(${sx}, 44)`}>
                      <rect
                        width="44"
                        height="34"
                        rx="6"
                        fill={
                          killed
                            ? '#ffe4e6'
                            : flushed
                            ? '#fef3c7'
                            : '#e2e8f0'
                        }
                        stroke={
                          killed
                            ? '#e11d48'
                            : flushed
                            ? '#d97706'
                            : '#94a3b8'
                        }
                        className="transition-all duration-500"
                      />
                      <text
                        x="22"
                        y="21"
                        textAnchor="middle"
                        className={`font-mono text-[9px] font-bold ${
                          killed ? 'fill-rose-700' : 'fill-slate-700'
                        }`}
                      >
                        {killed ? 'DROP' : seq}
                      </text>
                    </g>
                  );
                })}

                {/* State / Action Pill inside Receiver */}
                <rect
                  x="16"
                  y="98"
                  width="148"
                  height="46"
                  rx="8"
                  fill={
                    !flagsEnabled
                      ? '#ffe4e6'
                      : activeFlag === 'RST'
                      ? '#e11d48'
                      : activeFlag === 'URG'
                      ? '#fff1f2'
                      : activeFlag === 'PSH'
                      ? '#fffbeb'
                      : '#ecfdf5'
                  }
                  stroke={
                    !flagsEnabled || activeFlag === 'RST' || activeFlag === 'URG'
                      ? '#e11d48'
                      : activeFlag === 'PSH'
                      ? '#d97706'
                      : '#10b981'
                  }
                />
                <text
                  x="90"
                  y="117"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    activeFlag === 'RST'
                      ? 'fill-white'
                      : !flagsEnabled || activeFlag === 'URG'
                      ? 'fill-rose-800'
                      : activeFlag === 'PSH'
                      ? 'fill-amber-900'
                      : 'fill-emerald-900'
                  }`}
                >
                  {!flagsEnabled
                    ? 'UNKNOWN STATE ?'
                    : activeFlag === 'SYN'
                    ? 'OPENING SESSION'
                    : activeFlag === 'ACK'
                    ? 'CONFIRMED ✓'
                    : activeFlag === 'FIN'
                    ? 'GRACEFUL CLOSE'
                    : activeFlag === 'PSH'
                    ? 'FLUSH IN ORDER →'
                    : activeFlag === 'URG'
                    ? 'BYPASS QUEUE ↑'
                    : 'ABORTED NOW ✕'}
                </text>
                <text
                  x="90"
                  y="133"
                  textAnchor="middle"
                  className={`text-[8.5px] ${
                    activeFlag === 'RST' ? 'fill-rose-100' : 'fill-slate-600'
                  }`}
                >
                  {!flagsEnabled
                    ? 'Cannot manage session'
                    : activeFlag === 'SYN'
                    ? 'Starts 3-Way Handshake'
                    : activeFlag === 'ACK'
                    ? 'Reliable delivery'
                    : activeFlag === 'FIN'
                    ? 'Starts 4-Way Handshake'
                    : activeFlag === 'PSH'
                    ? 'No buffer delay'
                    : activeFlag === 'URG'
                    ? 'Skips Seq 1–3 wait'
                    : 'No handshake needed'}
                </text>
              </g>

              {/* Urgent Bypass Arc (URG only) */}
              {flagsEnabled && activeFlag === 'URG' && (
                <g>
                  <path
                    d="M 156 96 C 240 6, 440 6, 514 84"
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                  <rect x="285" y="4" width="134" height="22" rx="11" fill="#e11d48" />
                  <text x="352" y="18" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    URGENT (Ctrl+C) →
                  </text>
                </g>
              )}

              {/* Wire from Queue -> Application */}
              <line
                x1="442"
                y1="115"
                x2="514"
                y2="115"
                stroke={
                  !flagsEnabled || activeFlag === 'RST'
                    ? '#e11d48'
                    : activeFlag === 'PSH'
                    ? '#d97706'
                    : '#10b981'
                }
                strokeWidth="3.5"
                strokeDasharray={!flagsEnabled || activeFlag === 'RST' ? '5 4' : undefined}
              />

              {/* Application Layer Box (Right) */}
              <g transform="translate(514, 52)">
                <rect
                  width="126"
                  height="126"
                  rx="12"
                  fill={
                    !flagsEnabled || activeFlag === 'RST'
                      ? '#fff1f2'
                      : '#ecfdf5'
                  }
                  stroke={
                    !flagsEnabled || activeFlag === 'RST'
                      ? '#e11d48'
                      : '#10b981'
                  }
                  strokeWidth="2"
                  className="transition-all duration-500"
                />
                <text x="63" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Application
                </text>
                <text x="63" y="50" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Layer 7 Process
                </text>
                <rect
                  x="14"
                  y="66"
                  width="98"
                  height="26"
                  rx="6"
                  fill={
                    !flagsEnabled || activeFlag === 'RST'
                      ? '#e11d48'
                      : activeFlag === 'URG'
                      ? '#e11d48'
                      : activeFlag === 'PSH'
                      ? '#d97706'
                      : '#10b981'
                  }
                />
                <text x="63" y="82" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {!flagsEnabled
                    ? 'CONFUSED ✕'
                    : activeFlag === 'RST'
                    ? 'CONN RESET ✕'
                    : activeFlag === 'URG'
                    ? 'INTERRUPT !'
                    : activeFlag === 'PSH'
                    ? 'IMMEDIATE RX'
                    : activeFlag === 'FIN'
                    ? 'SESSION END'
                    : 'READY ✓'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Contextual RST Triggers Strip (shows when RST is selected) or Quick Flag Summary */}
      {flagsEnabled && activeFlag === 'RST' ? (
        <div className="w-full rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 shadow-sm">
          <div className="mb-2 text-xs font-semibold text-rose-900">
            Common Triggers for RST (Forceful Termination)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RST_TRIGGERS.map((reason) => (
              <span
                key={reason}
                className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-800 ring-1 ring-inset ring-rose-200"
              >
                • {reason}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
          {FLAGS.map((f) => (
            <div
              key={f.id}
              onClick={() => {
                setFlagsEnabled(true);
                setActiveFlag(f.id);
              }}
              className={`cursor-pointer rounded-xl border px-3 py-2 shadow-sm transition-colors ${
                flagsEnabled && activeFlag === f.id
                  ? 'border-indigo-400 bg-indigo-50/60'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-slate-900">{f.id}</span>
                <span className="text-[10px] font-semibold text-slate-400">{f.name}</span>
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-indigo-700">
                {f.shortRole}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
