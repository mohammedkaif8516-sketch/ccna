'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ScenarioId = 'private-lan' | 'public-internet';

interface PrivateRange {
  cls: string;
  cidr: string;
  range: string;
}

const PRIVATE_RANGES: PrivateRange[] = [
  { cls: 'Class A Private', cidr: '10.0.0.0/8', range: '10.0.0.0 – 10.255.255.255' },
  { cls: 'Class B Private', cidr: '172.16.0.0/12', range: '172.16.0.0 – 172.31.255.255' },
  { cls: 'Class C Private', cidr: '192.168.0.0/16', range: '192.168.0.0 – 192.168.255.255' },
];

export default function PublicVsPrivateIpVisual() {
  const [scenario, setScenario] = useState<ScenarioId>('private-lan');
  const [natEnabled, setNatEnabled] = useState<boolean>(false);
  const [step, setStep] = useState<number>(0);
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
    }, 1500);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const handleScenarioChange = (next: ScenarioId) => {
    setScenario(next);
    setNatEnabled(false);
    setStep(0);
    setIsPlaying(false);
  };

  const getCaption = (): string => {
    if (scenario === 'private-lan') {
      if (step === 0) return 'Private LAN (192.168.10.0/24): internal hosts communicate privately without using public IPs.';
      if (step === 1) return 'Host .10 sends traffic to Host .20 inside the same private LAN.';
      return 'Delivered privately inside 192.168.10.0/24 (254 usable host IPs: .1 to .254).';
    }
    if (!natEnabled) {
      if (step === 0) return 'Private IPs (192.168.10.10) are not globally routable on the public internet.';
      if (step === 1) return 'Internet router drops unroutable private source IP 192.168.10.10!';
      return 'Blocked: enable NAT at the edge router to translate private IP to a public IP.';
    }
    if (step === 0) return 'NAT Enabled: edge router holds a globally routable Public IP (203.0.113.5).';
    if (step === 1) return 'Edge router translates private 192.168.10.10 → public 203.0.113.5.';
    return 'Packet reaches Public Server (8.8.8.8) using the globally routable public address.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              IPv4 Scope
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Public vs. Private IP Addresses
            </h3>
          </div>

          {/* Scope Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleScenarioChange('private-lan')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                scenario === 'private-lan'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Private LAN (Internal)
            </button>
            <button
              type="button"
              onClick={() => handleScenarioChange('public-internet')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                scenario === 'public-internet'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Public Internet (WAN)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {scenario === 'public-internet' ? (
            <button
              type="button"
              onClick={() => {
                setNatEnabled((n) => !n);
                resetSim();
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                natEnabled
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-rose-300 bg-rose-50 text-rose-700'
              }`}
            >
              Edge NAT: {natEnabled ? 'ON (203.0.113.5) ✓' : 'OFF (Raw Private IP) ✕'}
            </button>
          ) : (
            <span className="font-mono text-[11px] font-semibold text-slate-500">
              Example LAN: 192.168.10.0/24 · 2⁸ − 2 = 254 Usable Hosts
            </span>
          )}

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
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            scenario === 'public-internet' && !natEnabled && step >= 1
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              scenario === 'public-internet' && !natEnabled && step >= 1
                ? 'bg-rose-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {scenario === 'private-lan' ? (
              /* WORKED EXAMPLE: PRIVATE CLASS C NETWORK 192.168.10.0/24 */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                {/* Private Environment Boundary */}
                <rect
                  x="20"
                  y="14"
                  width="620"
                  height="136"
                  rx="14"
                  fill="#ecfdf5"
                  fillOpacity="0.45"
                  stroke="#10b981"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
                <text x="330" y="33" textAnchor="middle" className="fill-emerald-800 text-[10px] font-bold uppercase tracking-wide">
                  Private Environment (LAN) · Reusable Across Homes &amp; Offices
                </text>

                {/* Link between PC 1 and PC 2 */}
                <line
                  x1="190"
                  y1="88"
                  x2="470"
                  y2="88"
                  stroke={step >= 1 ? '#10b981' : '#94a3b8'}
                  strokeWidth="3.5"
                />

                {/* Host 1 */}
                <g transform="translate(45, 50)">
                  <rect width="145" height="76" rx="10" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="72" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Private Host A
                  </text>
                  <text x="72" y="44" textAnchor="middle" className="fill-indigo-700 font-mono text-[10px] font-bold">
                    192.168.10.10
                  </text>
                  <text x="72" y="61" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    Inside Host Range
                  </text>
                </g>

                {/* Host 2 */}
                <g transform="translate(470, 50)">
                  <rect
                    width="145"
                    height="76"
                    rx="10"
                    fill={step === 2 ? '#ecfdf5' : '#ffffff'}
                    stroke="#10b981"
                    strokeWidth="2"
                  />
                  <text x="72" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Private Host B
                  </text>
                  <text x="72" y="44" textAnchor="middle" className="fill-emerald-700 font-mono text-[10px] font-bold">
                    192.168.10.20
                  </text>
                  <text x="72" y="61" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    {step === 2 ? 'Delivered ✓' : 'Inside Host Range'}
                  </text>
                </g>

                {/* Animated Packet */}
                <g
                  style={{
                    transform:
                      step === 0
                        ? 'translate(220px, 88px)'
                        : step === 1
                        ? 'translate(330px, 88px)'
                        : 'translate(440px, 88px)',
                    transition: 'transform 1200ms ease-in-out',
                  }}
                >
                  <rect x="-46" y="-12" width="92" height="24" rx="12" fill="#10b981" />
                  <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    Local LAN Flow
                  </text>
                </g>

                {/* Worked Example Anatomy Strip (Bottom) */}
                <g transform="translate(20, 164)">
                  <rect width="196" height="48" rx="8" fill="#eef2ff" stroke="#818cf8" />
                  <text x="98" y="20" textAnchor="middle" className="fill-indigo-900 font-mono text-[10.5px] font-bold">
                    192.168.10.0/24
                  </text>
                  <text x="98" y="36" textAnchor="middle" className="fill-indigo-700 text-[9px] font-semibold">
                    Network Address
                  </text>

                  <rect x="212" y="0" width="216" height="48" rx="8" fill="#ecfdf5" stroke="#34d399" />
                  <text x="320" y="20" textAnchor="middle" className="fill-emerald-900 font-mono text-[10.5px] font-bold">
                    192.168.10.1 – .254
                  </text>
                  <text x="320" y="36" textAnchor="middle" className="fill-emerald-700 text-[9px] font-semibold">
                    Usable Host Range (254 IPs)
                  </text>

                  <rect x="444" y="0" width="196" height="48" rx="8" fill="#fffbeb" stroke="#fbbf24" />
                  <text x="542" y="20" textAnchor="middle" className="fill-amber-900 font-mono text-[10.5px] font-bold">
                    192.168.10.255
                  </text>
                  <text x="542" y="36" textAnchor="middle" className="fill-amber-700 text-[9px] font-semibold">
                    Broadcast Address
                  </text>
                </g>
              </svg>
            ) : (
              /* PRIVATE TO PUBLIC INTERNET ROUTABILITY + NAT */
              <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
                {/* Private Side Zone */}
                <rect x="18" y="16" width="250" height="188" rx="14" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="5 4" />
                <text x="143" y="34" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-bold uppercase">
                  Private LAN (Non-Routable)
                </text>

                {/* Public Internet Zone */}
                <rect x="392" y="16" width="250" height="188" rx="14" fill="#eef2ff" fillOpacity="0.5" stroke="#818cf8" strokeDasharray="5 4" />
                <text x="517" y="34" textAnchor="middle" className="fill-indigo-700 text-[9.5px] font-bold uppercase">
                  Public Internet (Globally Unique)
                </text>

                {/* Links */}
                <line x1="168" y1="112" x2="270" y2="112" stroke="#4f46e5" strokeWidth="3.5" />
                <line
                  x1="390"
                  y1="112"
                  x2="492"
                  y2="112"
                  stroke={natEnabled ? '#10b981' : '#e11d48'}
                  strokeWidth="3.5"
                  strokeDasharray={natEnabled ? undefined : '6 5'}
                />

                {/* Private PC */}
                <g transform="translate(32, 66)">
                  <rect width="136" height="92" rx="10" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="68" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    LAN PC
                  </text>
                  <text x="68" y="46" textAnchor="middle" className="fill-indigo-700 font-mono text-[10px] font-bold">
                    192.168.10.10
                  </text>
                  <text x="68" y="68" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    Private IP
                  </text>
                </g>

                {/* Edge Router (NAT Boundary) */}
                <g transform="translate(270, 62)">
                  <rect
                    width="120"
                    height="100"
                    rx="12"
                    fill={natEnabled ? '#ecfdf5' : '#fff1f2'}
                    stroke={natEnabled ? '#10b981' : '#e11d48'}
                    strokeWidth="2.5"
                  />
                  <text x="60" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Edge Router
                  </text>
                  <text x="60" y="45" textAnchor="middle" className="fill-slate-600 font-mono text-[9px]">
                    WAN: 203.0.113.5
                  </text>
                  <rect
                    x="12"
                    y="60"
                    width="96"
                    height="22"
                    rx="5"
                    fill={natEnabled ? '#10b981' : '#e11d48'}
                  />
                  <text x="60" y="74" textAnchor="middle" className="fill-white text-[8.5px] font-bold">
                    {natEnabled ? 'NAT ACTIVE ✓' : 'NO NAT ✕'}
                  </text>
                </g>

                {/* Public Server */}
                <g transform="translate(492, 66)">
                  <rect
                    width="136"
                    height="92"
                    rx="10"
                    fill={natEnabled && step === 2 ? '#ecfdf5' : '#ffffff'}
                    stroke="#4f46e5"
                    strokeWidth="2"
                  />
                  <text x="68" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Public Server
                  </text>
                  <text x="68" y="46" textAnchor="middle" className="fill-indigo-700 font-mono text-[10px] font-bold">
                    8.8.8.8
                  </text>
                  <text x="68" y="68" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    {natEnabled && step === 2 ? 'Reached via Public IP ✓' : 'Global Internet'}
                  </text>
                </g>

                {/* Animated Packet */}
                <g
                  style={{
                    transform:
                      step === 0
                        ? 'translate(215px, 112px)'
                        : step === 1
                        ? 'translate(330px, 112px)'
                        : natEnabled
                        ? 'translate(445px, 112px)'
                        : 'translate(330px, 112px)',
                    transition: 'transform 1200ms ease-in-out',
                  }}
                >
                  <rect
                    x="-50"
                    y="-12"
                    width="100"
                    height="24"
                    rx="12"
                    fill={
                      step >= 1 && !natEnabled
                        ? '#e11d48'
                        : step >= 1 && natEnabled
                        ? '#10b981'
                        : '#4f46e5'
                    }
                  />
                  <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {step >= 1 && !natEnabled
                      ? 'DROPPED ✕'
                      : step >= 1 && natEnabled
                      ? 'Src: 203.0.113.5'
                      : 'Src: 192.168.10.10'}
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Private IP Ranges Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        {PRIVATE_RANGES.map((r) => (
          <div
            key={r.cidr}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                {r.cls}
              </span>
              <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-700">
                {r.cidr}
              </span>
            </div>
            <div className="mt-1 font-mono text-[11px] font-bold text-slate-800">{r.range}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
