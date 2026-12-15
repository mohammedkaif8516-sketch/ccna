'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type ViewMode = 'blind' | 'verify';
type CmdId = 'translations' | 'section-nat' | 'acl' | 'intf' | 'clear' | 'debug';

interface NatEntry {
  proto: string;
  insideGlobal: string;
  insideLocal: string;
  outsideLocal: string;
  outsideGlobal: string;
  isStatic?: boolean;
}

const INITIAL_ENTRIES: NatEntry[] = [
  {
    proto: '---',
    insideGlobal: '150.10.10.100',
    insideLocal: '192.168.1.1',
    outsideLocal: '---',
    outsideGlobal: '---',
    isStatic: true,
  },
  {
    proto: 'tcp',
    insideGlobal: '203.0.113.5:1024',
    insideLocal: '192.168.1.10:51001',
    outsideLocal: '8.8.8.8:443',
    outsideGlobal: '8.8.8.8:443',
  },
  {
    proto: 'tcp',
    insideGlobal: '203.0.113.5:1025',
    insideLocal: '192.168.1.11:51002',
    outsideLocal: '1.1.1.1:443',
    outsideGlobal: '1.1.1.1:443',
  },
];

const CMD_LIST: Array<{ id: CmdId; label: string; cmd: string; labOnly?: boolean }> = [
  { id: 'translations', label: 'NAT Table', cmd: '# show ip nat translations' },
  { id: 'section-nat', label: 'NAT Config', cmd: '# show run | section nat' },
  { id: 'acl', label: 'NAT ACL', cmd: '# show ip access-list' },
  { id: 'intf', label: 'Interfaces', cmd: '# show run interface f0/0' },
  { id: 'clear', label: 'Clear *', cmd: '# clear ip nat translation *' },
  { id: 'debug', label: 'Debug (Lab)', cmd: '# debug ip nat translations', labOnly: true },
];

export default function NatVerificationCommandsVisual() {
  const [viewMode, setViewMode] = useState<ViewMode>('verify');
  const [cmdId, setCmdId] = useState<CmdId>('translations');
  const [entries, setEntries] = useState<NatEntry[]>(INITIAL_ENTRIES);
  const [cleared, setCleared] = useState<boolean>(false);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const selectCommand = useCallback((id: CmdId) => {
    setCmdId(id);
    if (id === 'clear') {
      // Clear dynamic entries, keep static entry
      setEntries(INITIAL_ENTRIES.filter((e) => e.isStatic));
      setCleared(true);
    } else if (id === 'translations' && cleared) {
      // Keep current state until user refreshes or resets
    }
  }, [cleared]);

  useEffect(() => {
    if (!autoPlay) return;
    timerRef.current = setTimeout(() => {
      const idx = CMD_LIST.findIndex((c) => c.id === cmdId);
      const next = CMD_LIST[(idx + 1) % CMD_LIST.length];
      if (next.id === 'translations') {
        setEntries(INITIAL_ENTRIES);
        setCleared(false);
      }
      selectCommand(next.id);
    }, 2200);
    return () => clearTimer();
  }, [autoPlay, cmdId, selectCommand, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    setViewMode('verify');
    const idx = CMD_LIST.findIndex((c) => c.id === cmdId);
    const next = CMD_LIST[(idx + 1) % CMD_LIST.length];
    if (next.id === 'translations') {
      setEntries(INITIAL_ENTRIES);
      setCleared(false);
    }
    selectCommand(next.id);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setViewMode('verify');
    setCmdId('translations');
    setEntries(INITIAL_ENTRIES);
    setCleared(false);
  };

  const activeCmd = CMD_LIST.find((c) => c.id === cmdId)!;

  const getCaption = () => {
    if (viewMode === 'blind') {
      return 'Without NAT verification commands, missing inside/outside tags or stale tables stay invisible.';
    }
    if (cmdId === 'translations') {
      return cleared
        ? 'Dynamic entries cleared — only static mapping remains until new traffic arrives.'
        : 'show ip nat translations displays active Inside/Outside Local & Global mappings.';
    }
    if (cmdId === 'section-nat') {
      return 'show run | section nat isolates all NAT rules, pools, and interface roles.';
    }
    if (cmdId === 'acl') {
      return 'show ip access-list verifies which private subnets are matched for NAT.';
    }
    if (cmdId === 'intf') {
      return 'show run interface confirms ip nat inside / ip nat outside placement.';
    }
    if (cmdId === 'clear') {
      return 'clear ip nat translation * refreshes all dynamic NAT entries immediately.';
    }
    return 'debug ip nat translations shows live packet translations — LAB ONLY, never in production.';
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">NAT Verification & Troubleshooting</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            EXEC (#)
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setViewMode('blind');
            }}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              viewMode === 'blind'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Guessing (Problem)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('verify')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              viewMode === 'verify'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Verify Commands (Fix)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Command Selector & Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {CMD_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  clearTimer();
                  setAutoPlay(false);
                  setViewMode('verify');
                  selectCommand(item.id);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                  viewMode === 'verify' && cmdId === item.id
                    ? item.labOnly
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                      : 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setViewMode('verify');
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

        {/* Terminal Stage */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200">
          {viewMode === 'blind' ? (
            <div className="min-w-[540px] py-8 text-center space-y-2">
              <div className="inline-flex rounded-full border border-rose-800 bg-rose-950/80 px-3 py-1 text-xs text-rose-300">
                Internet unreachable from LAN 192.168.1.0/24
              </div>
              <div className="text-slate-400">
                Is the ACL wrong? Missing ip nat inside? Stale translation table?
              </div>
              <button
                type="button"
                onClick={() => setViewMode('verify')}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 font-sans text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Run # show ip nat translations
              </button>
            </div>
          ) : (
            <div className="min-w-[580px] space-y-2.5">
              {/* Prompt Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-emerald-400">R1{activeCmd.cmd}</span>
                <div className="flex items-center gap-2">
                  {activeCmd.labOnly && (
                    <span className="rounded bg-rose-600 px-2 py-0.5 font-sans text-[10px] font-bold text-white">
                      LAB ONLY — HIGH CPU
                    </span>
                  )}
                  {cleared && cmdId === 'translations' && (
                    <button
                      type="button"
                      onClick={() => {
                        setEntries(INITIAL_ENTRIES);
                        setCleared(false);
                      }}
                      className="rounded bg-indigo-600 px-2 py-0.5 font-sans text-[10px] font-semibold text-white hover:bg-indigo-500"
                    >
                      Repopulate Traffic
                    </button>
                  )}
                </div>
              </div>

              {/* Dynamic Command Output */}
              {cmdId === 'translations' && (
                <table className="w-full text-left text-[11px] border-collapse">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800">
                      <th className="py-1 pr-2">Pro</th>
                      <th className="py-1 px-2 text-sky-400">Inside global</th>
                      <th className="py-1 px-2 text-indigo-400">Inside local</th>
                      <th className="py-1 px-2 text-amber-400">Outside local</th>
                      <th className="py-1 pl-2 text-emerald-400">Outside global</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {entries.map((e, i) => (
                      <tr key={`${e.insideLocal}-${i}`} className="text-slate-200">
                        <td className="py-1.5 pr-2">{e.proto}</td>
                        <td className="py-1.5 px-2 text-sky-300 font-bold">{e.insideGlobal}</td>
                        <td className="py-1.5 px-2 text-indigo-300">{e.insideLocal}</td>
                        <td className="py-1.5 px-2 text-amber-300">{e.outsideLocal}</td>
                        <td className="py-1.5 pl-2 text-emerald-300">{e.outsideGlobal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {cmdId === 'section-nat' && (
                <div className="space-y-1 text-emerald-300">
                  <div>ip nat inside source static 192.168.1.1 150.10.10.100</div>
                  <div>ip nat inside source list NAT_ACL interface FastEthernet0/0 overload</div>
                </div>
              )}

              {cmdId === 'acl' && (
                <div className="space-y-1">
                  <div className="text-sky-400 font-bold">Standard IP access list NAT_ACL</div>
                  <div className="text-emerald-300 pl-3">10 permit 192.168.1.0, wildcard bits 0.0.0.255 (42 matches)</div>
                </div>
              )}

              {cmdId === 'intf' && (
                <div className="space-y-1">
                  <div className="text-sky-400 font-bold">interface FastEthernet0/0</div>
                  <div className="pl-3 text-slate-300">ip address 203.0.113.5 255.255.255.252</div>
                  <div className="pl-3 text-emerald-400 font-bold">ip nat outside</div>
                </div>
              )}

              {cmdId === 'clear' && (
                <div className="space-y-1.5">
                  <div className="text-amber-300">All dynamic NAT translations cleared.</div>
                  <div className="text-slate-400">Static entries remain intact. Click &quot;NAT Table&quot; to inspect.</div>
                </div>
              )}

              {cmdId === 'debug' && (
                <div className="space-y-1 text-rose-300">
                  <div>NAT*: s=192.168.1.10-&gt;203.0.113.5, d=8.8.8.8 [1024]</div>
                  <div>NAT*: s=8.8.8.8, d=203.0.113.5-&gt;192.168.1.10 [1024]</div>
                  <div className="text-amber-400 pt-1">! Turn off immediately after lab test: # undebug all</div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                viewMode === 'blind' || activeCmd.labOnly ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
