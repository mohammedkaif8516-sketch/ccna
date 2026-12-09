'use client';

import React, { useState, useEffect, useCallback } from 'react';

type BootScenario =
  | 'normal'
  | 'post-fail'
  | 'ios-corrupt'
  | 'no-config-tftp'
  | 'no-config-none';

interface ScenarioMeta {
  id: BootScenario;
  label: string;
  maxStep: number;
}

const SCENARIOS: ScenarioMeta[] = [
  { id: 'normal', label: 'Normal Boot ✓', maxStep: 4 },
  { id: 'post-fail', label: 'POST Fails ✕', maxStep: 2 },
  { id: 'ios-corrupt', label: 'IOS Missing ✕', maxStep: 3 },
  { id: 'no-config-tftp', label: 'No NVRAM → TFTP', maxStep: 5 },
  { id: 'no-config-none', label: 'No NVRAM / No TFTP', maxStep: 5 },
];

export default function CiscoBootingSequenceVisual() {
  const [scenario, setScenario] = useState<BootScenario>('normal');
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const activeMeta = SCENARIOS.find((s) => s.id === scenario) ?? SCENARIOS[0];
  const maxStep = activeMeta.maxStep;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleScenarioChange = (next: BootScenario) => {
    setScenario(next);
    setStep(0);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [isPlaying, maxStep]);

  const isStuckRommon =
    (scenario === 'post-fail' && step >= 2) ||
    (scenario === 'ios-corrupt' && step >= 3);

  const isTftpStage =
    (scenario === 'no-config-tftp' || scenario === 'no-config-none') && step >= 4;

  const getCaption = (): string => {
    if (step === 0) {
      return 'Step 1: Router powers ON — ready to start the Cisco boot sequence.';
    }
    if (step === 1) {
      return 'Step 2: Bootstrap program (ROM Monitor) loads from ROM and starts POST.';
    }
    if (step === 2) {
      if (scenario === 'post-fail') {
        return 'Step 3–4: POST hardware diagnostic FAILED — router is stuck in ROMmon mode!';
      }
      return 'Step 3 & 5: POST passed! Bootstrap searches Flash for the Cisco IOS image.';
    }
    if (step === 3) {
      if (scenario === 'ios-corrupt') {
        return 'Step 6: IOS not found or corrupted in Flash — router drops into ROMmon mode!';
      }
      return 'Step 7: Valid IOS found in Flash → loaded and booted into RAM.';
    }
    if (step === 4) {
      if (scenario === 'normal') {
        return 'Step 8: Startup-Config found in NVRAM → loaded into RAM as Running-Config. Boot complete!';
      }
      return 'Step 9: No Startup-Config in NVRAM → router broadcasts TFTP request (255.255.255.255).';
    }
    // step === 5
    if (scenario === 'no-config-tftp') {
      return 'Step 10: TFTP server responds → config loads into RAM as Running-Config!';
    }
    return 'Step 11: No TFTP reply → router enters Initial Configuration Mode (unconfigured).';
  };

  // Helper for stage card colors
  const stageStatus = (
    stageIdx: number
  ): 'idle' | 'active' | 'pass' | 'fail' | 'warn' => {
    if (stageIdx === 1) {
      if (step === 0) return 'idle';
      if (step === 1) return 'active';
      if (scenario === 'post-fail' && step >= 2) return 'fail';
      return 'pass';
    }
    if (stageIdx === 2) {
      if (step < 2 || scenario === 'post-fail') return 'idle';
      if (step === 2) return 'active';
      if (scenario === 'ios-corrupt' && step >= 3) return 'fail';
      return 'pass';
    }
    if (stageIdx === 3) {
      if (step < 3 || scenario === 'post-fail' || scenario === 'ios-corrupt') {
        return 'idle';
      }
      if (step === 3) return 'active';
      if (scenario === 'normal') return 'pass';
      return 'warn';
    }
    return 'idle';
  };

  const s1 = stageStatus(1);
  const s2 = stageStatus(2);
  const s3 = stageStatus(3);

  const boxColors = (st: 'idle' | 'active' | 'pass' | 'fail' | 'warn') => {
    if (st === 'pass') return { fill: '#ecfdf5', stroke: '#10b981', badge: '#10b981' };
    if (st === 'fail') return { fill: '#fff1f2', stroke: '#e11d48', badge: '#e11d48' };
    if (st === 'warn') return { fill: '#fffbeb', stroke: '#d97706', badge: '#d97706' };
    if (st === 'active') return { fill: '#eef2ff', stroke: '#4f46e5', badge: '#4f46e5' };
    return { fill: '#f8fafc', stroke: '#cbd5e1', badge: '#94a3b8' };
  };

  const c1 = boxColors(s1);
  const c2 = boxColors(s2);
  const c3 = boxColors(s3);

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Router Boot
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Cisco Booting Sequence: POST → IOS → Config
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (step >= maxStep) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Power On'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStep((s) => (s < maxStep ? s + 1 : 0));
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Step ({step}/{maxStep})
            </button>
            <button
              type="button"
              onClick={resetSim}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Fault-Injection / Boot Path Selectors */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
          <span className="text-[11px] font-semibold text-slate-500">Boot Scenario:</span>
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleScenarioChange(sc.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                scenario === sc.id
                  ? sc.id === 'normal'
                    ? 'bg-emerald-600 text-white'
                    : sc.id === 'post-fail' || sc.id === 'ios-corrupt'
                    ? 'bg-rose-600 text-white'
                    : 'bg-amber-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isStuckRommon
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isTftpStage && scenario === 'no-config-none' && step === 5
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : step === maxStep
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isStuckRommon
                ? 'animate-pulse bg-rose-500'
                : isTftpStage && scenario === 'no-config-none' && step === 5
                ? 'bg-amber-500'
                : step === maxStep
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Flowchart Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 270" className="h-auto w-full select-none">
              {/* Primary Horizontal Connectors */}
              <line
                x1="196"
                y1="72"
                x2="244"
                y2="72"
                stroke={s1 === 'pass' ? '#10b981' : '#cbd5e1'}
                strokeWidth="3"
                className="transition-colors duration-500"
              />
              <line
                x1="416"
                y1="72"
                x2="464"
                y2="72"
                stroke={s2 === 'pass' ? '#10b981' : '#cbd5e1'}
                strokeWidth="3"
                className="transition-colors duration-500"
              />

              {/* Failure Connectors down to ROMmon */}
              <line
                x1="110"
                y1="124"
                x2="110"
                y2="176"
                stroke={scenario === 'post-fail' && step >= 2 ? '#e11d48' : '#e2e8f0'}
                strokeWidth={scenario === 'post-fail' && step >= 2 ? '3' : '2'}
                strokeDasharray="5 4"
              />
              <line
                x1="330"
                y1="124"
                x2="220"
                y2="176"
                stroke={scenario === 'ios-corrupt' && step >= 3 ? '#e11d48' : '#e2e8f0'}
                strokeWidth={scenario === 'ios-corrupt' && step >= 3 ? '3' : '2'}
                strokeDasharray="5 4"
              />

              {/* Fallback Connector down to TFTP / Initial Config */}
              <line
                x1="550"
                y1="124"
                x2="550"
                y2="176"
                stroke={isTftpStage ? '#d97706' : '#e2e8f0'}
                strokeWidth={isTftpStage ? '3' : '2'}
                strokeDasharray="5 4"
              />

              {/* STAGE 1: ROM / BOOTSTRAP / POST */}
              <g transform="translate(24, 22)">
                <rect
                  width="172"
                  height="102"
                  rx="11"
                  fill={c1.fill}
                  stroke={c1.stroke}
                  strokeWidth="2.2"
                  className="transition-all duration-500"
                />
                <text x="86" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  1. ROM &amp; POST
                </text>
                <text x="86" y="42" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
                  Bootstrap → Hardware Check
                </text>
                <rect x="24" y="58" width="124" height="24" rx="5" fill={c1.badge} />
                <text x="86" y="73" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {s1 === 'pass'
                    ? 'POST PASSED ✓'
                    : s1 === 'fail'
                    ? 'POST FAILED ✕'
                    : s1 === 'active'
                    ? 'RUNNING POST...'
                    : 'POWER OFF'}
                </text>
              </g>

              {/* STAGE 2: FLASH -> IOS INTO RAM */}
              <g transform="translate(244, 22)">
                <rect
                  width="172"
                  height="102"
                  rx="11"
                  fill={c2.fill}
                  stroke={c2.stroke}
                  strokeWidth="2.2"
                  className="transition-all duration-500"
                />
                <text x="86" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  2. Load IOS (Flash)
                </text>
                <text x="86" y="42" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
                  Flash Image → Boot in RAM
                </text>
                <rect x="24" y="58" width="124" height="24" rx="5" fill={c2.badge} />
                <text x="86" y="73" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {s2 === 'pass'
                    ? 'IOS BOOTED ✓'
                    : s2 === 'fail'
                    ? 'IOS CORRUPT ✕'
                    : s2 === 'active'
                    ? 'LOADING FLASH...'
                    : 'WAITING'}
                </text>
              </g>

              {/* STAGE 3: NVRAM -> STARTUP-CONFIG INTO RAM */}
              <g transform="translate(464, 22)">
                <rect
                  width="172"
                  height="102"
                  rx="11"
                  fill={c3.fill}
                  stroke={c3.stroke}
                  strokeWidth="2.2"
                  className="transition-all duration-500"
                />
                <text x="86" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  3. Config (NVRAM)
                </text>
                <text x="86" y="42" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
                  Startup-Config → RAM
                </text>
                <rect x="20" y="58" width="132" height="24" rx="5" fill={c3.badge} />
                <text x="86" y="73" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {s3 === 'pass'
                    ? 'RUNNING-CFG OK ✓'
                    : s3 === 'warn'
                    ? 'NO NVRAM CFG !'
                    : s3 === 'active'
                    ? 'CHECKING NVRAM...'
                    : 'WAITING'}
                </text>
              </g>

              {/* FALLBACK LEFT: ROMMON MODE */}
              <g transform="translate(24, 176)">
                <rect
                  width="260"
                  height="74"
                  rx="11"
                  fill={isStuckRommon ? '#fff1f2' : '#f8fafc'}
                  stroke={isStuckRommon ? '#e11d48' : '#cbd5e1'}
                  strokeWidth={isStuckRommon ? '2.5' : '1.5'}
                  className="transition-all duration-500"
                />
                <text x="130" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  ROMmon Mode (Recovery)
                </text>
                <text x="130" y="44" textAnchor="middle" className="fill-rose-700 font-mono text-[9.5px] font-semibold">
                  rommon 1 &gt;
                </text>
                <text x="130" y="61" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Triggered if POST fails or IOS is missing/corrupt
                </text>
              </g>

              {/* FALLBACK RIGHT: TFTP BROADCAST -> INITIAL CONFIG MODE */}
              <g transform="translate(360, 176)">
                <rect
                  width="276"
                  height="74"
                  rx="11"
                  fill={
                    isTftpStage
                      ? scenario === 'no-config-tftp' && step === 5
                        ? '#ecfdf5'
                        : '#fffbeb'
                      : '#f8fafc'
                  }
                  stroke={
                    isTftpStage
                      ? scenario === 'no-config-tftp' && step === 5
                        ? '#10b981'
                        : '#d97706'
                      : '#cbd5e1'
                  }
                  strokeWidth={isTftpStage ? '2.5' : '1.5'}
                  className="transition-all duration-500"
                />
                <text x="138" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {step === 5 && scenario === 'no-config-tftp'
                    ? 'TFTP Config Loaded ✓'
                    : step === 5 && scenario === 'no-config-none'
                    ? 'Initial Config Mode (Blank)'
                    : 'TFTP Broadcast Fallback'}
                </text>
                <text x="138" y="43" textAnchor="middle" className="fill-amber-800 font-mono text-[9.5px] font-bold">
                  {step === 5 && scenario === 'no-config-tftp'
                    ? 'TFTP Reply → RAM Running-Config'
                    : step === 5 && scenario === 'no-config-none'
                    ? 'No TFTP Reply → Unconfigured'
                    : 'Broadcast: 255.255.255.255'}
                </text>
                <text x="138" y="60" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Runs when Startup-Config is missing in NVRAM
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            POST / IOS Failure
          </div>
          <div className="mt-0.5 text-xs font-bold text-rose-700">
            Stuck in ROMmon Mode
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            No Startup-Config
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-amber-700">
            TFTP Broadcast (255.255.255.255)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            No TFTP Reply
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Initial Configuration Mode
          </div>
        </div>
      </div>
    </div>
  );
}
