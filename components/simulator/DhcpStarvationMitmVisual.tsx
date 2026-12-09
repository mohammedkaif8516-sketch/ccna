'use client';

import React, { useState, useEffect, useCallback } from 'react';

export default function DhcpStarvationMitmVisual() {
  const [snoopingOn, setSnoopingOn] = useState<boolean>(false);
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 4;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleModeChange = (enabled: boolean) => {
    setSnoopingOn(enabled);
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
    }, 1700);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const poolUsed =
    step === 0
      ? 12
      : step === 1
      ? snoopingOn
        ? 12
        : 148
      : step >= 2
      ? snoopingOn
        ? 13
        : 254
      : 12;

  const poolPercent = Math.round((poolUsed / 254) * 100);
  const isExhausted = !snoopingOn && step >= 2;
  const isMitmActive = !snoopingOn && step === 4;

  const getCaption = (): string => {
    if (step === 0) {
      return snoopingOn
        ? 'DHCP Snooping ON: Server port is Trusted; Attacker & Client ports are Untrusted.'
        : 'Normal network: Legitimate DHCP Server has 242 free IPs in its pool.';
    }
    if (step === 1) {
      return snoopingOn
        ? 'Attacker floods forged Discovers—DHCP Snooping rate-limits and drops them.'
        : 'Attacker floods forged DHCP Discovers with random MAC addresses.';
    }
    if (step === 2) {
      return snoopingOn
        ? 'Legitimate DHCP pool stays healthy (13/254 used); no DoS occurs.'
        : 'DHCP Starvation (DoS): Real DHCP pool hits 254/254 EXHAUSTED.';
    }
    if (step === 3) {
      return snoopingOn
        ? 'Rogue DHCP Offer from Untrusted port is blocked; Client gets real Gateway.'
        : 'Rogue DHCP Server replies with Attacker IP (.99) as Default Gateway.';
    }
    return snoopingOn
      ? 'Protected: Client sends Internet traffic straight to Real Gateway (.1).'
      : 'MITM Attack: Client traffic detours through Attacker (.99) to Gateway (.1).';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Top Control Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              L2 Security
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DHCP Starvation &amp; MITM Attack
            </h3>
          </div>

          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeChange(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !snoopingOn
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unprotected
            </button>
            <button
              type="button"
              onClick={() => handleModeChange(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                snoopingOn
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With DHCP Snooping
            </button>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <span className={step === 1 || step === 2 ? 'font-bold text-rose-600' : ''}>
              1–2: Starvation (DoS)
            </span>
            <span>→</span>
            <span className={step === 3 || step === 4 ? 'font-bold text-indigo-600' : ''}>
              3–4: Rogue Offer &amp; MITM
            </span>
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
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            step === 0
              ? 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
              : snoopingOn
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              step === 0
                ? 'bg-indigo-500'
                : snoopingOn
                ? 'bg-emerald-500'
                : 'animate-pulse bg-rose-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Topology Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 270" className="h-auto w-full select-none">
              {/* Links to Central Switch (330, 135) */}
              {/* Client (95, 70) -> Switch */}
              <line
                x1="150"
                y1="72"
                x2="275"
                y2="122"
                stroke={
                  isMitmActive
                    ? '#e11d48'
                    : snoopingOn && step === 4
                    ? '#10b981'
                    : '#94a3b8'
                }
                strokeWidth={step === 4 ? '3.5' : '2.5'}
                className="transition-all duration-1000"
              />
              {/* Attacker (95, 200) -> Switch */}
              <line
                x1="150"
                y1="198"
                x2="275"
                y2="148"
                stroke={
                  !snoopingOn && step >= 1
                    ? '#e11d48'
                    : snoopingOn && (step === 1 || step === 3)
                    ? '#f59e0b'
                    : '#94a3b8'
                }
                strokeWidth={step >= 1 ? '3' : '2.5'}
                strokeDasharray={snoopingOn && (step === 1 || step === 3) ? '5 4' : undefined}
                className="transition-all duration-1000"
              />
              {/* Switch -> Real DHCP Server (565, 70) */}
              <line
                x1="385"
                y1="122"
                x2="505"
                y2="72"
                stroke={isExhausted ? '#e11d48' : snoopingOn ? '#10b981' : '#94a3b8'}
                strokeWidth="2.5"
                className="transition-all duration-1000"
              />
              {/* Switch -> Real Gateway / Internet (565, 200) */}
              <line
                x1="385"
                y1="148"
                x2="505"
                y2="198"
                stroke={
                  isMitmActive
                    ? '#e11d48'
                    : snoopingOn && step === 4
                    ? '#10b981'
                    : '#94a3b8'
                }
                strokeWidth={step === 4 ? '3.5' : '2.5'}
                className="transition-all duration-1000"
              />

              {/* Snooping Port Trust Badges */}
              {snoopingOn && (
                <>
                  <rect x="200" y="74" width="60" height="16" rx="4" fill="#fef3c7" stroke="#d97706" />
                  <text x="230" y="85" textAnchor="middle" className="fill-amber-800 text-[8px] font-bold">
                    UNTRUSTED
                  </text>

                  <rect x="200" y="182" width="60" height="16" rx="4" fill="#ffe4e6" stroke="#e11d48" />
                  <text x="230" y="193" textAnchor="middle" className="fill-rose-700 text-[8px] font-bold">
                    UNTRUSTED
                  </text>

                  <rect x="400" y="74" width="54" height="16" rx="4" fill="#ecfdf5" stroke="#10b981" />
                  <text x="427" y="85" textAnchor="middle" className="fill-emerald-700 text-[8px] font-bold">
                    TRUSTED
                  </text>
                </>
              )}

              {/* Central Switch */}
              <g transform="translate(270, 98)">
                <rect
                  width="120"
                  height="74"
                  rx="10"
                  fill={snoopingOn ? '#ecfdf5' : '#eef2ff'}
                  stroke={snoopingOn ? '#10b981' : '#4f46e5'}
                  strokeWidth="2.5"
                  className="transition-all duration-700"
                />
                <text x="60" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Access Switch
                </text>
                <rect
                  x="14"
                  y="44"
                  width="92"
                  height="18"
                  rx="4"
                  fill={snoopingOn ? '#10b981' : '#64748b'}
                />
                <text x="60" y="56" textAnchor="middle" className="fill-white text-[9px] font-bold">
                  {snoopingOn ? 'SNOOPING: ON' : 'SNOOPING: OFF'}
                </text>
              </g>

              {/* Client PC (Top Left) */}
              <g transform="translate(30, 38)">
                <rect width="120" height="68" rx="10" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
                <text x="60" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Client PC
                </text>
                <text x="60" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  GW:{' '}
                  {step >= 3
                    ? snoopingOn
                      ? '10.0.0.1 (Real)'
                      : '10.0.0.99 (Rogue!)'
                    : 'Requesting...'}
                </text>
                {isMitmActive && (
                  <text x="60" y="58" textAnchor="middle" className="fill-rose-600 text-[8px] font-bold">
                    UNAWARE OF MITM
                  </text>
                )}
              </g>

              {/* Attacker (Bottom Left) */}
              <g transform="translate(30, 164)">
                <rect width="120" height="68" rx="10" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                <text x="60" y="24" textAnchor="middle" className="fill-rose-900 text-xs font-bold">
                  Attacker
                </text>
                <text x="60" y="40" textAnchor="middle" className="fill-rose-600 font-mono text-[9px]">
                  IP: 10.0.0.99
                </text>
                <text x="60" y="56" textAnchor="middle" className="fill-rose-700 text-[8px] font-bold">
                  {step >= 3 && !snoopingOn ? 'ROGUE DHCP / MITM' : 'SPOOFING MACs'}
                </text>
              </g>

              {/* Legitimate DHCP Server (Top Right) */}
              <g transform="translate(505, 38)">
                <rect
                  width="130"
                  height="68"
                  rx="10"
                  fill={isExhausted ? '#fff1f2' : '#eef2ff'}
                  stroke={isExhausted ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2"
                  className="transition-all duration-700"
                />
                <text x="65" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Real DHCP Server
                </text>
                <text x="65" y="41" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  Pool: {poolUsed}/254
                </text>
                <rect
                  x="22"
                  y="47"
                  width="86"
                  height="15"
                  rx="4"
                  fill={isExhausted ? '#e11d48' : '#10b981'}
                />
                <text x="65" y="57" textAnchor="middle" className="fill-white text-[8px] font-bold">
                  {isExhausted ? 'EXHAUSTED (DoS)' : 'HEALTHY'}
                </text>
              </g>

              {/* Real Gateway / Internet (Bottom Right) */}
              <g transform="translate(505, 164)">
                <rect width="130" height="68" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                <text x="65" y="26" textAnchor="middle" className="fill-emerald-950 text-xs font-bold">
                  Real Gateway
                </text>
                <text x="65" y="44" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px]">
                  10.0.0.1 → Internet
                </text>
              </g>

              {/* Animated Packet: Step 1 (Discover Flood) */}
              {step === 1 && (
                <g
                  style={{
                    transform: snoopingOn
                      ? 'translate(225px, 165px)'
                      : 'translate(430px, 95px)',
                    transition: 'transform 1400ms ease-in-out, opacity 600ms',
                    opacity: snoopingOn ? 0.45 : 1,
                  }}
                >
                  <rect x="-48" y="-11" width="96" height="22" rx="6" fill="#e11d48" />
                  <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {snoopingOn ? 'Discovers ✕' : 'Forged Discovers'}
                  </text>
                </g>
              )}

              {/* Animated Packet: Step 3 (Rogue Offer vs Real Offer) */}
              {step === 3 && (
                <g
                  style={{
                    transform: snoopingOn
                      ? 'translate(225px, 165px)'
                      : 'translate(190px, 105px)',
                    transition: 'transform 1400ms ease-in-out, opacity 600ms',
                    opacity: snoopingOn ? 0.4 : 1,
                  }}
                >
                  <rect x="-46" y="-11" width="92" height="22" rx="6" fill="#e11d48" />
                  <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {snoopingOn ? 'Rogue Offer ✕' : 'Offer GW: .99'}
                  </text>
                </g>
              )}

              {/* Animated Packet: Step 4 (MITM Detour vs Direct to Gateway) */}
              {step === 4 && (
                <>
                  {!snoopingOn ? (
                    <>
                      <g
                        style={{
                          transform: 'translate(205px, 135px)',
                          transition: 'transform 1400ms ease-in-out',
                        }}
                      >
                        <rect x="-48" y="-11" width="96" height="22" rx="6" fill="#e11d48" />
                        <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                          Client → Attacker
                        </text>
                      </g>
                      <g
                        style={{
                          transform: 'translate(445px, 172px)',
                          transition: 'transform 1400ms ease-in-out',
                        }}
                      >
                        <rect x="-46" y="-11" width="92" height="22" rx="6" fill="#f59e0b" />
                        <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                          Sniffed → GW
                        </text>
                      </g>
                    </>
                  ) : (
                    <g
                      style={{
                        transform: 'translate(435px, 170px)',
                        transition: 'transform 1400ms ease-in-out',
                      }}
                    >
                      <rect x="-48" y="-11" width="96" height="22" rx="6" fill="#10b981" />
                      <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                        Direct → GW (.1)
                      </text>
                    </g>
                  )}
                </>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Synced DHCP Pool Utilization Meter */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <span className="text-slate-900">Legitimate DHCP Server IP Pool (10.0.0.0/24)</span>
          <span
            className={
              isExhausted
                ? 'text-rose-600'
                : poolUsed > 100
                ? 'text-amber-600'
                : 'text-emerald-600'
            }
          >
            {poolUsed} / 254 Leases Used ({poolPercent}%)
          </span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              isExhausted
                ? 'bg-rose-600'
                : poolUsed > 100
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.max(5, poolPercent)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
