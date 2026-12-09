'use client';

import React, { useState, useEffect, useCallback } from 'react';

type DestId = 'branch' | 'google' | 'cloudflare';

interface DestPreset {
  id: DestId;
  label: string;
  ip: string;
  isSpecific: boolean;
  targetName: string;
}

const DESTINATIONS: DestPreset[] = [
  {
    id: 'branch',
    label: 'Branch (192.168.1.1)',
    ip: '192.168.1.1',
    isSpecific: true,
    targetName: 'Branch LAN (via R2)',
  },
  {
    id: 'google',
    label: 'Internet (8.8.8.8)',
    ip: '8.8.8.8',
    isSpecific: false,
    targetName: 'Internet Cloud (via PE)',
  },
  {
    id: 'cloudflare',
    label: 'Internet (1.1.1.1)',
    ip: '1.1.1.1',
    isSpecific: false,
    targetName: 'Internet Cloud (via PE)',
  },
];

export default function DefaultRoutingVisual() {
  const [defaultEnabled, setDefaultEnabled] = useState<boolean>(true);
  const [destId, setDestId] = useState<DestId>('google');
  const [step, setStep] = useState<number>(0); // 0=idle, 1=CE lookup, 2=forwarded/dropped
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const activeDest = DESTINATIONS.find((d) => d.id === destId) ?? DESTINATIONS[1];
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
    }, 1450);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const isDropped = !activeDest.isSpecific && !defaultEnabled;
  const usesSpecific = activeDest.isSpecific;
  const usesDefault = !activeDest.isSpecific && defaultEnabled;

  const getCaption = (): string => {
    if (usesSpecific) {
      if (step === 0) {
        return 'Ping 192.168.1.1: both S 192.168.1.0/24 (AD 1) and 0.0.0.0/0 (AD 1) can match.';
      }
      if (step === 1) {
        return 'CE Lookup: /24 beats /0 (longer prefix wins regardless of identical AD 1)!';
      }
      return 'Forwarded to R2 via specific route 192.168.1.0/24—default route is bypassed.';
    }

    if (isDropped) {
      if (step === 0) {
        return `No Default Route: CE does not carry full internet BGP tables for ${activeDest.ip}.`;
      }
      if (step === 1) {
        return `CE Lookup for ${activeDest.ip}: no matching route in table and no Gateway of Last Resort!`;
      }
      return `Packet DROPPED at CE! Add "ip route 0.0.0.0 0.0.0.0 <PE-IP>" to reach the internet.`;
    }

    if (step === 0) {
      return `Default Route (0.0.0.0/0) active on CE: acts as Gateway of Last Resort toward ISP PE.`;
    }
    if (step === 1) {
      return `CE Lookup for ${activeDest.ip}: no specific match → falls back to 0.0.0.0/0 (AD 1).`;
    }
    return `Forwarded CE → PE → Internet Cloud! Customer reaches ${activeDest.ip} without full BGP routes.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Default Routing
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Gateway of Last Resort (0.0.0.0/0) &amp; CE-to-PE Routing
            </h3>
          </div>

          {/* Why Default Route Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setDefaultEnabled(false);
                resetSim();
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !defaultEnabled
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No Default Route
            </button>
            <button
              type="button"
              onClick={() => {
                setDefaultEnabled(true);
                resetSim();
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                defaultEnabled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Default Route (0.0.0.0/0)
            </button>
          </div>
        </div>

        {/* Destination Selector & Playback */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Ping Target:</span>
            {DESTINATIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDestId(d.id);
                  resetSim();
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  destId === d.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {d.label}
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Send Ping'}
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
            isDropped && step >= 1
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : step === 2
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isDropped && step >= 1
                ? 'animate-pulse bg-rose-500'
                : step === 2
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Customer LAN -> CE -> (Specific R2 vs PE / ISP Cloud) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
              {/* Customer LAN -> CE */}
              <line x1="126" y1="122" x2="188" y2="122" stroke="#4f46e5" strokeWidth="3.5" />

              {/* Top Branch: CE -> R2 (Specific /24 Static Route) */}
              <line
                x1="316"
                y1="102"
                x2="454"
                y2="58"
                stroke={usesSpecific && step >= 2 ? '#10b981' : '#cbd5e1'}
                strokeWidth={usesSpecific && step >= 2 ? '4' : '2.5'}
                strokeDasharray={usesSpecific && step >= 2 ? undefined : '5 4'}
                className="transition-all duration-500"
              />
              <text x="380" y="66" textAnchor="middle" className="fill-slate-600 font-mono text-[8.5px] font-bold">
                192.168.1.0/24
              </text>

              {/* Bottom Branch: CE -> PE -> Internet Cloud (Default 0.0.0.0/0) */}
              <line
                x1="316"
                y1="142"
                x2="404"
                y2="182"
                stroke={
                  usesDefault && step >= 2
                    ? '#10b981'
                    : isDropped && step >= 1
                    ? '#e11d48'
                    : '#cbd5e1'
                }
                strokeWidth={usesDefault && step >= 2 ? '4' : '2.5'}
                strokeDasharray={usesDefault && step >= 2 ? undefined : '5 4'}
                className="transition-all duration-500"
              />
              <text x="352" y="176" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px] font-bold">
                0.0.0.0/0
              </text>

              {/* PE -> Internet Cloud */}
              <line
                x1="504"
                y1="182"
                x2="538"
                y2="182"
                stroke={usesDefault && step >= 2 ? '#10b981' : '#cbd5e1'}
                strokeWidth={usesDefault && step >= 2 ? '4' : '2.5'}
              />

              {/* Customer LAN */}
              <g transform="translate(16, 82)">
                <rect width="110" height="80" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                <text x="55" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Customer
                </text>
                <text x="55" y="45" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
                  Internal LAN
                </text>
                <text x="55" y="64" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">
                  → {activeDest.ip}
                </text>
              </g>

              {/* CE Router (Customer Edge) */}
              <g transform="translate(188, 72)">
                <rect
                  width="128"
                  height="100"
                  rx="12"
                  fill={isDropped && step >= 1 ? '#fff1f2' : '#ffffff'}
                  stroke={isDropped && step >= 1 ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="64" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  CE Router (R1)
                </text>
                <text x="64" y="42" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Customer Edge
                </text>
                <rect
                  x="12"
                  y="56"
                  width="104"
                  height="28"
                  rx="6"
                  fill={
                    isDropped && step >= 1
                      ? '#e11d48'
                      : step >= 1
                      ? '#10b981'
                      : '#4f46e5'
                  }
                />
                <text x="64" y="73" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {isDropped && step >= 1
                    ? 'NO ROUTE ✕'
                    : step >= 1
                    ? usesSpecific
                      ? 'MATCH /24 ✓'
                      : 'MATCH 0/0 ✓'
                    : 'LOOKUP TABLE'}
                </text>
              </g>

              {/* Specific Static Target: R2 Branch (Top Right) */}
              <g transform="translate(454, 18)">
                <rect
                  width="186"
                  height="74"
                  rx="11"
                  fill={usesSpecific && step === 2 ? '#ecfdf5' : '#f8fafc'}
                  stroke={usesSpecific && step === 2 ? '#10b981' : '#cbd5e1'}
                  strokeWidth={usesSpecific && step === 2 ? '2.2' : '1.5'}
                />
                <text x="93" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R2 · Branch Network
                </text>
                <text x="93" y="42" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                  192.168.1.0/24 (AD 1)
                </text>
                <text x="93" y="60" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  More specific prefix wins
                </text>
              </g>

              {/* PE Router (Provider Edge) */}
              <g transform="translate(404, 144)">
                <rect
                  width="100"
                  height="76"
                  rx="11"
                  fill={usesDefault && step === 2 ? '#ecfdf5' : '#f8fafc'}
                  stroke={usesDefault && step === 2 ? '#10b981' : '#64748b'}
                  strokeWidth={usesDefault && step === 2 ? '2.2' : '1.6'}
                />
                <text x="50" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  PE Router
                </text>
                <text x="50" y="44" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Provider Edge
                </text>
                <text x="50" y="62" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px] font-bold">
                  ISP Gateway
                </text>
              </g>

              {/* Internet Cloud */}
              <g transform="translate(538, 144)">
                <rect
                  width="104"
                  height="76"
                  rx="24"
                  fill={usesDefault && step === 2 ? '#ecfdf5' : '#f8fafc'}
                  stroke={usesDefault && step === 2 ? '#10b981' : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="52" y="32" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Internet
                </text>
                <text x="52" y="50" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                  8.8.8.8 / 1.1.1.1
                </text>
              </g>

              {/* Animated Packet Dot */}
              {step >= 1 && (
                <circle
                  cx={
                    step === 1
                      ? 252
                      : isDropped
                      ? 252
                      : usesSpecific
                      ? 546
                      : 590
                  }
                  cy={
                    step === 1
                      ? 122
                      : isDropped
                      ? 122
                      : usesSpecific
                      ? 55
                      : 182
                  }
                  r="8"
                  fill={isDropped ? '#e11d48' : '#10b981'}
                  className="transition-all duration-700"
                />
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Live CE Routing Table & CLI Command */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 rounded-lg bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-slate-100">
          <span className="text-slate-400">CE(config)# </span>
          <span className="font-bold text-indigo-300">ip route</span>{' '}
          <span className="font-bold text-emerald-300">0.0.0.0 0.0.0.0</span>{' '}
          <span className="text-sky-300">&lt;PE-next-hop or exit-interface&gt;</span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                <th className="py-1.5 pr-2 font-semibold">Code</th>
                <th className="py-1.5 px-2 font-semibold">Prefix</th>
                <th className="py-1.5 px-2 font-semibold">AD</th>
                <th className="py-1.5 px-2 font-semibold">Next Hop</th>
                <th className="py-1.5 pl-2 font-semibold">Match Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              <tr
                className={
                  usesSpecific && step >= 1
                    ? 'bg-emerald-50 font-bold text-emerald-950'
                    : 'text-slate-700'
                }
              >
                <td className="py-1.5 pr-2 font-bold text-indigo-700">S</td>
                <td className="py-1.5 px-2">192.168.1.0/24</td>
                <td className="py-1.5 px-2">1</td>
                <td className="py-1.5 px-2">via R2</td>
                <td className="py-1.5 pl-2 font-sans">
                  {usesSpecific && step >= 1 ? 'Selected (Longer /24 prefix) ✓' : 'Specific static route'}
                </td>
              </tr>
              {defaultEnabled ? (
                <tr
                  className={
                    usesDefault && step >= 1
                      ? 'bg-emerald-50 font-bold text-emerald-950'
                      : 'text-slate-700'
                  }
                >
                  <td className="py-1.5 pr-2 font-bold text-emerald-700">S*</td>
                  <td className="py-1.5 px-2">0.0.0.0/0</td>
                  <td className="py-1.5 px-2">1</td>
                  <td className="py-1.5 px-2">via PE (ISP)</td>
                  <td className="py-1.5 pl-2 font-sans">
                    {usesDefault && step >= 1
                      ? 'Selected (Gateway of Last Resort) ✓'
                      : 'Fallback when no specific route matches'}
                  </td>
                </tr>
              ) : (
                <tr className="bg-rose-50/60 text-rose-700">
                  <td className="py-1.5 pr-2 font-bold">—</td>
                  <td className="py-1.5 px-2">0.0.0.0/0</td>
                  <td className="py-1.5 px-2">—</td>
                  <td className="py-1.5 px-2">Not configured</td>
                  <td className="py-1.5 pl-2 font-sans font-semibold">
                    Gateway of last resort is not set ✕
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
