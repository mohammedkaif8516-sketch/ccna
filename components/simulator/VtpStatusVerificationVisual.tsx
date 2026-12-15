'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type ViewMode = 'blind' | 'verify';
type CommandTab = 'status' | 'password';
type ScenarioId = 'synced' | 'domain' | 'password' | 'version' | 'revision';

interface SwitchVtpInfo {
  name: string;
  version: string;
  domain: string;
  mode: 'Server' | 'Client' | 'Transparent';
  revision: number;
  password: string;
}

interface ScenarioDef {
  id: ScenarioId;
  label: string;
  cmdHint: CommandTab;
  sw1: SwitchVtpInfo;
  sw2: SwitchVtpInfo;
  caption: string;
}

const SCENARIOS: Record<ScenarioId, ScenarioDef> = {
  synced: {
    id: 'synced',
    label: 'All Synced',
    cmdHint: 'status',
    sw1: { name: 'SW1#', version: '2', domain: 'CORP', mode: 'Server', revision: 5, password: 'cisco123' },
    sw2: { name: 'SW2#', version: '2', domain: 'CORP', mode: 'Client', revision: 5, password: 'cisco123' },
    caption: 'Healthy: Version, Domain, Revision, and Password match on both switches.',
  },
  domain: {
    id: 'domain',
    label: 'Domain Mismatch',
    cmdHint: 'status',
    sw1: { name: 'SW1#', version: '2', domain: 'CORP', mode: 'Server', revision: 5, password: 'cisco123' },
    sw2: { name: 'SW2#', version: '2', domain: 'corp', mode: 'Client', revision: 0, password: 'cisco123' },
    caption: 'Caught by show vtp status: Domain is case-sensitive (CORP ≠ corp).',
  },
  version: {
    id: 'version',
    label: 'Version Mismatch',
    cmdHint: 'status',
    sw1: { name: 'SW1#', version: '2', domain: 'CORP', mode: 'Server', revision: 5, password: 'cisco123' },
    sw2: { name: 'SW2#', version: '1', domain: 'CORP', mode: 'Client', revision: 0, password: 'cisco123' },
    caption: 'Caught by show vtp status: VTP v2 and v1 are incompatible.',
  },
  revision: {
    id: 'revision',
    label: 'High Rev Risk',
    cmdHint: 'status',
    sw1: { name: 'SW1#', version: '2', domain: 'CORP', mode: 'Server', revision: 5, password: 'cisco123' },
    sw2: { name: 'SW2#', version: '2', domain: 'CORP', mode: 'Client', revision: 42, password: 'cisco123' },
    caption: 'Caught by show vtp status: SW2 has Rev 42 > Rev 5 — reset before connecting.',
  },
  password: {
    id: 'password',
    label: 'Password Mismatch',
    cmdHint: 'password',
    sw1: { name: 'SW1#', version: '2', domain: 'CORP', mode: 'Server', revision: 5, password: 'cisco123' },
    sw2: { name: 'SW2#', version: '2', domain: 'CORP', mode: 'Client', revision: 0, password: 'Cisco123' },
    caption: 'Caught by show vtp password: Password mismatch blocks VTP sync.',
  },
};

const SCENARIO_ORDER: ScenarioId[] = ['synced', 'domain', 'version', 'revision', 'password'];

export default function VtpStatusVerificationVisual() {
  const [viewMode, setViewMode] = useState<ViewMode>('verify');
  const [scenarioId, setScenarioId] = useState<ScenarioId>('domain');
  const [cmdTab, setCmdTab] = useState<CommandTab>('status');
  const [activeField, setActiveField] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const sc = SCENARIOS[scenarioId];
  const isSynced = scenarioId === 'synced';

  useEffect(() => {
    if (!autoPlay) return;
    timerRef.current = setTimeout(() => {
      setScenarioId((prev) => {
        const idx = SCENARIO_ORDER.indexOf(prev);
        const next = SCENARIO_ORDER[(idx + 1) % SCENARIO_ORDER.length];
        setCmdTab(SCENARIOS[next].cmdHint);
        setActiveField(0);
        return next;
      });
    }, 2400);
    return () => clearTimer();
  }, [autoPlay, scenarioId, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const handleSelectScenario = (id: ScenarioId) => {
    clearTimer();
    setAutoPlay(false);
    setScenarioId(id);
    setCmdTab(SCENARIOS[id].cmdHint);
    setActiveField(0);
  };

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    const idx = SCENARIO_ORDER.indexOf(scenarioId);
    const next = SCENARIO_ORDER[(idx + 1) % SCENARIO_ORDER.length];
    setScenarioId(next);
    setCmdTab(SCENARIOS[next].cmdHint);
    setActiveField(0);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setScenarioId('synced');
    setCmdTab('status');
    setActiveField(0);
  };

  const statusRows = [
    {
      label: 'VTP Version running',
      v1: sc.sw1.version,
      v2: sc.sw2.version,
      mismatch: sc.sw1.version !== sc.sw2.version,
    },
    {
      label: 'VTP Domain Name',
      v1: sc.sw1.domain,
      v2: sc.sw2.domain,
      mismatch: sc.sw1.domain !== sc.sw2.domain,
    },
    {
      label: 'VTP Operating Mode',
      v1: sc.sw1.mode,
      v2: sc.sw2.mode,
      mismatch: false,
    },
    {
      label: 'Configuration Revision',
      v1: String(sc.sw1.revision),
      v2: String(sc.sw2.revision),
      mismatch: sc.sw1.revision !== sc.sw2.revision,
    },
  ];

  const passwordMismatch = sc.sw1.password !== sc.sw2.password;

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">VTP Status Verification</span>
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
              setViewMode('blind');
            }}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              viewMode === 'blind'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Without Verify (Problem)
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
            Show Commands (Fix)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Scenario & Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {SCENARIO_ORDER.map((id) => {
              const item = SCENARIOS[id];
              const active = scenarioId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectScenario(id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? id === 'synced'
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                        : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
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

        {/* Link Status Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3 py-2 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="font-bold text-indigo-600 dark:text-indigo-400">SW1 (Server)</span>
            <span className="text-slate-400">━━ Trunk ━━</span>
            <span className="font-bold text-sky-600 dark:text-sky-400">SW2 (Client)</span>
          </div>
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
              isSynced
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
            }`}
          >
            {isSynced ? 'VTP SYNC: OK' : 'VTP SYNC: FAILED'}
          </span>
        </div>

        {/* Command Switcher */}
        {viewMode === 'verify' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setCmdTab('status');
              }}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                cmdTab === 'status'
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              # show vtp status
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setCmdTab('password');
              }}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                cmdTab === 'password'
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              # show vtp password
            </button>
          </div>
        )}

        {/* CLI Output Stage */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 text-slate-100">
          {viewMode === 'blind' ? (
            <div className="min-w-[540px] py-8 text-center space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-rose-950/80 border border-rose-800 px-3 py-1 text-xs font-mono text-rose-300">
                <span>VLANs not syncing on SW2</span>
              </div>
              <div className="text-xs font-mono text-slate-400">
                No show commands run — Domain, Version, Revision, and Password are hidden.
              </div>
              <button
                type="button"
                onClick={() => setViewMode('verify')}
                className="mt-2 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Run # show vtp status
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 min-w-[560px] font-mono text-xs">
              {/* SW1 Terminal */}
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-3 space-y-2">
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-emerald-400 font-bold">
                    {sc.sw1.name} {cmdTab === 'status' ? 'show vtp status' : 'show vtp password'}
                  </span>
                </div>

                {cmdTab === 'status' ? (
                  <div className="space-y-1">
                    {statusRows.map((row, idx) => (
                      <div
                        key={row.label}
                        onClick={() => setActiveField(idx)}
                        className={`flex items-center justify-between rounded px-2 py-1 cursor-pointer transition-colors duration-500 ${
                          row.mismatch
                            ? 'bg-rose-950/70 text-rose-200 ring-1 ring-rose-500/60'
                            : activeField === idx
                            ? 'bg-slate-800 text-slate-100'
                            : 'text-slate-300 hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="text-slate-400">{row.label}</span>
                        <span className="font-bold">{row.v1}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    className={`flex items-center justify-between rounded px-2 py-2 transition-colors duration-500 ${
                      passwordMismatch
                        ? 'bg-rose-950/70 text-rose-200 ring-1 ring-rose-500/60'
                        : 'bg-emerald-950/50 text-emerald-200 ring-1 ring-emerald-600/50'
                    }`}
                  >
                    <span className="text-slate-400">VTP Password:</span>
                    <span className="font-bold">{sc.sw1.password}</span>
                  </div>
                )}
              </div>

              {/* SW2 Terminal */}
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-3 space-y-2">
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-sky-400 font-bold">
                    {sc.sw2.name} {cmdTab === 'status' ? 'show vtp status' : 'show vtp password'}
                  </span>
                </div>

                {cmdTab === 'status' ? (
                  <div className="space-y-1">
                    {statusRows.map((row, idx) => (
                      <div
                        key={row.label}
                        onClick={() => setActiveField(idx)}
                        className={`flex items-center justify-between rounded px-2 py-1 cursor-pointer transition-colors duration-500 ${
                          row.mismatch
                            ? 'bg-rose-950/70 text-rose-200 ring-1 ring-rose-500/60'
                            : activeField === idx
                            ? 'bg-slate-800 text-slate-100'
                            : 'text-slate-300 hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="text-slate-400">{row.label}</span>
                        <span className="font-bold">{row.v2}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    className={`flex items-center justify-between rounded px-2 py-2 transition-colors duration-500 ${
                      passwordMismatch
                        ? 'bg-rose-950/70 text-rose-200 ring-1 ring-rose-500/60'
                        : 'bg-emerald-950/50 text-emerald-200 ring-1 ring-emerald-600/50'
                    }`}
                  >
                    <span className="text-slate-400">VTP Password:</span>
                    <span className="font-bold">{sc.sw2.password}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                viewMode === 'blind'
                  ? 'bg-rose-500'
                  : isSynced
                  ? 'bg-emerald-500'
                  : 'bg-amber-500'
              }`}
            />
            <span>
              {viewMode === 'blind'
                ? 'Without show commands, VTP mismatches stay invisible.'
                : sc.caption}
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {cmdTab === 'status' ? 'Version • Domain • Mode • Rev' : 'Hidden in status → use show vtp password'}
          </span>
        </div>
      </div>
    </div>
  );
}
