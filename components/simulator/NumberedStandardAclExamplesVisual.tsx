'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type OrderMode = 'wrong' | 'correct';
type ReqTab = 'req1' | 'req2';

interface RuleRow {
  seq: string;
  action: 'permit' | 'deny';
  cli: string;
  hidden?: boolean;
  matches: (ip: string) => boolean;
}

interface TestHost {
  ip: string;
  tag: string;
  expected: 'permit' | 'deny';
}

const REQ1_HOSTS: TestHost[] = [
  { ip: '192.168.10.1', tag: 'Blocked Host', expected: 'deny' },
  { ip: '192.168.10.50', tag: 'Rest of .10.0/24', expected: 'permit' },
  { ip: '192.168.20.2', tag: 'Allowed .20 Host', expected: 'permit' },
  { ip: '192.168.20.30', tag: 'Unlisted Host', expected: 'deny' },
];

const REQ2_HOSTS: TestHost[] = [
  { ip: '192.168.100.1', tag: 'Blocked Host', expected: 'deny' },
  { ip: '192.168.100.2', tag: 'Blocked Host', expected: 'deny' },
  { ip: '10.1.1.5', tag: 'Other Traffic', expected: 'permit' },
];

function getRules(req: ReqTab, order: OrderMode): RuleRow[] {
  if (req === 'req1') {
    const specificDenies: RuleRow[] = [
      {
        seq: order === 'correct' ? '10' : '20',
        action: 'deny',
        cli: 'access-list 1 deny host 192.168.10.1',
        matches: (ip) => ip === '192.168.10.1',
      },
      {
        seq: order === 'correct' ? '20' : '30',
        action: 'deny',
        cli: 'access-list 1 deny host 192.168.10.10',
        matches: (ip) => ip === '192.168.10.10',
      },
    ];
    const broadPermit: RuleRow = {
      seq: order === 'correct' ? '30' : '10',
      action: 'permit',
      cli: 'access-list 1 permit 192.168.10.0 0.0.0.255',
      matches: (ip) => ip.startsWith('192.168.10.'),
    };
    const rest: RuleRow[] = [
      {
        seq: '40',
        action: 'permit',
        cli: 'access-list 1 permit host 192.168.20.1',
        matches: (ip) => ip === '192.168.20.1',
      },
      {
        seq: '50',
        action: 'permit',
        cli: 'access-list 1 permit host 192.168.20.2',
        matches: (ip) => ip === '192.168.20.2',
      },
      {
        seq: '60',
        action: 'permit',
        cli: 'access-list 1 permit host 192.168.20.200',
        matches: (ip) => ip === '192.168.20.200',
      },
      {
        seq: '—',
        action: 'deny',
        cli: 'deny any (implicit — hidden)',
        hidden: true,
        matches: () => true,
      },
    ];

    return order === 'correct'
      ? [...specificDenies, broadPermit, ...rest]
      : [broadPermit, ...specificDenies, ...rest];
  }

  // Requirement 2 (ACL 9)
  const deny1: RuleRow = {
    seq: order === 'correct' ? '10' : '20',
    action: 'deny',
    cli: 'access-list 9 deny host 192.168.100.1',
    matches: (ip) => ip === '192.168.100.1',
  };
  const deny2: RuleRow = {
    seq: order === 'correct' ? '20' : '30',
    action: 'deny',
    cli: 'access-list 9 deny host 192.168.100.2',
    matches: (ip) => ip === '192.168.100.2',
  };
  const permitAny: RuleRow = {
    seq: order === 'correct' ? '30' : '10',
    action: 'permit',
    cli: 'access-list 9 permit any',
    matches: () => true,
  };

  return order === 'correct' ? [deny1, deny2, permitAny] : [permitAny, deny1, deny2];
}

export default function NumberedStandardAclExamplesVisual() {
  const [reqTab, setReqTab] = useState<ReqTab>('req1');
  const [orderMode, setOrderMode] = useState<OrderMode>('correct');
  const [hostIdx, setHostIdx] = useState<number>(0);
  const [scanIdx, setScanIdx] = useState<number>(-1);
  const [matchedIdx, setMatchedIdx] = useState<number>(-1);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const hosts = reqTab === 'req1' ? REQ1_HOSTS : REQ2_HOSTS;
  const rules = getRules(reqTab, orderMode);
  const activeHost = hosts[hostIdx % hosts.length];
  const matchedRule = matchedIdx >= 0 ? rules[matchedIdx] : null;

  const runScan = useCallback(
    (idx: number, req: ReqTab, order: OrderMode, onComplete?: () => void) => {
      clearTimer();
      const list = req === 'req1' ? REQ1_HOSTS : REQ2_HOSTS;
      const targetRules = getRules(req, order);
      const host = list[idx % list.length];
      const matchTarget = targetRules.findIndex((r) => r.matches(host.ip));

      setHostIdx(idx % list.length);
      setMatchedIdx(-1);

      let step = 0;
      const tick = () => {
        setScanIdx(step);
        if (step === matchTarget) {
          timerRef.current = setTimeout(() => {
            setMatchedIdx(step);
            timerRef.current = setTimeout(() => {
              if (onComplete) onComplete();
            }, 1400);
          }, 1200);
        } else {
          step += 1;
          timerRef.current = setTimeout(tick, 1100);
        }
      };

      tick();
    },
    [clearTimer]
  );

  useEffect(() => {
    if (!autoPlay) return;
    runScan(hostIdx, reqTab, orderMode, () => {
      setHostIdx((prev) => (prev + 1) % hosts.length);
    });
    return () => clearTimer();
  }, [autoPlay, hostIdx, reqTab, orderMode, hosts.length, runScan, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleReqChange = (next: ReqTab) => {
    clearTimer();
    setAutoPlay(false);
    setReqTab(next);
    setHostIdx(0);
    setScanIdx(-1);
    setMatchedIdx(-1);
  };

  const handleOrderChange = (next: OrderMode) => {
    clearTimer();
    setAutoPlay(false);
    setOrderMode(next);
    setScanIdx(-1);
    setMatchedIdx(-1);
  };

  const handleStep = () => {
    setAutoPlay(false);
    const nextIdx = (hostIdx + (scanIdx === -1 ? 0 : 1)) % hosts.length;
    runScan(nextIdx, reqTab, orderMode);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setScanIdx(-1);
    setMatchedIdx(-1);
  };

  const isShadowBug =
    matchedRule !== null && matchedRule.action !== activeHost.expected;

  const getCaption = () => {
    if (scanIdx === -1) {
      return orderMode === 'wrong'
        ? 'Wrong order: broad permit at Seq 10 shadows the specific deny rules below it.'
        : 'Correct order: specific deny rules sit above the broader permit rules.';
    }
    if (matchedRule) {
      if (isShadowBug) {
        return `Bug! ${activeHost.ip} hit broad Seq ${matchedRule.seq} and was PERMITTED instead of denied.`;
      }
      if (matchedRule.hidden) {
        return `${activeHost.ip} matched no explicit rule → blocked by Implicit Deny.`;
      }
      return `${activeHost.ip} matched Seq ${matchedRule.seq} → ${matchedRule.action.toUpperCase()} as required.`;
    }
    return `Checking ${activeHost.ip} against Seq ${rules[scanIdx]?.seq}...`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Standard ACL Rule Order</span>
          <div className="inline-flex rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => handleReqChange('req1')}
              className={`rounded px-2 py-0.5 font-semibold ${
                reqTab === 'req1'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              ACL 1
            </button>
            <button
              type="button"
              onClick={() => handleReqChange('req2')}
              className={`rounded px-2 py-0.5 font-semibold ${
                reqTab === 'req2'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              ACL 9
            </button>
          </div>
        </div>

        {/* Why Order Matters Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleOrderChange('wrong')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              orderMode === 'wrong'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Broad First (Problem)
          </button>
          <button
            type="button"
            onClick={() => handleOrderChange('correct')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              orderMode === 'correct'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Specific First (Fix)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Test Packet Chips & Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {hosts.map((h, idx) => (
              <button
                key={h.ip}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  runScan(idx, reqTab, orderMode);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                  hostIdx === idx && scanIdx !== -1
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                {h.ip}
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

        {/* Rule Table & Result */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[580px] grid grid-cols-[155px_1fr_135px] items-center gap-3">
            {/* Active Host */}
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 p-3 text-center space-y-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Source IP
              </div>
              <div className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {activeHost.ip}
              </div>
              <div className="text-[11px] text-slate-500">{activeHost.tag}</div>
              <div className="pt-1">
                <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                  Goal: {activeHost.expected.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Ordered Rules */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>{reqTab === 'req1' ? 'ACL 1 Rule Table' : 'ACL 9 Rule Table'}</span>
                <span className="font-mono text-[10px]">
                  {orderMode === 'wrong' ? 'Broad rule on top!' : 'Specific → Broad'}
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {rules.map((rule, idx) => {
                  const isScanning = scanIdx === idx && matchedIdx !== idx;
                  const isMatched = matchedIdx === idx;
                  const isSkipped = matchedIdx >= 0 && idx > matchedIdx;

                  return (
                    <div
                      key={`${rule.seq}-${rule.cli}`}
                      className={`flex items-center justify-between px-3 py-1.5 font-mono text-xs transition-all duration-500 ${
                        rule.hidden
                          ? 'border-t-2 border-dashed border-rose-300 dark:border-rose-800/80 bg-rose-50/30 dark:bg-rose-950/20'
                          : ''
                      } ${
                        isMatched
                          ? isShadowBug
                            ? 'bg-amber-100 dark:bg-amber-950/70 ring-1 ring-inset ring-amber-500'
                            : rule.action === 'permit'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 ring-1 ring-inset ring-emerald-500'
                            : 'bg-rose-100 dark:bg-rose-950/70 ring-1 ring-inset ring-rose-500'
                          : isScanning
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 ring-1 ring-inset ring-indigo-400'
                          : isSkipped
                          ? 'opacity-35'
                          : ''
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="inline-flex w-7 justify-center rounded bg-slate-100 dark:bg-slate-800 py-0.5 text-[10px] font-bold">
                          {rule.seq}
                        </span>
                        <span className="text-slate-800 dark:text-slate-200">{rule.cli}</span>
                      </div>
                      <span className="text-[10px] font-sans font-bold ml-2 shrink-0">
                        {isMatched
                          ? isShadowBug
                            ? 'SHADOWED!'
                            : 'MATCH'
                          : isScanning
                          ? 'CHECK'
                          : isSkipped
                          ? 'SKIPPED'
                          : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Outcome */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-center space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Result
              </div>
              {matchedRule ? (
                <span
                  className={`inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${
                    isShadowBug
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : matchedRule.action === 'permit'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                  }`}
                >
                  {isShadowBug
                    ? 'LEAKED!'
                    : matchedRule.action === 'permit'
                    ? 'PERMITTED'
                    : 'DENIED'}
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
                isShadowBug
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
        </div>
      </div>
    </div>
  );
}
