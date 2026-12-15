'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type AclType = 'standard' | 'extended';
type SeqMode = 'auto' | 'custom';

interface RuleItem {
  seq: number;
  action: 'permit' | 'deny';
  body: string;
  isNew?: boolean;
}

const BASE_STD: RuleItem[] = [
  { seq: 10, action: 'permit', body: '192.168.10.0 0.0.0.255' },
  { seq: 20, action: 'permit', body: 'any' },
];

const BASE_EXT: RuleItem[] = [
  { seq: 10, action: 'permit', body: 'tcp 192.168.10.0 0.0.0.255 any eq 443' },
  { seq: 20, action: 'permit', body: 'ip any any' },
];

const INSERT_OPTIONS: Record<
  AclType,
  Array<{ id: string; label: string; action: 'permit' | 'deny'; body: string; customSeq: number }>
> = {
  standard: [
    { id: 's1', label: 'deny host 192.168.10.5', action: 'deny', body: 'host 192.168.10.5', customSeq: 5 },
    { id: 's2', label: 'permit host 10.0.0.9', action: 'permit', body: 'host 10.0.0.9', customSeq: 15 },
  ],
  extended: [
    {
      id: 'e1',
      label: 'deny tcp ... eq 22',
      action: 'deny',
      body: 'tcp host 192.168.10.5 any eq 22',
      customSeq: 5,
    },
    {
      id: 'e2',
      label: 'permit udp ... eq 53',
      action: 'permit',
      body: 'udp 192.168.10.0 0.0.0.255 any eq 53',
      customSeq: 15,
    },
  ],
};

export default function NamedAclConfigurationVisual() {
  const [aclType, setAclType] = useState<AclType>('standard');
  const [seqMode, setSeqMode] = useState<SeqMode>('custom');
  const [selectedOptIdx, setSelectedOptIdx] = useState<number>(0);
  const [stepStage, setStepStage] = useState<number>(0); // 0: idle, 1: enter sub-mode, 2: add rule, 3: exit
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const options = INSERT_OPTIONS[aclType];
  const opt = options[selectedOptIdx % options.length];
  const baseRules = aclType === 'standard' ? BASE_STD : BASE_EXT;
  const assignedSeq = seqMode === 'auto' ? 30 : opt.customSeq;

  const rules: RuleItem[] =
    stepStage >= 2
      ? [...baseRules, { seq: assignedSeq, action: opt.action, body: opt.body, isNew: true }].sort(
          (a, b) => a.seq - b.seq
        )
      : baseRules;

  const runSequence = useCallback(
    (onComplete?: () => void) => {
      clearTimer();
      setStepStage(1);
      timerRef.current = setTimeout(() => {
        setStepStage(2);
        timerRef.current = setTimeout(() => {
          setStepStage(3);
          timerRef.current = setTimeout(() => {
            if (onComplete) onComplete();
          }, 1500);
        }, 1400);
      }, 1200);
    },
    [clearTimer]
  );

  useEffect(() => {
    if (!autoPlay) return;
    runSequence(() => {
      setSeqMode((prev) => (prev === 'auto' ? 'custom' : 'auto'));
      setStepStage(0);
    });
    return () => clearTimer();
  }, [autoPlay, seqMode, aclType, selectedOptIdx, runSequence, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleAclType = (next: AclType) => {
    clearTimer();
    setAutoPlay(false);
    setAclType(next);
    setSelectedOptIdx(0);
    setStepStage(0);
  };

  const handleSeqMode = (next: SeqMode) => {
    clearTimer();
    setAutoPlay(false);
    setSeqMode(next);
    setStepStage(0);
  };

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    setStepStage((prev) => (prev >= 3 ? 0 : prev + 1));
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setStepStage(0);
  };

  const aclName = aclType === 'standard' ? 'HR_FILTER' : 'WEB_POLICY';
  const subPrompt = aclType === 'standard' ? '(config-std-nacl)#' : '(config-ext-nacl)#';
  const ruleCmd =
    seqMode === 'auto'
      ? `${opt.action} ${opt.body}`
      : `${opt.customSeq} ${opt.action} ${opt.body}`;

  const getCaption = () => {
    if (stepStage === 0) {
      return seqMode === 'auto'
        ? 'No sequence number given: Cisco IOS auto-assigns Seq 30 at the bottom.'
        : `Custom sequence number (${opt.customSeq}) inserts the rule right where you need it.`;
    }
    if (stepStage === 1) {
      return `Entered ${aclType} named ACL sub-mode: ${subPrompt}`;
    }
    if (stepStage === 2) {
      return seqMode === 'auto'
        ? `Added "${ruleCmd}" → auto-assigned Seq 30 (bottom of table).`
        : `Added "${ruleCmd}" → inserted at Seq ${opt.customSeq}.`;
    }
    return `Exited ${subPrompt} — Named ACL "${aclName}" updated cleanly.`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Named ACL Configuration</span>
          <div className="inline-flex rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => handleAclType('standard')}
              className={`rounded px-2 py-0.5 font-semibold ${
                aclType === 'standard'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Standard
            </button>
            <button
              type="button"
              onClick={() => handleAclType('extended')}
              className={`rounded px-2 py-0.5 font-semibold ${
                aclType === 'extended'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Extended
            </button>
          </div>
        </div>

        {/* Auto vs Custom Sequence Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleSeqMode('auto')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              seqMode === 'auto'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Auto Seq (Bottom)
          </button>
          <button
            type="button"
            onClick={() => handleSeqMode('custom')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              seqMode === 'custom'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Custom Seq (Insert)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Rule Picker & Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {options.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setSelectedOptIdx(idx);
                  runSequence();
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                  selectedOptIdx === idx && stepStage > 0
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                + {item.label}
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

        {/* Split CLI + Live Rule Table */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[600px] grid grid-cols-2 gap-3">
            {/* CLI Sub-Mode Terminal */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200 space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 text-[10px] uppercase tracking-wider text-slate-400">
                <span>Cisco IOS CLI</span>
                <span className="text-indigo-400">{aclType} nacl</span>
              </div>

              <div
                className={`rounded px-2 py-1 transition-colors duration-500 ${
                  stepStage === 1
                    ? 'bg-indigo-950/80 ring-1 ring-indigo-500 text-white'
                    : stepStage > 1
                    ? 'text-slate-300'
                    : 'text-slate-500'
                }`}
              >
                <span className="text-slate-400">(config)# </span>
                ip access-list {aclType} <span className="text-sky-400 font-bold">{aclName}</span>
              </div>

              <div
                className={`rounded px-2 py-1 transition-colors duration-500 ${
                  stepStage === 2
                    ? 'bg-emerald-950/80 ring-1 ring-emerald-500 text-emerald-300'
                    : stepStage > 2
                    ? 'text-emerald-400'
                    : 'text-slate-600'
                }`}
              >
                <span className="text-slate-400">{subPrompt} </span>
                {ruleCmd}
              </div>

              <div
                className={`rounded px-2 py-1 transition-colors duration-500 ${
                  stepStage === 3
                    ? 'bg-slate-800 ring-1 ring-slate-600 text-white'
                    : 'text-slate-600'
                }`}
              >
                <span className="text-slate-400">{subPrompt} </span>
                exit
              </div>
            </div>

            {/* Live Sorted Rule Table */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>ACL: {aclName}</span>
                <span className="font-mono text-[10px]">
                  {stepStage >= 2 ? `Seq ${assignedSeq} added` : 'Existing rules'}
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {rules.map((r) => (
                  <div
                    key={`${r.seq}-${r.body}`}
                    className={`flex items-center justify-between px-3 py-2 font-mono text-[11px] transition-all duration-500 ${
                      r.isNew
                        ? seqMode === 'custom'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 ring-1 ring-inset ring-emerald-500'
                          : 'bg-amber-50 dark:bg-amber-950/50 ring-1 ring-inset ring-amber-500'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`inline-flex w-7 shrink-0 justify-center rounded py-0.5 text-[10px] font-bold ${
                          r.isNew
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {r.seq}
                      </span>
                      <span
                        className={`font-bold uppercase shrink-0 ${
                          r.action === 'permit'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {r.action}
                      </span>
                      <span className="text-slate-700 dark:text-slate-300 truncate">{r.body}</span>
                    </div>
                    {r.isNew && (
                      <span className="ml-2 shrink-0 rounded bg-indigo-100 dark:bg-indigo-900/70 px-1.5 py-0.5 font-sans text-[9px] font-bold text-indigo-700 dark:text-indigo-300">
                        {seqMode === 'custom' ? 'INSERTED' : 'AUTO'}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                stepStage >= 2
                  ? seqMode === 'custom'
                    ? 'bg-emerald-500'
                    : 'bg-amber-500'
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
