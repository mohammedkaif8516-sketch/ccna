'use client';

import React, { useState } from 'react';

type TargetMode = 'physical' | 'loopback';

export default function LoopbackInterfacesVisual() {
  const [targetMode, setTargetMode] = useState<TargetMode>('loopback');
  const [linkFailed, setLinkFailed] = useState<boolean>(false);

  const isLoopback = targetMode === 'loopback';
  const isNtpBroken = !isLoopback && linkFailed;
  const isRerouted = isLoopback && linkFailed;

  const getCaption = (): string => {
    if (!isLoopback) {
      return linkFailed
        ? 'Physical IP (10.0.12.2) Failed! When R1–R2 Fa0/0 goes down, that physical interface IP goes down too—NTP is unreachable.'
        : 'Physical Interface Target (10.0.12.2): works while R1–R2 is up, but tied to a single physical port.';
    }
    return linkFailed
      ? 'Loopback 0 (2.2.2.2/32) Stays UP! Even though R1–R2 failed, R1 reroutes via R3 → R2 and NTP remains reachable.'
      : 'Loopback 0 (2.2.2.2/32): virtual interface with no physical cable—stays UP as long as the router is powered on.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Virtual Interface · /32
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Loopback Interfaces &amp; Service Redundancy (NTP / iBGP)
            </h3>
          </div>

          {/* Physical vs Loopback Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTargetMode('physical')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isLoopback
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Physical IP (Fa0/0)
            </button>
            <button
              type="button"
              onClick={() => setTargetMode('loopback')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isLoopback
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Loopback 0 (2.2.2.2/32)
            </button>
          </div>
        </div>

        {/* Failover Test Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            R1 → NTP Server on R2 ({isLoopback ? '2.2.2.2/32' : '10.0.12.2/24'})
          </span>

          <button
            type="button"
            onClick={() => setLinkFailed((f) => !f)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-colors ${
              linkFailed
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {linkFailed ? 'Restore R1–R2 Link' : '⚡ Fail R1–R2 Physical Link'}
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isNtpBroken
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isRerouted
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isNtpBroken
                ? 'animate-pulse bg-rose-500'
                : isRerouted
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Triangular R1 - R2 - R3 Topology */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
              {/* Direct Link: R1 <-> R2 (Primary Physical) */}
              <line
                x1="158"
                y1="96"
                x2="442"
                y2="96"
                stroke={linkFailed ? '#e11d48' : '#10b981'}
                strokeWidth={linkFailed ? '3' : '4'}
                strokeDasharray={linkFailed ? '6 5' : undefined}
                className="transition-all duration-500"
              />
              <text x="300" y="84" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] font-bold">
                Fa0/0 · 10.0.12.0/24
              </text>

              {/* Failed Link Badge */}
              {linkFailed && (
                <g transform="translate(262, 86)">
                  <rect width="76" height="20" rx="5" fill="#e11d48" />
                  <text x="38" y="13" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    LINK DOWN ✕
                  </text>
                </g>
              )}

              {/* Alternate Path: R1 <-> R3 <-> R2 */}
              <line
                x1="140"
                y1="138"
                x2="262"
                y2="192"
                stroke={isRerouted ? '#10b981' : '#cbd5e1'}
                strokeWidth={isRerouted ? '4' : '2.5'}
                strokeDasharray={isRerouted ? undefined : '5 4'}
                className="transition-all duration-500"
              />
              <line
                x1="362"
                y1="192"
                x2="466"
                y2="138"
                stroke={isRerouted ? '#10b981' : '#cbd5e1'}
                strokeWidth={isRerouted ? '4' : '2.5'}
                strokeDasharray={isRerouted ? undefined : '5 4'}
                className="transition-all duration-500"
              />

              {/* R1 Client Router (Left) */}
              <g transform="translate(30, 56)">
                <rect
                  width="128"
                  height="84"
                  rx="12"
                  fill={isNtpBroken ? '#fff1f2' : '#eef2ff'}
                  stroke={isNtpBroken ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="64" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R1 (Client)
                </text>
                <text x="64" y="45" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Syncing NTP to:
                </text>
                <rect
                  x="12"
                  y="54"
                  width="104"
                  height="20"
                  rx="5"
                  fill={isNtpBroken ? '#e11d48' : '#4f46e5'}
                />
                <text x="64" y="67" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {isLoopback ? '2.2.2.2 (Lo0)' : '10.0.12.2'}
                </text>
              </g>

              {/* R3 Transit Router (Bottom Center) */}
              <g transform="translate(262, 168)">
                <rect
                  width="100"
                  height="56"
                  rx="10"
                  fill={isRerouted ? '#ecfdf5' : '#f8fafc'}
                  stroke={isRerouted ? '#10b981' : '#94a3b8'}
                  strokeWidth={isRerouted ? '2.2' : '1.6'}
                />
                <text x="50" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R3
                </text>
                <text
                  x="50"
                  y="41"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    isRerouted ? 'fill-emerald-700' : 'fill-slate-400'
                  }`}
                >
                  {isRerouted ? 'REROUTING ✓' : 'Backup Path'}
                </text>
              </g>

              {/* R2 NTP Server Router (Right) */}
              <g transform="translate(442, 34)">
                <rect
                  width="194"
                  height="126"
                  rx="12"
                  fill={isNtpBroken ? '#fff1f2' : '#ecfdf5'}
                  stroke={isNtpBroken ? '#e11d48' : '#10b981'}
                  strokeWidth="2.4"
                />
                <text x="97" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R2 · NTP Server
                </text>

                {/* Physical Interface Row */}
                <rect
                  x="14"
                  y="34"
                  width="166"
                  height="32"
                  rx="6"
                  fill={linkFailed ? '#ffe4e6' : '#ffffff'}
                  stroke={linkFailed ? '#e11d48' : '#cbd5e1'}
                />
                <text x="24" y="48" className="fill-slate-800 font-mono text-[9px] font-bold">
                  Fa0/0: 10.0.12.2/24
                </text>
                <text
                  x="24"
                  y="60"
                  className={`font-mono text-[8.5px] font-bold ${
                    linkFailed ? 'fill-rose-700' : 'fill-emerald-700'
                  }`}
                >
                  Physical · {linkFailed ? 'DOWN / DOWN ✕' : 'UP / UP ✓'}
                </text>

                {/* Loopback 0 Row */}
                <rect
                  x="14"
                  y="74"
                  width="166"
                  height="38"
                  rx="6"
                  fill={isLoopback ? '#d1fae5' : '#f8fafc'}
                  stroke={isLoopback ? '#10b981' : '#cbd5e1'}
                  strokeWidth={isLoopback ? '1.8' : '1.2'}
                />
                <text x="24" y="89" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  Lo0: 2.2.2.2/32
                </text>
                <text x="24" y="103" className="fill-emerald-800 font-mono text-[8.5px] font-bold">
                  Virtual · ALWAYS UP / UP ✓
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* CLI Configuration & Verification Preview */}
      <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
            <span>Loopback Configuration</span>
            <span>/32 = 255.255.255.255</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div>(conf)# <span className="font-bold text-indigo-300">interface loopback 0</span></div>
            <div>(conf-if)# <span className="font-bold text-emerald-400">ip address 2.2.2.2 255.255.255.255</span></div>
            <div>(conf-if)# no shutdown</div>
            <div>(conf-if)# exit</div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
            <span>R2# show ip int brief</span>
            <span>Also: show int loopback 0</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-slate-400">Interface       IP-Address   Status  Protocol</div>
            <div className={linkFailed ? 'text-rose-400' : 'text-slate-200'}>
              FastEthernet0/0 10.0.12.2    {linkFailed ? 'down    down' : 'up      up'}
            </div>
            <div className="font-bold text-emerald-400">
              Loopback0       2.2.2.2      up      up
            </div>
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            Interface Type
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Virtual / Logical (No Cable)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Typical Mask
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            /32 (255.255.255.255)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Common Uses
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Router-ID, NTP, iBGP Redundancy
          </div>
        </div>
      </div>
    </div>
  );
}
