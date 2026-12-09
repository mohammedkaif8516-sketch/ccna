'use client';

import React, { useState, useEffect, useCallback } from 'react';

type RipVersion = 'v1' | 'v2';

export default function Ripv1VsRipv2Visual() {
  const [version, setVersion] = useState<RipVersion>('v1');
  const [step, setStep] = useState<number>(0); // 0=idle, 1=sending update, 2=delivered/processed
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 2;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleVersionChange = (next: RipVersion) => {
    setVersion(next);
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

  const isV1 = version === 'v1';

  const getCaption = (): string => {
    if (isV1) {
      if (step === 0) {
        return 'RIPv1 (Classful): does not carry subnet masks and broadcasts updates to 255.255.255.255.';
      }
      if (step === 1) {
        return 'R1 broadcasts 192.168.1.0 (no /26 mask!) to EVERY device on the segment—including PCs.';
      }
      return 'Result: PCs waste CPU dropping the broadcast, and VLSM/FLSM (/26) is lost (treated as Class C /24).';
    }

    if (step === 0) {
      return 'RIPv2 (Classless): carries subnet masks (supports FLSM & VLSM) and multicasts to 224.0.0.9.';
    }
    if (step === 1) {
      return 'R1 multicasts 192.168.1.64/26 directly to 224.0.0.9—only RIPv2 routers listen.';
    }
    return 'Result: PCs ignore the multicast frame cleanly, and R2/R3 install the exact /26 subnet.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              RIP · Versions
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              RIPv1 (Classful, Broadcast) vs. RIPv2 (Classless, Multicast)
            </h3>
          </div>

          {/* RIPv1 vs RIPv2 Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleVersionChange('v1')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isV1
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              RIPv1 (255.255.255.255)
            </button>
            <button
              type="button"
              onClick={() => handleVersionChange('v2')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isV1
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              RIPv2 (224.0.0.9)
            </button>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            {isV1
              ? 'Advertising: 192.168.1.64/26 → Mask Stripped (Classful)'
              : 'Advertising: 192.168.1.64/26 → Mask Included (Classless)'}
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Send Update'}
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
            isV1 && step >= 1
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : !isV1 && step >= 1
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isV1 && step >= 1
                ? 'bg-amber-500'
                : !isV1 && step >= 1
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: R1 -> Switch -> R2, R3 (RIP Routers) & PC1 (Non-RIP Host) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* Link: R1 -> Switch */}
              <line
                x1="158"
                y1="125"
                x2="262"
                y2="125"
                stroke={step >= 1 ? (isV1 ? '#d97706' : '#10b981') : '#94a3b8'}
                strokeWidth="3.5"
              />

              {/* Links: Switch -> R2 (Top), R3 (Middle), PC1 (Bottom) */}
              <line
                x1="366"
                y1="108"
                x2="478"
                y2="48"
                stroke={step >= 1 ? (isV1 ? '#d97706' : '#10b981') : '#cbd5e1'}
                strokeWidth={step >= 1 ? '3.5' : '2'}
              />
              <line
                x1="366"
                y1="125"
                x2="478"
                y2="125"
                stroke={step >= 1 ? (isV1 ? '#d97706' : '#10b981') : '#cbd5e1'}
                strokeWidth={step >= 1 ? '3.5' : '2'}
              />
              <line
                x1="366"
                y1="142"
                x2="478"
                y2="202"
                stroke={step >= 1 && isV1 ? '#e11d48' : '#cbd5e1'}
                strokeWidth={step >= 1 && isV1 ? '3.5' : '2'}
                strokeDasharray={!isV1 ? '5 4' : undefined}
              />

              {/* R1 Sender (Left) */}
              <g transform="translate(20, 74)">
                <rect width="138" height="102" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                <text x="69" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R1 (Sender)
                </text>
                <text x="69" y="42" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                  LAN: 192.168.1.64/26
                </text>
                <rect
                  x="12"
                  y="54"
                  width="114"
                  height="34"
                  rx="6"
                  fill={isV1 ? '#d97706' : '#10b981'}
                />
                <text x="69" y="69" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {isV1 ? 'Dst: 255.255.255.255' : 'Dst: 224.0.0.9'}
                </text>
                <text x="69" y="81" textAnchor="middle" className="fill-white font-mono text-[8px]">
                  {isV1 ? 'Payload: 192.168.1.0' : 'Payload: .1.64 /26'}
                </text>
              </g>

              {/* Center Switch */}
              <g transform="translate(262, 92)">
                <rect width="104" height="66" rx="10" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
                <text x="52" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  LAN Switch
                </text>
                <text
                  x="52"
                  y="46"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    isV1 ? 'fill-amber-700' : 'fill-emerald-700'
                  }`}
                >
                  {isV1 ? 'Broadcasts All' : 'Multicast Group'}
                </text>
              </g>

              {/* R2 (RIP Router — Top Right) */}
              <g transform="translate(478, 16)">
                <rect
                  width="162"
                  height="64"
                  rx="10"
                  fill={step === 2 ? (isV1 ? '#fffbeb' : '#ecfdf5') : '#f8fafc'}
                  stroke={step === 2 ? (isV1 ? '#d97706' : '#10b981') : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="81" y="22" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R2 (RIP Router)
                </text>
                <text
                  x="81"
                  y="40"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    isV1 ? 'fill-amber-800' : 'fill-emerald-700'
                  }`}
                >
                  {step === 2
                    ? isV1
                      ? 'Learns: 192.168.1.0/24 !'
                      : 'Learns: 192.168.1.64/26 ✓'
                    : 'Listening for RIP'}
                </text>
                <text x="81" y="54" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  {isV1 ? 'Classful fallback' : 'Exact VLSM mask'}
                </text>
              </g>

              {/* R3 (RIP Router — Middle Right) */}
              <g transform="translate(478, 93)">
                <rect
                  width="162"
                  height="64"
                  rx="10"
                  fill={step === 2 ? (isV1 ? '#fffbeb' : '#ecfdf5') : '#f8fafc'}
                  stroke={step === 2 ? (isV1 ? '#d97706' : '#10b981') : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="81" y="22" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R3 (RIP Router)
                </text>
                <text
                  x="81"
                  y="40"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    isV1 ? 'fill-amber-800' : 'fill-emerald-700'
                  }`}
                >
                  {step === 2
                    ? isV1
                      ? 'Learns: 192.168.1.0/24 !'
                      : 'Learns: 192.168.1.64/26 ✓'
                    : 'Listening for RIP'}
                </text>
                <text x="81" y="54" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  {isV1 ? 'Classful fallback' : 'Exact VLSM mask'}
                </text>
              </g>

              {/* PC1 (Non-RIP Host — Bottom Right) */}
              <g transform="translate(478, 170)">
                <rect
                  width="162"
                  height="64"
                  rx="10"
                  fill={step === 2 && isV1 ? '#fff1f2' : '#f8fafc'}
                  stroke={step === 2 && isV1 ? '#e11d48' : '#cbd5e1'}
                  strokeWidth="2"
                />
                <text x="81" y="22" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  PC1 (End Host)
                </text>
                <text
                  x="81"
                  y="40"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    step === 2 && isV1
                      ? 'fill-rose-700'
                      : step === 2 && !isV1
                      ? 'fill-emerald-700'
                      : 'fill-slate-400'
                  }`}
                >
                  {step === 2
                    ? isV1
                      ? 'INTERRUPTED & DROPS ✕'
                      : 'IGNORED AT NIC ✓'
                    : 'Not running RIP'}
                </text>
                <text x="81" y="54" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  {isV1 ? 'Forced to process broadcast' : 'Not in 224.0.0.9 group'}
                </text>
              </g>

              {/* Animated Update Packet */}
              {step === 1 && (
                <g transform="translate(314, 125)">
                  <rect
                    x="-46"
                    y="-12"
                    width="92"
                    height="24"
                    rx="12"
                    fill={isV1 ? '#d97706' : '#10b981'}
                  />
                  <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {isV1 ? 'BCAST .255 →' : 'MCAST .0.9 →'}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Quick Reference Comparison Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            RIPv1 (IPv4)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Classful · Broadcast (255.255.255.255)
          </div>
          <div className="text-[10.5px] text-slate-500">No FLSM / VLSM support</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            RIPv2 (IPv4)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Classless · Multicast (224.0.0.9)
          </div>
          <div className="text-[10.5px] text-slate-500">Supports FLSM &amp; VLSM</div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            RIPng (IPv6)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Next Generation RIP
          </div>
          <div className="text-[10.5px] text-slate-500">Designed for IPv6 networks</div>
        </div>
      </div>
    </div>
  );
}
