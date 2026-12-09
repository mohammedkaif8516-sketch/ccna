'use client';

import React, { useState } from 'react';

type RouteTypeId = 'internal' | 'external' | 'summary';

interface RouteTypeMeta {
  id: RouteTypeId;
  label: string;
  code: string;
  ad: number;
  network: string;
  origin: string;
  color: 'emerald' | 'amber' | 'indigo';
  caption: string;
}

const ROUTE_TYPES: RouteTypeMeta[] = [
  {
    id: 'internal',
    label: 'Internal (D · AD 90)',
    code: 'D',
    ad: 90,
    network: '10.0.0.0/24',
    origin: 'Inside EIGRP AS 100',
    color: 'emerald',
    caption:
      'Internal Route (D · AD 90): learned from networks inside the same Autonomous System (AS 100).',
  },
  {
    id: 'external',
    label: 'External (EX · AD 170)',
    code: 'D EX',
    ad: 170,
    network: '20.0.0.0/24',
    origin: 'Redistributed from AS 200',
    color: 'amber',
    caption:
      'External Route (EX · AD 170): learned from another AS via redistribution—higher AD means less trusted than internal routes.',
  },
  {
    id: 'summary',
    label: 'Summarized (AD 5)',
    code: 'D (Sum)',
    ad: 5,
    network: '10.0.0.0/16',
    origin: 'Any-Point Summarization',
    color: 'indigo',
    caption:
      'Summarized Route (AD 5): EIGRP supports any-point summarization—any router in the AS can summarize routes.',
  },
];

export default function EigrpRouteTypesVisual() {
  const [activeType, setActiveType] = useState<RouteTypeId>('internal');

  const meta = ROUTE_TYPES.find((r) => r.id === activeType) ?? ROUTE_TYPES[0];

  const isInternal = activeType === 'internal';
  const isExternal = activeType === 'external';
  const isSummary = activeType === 'summary';

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              EIGRP · Route Types
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Internal (AD 90), External (AD 170) &amp; Summarized (AD 5)
            </h3>
          </div>

          {/* 3-Mode Route Type Selector */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {ROUTE_TYPES.map((rt) => {
              const isSel = activeType === rt.id;
              return (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => setActiveType(rt.id)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    isSel
                      ? rt.color === 'emerald'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : rt.color === 'amber'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {rt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isInternal
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : isExternal
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isInternal
                ? 'bg-emerald-500'
                : isExternal
                ? 'bg-amber-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{meta.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: AS 100 (Internal & Any-Point Summary) <-> ASBR <-> AS 200 (External) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
              {/* AS 100 Container (Left & Center) */}
              <rect
                x="16"
                y="16"
                width="414"
                height="212"
                rx="16"
                fill="#f8fafc"
                stroke={isExternal ? '#cbd5e1' : isSummary ? '#4f46e5' : '#10b981'}
                strokeWidth="2"
                strokeDasharray="6 4"
                className="transition-colors duration-500"
              />
              <text x="32" y="38" className="fill-slate-800 text-xs font-bold">
                EIGRP AS 100 (Local Autonomous System)
              </text>

              {/* AS 200 Container (Right — External Domain) */}
              <rect
                x="456"
                y="16"
                width="188"
                height="212"
                rx="16"
                fill={isExternal ? '#fffbeb' : '#f8fafc'}
                stroke={isExternal ? '#d97706' : '#cbd5e1'}
                strokeWidth={isExternal ? '2.2' : '1.6'}
                strokeDasharray="6 4"
                className="transition-all duration-500"
              />
              <text x="550" y="38" textAnchor="middle" className="fill-slate-800 text-xs font-bold">
                External AS 200
              </text>
              <text x="550" y="54" textAnchor="middle" className="fill-amber-700 font-mono text-[9px] font-semibold">
                Other AS / Protocol
              </text>

              {/* Link: R1 <-> R2 (Inside AS 100) */}
              <line
                x1="154"
                y1="126"
                x2="254"
                y2="126"
                stroke={
                  isInternal
                    ? '#10b981'
                    : isSummary
                    ? '#4f46e5'
                    : '#d97706'
                }
                strokeWidth="4"
                className="transition-colors duration-500"
              />

              {/* Link: R2 <-> ASBR (Redistribution Boundary) */}
              <line
                x1="364"
                y1="126"
                x2="478"
                y2="126"
                stroke={isExternal ? '#d97706' : '#cbd5e1'}
                strokeWidth={isExternal ? '4' : '2.5'}
                strokeDasharray={isExternal ? undefined : '5 4'}
                className="transition-all duration-500"
              />

              {/* R1 (Inspecting Router — Left) */}
              <g transform="translate(34, 80)">
                <rect
                  width="120"
                  height="92"
                  rx="12"
                  fill="#eef2ff"
                  stroke="#4f46e5"
                  strokeWidth="2.4"
                />
                <text x="60" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R1 (Table)
                </text>
                <text x="60" y="44" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Learns Route:
                </text>
                <rect
                  x="10"
                  y="54"
                  width="100"
                  height="26"
                  rx="6"
                  fill={
                    isInternal
                      ? '#10b981'
                      : isExternal
                      ? '#d97706'
                      : '#4f46e5'
                  }
                  className="transition-colors duration-500"
                />
                <text x="60" y="70" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  {meta.code} · AD {meta.ad}
                </text>
              </g>

              {/* R2 (Internal Router / Any-Point Summarizer — Center) */}
              <g transform="translate(254, 72)">
                <rect
                  width="110"
                  height="108"
                  rx="12"
                  fill={
                    isSummary
                      ? '#eef2ff'
                      : isInternal
                      ? '#ecfdf5'
                      : '#ffffff'
                  }
                  stroke={
                    isSummary
                      ? '#4f46e5'
                      : isInternal
                      ? '#10b981'
                      : '#94a3b8'
                  }
                  strokeWidth="2.2"
                  className="transition-all duration-500"
                />
                <text x="55" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R2
                </text>
                <text x="55" y="42" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  {isSummary ? 'Any-Point Summary' : 'AS 100 Router'}
                </text>
                <rect
                  x="8"
                  y="52"
                  width="94"
                  height="22"
                  rx="5"
                  fill={isSummary ? '#4f46e5' : '#10b981'}
                />
                <text x="55" y="66" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {isSummary ? '10.0.0.0/16' : '10.0.0.0/24'}
                </text>
                <text x="55" y="94" textAnchor="middle" className="fill-slate-500 font-mono text-[8px]">
                  {isSummary ? 'Summarizes .1/.2/.3' : 'Connected LAN'}
                </text>
              </g>

              {/* Redistribution Badge (Between AS 100 & AS 200) */}
              <g transform="translate(382, 82)">
                <rect
                  width="82"
                  height="24"
                  rx="12"
                  fill={isExternal ? '#d97706' : '#f1f5f9'}
                  stroke={isExternal ? '#d97706' : '#cbd5e1'}
                />
                <text
                  x="41"
                  y="15"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    isExternal ? 'fill-white' : 'fill-slate-400'
                  }`}
                >
                  REDISTRIBUTE
                </text>
              </g>

              {/* External Router + Network in AS 200 (Right) */}
              <g transform="translate(478, 80)">
                <rect
                  width="144"
                  height="92"
                  rx="12"
                  fill={isExternal ? '#fef3c7' : '#ffffff'}
                  stroke={isExternal ? '#d97706' : '#cbd5e1'}
                  strokeWidth="2.2"
                  className="transition-all duration-500"
                />
                <text x="72" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  External Net
                </text>
                <text x="72" y="46" textAnchor="middle" className="fill-amber-800 font-mono text-[10px] font-bold">
                  20.0.0.0/24
                </text>
                <rect
                  x="16"
                  y="58"
                  width="112"
                  height="22"
                  rx="5"
                  fill={isExternal ? '#d97706' : '#94a3b8'}
                />
                <text x="72" y="72" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  EX · AD 170
                </text>
              </g>

              {/* Route Flow Pill on R1 <-> R2 Link */}
              <g transform="translate(160, 146)">
                <rect
                  width="88"
                  height="22"
                  rx="11"
                  fill={
                    isInternal
                      ? '#10b981'
                      : isExternal
                      ? '#d97706'
                      : '#4f46e5'
                  }
                />
                <text x="44" y="14" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  ← {meta.network}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Live R1 Routing Table */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-900">
            R1 Routing Table (show ip route eigrp)
          </span>
          <span className="font-mono text-[10.5px] text-slate-500">
            Lower AD = More Trusted
          </span>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                <th className="py-1.5 pr-2 font-semibold">Code</th>
                <th className="py-1.5 px-2 font-semibold">Network</th>
                <th className="py-1.5 px-2 font-semibold">AD</th>
                <th className="py-1.5 pl-2 font-semibold">Route Type &amp; Origin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {ROUTE_TYPES.map((rt) => {
                const isSel = activeType === rt.id;
                return (
                  <tr
                    key={rt.id}
                    onClick={() => setActiveType(rt.id)}
                    className={`cursor-pointer transition-colors ${
                      isSel
                        ? rt.color === 'emerald'
                          ? 'bg-emerald-50 font-bold text-emerald-950'
                          : rt.color === 'amber'
                          ? 'bg-amber-50 font-bold text-amber-950'
                          : 'bg-indigo-50 font-bold text-indigo-950'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2 pr-2 font-bold">{rt.code}</td>
                    <td className="py-2 px-2">{rt.network}</td>
                    <td className="py-2 px-2 font-bold">AD {rt.ad}</td>
                    <td className="py-2 pl-2 font-sans">{rt.origin}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            Summarized
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">AD 5</div>
          <div className="text-[10.5px] text-slate-500">Any-point summarization</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Internal (D)
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">AD 90</div>
          <div className="text-[10.5px] text-slate-500">Inside the same AS</div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            External (EX)
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">AD 170</div>
          <div className="text-[10.5px] text-slate-500">Redistributed from another AS</div>
        </div>
      </div>
    </div>
  );
}
