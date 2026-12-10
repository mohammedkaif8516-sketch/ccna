'use client';

import React, { useState, useEffect } from 'react';

type TabMode = 'conditions' | 'wildcard';
type CondKey = 'area' | 'network' | 'timers' | 'mtu' | 'auth' | 'stub' | 'rid';

interface CondItem {
  key: CondKey;
  label: string;
  r1: string;
  r2Ok: string;
  r2Bad: string;
  failState: string;
}

const CONDITIONS: CondItem[] = [
  { key: 'area', label: 'Same Area', r1: 'Area 1', r2Ok: 'Area 1', r2Bad: 'Area 2', failState: 'DOWN (Area Mismatch)' },
  { key: 'network', label: 'Same Network', r1: '192.168.1.1/24', r2Ok: '192.168.1.2/24', r2Bad: '192.168.9.2/24', failState: 'DOWN (Subnet Mismatch)' },
  { key: 'timers', label: 'Same Timers', r1: '10s / 40s', r2Ok: '10s / 40s', r2Bad: '5s / 20s', failState: 'DOWN (Timer Mismatch)' },
  { key: 'mtu', label: 'Same MTU', r1: '1500', r2Ok: '1500', r2Bad: '1400', failState: 'STUCK IN EXSTART' },
  { key: 'auth', label: 'Same Auth', r1: 'MD5: cisco', r2Ok: 'MD5: cisco', r2Bad: 'MD5: wrong', failState: 'DOWN (Auth Failed)' },
  { key: 'stub', label: 'Same Stub Flag', r1: 'Stub: Yes', r2Ok: 'Stub: Yes', r2Bad: 'Stub: No', failState: 'DOWN (Stub Mismatch)' },
  { key: 'rid', label: 'Unique Router-ID', r1: '1.1.1.1', r2Ok: '2.2.2.2', r2Bad: '1.1.1.1 (Dup)', failState: 'DOWN (Duplicate RID)' },
];

interface MaskPreset {
  cidr: string;
  label: string;
  subnet: [number, number, number, number];
}

const MASK_PRESETS: MaskPreset[] = [
  { cidr: '/8', label: 'Class A', subnet: [255, 0, 0, 0] },
  { cidr: '/16', label: 'Class B', subnet: [255, 255, 0, 0] },
  { cidr: '/24', label: 'Class C', subnet: [255, 255, 255, 0] },
  { cidr: '/25', label: '/25', subnet: [255, 255, 255, 128] },
  { cidr: '/30', label: '/30', subnet: [255, 255, 255, 252] },
];

export default function OspfBasicConfigWildcardVisual() {
  const [tab, setTab] = useState<TabMode>('conditions');

  // Neighborship gate state
  const [checks, setChecks] = useState<Record<CondKey, boolean>>({
    area: true,
    network: true,
    timers: true,
    mtu: false,
    auth: true,
    stub: true,
    rid: true,
  });
  const [diffPid, setDiffPid] = useState<boolean>(true);
  const [pulseStep, setPulseStep] = useState<0 | 1 | 2>(0);

  // Wildcard & Config state
  const [maskIdx, setMaskIdx] = useState<number>(3); // /25 default
  const [netForm, setNetForm] = useState<'explicit' | 'zero'>('explicit');

  useEffect(() => {
    const timer = setInterval(() => {
      setPulseStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const failed = CONDITIONS.find((c) => !checks[c.key]) ?? null;
  const isFull = failed === null;
  const isExStart = failed?.key === 'mtu';

  const activeMask = MASK_PRESETS[maskIdx];
  const wildcard = activeMask.subnet.map((oct) => 255 - oct);
  const subnetStr = activeMask.subnet.join('.');
  const wildcardStr = wildcard.join('.');

  const toggleCheck = (key: CondKey) => {
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applyPreset = (mode: 'mtu-bug' | 'all-ok') => {
    setTab('conditions');
    if (mode === 'mtu-bug') {
      setChecks({ area: true, network: true, timers: true, mtu: false, auth: true, stub: true, rid: true });
    } else {
      setChecks({ area: true, network: true, timers: true, mtu: true, auth: true, stub: true, rid: true });
    }
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            OSPF Config & Adjacency
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-mono font-semibold border ${
              isFull
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : isExStart
                ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isFull ? 'bg-emerald-500' : isExStart ? 'bg-amber-500' : 'bg-rose-500'
              }`}
            />
            {isFull ? 'FULL ADJACENCY' : failed.failState}
          </span>
        </div>

        {/* Mode Switch */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setTab('conditions')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'conditions'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            7 Adjacency Rules
          </button>
          <button
            type="button"
            onClick={() => setTab('wildcard')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'wildcard'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Wildcard & Config
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {tab === 'conditions' ? (
          <>
            {/* Dynamic 1-Line Caption */}
            <div
              className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
                isFull
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
                  : isExStart
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
                  : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
              }`}
            >
              <span>
                {isFull
                  ? `All 7 conditions pass — FULL adjacency formed${diffPid ? ' (even with different Process IDs 100 vs 200).' : '.'}`
                  : isExStart
                  ? 'MTU mismatch (1500 vs 1400) — Hellos pass, but DBD exchange stalls in ExStart.'
                  : `${failed.label} mismatch — OSPF adjacency blocked before reaching FULL.`}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyPreset('mtu-bug')}
                  className="rounded border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900 px-2 py-0.5 text-[11px] font-semibold"
                >
                  MTU Bug
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('all-ok')}
                  className="rounded border border-emerald-400 bg-emerald-600 text-white px-2 py-0.5 text-[11px] font-semibold"
                >
                  Fix All
                </button>
              </div>
            </div>

            {/* SVG Adjacency Gate */}
            <div className="w-full overflow-x-auto">
              <div className="min-w-[600px]">
                <svg viewBox="0 0 640 175" className="w-full h-auto select-none">
                  <line
                    x1="145"
                    y1="88"
                    x2="495"
                    y2="88"
                    stroke={isFull ? '#10b981' : isExStart ? '#f59e0b' : '#e11d48'}
                    strokeWidth="3.5"
                    strokeDasharray={isFull ? '0' : '8 6'}
                    className="transition-colors duration-700"
                  />

                  {/* Animated Packet */}
                  <g
                    style={{
                      transform: `translateX(${
                        isFull
                          ? pulseStep === 0
                            ? 175
                            : pulseStep === 1
                            ? 320
                            : 445
                          : pulseStep === 0
                          ? 175
                          : 265
                      }px)`,
                      transition: 'transform 1300ms ease-in-out',
                    }}
                  >
                    <rect
                      x="-36"
                      y="32"
                      width="72"
                      height="22"
                      rx="6"
                      fill={isFull ? '#10b981' : isExStart ? '#f59e0b' : '#e11d48'}
                    />
                    <text x="0" y="47" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
                      {isExStart ? 'DBD STUCK' : 'OSPF HELLO'}
                    </text>
                  </g>

                  {/* Center Status Box */}
                  <g transform="translate(320, 88)">
                    <rect
                      x="-74"
                      y="-22"
                      width="148"
                      height="44"
                      rx="10"
                      fill={isFull ? '#ecfdf5' : isExStart ? '#fffbeb' : '#fff1f2'}
                      stroke={isFull ? '#10b981' : isExStart ? '#f59e0b' : '#e11d48'}
                      strokeWidth="2"
                    />
                    <text
                      x="0"
                      y="-3"
                      textAnchor="middle"
                      className={`text-[11px] font-bold ${
                        isFull ? 'fill-emerald-700' : isExStart ? 'fill-amber-800' : 'fill-rose-700'
                      }`}
                    >
                      {isFull ? '7 / 7 MATCH' : failed.failState}
                    </text>
                    <text x="0" y="13" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                      PID {diffPid ? '100 ≠ 200 (OK!)' : '100 = 100'}
                    </text>
                  </g>

                  {/* R1 */}
                  <g transform="translate(88, 88)">
                    <rect x="-56" y="-40" width="112" height="80" rx="12" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="0" y="-12" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R1</text>
                    <text x="0" y="6" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">PID 100 • Area 1</text>
                    <text x="0" y="24" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">RID 1.1.1.1</text>
                  </g>

                  {/* R2 */}
                  <g transform="translate(552, 88)">
                    <rect
                      x="-56"
                      y="-40"
                      width="112"
                      height="80"
                      rx="12"
                      fill="#f8fafc"
                      stroke={isFull ? '#10b981' : isExStart ? '#f59e0b' : '#e11d48'}
                      strokeWidth="2.5"
                    />
                    <text x="0" y="-12" textAnchor="middle" className="fill-slate-800 text-sm font-bold">R2</text>
                    <text x="0" y="6" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                      PID {diffPid ? '200' : '100'} • {checks.area ? 'Area 1' : 'Area 2'}
                    </text>
                    <text x="0" y="24" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                      RID {checks.rid ? '2.2.2.2' : '1.1.1.1'}
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            {/* 7 Condition Toggles + Process ID Mythbuster */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {CONDITIONS.map((c) => {
                const ok = checks[c.key];
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => toggleCheck(c.key)}
                    className={`text-left rounded-lg border p-2.5 transition-all ${
                      ok
                        ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20'
                        : 'border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-xs font-semibold">{c.label}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                          ok
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300'
                        }`}
                      >
                        {ok ? 'OK' : 'FAIL'}
                      </span>
                    </div>
                    <div className="font-mono text-[10px] text-slate-600 dark:text-slate-400">
                      R1: {c.r1} | R2: {ok ? c.r2Ok : c.r2Bad}
                    </div>
                  </button>
                );
              })}

              {/* Process ID Non-Requirement Card */}
              <button
                type="button"
                onClick={() => setDiffPid((p) => !p)}
                className="text-left rounded-lg border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20 p-2.5 transition-all"
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">Process ID</span>
                  <span className="rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 px-1.5 py-0.5 text-[9px] font-bold">
                    LOCAL ONLY
                  </span>
                </div>
                <div className="font-mono text-[10px] text-slate-600 dark:text-slate-400">
                  R1: 100 | R2: {diffPid ? '200 (Still UP)' : '100'}
                </div>
              </button>
            </div>
          </>
        ) : (
          /* WILDCARD MASK & CONFIG TAB */
          <div className="space-y-4">
            <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-lg bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 px-3.5 py-2 text-xs font-medium text-sky-900 dark:text-sky-200">
              <span>Wildcard Mask = 255.255.255.255 minus Subnet Mask (0 = must match, 1 = don&apos;t care).</span>
              <span className="font-mono font-bold">{activeMask.cidr} → {wildcardStr}</span>
            </div>

            {/* Preset Mask Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {MASK_PRESETS.map((m, idx) => (
                <button
                  key={m.cidr}
                  type="button"
                  onClick={() => setMaskIdx(idx)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-mono font-semibold border transition-colors ${
                    maskIdx === idx
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {m.cidr} ({m.label})
                </button>
              ))}
            </div>

            {/* Octet Subtraction Visual */}
            <div className="w-full overflow-x-auto">
              <div className="min-w-[500px] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 font-mono text-sm space-y-2">
                <div className="grid grid-cols-5 items-center text-slate-500">
                  <span className="text-xs font-sans font-semibold">All 255s</span>
                  {[255, 255, 255, 255].map((v, i) => (
                    <span key={i} className="text-center font-bold">{v}</span>
                  ))}
                </div>
                <div className="grid grid-cols-5 items-center text-rose-600 dark:text-rose-400 border-b border-slate-300 dark:border-slate-700 pb-2">
                  <span className="text-xs font-sans font-semibold">(-) Subnet</span>
                  {activeMask.subnet.map((v, i) => (
                    <span key={i} className="text-center font-bold">{v}</span>
                  ))}
                </div>
                <div className="grid grid-cols-5 items-center text-emerald-700 dark:text-emerald-400 pt-1">
                  <span className="text-xs font-sans font-semibold">(=) Wildcard</span>
                  {wildcard.map((v, i) => (
                    <span key={i} className="text-center text-base font-extrabold">{v}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Network Statement Form Switch */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  OSPF Network Statement
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNetForm('explicit')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium border ${
                      netForm === 'explicit'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Network + Wildcard
                  </button>
                  <button
                    type="button"
                    onClick={() => setNetForm('zero')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium border ${
                      netForm === 'zero'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Exact Interface (0.0.0.0)
                  </button>
                </div>
              </div>
              <div className="w-full overflow-x-auto">
                <pre className="min-w-[460px] rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100 leading-relaxed">
{`router ospf 100
  router-id 1.1.1.1
  ${
    netForm === 'explicit'
      ? `network 192.168.1.0 ${wildcardStr} area 1   ! Subnet ${subnetStr}`
      : `network 192.168.1.1 0.0.0.0 area 1         ! Matches exact interface IP`
  }
  exit`}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
