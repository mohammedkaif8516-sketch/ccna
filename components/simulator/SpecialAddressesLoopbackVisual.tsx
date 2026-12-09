'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TestMode = 'physical' | 'loopback';
type TargetIp = '127.0.0.1' | '127.0.0.53' | '127.255.255.254';

const LOOPBACK_IPS: TargetIp[] = ['127.0.0.1', '127.0.0.53', '127.255.255.254'];

export default function SpecialAddressesLoopbackVisual() {
  const [testMode, setTestMode] = useState<TestMode>('loopback');
  const [targetIp, setTargetIp] = useState<TargetIp>('127.0.0.1');
  const [cableUnplugged, setCableUnplugged] = useState<boolean>(true);
  const [step, setStep] = useState<number>(0); // 0=idle, 1=sent, 2=reply
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 2;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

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

  const handleModeSwitch = (next: TestMode) => {
    setTestMode(next);
    setStep(0);
    setIsPlaying(false);
  };

  const getCaption = (): string => {
    if (testMode === 'physical') {
      if (step === 0) {
        return cableUnplugged
          ? 'External Ping (192.168.1.20) with cable unplugged: cannot tell if local TCP/IP or cable failed.'
          : 'External Ping (192.168.1.20) with cable plugged: depends on external wire and switch.';
      }
      if (step === 1) {
        return cableUnplugged
          ? 'Packet hits unplugged physical NIC and fails immediately!'
          : 'Packet leaves physical NIC onto the external cable toward 192.168.1.20.';
      }
      return cableUnplugged
        ? 'Failed: external ping cannot isolate local TCP/IP stack health.'
        : 'Reply received—requires working external network hardware.';
    }

    if (step === 0) {
      return `Loopback (${targetIp} inside 127.0.0.0/8): tests the local TCP/IP stack with zero external network.`;
    }
    if (step === 1) {
      return `Ping to ${targetIp} loops internally inside the OS TCP/IP stack—never touches the physical wire!`;
    }
    return `Reply from ${targetIp} succeeded even with cable unplugged—local TCP/IP stack is healthy.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Special IPv4
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Special Addresses: Loopback (127.0.0.0/8)
            </h3>
          </div>

          {/* Why Loopback Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeSwitch('physical')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                testMode === 'physical'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              External Ping (Needs Wire)
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('loopback')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                testMode === 'loopback'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Loopback (127.0.0.0/8)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {testMode === 'loopback' ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Loopback IP:</span>
                {LOOPBACK_IPS.map((ip) => (
                  <button
                    key={ip}
                    type="button"
                    onClick={() => {
                      setTargetIp(ip);
                      resetSim();
                    }}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      targetIp === ip
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {ip}
                  </button>
                ))}
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setCableUnplugged((u) => !u);
                resetSim();
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                cableUnplugged
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-800'
              }`}
            >
              Ethernet Cable: {cableUnplugged ? 'Unplugged ✕' : 'Plugged In ✓'}
            </button>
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Ping Test'}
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
            testMode === 'physical' && cableUnplugged && step >= 1
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              testMode === 'physical' && cableUnplugged && step >= 1
                ? 'bg-rose-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Internal Host vs External Network Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 230" className="h-auto w-full select-none">
              {/* Local Host Machine Boundary */}
              <rect
                x="22"
                y="16"
                width="336"
                height="196"
                rx="14"
                fill="#f8fafc"
                stroke="#4f46e5"
                strokeWidth="2"
              />
              <text x="190" y="36" textAnchor="middle" className="fill-indigo-800 text-[10px] font-bold uppercase tracking-wide">
                Local Device (Inside OS)
              </text>

              {/* App / Ping Command Box */}
              <g transform="translate(42, 54)">
                <rect width="112" height="126" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
                <text x="56" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Ping Tool
                </text>
                <text x="56" y="54" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                  {testMode === 'loopback' ? targetIp : '192.168.1.20'}
                </text>
                <rect
                  x="14"
                  y="74"
                  width="84"
                  height="24"
                  rx="5"
                  fill={
                    step === 2
                      ? testMode === 'physical' && cableUnplugged
                        ? '#e11d48'
                        : '#10b981'
                      : '#4f46e5'
                  }
                />
                <text x="56" y="89" textAnchor="middle" className="fill-white text-[9px] font-bold">
                  {step === 2
                    ? testMode === 'physical' && cableUnplugged
                      ? 'TIMEOUT ✕'
                      : 'REPLY OK ✓'
                    : 'READY'}
                </text>
              </g>

              {/* TCP/IP Stack Box */}
              <g transform="translate(194, 54)">
                <rect
                  width="140"
                  height="126"
                  rx="10"
                  fill={testMode === 'loopback' ? '#ecfdf5' : '#ffffff'}
                  stroke={testMode === 'loopback' ? '#10b981' : '#64748b'}
                  strokeWidth="2"
                />
                <text x="70" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  TCP/IP Stack
                </text>
                <text x="70" y="46" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Software Protocol Layer
                </text>

                {/* Internal Loopback U-Turn Arc */}
                <path
                  d="M 24 72 C 95 72, 95 106, 24 106"
                  fill="none"
                  stroke={testMode === 'loopback' ? '#10b981' : '#cbd5e1'}
                  strokeWidth="3"
                  strokeDasharray={testMode === 'loopback' ? undefined : '4 4'}
                />
                <text
                  x="76"
                  y="92"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    testMode === 'loopback' ? 'fill-emerald-700' : 'fill-slate-400'
                  }`}
                >
                  127.0.0.0/8
                </text>
              </g>

              {/* Physical Cable from Local Device to External Switch */}
              <line
                x1="358"
                y1="117"
                x2="495"
                y2="117"
                stroke={cableUnplugged ? '#e11d48' : '#10b981'}
                strokeWidth="3.5"
                strokeDasharray={cableUnplugged ? '6 5' : undefined}
              />
              {cableUnplugged && (
                <g transform="translate(384, 104)">
                  <rect width="84" height="24" rx="5" fill="#e11d48" />
                  <text x="42" y="15" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    NO CABLE ✕
                  </text>
                </g>
              )}

              {/* External Switch / Remote Host */}
              <g transform="translate(495, 64)">
                <rect
                  width="142"
                  height="106"
                  rx="12"
                  fill="#f8fafc"
                  stroke={cableUnplugged ? '#cbd5e1' : '#64748b'}
                  strokeWidth="2"
                />
                <text x="71" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Remote Host
                </text>
                <text x="71" y="54" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                  192.168.1.20
                </text>
                <text x="71" y="78" textAnchor="middle" className="fill-slate-400 text-[9px]">
                  {testMode === 'loopback' ? 'Never Reached' : cableUnplugged ? 'Unreachable' : 'Connected'}
                </text>
              </g>

              {/* Animated Ping Dot */}
              {step >= 1 && (
                <circle
                  cx={
                    testMode === 'loopback'
                      ? step === 1
                        ? 268
                        : 154
                      : cableUnplugged
                      ? 365
                      : step === 1
                      ? 495
                      : 154
                  }
                  cy={
                    testMode === 'loopback'
                      ? step === 1
                        ? 136
                        : 160
                      : 117
                  }
                  r="8"
                  fill={
                    testMode === 'physical' && cableUnplugged
                      ? '#e11d48'
                      : '#10b981'
                  }
                  className="transition-all duration-700"
                />
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Class A Space Breakdown Strip (10.0.0.0/8 vs 127.0.0.0/8 vs Public) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 text-xs font-semibold text-slate-900">
          Where 127.0.0.0/8 Sits Inside Class A
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 px-3 py-2">
            <div className="font-mono text-xs font-bold text-indigo-800">10.0.0.0/8</div>
            <div className="text-[11px] text-slate-600">Private Class A LANs</div>
          </div>
          <div className="rounded-lg border border-emerald-300 bg-emerald-50/70 px-3 py-2">
            <div className="font-mono text-xs font-bold text-emerald-800">
              127.0.0.0/8 (127.0.0.1 – .255.255.255)
            </div>
            <div className="text-[11px] font-semibold text-emerald-700">
              Loopback (Self-Test · 127.0.0.1)
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            <div className="font-mono text-xs font-bold text-slate-800">Rest of Class A</div>
            <div className="text-[11px] text-slate-600">Public IPv4 Addresses</div>
          </div>
        </div>
      </div>
    </div>
  );
}
