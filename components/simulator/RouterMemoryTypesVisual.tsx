'use client';

import React, { useState } from 'react';

type MemoryId = 'rom' | 'ram' | 'nvram' | 'flash';

interface MemoryMeta {
  id: MemoryId;
  name: string;
  fullName: string;
  contents: string;
  volatile: boolean;
  caption: string;
}

const MEMORIES: MemoryMeta[] = [
  {
    id: 'rom',
    name: 'ROM',
    fullName: 'Read Only Memory',
    contents: 'Bootstrap / ROMMON',
    volatile: false,
    caption: 'ROM (Non-Volatile): holds the permanent Bootstrap / ROM Monitor (ROMMON) program.',
  },
  {
    id: 'flash',
    name: 'FLASH',
    fullName: 'Flash Memory',
    contents: 'Cisco IOS Image',
    volatile: false,
    caption: 'FLASH (Non-Volatile): stores the Cisco IOS operating system image across reboots.',
  },
  {
    id: 'nvram',
    name: 'NVRAM',
    fullName: 'Non-Volatile RAM',
    contents: 'Startup-Config',
    volatile: false,
    caption: 'NVRAM (Non-Volatile): keeps the saved Startup-Config safe when power is lost.',
  },
  {
    id: 'ram',
    name: 'RAM',
    fullName: 'Random Access Memory',
    contents: 'Running-Config',
    volatile: true,
    caption: 'RAM (Volatile): holds the active Running-Config—wiped clean on every reboot!',
  },
];

export default function RouterMemoryTypesVisual() {
  const [selectedMem, setSelectedMem] = useState<MemoryId>('ram');
  const [runningHostname, setRunningHostname] = useState<string>('R1_BLR');
  const [startupHostname, setStartupHostname] = useState<string>('Router');
  const [isRebooting, setIsRebooting] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>(
    'RAM holds active Running-Config (R1_BLR), while NVRAM still has Startup-Config (Router).'
  );

  const hasUnsavedChanges = runningHostname !== startupHostname;

  const handleEditConfig = () => {
    const next = runningHostname === 'R1_BLR' ? 'R1_CORE' : 'R1_BLR';
    setRunningHostname(next);
    setSelectedMem('ram');
    setStatusMsg(`Edited Running-Config in RAM → hostname ${next} (unsaved—not in NVRAM yet!).`);
  };

  const handleSaveToNvram = () => {
    setStartupHostname(runningHostname);
    setSelectedMem('nvram');
    setStatusMsg(`Saved! copy run start copied "${runningHostname}" from RAM into non-volatile NVRAM.`);
  };

  const handlePowerCycle = () => {
    if (isRebooting) return;
    setIsRebooting(true);
    setStatusMsg('Power OFF: Volatile RAM is wiped clean! ROM, Flash, and NVRAM keep their data.');

    setTimeout(() => {
      const lostChanges = runningHostname !== startupHostname;
      setRunningHostname(startupHostname);
      setIsRebooting(false);
      setSelectedMem('ram');
      setStatusMsg(
        lostChanges
          ? `Power ON: Unsaved RAM changes were lost! Reloaded Startup-Config (${startupHostname}) from NVRAM.`
          : `Power ON: IOS loaded from Flash and saved Startup-Config (${startupHostname}) restored to RAM.`
      );
    }, 1400);
  };

  const handleSelectChip = (m: MemoryMeta) => {
    setSelectedMem(m.id);
    setStatusMsg(m.caption);
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Router Hardware
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Router Memory Types: ROM, Flash, NVRAM &amp; RAM
            </h3>
          </div>

          <span
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-bold ${
              isRebooting
                ? 'bg-rose-100 text-rose-800'
                : hasUnsavedChanges
                ? 'bg-amber-100 text-amber-900'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {isRebooting
              ? 'POWER OFF (RAM WIPED)'
              : hasUnsavedChanges
              ? 'UNSAVED IN RAM'
              : 'RAM & NVRAM SYNCED ✓'}
          </span>
        </div>

        {/* Interactive Why-4-Memories Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isRebooting}
              onClick={handleEditConfig}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              1. Edit RAM Config
            </button>
            <button
              type="button"
              disabled={isRebooting || !hasUnsavedChanges}
              onClick={handleSaveToNvram}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-40"
            >
              2. Save to NVRAM (copy run start)
            </button>
          </div>

          <button
            type="button"
            disabled={isRebooting}
            onClick={handlePowerCycle}
            className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-40"
          >
            {isRebooting ? 'Rebooting...' : '⚡ Power Cycle (Reboot)'}
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isRebooting
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : hasUnsavedChanges
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isRebooting
                ? 'animate-pulse bg-rose-500'
                : hasUnsavedChanges
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{statusMsg}</span>
        </div>
      </div>

      {/* Main Visual Stage: Interactive Router Motherboard & 4 Memory Chips */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* Router Chassis Board */}
              <rect
                x="18"
                y="14"
                width="624"
                height="222"
                rx="16"
                fill={isRebooting ? '#0f172a' : '#f8fafc'}
                stroke={isRebooting ? '#e11d48' : '#cbd5e1'}
                strokeWidth="2"
                className="transition-all duration-700"
              />
              <text
                x="36"
                y="38"
                className={`text-[10px] font-bold uppercase tracking-wide ${
                  isRebooting ? 'fill-rose-400' : 'fill-slate-500'
                }`}
              >
                Cisco Router System Board · Click Any Memory Chip
              </text>

              {/* Data Flow Arrows: Flash -> RAM, NVRAM <-> RAM */}
              <line
                x1="286"
                y1="104"
                x2="374"
                y2="104"
                stroke={isRebooting ? '#334155' : '#4f46e5'}
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />
              <line
                x1="286"
                y1="184"
                x2="374"
                y2="184"
                stroke={isRebooting ? '#334155' : '#10b981'}
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />

              {/* 1. ROM Chip (Top Left) */}
              <g
                transform="translate(36, 56)"
                onClick={() => handleSelectChip(MEMORIES[0])}
                className="cursor-pointer"
              >
                <rect
                  width="250"
                  height="76"
                  rx="10"
                  fill={selectedMem === 'rom' ? '#eef2ff' : '#ffffff'}
                  stroke={selectedMem === 'rom' ? '#4f46e5' : '#94a3b8'}
                  strokeWidth={selectedMem === 'rom' ? '2.5' : '1.5'}
                />
                <text x="16" y="24" className="fill-slate-900 text-xs font-bold">
                  ROM (Read Only Memory)
                </text>
                <text x="16" y="42" className="fill-indigo-700 font-mono text-[10px] font-bold">
                  Bootstrap / ROMMON
                </text>
                <rect x="16" y="51" width="106" height="16" rx="4" fill="#e0e7ff" />
                <text x="69" y="62" textAnchor="middle" className="fill-indigo-800 text-[8.5px] font-bold">
                  NON-VOLATILE ✓
                </text>
              </g>

              {/* 2. FLASH Chip (Bottom Left) */}
              <g
                transform="translate(36, 146)"
                onClick={() => handleSelectChip(MEMORIES[1])}
                className="cursor-pointer"
              >
                <rect
                  width="250"
                  height="76"
                  rx="10"
                  fill={selectedMem === 'flash' ? '#f0f9ff' : '#ffffff'}
                  stroke={selectedMem === 'flash' ? '#0284c7' : '#94a3b8'}
                  strokeWidth={selectedMem === 'flash' ? '2.5' : '1.5'}
                />
                <text x="16" y="24" className="fill-slate-900 text-xs font-bold">
                  FLASH Memory
                </text>
                <text x="16" y="42" className="fill-sky-700 font-mono text-[10px] font-bold">
                  Cisco IOS (Operating System)
                </text>
                <rect x="16" y="51" width="106" height="16" rx="4" fill="#e0f2fe" />
                <text x="69" y="62" textAnchor="middle" className="fill-sky-800 text-[8.5px] font-bold">
                  NON-VOLATILE ✓
                </text>
              </g>

              {/* 3. RAM Chip (Top Right — Volatile!) */}
              <g
                transform="translate(374, 56)"
                onClick={() => handleSelectChip(MEMORIES[3])}
                className="cursor-pointer"
              >
                <rect
                  width="250"
                  height="76"
                  rx="10"
                  fill={
                    isRebooting
                      ? '#fff1f2'
                      : selectedMem === 'ram'
                      ? '#fffbeb'
                      : '#ffffff'
                  }
                  stroke={
                    isRebooting
                      ? '#e11d48'
                      : selectedMem === 'ram'
                      ? '#d97706'
                      : '#94a3b8'
                  }
                  strokeWidth={selectedMem === 'ram' || isRebooting ? '2.5' : '1.5'}
                  className="transition-all duration-500"
                />
                <text x="16" y="24" className="fill-slate-900 text-xs font-bold">
                  RAM (Random Access Memory)
                </text>
                <text
                  x="16"
                  y="42"
                  className={`font-mono text-[10px] font-bold ${
                    isRebooting ? 'fill-rose-600' : 'fill-amber-700'
                  }`}
                >
                  {isRebooting
                    ? 'WIPED (Power Lost ✕)'
                    : `Running-Config: hostname ${runningHostname}`}
                </text>
                <rect x="16" y="51" width="114" height="16" rx="4" fill="#ffe4e6" />
                <text x="73" y="62" textAnchor="middle" className="fill-rose-800 text-[8.5px] font-bold">
                  VOLATILE (WIPES)
                </text>
              </g>

              {/* 4. NVRAM Chip (Bottom Right — Non-Volatile!) */}
              <g
                transform="translate(374, 146)"
                onClick={() => handleSelectChip(MEMORIES[2])}
                className="cursor-pointer"
              >
                <rect
                  width="250"
                  height="76"
                  rx="10"
                  fill={selectedMem === 'nvram' ? '#ecfdf5' : '#ffffff'}
                  stroke={selectedMem === 'nvram' ? '#10b981' : '#94a3b8'}
                  strokeWidth={selectedMem === 'nvram' ? '2.5' : '1.5'}
                />
                <text x="16" y="24" className="fill-slate-900 text-xs font-bold">
                  NVRAM (Non-Volatile RAM)
                </text>
                <text x="16" y="42" className="fill-emerald-700 font-mono text-[10px] font-bold">
                  Startup-Config: hostname {startupHostname}
                </text>
                <rect x="16" y="51" width="106" height="16" rx="4" fill="#d1fae5" />
                <text x="69" y="62" textAnchor="middle" className="fill-emerald-800 text-[8.5px] font-bold">
                  NON-VOLATILE ✓
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Quick Reference Cards */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {MEMORIES.map((m) => (
          <div
            key={m.id}
            onClick={() => handleSelectChip(m)}
            className={`cursor-pointer rounded-xl border px-3 py-2.5 shadow-sm transition-colors ${
              selectedMem === m.id
                ? 'border-indigo-400 bg-indigo-50/60'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-900">{m.name}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                  m.volatile
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {m.volatile ? 'Volatile' : 'Saved'}
              </span>
            </div>
            <div className="mt-1 text-[11px] font-semibold text-indigo-700">{m.contents}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
