'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ScenarioId = 's1-prefix' | 's2-boundary' | 's3-metric' | 's4a-ad' | 's4b-ecmp';

interface CandidateRoute {
  id: string;
  source: string;
  prefix: string;
  prefixLen: number;
  nextHop: string;
  ad: number;
  metric: string;
  matchesDst: boolean;
  winner: boolean;
}

interface ScenarioDef {
  id: ScenarioId;
  chip: string;
  dstIp: string;
  decidingRule: 1 | 2 | 3 | 4; // 1=Longest Prefix, 2=Lowest Metric, 3=Lowest AD, 4=Tie -> Load Balance
  ruleLabel: string;
  caption: string;
  routes: CandidateRoute[];
}

const SCENARIOS: ScenarioDef[] = [
  {
    id: 's1-prefix',
    chip: '1. Longest Prefix',
    dstIp: '192.168.30.1',
    decidingRule: 1,
    ruleLabel: 'Rule 1: Longest Prefix Match (/25 > /24)',
    caption:
      'Ping 192.168.30.1: both match, so /25 via R4 wins immediately—longest prefix always beats metric & AD.',
    routes: [
      {
        id: 'r2',
        source: 'Static',
        prefix: '192.168.30.0/24',
        prefixLen: 24,
        nextHop: 'R2',
        ad: 1,
        metric: '0',
        matchesDst: true,
        winner: false,
      },
      {
        id: 'r4',
        source: 'Static',
        prefix: '192.168.30.0/25',
        prefixLen: 25,
        nextHop: 'R4',
        ad: 1,
        metric: '0',
        matchesDst: true,
        winner: true,
      },
    ],
  },
  {
    id: 's2-boundary',
    chip: '2. Prefix Range',
    dstIp: '192.168.30.254',
    decidingRule: 1,
    ruleLabel: 'Rule 1: Prefix Must Contain Destination',
    caption:
      'Ping 192.168.30.254: falls outside /25 (0–127), so only /24 via R2 contains it and wins.',
    routes: [
      {
        id: 'r2',
        source: 'Static',
        prefix: '192.168.30.0/24',
        prefixLen: 24,
        nextHop: 'R2',
        ad: 1,
        metric: '0',
        matchesDst: true,
        winner: true,
      },
      {
        id: 'r4',
        source: 'Static',
        prefix: '192.168.30.0/25',
        prefixLen: 25,
        nextHop: 'R4',
        ad: 1,
        metric: '0',
        matchesDst: false,
        winner: false,
      },
    ],
  },
  {
    id: 's3-metric',
    chip: '3. Lowest Metric',
    dstIp: '192.168.30.10',
    decidingRule: 2,
    ruleLabel: 'Rule 2: Lowest Metric (1000 < 2000)',
    caption:
      'Same /24 prefix and same EIGRP AD (90): lower metric (1000 via R2) wins the tie.',
    routes: [
      {
        id: 'r2',
        source: 'EIGRP',
        prefix: '192.168.30.0/24',
        prefixLen: 24,
        nextHop: 'R2',
        ad: 90,
        metric: '1000',
        matchesDst: true,
        winner: true,
      },
      {
        id: 'r4',
        source: 'EIGRP',
        prefix: '192.168.30.0/24',
        prefixLen: 24,
        nextHop: 'R4',
        ad: 90,
        metric: '2000',
        matchesDst: true,
        winner: false,
      },
    ],
  },
  {
    id: 's4a-ad',
    chip: '4a. Lowest AD',
    dstIp: '192.168.30.10',
    decidingRule: 3,
    ruleLabel: 'Rule 3: Lowest AD Wins (Static AD 1)',
    caption:
      'Different sources for same /24: Static (AD 1) beats EIGRP (90) and OSPF (110) regardless of metric.',
    routes: [
      {
        id: 'eigrp',
        source: 'EIGRP',
        prefix: '192.168.30.0/24',
        prefixLen: 24,
        nextHop: 'R2',
        ad: 90,
        metric: '1000',
        matchesDst: true,
        winner: false,
      },
      {
        id: 'ospf',
        source: 'OSPF',
        prefix: '192.168.30.0/24',
        prefixLen: 24,
        nextHop: 'R3',
        ad: 110,
        metric: '2000',
        matchesDst: true,
        winner: false,
      },
      {
        id: 'static',
        source: 'Static',
        prefix: '192.168.30.0/24',
        prefixLen: 24,
        nextHop: 'R4',
        ad: 1,
        metric: '0',
        matchesDst: true,
        winner: true,
      },
    ],
  },
  {
    id: 's4b-ecmp',
    chip: '4b. Equal Tie',
    dstIp: '192.168.30.10',
    decidingRule: 4,
    ruleLabel: 'All Tied → Equal-Cost Load Balancing',
    caption:
      'Two Static routes to same /24 with identical AD (1): router load-balances across both R2 and R4.',
    routes: [
      {
        id: 'r2',
        source: 'Static',
        prefix: '192.168.30.0/24',
        prefixLen: 24,
        nextHop: 'R2',
        ad: 1,
        metric: '0',
        matchesDst: true,
        winner: true,
      },
      {
        id: 'r4',
        source: 'Static',
        prefix: '192.168.30.0/24',
        prefixLen: 24,
        nextHop: 'R4',
        ad: 1,
        metric: '0',
        matchesDst: true,
        winner: true,
      },
    ],
  },
];

const AD_TABLE = [
  { source: 'Connected', ad: 0, tone: 'emerald' },
  { source: 'Static / Default', ad: 1, tone: 'emerald' },
  { source: 'EIGRP Summary', ad: 5, tone: 'indigo' },
  { source: 'EBGP', ad: 20, tone: 'indigo' },
  { source: 'EIGRP Internal', ad: 90, tone: 'sky' },
  { source: 'OSPF', ad: 110, tone: 'sky' },
  { source: 'RIP', ad: 120, tone: 'amber' },
  { source: 'EIGRP External', ad: 170, tone: 'amber' },
  { source: 'IBGP', ad: 200, tone: 'rose' },
];

export default function AdministrativeDistanceRouteSelectionVisual() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('s4a-ad');
  const [step, setStep] = useState<number>(3); // 0=packet arrives, 1=Rule1, 2=Rule2, 3=Rule3/Decision
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleSelectScenario = (next: ScenarioId) => {
    setScenarioId(next);
    setStep(1);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1300);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const isDecided =
    (scenario.decidingRule === 1 && step >= 1) ||
    (scenario.decidingRule === 2 && step >= 2) ||
    ((scenario.decidingRule === 3 || scenario.decidingRule === 4) && step >= 3);

  const stageState = (ruleNum: 1 | 2 | 3): 'idle' | 'tied' | 'decided' | 'skipped' => {
    if (step < ruleNum) return 'idle';
    if (scenario.decidingRule < ruleNum) return 'skipped';
    if (scenario.decidingRule === ruleNum) return 'decided';
    return 'tied';
  };

  const r1State = stageState(1);
  const r2State = stageState(2);
  const r3State = stageState(3);

  const boxStyle = (st: 'idle' | 'tied' | 'decided' | 'skipped') => {
    if (st === 'decided') return { fill: '#ecfdf5', stroke: '#10b981', badge: '#10b981', txt: 'DECIDED ✓' };
    if (st === 'tied') return { fill: '#fffbeb', stroke: '#d97706', badge: '#d97706', txt: 'TIE → NEXT' };
    if (st === 'skipped') return { fill: '#f8fafc', stroke: '#e2e8f0', badge: '#94a3b8', txt: 'NOT NEEDED' };
    return { fill: '#f8fafc', stroke: '#cbd5e1', badge: '#64748b', txt: 'WAITING' };
  };

  const b1 = boxStyle(r1State);
  const b2 = boxStyle(r2State);
  const b3 =
    scenario.decidingRule === 4 && step >= 3
      ? { fill: '#eef2ff', stroke: '#4f46e5', badge: '#4f46e5', txt: 'LOAD BALANCE' }
      : boxStyle(r3State);

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Route Selection
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Administrative Distance (AD) &amp; 3-Step Tie-Breaker
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (step >= maxStep) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Evaluate'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStep((s) => (s < maxStep ? s + 1 : 0));
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Step ({step}/{maxStep})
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

        {/* 5 Worked Scenario Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
          <span className="text-[11px] font-semibold text-slate-500">Test Scenario:</span>
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScenario(sc.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                scenarioId === sc.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sc.chip}
            </button>
          ))}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isDecided
              ? scenario.decidingRule === 4
                ? 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
                : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isDecided
                ? scenario.decidingRule === 4
                  ? 'bg-indigo-500'
                  : 'bg-emerald-500'
                : 'bg-amber-500'
            }`}
          />
          <span>
            {step === 0
              ? `Incoming Ping to ${scenario.dstIp} — press Evaluate to run the 3-step router decision order.`
              : scenario.caption}
          </span>
        </div>
      </div>

      {/* Main Visual Stage: 3-Rule Decision Pipeline + Live Candidate Comparison */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 148" className="h-auto w-full select-none">
              {/* Target Packet Pill */}
              <g transform="translate(18, 10)">
                <rect width="624" height="28" rx="7" fill="#0f172a" />
                <text x="16" y="18" className="fill-indigo-300 font-mono text-[10px] font-bold">
                  Destination IP: {scenario.dstIp}
                </text>
                <text x="608" y="18" textAnchor="end" className="fill-emerald-300 font-mono text-[10px] font-bold">
                  {isDecided ? scenario.ruleLabel : 'Evaluating Rules in Order...'}
                </text>
              </g>

              {/* Connectors */}
              <line x1="210" y1="92" x2="238" y2="92" stroke={r1State === 'tied' ? '#d97706' : '#cbd5e1'} strokeWidth="3" />
              <line x1="422" y1="92" x2="450" y2="92" stroke={r2State === 'tied' ? '#d97706' : '#cbd5e1'} strokeWidth="3" />

              {/* Rule 1: Longest Prefix Match */}
              <g transform="translate(18, 50)">
                <rect width="192" height="86" rx="10" fill={b1.fill} stroke={b1.stroke} strokeWidth="2.2" className="transition-all duration-500" />
                <text x="96" y="22" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  1. Longest Prefix
                </text>
                <text x="96" y="39" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Most specific matching mask
                </text>
                <rect x="34" y="52" width="124" height="22" rx="5" fill={b1.badge} />
                <text x="96" y="66" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {b1.txt}
                </text>
              </g>

              {/* Rule 2: Lowest Metric */}
              <g transform="translate(238, 50)">
                <rect width="184" height="86" rx="10" fill={b2.fill} stroke={b2.stroke} strokeWidth="2.2" className="transition-all duration-500" />
                <text x="92" y="22" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  2. Lowest Metric
                </text>
                <text x="92" y="39" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Same protocol cost / hops
                </text>
                <rect x="30" y="52" width="124" height="22" rx="5" fill={b2.badge} />
                <text x="92" y="66" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {b2.txt}
                </text>
              </g>

              {/* Rule 3: Lowest AD */}
              <g transform="translate(450, 50)">
                <rect width="192" height="86" rx="10" fill={b3.fill} stroke={b3.stroke} strokeWidth="2.2" className="transition-all duration-500" />
                <text x="96" y="22" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  3. Lowest AD
                </text>
                <text x="96" y="39" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Most trustworthy source
                </text>
                <rect x="34" y="52" width="124" height="22" rx="5" fill={b3.badge} />
                <text x="96" y="66" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {b3.txt}
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Candidate Routes Table */}
        <div className="mt-3 w-full overflow-x-auto border-t border-slate-100 pt-3">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                <th className="py-1.5 pr-2 font-semibold">Source</th>
                <th className="py-1.5 px-2 font-semibold">Prefix</th>
                <th className="py-1.5 px-2 font-semibold">Next Hop</th>
                <th className="py-1.5 px-2 font-semibold">Metric</th>
                <th className="py-1.5 px-2 font-semibold">AD</th>
                <th className="py-1.5 pl-2 font-semibold">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {scenario.routes.map((r) => {
                const highlightWin = isDecided && r.winner;
                const highlightMiss = step >= 1 && !r.matchesDst;
                return (
                  <tr
                    key={r.id}
                    className={`transition-colors duration-500 ${
                      highlightWin
                        ? 'bg-emerald-50 font-bold text-emerald-950'
                        : highlightMiss
                        ? 'bg-rose-50/60 text-rose-700'
                        : 'text-slate-700'
                    }`}
                  >
                    <td className="py-2 pr-2 font-sans font-semibold">{r.source}</td>
                    <td className="py-2 px-2">{r.prefix}</td>
                    <td className="py-2 px-2">{r.nextHop}</td>
                    <td className="py-2 px-2">{r.metric}</td>
                    <td className="py-2 px-2 font-bold">{r.ad}</td>
                    <td className="py-2 pl-2 font-sans text-[11px]">
                      {highlightWin ? (
                        <span className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          {scenario.decidingRule === 4 ? 'LOAD BALANCED ✓' : 'SELECTED ✓'}
                        </span>
                      ) : highlightMiss ? (
                        <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                          OUT OF RANGE ✕
                        </span>
                      ) : isDecided ? (
                        <span className="text-slate-400">Not chosen</span>
                      ) : (
                        <span className="text-slate-400">Checking...</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Default Administrative Distance Trust Ladder (0 = Most Trusted -> 200) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900">
            Default Administrative Distance (AD) Trust Scale
          </span>
          <span className="font-mono text-[10.5px] font-semibold text-emerald-700">
            Lower AD = More Trustworthy
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
          {AD_TABLE.map((item) => (
            <div
              key={item.source}
              className="flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-center"
            >
              <span
                className={`font-mono text-sm font-bold ${
                  item.tone === 'emerald'
                    ? 'text-emerald-700'
                    : item.tone === 'indigo'
                    ? 'text-indigo-700'
                    : item.tone === 'sky'
                    ? 'text-sky-700'
                    : item.tone === 'amber'
                    ? 'text-amber-700'
                    : 'text-rose-700'
                }`}
              >
                {item.ad}
              </span>
              <span className="mt-0.5 text-[9.5px] font-semibold leading-tight text-slate-700">
                {item.source}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
