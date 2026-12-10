'use client';

import React, { useState, useEffect } from 'react';

type AreaTypeKey = 'backbone' | 'standard' | 'stub';

interface AreaSpec {
  key: AreaTypeKey;
  title: string;
  idLabel: string;
  badge: string;
  rule: string;
  externalRoutes: string;
  interAreaRoutes: string;
  routerLimit: string;
}

const AREA_SPECS: Record<AreaTypeKey, AreaSpec> = {
  backbone: {
    key: 'backbone',
    title: 'Backbone Area',
    idLabel: 'Area 0',
    badge: 'Mandatory Hub',
    rule: 'Connects all standard areas for inter-area communication',
    externalRoutes: 'Allowed',
    interAreaRoutes: 'Transits All',
    routerLimit: 'Core Transit',
  },
  standard: {
    key: 'standard',
    title: 'Standard Area',
    idLabel: 'Area 10',
    badge: 'Normal Area',
    rule: 'Must connect to Area 0; Cisco recommends max 50 routers',
    externalRoutes: 'Allowed',
    interAreaRoutes: 'Allowed (via Area 0)',
    routerLimit: 'Max 50 (Cisco)',
  },
  stub: {
    key: 'stub',
    title: 'Stub Area',
    idLabel: 'Area 20',
    badge: 'Route Filter',
    rule: 'Filters routes from other areas and external autonomous systems',
    externalRoutes: 'Filtered (Blocked)',
    interAreaRoutes: 'Filtered',
    routerLimit: 'Lean Table',
  },
};

export default function OspfAreaTypesVisual() {
  const [selected, setSelected] = useState<AreaTypeKey>('stub');
  const [stubFilterOn, setStubFilterOn] = useState<boolean>(false);
  const [packetStep, setPacketStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPacketStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const spec = AREA_SPECS[selected];

  const caption = !stubFilterOn
    ? 'Without Stub filtering: external AS routes flood into every edge area, bloating small routers.'
    : 'With Stub filtering enabled on Area 20: external & inter-area routes are blocked at the border.';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            OSPF Area Types
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
            {spec.idLabel} • {spec.badge}
          </span>
        </div>

        {/* Why Stub Exists Toggle */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setStubFilterOn(false)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              !stubFilterOn
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Unfiltered (Flooded)
          </button>
          <button
            type="button"
            onClick={() => setStubFilterOn(true)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              stubFilterOn
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            Stub Filter Active
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            stubFilterOn
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
              : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
          }`}
        >
          <span>{caption}</span>
          <span className="font-mono text-[11px] font-bold">
            {stubFilterOn ? 'Area 20: Filtered' : 'Area 20: Full Routes'}
          </span>
        </div>

        {/* SVG Route Flow Across All 3 Area Types */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px]">
            <svg viewBox="0 0 640 215" className="w-full h-auto select-none">
              {/* External AS -> Area 0 */}
              <line x1="95" y1="108" x2="210" y2="108" stroke="#6366f1" strokeWidth="3" />
              {/* Area 0 -> Standard Area 10 */}
              <line x1="340" y1="86" x2="465" y2="54" stroke="#10b981" strokeWidth="3" />
              {/* Area 0 -> Stub Area 20 */}
              <line
                x1="340"
                y1="130"
                x2="465"
                y2="162"
                stroke={stubFilterOn ? '#f59e0b' : '#e11d48'}
                strokeWidth="3"
                strokeDasharray={stubFilterOn ? '6 5' : '0'}
                className="transition-all duration-700"
              />

              {/* Animated External Route Packet (Top to Standard Area 10) */}
              <circle
                r="6"
                fill="#4f46e5"
                cx={packetStep === 0 ? 110 : packetStep === 1 ? 275 : 475}
                cy={packetStep === 2 ? 54 : 108}
                style={{ transition: 'all 1400ms ease-in-out' }}
              />

              {/* Animated External Route Packet (Bottom to Stub Area 20) */}
              <circle
                r="6"
                fill={stubFilterOn ? '#f59e0b' : '#e11d48'}
                cx={
                  packetStep === 0
                    ? 110
                    : packetStep === 1
                    ? 275
                    : stubFilterOn
                    ? 395
                    : 475
                }
                cy={
                  packetStep === 0
                    ? 108
                    : packetStep === 1
                    ? 108
                    : stubFilterOn
                    ? 145
                    : 162
                }
                style={{ transition: 'all 1400ms ease-in-out' }}
              />

              {/* External AS Node */}
              <g transform="translate(55, 108)">
                <rect x="-42" y="-32" width="84" height="64" rx="10" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
                <text x="0" y="-4" textAnchor="middle" className="fill-slate-700 text-xs font-bold">
                  Other AS
                </text>
                <text x="0" y="13" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                  Ext Routes
                </text>
              </g>

              {/* Backbone Area 0 */}
              <g
                onClick={() => setSelected('backbone')}
                className="cursor-pointer"
                transform="translate(275, 108)"
              >
                <rect
                  x="-68"
                  y="-48"
                  width="136"
                  height="96"
                  rx="14"
                  fill={selected === 'backbone' ? '#eef2ff' : '#f8fafc'}
                  stroke={selected === 'backbone' ? '#4f46e5' : '#64748b'}
                  strokeWidth={selected === 'backbone' ? '3' : '2'}
                />
                <text x="0" y="-14" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">
                  Area 0
                </text>
                <text x="0" y="4" textAnchor="middle" className="fill-slate-700 text-[11px] font-semibold">
                  Backbone
                </text>
                <text x="0" y="22" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                  Required Hub
                </text>
              </g>

              {/* Standard Area 10 */}
              <g
                onClick={() => setSelected('standard')}
                className="cursor-pointer"
                transform="translate(540, 54)"
              >
                <rect
                  x="-76"
                  y="-34"
                  width="152"
                  height="68"
                  rx="12"
                  fill={selected === 'standard' ? '#ecfdf5' : '#f8fafc'}
                  stroke={selected === 'standard' ? '#10b981' : '#94a3b8'}
                  strokeWidth={selected === 'standard' ? '2.5' : '1.5'}
                />
                <text x="0" y="-10" textAnchor="middle" className="fill-emerald-700 text-xs font-bold">
                  Area 10 (Standard)
                </text>
                <text x="0" y="7" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                  Receives All Routes
                </text>
                <text x="0" y="22" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
                  Max 50 Routers
                </text>
              </g>

              {/* Filter Shield when Stub Filter is ON */}
              {stubFilterOn && (
                <g transform="translate(402, 146)">
                  <rect x="-26" y="-14" width="52" height="28" rx="6" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
                  <text x="0" y="4" textAnchor="middle" className="fill-amber-800 text-[9px] font-mono font-bold">
                    BLOCKED
                  </text>
                </g>
              )}

              {/* Stub Area 20 */}
              <g
                onClick={() => setSelected('stub')}
                className="cursor-pointer"
                transform="translate(540, 162)"
              >
                <rect
                  x="-76"
                  y="-34"
                  width="152"
                  height="68"
                  rx="12"
                  fill={
                    selected === 'stub'
                      ? stubFilterOn
                        ? '#fffbeb'
                        : '#fff1f2'
                      : '#f8fafc'
                  }
                  stroke={
                    selected === 'stub'
                      ? stubFilterOn
                        ? '#f59e0b'
                        : '#e11d48'
                      : '#94a3b8'
                  }
                  strokeWidth={selected === 'stub' ? '2.5' : '1.5'}
                />
                <text
                  x="0"
                  y="-10"
                  textAnchor="middle"
                  className={`text-xs font-bold ${
                    stubFilterOn ? 'fill-amber-700' : 'fill-rose-700'
                  }`}
                >
                  Area 20 (Stub)
                </text>
                <text x="0" y="7" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                  {stubFilterOn ? 'External Filtered' : 'Unfiltered (Heavy)'}
                </text>
                <text x="0" y="22" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
                  {stubFilterOn ? 'Small Routing Table' : 'Bloated Table'}
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="w-full overflow-x-auto">
          <table className="min-w-[540px] w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3 font-semibold">Area Type</th>
                <th className="py-2 px-3 font-semibold">Inter-Area Routes</th>
                <th className="py-2 px-3 font-semibold">External AS Routes</th>
                <th className="py-2 pl-3 font-semibold">Key Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(['backbone', 'standard', 'stub'] as AreaTypeKey[]).map((key) => {
                const item = AREA_SPECS[key];
                const isActive = selected === key;
                return (
                  <tr
                    key={key}
                    onClick={() => setSelected(key)}
                    className={`cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-indigo-50/60 dark:bg-indigo-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-2 pr-3 font-semibold text-slate-800 dark:text-slate-200">
                      {item.title} ({item.idLabel})
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-400">
                      {item.interAreaRoutes}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-400">
                      {item.externalRoutes}
                    </td>
                    <td className="py-2 pl-3 text-slate-600 dark:text-slate-400">
                      {item.routerLimit}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
