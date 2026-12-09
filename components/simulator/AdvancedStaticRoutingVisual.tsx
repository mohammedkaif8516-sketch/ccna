'use client';

import React, { useState } from 'react';

type ModeId = 'equal-ad' | 'floating' | 'null0';

export default function AdvancedStaticRoutingVisual() {
  const [mode, setMode] = useState<ModeId>('floating');
  const [primaryDown, setPrimaryDown] = useState<boolean>(false);
  const [backupAd, setBackupAd] = useState<number>(250);

  const handleModeChange = (next: ModeId) => {
    setMode(next);
    if (next !== 'floating') {
      setPrimaryDown(false);
    }
  };

  const isPrimaryActive =
    (mode === 'equal-ad' || (mode === 'floating' && !primaryDown));
  const isBackupActive =
    mode === 'equal-ad' || (mode === 'floating' && primaryDown);
  const isNullDrop = mode === 'null0';

  const getCaption = (): string => {
    if (mode === 'equal-ad') {
      return 'Same AD (1 & 1): R1 treats both R2 and R4 as primary paths and load-balances traffic across both.';
    }
    if (mode === 'null0') {
      return 'Null0 Route: matching traffic to 192.168.30.0/24 is silently discarded into the virtual Null0 black hole.';
    }
    if (!primaryDown) {
      return `Floating Static (AD 1 vs AD ${backupAd}): Primary via R2 (AD 1) carries all traffic; R4 (AD ${backupAd}) stays on standby.`;
    }
    return `Primary Failed! R1 automatically installs the Floating Static route via R4 (AD ${backupAd}) to keep 192.168.30.0/24 reachable.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Advanced Static
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Floating Static Routes (AD) &amp; Null0 Discard Routes
            </h3>
          </div>

          {/* 3-Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeChange('equal-ad')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                mode === 'equal-ad'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Equal AD (1 / 1)
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('floating')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                mode === 'floating'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Floating Static
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('null0')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                mode === 'null0'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Null0 Black Hole
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {mode === 'floating' ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-500">Backup AD:</span>
                {[10, 100, 250].map((adVal) => (
                  <button
                    key={adVal}
                    type="button"
                    onClick={() => setBackupAd(adVal)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      backupAd === adVal
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    AD {adVal}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setPrimaryDown((d) => !d)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-colors ${
                  primaryDown
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {primaryDown ? 'Restore Primary (R2)' : '⚡ Fail Primary Link (R2)'}
              </button>
            </>
          ) : (
            <span className="font-mono text-[11px] font-semibold text-slate-500">
              {mode === 'equal-ad'
                ? 'Default Static AD = 1 → Equal AD causes Equal-Cost Load Balancing'
                : 'Virtual Null0 interface silently drops matching packets (no forwarding)'}
            </span>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isNullDrop
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : mode === 'floating' && primaryDown
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isNullDrop
                ? 'animate-pulse bg-rose-500'
                : mode === 'floating' && primaryDown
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
            <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
              {/* Top Path: R1 -> R2 -> Dest */}
              <line
                x1="158"
                y1="106"
                x2="274"
                y2="54"
                stroke={
                  mode === 'floating' && primaryDown
                    ? '#e11d48'
                    : isPrimaryActive
                    ? '#10b981'
                    : '#cbd5e1'
                }
                strokeWidth={isPrimaryActive ? '4' : '2.5'}
                strokeDasharray={
                  (mode === 'floating' && primaryDown) || isNullDrop ? '6 4' : undefined
                }
                className="transition-all duration-500"
              />
              <line
                x1="386"
                y1="54"
                x2="500"
                y2="106"
                stroke={isPrimaryActive ? '#10b981' : '#cbd5e1'}
                strokeWidth={isPrimaryActive ? '4' : '2.5'}
                strokeDasharray={isPrimaryActive ? undefined : '5 4'}
                className="transition-all duration-500"
              />

              {/* Bottom Path: R1 -> R4 -> Dest */}
              <line
                x1="158"
                y1="138"
                x2="274"
                y2="190"
                stroke={isBackupActive ? '#4f46e5' : '#cbd5e1'}
                strokeWidth={isBackupActive ? '4' : '2.5'}
                strokeDasharray={isBackupActive ? undefined : '5 4'}
                className="transition-all duration-500"
              />
              <line
                x1="386"
                y1="190"
                x2="500"
                y2="138"
                stroke={isBackupActive ? '#4f46e5' : '#cbd5e1'}
                strokeWidth={isBackupActive ? '4' : '2.5'}
                strokeDasharray={isBackupActive ? undefined : '5 4'}
                className="transition-all duration-500"
              />

              {/* Null0 Drop Path (Center-Bottom from R1) */}
              {isNullDrop && (
                <>
                  <line x1="102" y1="158" x2="102" y2="190" stroke="#e11d48" strokeWidth="3.5" />
                  <g transform="translate(32, 190)">
                    <rect width="140" height="42" rx="9" fill="#fff1f2" stroke="#e11d48" strokeWidth="2.2" />
                    <text x="70" y="18" textAnchor="middle" className="fill-rose-800 font-mono text-[10px] font-bold">
                      Null0 (Bit Bucket)
                    </text>
                    <text x="70" y="33" textAnchor="middle" className="fill-rose-600 text-[9px] font-semibold">
                      Traffic Discarded ✕
                    </text>
                  </g>
                </>
              )}

              {/* Primary Link Down Badge */}
              {mode === 'floating' && primaryDown && (
                <g transform="translate(178, 64)">
                  <rect width="74" height="22" rx="5" fill="#e11d48" />
                  <text x="37" y="14" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    LINK DOWN ✕
                  </text>
                </g>
              )}

              {/* R1 (Source Router) */}
              <g transform="translate(46, 86)">
                <rect
                  width="112"
                  height="72"
                  rx="11"
                  fill={isNullDrop ? '#fff1f2' : '#eef2ff'}
                  stroke={isNullDrop ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.2"
                />
                <text x="56" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R1 (Source)
                </text>
                <text x="56" y="48" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">
                  {isNullDrop
                    ? 'Route → Null0'
                    : mode === 'equal-ad'
                    ? 'ECMP (AD 1/1)'
                    : 'Primary + Float'}
                </text>
              </g>

              {/* R2 (Primary Next-Hop) */}
              <g transform="translate(274, 22)">
                <rect
                  width="112"
                  height="60"
                  rx="10"
                  fill={isPrimaryActive ? '#ecfdf5' : '#f8fafc'}
                  stroke={isPrimaryActive ? '#10b981' : '#cbd5e1'}
                  strokeWidth={isPrimaryActive ? '2.2' : '1.5'}
                />
                <text x="56" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R2 (AD 1)
                </text>
                <text
                  x="56"
                  y="43"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${
                    isPrimaryActive ? 'fill-emerald-700' : 'fill-slate-400'
                  }`}
                >
                  {isPrimaryActive ? 'ACTIVE PATH ✓' : 'INACTIVE'}
                </text>
              </g>

              {/* R4 (Secondary / Floating Next-Hop) */}
              <g transform="translate(274, 160)">
                <rect
                  width="112"
                  height="60"
                  rx="10"
                  fill={isBackupActive ? '#eef2ff' : '#f8fafc'}
                  stroke={isBackupActive ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={isBackupActive ? '2.2' : '1.5'}
                />
                <text x="56" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R4 (AD {mode === 'equal-ad' ? 1 : backupAd})
                </text>
                <text
                  x="56"
                  y="43"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${
                    isBackupActive ? 'fill-indigo-700' : 'fill-slate-400'
                  }`}
                >
                  {mode === 'equal-ad'
                    ? 'LOAD BALANCED ✓'
                    : isBackupActive
                    ? 'FAILOVER ACTIVE ✓'
                    : 'STANDBY (FLOAT)'}
                </text>
              </g>

              {/* Destination Network */}
              <g transform="translate(500, 86)">
                <rect
                  width="136"
                  height="72"
                  rx="11"
                  fill={isNullDrop ? '#f8fafc' : '#ecfdf5'}
                  stroke={isNullDrop ? '#cbd5e1' : '#10b981'}
                  strokeWidth="2"
                />
                <text x="68" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Destination
                </text>
                <text x="68" y="44" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                  192.168.30.0/24
                </text>
                <text x="68" y="60" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  {isNullDrop ? 'Blocked by Null0' : 'Reachable ✓'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Live CLI Syntax Card */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
          <span>Cisco IOS Configuration</span>
          <span>Target: 192.168.30.0/24</span>
        </div>
        {mode === 'equal-ad' && (
          <div className="space-y-1">
            <div>(conf)# ip route 192.168.30.0 255.255.255.0 192.168.2.2   <span className="text-emerald-400">! AD 1 (default)</span></div>
            <div>(conf)# ip route 192.168.30.0 255.255.255.0 192.168.3.4   <span className="text-emerald-400">! AD 1 (load-balances)</span></div>
          </div>
        )}
        {mode === 'floating' && (
          <div className="space-y-1">
            <div>(conf)# ip route 192.168.30.0 255.255.255.0 192.168.2.2         <span className="text-emerald-400">! Primary (AD 1)</span></div>
            <div>
              (conf)# ip route 192.168.30.0 255.255.255.0 192.168.3.4{' '}
              <span className="font-bold text-amber-300">{backupAd}</span>{' '}
              <span className="text-indigo-300">! Floating Backup</span>
            </div>
          </div>
        )}
        {mode === 'null0' && (
          <div>
            (conf)# ip route 192.168.30.0 255.255.255.0{' '}
            <span className="font-bold text-rose-400">null0</span>{' '}
            <span className="text-slate-400">! Discards matching traffic</span>
          </div>
        )}
      </div>
    </div>
  );
}
