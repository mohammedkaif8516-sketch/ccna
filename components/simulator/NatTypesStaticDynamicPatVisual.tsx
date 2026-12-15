'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type NatType = 'static' | 'dynamic' | 'pat';
type Phase = 'idle' | 'sending' | 'translating' | 'result';

interface SessionReq {
  id: number;
  label: string;
  privIp: string;
  privPort: number;
  dst: string;
}

interface TranslationRow {
  sessionId: number;
  insideLocal: string;
  insideGlobal: string;
  status: 'ok' | 'blocked';
  reason: string;
}

const SESSIONS: SessionReq[] = [
  { id: 1, label: 'PC1 (HTTPS)', privIp: '192.168.1.1', privPort: 45000, dst: '160.10.10.10:443' },
  { id: 2, label: 'PC1 (Tab 2)', privIp: '192.168.1.1', privPort: 46000, dst: '160.10.10.10:443' },
  { id: 3, label: 'PC2 (HTTPS)', privIp: '192.168.1.2', privPort: 47000, dst: '160.10.10.10:443' },
];

function evaluateSessions(type: NatType, count: number): TranslationRow[] {
  const active = SESSIONS.slice(0, count);

  if (type === 'static') {
    return active.map((s) => {
      if (s.privIp === '192.168.1.1') {
        return {
          sessionId: s.id,
          insideLocal: `${s.privIp}:${s.privPort}`,
          insideGlobal: `150.10.10.100:${s.privPort}`,
          status: 'ok',
          reason: 'Fixed 1:1 map',
        };
      }
      return {
        sessionId: s.id,
        insideLocal: `${s.privIp}:${s.privPort}`,
        insideGlobal: 'No static entry',
        status: 'blocked',
        reason: 'Needs own Public IP',
      };
    });
  }

  if (type === 'dynamic') {
    const pool = ['150.10.10.1', '150.10.10.2'];
    const assigned = new Map<string, string>();
    let poolIdx = 0;

    return active.map((s) => {
      if (assigned.has(s.privIp)) {
        const pub = assigned.get(s.privIp)!;
        return {
          sessionId: s.id,
          insideLocal: `${s.privIp}:${s.privPort}`,
          insideGlobal: `${pub}:${s.privPort}`,
          status: 'ok',
          reason: 'Reused host IP',
        };
      }
      if (poolIdx < pool.length) {
        const pub = pool[poolIdx++];
        assigned.set(s.privIp, pub);
        return {
          sessionId: s.id,
          insideLocal: `${s.privIp}:${s.privPort}`,
          insideGlobal: `${pub}:${s.privPort}`,
          status: 'ok',
          reason: `Pool IP #${poolIdx}`,
        };
      }
      return {
        sessionId: s.id,
        insideLocal: `${s.privIp}:${s.privPort}`,
        insideGlobal: 'Pool exhausted',
        status: 'blocked',
        reason: 'Pool limit reached',
      };
    });
  }

  // PAT (NAT Overload): 1 Public IP + unique translated ports
  return active.map((s, idx) => ({
    sessionId: s.id,
    insideLocal: `${s.privIp}:${s.privPort}`,
    insideGlobal: `150.10.1.100:${30100 + idx * 100}`,
    status: 'ok',
    reason: `Port :${30100 + idx * 100}`,
  }));
}

export default function NatTypesStaticDynamicPatVisual() {
  const [natType, setNatType] = useState<NatType>('pat');
  const [activeCount, setActiveCount] = useState<number>(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const rows = evaluateSessions(natType, activeCount);

  const runNextSession = useCallback(
    (nextCount: number, onComplete?: () => void) => {
      clearTimer();
      setPhase('sending');
      timerRef.current = setTimeout(() => {
        setPhase('translating');
        setActiveCount(nextCount);
        timerRef.current = setTimeout(() => {
          setPhase('result');
          timerRef.current = setTimeout(() => {
            if (onComplete) onComplete();
          }, 1300);
        }, 1100);
      }, 1000);
    },
    [clearTimer]
  );

  useEffect(() => {
    if (!autoPlay) return;
    if (activeCount < SESSIONS.length) {
      runNextSession(activeCount + 1);
    } else {
      timerRef.current = setTimeout(() => {
        setNatType((prev) => (prev === 'static' ? 'dynamic' : prev === 'dynamic' ? 'pat' : 'static'));
        setActiveCount(0);
        setPhase('idle');
      }, 1800);
    }
    return () => clearTimer();
  }, [autoPlay, activeCount, natType, runNextSession, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleTypeChange = (next: NatType) => {
    clearTimer();
    setAutoPlay(false);
    setNatType(next);
    setActiveCount(0);
    setPhase('idle');
  };

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    const nextCount = activeCount >= SESSIONS.length ? 1 : activeCount + 1;
    runNextSession(nextCount);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setActiveCount(0);
    setPhase('idle');
  };

  const getCaption = () => {
    if (activeCount === 0) {
      if (natType === 'static') return 'Static NAT: fixed 1-to-1 mapping — unmapped hosts cannot reach the internet.';
      if (natType === 'dynamic') return 'Dynamic NAT: allocates from a public IP pool — limited by pool size.';
      return 'PAT (NAT Overload): multiple sessions share 1 public IP using unique port numbers.';
    }
    const last = rows[rows.length - 1];
    if (last.status === 'blocked') {
      return `Session ${last.sessionId} blocked (${last.reason}) — switch to PAT to share one public IP.`;
    }
    if (natType === 'pat') {
      return `PAT translated ${last.insideLocal} → ${last.insideGlobal} (overload keyword).`;
    }
    return `Translated ${last.insideLocal} → ${last.insideGlobal} (${last.reason}).`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">NAT Types: Static, Dynamic & PAT</span>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleTypeChange('static')}
            className={`rounded-md px-2.5 py-1.5 transition-colors ${
              natType === 'static'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            1. Static (1:1)
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('dynamic')}
            className={`rounded-md px-2.5 py-1.5 transition-colors ${
              natType === 'dynamic'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            2. Dynamic (Pool)
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('pat')}
            className={`rounded-md px-2.5 py-1.5 transition-colors ${
              natType === 'pat'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            3. PAT (Overload)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                runNextSession(SESSIONS.length);
              }}
              className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100"
            >
              Send All 3 Sessions
            </button>
            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px] font-mono text-slate-600 dark:text-slate-300">
              {natType === 'static'
                ? '192.168.1.1 ↔ 150.10.10.100'
                : natType === 'dynamic'
                ? 'Pool: 150.10.10.1 – .2'
                : 'Shared: 150.10.1.100 (overload)'}
            </span>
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
              Step ({activeCount}/{SESSIONS.length})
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

        {/* Visual Mapping Stage */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[580px] grid grid-cols-[175px_1fr_175px] items-center gap-3">
            {/* Inside LAN Sessions */}
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Inside LAN (Private)
              </div>
              {SESSIONS.map((s, idx) => {
                const isSent = idx < activeCount;
                return (
                  <div
                    key={s.id}
                    className={`rounded-lg border p-2 font-mono text-[11px] transition-all duration-500 ${
                      isSent
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500'
                    }`}
                  >
                    <div className="font-sans font-bold text-xs">{s.label}</div>
                    <div>
                      {s.privIp}:<span className="text-indigo-600 dark:text-indigo-400">{s.privPort}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Center NAT Router + Live Translation Table */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="flex items-center justify-between bg-slate-900 px-3 py-2 text-xs text-white">
                <span className="font-bold">NAT Router ({natType.toUpperCase()})</span>
                <span className="font-mono text-[10px] text-sky-400">
                  {phase === 'translating' ? 'TRANSLATING...' : `${rows.filter((r) => r.status === 'ok').length} active`}
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 min-h-[132px]">
                {rows.length === 0 ? (
                  <div className="py-10 text-center font-mono text-xs text-slate-400">
                    Press Step or Send All to populate NAT table
                  </div>
                ) : (
                  rows.map((r) => (
                    <div
                      key={r.sessionId}
                      className={`flex items-center justify-between px-3 py-2 font-mono text-[11px] transition-colors duration-500 ${
                        r.status === 'blocked'
                          ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                          : 'bg-emerald-50/40 dark:bg-emerald-950/20'
                      }`}
                    >
                      <span>{r.insideLocal}</span>
                      <span className="text-slate-400 px-1">→</span>
                      <span className="font-bold">{r.insideGlobal}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Outside Public Destination */}
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Public Server
              </div>
              <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 p-3 text-center space-y-1.5">
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  160.10.10.10:443
                </div>
                <div className="text-[11px] text-slate-500">
                  Sees {rows.filter((r) => r.status === 'ok').length} valid session(s)
                </div>
                {rows.some((r) => r.status === 'blocked') && (
                  <div className="rounded bg-rose-100 dark:bg-rose-950 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300">
                    {rows.filter((r) => r.status === 'blocked').length} Dropped
                  </div>
                )}
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-[10.5px] space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">Source NAT</span>
                  <span className="text-slate-500">LAN → WAN</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">Dest NAT</span>
                  <span className="text-slate-500">WAN → LAN</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                rows.some((r) => r.status === 'blocked')
                  ? 'bg-rose-500'
                  : activeCount > 0
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Cisco PAT keyword: overload
          </span>
        </div>
      </div>
    </div>
  );
}
