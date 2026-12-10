'use client';

import React, { useState, useEffect } from 'react';

type ConditionKey = 'l1' | 'subnet' | 'as' | 'password' | 'kval';

interface ConditionConfig {
  key: ConditionKey;
  label: string;
  r1Val: string;
  r2Match: string;
  r2Mismatch: string;
  verifyCmd: string;
  reason: string;
}

const CONDITIONS: ConditionConfig[] = [
  {
    key: 'l1',
    label: 'Layer 1',
    r1Val: 'Up / Up',
    r2Match: 'Up / Up',
    r2Mismatch: 'Admin Down',
    verifyCmd: 'show ip int brief',
    reason: 'Interface down — no Hellos sent',
  },
  {
    key: 'subnet',
    label: 'Subnet',
    r1Val: '150.10.12.1/24',
    r2Match: '150.10.12.2/24',
    r2Mismatch: '150.10.99.2/24',
    verifyCmd: 'show run interface f0/0',
    reason: 'Different subnet — Hello dropped',
  },
  {
    key: 'as',
    label: 'AS Number',
    r1Val: 'AS 100',
    r2Match: 'AS 100',
    r2Mismatch: 'AS 200',
    verifyCmd: 'show ip protocols',
    reason: 'AS mismatch — Hello ignored',
  },
  {
    key: 'password',
    label: 'Password',
    r1Val: 'CCNA123',
    r2Match: 'CCNA123',
    r2Mismatch: 'WRONG99',
    verifyCmd: 'show run | section key chain',
    reason: 'Auth failure — Hello rejected',
  },
  {
    key: 'kval',
    label: 'K-Values',
    r1Val: 'K1=1, K3=1',
    r2Match: 'K1=1, K3=1',
    r2Mismatch: 'K1=1, K3=1, K5=1',
    verifyCmd: 'show ip protocols',
    reason: 'K-value mismatch — adjacency reset',
  },
];

export default function EigrpNeighbourshipVisual() {
  const [matched, setMatched] = useState<Record<ConditionKey, boolean>>({
    l1: true,
    subnet: true,
    as: false,
    password: true,
    kval: true,
  });
  const [netMode, setNetMode] = useState<'explicit' | 'wildcard'>('explicit');
  const [pulsePhase, setPulsePhase] = useState<0 | 1 | 2>(0);

  const failedCondition = CONDITIONS.find((c) => !matched[c.key]) ?? null;
  const isNeighborUp = failedCondition === null;

  useEffect(() => {
    const timer = setInterval(() => {
      setPulsePhase((p) => ((p + 1) % 3) as 0 | 1 | 2);
    }, 1600);
    return () => clearInterval(timer);
  }, []);

  const toggleCondition = (key: ConditionKey) => {
    setMatched((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const applyPreset = (mode: 'problem' | 'solution') => {
    if (mode === 'problem') {
      setMatched({ l1: true, subnet: true, as: false, password: true, kval: true });
    } else {
      setMatched({ l1: true, subnet: true, as: true, password: true, kval: true });
    }
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            EIGRP Adjacency Gate
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isNeighborUp
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isNeighborUp ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            {isNeighborUp ? 'NEIGHBOR UP' : 'NEIGHBOR DOWN'}
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => applyPreset('problem')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              !isNeighborUp
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Mismatch (Blocked)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('solution')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              isNeighborUp
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            All Match (Formed)
          </button>
        </div>
      </div>

      {/* Interactive Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            isNeighborUp
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
          }`}
        >
          <span>
            {isNeighborUp
              ? 'All 5 conditions match — R1 and R2 exchange Hellos and form adjacency.'
              : `${failedCondition.label}: ${failedCondition.reason}.`}
          </span>
          <code className="rounded bg-slate-900/90 px-2 py-0.5 font-mono text-[11px] text-sky-300">
            {isNeighborUp ? 'show ip eigrp neighbors' : failedCondition.verifyCmd}
          </code>
        </div>

        {/* SVG Topology */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px]">
            <svg viewBox="0 0 640 210" className="w-full h-auto select-none">
              <defs>
                <marker
                  id="arrow-ok"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
                </marker>
              </defs>

              {/* Link Line */}
              <line
                x1="145"
                y1="95"
                x2="495"
                y2="95"
                stroke={isNeighborUp ? '#10b981' : '#e11d48'}
                strokeWidth="3"
                strokeDasharray={isNeighborUp ? '0' : '8 6'}
                className="transition-colors duration-700"
              />

              {/* Interface Labels */}
              <text x="155" y="83" className="fill-slate-500 text-[11px] font-mono">
                f0/0
              </text>
              <text x="458" y="83" className="fill-slate-500 text-[11px] font-mono">
                f0/0
              </text>

              {/* Center Check Gate */}
              <g transform="translate(320, 95)">
                <rect
                  x="-54"
                  y="-24"
                  width="108"
                  height="48"
                  rx="10"
                  fill={isNeighborUp ? '#ecfdf5' : '#fff1f2'}
                  stroke={isNeighborUp ? '#10b981' : '#e11d48'}
                  strokeWidth="2"
                  className="transition-all duration-700"
                />
                <text
                  x="0"
                  y="-4"
                  textAnchor="middle"
                  className={`text-[11px] font-bold ${
                    isNeighborUp ? 'fill-emerald-700' : 'fill-rose-700'
                  }`}
                >
                  {isNeighborUp ? '5 / 5 MATCH' : 'GATE BLOCKED'}
                </text>
                <text
                  x="0"
                  y="13"
                  textAnchor="middle"
                  className="fill-slate-600 text-[10px] font-mono"
                >
                  {isNeighborUp ? 'Hello Accepted' : failedCondition.label}
                </text>
              </g>

              {/* Animated Hello Packet */}
              <g
                style={{
                  transform: `translateX(${
                    isNeighborUp
                      ? pulsePhase === 0
                        ? 175
                        : pulsePhase === 1
                        ? 320
                        : 445
                      : pulsePhase === 0
                      ? 175
                      : 245
                  }px)`,
                  transition: 'transform 1300ms ease-in-out',
                }}
              >
                <rect
                  x="-26"
                  y="44"
                  width="52"
                  height="22"
                  rx="6"
                  fill={isNeighborUp ? '#4f46e5' : '#e11d48'}
                />
                <text
                  x="0"
                  y="59"
                  textAnchor="middle"
                  className="fill-white text-[10px] font-semibold"
                >
                  HELLO
                </text>
              </g>

              {/* R1 Node */}
              <g transform="translate(90, 95)">
                <rect
                  x="-55"
                  y="-42"
                  width="110"
                  height="84"
                  rx="12"
                  fill="#f8fafc"
                  stroke="#4f46e5"
                  strokeWidth="2.5"
                />
                <text x="0" y="-12" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">
                  R1
                </text>
                <text x="0" y="6" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                  RID 1.1.1.1
                </text>
                <text x="0" y="24" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                  AS 100
                </text>
              </g>

              {/* R2 Node */}
              <g transform="translate(550, 95)">
                <rect
                  x="-55"
                  y="-42"
                  width="110"
                  height="84"
                  rx="12"
                  fill="#f8fafc"
                  stroke={isNeighborUp ? '#10b981' : '#e11d48'}
                  strokeWidth="2.5"
                  className="transition-colors duration-700"
                />
                <text
                  x="0"
                  y="-12"
                  textAnchor="middle"
                  className={`text-sm font-bold ${
                    isNeighborUp ? 'fill-emerald-700' : 'fill-rose-700'
                  }`}
                >
                  R2
                </text>
                <text x="0" y="6" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                  RID 2.2.2.2
                </text>
                <text x="0" y="24" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                  {matched.as ? 'AS 100' : 'AS 200'}
                </text>
              </g>

              {/* Neighbor Table Preview */}
              <g transform="translate(135, 160)">
                <rect
                  x="0"
                  y="0"
                  width="370"
                  height="38"
                  rx="8"
                  fill={isNeighborUp ? '#f0fdf4' : '#f8fafc'}
                  stroke={isNeighborUp ? '#86efac' : '#cbd5e1'}
                  strokeWidth="1.5"
                />
                <text x="14" y="23" className="fill-slate-500 text-[10px] font-mono font-semibold">
                  R1 Neighbor Table:
                </text>
                <text
                  x="145"
                  y="23"
                  className={`text-[11px] font-mono font-semibold ${
                    isNeighborUp ? 'fill-emerald-700' : 'fill-slate-400'
                  }`}
                >
                  {isNeighborUp ? '150.10.12.2  f0/0  Hold: 15s' : '(empty — no neighbors)'}
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* 5 Condition Switches */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {CONDITIONS.map((cond) => {
            const ok = matched[cond.key];
            return (
              <button
                key={cond.key}
                type="button"
                onClick={() => toggleCondition(cond.key)}
                className={`text-left rounded-lg border p-3 transition-all ${
                  ok
                    ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 hover:border-emerald-400'
                    : 'border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30 hover:border-rose-500'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="text-xs font-semibold">{cond.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      ok
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300'
                    }`}
                  >
                    {ok ? 'MATCH' : 'MISMATCH'}
                  </span>
                </div>
                <div className="space-y-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                  <div>R1: {cond.r1Val}</div>
                  <div className={ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400 font-semibold'}>
                    R2: {ok ? cond.r2Match : cond.r2Mismatch}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Network Statement Comparison Strip */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            EIGRP Network Advertisement
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setNetMode('explicit')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium border transition-colors ${
                netMode === 'explicit'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              Explicit Mask
            </button>
            <button
              type="button"
              onClick={() => setNetMode('wildcard')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium border transition-colors ${
                netMode === 'wildcard'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              Wildcard 0.0.0.0
            </button>
          </div>
        </div>
        <div className="w-full overflow-x-auto">
          <pre className="min-w-[460px] rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100 leading-relaxed">
{`router eigrp 100
  eigrp router-id 1.1.1.1
  ${
    netMode === 'explicit'
      ? 'network 192.168.1.0 255.255.255.0   ! matches 192.168.1.x subnet'
      : 'network 0.0.0.0                     ! auto-matches all interface IPs'
  }`}
          </pre>
        </div>
      </div>
    </div>
  );
}
