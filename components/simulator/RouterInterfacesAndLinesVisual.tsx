'use client';

import React, { useState } from 'react';

type PlaneMode = 'interfaces' | 'lines';
type ChassisMode = 'fixed' | 'modular';
type LineMode = 'console' | 'vty';

interface PortItem {
  id: string;
  label: string;
  type: 'FastEthernet' | 'Ethernet' | 'Serial';
  parts: { label: string; value: string }[];
  caption: string;
}

const FIXED_PORTS: PortItem[] = [
  {
    id: 'f0/0',
    label: 'f0/0',
    type: 'FastEthernet',
    parts: [
      { label: 'Interface', value: '0' },
      { label: 'Module', value: '0' },
    ],
    caption: 'f0/0 (Fast Ethernet): Cisco numbering starts at 0 — forwards user data traffic.',
  },
  {
    id: 'f0/1',
    label: 'f0/1',
    type: 'FastEthernet',
    parts: [
      { label: 'Interface', value: '0' },
      { label: 'Module', value: '1' },
    ],
    caption: 'f0/1 (Fast Ethernet): second data port on module 0 — connects another LAN or switch.',
  },
  {
    id: 's0/0',
    label: 's0/0',
    type: 'Serial',
    parts: [
      { label: 'Interface', value: '0' },
      { label: 'Module', value: '0' },
    ],
    caption: 's0/0 (Serial Interface): WAN data port connecting to another router.',
  },
];

const MODULAR_PORTS: PortItem[] = [
  {
    id: 'f0/0/0',
    label: 'f0/0/0',
    type: 'FastEthernet',
    parts: [
      { label: 'Interface', value: '0' },
      { label: 'Module', value: '0' },
      { label: 'Slot', value: '0' },
    ],
    caption: 'f0/0/0 (Modular): extends to interface / module / slot — all numbered starting from 0.',
  },
  {
    id: 'f0/1/0',
    label: 'f0/1/0',
    type: 'FastEthernet',
    parts: [
      { label: 'Interface', value: '0' },
      { label: 'Module', value: '1' },
      { label: 'Slot', value: '0' },
    ],
    caption: 'f0/1/0 (Modular): module 1, slot 0 — forwards and receives data traffic.',
  },
  {
    id: 's0/1/1',
    label: 's0/1/1',
    type: 'Serial',
    parts: [
      { label: 'Interface', value: '0' },
      { label: 'Module', value: '1' },
      { label: 'Slot', value: '1' },
    ],
    caption: 's0/1/1 (Modular Serial): interface 0, module 1, slot 1 — WAN data link.',
  },
];

export default function RouterInterfacesAndLinesVisual() {
  const [plane, setPlane] = useState<PlaneMode>('interfaces');
  const [chassis, setChassis] = useState<ChassisMode>('fixed');
  const [selectedPortId, setSelectedPortId] = useState<string>('f0/0');
  const [lineMode, setLineMode] = useState<LineMode>('console');

  const activeList = chassis === 'fixed' ? FIXED_PORTS : MODULAR_PORTS;
  const activePort = activeList.find((p) => p.id === selectedPortId) ?? activeList[0];

  const handleChassisChange = (next: ChassisMode) => {
    setChassis(next);
    setSelectedPortId(next === 'fixed' ? 'f0/0' : 'f0/0/0');
  };

  const getCaption = (): string => {
    if (plane === 'interfaces') {
      return activePort.caption;
    }
    return lineMode === 'console'
      ? 'Physical Line (Console Port): direct local cable access for device management traffic.'
      : 'Virtual Line (VTY): remote management over the network using Telnet or SSH.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Router Ports
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Interfaces (Data) vs. Lines (Management)
            </h3>
          </div>

          {/* Primary Contrast Toggle: Data Interfaces vs Management Lines */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setPlane('interfaces')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                plane === 'interfaces'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Interfaces (Data)
            </button>
            <button
              type="button"
              onClick={() => setPlane('lines')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                plane === 'lines'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Lines (Management)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {plane === 'interfaces' ? (
            <>
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => handleChassisChange('fixed')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                    chassis === 'fixed'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Standard (f0/0)
                </button>
                <button
                  type="button"
                  onClick={() => handleChassisChange('modular')}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                    chassis === 'modular'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Modular (f0/0/0)
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {activeList.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPortId(p.id)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      activePort.id === p.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 w-full">
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setLineMode('console')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    lineMode === 'console'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Physical Line (Console)
                </button>
                <button
                  type="button"
                  onClick={() => setLineMode('vty')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    lineMode === 'vty'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Virtual Line (VTY · Telnet/SSH)
                </button>
              </div>

              <span className="font-mono text-[11px] font-semibold text-slate-500">
                Traffic Type: Management Only
              </span>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            plane === 'interfaces'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : lineMode === 'console'
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              plane === 'interfaces'
                ? 'bg-emerald-500'
                : lineMode === 'console'
                ? 'bg-amber-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {plane === 'interfaces' ? (
              /* MODE 1: ROUTER FACEPLATE & NUMBERING BREAKDOWN */
              <svg viewBox="0 0 660 230" className="h-auto w-full select-none">
                {/* Router Faceplate Chassis */}
                <rect x="20" y="16" width="620" height="104" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                <text x="38" y="38" className="fill-slate-400 font-mono text-[9.5px] font-bold uppercase tracking-wider">
                  Cisco Router Backplane · {chassis === 'fixed' ? 'Interface / Module' : 'Interface / Module / Slot'} (Starts at 0)
                </text>

                {/* Interactive Data Ports */}
                {activeList.map((p, idx) => {
                  const x = 40 + idx * 145;
                  const isSel = activePort.id === p.id;
                  return (
                    <g
                      key={p.id}
                      transform={`translate(${x}, 50)`}
                      onClick={() => setSelectedPortId(p.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        width="126"
                        height="54"
                        rx="8"
                        fill={isSel ? '#10b981' : '#1e293b'}
                        stroke={isSel ? '#6ee7b7' : '#475569'}
                        strokeWidth={isSel ? '2.2' : '1.5'}
                      />
                      <text
                        x="63"
                        y="24"
                        textAnchor="middle"
                        className="fill-white font-mono text-xs font-bold"
                      >
                        {p.label}
                      </text>
                      <text
                        x="63"
                        y="41"
                        textAnchor="middle"
                        className={`text-[9px] font-semibold ${
                          isSel ? 'fill-emerald-100' : 'fill-slate-400'
                        }`}
                      >
                        {p.type}
                      </text>
                    </g>
                  );
                })}

                {/* Console Port (Dimmed on Faceplate for Contrast) */}
                <g transform="translate(500, 50)">
                  <rect width="120" height="54" rx="8" fill="#1e293b" stroke="#475569" strokeDasharray="4 3" />
                  <text x="60" y="24" textAnchor="middle" className="fill-sky-300 font-mono text-[10px] font-bold">
                    CONSOLE
                  </text>
                  <text x="60" y="41" textAnchor="middle" className="fill-slate-400 text-[8.5px]">
                    Mgmt Line (Not Data)
                  </text>
                </g>

                {/* Numbering Breakdown Box (Bottom) */}
                <g transform="translate(20, 138)">
                  <rect width="620" height="76" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
                  <text x="18" y="26" className="fill-slate-900 text-xs font-bold">
                    Selected Interface:{' '}
                    <tspan className="font-mono text-emerald-700">{activePort.label}</tspan> ({activePort.type})
                  </text>
                  <text x="18" y="48" className="fill-slate-500 text-[10px]">
                    Carries user data traffic · Cisco starts numbering from 0
                  </text>

                  {/* Segment Pills */}
                  {activePort.parts.map((part, idx) => {
                    const px = 340 + idx * 92;
                    return (
                      <g key={part.label} transform={`translate(${px}, 16)`}>
                        <rect width="82" height="44" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
                        <text x="41" y="18" textAnchor="middle" className="fill-emerald-700 text-[8.5px] font-bold uppercase">
                          {part.label}
                        </text>
                        <text x="41" y="36" textAnchor="middle" className="fill-slate-900 font-mono text-sm font-bold">
                          {part.value}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
            ) : (
              /* MODE 2: MANAGEMENT LINES (PHYSICAL CONSOLE VS VIRTUAL VTY) */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                {/* Admin Laptop (Left) */}
                <g transform="translate(24, 62)">
                  <rect width="144" height="100" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="72" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Admin Laptop
                  </text>
                  <text x="72" y="50" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                    {lineMode === 'console' ? 'Direct Cable' : 'Remote Network'}
                  </text>
                  <rect
                    x="18"
                    y="64"
                    width="108"
                    height="22"
                    rx="5"
                    fill={lineMode === 'console' ? '#d97706' : '#4f46e5'}
                  />
                  <text x="72" y="78" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {lineMode === 'console' ? 'CONSOLE CABLE' : 'TELNET / SSH'}
                  </text>
                </g>

                {/* Path: Console (Direct Physical) vs VTY (Over Network Cloud) */}
                {lineMode === 'console' ? (
                  <>
                    <line x1="168" y1="112" x2="454" y2="112" stroke="#d97706" strokeWidth="4" />
                    <g transform="translate(244, 96)">
                      <rect width="140" height="32" rx="16" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
                      <text x="70" y="19" textAnchor="middle" className="fill-amber-900 font-mono text-[9.5px] font-bold">
                        Physical Line (Local) →
                      </text>
                    </g>
                  </>
                ) : (
                  <>
                    <line x1="168" y1="112" x2="262" y2="112" stroke="#4f46e5" strokeWidth="3.5" strokeDasharray="6 4" />
                    <g transform="translate(262, 78)">
                      <rect width="102" height="68" rx="12" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2" />
                      <text x="51" y="30" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
                        IP Network
                      </text>
                      <text x="51" y="48" textAnchor="middle" className="fill-indigo-600 font-mono text-[9px] font-semibold">
                        Remote Path
                      </text>
                    </g>
                    <line x1="364" y1="112" x2="454" y2="112" stroke="#4f46e5" strokeWidth="3.5" strokeDasharray="6 4" />
                  </>
                )}

                {/* Target Router (Right) */}
                <g transform="translate(454, 44)">
                  <rect width="184" height="136" rx="12" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
                  <text x="92" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Cisco Router
                  </text>

                  {/* Console Line Port */}
                  <rect
                    x="16"
                    y="38"
                    width="152"
                    height="36"
                    rx="7"
                    fill={lineMode === 'console' ? '#fffbeb' : '#ffffff'}
                    stroke={lineMode === 'console' ? '#d97706' : '#cbd5e1'}
                    strokeWidth={lineMode === 'console' ? '2.2' : '1.4'}
                  />
                  <text x="92" y="54" textAnchor="middle" className="fill-slate-900 font-mono text-[10px] font-bold">
                    line console 0
                  </text>
                  <text x="92" y="67" textAnchor="middle" className="fill-amber-700 text-[8.5px] font-semibold">
                    Physical Management Port
                  </text>

                  {/* VTY Virtual Lines */}
                  <rect
                    x="16"
                    y="84"
                    width="152"
                    height="36"
                    rx="7"
                    fill={lineMode === 'vty' ? '#eef2ff' : '#ffffff'}
                    stroke={lineMode === 'vty' ? '#4f46e5' : '#cbd5e1'}
                    strokeWidth={lineMode === 'vty' ? '2.2' : '1.4'}
                  />
                  <text x="92" y="100" textAnchor="middle" className="fill-slate-900 font-mono text-[10px] font-bold">
                    line vty 0 4
                  </text>
                  <text x="92" y="113" textAnchor="middle" className="fill-indigo-700 text-[8.5px] font-semibold">
                    Virtual Tele Type (Telnet/SSH)
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Data Interfaces
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            f0/0 (int/mod) · f0/0/0 (int/mod/slot)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Physical Line
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Console Port (Local Management)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            Virtual Line
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            VTY (Remote Telnet / SSH)
          </div>
        </div>
      </div>
    </div>
  );
}
