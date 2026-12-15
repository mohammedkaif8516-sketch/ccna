'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type Mode = 'no-acl' | 'std-acl';
type PacketId = 'host-blocked' | 'net-allowed' | 'other-net';

interface TestPacket {
  id: PacketId;
  label: string;
  srcIp: string;
  dstIp: string;
  dstPort: string;
  matchIdx: number;
}

interface RuleDef {
  seq: string;
  syntaxTag: 'host' | 'network' | 'any' | 'implicit';
  action: 'permit' | 'deny';
  cli: string;
  hidden?: boolean;
}

const PACKETS: TestPacket[] = [
  {
    id: 'host-blocked',
    label: '192.168.10.1',
    srcIp: '192.168.10.1',
    dstIp: '10.0.0.50',
    dstPort: 'TCP 443',
    matchIdx: 0,
  },
  {
    id: 'net-allowed',
    label: '192.168.10.25',
    srcIp: '192.168.10.25',
    dstIp: '10.0.0.50',
    dstPort: 'TCP 80',
    matchIdx: 1,
  },
  {
    id: 'other-net',
    label: '172.16.5.9',
    srcIp: '172.16.5.9',
    dstIp: '10.0.0.50',
    dstPort: 'TCP 22',
    matchIdx: 2,
  },
];

const RULES: RuleDef[] = [
  {
    seq: '10',
    syntaxTag: 'host',
    action: 'deny',
    cli: 'access-list 1 deny host 192.168.10.1',
  },
  {
    seq: '20',
    syntaxTag: 'network',
    action: 'permit',
    cli: 'access-list 1 permit 192.168.10.0 0.0.0.255',
  },
  {
    seq: '30',
    syntaxTag: 'any',
    action: 'permit',
    cli: 'access-list 1 permit any',
  },
  {
    seq: '—',
    syntaxTag: 'implicit',
    action: 'deny',
    cli: 'deny any (implicit — hidden)',
    hidden: true,
  },
];

export default function NumberedStandardAclVisual() {
  const [mode, setMode] = useState<Mode>('std-acl');
  const [selectedPkt, setSelectedPkt] = useState<PacketId>('host-blocked');
  const [scanIdx, setScanIdx] = useState<number>(-1);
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

  const runMatch = useCallback(
    (pktId: PacketId, activeMode: Mode, onComplete?: () => void) => {
      clearTimer();
      setSelectedPkt(pktId);
      setMatchedIdx(-1);

      if (activeMode === 'no-acl') {
        setScanIdx(-1);
        timerRef.current = setTimeout(() => {
          if (onComplete) onComplete();
        }, 1500);
        return;
      }

      const target = PACKETS.find((p) => p.id === pktId)!.matchIdx;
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
    runMatch(p.id, mode, () => {
      setTourIdx((prev) => (prev + 1) % PACKETS.length);
    });
    return () => clearTimer();
  }, [autoPlay, tourIdx, mode, runMatch, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleModeToggle = (next: Mode) => {
    clearTimer();
    setAutoPlay(false);
    setMode(next);
    setScanIdx(-1);
    setMatchedIdx(-1);
  };

  const handlePacketClick = (id: PacketId, idx: number) => {
    setAutoPlay(false);
    setTourIdx(idx);
    runMatch(id, mode);
  };

  const handleStep = () => {
    setAutoPlay(false);
    const nextIdx = (tourIdx + (scanIdx === -1 ? 0 : 1)) % PACKETS.length;
    setTourIdx(nextIdx);
    runMatch(PACKETS[nextIdx].id, mode);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setScanIdx(-1);
    setMatchedIdx(-1);
  };

  const getCaption = () => {
    if (mode === 'no-acl') {
      return `No Standard ACL: rogue host ${pkt.srcIp} reaches ${pkt.dstIp} unchecked.`;
    }
    if (scanIdx === -1) {
      return 'Standard ACL (1–99, 1300–1999) inspects ONLY the Source IP address.';
    }
    if (matchedRule) {
      return `Src ${pkt.srcIp} matched Seq ${matchedRule.seq} (${matchedRule.syntaxTag}) → ${matchedRule.action.toUpperCase()}.`;
    }
    return `Checking Src ${pkt.srcIp} against Seq ${RULES[scanIdx].seq} (Dst IP & Port ignored).`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Numbered Standard ACL</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            Range: 1–99, 1300–1999
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('no-acl')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'no-acl'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            No Filter (Problem)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('std-acl')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'std-acl'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            ACL 1 Active (Fix)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Controls Toolbar */}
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
                Src: {p.label}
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

        {/* Packet Header + Rule Matcher */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[580px] space-y-3">
            {/* Packet Header Strip: Emphasize Source IP ONLY */}
            <div className="grid grid-cols-3 gap-2">
              <div
                className={`rounded-lg border p-2.5 transition-all duration-500 ${
                  mode === 'std-acl'
                    ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/50 ring-2 ring-indigo-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                  <span className="text-indigo-600 dark:text-indigo-400">Source IP</span>
                  <span className="rounded bg-indigo-600 px-1.5 py-0.5 text-[9px] text-white">
                    {mode === 'std-acl' ? 'CHECKED' : 'UNCHECKED'}
                  </span>
                </div>
                <div className="mt-1 font-mono text-sm font-bold">{pkt.srcIp}</div>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/40 p-2.5 opacity-50">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
                  <span>Destination IP</span>
                  <span>IGNORED</span>
                </div>
                <div className="mt-1 font-mono text-sm text-slate-500">{pkt.dstIp}</div>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/40 p-2.5 opacity-50">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
                  <span>Protocol / Port</span>
                  <span>IGNORED</span>
                </div>
                <div className="mt-1 font-mono text-sm text-slate-500">{pkt.dstPort}</div>
              </div>
            </div>

            {/* ACL 1 Table or Open State */}
            {mode === 'no-acl' ? (
              <div className="rounded-xl border-2 border-dashed border-amber-400 dark:border-amber-600 bg-amber-50/60 dark:bg-amber-950/20 p-4 text-center font-mono text-xs text-amber-800 dark:text-amber-300">
                No Standard ACL configured — {pkt.srcIp} forwarded directly to {pkt.dstIp}.
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <span>Standard ACL 1 (Source-Based)</span>
                  <span className="font-mono text-[10px]">host | network + wildcard | any</span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {RULES.map((rule, idx) => {
                    const isScanning = scanIdx === idx && matchedIdx !== idx;
                    const isMatched = matchedIdx === idx;
                    const isSkipped = matchedIdx >= 0 && idx > matchedIdx;

                    return (
                      <div
                        key={rule.cli}
                        className={`flex items-center justify-between px-3 py-2 font-mono text-xs transition-all duration-500 ${
                          rule.hidden
                            ? 'border-t-2 border-dashed border-rose-300 dark:border-rose-800/80 bg-rose-50/30 dark:bg-rose-950/20'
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
                          <span className="inline-flex w-7 justify-center rounded bg-slate-100 dark:bg-slate-800 py-0.5 text-[11px] font-bold">
                            {rule.seq}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-sans font-bold uppercase ${
                              rule.syntaxTag === 'host'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : rule.syntaxTag === 'network'
                                ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                                : rule.syntaxTag === 'any'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                            }`}
                          >
                            {rule.syntaxTag}
                          </span>
                          <span className="text-slate-800 dark:text-slate-200">{rule.cli}</span>
                        </div>
                        <span className="text-[10px] font-sans font-bold">
                          {isMatched
                            ? rule.action === 'permit'
                              ? 'PERMITTED'
                              : 'DENIED'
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
            )}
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
            Source IP only
          </span>
        </div>
      </div>
    </div>
  );
}
