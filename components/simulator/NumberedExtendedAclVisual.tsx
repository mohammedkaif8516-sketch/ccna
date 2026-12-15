'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type AclMode = 'standard' | 'extended';
type SyntaxTab = 'host' | 'network' | 'any';
type PacketId = 'https' | 'ssh' | 'dns';

interface TestPacket {
  id: PacketId;
  label: string;
  proto: 'TCP' | 'UDP';
  srcIp: string;
  dstIp: string;
  srcPort: string;
  dstPort: string;
  portKeyword: string;
  extAction: 'permit' | 'deny';
}

const PACKETS: TestPacket[] = [
  {
    id: 'https',
    label: 'HTTPS (443)',
    proto: 'TCP',
    srcIp: '192.168.1.1',
    dstIp: '192.168.2.1',
    srcPort: '51200',
    dstPort: '443',
    portKeyword: 'eq 443',
    extAction: 'permit',
  },
  {
    id: 'ssh',
    label: 'SSH (22)',
    proto: 'TCP',
    srcIp: '192.168.1.1',
    dstIp: '192.168.2.1',
    srcPort: '51204',
    dstPort: '22',
    portKeyword: 'eq 22',
    extAction: 'deny',
  },
  {
    id: 'dns',
    label: 'DNS (53)',
    proto: 'UDP',
    srcIp: '192.168.1.1',
    dstIp: '192.168.2.1',
    srcPort: '54010',
    dstPort: '53',
    portKeyword: 'eq 53',
    extAction: 'deny',
  },
];

const SYNTAX_EXAMPLES: Record<SyntaxTab, { label: string; cli: string }> = {
  host: {
    label: 'Host to Host',
    cli: 'access-list 150 permit tcp host 192.168.1.1 host 192.168.2.1 eq 443',
  },
  network: {
    label: 'Net to Net',
    cli: 'access-list 150 permit tcp 192.168.1.0 0.0.0.255 192.168.2.0 0.0.0.255 eq 443',
  },
  any: {
    label: 'Any to Any',
    cli: 'access-list 150 permit tcp any any eq 443',
  },
};

export default function NumberedExtendedAclVisual() {
  const [aclMode, setAclMode] = useState<AclMode>('extended');
  const [syntaxTab, setSyntaxTab] = useState<SyntaxTab>('host');
  const [pktIdx, setPktIdx] = useState<number>(0);
  const [checkStep, setCheckStep] = useState<number>(-1); // 0..4 for 5-tuple fields, 5 = verdict
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const pkt = PACKETS[pktIdx % PACKETS.length];

  const runInspection = useCallback(
    (idx: number, mode: AclMode, onComplete?: () => void) => {
      clearTimer();
      setPktIdx(idx % PACKETS.length);
      setCheckStep(0);

      if (mode === 'standard') {
        timerRef.current = setTimeout(() => {
          setCheckStep(5);
          timerRef.current = setTimeout(() => {
            if (onComplete) onComplete();
          }, 1400);
        }, 1200);
        return;
      }

      let step = 0;
      const advance = () => {
        step += 1;
        setCheckStep(step);
        if (step < 5) {
          timerRef.current = setTimeout(advance, 850);
        } else {
          timerRef.current = setTimeout(() => {
            if (onComplete) onComplete();
          }, 1400);
        }
      };
      timerRef.current = setTimeout(advance, 850);
    },
    [clearTimer]
  );

  useEffect(() => {
    if (!autoPlay) return;
    runInspection(pktIdx, aclMode, () => {
      setPktIdx((prev) => (prev + 1) % PACKETS.length);
    });
    return () => clearTimer();
  }, [autoPlay, pktIdx, aclMode, runInspection, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleModeChange = (next: AclMode) => {
    clearTimer();
    setAutoPlay(false);
    setAclMode(next);
    setCheckStep(-1);
  };

  const handleStep = () => {
    setAutoPlay(false);
    const nextIdx = (pktIdx + (checkStep === -1 ? 0 : 1)) % PACKETS.length;
    runInspection(nextIdx, aclMode);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setCheckStep(-1);
  };

  const fields = [
    { key: 'proto', label: 'Protocol', value: pkt.proto, stdChecked: false },
    { key: 'srcIp', label: 'Source IP', value: pkt.srcIp, stdChecked: true },
    { key: 'dstIp', label: 'Dest IP', value: pkt.dstIp, stdChecked: false },
    { key: 'srcPort', label: 'Src Port', value: pkt.srcPort, stdChecked: false },
    { key: 'dstPort', label: 'Dst Port', value: `${pkt.dstPort} (${pkt.portKeyword})`, stdChecked: false },
  ];

  // In standard mode, blocking SSH from 192.168.1.1 blocks ALL traffic from 192.168.1.1 (including HTTPS)
  const finalPermitted = aclMode === 'extended' ? pkt.extAction === 'permit' : false;
  const isOverblocked = aclMode === 'standard' && pkt.id === 'https' && checkStep === 5;

  const getCaption = () => {
    if (checkStep === -1) {
      return aclMode === 'standard'
        ? 'Standard ACL (1–99) only checks Source IP — blocking SSH blocks HTTPS too.'
        : 'Extended ACL (100–199, 2000–2699) checks Protocol, Src/Dst IP, and Src/Dst Port.';
    }
    if (checkStep < 5) {
      return aclMode === 'standard'
        ? `Standard ACL checks only Source IP (${pkt.srcIp}) and ignores ports.`
        : `Inspecting ${fields[checkStep].label}: ${fields[checkStep].value}`;
    }
    if (isOverblocked) {
      return 'Over-blocked! Standard ACL dropped HTTPS (443) because it cannot filter by port.';
    }
    return finalPermitted
      ? `Permitted: TCP ${pkt.srcIp} → ${pkt.dstIp} eq 443 matched ACL 150.`
      : `Denied: ${pkt.label} did not match "permit tcp ... eq 443" → blocked.`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Numbered Extended ACL</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            100–199, 2000–2699
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeChange('standard')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              aclMode === 'standard'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Standard ACL (Too Broad)
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('extended')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              aclMode === 'extended'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Extended ACL (Precise)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Packet Selector & Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {PACKETS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  runInspection(idx, aclMode);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                  pktIdx === idx && checkStep !== -1
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                Test {p.label}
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

        {/* 5-Tuple Inspector */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[600px] space-y-3">
            <div className="grid grid-cols-5 gap-2">
              {fields.map((f, idx) => {
                const isUsed = aclMode === 'extended' || f.stdChecked;
                const isActive =
                  (aclMode === 'extended' && checkStep === idx) ||
                  (aclMode === 'standard' && checkStep === 0 && f.stdChecked);
                const isDone =
                  (aclMode === 'extended' && checkStep > idx) ||
                  (aclMode === 'standard' && checkStep === 5 && f.stdChecked);

                return (
                  <div
                    key={f.key}
                    className={`rounded-lg border p-2.5 transition-all duration-500 ${
                      !isUsed
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/40 opacity-45'
                        : isActive
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 ring-2 ring-indigo-500/40'
                        : isDone
                        ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                      <span>{f.label}</span>
                      <span>{isUsed ? (isDone ? '✓' : '5-TUPLE') : 'IGNORED'}</span>
                    </div>
                    <div className="mt-1 font-mono text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {f.value}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Active Rule + Verdict Bar */}
            <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs">
              <div className="font-mono text-slate-700 dark:text-slate-200 truncate">
                {aclMode === 'standard'
                  ? 'ACL 1: deny host 192.168.1.1'
                  : 'ACL 150: permit tcp host 192.168.1.1 host 192.168.2.1 eq 443'}
              </div>
              <span
                className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-bold ${
                  checkStep < 5
                    ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                    : isOverblocked
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    : finalPermitted
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                }`}
              >
                {checkStep < 5
                  ? checkStep === -1
                    ? 'READY'
                    : 'CHECKING...'
                  : isOverblocked
                  ? 'OVER-BLOCKED'
                  : finalPermitted
                  ? 'PERMITTED'
                  : 'DENIED'}
              </span>
            </div>
          </div>
        </div>

        {/* Syntax Pattern Switcher */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(Object.keys(SYNTAX_EXAMPLES) as SyntaxTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSyntaxTab(tab)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  syntaxTab === tab
                    ? 'border-indigo-500 bg-indigo-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {SYNTAX_EXAMPLES[tab].label}
              </button>
            ))}
          </div>
          <div className="w-full overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-emerald-400">
            <div className="min-w-[520px]">(config)# {SYNTAX_EXAMPLES[syntaxTab].cli}</div>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                isOverblocked
                  ? 'bg-amber-500'
                  : checkStep === 5
                  ? finalPermitted
                    ? 'bg-emerald-500'
                    : 'bg-rose-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            eq 80 / www • eq 22 • eq 443 • eq ftp
          </span>
        </div>
      </div>
    </div>
  );
}
