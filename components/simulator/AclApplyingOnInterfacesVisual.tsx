'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type ApplyMode = 'unapplied' | 'applied';
type AclDir = 'in' | 'out';
type FlowDir = 'lan-to-wan' | 'wan-to-lan';
type Phase = 'idle' | 'approach' | 'check' | 'blocked' | 'forward' | 'done';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export default function AclApplyingOnInterfacesVisual() {
  const [applyMode, setApplyMode] = useState<ApplyMode>('applied');
  const [aclDir, setAclDir] = useState<AclDir>('in');
  const [flowDir, setFlowDir] = useState<FlowDir>('lan-to-wan');
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [tourIdx, setTourIdx] = useState<number>(0);

  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    rafRef.current = null;
    timerRef.current = null;
  }, []);

  const animateSegment = useCallback((durationMs: number, onDone: () => void) => {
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
  }, []);

  const runPacket = useCallback(
    (flow: FlowDir, mode: ApplyMode, dir: AclDir, onComplete?: () => void) => {
      clearTimers();
      setFlowDir(flow);
      setPhase('approach');
      setProgress(0);

      // ACL 10 denies this test packet when it hits the interface in the matching direction
      const hitsAcl =
        mode === 'applied' &&
        ((flow === 'lan-to-wan' && dir === 'in') || (flow === 'wan-to-lan' && dir === 'out'));

      animateSegment(1400, () => {
        setPhase('check');
        timerRef.current = setTimeout(() => {
          if (hitsAcl) {
            setPhase('blocked');
            timerRef.current = setTimeout(() => {
              if (onComplete) onComplete();
            }, 1400);
          } else {
            setPhase('forward');
            setProgress(0);
            animateSegment(1400, () => {
              setPhase('done');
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
    const steps: Array<{ dir: AclDir; flow: FlowDir }> = [
      { dir: 'in', flow: 'lan-to-wan' },
      { dir: 'in', flow: 'wan-to-lan' },
      { dir: 'out', flow: 'wan-to-lan' },
      { dir: 'out', flow: 'lan-to-wan' },
    ];
    const current = steps[tourIdx % steps.length];
    setAclDir(current.dir);
    runPacket(current.flow, applyMode, current.dir, () => {
      setTourIdx((prev) => (prev + 1) % steps.length);
    });
    return () => clearTimers();
  }, [autoPlay, tourIdx, applyMode, runPacket, clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleApplyMode = (next: ApplyMode) => {
    clearTimers();
    setAutoPlay(false);
    setApplyMode(next);
    setPhase('idle');
    setProgress(0);
  };

  const handleDirChange = (next: AclDir) => {
    clearTimers();
    setAutoPlay(false);
    setAclDir(next);
    setPhase('idle');
    setProgress(0);
  };

  const handleStep = () => {
    setAutoPlay(false);
    const nextFlow: FlowDir = flowDir === 'lan-to-wan' ? 'wan-to-lan' : 'lan-to-wan';
    runPacket(nextFlow, applyMode, aclDir);
  };

  const handleReset = () => {
    clearTimers();
    setAutoPlay(false);
    setPhase('idle');
    setProgress(0);
  };

  // Coordinates: LAN PC (95, 130) <-> f0/0 (275, 130) [Router 275..405] f0/1 (405, 130) <-> WAN Server (585, 130)
  const startX = flowDir === 'lan-to-wan' ? 140 : 540;
  const gateX = 275; // f0/0 interface
  const endX = flowDir === 'lan-to-wan' ? 540 : 140;

  let pktX = startX;
  if (phase === 'approach') {
    pktX = lerp(startX, gateX, progress);
  } else if (phase === 'check' || phase === 'blocked') {
    pktX = gateX;
  } else if (phase === 'forward') {
    pktX = lerp(gateX, endX, progress);
  } else if (phase === 'done') {
    pktX = endX;
  }

  const hitsAcl =
    applyMode === 'applied' &&
    ((flowDir === 'lan-to-wan' && aclDir === 'in') ||
      (flowDir === 'wan-to-lan' && aclDir === 'out'));

  const getCaption = () => {
    if (applyMode === 'unapplied') {
      return phase === 'done'
        ? 'Problem: ACL 10 exists in config, but is not applied to f0/0 — packet passed!'
        : 'ACL 10 is configured but not bound to any interface with ip access-group.';
    }
    if (phase === 'idle') {
      return aclDir === 'in'
        ? 'Inbound (in) on f0/0: filters traffic entering the router from the LAN.'
        : 'Outbound (out) on f0/0: filters traffic leaving the router toward the LAN.';
    }
    if (phase === 'approach') {
      return flowDir === 'lan-to-wan'
        ? 'Packet travels LAN → Router (entering interface f0/0).'
        : 'Packet travels WAN → Router → leaving interface f0/0 toward LAN.';
    }
    if (phase === 'check') {
      return hitsAcl
        ? `Packet hits ACL 10 (${aclDir}) on f0/0 — evaluating rules...`
        : `Direction mismatch: ACL 10 is "${aclDir}", so this packet bypasses it.`;
    }
    if (phase === 'blocked') {
      return `Blocked by ACL 10 (${aclDir}) on f0/0.`;
    }
    return `Forwarded: packet ${flowDir === 'lan-to-wan' ? 'entered' : 'exited'} f0/0 without hitting "${aclDir}" ACL.`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Applying ACL on Interfaces</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            in / out
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleApplyMode('unapplied')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              applyMode === 'unapplied'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Not Applied (Problem)
          </button>
          <button
            type="button"
            onClick={() => handleApplyMode('applied')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              applyMode === 'applied'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Applied on f0/0 (Fix)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {applyMode === 'applied' && (
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-0.5 text-xs font-mono mr-1">
                <button
                  type="button"
                  onClick={() => handleDirChange('in')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    aclDir === 'in'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  f0/0: in
                </button>
                <button
                  type="button"
                  onClick={() => handleDirChange('out')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    aclDir === 'out'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  f0/0: out
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                runPacket('lan-to-wan', applyMode, aclDir);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 text-xs font-mono font-medium hover:border-indigo-400"
            >
              Send LAN → WAN
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                runPacket('wan-to-lan', applyMode, aclDir);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-2.5 py-1.5 text-xs font-mono font-medium hover:border-indigo-400"
            >
              Send WAN → LAN
            </button>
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
              {autoPlay ? 'Pause' : 'Play'}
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
            viewBox="0 0 680 230"
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="ACL inbound and outbound filtering on router interface f0/0"
          >
            {/* Main Link */}
            <line x1="140" y1="120" x2="540" y2="120" stroke="#94a3b8" strokeWidth="3" />

            {/* LAN PC */}
            <g>
              <rect x="44" y="88" width="96" height="64" rx="10" fill="#ffffff" stroke="#64748b" strokeWidth="1.8" />
              <text x="92" y="114" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
                LAN Host
              </text>
              <text x="92" y="132" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#64748b">
                192.168.10.5
              </text>
            </g>

            {/* WAN Server */}
            <g>
              <rect x="540" y="88" width="96" height="64" rx="10" fill="#ffffff" stroke="#64748b" strokeWidth="1.8" />
              <text x="588" y="114" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
                WAN Server
              </text>
              <text x="588" y="132" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#64748b">
                10.0.0.50
              </text>
            </g>

            {/* Router Box */}
            <g>
              <rect x="275" y="74" width="130" height="92" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="2" />
              <text x="340" y="114" textAnchor="middle" fontSize="13" fontWeight="700" fill="#f8fafc">
                ROUTER R1
              </text>
              <text x="340" y="132" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#94a3b8">
                ACL 10 (deny)
              </text>

              {/* Interface Labels */}
              <text x="260" y="106" textAnchor="end" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#4f46e5">
                f0/0
              </text>
              <text x="420" y="106" textAnchor="start" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#64748b">
                f0/1
              </text>
            </g>

            {/* ACL Gate Indicator on f0/0 */}
            {applyMode === 'applied' && (
              <g>
                <rect
                  x="269"
                  y="82"
                  width="12"
                  height="76"
                  rx="4"
                  fill={phase === 'blocked' ? '#f43f5e' : '#4f46e5'}
                  className="transition-colors duration-500"
                />
                {/* Direction Arrow Badge */}
                <rect
                  x="220"
                  y="176"
                  width="110"
                  height="26"
                  rx="6"
                  fill={phase === 'blocked' ? '#ffe4e6' : '#eef2ff'}
                  stroke={phase === 'blocked' ? '#f43f5e' : '#6366f1'}
                  strokeWidth="1.2"
                />
                <text
                  x="275"
                  y="193"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontFamily="monospace"
                  fontWeight="700"
                  fill={phase === 'blocked' ? '#be123c' : '#4338ca'}
                >
                  {aclDir === 'in' ? 'ACL 10 → IN' : '← OUT ACL 10'}
                </text>
              </g>
            )}

            {applyMode === 'unapplied' && (
              <g>
                <rect
                  x="212"
                  y="176"
                  width="126"
                  height="26"
                  rx="6"
                  fill="#fef3c7"
                  stroke="#f59e0b"
                  strokeWidth="1.2"
                />
                <text
                  x="275"
                  y="193"
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="700"
                  fill="#b45309"
                >
                  f0/0: NO ACL BOUND
                </text>
              </g>
            )}

            {/* Moving Packet */}
            {phase !== 'idle' && (
              <g transform={`translate(${pktX}, 120)`}>
                <circle
                  r={phase === 'blocked' ? 14 : 11}
                  fill={
                    phase === 'blocked'
                      ? '#f43f5e'
                      : applyMode === 'unapplied' && phase === 'done'
                      ? '#f59e0b'
                      : '#10b981'
                  }
                />
                <text y="4" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">
                  {phase === 'blocked' ? '✕' : flowDir === 'lan-to-wan' ? '→' : '←'}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Live CLI Strip */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-200">
          <div className="min-w-[460px] flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-slate-400">(config)#</span> interface f0/0{' '}
              <span className="text-slate-500">|</span>{' '}
              <span className="text-slate-400">(config-if)#</span>{' '}
              {applyMode === 'applied' ? (
                <span className="text-emerald-400 font-bold">
                  ip access-group 10 {aclDir}
                </span>
              ) : (
                <span className="text-amber-400 italic">! ip access-group not configured</span>
              )}
            </div>
            <span className="text-[10px] text-slate-400">Step 1: Create • Step 2: Pick Intf • Step 3: Apply</span>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                phase === 'blocked'
                  ? 'bg-rose-500'
                  : applyMode === 'unapplied'
                  ? 'bg-amber-500'
                  : phase === 'done'
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
