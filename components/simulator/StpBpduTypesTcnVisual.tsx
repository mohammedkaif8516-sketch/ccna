'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type BpduMode = 'config' | 'tcn';
type Phase = 'idle' | 'tcn-up' | 'root-ack' | 'flood-down' | 'reconverge';
type DisableScope = 'global' | 'port';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export default function StpBpduTypesTcnVisual() {
  const [bpduMode, setBpduMode] = useState<BpduMode>('tcn');
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [disableScope, setDisableScope] = useState<DisableScope>('global');
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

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

  const runFlow = useCallback(
    (mode: BpduMode, onComplete?: () => void) => {
      clearTimers();
      setProgress(0);

      if (mode === 'config') {
        setPhase('flood-down');
        animateSegment(1500, () => {
          setPhase('reconverge');
          timerRef.current = setTimeout(() => {
            if (onComplete) onComplete();
          }, 1400);
        });
        return;
      }

      // TCN Flow: SW3 (change) -> Root (Flag=0) -> Root flips Flag=1 -> Floods all DPs
      setPhase('tcn-up');
      animateSegment(1500, () => {
        setPhase('root-ack');
        timerRef.current = setTimeout(() => {
          setPhase('flood-down');
          setProgress(0);
          animateSegment(1500, () => {
            setPhase('reconverge');
            timerRef.current = setTimeout(() => {
              if (onComplete) onComplete();
            }, 1500);
          });
        }, 1200);
      });
    },
    [animateSegment, clearTimers]
  );

  useEffect(() => {
    if (!autoPlay) return;
    runFlow(bpduMode, () => {
      setBpduMode((prev) => (prev === 'tcn' ? 'config' : 'tcn'));
    });
    return () => clearTimers();
  }, [autoPlay, bpduMode, runFlow, clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleModeToggle = (next: BpduMode) => {
    clearTimers();
    setAutoPlay(false);
    setBpduMode(next);
    setPhase('idle');
    setProgress(0);
  };

  const handleStep = () => {
    clearTimers();
    setAutoPlay(false);
    if (bpduMode === 'config') {
      const order: Phase[] = ['idle', 'flood-down', 'reconverge'];
      const next = order[(order.indexOf(phase) + 1) % order.length];
      setPhase(next);
      setProgress(next === 'flood-down' ? 0.55 : 1);
      return;
    }
    const order: Phase[] = ['idle', 'tcn-up', 'root-ack', 'flood-down', 'reconverge'];
    const next = order[(order.indexOf(phase) + 1) % order.length];
    setPhase(next);
    setProgress(next === 'tcn-up' || next === 'flood-down' ? 0.55 : 1);
  };

  const handleReset = () => {
    clearTimers();
    setAutoPlay(false);
    setPhase('idle');
    setProgress(0);
  };

  // Coordinates: Root SW1 (340, 62), SW2 (145, 210), SW3 (535, 210)
  const tcnUpX = lerp(505, 370, progress);
  const tcnUpY = lerp(188, 86, progress);

  const leftDownX = lerp(310, 175, progress);
  const leftDownY = lerp(86, 188, progress);

  const rightDownX = lerp(370, 505, progress);
  const rightDownY = lerp(86, 188, progress);

  const getCaption = () => {
    if (bpduMode === 'config') {
      if (phase === 'idle') return 'Configuration BPDU: Root Bridge sends Superior BPDUs every 2s to maintain STP.';
      if (phase === 'flood-down') return 'Root Bridge (Lowest BID) floods Superior Configuration BPDUs out all DPs.';
      return 'All switches stay synced; Inferior BPDUs (higher BID) are ignored.';
    }
    if (phase === 'idle') return 'Topology change on SW3: normal 2s BPDUs do not announce changes — TCN BPDU is sent.';
    if (phase === 'tcn-up') return 'SW3 sends TCN BPDU (Flag = 0) up its Root Port toward the Root Bridge.';
    if (phase === 'root-ack') return 'Root Bridge receives TCN, sets Flag = 1 (ACK) to notify the entire topology.';
    if (phase === 'flood-down') return 'Root Bridge floods acknowledged TCN (Flag = 1) out all Designated Ports.';
    return 'All switches receive TCN (Flag = 1) and restart the STP process.';
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">BPDU Types: Config vs TCN</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            Flag 0 → 1
          </span>
        </div>

        {/* Mode Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('config')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              bpduMode === 'config'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            1. Config BPDU (2s)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('tcn')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              bpduMode === 'tcn'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            2. TCN BPDU (Change)
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              runFlow(bpduMode);
            }}
            className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100"
          >
            {bpduMode === 'tcn' ? 'Trigger Link Change on SW3' : 'Send 2s Config BPDU'}
          </button>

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
            viewBox="0 0 680 265"
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="Configuration BPDU and TCN BPDU flow with Flag 0 to Flag 1"
          >
            {/* Links */}
            <line
              x1="310"
              y1="86"
              x2="175"
              y2="188"
              stroke={phase === 'flood-down' ? '#10b981' : '#94a3b8'}
              strokeWidth={phase === 'flood-down' ? 3 : 2}
            />
            <line
              x1="370"
              y1="86"
              x2="505"
              y2="188"
              stroke={phase === 'tcn-up' ? '#f59e0b' : phase === 'flood-down' ? '#10b981' : '#94a3b8'}
              strokeWidth={phase === 'tcn-up' || phase === 'flood-down' ? 3 : 2}
            />

            {/* Port Role Badges */}
            <text x="276" y="102" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#059669">DP</text>
            <text x="394" y="102" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#059669">DP</text>
            <text x="190" y="172" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#4f46e5">RP</text>
            <text x="478" y="172" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#4f46e5">RP</text>

            {/* Root Bridge SW1 */}
            <g>
              <rect
                x="265"
                y="34"
                width="150"
                height="54"
                rx="12"
                fill="#0f172a"
                stroke={phase === 'root-ack' ? '#10b981' : '#4f46e5'}
                strokeWidth="2.4"
              />
              <text x="340" y="57" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f8fafc">
                SW1 (Root Bridge)
              </text>
              <text x="340" y="74" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#38bdf8">
                {phase === 'root-ack' ? 'ACK: FLAG 0 → 1' : 'Lowest Bridge-ID'}
              </text>
            </g>

            {/* SW2 */}
            <g>
              <rect
                x="85"
                y="186"
                width="120"
                height="52"
                rx="10"
                fill="#ffffff"
                stroke={phase === 'reconverge' ? '#10b981' : '#64748b'}
                strokeWidth="2"
              />
              <text x="145" y="209" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                SW2
              </text>
              <text x="145" y="225" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#64748b">
                {phase === 'reconverge' && bpduMode === 'tcn' ? 'Restarting STP' : 'Non-Root'}
              </text>
            </g>

            {/* SW3 (Change Origin) */}
            <g>
              <rect
                x="475"
                y="186"
                width="120"
                height="52"
                rx="10"
                fill="#ffffff"
                stroke={bpduMode === 'tcn' && phase !== 'idle' ? '#f59e0b' : '#64748b'}
                strokeWidth="2"
              />
              <text x="535" y="209" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                SW3
              </text>
              <text x="535" y="225" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={bpduMode === 'tcn' ? '#d97706' : '#64748b'}>
                {bpduMode === 'tcn' ? 'Topology Change!' : 'Non-Root'}
              </text>
            </g>

            {/* TCN Upward Packet (Flag = 0) */}
            {bpduMode === 'tcn' && phase === 'tcn-up' && (
              <g transform={`translate(${tcnUpX}, ${tcnUpY})`}>
                <rect x="-44" y="-14" width="88" height="26" rx="7" fill="#f59e0b" />
                <text y="3" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="800" fill="#ffffff">
                  TCN Flag=0
                </text>
              </g>
            )}

            {/* Downward Flood Packets (Config BPDU or TCN Flag=1) */}
            {phase === 'flood-down' && (
              <>
                <g transform={`translate(${leftDownX}, ${leftDownY})`}>
                  <rect x="-46" y="-14" width="92" height="26" rx="7" fill="#10b981" />
                  <text y="3" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="800" fill="#ffffff">
                    {bpduMode === 'tcn' ? 'TCN Flag=1' : 'Superior BPDU'}
                  </text>
                </g>
                <g transform={`translate(${rightDownX}, ${rightDownY})`}>
                  <rect x="-46" y="-14" width="92" height="26" rx="7" fill="#10b981" />
                  <text y="3" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="800" fill="#ffffff">
                    {bpduMode === 'tcn' ? 'TCN Flag=1' : 'Superior BPDU'}
                  </text>
                </g>
              </>
            )}
          </svg>
        </div>

        {/* Disabling STP CLI Switcher */}
        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <span className="text-[11px] font-sans font-semibold text-slate-400">
              Disabling STP (CLI Reference)
            </span>
            <div className="inline-flex rounded-md bg-slate-900 p-0.5 text-[10px]">
              <button
                type="button"
                onClick={() => setDisableScope('global')}
                className={`rounded px-2 py-0.5 font-semibold ${
                  disableScope === 'global' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Globally per VLAN
              </button>
              <button
                type="button"
                onClick={() => setDisableScope('port')}
                className={`rounded px-2 py-0.5 font-semibold ${
                  disableScope === 'port' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Per Switchport
              </button>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            {disableScope === 'global' ? (
              <div className="min-w-[460px] space-y-1 text-emerald-400">
                <div>(conf)# no spanning-tree vlan 1-4094       <span className="text-slate-500">! All VLANs</span></div>
                <div>(conf)# no spanning-tree vlan 10,20,30-40 <span className="text-slate-500">! Range</span></div>
                <div>(conf)# no spanning-tree vlan 10           <span className="text-slate-500">! Single VLAN</span></div>
              </div>
            ) : (
              <div className="min-w-[460px] space-y-1 text-sky-400">
                <div>(conf)# interface f0/0</div>
                <div>(conf-if)# no spanning-tree vlan 1-4094</div>
                <div>(conf-if)# no sh  |  exit</div>
              </div>
            )}
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                phase === 'tcn-up'
                  ? 'bg-amber-500'
                  : phase === 'flood-down' || phase === 'reconverge'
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
