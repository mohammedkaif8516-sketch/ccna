'use client';

import React, { useState } from 'react';

type TabMode = 'summarization' | 'default';
type SumPoint = 'abr' | 'asbr';

const SUBNETS_ABR = ['10.1.0.0/24', '10.1.1.0/24', '10.1.2.0/24', '10.1.3.0/24'];
const SUBNETS_ASBR = ['172.16.0.0/24', '172.16.1.0/24', '172.16.2.0/24', '172.16.3.0/24'];

export default function OspfSummarizationAndDefaultVisual() {
  const [tab, setTab] = useState<TabMode>('summarization');
  const [sumPoint, setSumPoint] = useState<SumPoint>('abr');
  const [summaryOn, setSummaryOn] = useState<boolean>(true);

  const [ispDefaultUp, setIspDefaultUp] = useState<boolean>(false);
  const [alwaysKeyword, setAlwaysKeyword] = useState<boolean>(true);

  const isAbr = sumPoint === 'abr';
  const activeSubnets = isAbr ? SUBNETS_ABR : SUBNETS_ASBR;
  const summaryPrefix = isAbr ? '10.1.0.0/22' : '172.16.0.0/22';
  const summaryMask = '255.255.252.0';
  const routeCode = isAbr ? 'O IA' : 'O E2';

  const defaultInjected = ispDefaultUp || alwaysKeyword;

  const getCaption = (): string => {
    if (tab === 'summarization') {
      if (isAbr) {
        return summaryOn
          ? 'ABR Summarization (area 1 range): collapses four /24 Type 3 LSAs into one 10.1.0.0/22 route and installs a local Null0 discard route.'
          : 'No ABR Summarization: the ABR floods all four individual /24 Type 3 LSAs into Area 0, growing every router’s LSDB.';
      }
      return summaryOn
        ? 'ASBR Summarization (summary-address): collapses four redistributed /24 Type 5 LSAs into one 172.16.0.0/22 external route + Null0.'
        : 'No ASBR Summarization: the ASBR floods all four individual /24 Type 5 external LSAs across the entire OSPF AS.';
    }

    if (ispDefaultUp) {
      return alwaysKeyword
        ? 'Local 0.0.0.0/0 UP + always: ASBR injects O*E2 0.0.0.0/0 into Area 0 (and will keep advertising it even if the ISP link drops).'
        : 'Local 0.0.0.0/0 UP: ASBR sees a valid default route in its RIB and injects O*E2 0.0.0.0/0 into OSPF.';
    }
    return alwaysKeyword
      ? 'Local 0.0.0.0/0 DOWN + always: because the "always" keyword is set, the ASBR still injects O*E2 0.0.0.0/0 unconditionally!'
      : 'Local 0.0.0.0/0 DOWN (no always): without an existing default route in the RIB, OSPF withdraws/blocks 0.0.0.0/0 injection.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSPF · Summary &amp; Default
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Route Summarization (ABR / ASBR) &amp; Default Route Injection
            </h3>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('summarization')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'summarization'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Route Summarization
            </button>
            <button
              type="button"
              onClick={() => setTab('default')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'default'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Default Route (0.0.0.0/0)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {tab === 'summarization' ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Summarize At:</span>
                <button
                  type="button"
                  onClick={() => setSumPoint('abr')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    isAbr
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  ABR (Inter-Area · Type 3)
                </button>
                <button
                  type="button"
                  onClick={() => setSumPoint('asbr')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    !isAbr
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  ASBR (External · Type 5)
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSummaryOn((s) => !s)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  summaryOn
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-amber-300 bg-amber-50 text-amber-900'
                }`}
              >
                Summarization: {summaryOn ? 'ON (/22 + Null0) ✓' : 'OFF (4 × /24)'}
              </button>
            </>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIspDefaultUp((u) => !u)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    ispDefaultUp
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-rose-300 bg-rose-50 text-rose-800'
                  }`}
                >
                  Local 0.0.0.0/0 in RIB: {ispDefaultUp ? 'PRESENT ✓' : 'MISSING ✕'}
                </button>

                <button
                  type="button"
                  onClick={() => setAlwaysKeyword((a) => !a)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    alwaysKeyword
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  always keyword: {alwaysKeyword ? 'ON ✓' : 'OFF'}
                </button>
              </div>

              <span
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
                  defaultInjected
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                O*E2 0.0.0.0/0: {defaultInjected ? 'ADVERTISED ✓' : 'NOT SENT ✕'}
              </span>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            tab === 'default' && !defaultInjected
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : tab === 'summarization' && !summaryOn
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              tab === 'default' && !defaultInjected
                ? 'animate-pulse bg-rose-500'
                : tab === 'summarization' && !summaryOn
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {tab === 'summarization' ? (
              /* TAB 1: ABR / ASBR SUMMARIZATION DIAGRAM */
              <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
                {/* Source Subnets Box (Left) */}
                <g transform="translate(18, 22)">
                  <rect width="166" height="190" rx="12" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.8" />
                  <text x="83" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    {isAbr ? 'Area 1 Subnets' : 'External Subnets'}
                  </text>
                  {activeSubnets.map((net, i) => (
                    <g key={net} transform={`translate(14, ${38 + i * 35})`}>
                      <rect width="138" height="27" rx="6" fill="#ffffff" stroke="#cbd5e1" />
                      <text x="69" y="17" textAnchor="middle" className="fill-slate-800 font-mono text-[10px] font-bold">
                        {net}
                      </text>
                    </g>
                  ))}
                </g>

                {/* Link: Source -> Border Router */}
                <line x1="184" y1="117" x2="246" y2="117" stroke="#64748b" strokeWidth="3" />

                {/* ABR or ASBR Box (Center) */}
                <g transform="translate(246, 44)">
                  <rect
                    width="156"
                    height="146"
                    rx="12"
                    fill={summaryOn ? '#ecfdf5' : '#fffbeb'}
                    stroke={summaryOn ? '#10b981' : '#d97706'}
                    strokeWidth="2.4"
                  />
                  <text x="78" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    {isAbr ? 'ABR (Area 1 ↔ 0)' : 'ASBR (Ext ↔ OSPF)'}
                  </text>
                  <text x="78" y="45" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                    {isAbr ? 'area 1 range' : 'summary-address'}
                  </text>
                  <rect
                    x="14"
                    y="60"
                    width="128"
                    height="26"
                    rx="6"
                    fill={summaryOn ? '#10b981' : '#d97706'}
                  />
                  <text x="78" y="76.5" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {summaryOn ? '1 SUMMARY LSA ✓' : '4 SPECIFIC LSAs'}
                  </text>
                  <rect
                    x="14"
                    y="98"
                    width="128"
                    height="34"
                    rx="6"
                    fill={summaryOn ? '#eef2ff' : '#f1f5f9'}
                    stroke={summaryOn ? '#4f46e5' : '#cbd5e1'}
                  />
                  <text
                    x="78"
                    y="112"
                    textAnchor="middle"
                    className={`font-mono text-[8.5px] font-bold ${
                      summaryOn ? 'fill-indigo-800' : 'fill-slate-400'
                    }`}
                  >
                    {summaryOn ? `${summaryPrefix} → Null0` : 'No Null0 Route'}
                  </text>
                  <text x="78" y="125" textAnchor="middle" className="fill-slate-500 text-[8px]">
                    Loop Prevention
                  </text>
                </g>

                {/* Link: Border Router -> Area 0 Core */}
                <line
                  x1="402"
                  y1="117"
                  x2="464"
                  y2="117"
                  stroke={summaryOn ? '#10b981' : '#d97706'}
                  strokeWidth="3.5"
                />

                {/* Area 0 Core Routing Table (Right) */}
                <g transform="translate(464, 22)">
                  <rect width="178" height="190" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="89" y="24" textAnchor="middle" className="fill-indigo-900 text-xs font-bold">
                    Area 0 Core Table
                  </text>
                  {summaryOn ? (
                    <g transform="translate(14, 66)">
                      <rect width="150" height="58" rx="8" fill="#10b981" />
                      <text x="75" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                        {routeCode} {summaryPrefix}
                      </text>
                      <text x="75" y="42" textAnchor="middle" className="fill-white/90 font-mono text-[8.5px]">
                        75% Fewer Entries ✓
                      </text>
                    </g>
                  ) : (
                    activeSubnets.map((net, i) => (
                      <g key={`core-${net}`} transform={`translate(14, ${38 + i * 35})`}>
                        <rect width="150" height="27" rx="6" fill="#ffffff" stroke="#d97706" />
                        <text x="75" y="17" textAnchor="middle" className="fill-amber-900 font-mono text-[9.5px] font-bold">
                          {routeCode} {net}
                        </text>
                      </g>
                    ))
                  )}
                </g>
              </svg>
            ) : (
              /* TAB 2: DEFAULT ROUTE INJECTION (DEFAULT-INFORMATION ORIGINATE) */
              <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
                {/* Link: Internal R1 <-> ASBR */}
                <line
                  x1="176"
                  y1="108"
                  x2="268"
                  y2="108"
                  stroke={defaultInjected ? '#10b981' : '#e11d48'}
                  strokeWidth="3.5"
                  strokeDasharray={defaultInjected ? undefined : '6 4'}
                />

                {/* Link: ASBR <-> ISP */}
                <line
                  x1="418"
                  y1="108"
                  x2="504"
                  y2="108"
                  stroke={ispDefaultUp ? '#10b981' : '#e11d48'}
                  strokeWidth="3.5"
                  strokeDasharray={ispDefaultUp ? undefined : '6 4'}
                />

                {/* R1 (Internal Area 0 Router) */}
                <g transform="translate(22, 54)">
                  <rect
                    width="154"
                    height="108"
                    rx="12"
                    fill={defaultInjected ? '#ecfdf5' : '#fff1f2'}
                    stroke={defaultInjected ? '#10b981' : '#e11d48'}
                    strokeWidth="2.4"
                  />
                  <text x="77" y="25" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    R1 (Area 0)
                  </text>
                  <text x="77" y="44" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    Gateway of Last Resort:
                  </text>
                  <rect
                    x="12"
                    y="56"
                    width="130"
                    height="26"
                    rx="6"
                    fill={defaultInjected ? '#10b981' : '#e11d48'}
                  />
                  <text x="77" y="72.5" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {defaultInjected ? 'O*E2 0.0.0.0/0 ✓' : 'NOT SET ✕'}
                  </text>
                  <text x="77" y="98" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                    Type 5 External LSA
                  </text>
                </g>

                {/* ASBR (Edge Router) */}
                <g transform="translate(268, 46)">
                  <rect width="150" height="124" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
                  <text x="75" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    ASBR (Edge)
                  </text>
                  <text x="75" y="42" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px] font-bold">
                    default-info originate
                  </text>
                  <rect
                    x="14"
                    y="54"
                    width="122"
                    height="22"
                    rx="5"
                    fill={alwaysKeyword ? '#4f46e5' : '#64748b'}
                  />
                  <text x="75" y="68" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    always: {alwaysKeyword ? 'ENABLED ✓' : 'OFF'}
                  </text>
                  <text
                    x="75"
                    y="98"
                    textAnchor="middle"
                    className={`font-mono text-[8.5px] font-bold ${
                      ispDefaultUp ? 'fill-emerald-700' : 'fill-rose-700'
                    }`}
                  >
                    RIB 0/0: {ispDefaultUp ? 'Static UP' : 'Absent'}
                  </text>
                </g>

                {/* ISP Cloud */}
                <g transform="translate(504, 54)">
                  <rect
                    width="134"
                    height="108"
                    rx="12"
                    fill={ispDefaultUp ? '#ecfdf5' : '#fff1f2'}
                    stroke={ispDefaultUp ? '#10b981' : '#e11d48'}
                    strokeWidth="2.2"
                  />
                  <text x="67" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    ISP / Internet
                  </text>
                  <text x="67" y="48" textAnchor="middle" className="fill-slate-500 font-mono text-[9.5px]">
                    ip route 0.0.0.0
                  </text>
                  <rect
                    x="18"
                    y="62"
                    width="98"
                    height="24"
                    rx="6"
                    fill={ispDefaultUp ? '#10b981' : '#e11d48'}
                  />
                  <text x="67" y="77.5" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {ispDefaultUp ? 'UPLINK UP ✓' : 'UPLINK DOWN ✕'}
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI Block */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
          <span>Cisco IOS Configuration</span>
          <span>Verify: show ip route ospf · show ip ospf database</span>
        </div>
        {tab === 'summarization' ? (
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300">(conf)# router ospf 1</div>
            {summaryOn ? (
              <div className="font-bold text-emerald-400">
                (conf-router)#{' '}
                {isAbr
                  ? `area 1 range 10.1.0.0 ${summaryMask}`
                  : `summary-address 172.16.0.0 ${summaryMask}`}
              </div>
            ) : (
              <div className="text-amber-300">
                ! No summarization configured — all four /24 prefixes advertised individually
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-1 text-[11px]">
            {ispDefaultUp && (
              <div className="text-slate-300">(conf)# ip route 0.0.0.0 0.0.0.0 203.0.113.1</div>
            )}
            <div className="text-indigo-300">(conf)# router ospf 1</div>
            <div className="font-bold text-emerald-400">
              (conf-router)# default-information originate{alwaysKeyword ? ' always' : ''}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
