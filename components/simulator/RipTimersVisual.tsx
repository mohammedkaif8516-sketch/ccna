'use client';

import React, { useState, useEffect, useCallback } from 'react';

type SimMode = 'healthy' | 'lost';

export default function RipTimersVisual() {
  const [mode, setMode] = useState<SimMode>('lost');
  const [elapsed, setElapsed] = useState<number>(0); // 0..240 seconds
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxSec = 240;

  const resetSim = useCallback(() => {
    setElapsed(0);
    setIsPlaying(false);
  }, []);

  const handleModeChange = (next: SimMode) => {
    setMode(next);
    setElapsed(0);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setElapsed((prev) => {
        if (mode === 'healthy') {
          return prev >= 30 ? 0 : prev + 5;
        }
        if (prev >= maxSec) {
          setIsPlaying(false);
          return maxSec;
        }
        return prev + 10;
      });
    }, 350);
    return () => clearInterval(timer);
  }, [isPlaying, mode]);

  const isInvalid = mode === 'lost' && elapsed >= 180 && elapsed < 240;
  const isFlushed = mode === 'lost' && elapsed >= 240;

  const getCaption = (): string => {
    if (mode === 'healthy') {
      if (elapsed === 0 || elapsed === 30) {
        return 'Update Timer (30s): fresh RIP update received—route timer resets back to 0s!';
      }
      return `Healthy Route (${elapsed}s / 30s): route stays active (metric 2) while waiting for the next 30s update.`;
    }

    if (elapsed === 0) {
      return '0s: Neighbor link fails—no new RIP updates arrive for 192.168.4.0/24.';
    }
    if (elapsed < 180) {
      return `${elapsed}s: Missing updates—route stays in the table until the 180s Invalid Timer expires.`;
    }
    if (elapsed < 240) {
      return `${elapsed}s (Invalid & Hold-down): metric becomes 16 (unreachable); route enters Hold-down (180s) and ignores new updates.`;
    }
    return '240s (Flush Timer): 60s after becoming invalid, the route is completely flushed from the routing table.';
  };

  const progressPct = Math.min(100, (elapsed / maxSec) * 100);
  const playheadX = 40 + (elapsed / maxSec) * 580;

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              RIP · Timers
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              RIP Timers: Update, Invalid, Hold-down &amp; Flush
            </h3>
          </div>

          {/* Healthy vs Route Lost Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeChange('healthy')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'healthy'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Healthy (30s Reset)
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('lost')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'lost'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Route Lost (Age Out)
            </button>
          </div>
        </div>

        {/* Milestone Jumpers & Playback */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Jump to:</span>
            {[
              { sec: 0, label: '0s Start' },
              { sec: 30, label: '30s Update' },
              { sec: 180, label: '180s Invalid' },
              { sec: 240, label: '240s Flush' },
            ].map((m) => (
              <button
                key={m.sec}
                type="button"
                onClick={() => {
                  if (m.sec > 30) setMode('lost');
                  setIsPlaying(false);
                  setElapsed(m.sec);
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  elapsed === m.sec
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (mode === 'lost' && elapsed >= maxSec) setElapsed(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : elapsed >= maxSec ? 'Replay' : 'Play'}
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
            isFlushed
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isInvalid
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isFlushed
                ? 'bg-rose-500'
                : isInvalid
                ? 'animate-pulse bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: 0s -> 240s Timeline & Live Route Entry */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
              {/* Timeline Track Background */}
              <rect x="40" y="54" width="580" height="14" rx="7" fill="#f1f5f9" />

              {/* Colored Phase Segments */}
              {/* 0..180s (Active / Waiting) */}
              <rect
                x="40"
                y="54"
                width="435"
                height="14"
                rx="7"
                fill={mode === 'healthy' ? '#10b981' : '#cbd5e1'}
                fillOpacity={mode === 'healthy' ? '0.35' : '0.45'}
              />
              {/* 180..240s (Invalid / Hold-down -> Flush) */}
              <rect
                x="475"
                y="54"
                width="145"
                height="14"
                rx="7"
                fill="#f59e0b"
                fillOpacity="0.35"
              />

              {/* Active Progress Fill */}
              <rect
                x="40"
                y="54"
                width={(progressPct / 100) * 580}
                height="14"
                rx="7"
                fill={
                  isFlushed
                    ? '#e11d48'
                    : isInvalid
                    ? '#d97706'
                    : '#10b981'
                }
                className="transition-all duration-300"
              />

              {/* Milestone Markers */}
              {[
                { sec: 0, x: 40, label: '0s', sub: 'Last Update' },
                { sec: 30, x: 112.5, label: '30s', sub: 'Update' },
                { sec: 180, x: 475, label: '180s', sub: 'Invalid + Hold' },
                { sec: 240, x: 620, label: '240s', sub: 'Flush' },
              ].map((m) => (
                <g key={m.sec}>
                  <line x1={m.x} y1="46" x2={m.x} y2="76" stroke="#475569" strokeWidth="2" />
                  <text x={m.x} y="36" textAnchor="middle" className="fill-slate-900 font-mono text-[10px] font-bold">
                    {m.label}
                  </text>
                  <text x={m.x} y="92" textAnchor="middle" className="fill-slate-500 text-[9px] font-semibold">
                    {m.sub}
                  </text>
                </g>
              ))}

              {/* Moving Playhead Pill */}
              <g
                style={{
                  transform: `translate(${playheadX}px, 61px)`,
                  transition: 'transform 250ms linear',
                }}
              >
                <circle
                  cx="0"
                  cy="0"
                  r="9"
                  fill={isFlushed ? '#e11d48' : isInvalid ? '#d97706' : '#4f46e5'}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />
              </g>

              {/* Live Routing Table Route Card (Bottom) */}
              <g transform="translate(40, 118)">
                <rect
                  width="580"
                  height="90"
                  rx="12"
                  fill={
                    isFlushed
                      ? '#fff1f2'
                      : isInvalid
                      ? '#fffbeb'
                      : '#ecfdf5'
                  }
                  stroke={
                    isFlushed
                      ? '#e11d48'
                      : isInvalid
                      ? '#d97706'
                      : '#10b981'
                  }
                  strokeWidth="2"
                  className="transition-all duration-500"
                />
                <text x="20" y="26" className="fill-slate-500 text-[10px] font-bold uppercase tracking-wide">
                  Routing Table Entry · Elapsed: {elapsed}s
                </text>

                <text x="20" y="54" className="fill-slate-900 font-mono text-sm font-bold">
                  {isFlushed ? '— (Route Removed from Table)' : 'R  192.168.4.0/24  via 192.168.2.2'}
                </text>

                <text x="20" y="75" className="fill-slate-600 font-mono text-[10.5px]">
                  {isFlushed
                    ? 'Flush timer (240s) expired — entry purged'
                    : isInvalid
                    ? 'Metric: 16 (Unreachable) · Hold-down active (suppresses updates)'
                    : 'Metric: 2 hops · AD: 120 · Forwarding traffic normally'}
                </text>

                {/* Status Badge */}
                <rect
                  x="430"
                  y="28"
                  width="132"
                  height="32"
                  rx="8"
                  fill={
                    isFlushed
                      ? '#e11d48'
                      : isInvalid
                      ? '#d97706'
                      : '#10b981'
                  }
                />
                <text x="496" y="48" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  {isFlushed ? 'FLUSHED ✕' : isInvalid ? 'HOLD-DOWN !' : 'ACTIVE ✓'}
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Manual Scrubber */}
        <div className="mt-2 flex items-center gap-3 px-2 text-xs">
          <span className="font-semibold text-slate-600">Scrub Time:</span>
          <input
            type="range"
            min={0}
            max={240}
            step={5}
            value={elapsed}
            onChange={(e) => {
              setMode('lost');
              setIsPlaying(false);
              setElapsed(Number(e.target.value));
            }}
            className="h-1.5 flex-1 cursor-pointer accent-indigo-600"
          />
          <span className="w-12 text-right font-mono font-bold text-slate-900">{elapsed}s</span>
        </div>
      </div>

      {/* 4-Timer Quick Reference Grid */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { name: 'Update', sec: '30s', desc: 'Sends periodic routing updates' },
          { name: 'Invalid', sec: '180s', desc: 'Marks route unreachable (metric 16)' },
          { name: 'Hold-down', sec: '180s', desc: 'Suppresses new updates for route' },
          { name: 'Flush', sec: '240s', desc: 'Deletes route from routing table' },
        ].map((t) => (
          <div
            key={t.name}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">{t.name}</span>
              <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-indigo-700">
                {t.sec}
              </span>
            </div>
            <div className="mt-1 text-[10.5px] text-slate-500">{t.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
