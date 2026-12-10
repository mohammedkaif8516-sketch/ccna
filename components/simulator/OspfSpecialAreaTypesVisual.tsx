'use client';

import React, { useState } from 'react';

type SpecialAreaId = 'standard' | 'stub' | 'totally-stubby' | 'nssa' | 'totally-nssa';

interface SpecialAreaMeta {
  id: SpecialAreaId;
  label: string;
  shortLabel: string;
  lsa12: boolean;
  lsa3: 'all' | 'default-only';
  lsa45: boolean;
  lsa7: boolean;
  autoDefault: boolean;
  asbrAllowed: boolean;
  abrCli: string;
  internalCli: string;
  color: 'slate' | 'emerald' | 'indigo' | 'amber' | 'rose';
  caption: string;
}

const SPECIAL_AREAS: SpecialAreaMeta[] = [
  {
    id: 'standard',
    label: 'Standard Area',
    shortLabel: 'Standard',
    lsa12: true,
    lsa3: 'all',
    lsa45: true,
    lsa7: false,
    autoDefault: false,
    asbrAllowed: true,
    abrCli: '! Default area behavior — no stub/nssa command',
    internalCli: '! Default area behavior — no stub/nssa command',
    color: 'slate',
    caption:
      'Standard Area: accepts all LSA Types (1, 2, 3, 4, 5) with no filtering and no automatic default route from the ABR.',
  },
  {
    id: 'stub',
    label: 'Stub Area',
    shortLabel: 'Stub',
    lsa12: true,
    lsa3: 'all',
    lsa45: false,
    lsa7: false,
    autoDefault: true,
    asbrAllowed: false,
    abrCli: 'area 1 stub',
    internalCli: 'area 1 stub',
    color: 'emerald',
    caption:
      'Stub Area: blocks Type 4 & Type 5 external LSAs; the ABR automatically injects a Type 3 default route (0.0.0.0/0).',
  },
  {
    id: 'totally-stubby',
    label: 'Totally Stubby',
    shortLabel: 'Totally Stubby',
    lsa12: true,
    lsa3: 'default-only',
    lsa45: false,
    lsa7: false,
    autoDefault: true,
    asbrAllowed: false,
    abrCli: 'area 1 stub no-summary',
    internalCli: 'area 1 stub',
    color: 'indigo',
    caption:
      'Totally Stubby Area (Cisco): blocks Type 3, 4 & 5 LSAs—leaving only intra-area LSAs (1 & 2) plus a single Type 3 default route (0.0.0.0/0).',
  },
  {
    id: 'nssa',
    label: 'NSSA',
    shortLabel: 'NSSA',
    lsa12: true,
    lsa3: 'all',
    lsa45: false,
    lsa7: true,
    autoDefault: false,
    asbrAllowed: true,
    abrCli: 'area 1 nssa',
    internalCli: 'area 1 nssa',
    color: 'amber',
    caption:
      'NSSA (Not-So-Stubby Area): blocks Type 4 & 5 from Area 0, but allows a local ASBR to inject Type 7 LSAs—ABR translates Type 7 → Type 5 into Area 0.',
  },
  {
    id: 'totally-nssa',
    label: 'Totally NSSA',
    shortLabel: 'Totally NSSA',
    lsa12: true,
    lsa3: 'default-only',
    lsa45: false,
    lsa7: true,
    autoDefault: true,
    asbrAllowed: true,
    abrCli: 'area 1 nssa no-summary',
    internalCli: 'area 1 nssa',
    color: 'rose',
    caption:
      'Totally NSSA (Cisco): blocks Type 3, 4 & 5 from Area 0, auto-injects 0.0.0.0/0 (Type 3), and allows local Type 7 LSAs (translated to Type 5 by ABR).',
  },
];

export default function OspfSpecialAreaTypesVisual() {
  const [areaId, setAreaId] = useState<SpecialAreaId>('stub');

  const active = SPECIAL_AREAS.find((a) => a.id === areaId) ?? SPECIAL_AREAS[1];

  const getBtnTone = (color: SpecialAreaMeta['color']) => {
    switch (color) {
      case 'slate':
        return 'bg-slate-800 text-white';
      case 'emerald':
        return 'bg-emerald-600 text-white';
      case 'indigo':
        return 'bg-indigo-600 text-white';
      case 'amber':
        return 'bg-amber-600 text-white';
      case 'rose':
        return 'bg-rose-600 text-white';
    }
  };

  const getBannerTone = (color: SpecialAreaMeta['color']) => {
    switch (color) {
      case 'slate':
        return 'bg-slate-100 text-slate-800 ring-1 ring-slate-200';
      case 'emerald':
        return 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200';
      case 'indigo':
        return 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200';
      case 'amber':
        return 'bg-amber-50 text-amber-900 ring-1 ring-amber-200';
      case 'rose':
        return 'bg-rose-50 text-rose-800 ring-1 ring-rose-200';
    }
  };

  const getHex = (color: SpecialAreaMeta['color']) => {
    switch (color) {
      case 'slate':
        return '#475569';
      case 'emerald':
        return '#10b981';
      case 'indigo':
        return '#4f46e5';
      case 'amber':
        return '#d97706';
      case 'rose':
        return '#e11d48';
    }
  };

  const activeHex = getHex(active.color);

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSPF · Special Areas
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Stub, Totally Stubby, NSSA &amp; Totally NSSA LSA Filtering
            </h3>
          </div>

          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-800">
            Default 0.0.0.0/0: {active.autoDefault ? 'Auto-Injected ✓' : 'Not Auto'}
          </span>
        </div>

        {/* 5 Area Type Selector Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
          <span className="mr-1 text-[11px] font-semibold text-slate-500">Area 1 Type:</span>
          {SPECIAL_AREAS.map((area) => {
            const isSel = areaId === area.id;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => setAreaId(area.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  isSel
                    ? `${getBtnTone(area.color)} shadow-sm`
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {area.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${getBannerTone(
            active.color
          )}`}
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: activeHex }}
          />
          <span>{active.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: Area 1 (Special Area) <-> ABR Filter <-> Area 0 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
              {/* AREA 1 CONTAINER (Left — Special Area) */}
              <rect
                x="16"
                y="18"
                width="318"
                height="168"
                rx="14"
                fill="#f8fafc"
                stroke={activeHex}
                strokeWidth="2.4"
                strokeDasharray="6 4"
                className="transition-colors duration-500"
              />
              <text x="175" y="38" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                Area 1 ({active.label})
              </text>

              {/* AREA 0 BACKBONE CONTAINER (Right) */}
              <rect
                x="398"
                y="18"
                width="246"
                height="168"
                rx="14"
                fill="#eef2ff"
                stroke="#4f46e5"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text x="521" y="38" textAnchor="middle" className="fill-indigo-900 text-xs font-bold">
                Area 0 (Backbone)
              </text>
              <text x="521" y="53" textAnchor="middle" className="fill-indigo-600 font-mono text-[8.5px]">
                Always Standard (Never Stub/NSSA)
              </text>

              {/* Link: Local ASBR (if NSSA) -> R1 */}
              {active.lsa7 && (
                <>
                  <line x1="112" y1="110" x2="150" y2="110" stroke="#d97706" strokeWidth="3.5" />
                  <g transform="translate(26, 74)">
                    <rect width="86" height="72" rx="10" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
                    <text x="43" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                      Local ASBR
                    </text>
                    <text x="43" y="40" textAnchor="middle" className="fill-amber-800 font-mono text-[8.5px] font-bold">
                      Type 7 LSA
                    </text>
                    <rect x="10" y="48" width="66" height="16" rx="4" fill="#d97706" />
                    <text x="43" y="59" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                      O N2 / N1
                    </text>
                  </g>
                </>
              )}

              {/* Internal Router R1 */}
              <g transform={`translate(${active.lsa7 ? 150 : 66}, 70)`}>
                <rect width="128" height="80" rx="11" fill="#ffffff" stroke={activeHex} strokeWidth="2.2" />
                <text x="64" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  R1 (Internal)
                </text>
                <text x="64" y="41" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                  LSAs: 1, 2{active.lsa3 === 'all' ? ', 3' : ', 3(0/0)'}
                  {active.lsa45 ? ', 4, 5' : ''}
                  {active.lsa7 ? ', 7' : ''}
                </text>
                <rect
                  x="12"
                  y="51"
                  width="104"
                  height="20"
                  rx="5"
                  fill={active.autoDefault ? '#10b981' : '#64748b'}
                />
                <text x="64" y="64" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  {active.autoDefault ? 'O*IA 0.0.0.0/0 ✓' : 'NO AUTO 0.0.0.0/0'}
                </text>
              </g>

              {/* Link: R1 <-> ABR */}
              <line
                x1={active.lsa7 ? 278 : 194}
                y1="110"
                x2="314"
                y2="110"
                stroke={activeHex}
                strokeWidth="3.5"
              />

              {/* ABR (Filter & Translator Gatekeeper) */}
              <g transform="translate(314, 62)">
                <rect width="104" height="96" rx="11" fill="#ffffff" stroke={activeHex} strokeWidth="2.6" />
                <text x="52" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  ABR
                </text>
                <text x="52" y="38" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  LSA Gatekeeper
                </text>
                <rect
                  x="8"
                  y="46"
                  width="88"
                  height="18"
                  rx="4"
                  fill={active.lsa45 ? '#10b981' : '#e11d48'}
                />
                <text x="52" y="58" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                  {active.lsa45 ? 'T4/T5 ALLOWED' : 'BLOCKS T4 & T5'}
                </text>
                <rect
                  x="8"
                  y="70"
                  width="88"
                  height="18"
                  rx="4"
                  fill={active.lsa7 ? '#d97706' : active.lsa3 === 'default-only' ? '#4f46e5' : '#64748b'}
                />
                <text x="52" y="82" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                  {active.lsa7
                    ? 'T7 → T5 TRANS'
                    : active.lsa3 === 'default-only'
                    ? 'BLOCKS T3 (0/0)'
                    : 'PASSES T3'}
                </text>
              </g>

              {/* Link: ABR <-> Area 0 Core */}
              <line x1="418" y1="110" x2="466" y2="110" stroke="#4f46e5" strokeWidth="3.5" />

              {/* Area 0 Core & External ASBR */}
              <g transform="translate(466, 70)">
                <rect width="160" height="80" rx="11" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
                <text x="80" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  Core &amp; ASBR
                </text>
                <text x="80" y="42" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px] font-bold">
                  Sends Type 3, 4, 5
                </text>
                <text x="80" y="62" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                  {active.lsa7 ? 'Receives T5 from ABR' : 'External: 198.51.100.0/24'}
                </text>
              </g>

              {/* Bottom Summary Bar */}
              <g transform="translate(16, 200)">
                <rect width="628" height="32" rx="8" fill="#0f172a" />
                <text x="16" y="20" className="fill-slate-400 font-mono text-[10px]">
                  All routers in Area 1 must agree on the Stub/NSSA flag in Hello packets to form adjacencies.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* LSA Comparison Matrix Table */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-900">
            OSPF Special Area LSA Matrix (Click Any Row to Inspect)
          </span>
          <span className="font-mono text-[10.5px] text-slate-500">
            no-summary = Configured on ABR Only
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                <th className="py-1.5 pr-2 font-semibold">Area Type</th>
                <th className="py-1.5 px-2 font-semibold">Type 1 &amp; 2</th>
                <th className="py-1.5 px-2 font-semibold">Type 3</th>
                <th className="py-1.5 px-2 font-semibold">Type 4 &amp; 5</th>
                <th className="py-1.5 px-2 font-semibold">Type 7</th>
                <th className="py-1.5 pl-2 font-semibold">Auto 0.0.0.0/0</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {SPECIAL_AREAS.map((area) => {
                const isSel = areaId === area.id;
                return (
                  <tr
                    key={area.id}
                    onClick={() => setAreaId(area.id)}
                    className={`cursor-pointer transition-colors ${
                      isSel
                        ? 'bg-indigo-50/80 font-bold text-indigo-950'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2 pr-2 font-sans font-semibold">{area.label}</td>
                    <td className="py-2 px-2 text-emerald-700">Yes</td>
                    <td className="py-2 px-2">
                      {area.lsa3 === 'all' ? (
                        <span className="text-emerald-700">Yes</span>
                      ) : (
                        <span className="text-indigo-700">0.0.0.0/0 Only</span>
                      )}
                    </td>
                    <td className="py-2 px-2">
                      {area.lsa45 ? (
                        <span className="text-emerald-700">Yes</span>
                      ) : (
                        <span className="text-rose-600">Blocked</span>
                      )}
                    </td>
                    <td className="py-2 px-2">
                      {area.lsa7 ? (
                        <span className="text-amber-700">Yes (Local)</span>
                      ) : (
                        <span className="text-slate-400">No</span>
                      )}
                    </td>
                    <td className="py-2 pl-2">
                      {area.autoDefault ? (
                        <span className="text-emerald-700">Yes (Type 3)</span>
                      ) : (
                        <span className="text-slate-400">No</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Synced Cisco IOS CLI Block */}
      <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
            <span>ABR Configuration (Area 1 Border)</span>
            <span>router ospf 1</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300">(conf)# router ospf 1</div>
            <div className="font-bold text-emerald-400">(conf-router)# {active.abrCli}</div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
            <span>Internal Router R1 (Inside Area 1)</span>
            <span>router ospf 1</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300">(conf)# router ospf 1</div>
            <div className="font-bold text-amber-300">(conf-router)# {active.internalCli}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
