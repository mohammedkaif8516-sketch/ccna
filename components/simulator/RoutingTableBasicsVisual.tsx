'use client';

import React, { useState, useEffect, useCallback } from 'react';

type DestId = 'connected' | 'unknown';

export default function RoutingTableBasicsVisual() {
  const [dest, setDest] = useState<DestId>('connected');
  const [routeConfigured, setRouteConfigured] = useState<boolean>(false);
  const [step, setStep] = useState<number>(0); // 0=idle, 1=at R1 lookup, 2=forwarded/dropped
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 2;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleDestChange = (next: DestId) => {
    setDest(next);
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
  }, [isPlaying]);

  const isDropped = dest === 'unknown' && !routeConfigured;

  const getCaption = (): string => {
    if (dest === 'connected') {
      if (step === 0) return 'Known Network (192.168.1.0/24): directly attached to R1 as Connected (C).';
      if (step === 1) return 'R1 checks its Routing Table → finds Connected (C) entry on Fa0/0.';
      return 'Packet delivered directly out Fa0/0—no manual route needed for Connected networks.';
    }
    if (!routeConfigured) {
      if (step === 0) return 'Unknown Network (192.168.3.0/24): behind R2/R3, not directly attached to R1.';
      if (step === 1) return 'R1 checks its Routing Table → NO matching entry for 192.168.3.0/24!';
      return 'Packet DROPPED at R1! Configure a Static (S) route so R1 knows the best path.';
    }
    if (step === 0) return 'Route Configured: R1 now has a Static (S) entry pointing to 192.168.3.0/24 via R2.';
    if (step === 1) return 'R1 matches Static (S) route (lowest metric best path) → forwards to R2.';
    return 'Packet reaches 192.168.3.0/24 across R2 → R3 successfully!';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Layer 3 · Routing Basics
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Routing Table: Connected (C) vs. Unknown Networks
            </h3>
          </div>

          {/* Destination Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleDestChange('connected')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                dest === 'connected'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Connected (Known)
            </button>
            <button
              type="button"
              onClick={() => handleDestChange('unknown')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                dest === 'unknown'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Remote (Unknown)
            </button>
          </div>
        </div>

        {/* Route Toggle & Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {dest === 'unknown' ? (
            <button
              type="button"
              onClick={() => {
                setRouteConfigured((r) => !r);
                resetSim();
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                routeConfigured
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-rose-300 bg-rose-50 text-rose-700'
              }`}
            >
              Static Route (S) on R1: {routeConfigured ? 'Configured ✓' : 'Missing ✕'}
            </button>
          ) : (
            <span className="font-mono text-[11px] font-semibold text-slate-500">
              Directly attached networks are auto-learned as (C)
            </span>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (step >= maxStep) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Send Packet'}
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
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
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

      {/* Main Topology Stage: R1 - R2 - R3 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 215" className="h-auto w-full select-none">
              {/* Links */}
              {/* LAN 1 -> R1 */}
              <line
                x1="138"
                y1="106"
                x2="210"
                y2="106"
                stroke={dest === 'connected' && step >= 1 ? '#10b981' : '#4f46e5'}
                strokeWidth="3.5"
              />
              {/* R1 -> R2 */}
              <line
                x1="318"
                y1="106"
                x2="378"
                y2="106"
                stroke={
                  dest === 'unknown' && routeConfigured && step >= 2
                    ? '#10b981'
                    : dest === 'unknown' && !routeConfigured && step >= 1
                    ? '#e11d48'
                    : '#94a3b8'
                }
                strokeWidth="3.5"
                strokeDasharray={isDropped ? '6 4' : undefined}
              />
              {/* R2 -> R3 */}
              <line
                x1="468"
                y1="106"
                x2="514"
                y2="106"
                stroke={
                  dest === 'unknown' && routeConfigured && step === 2
                    ? '#10b981'
                    : '#94a3b8'
                }
                strokeWidth="3.5"
              />

              {/* LAN 1 (Directly Connected to R1) */}
              <g transform="translate(18, 64)">
                <rect
                  width="120"
                  height="84"
                  rx="10"
                  fill={dest === 'connected' && step === 2 ? '#ecfdf5' : '#eef2ff'}
                  stroke={dest === 'connected' ? '#10b981' : '#4f46e5'}
                  strokeWidth="2"
                />
                <text x="60" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  LAN 1 (Known)
                </text>
                <text x="60" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                  192.168.1.0/24
                </text>
                <text x="60" y="66" textAnchor="middle" className="fill-emerald-700 text-[9px] font-bold">
                  Connected (C)
                </text>
              </g>

              {/* R1 (Inspecting Router) */}
              <g transform="translate(210, 56)">
                <rect
                  width="108"
                  height="100"
                  rx="12"
                  fill={isDropped && step >= 1 ? '#fff1f2' : '#ffffff'}
                  stroke={isDropped && step >= 1 ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="54" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R1
                </text>
                <text x="54" y="45" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Routing Table
                </text>
                <rect
                  x="10"
                  y="60"
                  width="88"
                  height="24"
                  rx="5"
                  fill={
                    isDropped && step >= 1
                      ? '#e11d48'
                      : step >= 1
                      ? '#10b981'
                      : '#4f46e5'
                  }
                />
                <text x="54" y="75" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {isDropped && step >= 1
                    ? 'NO ROUTE ✕'
                    : step >= 1
                    ? 'MATCHED ✓'
                    : 'L3 LOOKUP'}
                </text>
              </g>

              {/* R2 (Transit Router) */}
              <g transform="translate(378, 68)">
                <rect width="90" height="76" rx="10" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
                <text x="45" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R2
                </text>
                <text x="45" y="49" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  Next Hop
                </text>
              </g>

              {/* R3 + Remote LAN 3 (Unknown to R1) */}
              <g transform="translate(514, 64)">
                <rect
                  width="128"
                  height="84"
                  rx="10"
                  fill={
                    dest === 'unknown' && routeConfigured && step === 2
                      ? '#ecfdf5'
                      : '#f8fafc'
                  }
                  stroke={
                    dest === 'unknown' && routeConfigured && step === 2
                      ? '#10b981'
                      : '#64748b'
                  }
                  strokeWidth="2"
                />
                <text x="64" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R3 · LAN 3
                </text>
                <text x="64" y="45" textAnchor="middle" className="fill-slate-700 font-mono text-[9.5px] font-bold">
                  192.168.3.0/24
                </text>
                <text
                  x="64"
                  y="66"
                  textAnchor="middle"
                  className={`text-[9px] font-bold ${
                    routeConfigured ? 'fill-emerald-700' : 'fill-amber-700'
                  }`}
                >
                  {routeConfigured ? 'Static (S) ✓' : 'Unknown to R1'}
                </text>
              </g>

              {/* Animated Packet Pill */}
              {step >= 1 && (
                <g
                  style={{
                    transform:
                      step === 1
                        ? 'translate(264px, 184px)'
                        : dest === 'connected'
                        ? 'translate(78px, 184px)'
                        : isDropped
                        ? 'translate(264px, 184px)'
                        : 'translate(578px, 184px)',
                    transition: 'transform 1250ms ease-in-out',
                  }}
                >
                  <rect
                    x="-52"
                    y="-12"
                    width="104"
                    height="24"
                    rx="12"
                    fill={isDropped ? '#e11d48' : '#10b981'}
                  />
                  <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {isDropped
                      ? 'DROPPED ✕'
                      : step === 1
                      ? 'Lookup Table...'
                      : 'Delivered ✓'}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Live R1 Routing Table */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-900">R1 Routing Table</span>
          <span className="font-mono text-[10.5px] text-slate-500">
            C = Connected · S = Static
          </span>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[440px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                <th className="py-1.5 pr-3 font-semibold">Code</th>
                <th className="py-1.5 px-3 font-semibold">Network</th>
                <th className="py-1.5 px-3 font-semibold">Path / Exit</th>
                <th className="py-1.5 pl-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              <tr
                className={
                  dest === 'connected' && step >= 1
                    ? 'bg-emerald-50 font-bold text-emerald-900'
                    : 'text-slate-700'
                }
              >
                <td className="py-1.5 pr-3 font-bold text-emerald-700">C</td>
                <td className="py-1.5 px-3">192.168.1.0/24</td>
                <td className="py-1.5 px-3">Directly connected, Fa0/0</td>
                <td className="py-1.5 pl-3 font-sans">Known (Auto)</td>
              </tr>
              <tr className="text-slate-600">
                <td className="py-1.5 pr-3 font-bold text-emerald-700">C</td>
                <td className="py-1.5 px-3">192.168.4.0/24</td>
                <td className="py-1.5 px-3">Directly connected, Fa0/2 (to R2)</td>
                <td className="py-1.5 pl-3 font-sans">Known (Auto)</td>
              </tr>
              {routeConfigured ? (
                <tr
                  className={
                    dest === 'unknown' && step >= 1
                      ? 'bg-indigo-50 font-bold text-indigo-900'
                      : 'text-slate-700'
                  }
                >
                  <td className="py-1.5 pr-3 font-bold text-indigo-700">S</td>
                  <td className="py-1.5 px-3">192.168.3.0/24</td>
                  <td className="py-1.5 px-3">via 192.168.4.2 (R2)</td>
                  <td className="py-1.5 pl-3 font-sans">Configured Best Path</td>
                </tr>
              ) : (
                <tr className="bg-rose-50/50 text-rose-700">
                  <td className="py-1.5 pr-3 font-bold">—</td>
                  <td className="py-1.5 px-3">192.168.3.0/24</td>
                  <td className="py-1.5 px-3">Not in routing table</td>
                  <td className="py-1.5 pl-3 font-sans font-semibold">Unknown (Drops)</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
