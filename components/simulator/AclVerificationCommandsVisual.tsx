'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type ViewMode = 'raw' | 'filtered';
type CmdId = 'all' | 'one' | 'include' | 'section';

interface CmdDef {
  id: CmdId;
  cmd: string;
  badge: string;
  caption: string;
  lines: Array<{ text: string; highlight?: 'seq' | 'header' | 'match' }>;
}

const COMMANDS: CmdDef[] = [
  {
    id: 'all',
    cmd: '# show ip access-list',
    badge: 'All ACLs + Seq #',
    caption: 'Lists every IP ACL with rule order, sequence numbers, and live match counts.',
    lines: [
      { text: 'Standard IP access list HR_FILTER', highlight: 'header' },
      { text: '    10 deny   host 192.168.10.5 (4 matches)', highlight: 'seq' },
      { text: '    20 permit 192.168.10.0, wildcard bits 0.0.0.255 (128 matches)', highlight: 'seq' },
      { text: 'Extended IP access list 150', highlight: 'header' },
      { text: '    10 permit tcp host 192.168.10.10 host 192.168.20.20 eq www (19 matches)', highlight: 'seq' },
      { text: '    20 deny   tcp host 192.168.10.10 host 192.168.30.30 eq 22 (3 matches)', highlight: 'seq' },
    ],
  },
  {
    id: 'one',
    cmd: '# show ip access-list HR_FILTER',
    badge: 'Single ACL',
    caption: 'Isolates one specific ACL by name or number — ideal on busy routers.',
    lines: [
      { text: 'Standard IP access list HR_FILTER', highlight: 'header' },
      { text: '    10 deny   host 192.168.10.5 (4 matches)', highlight: 'seq' },
      { text: '    20 permit 192.168.10.0, wildcard bits 0.0.0.255 (128 matches)', highlight: 'seq' },
    ],
  },
  {
    id: 'include',
    cmd: '# show run | include 150',
    badge: 'Line Filter',
    caption: 'Filters running-config to show only lines containing "150" (rules + interface bindings).',
    lines: [
      { text: 'ip access-group 150 in', highlight: 'match' },
      { text: 'access-list 150 permit tcp host 192.168.10.10 host 192.168.20.20 eq www', highlight: 'match' },
      { text: 'access-list 150 deny tcp host 192.168.10.10 host 192.168.30.30 eq 22', highlight: 'match' },
    ],
  },
  {
    id: 'section',
    cmd: '# show run | section access-list',
    badge: 'Config Blocks',
    caption: 'Extracts full ACL config blocks from running-config without sequence numbers.',
    lines: [
      { text: 'ip access-list standard HR_FILTER', highlight: 'header' },
      { text: ' deny   192.168.10.5', highlight: 'match' },
      { text: ' permit 192.168.10.0 0.0.0.255', highlight: 'match' },
      { text: 'access-list 150 permit tcp host 192.168.10.10 host 192.168.20.20 eq www', highlight: 'match' },
      { text: 'access-list 150 deny tcp host 192.168.10.10 host 192.168.30.30 eq 22', highlight: 'match' },
    ],
  },
];

const RAW_CONFIG_LINES = [
  'hostname R1',
  'interface GigabitEthernet0/0',
  ' ip address 192.168.10.1 255.255.255.0',
  ' ip access-group 150 in',
  ' duplex auto',
  ' speed auto',
  'interface GigabitEthernet0/1',
  ' ip address 10.0.0.1 255.255.255.252',
  'router ospf 1',
  ' network 192.168.10.0 0.0.0.255 area 0',
  'ip access-list standard HR_FILTER',
  ' deny   192.168.10.5',
  ' permit 192.168.10.0 0.0.0.255',
  'access-list 150 permit tcp host 192.168.10.10 host 192.168.20.20 eq www',
  'access-list 150 deny tcp host 192.168.10.10 host 192.168.30.30 eq 22',
  'line vty 0 4',
  ' login local',
];

export default function AclVerificationCommandsVisual() {
  const [viewMode, setViewMode] = useState<ViewMode>('filtered');
  const [cmdIdx, setCmdIdx] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    timerRef.current = setTimeout(() => {
      setCmdIdx((prev) => (prev + 1) % COMMANDS.length);
    }, 2200);
    return () => clearTimer();
  }, [autoPlay, cmdIdx, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const activeCmd = COMMANDS[cmdIdx % COMMANDS.length];

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    setViewMode('filtered');
    setCmdIdx((prev) => (prev + 1) % COMMANDS.length);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setViewMode('filtered');
    setCmdIdx(0);
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">ACL Verification Commands</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            Privileged EXEC (#)
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setViewMode('raw');
            }}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              viewMode === 'raw'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Raw show run (Cluttered)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('filtered')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              viewMode === 'filtered'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Targeted Commands (Clean)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Command Selector & Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {COMMANDS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  clearTimer();
                  setAutoPlay(false);
                  setViewMode('filtered');
                  setCmdIdx(idx);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                  viewMode === 'filtered' && cmdIdx === idx
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                {item.badge}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setViewMode('filtered');
                setAutoPlay((v) => !v);
              }}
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

        {/* Terminal Output Window */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200">
          <div className="min-w-[560px] space-y-2">
            {/* Command Prompt Line */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-emerald-400 font-bold">
                R1{viewMode === 'raw' ? '# show running-config' : activeCmd.cmd}
              </span>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                {viewMode === 'raw'
                  ? `${RAW_CONFIG_LINES.length} lines (no seq #)`
                  : `${activeCmd.lines.length} lines`}
              </span>
            </div>

            {/* Output Lines */}
            {viewMode === 'raw' ? (
              <div className="space-y-0.5 max-h-56 overflow-y-auto pr-1">
                {RAW_CONFIG_LINES.map((line, i) => {
                  const isAclLine =
                    line.includes('access-list') ||
                    line.includes('access-group') ||
                    line.startsWith(' deny') ||
                    line.startsWith(' permit');
                  return (
                    <div
                      key={`${i}-${line}`}
                      className={`px-2 py-0.5 rounded ${
                        isAclLine ? 'text-amber-300 bg-amber-950/30' : 'text-slate-500'
                      }`}
                    >
                      {line}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-1 py-1">
                {activeCmd.lines.map((line, i) => (
                  <div
                    key={`${i}-${line.text}`}
                    className={`rounded px-2 py-1 transition-colors duration-500 ${
                      line.highlight === 'header'
                        ? 'text-sky-400 font-bold bg-sky-950/30'
                        : line.highlight === 'seq'
                        ? 'text-emerald-300 bg-emerald-950/30'
                        : 'text-indigo-300 bg-indigo-950/30'
                    }`}
                  >
                    {line.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                viewMode === 'raw' ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
            <span>
              {viewMode === 'raw'
                ? 'Raw show run buries ACL rules in hundreds of lines and hides sequence numbers.'
                : activeCmd.caption}
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Seq # shown in show ip access-list
          </span>
        </div>
      </div>
    </div>
  );
}
