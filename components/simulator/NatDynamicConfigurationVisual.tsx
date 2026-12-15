'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type PoolMode = 'dynamic' | 'overload';
type ConfigStep = 0 | 1 | 2 | 3 | 4;

interface LanHost {
  id: string;
  ip: string;
  port: number;
  inAcl: boolean;
}

const LAN_HOSTS: LanHost[] = [
  { id: 'h1', ip: '192.168.1.10', port: 45100, inAcl: true },
  { id: 'h2', ip: '192.168.1.11', port: 45200, inAcl: true },
  { id: 'h3', ip: '192.168.1.12', port: 45300, inAcl: true },
  { id: 'h4', ip: '192.168.2.5', port: 45400, inAcl: false },
];

const POOL_IPS = ['150.10.10.1', '150.10.10.2'];

const STEPS: Array<{ step: ConfigStep; title: string; cli: string[] }> = [
  {
    step: 1,
    title: '1. Public Pool',
    cli: ['(conf)# ip nat pool NAT_POOL 150.10.10.1 150.10.10.10 netmask 255.255.255.0'],
  },
  {
    step: 2,
    title: '2. Match ACL',
    cli: [
      '(conf)# ip access-list standard NAT_ACL',
      '(conf-std-nacl)# permit 192.168.1.0 0.0.0.255',
    ],
  },
  {
    step: 3,
    title: '3. Bind Rule',
    cli: ['(conf)# ip nat inside source list NAT_ACL pool NAT_POOL'],
  },
  {
    step: 4,
    title: '4. Interfaces',
    cli: [
      '(conf-if)# ip nat inside   ! LAN (f0/0)',
      '(conf-if)# ip nat outside  ! WAN (f0/1)',
    ],
  },
];

export default function NatDynamicConfigurationVisual() {
  const [poolMode, setPoolMode] = useState<PoolMode>('dynamic');
  const [activeStep, setActiveStep] = useState<ConfigStep>(4);
  const [sentCount, setSentCount] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    timerRef.current = setTimeout(() => {
      if (activeStep < 4) {
        setActiveStep((s) => (s + 1) as ConfigStep);
      } else if (sentCount < LAN_HOSTS.length) {
        setSentCount((c) => c + 1);
      } else {
        setPoolMode((m) => (m === 'dynamic' ? 'overload' : 'dynamic'));
        setSentCount(0);
      }
    }, 1700);
    return () => clearTimer();
  }, [autoPlay, activeStep, sentCount, poolMode, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleModeToggle = (next: PoolMode) => {
    clearTimer();
    setAutoPlay(false);
    setPoolMode(next);
    setSentCount(0);
  };

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    if (activeStep < 4) {
      setActiveStep((s) => (s + 1) as ConfigStep);
    } else if (sentCount < LAN_HOSTS.length) {
      setSentCount((c) => c + 1);
    } else {
      setSentCount(1);
    }
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setActiveStep(0);
    setSentCount(0);
  };

  // Evaluate allocations for sent hosts (simulate 2-IP pool slice to show exhaustion vs overload)
  const allocations = LAN_HOSTS.slice(0, sentCount).map((host, idx) => {
    if (!host.inAcl) {
      return { host, mapped: 'Not in NAT_ACL', status: 'skipped' as const };
    }
    if (poolMode === 'dynamic') {
      if (idx < POOL_IPS.length) {
        return { host, mapped: POOL_IPS[idx], status: 'ok' as const };
      }
      return { host, mapped: 'Pool Exhausted', status: 'blocked' as const };
    }
    // Dynamic + overload shares pool IPs with unique ports
    const pubIp = POOL_IPS[0];
    return {
      host,
      mapped: `${pubIp}:${30100 + idx * 100}`,
      status: 'ok' as const,
    };
  });

  const getCaption = () => {
    if (activeStep < 4) {
      if (activeStep === 0) return 'Dynamic NAT links 4 pieces: Pool → ACL → NAT Rule → Interfaces.';
      if (activeStep === 1) return 'Step 1: Define the public IP range in NAT_POOL.';
      if (activeStep === 2) return 'Step 2: Standard ACL NAT_ACL matches 192.168.1.0/24.';
      return 'Step 3: Bind NAT_ACL to NAT_POOL in one global command.';
    }
    if (sentCount === 0) {
      return poolMode === 'dynamic'
        ? 'All 4 steps ready. Send LAN hosts to lease public IPs from NAT_POOL.'
        : 'Overload enabled: multiple hosts share NAT_POOL IPs via port numbers.';
    }
    const last = allocations[allocations.length - 1];
    if (last.status === 'skipped') {
      return `${last.host.ip} did not match NAT_ACL (192.168.1.0/24) → not translated.`;
    }
    if (last.status === 'blocked') {
      return `Pool full! ${last.host.ip} waited — append "overload" to share pool IPs.`;
    }
    return `Leased ${last.mapped} to ${last.host.ip} dynamically.`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Dynamic NAT Configuration</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            4 Steps
          </span>
        </div>

        {/* Pool Mode Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('dynamic')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              poolMode === 'dynamic'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Pool Only (Can Exhaust)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('overload')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              poolMode === 'overload'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Pool + overload (PAT)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Step Chips + Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {STEPS.map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  clearTimer();
                  setAutoPlay(false);
                  setActiveStep(s.step);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeStep >= s.step
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-500'
                }`}
              >
                {s.title}
              </button>
            ))}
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

        {/* Interactive Pipeline + Live Pool Table */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[580px] grid grid-cols-2 gap-3">
            {/* Left: 4-Step CLI Builder */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] text-slate-300 space-y-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1">
                Cisco IOS Config Pipeline
              </div>
              {STEPS.map((s) => {
                const isActive = activeStep === s.step;
                const isDone = activeStep > s.step;
                const lines =
                  s.step === 3 && poolMode === 'overload'
                    ? ['(conf)# ip nat inside source list NAT_ACL pool NAT_POOL overload']
                    : s.cli;

                return (
                  <div
                    key={s.step}
                    className={`rounded px-2 py-1 transition-all duration-500 ${
                      isActive
                        ? 'bg-indigo-950/90 text-emerald-300 ring-1 ring-indigo-500'
                        : isDone
                        ? 'text-slate-300'
                        : 'opacity-35 text-slate-500'
                    }`}
                  >
                    {lines.map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Right: Live Host -> Pool Allocation */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex flex-col justify-between space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Live Pool Lease Test</span>
                <button
                  type="button"
                  onClick={() => {
                    clearTimer();
                    setAutoPlay(false);
                    setActiveStep(4);
                    setSentCount((c) => (c >= LAN_HOSTS.length ? 1 : c + 1));
                  }}
                  className="rounded-md bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-500"
                >
                  + Send Host ({sentCount}/{LAN_HOSTS.length})
                </button>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
                {allocations.length === 0 ? (
                  <div className="py-8 text-center font-mono text-xs text-slate-400">
                    Click &quot;+ Send Host&quot; to test NAT_POOL allocation
                  </div>
                ) : (
                  allocations.map((a) => (
                    <div
                      key={a.host.id}
                      className={`flex items-center justify-between py-2 px-2 rounded font-mono text-[11px] ${
                        a.status === 'blocked'
                          ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                          : a.status === 'skipped'
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                          : 'bg-emerald-50/50 dark:bg-emerald-950/20'
                      }`}
                    >
                      <span>{a.host.ip}</span>
                      <span className="text-slate-400">→</span>
                      <span className="font-bold">{a.mapped}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                allocations.some((a) => a.status === 'blocked')
                  ? 'bg-rose-500'
                  : sentCount > 0
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Pool + ACL + Rule + Inside/Outside
          </span>
        </div>
      </div>
    </div>
  );
}
