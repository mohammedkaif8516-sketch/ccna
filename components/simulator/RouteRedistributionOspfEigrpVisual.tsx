'use client';

import React, { useState, useEffect } from 'react';

type RedistPair = 'ospf-eigrp' | 'ospf-ospf' | 'eigrp-eigrp';

const METRIC_FIELDS = [
  { key: 'bw', label: 'Bandwidth (K1)', val: '10000', unit: 'kbps', used: true },
  { key: 'delay', label: 'Delay (K3)', val: '100', unit: '×10 µs', used: true },
  { key: 'rel', label: 'Reliability (K4/5)', val: '255', unit: '255=best', used: false },
  { key: 'load', label: 'Load (K2)', val: '1', unit: '1=lowest', used: false },
  { key: 'mtu', label: 'MTU', val: '1500', unit: 'bytes', used: false },
];

export default function RouteRedistributionOspfEigrpVisual() {
  const [pair, setPair] = useState<RedistPair>('ospf-eigrp');
  const [metricSet, setMetricSet] = useState<boolean>(false);
  const [subnetsOn, setSubnetsOn] = useState<boolean>(true);
  const [step, setStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const isOspfEigrp = pair === 'ospf-eigrp';
  const isOspfOspf = pair === 'ospf-ospf';
  const isEigrpEigrp = pair === 'eigrp-eigrp';

  const leftDomain = isEigrpEigrp ? 'EIGRP 100' : 'OSPF 100';
  const rightDomain = isOspfOspf ? 'OSPF 200' : 'EIGRP 200';
  const leftMetric = isEigrpEigrp ? 'Composite' : 'Cost (BW)';
  const rightMetric = isOspfOspf ? 'Cost (BW)' : 'Composite (BW+Delay)';

  const flowSuccess =
    isEigrpEigrp || (isOspfOspf && subnetsOn) || (isOspfEigrp && metricSet);

  const caption = isOspfEigrp
    ? metricSet
      ? 'Seed metric supplied on ASBR — OSPF Cost routes translate cleanly into EIGRP 200.'
      : 'OSPF Cost cannot translate into EIGRP composite metric — routes drop without a seed metric.'
    : isOspfOspf
    ? subnetsOn
      ? 'With subnets keyword: classless subnetted routes redistribute between OSPF 100 & 200.'
      : 'Without subnets keyword: only classful networks cross — subnetted routes are dropped.'
    : 'EIGRP 100 ↔ EIGRP 200: Same metric format — routes cross automatically with no seed metric.';

  const cliSnippet = isOspfEigrp
    ? `! On ASBR (OSPF 100 ↔ EIGRP 200)
router ospf 100
  redistribute eigrp 200${subnetsOn ? ' subnets' : ''}
  exit

router eigrp 200
  ${
    metricSet
      ? 'redistribute ospf 100 metric 10000 100 255 1 1500'
      : 'redistribute ospf 100   ! MISSING METRIC -> routes dropped'
  }
  exit`
    : isOspfOspf
    ? `! On ASBR (OSPF 100 ↔ OSPF 200)
router ospf 100
  redistribute ospf 200${subnetsOn ? ' subnets' : ''}
  exit

router ospf 200
  redistribute ospf 100${subnetsOn ? ' subnets' : ''}
  exit`
    : `! On ASBR (EIGRP 100 ↔ EIGRP 200)
router eigrp 100
  redistribute eigrp 200
  exit

router eigrp 200
  redistribute eigrp 100
  exit`;

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            ASBR Route Redistribution
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-mono font-semibold border ${
              flowSuccess
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                flowSuccess ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            {flowSuccess ? 'ROUTES TRANSLATED' : 'ROUTES DROPPED'}
          </span>
        </div>

        {/* Redistribution Pair Selector */}
        <div className="flex flex-wrap items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1 gap-1">
          {(
            [
              { id: 'ospf-eigrp', label: 'OSPF ↔ EIGRP' },
              { id: 'ospf-ospf', label: 'OSPF ↔ OSPF' },
              { id: 'eigrp-eigrp', label: 'EIGRP ↔ EIGRP' },
            ] as { id: RedistPair; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPair(item.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                pair === item.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            flowSuccess
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
          }`}
        >
          <span>{caption}</span>
          <span className="font-mono text-[11px] font-bold">
            {isOspfEigrp
              ? metricSet
                ? 'Metric Translated'
                : 'Seed Metric Needed'
              : isOspfOspf
              ? subnetsOn
                ? 'Classless OK'
                : 'Classful Only'
              : 'Auto Metric'}
          </span>
        </div>

        {/* Problem vs Fix Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {isOspfEigrp && (
            <>
              <button
                type="button"
                onClick={() => setMetricSet(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  !metricSet
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                No Seed Metric (Problem)
              </button>
              <button
                type="button"
                onClick={() => setMetricSet(true)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  metricSet
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Add EIGRP Metric (Fix)
              </button>
            </>
          )}

          {isOspfOspf && (
            <>
              <button
                type="button"
                onClick={() => setSubnetsOn(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  !subnetsOn
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Omit subnets (Drops /26)
              </button>
              <button
                type="button"
                onClick={() => setSubnetsOn(true)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  subnetsOn
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Include subnets (Fix)
              </button>
            </>
          )}

          {isEigrpEigrp && (
            <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Native EIGRP metric carried across automatically
            </span>
          )}
        </div>

        {/* SVG ASBR Translation Diagram */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px]">
            <svg viewBox="0 0 640 190" className="w-full h-auto select-none">
              {/* Left Domain Cloud */}
              <rect
                x="18"
                y="26"
                width="176"
                height="136"
                rx="14"
                fill="#eef2ff"
                stroke="#818cf8"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text x="106" y="50" textAnchor="middle" className="fill-indigo-700 text-xs font-bold">
                {leftDomain}
              </text>
              <text x="106" y="68" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                Metric: {leftMetric}
              </text>

              {/* Right Domain Cloud */}
              <rect
                x="446"
                y="26"
                width="176"
                height="136"
                rx="14"
                fill={flowSuccess ? '#ecfdf5' : '#fff1f2'}
                stroke={flowSuccess ? '#10b981' : '#f43f5e'}
                strokeWidth="2"
                strokeDasharray="6 4"
                className="transition-colors duration-700"
              />
              <text
                x="534"
                y="50"
                textAnchor="middle"
                className={`text-xs font-bold ${
                  flowSuccess ? 'fill-emerald-700' : 'fill-rose-700'
                }`}
              >
                {rightDomain}
              </text>
              <text x="534" y="68" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                Metric: {rightMetric}
              </text>

              {/* Links */}
              <line x1="150" y1="112" x2="262" y2="112" stroke="#4f46e5" strokeWidth="3.5" />
              <line
                x1="378"
                y1="112"
                x2="490"
                y2="112"
                stroke={flowSuccess ? '#10b981' : '#e11d48'}
                strokeWidth="3.5"
                strokeDasharray={flowSuccess ? '0' : '8 6'}
                className="transition-colors duration-700"
              />

              {/* Animated Route Update Pill */}
              <g
                style={{
                  transform: `translateX(${
                    flowSuccess
                      ? step === 0
                        ? 170
                        : step === 1
                        ? 320
                        : 470
                      : step === 0
                      ? 170
                      : 320
                  }px)`,
                  transition: 'transform 1350ms ease-in-out',
                }}
              >
                <rect
                  x="-46"
                  y="74"
                  width="92"
                  height="22"
                  rx="6"
                  fill={flowSuccess ? '#10b981' : step === 0 ? '#4f46e5' : '#e11d48'}
                />
                <text x="0" y="89" textAnchor="middle" className="fill-white text-[9px] font-mono font-bold">
                  {flowSuccess
                    ? step === 2
                      ? 'INSTALLED'
                      : '10.1.1.0/26'
                    : step === 0
                    ? '10.1.1.0/26'
                    : 'DROPPED'}
                </text>
              </g>

              {/* Left Router */}
              <g transform="translate(106, 118)">
                <rect x="-44" y="-22" width="88" height="44" rx="10" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
                <text x="0" y="4" textAnchor="middle" className="fill-indigo-700 text-xs font-bold">R1</text>
              </g>

              {/* Center ASBR */}
              <g transform="translate(320, 112)">
                <rect
                  x="-60"
                  y="-34"
                  width="120"
                  height="68"
                  rx="12"
                  fill="#ffffff"
                  stroke={flowSuccess ? '#10b981' : '#e11d48'}
                  strokeWidth="2.5"
                />
                <text x="0" y="-8" textAnchor="middle" className="fill-slate-800 text-xs font-bold">
                  ASBR
                </text>
                <text x="0" y="9" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                  Redistribution
                </text>
                <text
                  x="0"
                  y="24"
                  textAnchor="middle"
                  className={`text-[9px] font-mono font-bold ${
                    flowSuccess ? 'fill-emerald-600' : 'fill-rose-600'
                  }`}
                >
                  {flowSuccess ? 'Translator OK' : 'Metric Mismatch'}
                </text>
              </g>

              {/* Right Router */}
              <g transform="translate(534, 118)">
                <rect
                  x="-44"
                  y="-22"
                  width="88"
                  height="44"
                  rx="10"
                  fill="#ffffff"
                  stroke={flowSuccess ? '#10b981' : '#e11d48'}
                  strokeWidth="2"
                />
                <text x="0" y="4" textAnchor="middle" className="fill-slate-800 text-xs font-bold">R2</text>
              </g>
            </svg>
          </div>
        </div>

        {/* EIGRP 5-Field Metric Strip (shown for OSPF ↔ EIGRP) */}
        {isOspfEigrp && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {METRIC_FIELDS.map((f) => (
              <div
                key={f.key}
                className={`rounded-lg border p-2.5 ${
                  f.used
                    ? 'border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold">{f.label}</span>
                  <span
                    className={`rounded px-1 py-0.5 text-[9px] font-mono font-bold ${
                      f.used
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    {f.used ? 'USED' : 'OPT'}
                  </span>
                </div>
                <div className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">
                  {f.val} <span className="text-[10px] font-normal text-slate-500">{f.unit}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live CLI Footer */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            ASBR Configuration
          </span>
          <code className="text-[11px] font-mono text-slate-500">
            show ip route | show ip protocols
          </code>
        </div>
        <div className="w-full overflow-x-auto">
          <pre className="min-w-[460px] rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100 leading-relaxed">
            {cliSnippet}
          </pre>
        </div>
      </div>
    </div>
  );
}
