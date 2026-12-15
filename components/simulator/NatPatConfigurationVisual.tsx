'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type OverloadMode = 'no-overload' | 'overload';
type ConfigStep = 0 | 1 | 2 | 3;

interface LanClient {
  id: string;
  label: string;
  ip: string;
  srcPort: number;
  wanPort: number;
}

const CLIENTS: LanClient[] = [
  { id: 'c1', label: 'PC1', ip: '192.168.1.10', srcPort: 51001, wanPort: 1024 },
  { id: 'c2', label: 'PC2', ip: '192.168.1.11', srcPort: 51002, wanPort: 1025 },
  { id: 'c3', label: 'PC3', ip: '192.168.1.12', srcPort: 51003, wanPort: 1026 },
];

const WAN_IP = '203.0.113.5';

const STEPS: Array<{ step: ConfigStep; title: string; cli: string[] }> = [
  {
    step: 1,
    title: '1. Match ACL',
    cli: [
      '(conf)# ip access-list standard NAT_ACL',
      '(conf-std-nacl)# permit 192.168.1.0 0.0.0.255',
      '(conf-std-nacl)# exit',
    ],
  },
  {
    step: 2,
    title: '2. PAT Rule',
    cli: ['(conf)# ip nat inside source list NAT_ACL interface fastEthernet 0/0 overload'],
  },
  {
    step: 3,
    title: '3. Interfaces',
    cli: [
      '(conf)# int f0/1  |  ip nat inside   ! LAN',
      '(conf)# int f0/0  |  ip nat outside  ! WAN',
    ],
  },
];

export default function NatPatConfigurationVisual() {
  const [overloadMode, setOverloadMode] = useState<OverloadMode>('overload');
  const [activeStep, setActiveStep] = useState<ConfigStep>(3);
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
      if (activeStep < 3) {
        setActiveStep((s) => (s + 1) as ConfigStep);
      } else if (sentCount < CLIENTS.length) {
        setSentCount((c) => c + 1);
      } else {
        setOverloadMode((m) => (m === 'overload' ? 'no-overload' : 'overload'));
        setSentCount(0);
      }
    }, 1700);
    return () => clearTimer();
  }, [autoPlay, activeStep, sentCount, overloadMode, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleModeToggle = (next: OverloadMode) => {
    clearTimer();
    setAutoPlay(false);
    setOverloadMode(next);
    setSentCount(0);
  };

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    if (activeStep < 3) {
      setActiveStep((s) => (s + 1) as ConfigStep);
    } else if (sentCount < CLIENTS.length) {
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

  const entries = CLIENTS.slice(0, sentCount).map((c, idx) => {
    if (overloadMode === 'no-overload' && idx > 0) {
      return { client: c, translated: 'Blocked (f0/0 IP in use)', ok: false };
    }
    return {
      client: c,
      translated:
        overloadMode === 'overload' ? `${WAN_IP}:${c.wanPort}` : `${WAN_IP} (1:1 only)`,
      ok: true,
    };
  });

  const getCaption = () => {
    if (activeStep < 3) {
      if (activeStep === 0) return 'PAT needs 3 steps: Standard ACL → Interface Rule + overload → Inside/Outside.';
      if (activeStep === 1) return 'Step 1: NAT_ACL selects private subnet 192.168.1.0/24.';
      return overloadMode === 'overload'
        ? 'Step 2: "overload" lets all LAN hosts share fastEthernet 0/0 using unique ports.'
        : 'Step 2: Without "overload", only 1 host can use the WAN interface IP at a time.';
    }
    if (sentCount === 0) {
      return 'All 3 steps configured. Send LAN hosts to watch f0/0 port multiplexing.';
    }
    const last = entries[entries.length - 1];
    if (!last.ok) {
      return `${last.client.label} blocked! Add "overload" so multiple hosts share ${WAN_IP}.`;
    }
    return overloadMode === 'overload'
      ? `${last.client.ip}:${last.client.srcPort} → ${last.translated} via f0/0 overload.`
      : `${last.client.ip} claimed ${WAN_IP} exclusively — next host will fail.`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">PAT (NAT Overload) Configuration</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            WAN: f0/0
          </span>
        </div>

        {/* Why overload Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('no-overload')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              overloadMode === 'no-overload'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            No overload (1 Host)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('overload')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              overloadMode === 'overload'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            With overload (PAT)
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

        {/* Split CLI + Live Interface Overload Table */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[580px] grid grid-cols-2 gap-3">
            {/* Left: 3-Step CLI */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] text-slate-300 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] uppercase tracking-wider text-slate-400">
                <span>Cisco IOS PAT Config</span>
                <span className="text-emerald-400">f0/0: {WAN_IP}</span>
              </div>

              {STEPS.map((s) => {
                const isActive = activeStep === s.step;
                const isDone = activeStep > s.step;
                const lines =
                  s.step === 2 && overloadMode === 'no-overload'
                    ? ['(conf)# ip nat inside source list NAT_ACL interface fastEthernet 0/0']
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
                      <div key={line} className="break-all">
                        {line}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Right: Live PAT Port Translation */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex flex-col justify-between space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">f0/0 Port Multiplexing</span>
                <button
                  type="button"
                  onClick={() => {
                    clearTimer();
                    setAutoPlay(false);
                    setActiveStep(3);
                    setSentCount((c) => (c >= CLIENTS.length ? 1 : c + 1));
                  }}
                  className="rounded-md bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-500"
                >
                  + Send Host ({sentCount}/{CLIENTS.length})
                </button>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
                {entries.length === 0 ? (
                  <div className="py-8 text-center font-mono text-xs text-slate-400">
                    Click &quot;+ Send Host&quot; to share f0/0 ({WAN_IP})
                  </div>
                ) : (
                  entries.map((e) => (
                    <div
                      key={e.client.id}
                      className={`flex items-center justify-between py-2 px-2 rounded font-mono text-[11px] ${
                        e.ok
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/20'
                          : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      <span>
                        {e.client.ip}:{e.client.srcPort}
                      </span>
                      <span className="text-slate-400">→</span>
                      <span className="font-bold">{e.translated}</span>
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
                entries.some((e) => !e.ok)
                  ? 'bg-rose-500'
                  : sentCount > 0
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Key parameter: overload
          </span>
        </div>
      </div>
    </div>
  );
}
