'use client';

import React, { useState, useEffect } from 'react';

type TabKey = 'timers' | 'traffic' | 'kvalues' | 'delay';

export default function EigrpAdvancedSettingsVisual() {
  const [activeTab, setActiveTab] = useState<TabKey>('timers');

  // 1. Timers state
  const [timerMode, setTimerMode] = useState<'default' | 'tuned'>('default');
  const [timerTick, setTimerTick] = useState(0);

  // 2. Traffic % state
  const [bwPercent, setBwPercent] = useState(40);

  // 3. K-Values state
  const [kMode, setKMode] = useState<'default' | 'custom'>('default');
  const [r2Synced, setR2Synced] = useState(false);

  // 4. Delay Path Manipulation state
  const [pathADelay, setPathADelay] = useState<10 | 200>(10);
  const [packetStep, setPacketStep] = useState<0 | 1 | 2>(0);

  const helloSec = timerMode === 'default' ? 5 : 2;
  const holdSec = timerMode === 'default' ? 15 : 6;

  useEffect(() => {
    const interval = setInterval(() => {
      setTimerTick((t) => (t + 1) % 100);
      setPacketStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  const pathAMetric = pathADelay === 10 ? 156160 : 281600;
  const pathBMetric = 204800;
  const bestPath: 'A' | 'B' = pathAMetric < pathBMetric ? 'A' : 'B';

  const kValuesMatched = kMode === 'default' || r2Synced;

  const captionByTab: Record<TabKey, string> = {
    timers:
      timerMode === 'default'
        ? 'Default 5s Hello / 15s Hold — slower failure detection (1:3 ratio).'
        : 'Tuned 2s Hello / 6s Hold — faster convergence per interface (1:3 ratio).',
    traffic: `EIGRP capped at ${bwPercent}% of interface bandwidth; ${100 - bwPercent}% reserved for user data.`,
    kvalues: kValuesMatched
      ? kMode === 'default'
        ? 'Default K1 (Bandwidth) & K3 (Delay) match on both routers.'
        : 'Custom K1, K3, K5 (MTU) synced on all routers — adjacency stays UP.'
      : 'R1 changed K-values without updating R2 — neighborship drops immediately.',
    delay:
      bestPath === 'A'
        ? 'Path A has lower delay (10) → lower metric → selected as best path.'
        : 'Path A delay raised to 200 → higher metric → traffic shifts to Path B.',
  };

  const cliByTab: Record<TabKey, string> = {
    timers: `interface f0/0\n  ip eigrp hello-interval ${helloSec}\n  ip eigrp hold-time ${holdSec}\n  no shutdown`,
    traffic: `interface f0/0\n  ip bandwidth-percent eigrp 100 ${bwPercent}\n  no shutdown`,
    kvalues:
      kMode === 'default'
        ? `router eigrp 100\n  metric weights 0 1 0 1 0 0   ! default K1 & K3`
        : `router eigrp 100\n  metric weights 0 1 0 1 0 1   ! adds K5 (MTU)`,
    delay: `interface f0/0\n  delay ${pathADelay}\n  no shutdown`,
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Strip & Tabs */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
          EIGRP Tuning Lab
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'timers', label: '1. Timers' },
              { id: 'traffic', label: '2. Traffic %' },
              { id: 'kvalues', label: '3. K-Values' },
              { id: 'delay', label: '4. Delay Path' },
            ] as { id: TabKey; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Stage Card */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* 1-Line Dynamic Caption */}
        <div
          className={`w-full rounded-lg px-3.5 py-2 text-xs font-medium border ${
            activeTab === 'kvalues' && !kValuesMatched
              ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
              : 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900 text-sky-900 dark:text-sky-200'
          }`}
        >
          {captionByTab[activeTab]}
        </div>

        {/* TAB 1: TIMERS */}
        {activeTab === 'timers' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTimerMode('default')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  timerMode === 'default'
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Default (5s / 15s)
              </button>
              <button
                type="button"
                onClick={() => setTimerMode('tuned')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  timerMode === 'tuned'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Tuned Fast (2s / 6s)
              </button>
            </div>

            <div className="w-full overflow-x-auto">
              <div className="min-w-[560px]">
                <svg viewBox="0 0 600 170" className="w-full h-auto select-none">
                  {/* Link */}
                  <line x1="120" y1="65" x2="480" y2="65" stroke="#6366f1" strokeWidth="3" />

                  {/* Animated Hello Pulse */}
                  <g
                    style={{
                      transform: `translateX(${
                        packetStep === 0 ? 150 : packetStep === 1 ? 300 : 440
                      }px)`,
                      transition: 'transform 1300ms ease-in-out',
                    }}
                  >
                    <rect x="-28" y="34" width="56" height="20" rx="6" fill="#4f46e5" />
                    <text x="0" y="48" textAnchor="middle" className="fill-white text-[10px] font-semibold">
                      HELLO {helloSec}s
                    </text>
                  </g>

                  {/* R1 */}
                  <g transform="translate(75, 65)">
                    <rect x="-45" y="-28" width="90" height="56" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2" />
                    <text x="0" y="-2" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R1</text>
                    <text x="0" y="15" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">f0/0</text>
                  </g>

                  {/* R2 */}
                  <g transform="translate(525, 65)">
                    <rect x="-45" y="-28" width="90" height="56" rx="10" fill="#f8fafc" stroke="#10b981" strokeWidth="2" />
                    <text x="0" y="-2" textAnchor="middle" className="fill-emerald-700 text-sm font-bold">R2</text>
                    <text x="0" y="15" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">f0/0</text>
                  </g>

                  {/* Hold-down bar */}
                  <g transform="translate(110, 115)">
                    <text x="0" y="0" className="fill-slate-600 text-[11px] font-semibold">
                      Hold-down Window: {holdSec}s (3 × Hello)
                    </text>
                    <rect x="0" y="10" width="380" height="18" rx="6" fill="#e2e8f0" />
                    <rect
                      x="0"
                      y="10"
                      width={timerMode === 'default' ? 380 : 152}
                      height="18"
                      rx="6"
                      fill={timerMode === 'default' ? '#f59e0b' : '#10b981'}
                      className="transition-all duration-1000"
                    />
                    <text x="10" y="23" className="fill-white text-[10px] font-mono font-bold">
                      {timerMode === 'default' ? '15s to detect dead peer' : '6s failover'}
                    </text>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TRAFFIC PERCENTAGE */}
        {activeTab === 'traffic' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                EIGRP Bandwidth Cap: <span className="font-mono text-indigo-600 dark:text-indigo-400">{bwPercent}%</span>
              </label>
              <input
                type="range"
                min={10}
                max={80}
                step={5}
                value={bwPercent}
                onChange={(e) => setBwPercent(Number(e.target.value))}
                className="w-48 accent-indigo-600"
              />
              <button
                type="button"
                onClick={() => setBwPercent(40)}
                className="rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Preset 40%
              </button>
            </div>

            <div className="w-full overflow-x-auto">
              <div className="min-w-[540px] space-y-2">
                <div className="flex h-12 w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                  <div
                    style={{ width: `${bwPercent}%` }}
                    className="flex items-center justify-center bg-indigo-600 text-xs font-bold text-white transition-all duration-700"
                  >
                    EIGRP ({bwPercent}%)
                  </div>
                  <div
                    style={{ width: `${100 - bwPercent}%` }}
                    className="flex items-center justify-center bg-emerald-500/90 text-xs font-bold text-white transition-all duration-700"
                  >
                    User Data ({100 - bwPercent}%)
                  </div>
                </div>
                <div className="flex justify-between font-mono text-[11px] text-slate-500">
                  <span>0%</span>
                  <span>FastEthernet0/0 (100 Mbps)</span>
                  <span>100%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: K-VALUES */}
        {activeTab === 'kvalues' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setKMode('default');
                  setR2Synced(true);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  kMode === 'default'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Default (K1, K3)
              </button>
              <button
                type="button"
                onClick={() => {
                  setKMode('custom');
                  setR2Synced(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  kMode === 'custom' && !r2Synced
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Add MTU on R1 Only (Breaks)
              </button>
              <button
                type="button"
                onClick={() => {
                  setKMode('custom');
                  setR2Synced(true);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  kMode === 'custom' && r2Synced
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Sync K-Values on Both (Fixed)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20 p-3">
                <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-2">R1 Metric Weights</div>
                <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                  <span className="rounded bg-indigo-600 text-white px-2 py-0.5">K1=1 (BW)</span>
                  <span className="rounded bg-slate-200 dark:bg-slate-800 px-2 py-0.5 text-slate-500">K2=0</span>
                  <span className="rounded bg-indigo-600 text-white px-2 py-0.5">K3=1 (Delay)</span>
                  <span className="rounded bg-slate-200 dark:bg-slate-800 px-2 py-0.5 text-slate-500">K4=0</span>
                  <span
                    className={`rounded px-2 py-0.5 ${
                      kMode === 'custom'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    K5={kMode === 'custom' ? '1 (MTU)' : '0'}
                  </span>
                </div>
              </div>

              <div
                className={`rounded-lg border p-3 transition-colors ${
                  kValuesMatched
                    ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold">R2 Metric Weights</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      kValuesMatched
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300'
                    }`}
                  >
                    {kValuesMatched ? 'ADJACENCY UP' : 'K-MISMATCH'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                  <span className="rounded bg-emerald-600 text-white px-2 py-0.5">K1=1 (BW)</span>
                  <span className="rounded bg-slate-200 dark:bg-slate-800 px-2 py-0.5 text-slate-500">K2=0</span>
                  <span className="rounded bg-emerald-600 text-white px-2 py-0.5">K3=1 (Delay)</span>
                  <span className="rounded bg-slate-200 dark:bg-slate-800 px-2 py-0.5 text-slate-500">K4=0</span>
                  <span
                    className={`rounded px-2 py-0.5 ${
                      kMode === 'custom' && r2Synced
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    K5={kMode === 'custom' && r2Synced ? '1 (MTU)' : '0'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PATH MANIPULATION VIA DELAY */}
        {activeTab === 'delay' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPathADelay(10)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  pathADelay === 10
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Default Delay (10) → Path A Best
              </button>
              <button
                type="button"
                onClick={() => setPathADelay(200)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  pathADelay === 200
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Raise Delay (200) → Path B Best
              </button>
            </div>

            <div className="w-full overflow-x-auto">
              <div className="min-w-[580px]">
                <svg viewBox="0 0 620 210" className="w-full h-auto select-none">
                  {/* Top Path (A) */}
                  <polyline
                    points="110,105 310,45 510,105"
                    fill="none"
                    stroke={bestPath === 'A' ? '#10b981' : '#cbd5e1'}
                    strokeWidth={bestPath === 'A' ? '4' : '2.5'}
                    strokeDasharray={bestPath === 'A' ? '0' : '6 5'}
                    className="transition-all duration-700"
                  />
                  {/* Bottom Path (B) */}
                  <polyline
                    points="110,105 310,165 510,105"
                    fill="none"
                    stroke={bestPath === 'B' ? '#10b981' : '#cbd5e1'}
                    strokeWidth={bestPath === 'B' ? '4' : '2.5'}
                    strokeDasharray={bestPath === 'B' ? '0' : '6 5'}
                    className="transition-all duration-700"
                  />

                  {/* Moving Traffic Dot */}
                  <circle
                    r="7"
                    fill="#4f46e5"
                    cx={packetStep === 0 ? 110 : packetStep === 1 ? 310 : 510}
                    cy={
                      packetStep === 1
                        ? bestPath === 'A'
                          ? 45
                          : 165
                        : 105
                    }
                    style={{ transition: 'all 1300ms ease-in-out' }}
                  />

                  {/* R1 */}
                  <g transform="translate(80, 105)">
                    <rect x="-38" y="-24" width="76" height="48" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2" />
                    <text x="0" y="5" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R1</text>
                  </g>

                  {/* R2 (Path A) */}
                  <g transform="translate(310, 45)">
                    <rect
                      x="-74"
                      y="-24"
                      width="148"
                      height="48"
                      rx="10"
                      fill={bestPath === 'A' ? '#ecfdf5' : '#fffbeb'}
                      stroke={bestPath === 'A' ? '#10b981' : '#f59e0b'}
                      strokeWidth="2"
                    />
                    <text x="0" y="-3" textAnchor="middle" className="fill-slate-800 text-xs font-bold">
                      Path A (R2) • Delay {pathADelay}
                    </text>
                    <text x="0" y="13" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                      Metric: {pathAMetric} {bestPath === 'A' ? '★ BEST' : '(Backup)'}
                    </text>
                  </g>

                  {/* R3 (Path B) */}
                  <g transform="translate(310, 165)">
                    <rect
                      x="-74"
                      y="-24"
                      width="148"
                      height="48"
                      rx="10"
                      fill={bestPath === 'B' ? '#ecfdf5' : '#f8fafc'}
                      stroke={bestPath === 'B' ? '#10b981' : '#94a3b8'}
                      strokeWidth="2"
                    />
                    <text x="0" y="-3" textAnchor="middle" className="fill-slate-800 text-xs font-bold">
                      Path B (R3) • Delay 100
                    </text>
                    <text x="0" y="13" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                      Metric: {pathBMetric} {bestPath === 'B' ? '★ BEST' : '(Backup)'}
                    </text>
                  </g>

                  {/* R4 (Destination) */}
                  <g transform="translate(540, 105)">
                    <rect x="-42" y="-24" width="84" height="48" rx="10" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2" />
                    <text x="0" y="-2" textAnchor="middle" className="fill-indigo-700 text-xs font-bold">R4</text>
                    <text x="0" y="13" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">192.168.30.0</text>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live CLI Strip */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Active IOS Config</span>
          <code className="text-[11px] font-mono text-slate-500">show ip protocols</code>
        </div>
        <div className="w-full overflow-x-auto">
          <pre className="min-w-[420px] rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100 leading-relaxed">
            {cliByTab[activeTab]}
          </pre>
        </div>
      </div>
    </div>
  );
}
