'use client';

import React, { useState, useEffect, useCallback } from 'react';

type AccessProto = 'telnet' | 'ssh';
type PayloadPreset = 'login' | 'enable' | 'config';

interface PayloadItem {
  id: PayloadPreset;
  label: string;
  plain: string;
  cipher: string;
}

const PAYLOADS: PayloadItem[] = [
  {
    id: 'login',
    label: 'Login Credentials',
    plain: 'user: admin | pass: cisco123',
    cipher: '9fA7#x2K!m8Q4vL0pZ...',
  },
  {
    id: 'enable',
    label: 'Enable Secret',
    plain: 'enable | secret: R1_Core99',
    cipher: '3cE9$w1T@n5B7yH2rM...',
  },
  {
    id: 'config',
    label: 'Interface Config',
    plain: 'ip addr 10.0.0.1 255.0.0.0',
    cipher: '7kD2%q8P&v4X1jN6sW...',
  },
];

export default function TelnetVsSshVisual() {
  const [proto, setProto] = useState<AccessProto>('telnet');
  const [payloadId, setPayloadId] = useState<PayloadPreset>('login');
  const [step, setStep] = useState<number>(0); // 0=ready, 1=in-transit (sniffer sees), 2=router receives
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const activePayload = PAYLOADS.find((p) => p.id === payloadId) ?? PAYLOADS[0];
  const maxStep = 2;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleProtoChange = (next: AccessProto) => {
    setProto(next);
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
    }, 1450);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const getCaption = (): string => {
    if (proto === 'telnet') {
      if (step === 0) {
        return 'Telnet (TCP Port 23): fast remote access, but sends every keystroke in plain text.';
      }
      if (step === 1) {
        return `EXPOSED! Sniffer on the wire reads "${activePayload.plain}" directly in plain text!`;
      }
      return 'Router VTY accepts the Telnet session, but credentials were already stolen in transit.';
    }

    if (step === 0) {
      return 'SSH (TCP Port 22): encrypts the remote session using asymmetric encryption (RSA).';
    }
    if (step === 1) {
      return `PROTECTED! Sniffer only captures unreadable RSA ciphertext (${activePayload.cipher}).`;
    }
    return 'Router VTY decrypts the SSH session safely—credentials stay private end to end.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Remote Access · VTY
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Telnet (Port 23) vs. SSH (Port 22)
            </h3>
          </div>

          {/* Why SSH Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleProtoChange('telnet')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                proto === 'telnet'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Telnet (Port 23 · Plain)
            </button>
            <button
              type="button"
              onClick={() => handleProtoChange('ssh')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                proto === 'ssh'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              SSH (Port 22 · RSA)
            </button>
          </div>
        </div>

        {/* Payload & Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Send:</span>
            {PAYLOADS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPayloadId(p.id);
                  resetSim();
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  payloadId === p.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.label}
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
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Transmit'}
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
            proto === 'telnet' && step >= 1
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : proto === 'ssh' && step >= 1
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              proto === 'telnet' && step >= 1
                ? 'animate-pulse bg-rose-500'
                : proto === 'ssh' && step >= 1
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Admin PC -> Network Wire + Sniffer -> Router VTY */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* Main TCP Session Link */}
              <line
                x1="164"
                y1="84"
                x2="496"
                y2="84"
                stroke={proto === 'ssh' ? '#10b981' : '#e11d48'}
                strokeWidth={proto === 'ssh' ? '5' : '3.5'}
                strokeDasharray={proto === 'telnet' ? '6 4' : undefined}
                className="transition-all duration-500"
              />

              {/* Encrypted Tunnel Halo (SSH only) */}
              {proto === 'ssh' && (
                <rect
                  x="174"
                  y="66"
                  width="312"
                  height="36"
                  rx="18"
                  fill="#10b981"
                  fillOpacity="0.14"
                  stroke="#10b981"
                  strokeWidth="1.5"
                />
              )}

              {/* Sniffer Tap Line */}
              <line
                x1="330"
                y1="84"
                x2="330"
                y2="148"
                stroke={proto === 'telnet' && step >= 1 ? '#e11d48' : '#94a3b8'}
                strokeWidth="2.5"
                strokeDasharray="4 4"
              />

              {/* Admin PC (Left) */}
              <g transform="translate(20, 32)">
                <rect width="144" height="104" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                <text x="72" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Admin PC
                </text>
                <text x="72" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                  TCP · Port {proto === 'ssh' ? '22' : '23'}
                </text>
                <rect
                  x="14"
                  y="58"
                  width="116"
                  height="28"
                  rx="6"
                  fill={proto === 'ssh' ? '#10b981' : '#e11d48'}
                />
                <text x="72" y="76" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {proto === 'ssh' ? 'RSA ENCRYPTED' : 'PLAIN TEXT'}
                </text>
              </g>

              {/* Target Router VTY (Right) */}
              <g transform="translate(496, 32)">
                <rect
                  width="144"
                  height="104"
                  rx="12"
                  fill={step === 2 ? '#ecfdf5' : '#f8fafc'}
                  stroke={step === 2 ? '#10b981' : '#64748b'}
                  strokeWidth="2"
                />
                <text x="72" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Cisco Router
                </text>
                <text x="72" y="45" textAnchor="middle" className="fill-slate-600 font-mono text-[9.5px] font-semibold">
                  VTY Line ({proto.toUpperCase()})
                </text>
                <rect
                  x="14"
                  y="58"
                  width="116"
                  height="28"
                  rx="6"
                  fill={step === 2 ? '#10b981' : '#475569'}
                />
                <text x="72" y="76" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {step === 2 ? 'SESSION OPEN ✓' : `LISTEN :${proto === 'ssh' ? '22' : '23'}`}
                </text>
              </g>

              {/* Packet Sniffer / Attacker Box (Bottom Center) */}
              <g transform="translate(185, 148)">
                <rect
                  width="290"
                  height="86"
                  rx="12"
                  fill={
                    step >= 1
                      ? proto === 'telnet'
                        ? '#fff1f2'
                        : '#ecfdf5'
                      : '#f8fafc'
                  }
                  stroke={
                    step >= 1
                      ? proto === 'telnet'
                        ? '#e11d48'
                        : '#10b981'
                      : '#cbd5e1'
                  }
                  strokeWidth={step >= 1 ? '2.2' : '1.5'}
                  className="transition-all duration-500"
                />
                <text x="145" y="23" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Packet Sniffer on Wire
                </text>

                {/* Captured Payload Window */}
                <rect x="16" y="34" width="258" height="26" rx="6" fill="#0f172a" />
                <text
                  x="145"
                  y="51"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    step === 0
                      ? 'fill-slate-400'
                      : proto === 'telnet'
                      ? 'fill-rose-400'
                      : 'fill-emerald-300'
                  }`}
                >
                  {step === 0
                    ? 'Waiting for traffic...'
                    : proto === 'telnet'
                    ? activePayload.plain
                    : activePayload.cipher}
                </text>

                <text
                  x="145"
                  y="76"
                  textAnchor="middle"
                  className={`text-[9px] font-bold ${
                    step === 0
                      ? 'fill-slate-400'
                      : proto === 'telnet'
                      ? 'fill-rose-700'
                      : 'fill-emerald-700'
                  }`}
                >
                  {step === 0
                    ? 'Listening on TCP wire'
                    : proto === 'telnet'
                    ? 'CAPTURED IN CLEAR TEXT ✕'
                    : 'UNREADABLE CIPHERTEXT (RSA) ✓'}
                </text>
              </g>

              {/* Animated Traveling Packet */}
              {step >= 1 && (
                <g
                  style={{
                    transform:
                      step === 1
                        ? 'translate(330px, 84px)'
                        : 'translate(470px, 84px)',
                    transition: 'transform 1250ms ease-in-out',
                  }}
                >
                  <rect
                    x="-54"
                    y="-12"
                    width="108"
                    height="24"
                    rx="12"
                    fill={proto === 'ssh' ? '#10b981' : '#e11d48'}
                  />
                  <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {proto === 'ssh' ? '🔒 SSH :22' : '🔓 TELNET :23'}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Quick Reference Comparison Strip */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Transport', val: 'TCP (Both)' },
          { label: 'Port Number', val: proto === 'ssh' ? 'Port 22' : 'Port 23' },
          { label: 'Security', val: proto === 'ssh' ? 'Encrypted (RSA)' : 'Plain Text (Insecure)' },
          { label: 'Speed', val: proto === 'ssh' ? 'Slightly Slower (Crypto)' : 'Faster (No Crypto)' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm"
          >
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {item.label}
            </div>
            <div
              className={`mt-0.5 text-xs font-bold ${
                proto === 'ssh' ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {item.val}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
