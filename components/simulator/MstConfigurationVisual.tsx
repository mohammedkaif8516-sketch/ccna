'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type ArchMode = 'pvst' | 'mst';
type RegionTest = 'match' | 'name-diff' | 'rev-diff' | 'map-diff';

interface SwConfig {
  name: string;
  revision: number;
  inst1: string;
  inst2: string;
  inst3: string;
}

const SW1_CFG: SwConfig = {
  name: 'CORP',
  revision: 1,
  inst1: '10,20,30',
  inst2: '40,50,60',
  inst3: '70,80,90',
};

const SW2_VARIANTS: Record<RegionTest, { label: string; cfg: SwConfig; caption: string }> = {
  match: {
    label: 'All Match',
    cfg: { ...SW1_CFG },
    caption: 'Same MST Region: Name, Revision, and Instance-to-VLAN mappings match.',
  },
  'name-diff': {
    label: 'Name Mismatch',
    cfg: { ...SW1_CFG, name: 'BRANCH' },
    caption: 'Region Split! MST Name differs (CORP ≠ BRANCH) — must be identical.',
  },
  'rev-diff': {
    label: 'Rev Mismatch',
    cfg: { ...SW1_CFG, revision: 2 },
    caption: 'Region Split! MST Revision differs (1 ≠ 2) — must be identical.',
  },
  'map-diff': {
    label: 'Map Mismatch',
    cfg: { ...SW1_CFG, inst1: '10,20', inst2: '30,40,50,60' },
    caption: 'Region Split! Instance-to-VLAN mapping differs — VLAN 30 moved to Inst 2.',
  },
};

const TEST_ORDER: RegionTest[] = ['match', 'name-diff', 'rev-diff', 'map-diff'];
const ALL_VLANS = [10, 20, 30, 40, 50, 60, 70, 80, 90];

export default function MstConfigurationVisual() {
  const [archMode, setArchMode] = useState<ArchMode>('mst');
  const [regionTest, setRegionTest] = useState<RegionTest>('match');
  const [cliTab, setCliTab] = useState<'config' | 'verify'>('config');
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    timerRef.current = setTimeout(() => {
      setArchMode('mst');
      setRegionTest((prev) => {
        const idx = TEST_ORDER.indexOf(prev);
        return TEST_ORDER[(idx + 1) % TEST_ORDER.length];
      });
    }, 2200);
    return () => clearTimer();
  }, [autoPlay, regionTest, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const sw2 = SW2_VARIANTS[regionTest].cfg;
  const nameMatch = SW1_CFG.name === sw2.name;
  const revMatch = SW1_CFG.revision === sw2.revision;
  const mapMatch =
    SW1_CFG.inst1 === sw2.inst1 &&
    SW1_CFG.inst2 === sw2.inst2 &&
    SW1_CFG.inst3 === sw2.inst3;
  const isSameRegion = nameMatch && revMatch && mapMatch;

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    setArchMode('mst');
    const idx = TEST_ORDER.indexOf(regionTest);
    setRegionTest(TEST_ORDER[(idx + 1) % TEST_ORDER.length]);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setArchMode('mst');
    setRegionTest('match');
    setCliTab('config');
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">MST: Multiple Spanning Tree</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            802.1s
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              clearTimer();
              setAutoPlay(false);
              setArchMode('pvst');
            }}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              archMode === 'pvst'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            PVST+ (9 Instances)
          </button>
          <button
            type="button"
            onClick={() => setArchMode('mst')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              archMode === 'mst'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            MST (3 Instances)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {archMode === 'mst' ? (
              TEST_ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    clearTimer();
                    setAutoPlay(false);
                    setRegionTest(id);
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    regionTest === id
                      ? id === 'match'
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {SW2_VARIANTS[id].label}
                </button>
              ))
            ) : (
              <span className="rounded-md bg-amber-100 dark:bg-amber-950/70 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300">
                1 VLAN = 1 STP Instance (High CPU)
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setArchMode('mst');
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

        {/* Visual Comparison / MST Region Checker */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
          {archMode === 'pvst' ? (
            <div className="min-w-[560px] space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-amber-700 dark:text-amber-400">
                <span>PVST+ runs 9 separate STP elections for 9 VLANs</span>
                <span className="font-mono">9× BPDU / CPU overhead</span>
              </div>
              <div className="grid grid-cols-9 gap-1.5">
                {ALL_VLANS.map((v) => (
                  <div
                    key={v}
                    className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-2 text-center"
                  >
                    <div className="font-mono text-[10px] text-amber-700 dark:text-amber-400">STP</div>
                    <div className="font-mono text-xs font-bold">V{v}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="min-w-[580px] space-y-3">
              {/* 3 MST Instances Mapping */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'Instance 1', vlans: 'VLAN 10, 20, 30', color: 'indigo' },
                  { id: 'Instance 2', vlans: 'VLAN 40, 50, 60', color: 'emerald' },
                  { id: 'Instance 3', vlans: 'VLAN 70, 80, 90', color: 'sky' },
                ].map((inst) => (
                  <div
                    key={inst.id}
                    className="rounded-lg border border-indigo-200 dark:border-indigo-800/80 bg-white dark:bg-slate-900 p-2.5 text-center"
                  >
                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {inst.id}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {inst.vlans}
                    </div>
                  </div>
                ))}
              </div>

              {/* SW1 vs SW2 Region Match Checker */}
              <div className="grid grid-cols-[1fr_110px_1fr] items-center gap-2">
                {/* SW1 */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 font-mono text-[11px] space-y-1">
                  <div className="font-sans text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    SW1 (Reference)
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Name:</span>
                    <span className="font-bold">{SW1_CFG.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Revision:</span>
                    <span className="font-bold">{SW1_CFG.revision}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Inst 1 / 2 / 3:</span>
                    <span className="font-bold">10-30 / 40-60 / 70-90</span>
                  </div>
                </div>

                {/* Region Link Badge */}
                <div className="text-center space-y-1">
                  <div
                    className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                      isSameRegion
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                    }`}
                  >
                    {isSameRegion ? 'SAME REGION' : 'MISMATCH'}
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">━━ Trunk ━━</div>
                </div>

                {/* SW2 */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 font-mono text-[11px] space-y-1">
                  <div className="font-sans text-xs font-bold text-sky-600 dark:text-sky-400">
                    SW2 (Peer)
                  </div>
                  <div
                    className={`flex justify-between rounded px-1 ${
                      !nameMatch ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300' : ''
                    }`}
                  >
                    <span className="text-slate-400">Name:</span>
                    <span className="font-bold">{sw2.name}</span>
                  </div>
                  <div
                    className={`flex justify-between rounded px-1 ${
                      !revMatch ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300' : ''
                    }`}
                  >
                    <span className="text-slate-400">Revision:</span>
                    <span className="font-bold">{sw2.revision}</span>
                  </div>
                  <div
                    className={`flex justify-between rounded px-1 ${
                      !mapMatch ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300' : ''
                    }`}
                  >
                    <span className="text-slate-400">Inst 1 / 2:</span>
                    <span className="font-bold">
                      {sw2.inst1} / {sw2.inst2}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Config / Verification CLI Tabs */}
        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200 space-y-2">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-sans text-[11px] font-semibold text-slate-400">
              Cisco IOS MST Commands
            </span>
            <div className="inline-flex rounded-md bg-slate-900 p-0.5 text-[10px]">
              <button
                type="button"
                onClick={() => setCliTab('config')}
                className={`rounded px-2 py-0.5 font-semibold ${
                  cliTab === 'config' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Step 1 & 2 Config
              </button>
              <button
                type="button"
                onClick={() => setCliTab('verify')}
                className={`rounded px-2 py-0.5 font-semibold ${
                  cliTab === 'verify' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
              >
                Verification
              </button>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            {cliTab === 'config' ? (
              <div className="min-w-[460px] space-y-0.5 text-emerald-400">
                <div>(conf)# spanning-tree mst configuration</div>
                <div>(conf-mst)# name CORP  |  revision 1</div>
                <div>(conf-mst)# instance 1 vlan 10,20,30</div>
                <div>(conf-mst)# instance 2 vlan 40,50,60</div>
                <div>(conf-mst)# instance 3 vlan 70,80,90  |  exit</div>
                <div className="text-sky-400 pt-1">(conf)# spanning-tree mode mst</div>
              </div>
            ) : (
              <div className="min-w-[460px] space-y-0.5 text-sky-400">
                <div># show spanning-tree mst</div>
                <div># show spanning-tree mst configuration</div>
                <div># show spanning-tree interface</div>
                <div># show run | section mst</div>
              </div>
            )}
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                archMode === 'pvst'
                  ? 'bg-amber-500'
                  : isSameRegion
                  ? 'bg-emerald-500'
                  : 'bg-rose-500'
              }`}
            />
            <span>
              {archMode === 'pvst'
                ? 'PVST+ creates 1 STP instance per VLAN; MST maps many VLANs into just 3 instances.'
                : SW2_VARIANTS[regionTest].caption}
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Match: Name + Revision + Mapping
          </span>
        </div>
      </div>
    </div>
  );
}
