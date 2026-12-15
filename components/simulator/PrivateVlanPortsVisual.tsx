'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type Mode = 'flat' | 'pvlan';
type NodeId = 'gw' | 'c1' | 'c2' | 'i1' | 'i2';
type PortRole = 'promiscuous' | 'community' | 'isolated';
type Phase = 'idle' | 'to-switch' | 'checking' | 'to-dest' | 'blocked' | 'delivered';

interface NodeDef {
  id: NodeId;
  label: string;
  sub: string;
  role: PortRole;
  x: number;
  y: number;
  swX: number;
  swY: number;
}

interface Scenario {
  id: string;
  label: string;
  src: NodeId;
  dst: NodeId;
}

const NODES: Record<NodeId, NodeDef> = {
  gw: { id: 'gw', label: 'GW', sub: 'Promiscuous', role: 'promiscuous', x: 340, y: 46, swX: 340, swY: 130 },
  c1: { id: 'c1', label: 'C1', sub: 'Community', role: 'community', x: 105, y: 274, swX: 272, swY: 184 },
  c2: { id: 'c2', label: 'C2', sub: 'Community', role: 'community', x: 240, y: 274, swX: 312, swY: 184 },
  i1: { id: 'i1', label: 'I1', sub: 'Isolated', role: 'isolated', x: 440, y: 274, swX: 368, swY: 184 },
  i2: { id: 'i2', label: 'I2', sub: 'Isolated', role: 'isolated', x: 575, y: 274, swX: 408, swY: 184 },
};

const SCENARIOS: Scenario[] = [
  { id: 'c1-c2', label: 'C1 → C2', src: 'c1', dst: 'c2' },
  { id: 'i1-i2', label: 'I1 → I2', src: 'i1', dst: 'i2' },
  { id: 'i1-c1', label: 'I1 → C1', src: 'i1', dst: 'c1' },
  { id: 'i1-gw', label: 'I1 → GW', src: 'i1', dst: 'gw' },
];

const ROLES: PortRole[] = ['community', 'isolated', 'promiscuous'];

function isAllowed(mode: Mode, srcRole: PortRole, dstRole: PortRole): boolean {
  if (mode === 'flat') return true;
  if (srcRole === 'promiscuous' || dstRole === 'promiscuous') return true;
  if (srcRole === 'community' && dstRole === 'community') return true;
  return false;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getCaption(mode: Mode, src: NodeId, dst: NodeId, phase: Phase): string {
  const s = NODES[src];
  const d = NODES[dst];
  const allowed = isAllowed(mode, s.role, d.role);

  if (phase === 'idle') {
    return mode === 'flat'
      ? 'Flat VLAN 100: every port can reach every other port directly.'
      : 'Private VLAN 100: switch enforces Community, Isolated, and Promiscuous rules.';
  }
  if (phase === 'to-switch') {
    return `Frame enters switch from ${s.label} (${s.sub}) toward ${d.label}.`;
  }
  if (phase === 'checking') {
    return mode === 'flat'
      ? 'Flat VLAN forwards all intra-VLAN frames without port isolation.'
      : `Switch checks PVLAN policy: ${s.sub} → ${d.sub}.`;
  }
  if (phase === 'blocked') {
    return `Blocked: ${s.sub} port cannot reach ${d.sub} port directly.`;
  }
  if (phase === 'to-dest' || phase === 'delivered') {
    if (mode === 'flat' && !isAllowed('pvlan', s.role, d.role)) {
      return `Risk: ${s.label} reached ${d.label} freely in a flat VLAN.`;
    }
    return allowed
      ? `Forwarded: ${s.sub} → ${d.sub} is permitted.`
      : `Blocked at switch.`;
  }
  return '';
}

export default function PrivateVlanPortsVisual() {
  const [mode, setMode] = useState<Mode>('pvlan');
  const [src, setSrc] = useState<NodeId>('i1');
  const [dst, setDst] = useState<NodeId>('i2');
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [tourIdx, setTourIdx] = useState<number>(0);
  const [pickStep, setPickStep] = useState<'src' | 'dst'>('src');

  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    rafRef.current = null;
    timerRef.current = null;
  }, []);

  const animateSegment = useCallback(
    (durationMs: number, onDone: () => void) => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        setProgress(eased);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          onDone();
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    []
  );

  const runFlow = useCallback(
    (from: NodeId, to: NodeId, activeMode: Mode, onComplete?: () => void) => {
      clearTimers();
      setSrc(from);
      setDst(to);
      setPhase('to-switch');
      setProgress(0);

      const allowed = isAllowed(activeMode, NODES[from].role, NODES[to].role);

      animateSegment(1400, () => {
        setPhase('checking');
        timerRef.current = setTimeout(() => {
          if (!allowed) {
            setPhase('blocked');
            timerRef.current = setTimeout(() => {
              if (onComplete) onComplete();
            }, 1400);
          } else {
            setPhase('to-dest');
            setProgress(0);
            animateSegment(1400, () => {
              setPhase('delivered');
              timerRef.current = setTimeout(() => {
                if (onComplete) onComplete();
              }, 1300);
            });
          }
        }, 1000);
      });
    },
    [animateSegment, clearTimers]
  );

  useEffect(() => {
    if (!autoPlay) return;
    const sc = SCENARIOS[tourIdx % SCENARIOS.length];
    runFlow(sc.src, sc.dst, mode, () => {
      setTourIdx((prev) => (prev + 1) % SCENARIOS.length);
    });
    return () => clearTimers();
  }, [autoPlay, tourIdx, mode, runFlow, clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleModeChange = (nextMode: Mode) => {
    clearTimers();
    setAutoPlay(false);
    setMode(nextMode);
    setPhase('idle');
    setProgress(0);
  };

  const handleScenarioClick = (sc: Scenario, idx: number) => {
    setAutoPlay(false);
    setTourIdx(idx);
    runFlow(sc.src, sc.dst, mode);
  };

  const handleStep = () => {
    setAutoPlay(false);
    const nextIdx = (tourIdx + (phase === 'idle' ? 0 : 1)) % SCENARIOS.length;
    setTourIdx(nextIdx);
    const sc = SCENARIOS[nextIdx];
    runFlow(sc.src, sc.dst, mode);
  };

  const handleReset = () => {
    clearTimers();
    setAutoPlay(false);
    setPhase('idle');
    setProgress(0);
    setPickStep('src');
  };

  const handleNodeClick = (id: NodeId) => {
    setAutoPlay(false);
    if (pickStep === 'src') {
      clearTimers();
      setSrc(id);
      setPhase('idle');
      setPickStep('dst');
    } else {
      if (id === src) return;
      setDst(id);
      setPickStep('src');
      runFlow(src, id, mode);
    }
  };

  const srcNode = NODES[src];
  const dstNode = NODES[dst];
  const flowAllowed = isAllowed(mode, srcNode.role, dstNode.role);
  const isFlatRisk = mode === 'flat' && !isAllowed('pvlan', srcNode.role, dstNode.role);

  let pktX = srcNode.x;
  let pktY = srcNode.y;
  if (phase === 'to-switch') {
    pktX = lerp(srcNode.x, srcNode.swX, progress);
    pktY = lerp(srcNode.y, srcNode.swY, progress);
  } else if (phase === 'checking' || phase === 'blocked') {
    pktX = 340;
    pktY = 157;
  } else if (phase === 'to-dest') {
    pktX = lerp(dstNode.swX, dstNode.x, progress);
    pktY = lerp(dstNode.swY, dstNode.y, progress);
  } else if (phase === 'delivered') {
    pktX = dstNode.x;
    pktY = dstNode.y;
  }

  const pktColor =
    phase === 'blocked'
      ? '#f43f5e'
      : isFlatRisk && (phase === 'to-dest' || phase === 'delivered')
      ? '#f59e0b'
      : '#10b981';

  const roleStyle = (role: PortRole) => {
    if (mode === 'flat') {
      return {
        stroke: '#64748b',
        fill: '#f8fafc',
        darkFill: '#1e293b',
        badge: '#64748b',
      };
    }
    if (role === 'promiscuous') return { stroke: '#6366f1', fill: '#eef2ff', badge: '#4f46e5' };
    if (role === 'community') return { stroke: '#10b981', fill: '#ecfdf5', badge: '#059669' };
    return { stroke: '#f59e0b', fill: '#fffbeb', badge: '#d97706' };
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Private VLAN Ports</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            VLAN 100
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeChange('flat')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'flat'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Flat VLAN (Problem)
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('pvlan')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'pvlan'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Private VLAN (Fix)
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Scenario & Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {SCENARIOS.map((sc, idx) => {
              const active = src === sc.src && dst === sc.dst && phase !== 'idle';
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleScenarioClick(sc, idx)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {sc.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                autoPlay
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90'
              }`}
            >
              {autoPlay ? 'Pause' : 'Play Tour'}
            </button>
            <button
              type="button"
              onClick={handleStep}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Step
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </div>

        {/* SVG Topology */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
          <svg
            viewBox="0 0 680 330"
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="Private VLAN port reachability topology"
          >
            {/* Primary VLAN Container */}
            <rect
              x="24"
              y="14"
              width="632"
              height="304"
              rx="14"
              fill="none"
              stroke={mode === 'pvlan' ? '#6366f1' : '#94a3b8'}
              strokeWidth="1.5"
              strokeDasharray="6 4"
              opacity="0.55"
            />
            <text
              x="40"
              y="34"
              fontSize="11"
              fontWeight="600"
              fill={mode === 'pvlan' ? '#6366f1' : '#64748b'}
            >
              {mode === 'pvlan' ? 'PRIMARY VLAN 100' : 'FLAT VLAN 100 (NO SUB-ISOLATION)'}
            </text>

            {/* Secondary VLAN Groups (PVLAN Mode Only) */}
            {mode === 'pvlan' && (
              <>
                <rect
                  x="42"
                  y="224"
                  width="260"
                  height="82"
                  rx="12"
                  fill="#10b981"
                  fillOpacity="0.07"
                  stroke="#10b981"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <text x="54" y="241" fontSize="10" fontWeight="700" fill="#059669">
                  COMMUNITY VLAN 101
                </text>

                <rect
                  x="378"
                  y="224"
                  width="260"
                  height="82"
                  rx="12"
                  fill="#f59e0b"
                  fillOpacity="0.07"
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <text x="390" y="241" fontSize="10" fontWeight="700" fill="#d97706">
                  ISOLATED VLAN 102
                </text>
              </>
            )}

            {/* Links */}
            {(Object.values(NODES) as NodeDef[]).map((n) => {
              const isSrcLink = n.id === src && phase !== 'idle';
              const isDstLink = n.id === dst && (phase === 'to-dest' || phase === 'delivered');
              const stroke = isSrcLink
                ? '#6366f1'
                : isDstLink
                ? isFlatRisk
                  ? '#f59e0b'
                  : '#10b981'
                : '#cbd5e1';
              return (
                <line
                  key={`link-${n.id}`}
                  x1={n.x}
                  y1={n.y}
                  x2={n.swX}
                  y2={n.swY}
                  stroke={stroke}
                  strokeWidth={isSrcLink || isDstLink ? 3 : 2}
                  className="transition-colors duration-500"
                />
              );
            })}

            {/* Switch Box */}
            <g>
              <rect
                x="250"
                y="130"
                width="180"
                height="54"
                rx="10"
                fill={phase === 'blocked' ? '#fff1f2' : '#0f172a'}
                stroke={
                  phase === 'blocked'
                    ? '#f43f5e'
                    : phase === 'checking'
                    ? '#6366f1'
                    : '#334155'
                }
                strokeWidth="2"
                className="transition-colors duration-500"
              />
              <text
                x="340"
                y="153"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={phase === 'blocked' ? '#be123c' : '#f8fafc'}
              >
                L2 SWITCH
              </text>
              <text
                x="340"
                y="170"
                textAnchor="middle"
                fontSize="10"
                fontFamily="monospace"
                fill={phase === 'blocked' ? '#e11d48' : '#94a3b8'}
              >
                {phase === 'blocked'
                  ? 'DROPPED (PVLAN)'
                  : phase === 'checking'
                  ? 'CHECKING POLICY...'
                  : mode === 'pvlan'
                  ? 'PVLAN ACTIVE'
                  : 'STANDARD L2'}
              </text>
            </g>

            {/* Nodes */}
            {(Object.values(NODES) as NodeDef[]).map((n) => {
              const st = roleStyle(n.role);
              const isSelectedSrc = n.id === src;
              const isSelectedDst = n.id === dst;
              return (
                <g
                  key={n.id}
                  onClick={() => handleNodeClick(n.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={n.x - 42}
                    y={n.y - 22}
                    width="84"
                    height="44"
                    rx="10"
                    fill={st.fill}
                    stroke={isSelectedSrc || isSelectedDst ? '#4f46e5' : st.stroke}
                    strokeWidth={isSelectedSrc || isSelectedDst ? 2.5 : 1.5}
                  />
                  <text
                    x={n.x}
                    y={n.y - 3}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill="#0f172a"
                  >
                    {n.label}
                  </text>
                  <text
                    x={n.x}
                    y={n.y + 13}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill={st.badge}
                  >
                    {mode === 'flat' ? 'Access' : n.sub}
                  </text>
                </g>
              );
            })}

            {/* Animated Packet */}
            {phase !== 'idle' && (
              <g transform={`translate(${pktX}, ${pktY})`}>
                <circle
                  r={phase === 'blocked' ? 14 : 11}
                  fill={pktColor}
                  opacity={phase === 'blocked' ? 0.95 : 1}
                />
                <text
                  y="4"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill="#ffffff"
                >
                  {phase === 'blocked' ? '✕' : 'L2'}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                phase === 'blocked'
                  ? 'bg-rose-500'
                  : isFlatRisk && (phase === 'to-dest' || phase === 'delivered')
                  ? 'bg-amber-500'
                  : phase === 'delivered'
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption(mode, src, dst, phase)}</span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {pickStep === 'src' ? 'Tap any 2 nodes to test' : `From ${NODES[src].label} → tap target`}
          </span>
        </div>
      </div>

      {/* Live Reachability Matrix */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-1.5 pr-3 font-semibold">From \ To</th>
                <th className="py-1.5 px-3 font-semibold text-emerald-600 dark:text-emerald-400">Community</th>
                <th className="py-1.5 px-3 font-semibold text-amber-600 dark:text-amber-400">Isolated</th>
                <th className="py-1.5 px-3 font-semibold text-indigo-600 dark:text-indigo-400">Promiscuous</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {ROLES.map((r) => (
                <tr key={r}>
                  <td className="py-2 pr-3 font-semibold capitalize text-slate-700 dark:text-slate-200">
                    {r}
                  </td>
                  {ROLES.map((c) => {
                    const ok = isAllowed(mode, r, c);
                    const activeCell =
                      phase !== 'idle' && srcNode.role === r && dstNode.role === c;
                    return (
                      <td
                        key={`${r}-${c}`}
                        className={`py-2 px-3 ${
                          activeCell
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 font-bold rounded'
                            : ''
                        }`}
                      >
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            ok
                              ? mode === 'flat' && !isAllowed('pvlan', r, c)
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {ok ? (mode === 'flat' && !isAllowed('pvlan', r, c) ? 'Exposed' : 'Allowed') : 'Blocked'}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
