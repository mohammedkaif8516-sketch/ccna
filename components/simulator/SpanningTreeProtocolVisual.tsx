'use client';

import React, { useState, useEffect } from 'react';

export default function SpanningTreeProtocolVisual() {
  const [stpEnabled, setStpEnabled] = useState<boolean>(true);
  const [primaryFailed, setPrimaryFailed] = useState<boolean>(false);
  const [packetTick, setPacketTick] = useState<number>(0);

  // Calm packet animation: loops infinitely when STP is OFF, flows cleanly when STP is ON
  useEffect(() => {
    const intervalMs = stpEnabled ? 1400 : 650;
    const timer = setInterval(() => {
      setPacketTick((t) => (t + 1) % 3);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [stpEnabled]);

  const handleToggleStp = (enabled: boolean) => {
    setStpEnabled(enabled);
    setPrimaryFailed(false);
    setPacketTick(0);
  };

  const getCaption = (): string => {
    if (!stpEnabled) {
      return 'STP Disabled: redundant links form a Layer 2 loop—frames spin endlessly and flood the network!';
    }
    if (primaryFailed) {
      return 'Primary link failed: STP recalculates and unblocks the backup port (SW2 ↔ SW3) to restore connectivity.';
    }
    return 'STP Enabled (Default): calculates the topology and blocks one redundant port to prevent loops.';
  };

  // Packet coordinates
  // Triangle nodes: SW1 (330, 56), SW2 (165, 184), SW3 (495, 184)
  const getPacketCoords = (): { x: number; y: number } => {
    if (!stpEnabled) {
      // Infinite loop: SW1 -> SW3 -> SW2 -> SW1
      if (packetTick === 0) return { x: 330, y: 56 };
      if (packetTick === 1) return { x: 495, y: 184 };
      return { x: 165, y: 184 };
    }
    if (primaryFailed) {
      // Rerouted path: SW1 -> SW2 -> SW3
      if (packetTick === 0) return { x: 330, y: 56 };
      if (packetTick === 1) return { x: 165, y: 184 };
      return { x: 495, y: 184 };
    }
    // Normal loop-free path: SW2 -> SW1 -> SW3
    if (packetTick === 0) return { x: 165, y: 184 };
    if (packetTick === 1) return { x: 330, y: 56 };
    return { x: 495, y: 184 };
  };

  const pkt = getPacketCoords();

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Layer 2 · STP
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Spanning Tree Protocol (STP)
            </h3>
          </div>

          {/* Why STP Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleToggleStp(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !stpEnabled
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              STP Disabled (Loop)
            </button>
            <button
              type="button"
              onClick={() => handleToggleStp(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                stpEnabled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              STP Enabled (Default)
            </button>
          </div>
        </div>

        {/* Failover Test Control */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="text-xs font-medium text-slate-500">
            {stpEnabled
              ? 'Test redundancy: fail the SW1–SW3 link to watch STP unblock the backup port.'
              : 'Without STP, redundant switch links create a broadcast storm.'}
          </span>

          <button
            type="button"
            disabled={!stpEnabled}
            onClick={() => setPrimaryFailed((f) => !f)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-colors disabled:opacity-40 ${
              primaryFailed
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            {primaryFailed ? 'Restore SW1–SW3 Link' : 'Fail SW1–SW3 Link'}
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !stpEnabled
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : primaryFailed
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !stpEnabled
                ? 'animate-pulse bg-rose-500'
                : primaryFailed
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Topology Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* Link 1: SW1 (Top) <-> SW2 (Bottom Left) */}
              <line
                x1="285"
                y1="74"
                x2="195"
                y2="160"
                stroke={!stpEnabled ? '#e11d48' : '#10b981'}
                strokeWidth="3.5"
                className="transition-all duration-500"
              />

              {/* Link 2: SW1 (Top) <-> SW3 (Bottom Right) */}
              <line
                x1="375"
                y1="74"
                x2="465"
                y2="160"
                stroke={
                  !stpEnabled
                    ? '#e11d48'
                    : primaryFailed
                    ? '#cbd5e1'
                    : '#10b981'
                }
                strokeWidth={primaryFailed ? '2.5' : '3.5'}
                strokeDasharray={primaryFailed ? '6 5' : undefined}
                className="transition-all duration-500"
              />

              {/* Link 3: SW2 (Bottom Left) <-> SW3 (Bottom Right) — Redundant Link */}
              <line
                x1="225"
                y1="184"
                x2="435"
                y2="184"
                stroke={
                  !stpEnabled
                    ? '#e11d48'
                    : primaryFailed
                    ? '#10b981'
                    : '#94a3b8'
                }
                strokeWidth={stpEnabled && !primaryFailed ? '2.5' : '3.5'}
                strokeDasharray={stpEnabled && !primaryFailed ? '6 5' : undefined}
                className="transition-all duration-500"
              />

              {/* Failed Link X Badge on SW1-SW3 */}
              {stpEnabled && primaryFailed && (
                <g transform="translate(405, 104)">
                  <rect width="64" height="22" rx="5" fill="#e11d48" />
                  <text x="32" y="14" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    LINK DOWN ✕
                  </text>
                </g>
              )}

              {/* STP Blocked / Unblocked Port Marker on SW2-SW3 */}
              {stpEnabled && (
                <g transform="translate(274, 171)">
                  <rect
                    width="112"
                    height="26"
                    rx="6"
                    fill={primaryFailed ? '#10b981' : '#f59e0b'}
                    className="transition-colors duration-500"
                  />
                  <text x="56" y="16" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {primaryFailed ? 'PORT FWD ✓' : 'STP BLOCKED ✕'}
                  </text>
                </g>
              )}

              {/* Center Status Badge */}
              <g transform="translate(242, 114)">
                <rect
                  width="176"
                  height="28"
                  rx="6"
                  fill={
                    !stpEnabled
                      ? '#e11d48'
                      : primaryFailed
                      ? '#4f46e5'
                      : '#10b981'
                  }
                />
                <text x="88" y="17" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                  {!stpEnabled
                    ? 'LAYER 2 LOOP STORM ✕'
                    : primaryFailed
                    ? 'BACKUP PATH ACTIVE ✓'
                    : 'LOOP-FREE TOPOLOGY ✓'}
                </text>
              </g>

              {/* SW1 (Top Center) */}
              <g transform="translate(270, 26)">
                <rect
                  width="120"
                  height="56"
                  rx="10"
                  fill={!stpEnabled ? '#fff1f2' : '#eef2ff'}
                  stroke={!stpEnabled ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.2"
                />
                <text x="60" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Switch 1
                </text>
                <text x="60" y="42" textAnchor="middle" className="fill-indigo-700 text-[9px] font-semibold">
                  {stpEnabled ? 'STP Root Bridge' : 'No STP'}
                </text>
              </g>

              {/* SW2 (Bottom Left) */}
              <g transform="translate(105, 156)">
                <rect
                  width="120"
                  height="56"
                  rx="10"
                  fill={!stpEnabled ? '#fff1f2' : '#ffffff'}
                  stroke={!stpEnabled ? '#e11d48' : '#10b981'}
                  strokeWidth="2.2"
                />
                <text x="60" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Switch 2
                </text>
                <text x="60" y="42" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {stpEnabled ? 'Forwarding' : 'Looping Frames'}
                </text>
              </g>

              {/* SW3 (Bottom Right) */}
              <g transform="translate(435, 156)">
                <rect
                  width="120"
                  height="56"
                  rx="10"
                  fill={!stpEnabled ? '#fff1f2' : '#ffffff'}
                  stroke={!stpEnabled ? '#e11d48' : '#10b981'}
                  strokeWidth="2.2"
                />
                <text x="60" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Switch 3
                </text>
                <text x="60" y="42" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {!stpEnabled
                    ? 'Looping Frames'
                    : primaryFailed
                    ? 'Unblocked Port'
                    : 'Blocks Redundant'}
                </text>
              </g>

              {/* Animated Traffic Frame */}
              <circle
                cx={pkt.x}
                cy={pkt.y}
                r="8"
                fill={!stpEnabled ? '#e11d48' : '#4f46e5'}
                className="transition-all duration-700"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Compact Quick-Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Default State
          </div>
          <div className="mt-0.5 text-xs font-bold text-emerald-700">
            Enabled by default on switches
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Purpose
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Prevent Layer 2 traffic loops
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Mechanism
          </div>
          <div className="mt-0.5 text-xs font-bold text-indigo-700">
            Calculates &amp; disables redundant port
          </div>
        </div>
      </div>
    </div>
  );
}
