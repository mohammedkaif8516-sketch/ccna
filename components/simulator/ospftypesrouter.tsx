'use client';

import React, { useEffect, useState } from 'react';

type Mode = 'problem' | 'solution';
type Scenario = 'abr' | 'asbr';
type RouterId = 'R1' | 'R2' | 'R3' | 'R4' | 'R5';

interface RouterMeta {
  id: RouterId;
  role: string;
  problemRole: string;
  boundary: string;
  action: string;
  accent: 'slate' | 'indigo' | 'amber' | 'emerald';
}

const ROUTERS: Record<RouterId, RouterMeta> = {
  R1: {
    id: 'R1',
    role: 'Internal Router',
    problemRole: 'Flat Area 0 Router',
    boundary: 'Area 1 only',
    action: 'Keeps Area 1 topology',
    accent: 'slate',
  },
  R2: {
    id: 'R2',
    role: 'ABR',
    problemRole: 'Plain Router (No ABR)',
    boundary: 'Area 1 ↔ Area 0',
    action: 'Bridges standard & backbone areas',
    accent: 'indigo',
  },
  R3: {
    id: 'R3',
    role: 'Backbone Router',
    problemRole: 'Flat Area 0 Router',
    boundary: 'Area 0 only',
    action: 'Transits backbone traffic',
    accent: 'slate',
  },
  R4: {
    id: 'R4',
    role: 'ASBR',
    problemRole: 'Edge Router (No ASBR)',
    boundary: 'OSPF AS 100 ↔ EIGRP AS 200',
    action: 'Runs route redistribution',
    accent: 'amber',
  },
  R5: {
    id: 'R5',
    role: 'External Router',
    problemRole: 'External Router',
    boundary: 'EIGRP AS 200',
    action: 'Advertises 172.16.50.0/24',
    accent: 'emerald',
  },
};

const CAPTIONS: Record<Mode, Record<Scenario, string[]>> = {
  problem: {
    abr: [
      '10.1.1.0/24 flaps on R1 inside one giant flat OSPF area.',
      'R1 floods raw link-state update to R2.',
      'No ABR boundary: raw flood crosses into R3 and spikes SPF CPU.',
      'Flood hits R4 too — every router recalculates SPF.',
    ],
    asbr: [
      'R5 advertises external EIGRP route 172.16.50.0/24.',
      'EIGRP update arrives at OSPF edge router R4.',
      'No ASBR redistribution: R4 drops the foreign EIGRP route.',
      'OSPF routers never learn 172.16.50.0/24 — external AS unreachable.',
    ],
  },
  solution: {
    abr: [
      '10.1.1.0/24 flaps inside Standard Area 1 on R1.',
      'R1 sends local Area 1 update to R2 (ABR).',
      'R2 (ABR) stops local flood and sends clean O IA summary to Area 0.',
      'Area 0 stays calm — ABR isolates Area 1 from the backbone.',
    ],
    asbr: [
      'R5 advertises 172.16.50.0/24 inside EIGRP AS 200.',
      'Update reaches R4 (ASBR) on the AS boundary.',
      'R4 (ASBR) redistributes EIGRP into OSPF as external route O E2.',
      'R3, ABR (R2), and R1 install 172.16.50.0/24 as O E2.',
    ],
  },
};

export default function OspRouterTypesVisual() {
  const [mode, setMode] = useState<Mode>('solution');
  const [scenario, setScenario] = useState<Scenario>('abr');
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [selectedRouter, setSelectedRouter] = useState<RouterId>('R2');

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % 4);
    }, 3600);
    return () => clearInterval(timer);
  }, [isPlaying, mode, scenario]);

  const handleModeChange = (nextMode: Mode) => {
    setMode(nextMode);
    setStep(0);
  };

  const handleScenarioChange = (nextScenario: Scenario) => {
    setScenario(nextScenario);
    setSelectedRouter(nextScenario === 'abr' ? 'R2' : 'R4');
    setStep(0);
  };

  const caption = CAPTIONS[mode][scenario][step];
  const inspected = ROUTERS[selectedRouter];

  const isAbrActive = mode === 'solution' && scenario === 'abr';
  const isAsbrActive = mode === 'solution' && scenario === 'asbr';
  const isProblemAbr = mode === 'problem' && scenario === 'abr';
  const isProblemAsbr = mode === 'problem' && scenario === 'asbr';

  const r1SpfSpike = (isProblemAbr || isAbrActive) && step >= 1;
  const r2SpfSpike = isProblemAbr && step >= 1;
  const r3SpfSpike = isProblemAbr && step >= 2;
  const r4SpfSpike = isProblemAbr && step >= 3;

  const r4DropExternal = isProblemAsbr && step >= 2;
  const r4Redistributing = isAsbrActive && step >= 2;
  const ospfLearnedExternal = isAsbrActive && step >= 3;

  return (
    <div className="w-full space-y-3 text-slate-900">
      <style>{`
        @keyframes pulseRing {
          0% { opacity: 0.9; transform: scale(1); }
          100% { opacity: 0; transform: scale(1.45); }
        }
        @keyframes slideRight {
          0% { transform: translateX(0px); opacity: 0.25; }
          20% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translateX(74px); opacity: 0.25; }
        }
        @keyframes slideLeft {
          0% { transform: translateX(0px); opacity: 0.25; }
          20% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translateX(-74px); opacity: 0.25; }
        }
        .ospf-pulse {
          transform-box: fill-box;
          transform-origin: center;
          animation: pulseRing 2.8s ease-out infinite;
        }
        .pkt-right {
          animation: slideRight 2.8s ease-in-out infinite;
        }
        .pkt-left {
          animation: slideLeft 2.8s ease-in-out infinite;
        }
      `}</style>

      {/* Top Control Strip */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold tracking-wide text-white">
              OSPF Router Types
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => handleModeChange('problem')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  mode === 'problem'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                No Borders (Problem)
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('solution')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  mode === 'solution'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                ABR + ASBR (Solution)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleScenarioChange('abr')}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                scenario === 'abr'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              1. ABR (Area Boundary)
            </button>
            <button
              type="button"
              onClick={() => handleScenarioChange('asbr')}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                scenario === 'asbr'
                  ? 'border-amber-600 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              2. ASBR (Redistribution)
            </button>
          </div>
        </div>
      </div>

      {/* Main Interactive Topology Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="w-full overflow-x-auto p-3">
          <div className="min-w-[660px]">
            <svg
              viewBox="0 0 720 278"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Interactive OSPF ABR and ASBR topology diagram"
            >
              {/* Background Zones */}
              {mode === 'problem' ? (
                <>
                  {/* Single Flat OSPF Domain */}
                  <rect
                    x="14"
                    y="24"
                    width="486"
                    height="218"
                    rx="14"
                    fill="#fff1f2"
                    stroke="#fda4af"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                  />
                  <text
                    x="28"
                    y="45"
                    className="fill-rose-800 text-[11px] font-bold uppercase tracking-wider"
                  >
                    Single Flat OSPF Area (No ABR)
                  </text>
                </>
              ) : (
                <>
                  {/* Standard Area 1 */}
                  <rect
                    x="14"
                    y="24"
                    width="206"
                    height="218"
                    rx="14"
                    fill="#f0f9ff"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                  />
                  <text
                    x="28"
                    y="45"
                    className="fill-sky-900 text-[11px] font-bold uppercase tracking-wider"
                  >
                    Area 1 · Standard
                  </text>

                  {/* Backbone Area 0 */}
                  <rect
                    x="220"
                    y="24"
                    width="280"
                    height="218"
                    rx="14"
                    fill="#eef2ff"
                    stroke="#6366f1"
                    strokeWidth="1.5"
                  />
                  <text
                    x="248"
                    y="45"
                    className="fill-indigo-900 text-[11px] font-bold uppercase tracking-wider"
                  >
                    Area 0 · Backbone (OSPF AS 100)
                  </text>
                </>
              )}

              {/* External AS Cloud */}
              <rect
                x="500"
                y="24"
                width="206"
                height="218"
                rx="14"
                fill="#fffbeb"
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <text
                x="530"
                y="45"
                className="fill-amber-900 text-[11px] font-bold uppercase tracking-wider"
              >
                External AS 200 · EIGRP
              </text>

              {/* Boundary Divider Highlights */}
              {mode === 'solution' && (
                <>
                  <line
                    x1="220"
                    y1="24"
                    x2="220"
                    y2="242"
                    stroke="#4f46e5"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                  />
                  <line
                    x1="500"
                    y1="24"
                    x2="500"
                    y2="242"
                    stroke="#d97706"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                  />
                </>
              )}

              {/* Stub LANs */}
              {/* Left LAN (10.1.1.0/24) */}
              <line
                x1="92"
                y1="168"
                x2="92"
                y2="202"
                stroke={scenario === 'abr' && step === 0 ? '#e11d48' : '#64748b'}
                strokeWidth="2.5"
              />
              <rect
                x="36"
                y="202"
                width="112"
                height="26"
                rx="6"
                fill={scenario === 'abr' && step === 0 ? '#ffe4e6' : '#ffffff'}
                stroke={scenario === 'abr' && step === 0 ? '#e11d48' : '#94a3b8'}
                strokeWidth="1.5"
              />
              <text
                x="92"
                y="219"
                textAnchor="middle"
                className={`text-[10.5px] font-mono font-bold ${
                  scenario === 'abr' && step === 0 ? 'fill-rose-800' : 'fill-slate-800'
                }`}
              >
                10.1.1.0/24 {scenario === 'abr' && step === 0 ? '⚡' : ''}
              </text>

              {/* Right External LAN (172.16.50.0/24) */}
              <line
                x1="628"
                y1="168"
                x2="628"
                y2="202"
                stroke={scenario === 'asbr' && step === 0 ? '#d97706' : '#64748b'}
                strokeWidth="2.5"
              />
              <rect
                x="564"
                y="202"
                width="128"
                height="26"
                rx="6"
                fill={scenario === 'asbr' && step === 0 ? '#fef3c7' : '#ffffff'}
                stroke={scenario === 'asbr' && step === 0 ? '#d97706' : '#94a3b8'}
                strokeWidth="1.5"
              />
              <text
                x="628"
                y="219"
                textAnchor="middle"
                className="fill-slate-900 text-[10.5px] font-mono font-bold"
              >
                172.16.50.0/24
              </text>

              {/* Inter-Router Links */}
              <line x1="120" y1="140" x2="192" y2="140" stroke="#475569" strokeWidth="3" />
              <line x1="248" y1="140" x2="332" y2="140" stroke="#475569" strokeWidth="3" />
              <line x1="388" y1="140" x2="472" y2="140" stroke="#475569" strokeWidth="3" />
              <line x1="528" y1="140" x2="600" y2="140" stroke="#d97706" strokeWidth="3" strokeDasharray="5 3" />

              {/* Animated Traffic Pills */}
              {/* Scenario 1: ABR / Flat Flood */}
              {scenario === 'abr' && step >= 1 && (
                <g className="pkt-right">
                  <rect x="114" y="114" width="46" height="18" rx="9" fill="#e11d48" />
                  <text x="137" y="126" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    LSA
                  </text>
                </g>
              )}

              {isProblemAbr && step >= 2 && (
                <g className="pkt-right">
                  <rect x="252" y="114" width="52" height="18" rx="9" fill="#e11d48" />
                  <text x="278" y="126" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    FLOOD
                  </text>
                </g>
              )}

              {isProblemAbr && step >= 3 && (
                <g className="pkt-right">
                  <rect x="392" y="114" width="52" height="18" rx="9" fill="#e11d48" />
                  <text x="418" y="126" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    FLOOD
                  </text>
                </g>
              )}

              {isAbrActive && step >= 2 && (
                <g className="pkt-right">
                  <rect x="254" y="114" width="46" height="18" rx="9" fill="#4f46e5" />
                  <text x="277" y="126" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    O IA
                  </text>
                </g>
              )}

              {isAbrActive && step >= 3 && (
                <g className="pkt-right">
                  <rect x="394" y="114" width="46" height="18" rx="9" fill="#4f46e5" />
                  <text x="417" y="126" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    O IA
                  </text>
                </g>
              )}

              {/* Scenario 2: ASBR / External Redistribution */}
              {scenario === 'asbr' && step >= 1 && (
                <g className="pkt-left">
                  <rect x="562" y="114" width="48" height="18" rx="9" fill="#d97706" />
                  <text x="586" y="126" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    EIGRP
                  </text>
                </g>
              )}

              {isAsbrActive && step >= 2 && (
                <g className="pkt-left">
                  <rect x="422" y="114" width="46" height="18" rx="9" fill="#059669" />
                  <text x="445" y="126" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    O E2
                  </text>
                </g>
              )}

              {isAsbrActive && step >= 3 && (
                <>
                  <g className="pkt-left">
                    <rect x="284" y="114" width="46" height="18" rx="9" fill="#059669" />
                    <text x="307" y="126" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                      O E2
                    </text>
                  </g>
                  <g className="pkt-left">
                    <rect x="148" y="114" width="46" height="18" rx="9" fill="#059669" />
                    <text x="171" y="126" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                      O E2
                    </text>
                  </g>
                </>
              )}

              {/* Router Nodes */}
              {(
                [
                  { id: 'R1' as RouterId, x: 92, y: 140, tag: 'Internal', ring: r1SpfSpike ? '#e11d48' : null },
                  {
                    id: 'R2' as RouterId,
                    x: 220,
                    y: 140,
                    tag: mode === 'solution' ? 'ABR' : 'Router',
                    ring: r2SpfSpike ? '#e11d48' : isAbrActive && step >= 2 ? '#4f46e5' : null,
                  },
                  { id: 'R3' as RouterId, x: 360, y: 140, tag: 'Backbone', ring: r3SpfSpike ? '#e11d48' : null },
                  {
                    id: 'R4' as RouterId,
                    x: 500,
                    y: 140,
                    tag: mode === 'solution' ? 'ASBR' : 'Edge',
                    ring: r4SpfSpike || r4DropExternal ? '#e11d48' : r4Redistributing ? '#d97706' : null,
                  },
                  { id: 'R5' as RouterId, x: 628, y: 140, tag: 'EIGRP', ring: null },
                ]
              ).map((node) => {
                const isSelected = selectedRouter === node.id;
                const isAbrNode = node.id === 'R2' && mode === 'solution';
                const isAsbrNode = node.id === 'R4' && mode === 'solution';

                const fill = isAbrNode
                  ? '#4f46e5'
                  : isAsbrNode
                  ? '#d97706'
                  : node.id === 'R5'
                  ? '#0f766e'
                  : '#1e293b';

                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedRouter(node.id)}
                    className="cursor-pointer"
                  >
                    {node.ring && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="30"
                        fill="none"
                        stroke={node.ring}
                        strokeWidth="3"
                        className="ospf-pulse"
                      />
                    )}
                    {isSelected && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="33"
                        fill="none"
                        stroke="#0f172a"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="26"
                      fill={fill}
                      stroke="#ffffff"
                      strokeWidth="3"
                    />
                    <text
                      x={node.x}
                      y={node.y - 2}
                      textAnchor="middle"
                      className="fill-white text-[13px] font-bold"
                    >
                      {node.id}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 12}
                      textAnchor="middle"
                      className="fill-white text-[9.5px] font-semibold"
                    >
                      {node.tag}
                    </text>
                  </g>
                );
              })}

              {/* Dynamic Status Badges Above Nodes */}
              {r3SpfSpike && (
                <g>
                  <rect x="322" y="84" width="76" height="20" rx="6" fill="#be123c" />
                  <text x="360" y="97" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    SPF SPIKE
                  </text>
                </g>
              )}

              {isAbrActive && step >= 2 && (
                <g>
                  <rect x="174" y="78" width="92" height="22" rx="6" fill="#4338ca" />
                  <text x="220" y="92" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    ISOLATES FLAP
                  </text>
                </g>
              )}

              {r4DropExternal && (
                <g>
                  <rect x="454" y="78" width="92" height="22" rx="6" fill="#be123c" />
                  <text x="500" y="92" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    DROPPED ✕
                  </text>
                </g>
              )}

              {r4Redistributing && (
                <g>
                  <rect x="446" y="78" width="108" height="22" rx="6" fill="#b45309" />
                  <text x="500" y="92" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    REDISTRIBUTE ⇄
                  </text>
                </g>
              )}

              {ospfLearnedExternal && (
                <g>
                  <rect x="52" y="84" width="80" height="20" rx="6" fill="#047857" />
                  <text x="92" y="97" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    O E2 LEARNED
                  </text>
                </g>
              )}

              {/* Bottom Legend Line inside SVG */}
              <text
                x="360"
                y="264"
                textAnchor="middle"
                className="fill-slate-700 text-[11px] font-medium"
              >
                Click any router to inspect · ABR sits between Areas · ASBR sits between Autonomous Systems
              </text>
            </svg>
          </div>
        </div>

        {/* Dynamic 1-Line Caption + Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                mode === 'problem' ? 'bg-rose-600' : 'bg-indigo-600'
              }`}
            >
              {step + 1}
            </span>
            <p className="text-xs font-semibold text-slate-900 sm:text-sm">{caption}</p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStep((prev) => (prev + 1) % 4);
              }}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              Step
            </button>
            <button
              type="button"
              onClick={() => setStep(0)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Compact Inspected Router Strip + Quick Role Reference */}
      <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="w-full rounded-xl border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Selected · {inspected.id}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-sm font-bold text-slate-950">
              {mode === 'solution' ? inspected.role : inspected.problemRole}
            </span>
          </div>
          <div className="mt-0.5 text-xs font-medium text-slate-700">{inspected.boundary}</div>
        </div>

        <div className="w-full rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-800">ABR</div>
          <div className="mt-1 text-sm font-bold text-slate-950">Standard Area ↔ Backbone</div>
          <div className="mt-0.5 text-xs font-medium text-slate-800">Connects Area 1 to Area 0</div>
        </div>

        <div className="w-full rounded-xl border border-amber-200 bg-amber-50/70 p-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-900">ASBR</div>
          <div className="mt-1 text-sm font-bold text-slate-950">AS ↔ External AS</div>
          <div className="mt-0.5 text-xs font-medium text-slate-800">Handles route redistribution</div>
        </div>
      </div>

      {/* Minimal Cross-Link Note */}
      <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800">
        <span>Per-LAN OSPF roles: DR · BDR · DROther</span>
        <span className="rounded bg-slate-200 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-900">
          DR/BDR Election Subtopic
        </span>
      </div>
    </div>
  );
}