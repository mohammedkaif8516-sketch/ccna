'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type ConfigMode = 'missing-intf' | 'complete';
type Variant = 'static' | 'overload';
type Phase = 'idle' | 'step1' | 'step2' | 'step3' | 'to-router' | 'translating' | 'to-wan' | 'done';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export default function NatStaticConfigurationVisual() {
  const [configMode, setConfigMode] = useState<ConfigMode>('complete');
  const [variant, setVariant] = useState<Variant>('static');
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState<number>(0);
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

  const runSequence = useCallback(
    (mode: ConfigMode, onComplete?: () => void) => {
      clearTimers();
      setPhase('step1');
      setProgress(0);

      timerRef.current = setTimeout(() => {
        setPhase('step2');
        timerRef.current = setTimeout(() => {
          setPhase('step3');
          timerRef.current = setTimeout(() => {
            setPhase('to-router');
            setProgress(0);
            animateSegment(1300, () => {
              setPhase('translating');
              timerRef.current = setTimeout(() => {
                setPhase('to-wan');
                setProgress(0);
                animateSegment(1300, () => {
                  setPhase('done');
                  timerRef.current = setTimeout(() => {
                    if (onComplete) onComplete();
                  }, 1500);
                });
              }, 1100);
            });
          }, 1100);
        }, 1100);
      }, 1100);
    },
    [animateSegment, clearTimers]
  );

  useEffect(() => {
    if (!autoPlay) return;
    runSequence(configMode, () => {
      setConfigMode((prev) => (prev === 'complete' ? 'missing-intf' : 'complete'));
    });
    return () => clearTimers();
  }, [autoPlay, configMode, variant, runSequence, clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleModeToggle = (next: ConfigMode) => {
    clearTimers();
    setAutoPlay(false);
    setConfigMode(next);
    setPhase('idle');
    setProgress(0);
  };

  const handleStep = () => {
    clearTimers();
    setAutoPlay(false);
    const order: Phase[] = ['idle', 'step1', 'step2', 'step3', 'to-router', 'translating', 'to-wan', 'done'];
    const idx = order.indexOf(phase);
    const next = order[(idx + 1) % order.length];
    setPhase(next);
    setProgress(next === 'to-router' || next === 'to-wan' ? 0.5 : 1);
  };

  const handleReset = () => {
    clearTimers();
    setAutoPlay(false);
    setPhase('idle');
    setProgress(0);
  };

  const pubIp = variant === 'static' ? '150.10.10.100' : '150.10.10.10';
  const translated = configMode === 'complete' && (phase === 'translating' || phase === 'to-wan' || phase === 'done');

  const pktX =
    phase === 'to-router'
      ? lerp(145, 290, progress)
      : phase === 'translating'
      ? 340
      : phase === 'to-wan'
      ? lerp(390, 535, progress)
      : phase === 'done'
      ? 535
      : 145;

  const showPacket = phase === 'to-router' || phase === 'translating' || phase === 'to-wan' || phase === 'done';

  const ruleCmd =
    variant === 'static'
      ? 'ip nat inside source static 192.168.1.1 150.10.10.100'
      : 'ip nat inside source static 192.168.1.1 150.10.10.10 overload';

  const getCaption = () => {
    if (phase === 'idle') {
      return configMode === 'missing-intf'
        ? 'Rule alone does nothing without ip nat inside / ip nat outside on interfaces.'
        : 'Static NAT needs 2 steps: define the 1:1 rule, then mark inside & outside interfaces.';
    }
    if (phase === 'step1') return `Step 1: Static rule configured (${ruleCmd}).`;
    if (phase === 'step2') {
      return configMode === 'missing-intf'
        ? 'Skipped: LAN interface f0/0 has no "ip nat inside".'
        : 'Step 2a: LAN interface f0/0 marked as "ip nat inside".';
    }
    if (phase === 'step3') {
      return configMode === 'missing-intf'
        ? 'Skipped: WAN interface f0/1 has no "ip nat outside".'
        : 'Step 2b: WAN interface f0/1 marked as "ip nat outside".';
    }
    if (phase === 'to-router') return 'Packet leaves LAN host (Src 192.168.1.1) toward R1 f0/0.';
    if (phase === 'translating') {
      return configMode === 'missing-intf'
        ? 'No translation! R1 ignores the static rule because interfaces are unmarked.'
        : variant === 'overload'
        ? `Translated 192.168.1.1:45000 → ${pubIp}:30100 (Static + PAT overload).`
        : `Translated 192.168.1.1 → ${pubIp} (Static 1:1).`;
    }
    if (configMode === 'missing-intf') {
      return 'Failed: private IP 192.168.1.1 exited WAN untranslated.';
    }
    return `Success: WAN sees ${pubIp}${variant === 'overload' ? ':30100' : ''}.`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Static NAT Configuration</span>
          <div className="inline-flex rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setVariant('static');
                setPhase('idle');
              }}
              className={`rounded px-2 py-0.5 font-semibold ${
                variant === 'static'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              1:1 Static
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setVariant('overload');
                setPhase('idle');
              }}
              className={`rounded px-2 py-0.5 font-semibold ${
                variant === 'overload'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              + overload
            </button>
          </div>
        </div>

        {/* Why Both Steps Matter Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('missing-intf')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              configMode === 'missing-intf'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Rule Only (Fails)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('complete')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              configMode === 'complete'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Rule + Interfaces (Works)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              runSequence(configMode);
            }}
            className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100"
          >
            Run Config & Test Packet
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
            viewBox="0 0 680 200"
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="Static NAT configuration on router interfaces"
          >
            <line x1="145" y1="100" x2="535" y2="100" stroke="#94a3b8" strokeWidth="3" />

            {/* LAN Host */}
            <g>
              <rect x="38" y="68" width="107" height="64" rx="10" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
              <text x="91" y="92" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                LAN Server
              </text>
              <text x="91" y="110" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#4f46e5">
                192.168.1.1
              </text>
            </g>

            {/* Router R1 */}
            <g>
              <rect
                x="290"
                y="62"
                width="100"
                height="76"
                rx="12"
                fill="#0f172a"
                stroke={phase === 'step1' || phase === 'translating' ? '#6366f1' : '#334155'}
                strokeWidth="2.2"
              />
              <text x="340" y="94" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f8fafc">
                R1 (NAT)
              </text>
              <text x="340" y="113" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#38bdf8">
                {variant === 'overload' ? 'Static + PAT' : 'Static 1:1'}
              </text>

              {/* Inside Badge */}
              <rect
                x="206"
                y="148"
                width="102"
                height="24"
                rx="6"
                fill={configMode === 'complete' ? '#eef2ff' : '#fff1f2'}
                stroke={configMode === 'complete' ? '#6366f1' : '#f43f5e'}
                strokeWidth="1.2"
              />
              <text
                x="257"
                y="164"
                textAnchor="middle"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
                fill={configMode === 'complete' ? '#4338ca' : '#be123c'}
              >
                {configMode === 'complete' ? 'f0/0: inside' : 'f0/0: unmarked'}
              </text>

              {/* Outside Badge */}
              <rect
                x="372"
                y="148"
                width="106"
                height="24"
                rx="6"
                fill={configMode === 'complete' ? '#ecfdf5' : '#fff1f2'}
                stroke={configMode === 'complete' ? '#10b981' : '#f43f5e'}
                strokeWidth="1.2"
              />
              <text
                x="425"
                y="164"
                textAnchor="middle"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
                fill={configMode === 'complete' ? '#047857' : '#be123c'}
              >
                {configMode === 'complete' ? 'f0/1: outside' : 'f0/1: unmarked'}
              </text>
            </g>

            {/* WAN */}
            <g>
              <rect x="535" y="68" width="107" height="64" rx="10" fill="#ffffff" stroke="#059669" strokeWidth="2" />
              <text x="588" y="92" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                WAN / ISP
              </text>
              <text x="588" y="110" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#64748b">
                Public Network
              </text>
            </g>

            {/* Moving Packet */}
            {showPacket && (
              <g transform={`translate(${pktX}, 100)`}>
                <rect
                  x="-54"
                  y="-34"
                  width="108"
                  height="22"
                  rx="6"
                  fill={
                    configMode === 'missing-intf' && (phase === 'to-wan' || phase === 'done')
                      ? '#f43f5e'
                      : translated
                      ? '#10b981'
                      : '#4f46e5'
                  }
                />
                <text y="-20" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#ffffff">
                  {translated
                    ? `${pubIp}${variant === 'overload' ? ':30100' : ''}`
                    : `192.168.1.1${variant === 'overload' ? ':45000' : ''}`}
                </text>
                <circle r="7" fill={translated ? '#10b981' : '#4f46e5'} />
              </g>
            )}
          </svg>
        </div>

        {/* Step-Synced CLI Config */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-300 space-y-1.5">
          <div className="min-w-[540px] space-y-1.5">
            <div
              className={`rounded px-2 py-1 transition-colors duration-500 ${
                phase === 'step1' ? 'bg-indigo-950/90 text-emerald-300 ring-1 ring-indigo-500' : ''
              }`}
            >
              <span className="text-slate-500">! Step 1: NAT Rule</span>
              <div>(conf)# {ruleCmd}</div>
            </div>

            <div
              className={`rounded px-2 py-1 transition-colors duration-500 ${
                configMode === 'missing-intf'
                  ? 'opacity-40 line-through text-rose-400'
                  : phase === 'step2'
                  ? 'bg-indigo-950/90 text-sky-300 ring-1 ring-indigo-500'
                  : ''
              }`}
            >
              <span className="text-slate-500">! Step 2a: LAN Interface</span>
              <div>(conf)# interface f0/0  |  (conf-if)# ip nat inside</div>
            </div>

            <div
              className={`rounded px-2 py-1 transition-colors duration-500 ${
                configMode === 'missing-intf'
                  ? 'opacity-40 line-through text-rose-400'
                  : phase === 'step3'
                  ? 'bg-emerald-950/90 text-emerald-300 ring-1 ring-emerald-500'
                  : ''
              }`}
            >
              <span className="text-slate-500">! Step 2b: WAN Interface</span>
              <div>(conf)# interface f0/1  |  (conf-if)# ip nat outside</div>
            </div>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                configMode === 'missing-intf' && phase !== 'idle'
                  ? 'bg-rose-500'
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
