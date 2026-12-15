'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type AclScope = 'mac' | 'ip';
type FieldId =
  | 'dst-mac'
  | 'src-mac'
  | 'src-ip'
  | 'dst-ip'
  | 'proto'
  | 'src-port'
  | 'dst-port'
  | 'data';

interface HeaderField {
  id: FieldId;
  layer: 'L2' | 'L3' | 'L4' | 'L7';
  label: string;
  value: string;
  checkedBy: AclScope | 'none';
}

const FRAME_FIELDS: HeaderField[] = [
  { id: 'dst-mac', layer: 'L2', label: 'Dst MAC', value: '00:1A:2B:3C:4D:02', checkedBy: 'mac' },
  { id: 'src-mac', layer: 'L2', label: 'Src MAC', value: '00:1A:2B:3C:4D:01', checkedBy: 'mac' },
  { id: 'src-ip', layer: 'L3', label: 'Src IP', value: '192.168.10.5', checkedBy: 'ip' },
  { id: 'dst-ip', layer: 'L3', label: 'Dst IP', value: '10.0.0.20', checkedBy: 'ip' },
  { id: 'proto', layer: 'L3', label: 'Protocol', value: 'TCP (6)', checkedBy: 'ip' },
  { id: 'src-port', layer: 'L4', label: 'Src Port', value: '51420', checkedBy: 'ip' },
  { id: 'dst-port', layer: 'L4', label: 'Dst Port', value: '443 (HTTPS)', checkedBy: 'ip' },
  { id: 'data', layer: 'L7', label: 'Payload', value: 'App Data', checkedBy: 'none' },
];

const TOUR_STEPS: Array<{ scope: AclScope; field: FieldId }> = [
  { scope: 'mac', field: 'src-mac' },
  { scope: 'mac', field: 'dst-mac' },
  { scope: 'mac', field: 'dst-port' },
  { scope: 'ip', field: 'src-ip' },
  { scope: 'ip', field: 'dst-ip' },
  { scope: 'ip', field: 'proto' },
  { scope: 'ip', field: 'dst-port' },
];

export default function AclTypesIpMacVisual() {
  const [scope, setScope] = useState<AclScope>('ip');
  const [selectedField, setSelectedField] = useState<FieldId>('src-ip');
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [tourIdx, setTourIdx] = useState<number>(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    const current = TOUR_STEPS[tourIdx % TOUR_STEPS.length];
    setScope(current.scope);
    setSelectedField(current.field);

    timerRef.current = setTimeout(() => {
      setTourIdx((prev) => (prev + 1) % TOUR_STEPS.length);
    }, 1800);

    return () => clearTimer();
  }, [autoPlay, tourIdx, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const activeField = FRAME_FIELDS.find((f) => f.id === selectedField)!;
  const canInspect = activeField.checkedBy === scope;

  const handleScopeChange = (next: AclScope) => {
    clearTimer();
    setAutoPlay(false);
    setScope(next);
    setSelectedField(next === 'mac' ? 'src-mac' : 'src-ip');
  };

  const handleFieldClick = (id: FieldId) => {
    clearTimer();
    setAutoPlay(false);
    setSelectedField(id);
  };

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    const nextIdx = (tourIdx + 1) % TOUR_STEPS.length;
    setTourIdx(nextIdx);
    setScope(TOUR_STEPS[nextIdx].scope);
    setSelectedField(TOUR_STEPS[nextIdx].field);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setTourIdx(0);
    setScope('ip');
    setSelectedField('src-ip');
  };

  const getCaption = () => {
    if (activeField.checkedBy === 'none') {
      return 'ACLs inspect headers only — application payload is not filtered.';
    }
    if (canInspect) {
      return scope === 'ip'
        ? `IP-Based ACL reads ${activeField.label} (${activeField.layer}) on Routers, Firewalls, and L3 Switches.`
        : `MAC-Based ACL reads ${activeField.label} (${activeField.layer}) on L2 Switches.`;
    }
    return scope === 'mac'
      ? `Blindspot: L2 MAC ACL cannot see ${activeField.label} (${activeField.layer}) — use an IP ACL.`
      : `Out of scope: IP ACL checks L3/L4 headers, not ${activeField.label} (L2).`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">ACL Scope: IP-Based vs MAC-Based</span>
        </div>

        {/* Scope Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleScopeChange('mac')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              scope === 'mac'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            MAC-Based ACL (L2)
          </button>
          <button
            type="button"
            onClick={() => handleScopeChange('ip')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              scope === 'ip'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            IP-Based ACL (L3 / L4)
          </button>
        </div>
      </div>

      {/* Main Inspector Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Device Context + Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Runs on:</span>
            {scope === 'mac' ? (
              <span className="rounded-md bg-amber-100 dark:bg-amber-950/70 px-2.5 py-1 font-semibold text-amber-800 dark:text-amber-300">
                Layer 2 Switch
              </span>
            ) : (
              <>
                <span className="rounded-md bg-indigo-100 dark:bg-indigo-950/70 px-2.5 py-1 font-semibold text-indigo-800 dark:text-indigo-300">
                  Router
                </span>
                <span className="rounded-md bg-indigo-100 dark:bg-indigo-950/70 px-2.5 py-1 font-semibold text-indigo-800 dark:text-indigo-300">
                  Firewall
                </span>
                <span className="rounded-md bg-indigo-100 dark:bg-indigo-950/70 px-2.5 py-1 font-semibold text-indigo-800 dark:text-indigo-300">
                  L3 Switch
                </span>
              </>
            )}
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

        {/* Interactive Frame / Header Strip */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          <div className="min-w-[640px] space-y-2.5">
            {/* Layer Group Brackets */}
            <div className="grid grid-cols-8 gap-1.5 text-center text-[10px] font-bold uppercase tracking-wider">
              <div
                className={`col-span-2 rounded py-1 transition-colors duration-500 ${
                  scope === 'mac'
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/50'
                    : 'bg-slate-200/60 dark:bg-slate-800/60 text-slate-400'
                }`}
              >
                L2 MAC Header
              </div>
              <div
                className={`col-span-3 rounded py-1 transition-colors duration-500 ${
                  scope === 'ip'
                    ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/50'
                    : 'bg-slate-200/60 dark:bg-slate-800/60 text-slate-400'
                }`}
              >
                L3 IP Header
              </div>
              <div
                className={`col-span-2 rounded py-1 transition-colors duration-500 ${
                  scope === 'ip'
                    ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300 ring-1 ring-sky-500/50'
                    : 'bg-slate-200/60 dark:bg-slate-800/60 text-slate-400'
                }`}
              >
                L4 TCP / UDP
              </div>
              <div className="col-span-1 rounded py-1 bg-slate-200/60 dark:bg-slate-800/60 text-slate-400">
                Data
              </div>
            </div>

            {/* Clickable Header Segments */}
            <div className="grid grid-cols-8 gap-1.5">
              {FRAME_FIELDS.map((f) => {
                const inScope = f.checkedBy === scope;
                const isSelected = f.id === selectedField;

                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleFieldClick(f.id)}
                    className={`rounded-lg border p-2 text-left transition-all duration-500 ${
                      isSelected
                        ? inScope
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 ring-2 ring-emerald-500/40'
                          : 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 ring-2 ring-rose-500/40'
                        : inScope
                        ? 'border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 hover:border-indigo-400'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/40 opacity-55 hover:opacity-85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                        {f.layer}
                      </span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          inScope ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                        }`}
                      />
                    </div>
                    <div className="mt-1 text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                      {f.label}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {f.value}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Inspection Result Bar */}
            <div className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs">
              <div className="flex items-center gap-2 font-mono">
                <span className="text-slate-400">Selected:</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {activeField.label} = {activeField.value}
                </span>
              </div>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                  canInspect
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                }`}
              >
                {canInspect ? 'INSPECTED' : 'NOT VISIBLE'}
              </span>
            </div>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                canInspect ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Tap any header block to test
          </span>
        </div>
      </div>
    </div>
  );
}
