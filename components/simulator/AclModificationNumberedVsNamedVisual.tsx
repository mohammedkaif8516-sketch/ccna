'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type AclMode = 'numbered' | 'named';
type SeqChoice = '5' | '15' | 'auto';

interface RuleEntry {
  seq: number;
  action: 'permit' | 'deny';
  text: string;
  isNew?: boolean;
  matchesTarget: boolean;
}

const BASE_RULES: RuleEntry[] = [
  { seq: 10, action: 'permit', text: '192.168.10.0 0.0.0.255', matchesTarget: true },
  { seq: 20, action: 'permit', text: 'any', matchesTarget: true },
];

export default function AclModificationNumberedVsNamedVisual() {
  const [aclMode, setAclMode] = useState<AclMode>('numbered');
  const [seqChoice, setSeqChoice] = useState<SeqChoice>('5');
  const [ruleAdded, setRuleAdded] = useState<boolean>(false);
  const [scanIdx, setScanIdx] = useState<number>(-1);
  const [matchedIdx, setMatchedIdx] = useState<number>(-1);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const buildRules = useCallback(
    (mode: AclMode, added: boolean, choice: SeqChoice): RuleEntry[] => {
      if (!added) return BASE_RULES;
      const newSeq =
        mode === 'numbered' || choice === 'auto' ? 30 : Number(choice);
      const inserted: RuleEntry = {
        seq: newSeq,
        action: 'deny',
        text: 'host 192.168.10.5',
        isNew: true,
        matchesTarget: true,
      };
      return [...BASE_RULES, inserted].sort((a, b) => a.seq - b.seq);
    },
    []
  );

  const rules = buildRules(aclMode, ruleAdded, seqChoice);
  const matchedRule = matchedIdx >= 0 ? rules[matchedIdx] : null;
  const isBlocked = matchedRule?.action === 'deny';
  const isShadowed = ruleAdded && matchedRule !== null && matchedRule.action === 'permit';

  const runPacketTest = useCallback(
    (currentRules: RuleEntry[], onComplete?: () => void) => {
      clearTimer();
      setMatchedIdx(-1);
      const targetIdx = currentRules.findIndex((r) => r.matchesTarget);

      let step = 0;
      const tick = () => {
        setScanIdx(step);
        if (step === targetIdx) {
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

  const handleInsertAndTest = useCallback(
    (mode: AclMode, choice: SeqChoice, onComplete?: () => void) => {
      clearTimer();
      setRuleAdded(true);
      setScanIdx(-1);
      setMatchedIdx(-1);
      const updated = buildRules(mode, true, choice);

      timerRef.current = setTimeout(() => {
        runPacketTest(updated, onComplete);
      }, 1000);
    },
    [buildRules, clearTimer, runPacketTest]
  );

  useEffect(() => {
    if (!autoPlay) return;
    handleInsertAndTest(aclMode, seqChoice, () => {
      setAclMode((prev) => {
        const next: AclMode = prev === 'numbered' ? 'named' : 'numbered';
        setRuleAdded(false);
        setScanIdx(-1);
        setMatchedIdx(-1);
        return next;
      });
    });
    return () => clearTimer();
  }, [autoPlay, aclMode, seqChoice, handleInsertAndTest, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleModeToggle = (next: AclMode) => {
    clearTimer();
    setAutoPlay(false);
    setAclMode(next);
    setRuleAdded(false);
    setScanIdx(-1);
    setMatchedIdx(-1);
  };

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    if (!ruleAdded) {
      setRuleAdded(true);
      setScanIdx(-1);
      setMatchedIdx(-1);
    } else {
      runPacketTest(rules);
    }
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setRuleAdded(false);
    setScanIdx(-1);
    setMatchedIdx(-1);
  };

  const cliPreview =
    aclMode === 'numbered'
      ? '(config)# access-list 10 deny host 192.168.10.5'
      : seqChoice === 'auto'
      ? '(config-std-nacl)# deny host 192.168.10.5   ! auto seq 30'
      : `(config-std-nacl)# ${seqChoice} deny host 192.168.10.5`;

  const getCaption = () => {
    if (!ruleAdded) {
      return aclMode === 'numbered'
        ? 'Goal: block 192.168.10.5. Add the rule to see where a Numbered ACL places it.'
        : 'Goal: block 192.168.10.5. Pick a sequence number to insert above Seq 10.';
    }
    if (scanIdx === -1) {
      const placedSeq = aclMode === 'numbered' || seqChoice === 'auto' ? 30 : Number(seqChoice);
      return `Inserted "deny host 192.168.10.5" at Seq ${placedSeq}. Now test packet 192.168.10.5.`;
    }
    if (matchedRule) {
      if (isBlocked) {
        return `Success! Seq ${matchedRule.seq} caught 192.168.10.5 before Seq 10 → BLOCKED.`;
      }
      return `Failed! 192.168.10.5 hit Seq 10 first → PERMITTED (Seq ${
        rules.find((r) => r.isNew)?.seq
      } shadowed).`;
    }
    return `Checking 192.168.10.5 against Seq ${rules[scanIdx]?.seq}...`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Modifying ACLs: Numbered vs Named</span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('numbered')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              aclMode === 'numbered'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Numbered (Appends Bottom)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('named')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              aclMode === 'named'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Named (Custom Seq #)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {aclMode === 'named' && (
              <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-0.5 text-xs font-mono">
                {(['5', '15', 'auto'] as SeqChoice[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      clearTimer();
                      setAutoPlay(false);
                      setSeqChoice(c);
                      setRuleAdded(false);
                      setScanIdx(-1);
                      setMatchedIdx(-1);
                    }}
                    className={`rounded-md px-2 py-1 font-semibold transition-colors ${
                      seqChoice === c
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {c === 'auto' ? 'Auto' : `Seq ${c}`}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                handleInsertAndTest(aclMode, seqChoice);
              }}
              className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
            >
              + Insert Deny & Test 192.168.10.5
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

        {/* Rule Table + Test Packet Stage */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[580px] grid grid-cols-[150px_1fr_135px] items-center gap-3">
            {/* Test Packet */}
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 p-3 text-center space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Test Packet
              </div>
              <div className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                192.168.10.5
              </div>
              <div className="pt-1">
                <span className="rounded bg-rose-100 dark:bg-rose-950 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300">
                  Goal: DENY
                </span>
              </div>
            </div>

            {/* ACL Table */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>{aclMode === 'numbered' ? 'Numbered ACL 10' : 'Named ACL LAN_FILTER'}</span>
                <span className="font-mono text-[10px]">
                  {aclMode === 'numbered' ? 'New rule → bottom' : 'Insert at any seq #'}
                </span>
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
                        isMatched
                          ? isBlocked
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 ring-1 ring-inset ring-emerald-500'
                            : 'bg-amber-100 dark:bg-amber-950/70 ring-1 ring-inset ring-amber-500'
                          : isScanning
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 ring-1 ring-inset ring-indigo-400'
                          : rule.isNew
                          ? 'bg-sky-50/70 dark:bg-sky-950/40'
                          : isSkipped
                          ? 'opacity-40'
                          : ''
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex w-7 justify-center rounded py-0.5 text-[11px] font-bold ${
                            rule.isNew
                              ? 'bg-sky-600 text-white'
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
                        <span className="text-slate-800 dark:text-slate-200">{rule.text}</span>
                      </div>

                      <span className="text-[10px] font-sans font-bold">
                        {isMatched
                          ? isBlocked
                            ? 'BLOCKED'
                            : 'MATCHED 1ST!'
                          : isScanning
                          ? 'CHECK'
                          : rule.isNew && isSkipped
                          ? 'UNREACHABLE'
                          : rule.isNew
                          ? 'NEW'
                          : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Result Card */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-center space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Outcome
              </div>
              {matchedRule ? (
                <span
                  className={`inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${
                    isBlocked
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {isBlocked ? 'DENIED (OK)' : 'LEAKED!'}
                </span>
              ) : (
                <span className="inline-flex rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-500">
                  {ruleAdded ? 'Ready' : 'Waiting'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Live CLI Preview */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-emerald-400">
          <div className="min-w-[420px]">{cliPreview}</div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                isShadowed
                  ? 'bg-amber-500'
                  : isBlocked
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
