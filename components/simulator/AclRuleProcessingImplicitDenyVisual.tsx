'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type PolicyMode = 'implicit-only' | 'explicit-permit';
type PacketId = 'hr' | 'it' | 'guest' | 'other';

interface TestPacket {
  id: PacketId;
  label: string;
  ip: string;
  targetIndex: number; // 0, 1, 2 for explicit rules; 3 for fallback
}

interface RuleRow {
  seq: string;
  action: 'permit' | 'deny';
  text: string;
  hidden?: boolean;
}

const PACKETS: TestPacket[] = [
  { id: 'hr', label: 'HR', ip: '10.10.1.5', targetIndex: 0 },
  { id: 'it', label: 'IT', ip: '10.20.1.8', targetIndex: 1 },
  { id: 'guest', label: 'Guest', ip: '10.30.1.4', targetIndex: 2 },
  { id: 'other', label: 'Sales (Unlisted)', ip: '192.168.99.7', targetIndex: 3 },
];

const BASE_RULES: RuleRow[] = [
  { seq: '10', action: 'permit', text: '10.10.1.0/24 (HR)' },
  { seq: '20', action: 'deny', text: '10.20.1.0/24 (IT)' },
  { seq: '30', action: 'permit', text: '10.30.1.0/24 (Guest)' },
];

export default function AclRuleProcessingImplicitDenyVisual() {
  const [policyMode, setPolicyMode] = useState<PolicyMode>('implicit-only');
  const [selectedPkt, setSelectedPkt] = useState<PacketId>('other');
  const [scanIdx, setScanIdx] = useState<number>(-1);
  const [matchedIdx, setMatchedIdx] = useState<number>(-1);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [tourIdx, setTourIdx] = useState<number>(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const rules: RuleRow[] =
    policyMode === 'explicit-permit'
      ? [
          ...BASE_RULES,
          { seq: '40', action: 'permit', text: 'any (explicit)' },
          { seq: '—', action: 'deny', text: 'any (implicit — hidden)', hidden: true },
        ]
      : [
          ...BASE_RULES,
          { seq: '—', action: 'deny', text: 'any (implicit — hidden)', hidden: true },
        ];

  const pkt = PACKETS.find((p) => p.id === selectedPkt)!;
  const matchedRule = matchedIdx >= 0 ? rules[matchedIdx] : null;

  const runScan = useCallback(
    (pktId: PacketId, onComplete?: () => void) => {
      clearTimer();
      const target = PACKETS.find((p) => p.id === pktId)!.targetIndex;
      setSelectedPkt(pktId);
      setMatchedIdx(-1);

      let step = 0;
      const tick = () => {
        setScanIdx(step);
        if (step === target) {
          timerRef.current = setTimeout(() => {
            setMatchedIdx(step);
            timerRef.current = setTimeout(() => {
              if (onComplete) onComplete();
            }, 1400);
          }, 1200);
        } else {
          step += 1;
          timerRef.current = setTimeout(tick, 1200);
        }
      };

      tick();
    },
    [clearTimer]
  );

  useEffect(() => {
    if (!autoPlay) return;
    const p = PACKETS[tourIdx % PACKETS.length];
    runScan(p.id, () => {
      setTourIdx((prev) => (prev + 1) % PACKETS.length);
    });
    return () => clearTimer();
  }, [autoPlay, tourIdx, policyMode, runScan, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handlePolicyToggle = (next: PolicyMode) => {
    clearTimer();
    setAutoPlay(false);
    setPolicyMode(next);
    setScanIdx(-1);
    setMatchedIdx(-1);
  };

  const handlePacketClick = (id: PacketId, idx: number) => {
    setAutoPlay(false);
    setTourIdx(idx);
    runScan(id);
  };

  const handleStep = () => {
    setAutoPlay(false);
    const nextIdx = (tourIdx + (scanIdx === -1 ? 0 : 1)) % PACKETS.length;
    setTourIdx(nextIdx);
    runScan(PACKETS[nextIdx].id);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setScanIdx(-1);
    setMatchedIdx(-1);
  };

  const getCaption = () => {
    if (scanIdx === -1) {
      return policyMode === 'implicit-only'
        ? 'No explicit permit any: unmatched traffic hits the hidden implicit deny.'
        : 'Explicit permit any added at Seq 40: unmatched traffic is allowed.';
    }
    if (matchedRule) {
      if (matchedRule.hidden) {
        return `No rule matched ${pkt.ip} → dropped by hidden Implicit Deny.`;
      }
      const actionText = matchedRule.action === 'permit' ? 'PERMITTED' : 'DENIED';
      return `First match at Seq ${matchedRule.seq} → ${actionText}; lower rules skipped.`;
    }
    const curr = rules[scanIdx];
    return `Checking ${curr.hidden ? 'Implicit Deny' : `Seq ${curr.seq}`} against ${pkt.ip}...`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Top-Down Processing & Implicit Deny</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            First Match Wins
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handlePolicyToggle('implicit-only')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              policyMode === 'implicit-only'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Default (Implicit Deny)
          </button>
          <button
            type="button"
            onClick={() => handlePolicyToggle('explicit-permit')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              policyMode === 'explicit-permit'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Add permit any (Fix)
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Packet Selector & Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {PACKETS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePacketClick(p.id, idx)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                  selectedPkt === p.id && scanIdx !== -1
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                {p.label}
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

        {/* Top-Down Scanner Stage */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[560px] grid grid-cols-[150px_1fr_140px] items-center gap-3">
            {/* Test Packet Card */}
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 p-3 text-center space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Test Packet
              </div>
              <div className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{pkt.label}</div>
              <div className="font-mono text-xs text-slate-700 dark:text-slate-300">{pkt.ip}</div>
            </div>

            {/* ACL Rule Table */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>Rule Table (Lowest → Highest)</span>
                <span className="font-mono text-[10px]">Stop on 1st match</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {rules.map((rule, idx) => {
                  const isScanning = scanIdx === idx && matchedIdx !== idx;
                  const isMatched = matchedIdx === idx;
                  const isSkipped = matchedIdx >= 0 && idx > matchedIdx;

                  return (
                    <div
                      key={`${rule.seq}-${rule.text}`}
                      className={`flex items-center justify-between px-3 py-2 font-mono text-xs transition-all duration-500 ${
                        rule.hidden
                          ? 'border-t-2 border-dashed border-rose-300 dark:border-rose-800/80 bg-rose-50/40 dark:bg-rose-950/20'
                          : ''
                      } ${
                        isMatched
                          ? rule.action === 'permit'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 ring-1 ring-inset ring-emerald-500'
                            : 'bg-rose-100 dark:bg-rose-950/70 ring-1 ring-inset ring-rose-500'
                          : isScanning
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 ring-1 ring-inset ring-indigo-400'
                          : isSkipped
                          ? 'opacity-35'
                          : ''
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex w-8 justify-center rounded py-0.5 text-[11px] font-bold ${
                            rule.hidden
                              ? 'bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                          }`}
                        >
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
                        <span className="text-slate-700 dark:text-slate-300">{rule.text}</span>
                      </div>

                      <span className="text-[10px] font-sans font-bold">
                        {isMatched
                          ? 'MATCH'
                          : isScanning
                          ? 'CHECK'
                          : isSkipped
                          ? 'SKIPPED'
                          : rule.hidden
                          ? 'HIDDEN'
                          : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Verdict Card */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-center space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Action
              </div>
              {matchedRule ? (
                <span
                  className={`inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${
                    matchedRule.action === 'permit'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                  }`}
                >
                  {matchedRule.action === 'permit' ? 'PERMITTED' : 'DROPPED'}
                </span>
              ) : (
                <span className="inline-flex rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-500">
                  {scanIdx >= 0 ? 'Scanning...' : 'Idle'}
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
                matchedRule
                  ? matchedRule.action === 'permit'
                    ? 'bg-emerald-500'
                    : 'bg-rose-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Implicit deny sits at bottom of every ACL
          </span>
        </div>
      </div>
    </div>
  );
}
