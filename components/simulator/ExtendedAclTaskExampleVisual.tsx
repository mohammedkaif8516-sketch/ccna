'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type OrderMode = 'wrong-order' | 'correct-order';
type ServiceId = 'web' | 'telnet' | 'ssh' | 'ftp' | 'tftp' | 'other30';

interface ServicePacket {
  id: ServiceId;
  label: string;
  proto: 'TCP' | 'UDP' | 'ICMP';
  dstIp: string;
  port: string;
  expected: 'permit' | 'deny';
}

interface AclRule {
  seq: string;
  action: 'permit' | 'deny';
  cli: string;
  hidden?: boolean;
  matches: (p: ServicePacket) => boolean;
}

const PACKETS: ServicePacket[] = [
  { id: 'web', label: 'Web (80)', proto: 'TCP', dstIp: '192.168.20.20', port: '80', expected: 'permit' },
  { id: 'telnet', label: 'Telnet (23)', proto: 'TCP', dstIp: '192.168.30.30', port: '23', expected: 'permit' },
  { id: 'ssh', label: 'SSH (22)', proto: 'TCP', dstIp: '192.168.30.30', port: '22', expected: 'deny' },
  { id: 'ftp', label: 'FTP (21)', proto: 'TCP', dstIp: '192.168.50.100', port: '21', expected: 'deny' },
  { id: 'tftp', label: 'TFTP (69)', proto: 'UDP', dstIp: '192.168.50.100', port: '69', expected: 'permit' },
  { id: 'other30', label: 'Ping .30.5', proto: 'ICMP', dstIp: '192.168.30.5', port: '—', expected: 'permit' },
];

function buildRules(mode: OrderMode): AclRule[] {
  const rWeb: AclRule = {
    seq: '10',
    action: 'permit',
    cli: 'access-list 150 permit tcp host 192.168.10.10 host 192.168.20.20 eq www',
    matches: (p) => p.proto === 'TCP' && p.dstIp === '192.168.20.20' && p.port === '80',
  };
  const rTelnet: AclRule = {
    seq: '20',
    action: 'permit',
    cli: 'access-list 150 permit tcp host 192.168.10.10 host 192.168.30.30 eq 23',
    matches: (p) => p.proto === 'TCP' && p.dstIp === '192.168.30.30' && p.port === '23',
  };
  const rSsh: AclRule = {
    seq: mode === 'correct-order' ? '30' : '60',
    action: 'deny',
    cli: 'access-list 150 deny tcp host 192.168.10.10 host 192.168.30.30 eq 22',
    matches: (p) => p.proto === 'TCP' && p.dstIp === '192.168.30.30' && p.port === '22',
  };
  const rFtp: AclRule = {
    seq: '40',
    action: 'deny',
    cli: 'access-list 150 deny tcp host 192.168.10.10 host 192.168.50.100 eq 21',
    matches: (p) => p.proto === 'TCP' && p.dstIp === '192.168.50.100' && p.port === '21',
  };
  const rTftp: AclRule = {
    seq: '50',
    action: 'permit',
    cli: 'access-list 150 permit udp host 192.168.10.10 host 192.168.50.100 eq 69',
    matches: (p) => p.proto === 'UDP' && p.dstIp === '192.168.50.100' && p.port === '69',
  };
  const rRest30: AclRule = {
    seq: mode === 'correct-order' ? '60' : '30',
    action: 'permit',
    cli: 'access-list 150 permit ip host 192.168.10.10 192.168.30.0 0.0.0.255',
    matches: (p) => p.dstIp.startsWith('192.168.30.'),
  };
  const rImplicit: AclRule = {
    seq: '—',
    action: 'deny',
    cli: 'deny ip any any (implicit — hidden)',
    hidden: true,
    matches: () => true,
  };

  if (mode === 'wrong-order') {
    return [rWeb, rTelnet, rRest30, rFtp, rTftp, rSsh, rImplicit];
  }
  return [rWeb, rTelnet, rSsh, rFtp, rTftp, rRest30, rImplicit];
}

export default function ExtendedAclTaskExampleVisual() {
  const [orderMode, setOrderMode] = useState<OrderMode>('correct-order');
  const [pktIdx, setPktIdx] = useState<number>(2); // Default to SSH to highlight the key rule
  const [scanIdx, setScanIdx] = useState<number>(-1);
  const [matchedIdx, setMatchedIdx] = useState<number>(-1);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const rules = buildRules(orderMode);
  const pkt = PACKETS[pktIdx % PACKETS.length];
  const matchedRule = matchedIdx >= 0 ? rules[matchedIdx] : null;
  const isLeakBug = matchedRule !== null && matchedRule.action !== pkt.expected;

  const runScan = useCallback(
    (idx: number, mode: OrderMode, onComplete?: () => void) => {
      clearTimer();
      const targetPkt = PACKETS[idx % PACKETS.length];
      const activeRules = buildRules(mode);
      const matchTarget = activeRules.findIndex((r) => r.matches(targetPkt));

      setPktIdx(idx % PACKETS.length);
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
          }, 1100);
        } else {
          step += 1;
          timerRef.current = setTimeout(tick, 950);
        }
      };

      tick();
    },
    [clearTimer]
  );

  useEffect(() => {
    if (!autoPlay) return;
    runScan(pktIdx, orderMode, () => {
      setPktIdx((prev) => (prev + 1) % PACKETS.length);
    });
    return () => clearTimer();
  }, [autoPlay, pktIdx, orderMode, runScan, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleModeToggle = (next: OrderMode) => {
    clearTimer();
    setAutoPlay(false);
    setOrderMode(next);
    setScanIdx(-1);
    setMatchedIdx(-1);
  };

  const handleStep = () => {
    setAutoPlay(false);
    const nextIdx = (pktIdx + (scanIdx === -1 ? 0 : 1)) % PACKETS.length;
    runScan(nextIdx, orderMode);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setScanIdx(-1);
    setMatchedIdx(-1);
  };

  const getCaption = () => {
    if (scanIdx === -1) {
      return orderMode === 'wrong-order'
        ? 'Trap: permit ip to 192.168.30.0/24 at Seq 30 shadows deny SSH at Seq 60.'
        : 'Source 192.168.10.10: specific deny rules sit before the broad 192.168.30.0/24 permit.';
    }
    if (matchedRule) {
      if (isLeakBug) {
        return `Leak! SSH (TCP 22) hit broad Seq 30 and was PERMITTED instead of denied.`;
      }
      return `${pkt.label} → ${pkt.dstIp} matched Seq ${matchedRule.seq} → ${matchedRule.action.toUpperCase()}.`;
    }
    return `Checking ${pkt.label} (${pkt.proto} → ${pkt.dstIp}) against Seq ${rules[scanIdx]?.seq}...`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Extended ACL 150 Task</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            Src: 192.168.10.10
          </span>
        </div>

        {/* Why Order Matters Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('wrong-order')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              orderMode === 'wrong-order'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Broad First (SSH Leaks)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('correct-order')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              orderMode === 'correct-order'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Deny SSH First (Fix)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Service Packet Chips + Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {PACKETS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  runScan(idx, orderMode);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                  pktIdx === idx && scanIdx !== -1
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

        {/* Rule Table + Active Packet */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[620px] space-y-3">
            {/* Active Packet Banner */}
            <div className="flex items-center justify-between rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono">
              <div className="flex items-center gap-3">
                <span className="rounded bg-indigo-600 px-2 py-0.5 text-[10px] font-sans font-bold text-white">
                  {pkt.proto}
                </span>
                <span>192.168.10.10 → {pkt.dstIp}</span>
                {pkt.port !== '—' && (
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                    port {pkt.port}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-sans text-slate-500">
                  Goal: {pkt.expected.toUpperCase()}
                </span>
                {matchedRule && (
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-sans font-bold ${
                      isLeakBug
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : matchedRule.action === 'permit'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                    }`}
                  >
                    {isLeakBug
                      ? 'LEAKED!'
                      : matchedRule.action === 'permit'
                      ? 'PERMITTED'
                      : 'DENIED'}
                  </span>
                )}
              </div>
            </div>

            {/* ACL 150 Table */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {rules.map((rule, idx) => {
                  const isScanning = scanIdx === idx && matchedIdx !== idx;
                  const isMatched = matchedIdx === idx;
                  const isSkipped = matchedIdx >= 0 && idx > matchedIdx;

                  return (
                    <div
                      key={`${rule.seq}-${rule.cli}`}
                      className={`flex items-center justify-between px-3 py-1.5 font-mono text-[11px] transition-all duration-500 ${
                        rule.hidden
                          ? 'border-t-2 border-dashed border-rose-300 dark:border-rose-800/80 bg-rose-50/30 dark:bg-rose-950/20'
                          : ''
                      } ${
                        isMatched
                          ? isLeakBug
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
                        <span className="inline-flex w-6 justify-center rounded bg-slate-100 dark:bg-slate-800 py-0.5 text-[10px] font-bold">
                          {rule.seq}
                        </span>
                        <span className="text-slate-800 dark:text-slate-200">{rule.cli}</span>
                      </div>
                      <span className="text-[10px] font-sans font-bold ml-2 shrink-0">
                        {isMatched
                          ? isLeakBug
                            ? 'SHADOWED!'
                            : 'MATCH'
                          : isScanning
                          ? 'CHECK'
                          : isSkipped
                          ? 'SKIP'
                          : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                isLeakBug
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
            FTP: TCP 21 • TFTP: UDP 69
          </span>
        </div>
      </div>
    </div>
  );
}
