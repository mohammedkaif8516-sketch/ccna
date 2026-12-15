'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type Mode = 'no-acl' | 'with-acl';
type Purpose = 'filtering' | 'identification';
type PacketId = 'p1' | 'p2' | 'p3';

interface TestPacket {
  id: PacketId;
  label: string;
  src: string;
  tag: string;
  matchSeq: number;
}

interface AclRule {
  seq: number;
  action: 'permit' | 'deny';
  match: string;
  matchesPacket: PacketId;
}

const PACKETS: TestPacket[] = [
  { id: 'p1', label: 'Guest', src: '192.168.20.5', tag: 'Untrusted', matchSeq: 10 },
  { id: 'p2', label: 'HR PC', src: '192.168.10.1', tag: 'Staff', matchSeq: 20 },
  { id: 'p3', label: 'VoIP', src: '192.168.30.9', tag: 'Voice', matchSeq: 30 },
];

const RULES: AclRule[] = [
  { seq: 10, action: 'deny', match: '192.168.20.0/24 (Guest)', matchesPacket: 'p1' },
  { seq: 20, action: 'permit', match: '192.168.10.0/24 (HR)', matchesPacket: 'p2' },
  { seq: 30, action: 'permit', match: '192.168.30.0/24 (VoIP)', matchesPacket: 'p3' },
];

export default function AclIntroPurposeRulesVisual() {
  const [mode, setMode] = useState<Mode>('with-acl');
  const [purpose, setPurpose] = useState<Purpose>('filtering');
  const [selectedPkt, setSelectedPkt] = useState<PacketId>('p1');
  const [checkingIdx, setCheckingIdx] = useState<number>(-1);
  const [matchedIdx, setMatchedIdx] = useState<number>(-1);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [tourIdx, setTourIdx] = useState<number>(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const pkt = PACKETS.find((p) => p.id === selectedPkt)!;
  const matchedRule = matchedIdx >= 0 ? RULES[matchedIdx] : null;

  const runCheck = useCallback(
    (pktId: PacketId, activeMode: Mode, onComplete?: () => void) => {
      clearTimer();
      setSelectedPkt(pktId);
      setMatchedIdx(-1);

      if (activeMode === 'no-acl') {
        setCheckingIdx(-1);
        timerRef.current = setTimeout(() => {
          if (onComplete) onComplete();
        }, 1600);
        return;
      }

      const targetIdx = RULES.findIndex((r) => r.matchesPacket === pktId);
      let step = 0;

      const advance = () => {
        setCheckingIdx(step);
        if (step === targetIdx) {
          timerRef.current = setTimeout(() => {
            setMatchedIdx(step);
            timerRef.current = setTimeout(() => {
              if (onComplete) onComplete();
            }, 1400);
          }, 1200);
        } else {
          step += 1;
          timerRef.current = setTimeout(advance, 1200);
        }
      };

      advance();
    },
    [clearTimer]
  );

  useEffect(() => {
    if (!autoPlay) return;
    const p = PACKETS[tourIdx % PACKETS.length];
    runCheck(p.id, mode, () => {
      setTourIdx((prev) => (prev + 1) % PACKETS.length);
    });
    return () => clearTimer();
  }, [autoPlay, tourIdx, mode, runCheck, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleModeChange = (next: Mode) => {
    clearTimer();
    setAutoPlay(false);
    setMode(next);
    setCheckingIdx(-1);
    setMatchedIdx(-1);
  };

  const handlePacketClick = (id: PacketId, idx: number) => {
    setAutoPlay(false);
    setTourIdx(idx);
    runCheck(id, mode);
  };

  const handleStep = () => {
    setAutoPlay(false);
    const nextIdx = (tourIdx + (checkingIdx === -1 ? 0 : 1)) % PACKETS.length;
    setTourIdx(nextIdx);
    runCheck(PACKETS[nextIdx].id, mode);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setCheckingIdx(-1);
    setMatchedIdx(-1);
  };

  const getOutcomeBadge = (action: 'permit' | 'deny') => {
    if (purpose === 'filtering') {
      return action === 'permit'
        ? { text: 'ALLOWED', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' }
        : { text: 'BLOCKED', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' };
    }
    return action === 'permit'
      ? { text: 'INCLUDED (QoS)', cls: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300' }
      : { text: 'EXCLUDED', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' };
  };

  const getCaption = () => {
    if (mode === 'no-acl') {
      return 'Without an ACL, every packet passes unchecked — no filtering or traffic selection.';
    }
    if (checkingIdx === -1) {
      return purpose === 'filtering'
        ? 'Filtering mode: permit allows traffic, deny blocks traffic.'
        : 'Identification mode: permit includes traffic (for QoS/routing), deny excludes it.';
    }
    if (matchedRule) {
      const outcome = getOutcomeBadge(matchedRule.action).text;
      return `Seq ${matchedRule.seq} matched ${pkt.label} (${pkt.src}) → ${matchedRule.action.toUpperCase()} (${outcome}).`;
    }
    return `Checking Seq ${RULES[checkingIdx].seq} against ${pkt.label} (${pkt.src}) — lowest to highest.`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">ACL Purpose & Sequence Rules</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            Step: 10, 20, 30
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeChange('no-acl')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'no-acl'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            No ACL (Problem)
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('with-acl')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'with-acl'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            With ACL (Fix)
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Purpose Switcher + Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {mode === 'with-acl' && (
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-0.5 text-xs font-medium mr-1">
                <button
                  type="button"
                  onClick={() => setPurpose('filtering')}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    purpose === 'filtering'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  1. Filtering
                </button>
                <button
                  type="button"
                  onClick={() => setPurpose('identification')}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    purpose === 'identification'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  2. Identification (QoS)
                </button>
              </div>
            )}

            {PACKETS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePacketClick(p.id, idx)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                  selectedPkt === p.id && checkingIdx !== -1
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                Send {p.label}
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

        {/* Visual Flow + Rule Table */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[560px] grid grid-cols-[150px_1fr_150px] items-center gap-3">
            {/* Incoming Packet */}
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 p-3 text-center space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Incoming Packet
              </div>
              <div className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{pkt.label}</div>
              <div className="font-mono text-xs text-slate-600 dark:text-slate-300">{pkt.src}</div>
              <div className="inline-block rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                {pkt.tag}
              </div>
            </div>

            {/* Center: Ordered Rule Table OR Open Pipe */}
            {mode === 'no-acl' ? (
              <div className="rounded-xl border-2 border-dashed border-amber-400 dark:border-amber-600 bg-amber-50/60 dark:bg-amber-950/20 p-5 text-center space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  No ACL Applied
                </div>
                <div className="font-mono text-xs text-slate-600 dark:text-slate-300">
                  All traffic passes unconditionally →
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <span>ACL Rule Table (Top → Bottom)</span>
                  <span className="font-mono text-[10px]">Increments of 10</span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {RULES.map((rule, idx) => {
                    const isChecking = checkingIdx === idx && matchedIdx !== idx;
                    const isMatched = matchedIdx === idx;
                    const isSkipped = matchedIdx >= 0 && idx > matchedIdx;

                    return (
                      <div
                        key={rule.seq}
                        className={`flex items-center justify-between px-3 py-2 font-mono text-xs transition-all duration-500 ${
                          isMatched
                            ? rule.action === 'permit'
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 ring-1 ring-inset ring-emerald-500'
                              : 'bg-rose-50 dark:bg-rose-950/50 ring-1 ring-inset ring-rose-500'
                            : isChecking
                            ? 'bg-indigo-50 dark:bg-indigo-950/50 ring-1 ring-inset ring-indigo-400'
                            : isSkipped
                            ? 'opacity-40'
                            : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex w-7 justify-center rounded bg-slate-100 dark:bg-slate-800 py-0.5 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                            {rule.seq}
                          </span>
                          <span
                            className={`font-bold uppercase ${
                              rule.action === 'permit'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {rule.action}
                          </span>
                          <span className="text-slate-700 dark:text-slate-300">{rule.match}</span>
                        </div>
                        <span className="text-[10px] font-sans font-semibold">
                          {isMatched ? 'MATCH' : isChecking ? 'CHECKING...' : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Outcome Box */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-center space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {purpose === 'filtering' ? 'Interface Result' : 'QoS / Policy Result'}
              </div>
              {mode === 'no-acl' ? (
                <span className="inline-flex rounded-md bg-amber-100 dark:bg-amber-950 px-2.5 py-1 text-xs font-bold text-amber-800 dark:text-amber-300">
                  UNFILTERED
                </span>
              ) : matchedRule ? (
                <span
                  className={`inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${
                    getOutcomeBadge(matchedRule.action).cls
                  }`}
                >
                  {getOutcomeBadge(matchedRule.action).text}
                </span>
              ) : (
                <span className="inline-flex rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-500">
                  {checkingIdx >= 0 ? 'Evaluating...' : 'Waiting'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                mode === 'no-acl'
                  ? 'bg-amber-500'
                  : matchedRule
                  ? matchedRule.action === 'permit'
                    ? 'bg-emerald-500'
                    : 'bg-rose-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {purpose === 'filtering' ? 'permit = allow • deny = block' : 'permit = include • deny = exclude'}
          </span>
        </div>
      </div>
    </div>
  );
}
