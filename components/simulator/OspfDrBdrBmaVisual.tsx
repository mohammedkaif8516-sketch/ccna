'use client';

import React, { useEffect, useRef, useState } from 'react';

type Mode = 'problem' | 'solution';
type RouterId = 'R1' | 'R2' | 'R3' | 'R4' | 'R5';
type RouterRole = 'DR' | 'BDR' | 'DROther' | 'Peer' | 'Offline';

interface RouterNode {
  id: RouterId;
  x: number;
  y: number;
  ip: string;
}

const SWITCH_POS = { x: 320, y: 182 };

const ROUTERS: RouterNode[] = [
  { id: 'R1', x: 150, y: 74, ip: '.1' },
  { id: 'R2', x: 490, y: 74, ip: '.2' },
  { id: 'R3', x: 105, y: 282, ip: '.3' },
  { id: 'R4', x: 320, y: 312, ip: '.4' },
  { id: 'R5', x: 535, y: 282, ip: '.5' },
];

const ROUTER_MAP: Record<RouterId, RouterNode> = {
  R1: ROUTERS[0],
  R2: ROUTERS[1],
  R3: ROUTERS[2],
  R4: ROUTERS[3],
  R5: ROUTERS[4],
};

const ALL_PAIRS: [RouterId, RouterId][] = [
  ['R1', 'R2'],
  ['R1', 'R3'],
  ['R1', 'R4'],
  ['R1', 'R5'],
  ['R2', 'R3'],
  ['R2', 'R4'],
  ['R2', 'R5'],
  ['R3', 'R4'],
  ['R3', 'R5'],
  ['R4', 'R5'],
];

const DROTHER_IDS: RouterId[] = ['R3', 'R4', 'R5'];

const HOP_DURATION_MS = 1800;
const STEP_PAUSE_MS = 1300;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface PacketFlight {
  id: string;
  from: RouterId;
  to: RouterId;
  label: string;
  color: string;
}

export default function OspfDrBdrBmaVisual() {
  const [mode, setMode] = useState<Mode>('problem');
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [drFailed, setDrFailed] = useState<boolean>(false);
  const [sourceRouter, setSourceRouter] = useState<RouterId>('R4');
  const [progress, setProgress] = useState<number>(1);

  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressRef = useRef<number>(1);

  const activeDr: RouterId = drFailed ? 'R2' : 'R1';
  const activeBdr: RouterId | null = drFailed ? null : 'R2';

  const clearTimers = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const resetStage = () => {
    clearTimers();
    setIsPlaying(false);
    setStep(0);
    setProgress(1);
    progressRef.current = 1;
  };

  const handleModeChange = (nextMode: Mode) => {
    clearTimers();
    setMode(nextMode);
    setIsPlaying(false);
    setStep(0);
    setProgress(1);
    progressRef.current = 1;
    if (nextMode === 'problem') {
      setDrFailed(false);
    }
  };

  const handleToggleDrFail = () => {
    clearTimers();
    setDrFailed((prev) => !prev);
    setIsPlaying(false);
    setStep(0);
    setProgress(1);
    progressRef.current = 1;
  };

  const handleSelectSource = (id: RouterId) => {
    if (!DROTHER_IDS.includes(id)) return;
    clearTimers();
    setSourceRouter(id);
    setIsPlaying(false);
    setStep(0);
    setProgress(1);
    progressRef.current = 1;
  };

  const advanceStep = () => {
    clearTimers();
    setStep((prev) => {
      const next = prev >= 3 ? 0 : prev + 1;
      if (next === 1 || next === 2) {
        progressRef.current = 0;
        setProgress(0);
      } else {
        progressRef.current = 1;
        setProgress(1);
      }
      return next;
    });
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      clearTimers();
      setIsPlaying(false);
      return;
    }
    if (step === 0 || step === 3) {
      progressRef.current = 0;
      setProgress(0);
      setStep(1);
    }
    setIsPlaying(true);
  };

  // Animate packet flight whenever step is 1 or 2
  useEffect(() => {
    clearTimers();

    const isAnimatedStep = step === 1 || step === 2;

    if (!isAnimatedStep) {
      progressRef.current = 1;
      setProgress(1);
      if (isPlaying && step === 0) {
        timerRef.current = setTimeout(() => {
          progressRef.current = 0;
          setProgress(0);
          setStep(1);
        }, STEP_PAUSE_MS);
      }
      if (isPlaying && step === 3) {
        setIsPlaying(false);
      }
      return clearTimers;
    }

    if (progressRef.current >= 1) {
      if (isPlaying) {
        timerRef.current = setTimeout(() => {
          const next = step + 1;
          if (next === 2) {
            progressRef.current = 0;
            setProgress(0);
          } else {
            progressRef.current = 1;
            setProgress(1);
          }
          setStep(next);
        }, STEP_PAUSE_MS);
      }
      return clearTimers;
    }

    const startProgress = progressRef.current;
    const remainingDuration = (1 - startProgress) * HOP_DURATION_MS;
    let startTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const nextProgress = Math.min(1, startProgress + (elapsed / remainingDuration) * (1 - startProgress));
      progressRef.current = nextProgress;
      setProgress(nextProgress);

      if (nextProgress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else if (isPlaying) {
        timerRef.current = setTimeout(() => {
          const next = step + 1;
          if (next === 2) {
            progressRef.current = 0;
            setProgress(0);
          } else {
            progressRef.current = 1;
            setProgress(1);
          }
          setStep(next);
        }, STEP_PAUSE_MS);
      }
    };

    if (isPlaying || startProgress === 0) {
      rafRef.current = requestAnimationFrame(tick);
    }

    return clearTimers;
  }, [step, isPlaying, mode, drFailed, sourceRouter]);

  const getRole = (id: RouterId): RouterRole => {
    if (mode === 'problem') return 'Peer';
    if (drFailed && id === 'R1') return 'Offline';
    if (id === activeDr) return 'DR';
    if (id === activeBdr) return 'BDR';
    return 'DROther';
  };

  // Compute active animated packets for current mode & step
  const getFlights = (): PacketFlight[] => {
    if (step !== 1 && step !== 2) return [];

    if (mode === 'problem') {
      const others = ROUTERS.map((r) => r.id).filter((id) => id !== sourceRouter);
      if (step === 1) {
        return others.map((to) => ({
          id: `p1-${sourceRouter}-${to}`,
          from: sourceRouter,
          to,
          label: 'LSA',
          color: '#e11d48',
        }));
      }
      // Step 2: every neighbor re-floods to its other peers (no split-horizon)
      const floods: PacketFlight[] = [];
      others.forEach((sender) => {
        ROUTERS.map((r) => r.id)
          .filter((id) => id !== sender && id !== sourceRouter)
          .forEach((target) => {
            floods.push({
              id: `p2-${sender}-${target}`,
              from: sender,
              to: target,
              label: 'DUP',
              color: '#e11d48',
            });
          });
      });
      return floods;
    }

    // Solution mode: 2-step multicast relay
    if (step === 1) {
      const targets: RouterId[] = activeBdr ? [activeDr, activeBdr] : [activeDr];
      return targets.map((to) => ({
        id: `s1-${sourceRouter}-${to}`,
        from: sourceRouter,
        to,
        label: '224.0.0.6',
        color: '#4f46e5',
      }));
    }

    const recipients = ROUTERS.map((r) => r.id).filter(
      (id) => id !== activeDr && !(drFailed && id === 'R1')
    );
    return recipients.map((to) => ({
      id: `s2-${activeDr}-${to}`,
      from: activeDr,
      to,
      label: '224.0.0.5',
      color: '#0284c7',
    }));
  };

  const flights = getFlights();

  const getPacketCoords = (flight: PacketFlight, p: number) => {
    const start = ROUTER_MAP[flight.from];
    const end = ROUTER_MAP[flight.to];
    if (p <= 0.45) {
      const t = easeInOutCubic(p / 0.45);
      return {
        x: lerp(start.x, SWITCH_POS.x, t),
        y: lerp(start.y, SWITCH_POS.y, t),
      };
    }
    if (p <= 0.55) {
      return { x: SWITCH_POS.x, y: SWITCH_POS.y };
    }
    const t = easeInOutCubic((p - 0.55) / 0.45);
    return {
      x: lerp(SWITCH_POS.x, end.x, t),
      y: lerp(SWITCH_POS.y, end.y, t),
    };
  };

  // Live metrics
  const fullAdjacencies = mode === 'problem' ? 10 : drFailed ? 3 : 7;
  const twoWayAdjacencies = mode === 'problem' ? 0 : 3;
  const lsaCount =
    mode === 'problem'
      ? step === 0
        ? 0
        : step === 1
          ? 4
          : 16
      : step === 0
        ? 0
        : step === 1
          ? 1
          : 2;

  const activeMulticast =
    mode === 'problem'
      ? step === 0
        ? 'Flood Mesh'
        : 'Duplicate Storm'
      : step === 1
        ? '224.0.0.6 (DR/BDR)'
        : step === 2
          ? '224.0.0.5 (All OSPF)'
          : step === 3
            ? 'Synced'
            : 'Ready';

  // Single 1-line dynamic caption (<15 words)
  const getCaption = (): string => {
    if (mode === 'problem') {
      if (step === 0) return 'Full mesh: all 5 routers form 10 FULL adjacencies on one LAN.';
      if (step === 1) return `${sourceRouter} floods a new LSA to all 4 neighbors at once.`;
      if (step === 2) return 'No split-horizon: every neighbor re-floods duplicate LSAs back across the LAN.';
      return 'Result: 16 redundant LSAs flood the segment and waste router CPU.';
    }
    if (step === 0) {
      return drFailed
        ? 'R1 offline: BDR (R2) immediately promotes to DR for redundancy.'
        : 'DR & BDR elected: DROthers stay 2-WAY with peers, FULL with DR/BDR.';
    }
    if (step === 1) {
      return drFailed
        ? `${sourceRouter} sends LSA to 224.0.0.6 — promoted DR (R2) receives it.`
        : `${sourceRouter} sends LSA to 224.0.0.6 — only DR and BDR listen.`;
    }
    if (step === 2) {
      return `${activeDr} (DR) relays LSA to 224.0.0.5 — all OSPF routers receive it.`;
    }
    return 'Synced in 2 multicast hops with zero duplicate LSA flooding.';
  };

  const isSyncedRouter = (id: RouterId): boolean => {
    if (drFailed && id === 'R1') return false;
    if (step === 3) return true;
    if (step === 1 && id === sourceRouter) return true;
    if (mode === 'solution' && step === 2 && (id === activeDr || id === activeBdr || id === sourceRouter)) {
      return true;
    }
    return false;
  };

  return (
    <div className="w-full space-y-4">
      {/* Top Bar: Mode Switcher + DR Failover */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold tracking-wide text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              BMA OSPF
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => handleModeChange('problem')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'problem'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                Without DR/BDR
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('solution')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'solution'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                With DR/BDR
              </button>
            </div>
          </div>

          {mode === 'solution' && (
            <button
              type="button"
              onClick={handleToggleDrFail}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                drFailed
                  ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-500/70 dark:bg-amber-950/50 dark:text-amber-200'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {drFailed ? 'Restore R1 (DR)' : 'Simulate DR Failure'}
            </button>
          )}
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {/* Live Metrics Strip */}
        <div className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          <div className="px-3 py-2.5 text-center">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
              FULL / 2-WAY
            </div>
            <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">
              <span className={mode === 'problem' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}>
                {fullAdjacencies} FULL
              </span>
              <span className="mx-1 text-slate-400">/</span>
              <span className="text-slate-700 dark:text-slate-300">{twoWayAdjacencies} 2-WAY</span>
            </div>
          </div>
          <div className="px-3 py-2.5 text-center">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
              LSA Updates
            </div>
            <div
              className={`mt-0.5 text-sm font-bold ${
                mode === 'problem' && lsaCount > 4
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {lsaCount} {mode === 'problem' ? 'flooded' : 'multicast'}
            </div>
          </div>
          <div className="px-3 py-2.5 text-center">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Channel
            </div>
            <div
              className={`mt-0.5 text-sm font-bold ${
                step === 1 && mode === 'solution'
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : step === 2 && mode === 'solution'
                    ? 'text-sky-600 dark:text-sky-400'
                    : mode === 'problem' && step >= 2
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {activeMulticast}
            </div>
          </div>
        </div>

        {/* SVG Canvas */}
        <div className="w-full overflow-x-auto bg-slate-50/70 p-3 dark:bg-slate-950/60">
          <div className="min-w-[600px]">
            <svg
              viewBox="0 0 640 364"
              className="h-auto w-full select-none"
              role="img"
              aria-label="OSPF DR and BDR Election and Multicast Relay Diagram"
            >
              {/* Logical Adjacency Overlay Links */}
              {ALL_PAIRS.map(([aId, bId]) => {
                const a = ROUTER_MAP[aId];
                const b = ROUTER_MAP[bId];
                const aOff = drFailed && aId === 'R1';
                const bOff = drFailed && bId === 'R1';
                if (aOff || bOff) return null;

                const isDrOrBdrPair =
                  mode === 'problem' ||
                  aId === activeDr ||
                  bId === activeDr ||
                  aId === activeBdr ||
                  bId === activeBdr;

                const isFlooding = mode === 'problem' && (step === 2 || step === 3);

                return (
                  <line
                    key={`adj-${aId}-${bId}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={
                      isFlooding
                        ? '#e11d48'
                        : mode === 'problem'
                          ? '#fda4af'
                          : isDrOrBdrPair
                            ? '#10b981'
                            : '#94a3b8'
                    }
                    strokeWidth={isFlooding ? 2 : isDrOrBdrPair ? 1.5 : 1.25}
                    strokeDasharray={isDrOrBdrPair ? undefined : '5 5'}
                    strokeOpacity={isFlooding ? 0.55 : isDrOrBdrPair ? 0.35 : 0.45}
                  />
                );
              })}

              {/* Physical Ethernet Links to Central BMA Switch */}
              {ROUTERS.map((r) => {
                const offline = drFailed && r.id === 'R1';
                return (
                  <line
                    key={`phys-${r.id}`}
                    x1={r.x}
                    y1={r.y}
                    x2={SWITCH_POS.x}
                    y2={SWITCH_POS.y}
                    stroke={offline ? '#cbd5e1' : '#64748b'}
                    strokeWidth={offline ? 1.5 : 2.25}
                    strokeDasharray={offline ? '4 4' : undefined}
                    strokeOpacity={offline ? 0.4 : 0.55}
                  />
                );
              })}

              {/* Central BMA Ethernet Switch */}
              <g transform={`translate(${SWITCH_POS.x - 54}, ${SWITCH_POS.y - 24})`}>
                <rect
                  width="108"
                  height="48"
                  rx="10"
                  className={
                    mode === 'problem' && step >= 2
                      ? 'fill-rose-50 stroke-rose-500 dark:fill-rose-950/80 dark:stroke-rose-400'
                      : 'fill-white stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-600'
                  }
                  strokeWidth="2"
                />
                <text
                  x="54"
                  y="21"
                  textAnchor="middle"
                  className="fill-slate-900 text-[11px] font-bold dark:fill-slate-100"
                >
                  BMA Switch
                </text>
                <text
                  x="54"
                  y="36"
                  textAnchor="middle"
                  className="fill-slate-600 text-[10px] font-medium dark:fill-slate-300"
                >
                  10.0.0.0/24
                </text>
              </g>

              {/* Animated Packets */}
              {flights.map((flight) => {
                const pos = getPacketCoords(flight, progress);
                return (
                  <g key={flight.id} transform={`translate(${pos.x}, ${pos.y})`}>
                    <rect
                      x={flight.label.length > 4 ? -34 : -19}
                      y="-11"
                      width={flight.label.length > 4 ? 68 : 38}
                      height="22"
                      rx="11"
                      fill={flight.color}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill="#ffffff"
                      className="text-[10px] font-bold"
                    >
                      {flight.label}
                    </text>
                  </g>
                );
              })}

              {/* Router Nodes */}
              {ROUTERS.map((r) => {
                const role = getRole(r.id);
                const isSource = r.id === sourceRouter;
                const canSelectSource = DROTHER_IDS.includes(r.id);
                const synced = isSyncedRouter(r.id);

                const borderClass =
                  role === 'Offline'
                    ? 'stroke-rose-400 fill-slate-100 dark:fill-slate-900/60 dark:stroke-rose-500/60'
                    : role === 'DR'
                      ? 'stroke-indigo-600 fill-indigo-50 dark:fill-indigo-950/70 dark:stroke-indigo-400'
                      : role === 'BDR'
                        ? 'stroke-amber-500 fill-amber-50 dark:fill-amber-950/60 dark:stroke-amber-400'
                        : isSource
                          ? 'stroke-sky-600 fill-sky-50 dark:fill-sky-950/60 dark:stroke-sky-400'
                          : 'stroke-slate-400 fill-white dark:fill-slate-900 dark:stroke-slate-600';

                const badgeFill =
                  role === 'Offline'
                    ? '#e11d48'
                    : role === 'DR'
                      ? '#4f46e5'
                      : role === 'BDR'
                        ? '#d97706'
                        : role === 'DROther'
                          ? '#475569'
                          : '#e11d48';

                return (
                  <g
                    key={r.id}
                    transform={`translate(${r.x - 42}, ${r.y - 26})`}
                    onClick={() => canSelectSource && handleSelectSource(r.id)}
                    className={canSelectSource ? 'cursor-pointer' : undefined}
                  >
                    <rect
                      width="84"
                      height="52"
                      rx="10"
                      className={borderClass}
                      strokeWidth={isSource || role === 'DR' ? 2.5 : 2}
                    />
                    {/* Role Pill */}
                    <rect x="14" y="-11" width="56" height="18" rx="9" fill={badgeFill} />
                    <text
                      x="42"
                      y="1"
                      textAnchor="middle"
                      fill="#ffffff"
                      className="text-[9.5px] font-bold tracking-wide"
                    >
                      {role}
                    </text>

                    {/* Router ID + IP */}
                    <text
                      x="42"
                      y="25"
                      textAnchor="middle"
                      className="fill-slate-900 text-[13px] font-bold dark:fill-slate-100"
                    >
                      {r.id}
                    </text>
                    <text
                      x="42"
                      y="41"
                      textAnchor="middle"
                      className="fill-slate-700 text-[10px] font-semibold dark:fill-slate-300"
                    >
                      {isSource ? 'Source' : synced ? 'Synced' : `10.0.0${r.ip}`}
                    </text>
                  </g>
                );
              })}

              {/* Compact SVG Legend */}
              <g transform="translate(16, 12)">
                <line x1="0" y1="6" x2="18" y2="6" stroke="#10b981" strokeWidth="2" />
                <text x="24" y="10" className="fill-slate-700 text-[10.5px] font-semibold dark:fill-slate-300">
                  FULL
                </text>
                <line
                  x1="64"
                  y1="6"
                  x2="82"
                  y2="6"
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <text x="88" y="10" className="fill-slate-700 text-[10.5px] font-semibold dark:fill-slate-300">
                  2-WAY
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Controls + Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-3.5 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePlayPause}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
            >
              {isPlaying ? 'Pause' : step === 3 ? 'Replay' : 'Play'}
            </button>
            <button
              type="button"
              onClick={advanceStep}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Step ({step}/3)
            </button>
            <button
              type="button"
              onClick={resetStage}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Reset
            </button>
          </div>

          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {getCaption()}
          </p>
        </div>
      </div>

      {/* Synced Multicast & Adjacency Reference Table */}
      <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[520px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
            <tr>
              <th className="px-4 py-2.5">Role</th>
              <th className="px-4 py-2.5">Listens On</th>
              <th className="px-4 py-2.5">To DR / BDR</th>
              <th className="px-4 py-2.5">To DROther</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-slate-800 dark:divide-slate-800 dark:text-slate-200">
            <tr
              className={
                mode === 'solution' && step === 2
                  ? 'bg-sky-50/80 dark:bg-sky-950/30'
                  : undefined
              }
            >
              <td className="px-4 py-2.5 font-bold text-indigo-700 dark:text-indigo-400">DR ({activeDr})</td>
              <td className="px-4 py-2.5 font-mono font-semibold">224.0.0.5, 224.0.0.6</td>
              <td className="px-4 py-2.5 font-semibold text-emerald-700 dark:text-emerald-400">FULL</td>
              <td className="px-4 py-2.5 font-semibold text-emerald-700 dark:text-emerald-400">FULL</td>
            </tr>
            <tr
              className={
                mode === 'solution' && step === 1
                  ? 'bg-indigo-50/80 dark:bg-indigo-950/30'
                  : undefined
              }
            >
              <td className="px-4 py-2.5 font-bold text-amber-700 dark:text-amber-400">
                BDR ({activeBdr ?? 'None'})
              </td>
              <td className="px-4 py-2.5 font-mono font-semibold">224.0.0.5, 224.0.0.6</td>
              <td className="px-4 py-2.5 font-semibold text-emerald-700 dark:text-emerald-400">FULL</td>
              <td className="px-4 py-2.5 font-semibold text-emerald-700 dark:text-emerald-400">FULL</td>
            </tr>
            <tr
              className={
                mode === 'solution' && step === 1
                  ? 'bg-slate-50 dark:bg-slate-800/40'
                  : undefined
              }
            >
              <td className="px-4 py-2.5 font-bold text-slate-700 dark:text-slate-300">
                DROther (R3–R5)
              </td>
              <td className="px-4 py-2.5 font-mono font-semibold">224.0.0.5 only</td>
              <td className="px-4 py-2.5 font-semibold text-emerald-700 dark:text-emerald-400">FULL</td>
              <td className="px-4 py-2.5 font-semibold text-slate-600 dark:text-slate-400">2-WAY</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}