'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabId = 'forwarding' | 'types-mls';
type DestState = 'unknown' | 'known';
type ManageMode = 'non-manageable' | 'manageable';
type LayerMode = 'l2' | 'l3-mls';

interface CamEntry {
  mac: string;
  port: string;
  type: 'Dynamic' | 'Static';
  vlan: string;
}

export default function SwitchesCamMlsAsicVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('forwarding');

  // Tab 1: Intelligent Forwarding, Buffer Error Check & Domains
  const [destState, setDestState] = useState<DestState>('known');
  const [corruptFrame, setCorruptFrame] = useState<boolean>(false);
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Tab 2: Manageable vs Non-Manageable & L2 vs L3 (MLS)
  const [manageMode, setManageMode] = useState<ManageMode>('manageable');
  const [layerMode, setLayerMode] = useState<LayerMode>('l3-mls');
  const [mlsRoutingOn, setMlsRoutingOn] = useState<boolean>(false);

  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isPlaying || activeTab !== 'forwarding') return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1600);
    return () => clearInterval(timer);
  }, [isPlaying, activeTab]);

  // Dynamic CAM Table rows
  const camRows: CamEntry[] = [];
  if (step >= 1 && !corruptFrame) {
    camRows.push({ mac: 'AA:AA:AA:00:01', port: 'Fa0/1', type: 'Dynamic', vlan: 'VLAN 10' });
  }
  if (destState === 'known') {
    camRows.push({ mac: 'BB:BB:BB:00:02', port: 'Fa0/2', type: 'Dynamic', vlan: 'VLAN 10' });
  }
  camRows.push({ mac: 'DD:DD:DD:00:99', port: 'Fa0/24', type: 'Static', vlan: 'VLAN 10' });

  const getCaption = (): string => {
    if (activeTab === 'types-mls') {
      if (layerMode === 'l2') {
        return `${
          manageMode === 'manageable' ? 'Manageable (Console Port)' : 'Non-Manageable (No Console)'
        } L2 Switch: checks Layer 2 headers and forwards via MAC table + ASIC.`;
      }
      return mlsRoutingOn
        ? 'L3 Switch (MLS) with Routing ON: performs both L2 switching (MAC) and L3 routing (IP).'
        : 'L3 Switch (MLS): routing is disabled by default—behaves as an L2 switch until enabled.';
    }

    if (corruptFrame && step >= 1) {
      return 'Port Buffer Error Check: Switch detects corrupted header and drops the frame immediately!';
    }
    if (step === 0) {
      return 'PC-A sends a frame to PC-B (BB:BB:BB:00:02). Each switch port has its own collision domain.';
    }
    if (step === 1) {
      return 'Switch observes Src MAC (AA:AA:AA:00:01), verifies buffer integrity, and learns Fa0/1 in CAM.';
    }
    if (step === 2) {
      return destState === 'known'
        ? 'Dst MAC found in CAM (Fa0/2) → ASIC hardware unicasts directly to PC-B.'
        : 'Dst MAC not in CAM → Switch floods (broadcasts) out all other ports in the broadcast domain.';
    }
    return destState === 'known'
      ? 'Intelligent Unicast complete: PC-B receives the frame while PC-C stays undisturbed.'
      : 'PC-B accepts the flooded frame; PC-C discards it.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Layer 2 · Switch
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Switches: CAM Table, ASIC &amp; L2 vs. L3 (MLS)
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('forwarding');
                setIsPlaying(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'forwarding'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Forwarding &amp; Domains
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('types-mls');
                setIsPlaying(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'types-mls'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Switch Types &amp; MLS
            </button>
          </div>
        </div>

        {/* Tab-Specific Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {activeTab === 'forwarding' ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDestState('unknown');
                      resetSim();
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      destState === 'unknown'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Unknown Dst (Flood)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDestState('known');
                      resetSim();
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      destState === 'known'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Known Dst (Unicast)
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCorruptFrame((c) => !c);
                    resetSim();
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    corruptFrame
                      ? 'border-rose-300 bg-rose-50 text-rose-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Frame: {corruptFrame ? 'Corrupt ✕' : 'Clean ✓'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (step >= maxStep) setStep(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Play'}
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
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 w-full">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setManageMode('non-manageable')}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      manageMode === 'non-manageable'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Non-Manageable
                  </button>
                  <button
                    type="button"
                    onClick={() => setManageMode('manageable')}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      manageMode === 'manageable'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Manageable
                  </button>
                </div>

                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setLayerMode('l2');
                      setMlsRoutingOn(false);
                    }}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      layerMode === 'l2'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    L2 Switch
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayerMode('l3-mls')}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      layerMode === 'l3-mls'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    L3 Switch (MLS)
                  </button>
                </div>
              </div>

              {layerMode === 'l3-mls' && (
                <button
                  type="button"
                  onClick={() => setMlsRoutingOn((r) => !r)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mlsRoutingOn
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-amber-300 bg-amber-50 text-amber-800'
                  }`}
                >
                  ip routing: {mlsRoutingOn ? 'ENABLED ✓' : 'DISABLED (Default)'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            activeTab === 'forwarding' && corruptFrame && step >= 1
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : activeTab === 'forwarding' && destState === 'unknown' && step >= 2
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              activeTab === 'forwarding' && corruptFrame && step >= 1
                ? 'bg-rose-500'
                : activeTab === 'forwarding' && destState === 'unknown' && step >= 2
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {activeTab === 'forwarding' ? (
        <>
          {/* TAB 1: TOPOLOGY, BUFFER, ASIC & DOMAINS SVG */}
          <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="w-full overflow-x-auto">
              <div className="min-w-[580px]">
                <svg viewBox="0 0 660 255" className="h-auto w-full select-none">
                  {/* Single Shared Broadcast Domain Boundary */}
                  <rect
                    x="14"
                    y="14"
                    width="632"
                    height="228"
                    rx="16"
                    fill="#f8fafc"
                    stroke="#6366f1"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                  />
                  <rect x="195" y="4" width="270" height="20" rx="5" fill="#4f46e5" />
                  <text x="330" y="17" textAnchor="middle" className="fill-white text-[9px] font-bold uppercase tracking-wide">
                    1 Shared Broadcast Domain · 3 Collision Domains
                  </text>

                  {/* Per-Port Collision Domain Pills */}
                  <rect x="155" y="114" width="96" height="26" rx="13" fill="#eef2ff" stroke="#818cf8" strokeDasharray="3 3" />
                  <text x="203" y="130" textAnchor="middle" className="fill-indigo-700 text-[8px] font-bold">
                    Collision Dom. 1
                  </text>

                  {/* Links */}
                  <line
                    x1="145"
                    y1="127"
                    x2="260"
                    y2="127"
                    stroke={step >= 1 ? (corruptFrame ? '#e11d48' : '#4f46e5') : '#94a3b8'}
                    strokeWidth={step >= 1 ? '3.5' : '2.5'}
                  />
                  <line
                    x1="400"
                    y1="110"
                    x2="510"
                    y2="68"
                    stroke={step >= 2 && !corruptFrame ? '#10b981' : '#94a3b8'}
                    strokeWidth={step >= 2 && !corruptFrame ? '3.5' : '2.5'}
                  />
                  <line
                    x1="400"
                    y1="144"
                    x2="510"
                    y2="186"
                    stroke={
                      step >= 2 && !corruptFrame && destState === 'unknown'
                        ? '#f59e0b'
                        : '#cbd5e1'
                    }
                    strokeWidth={
                      step >= 2 && !corruptFrame && destState === 'unknown' ? '3' : '2'
                    }
                    strokeDasharray={
                      step >= 2 && !corruptFrame && destState === 'unknown' ? '6 4' : undefined
                    }
                  />

                  {/* PC-A (Left) */}
                  <g transform="translate(26, 88)">
                    <rect width="119" height="78" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                    <text x="59" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      PC-A (Fa0/1)
                    </text>
                    <text x="59" y="43" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px] font-semibold">
                      AA:AA:AA:00:01
                    </text>
                    <text x="59" y="62" textAnchor="middle" className="fill-slate-500 text-[9px]">
                      {corruptFrame ? 'Corrupt Frame' : 'Dst: ...00:02'}
                    </text>
                  </g>

                  {/* Center L2 Switch with Buffer & ASIC */}
                  <g transform="translate(260, 72)">
                    <rect
                      width="140"
                      height="110"
                      rx="12"
                      fill={corruptFrame && step >= 1 ? '#fff1f2' : '#ffffff'}
                      stroke={corruptFrame && step >= 1 ? '#e11d48' : '#10b981'}
                      strokeWidth="2.5"
                    />
                    <text x="70" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      L2 Switch
                    </text>

                    {/* Port Buffer Memory Box */}
                    <rect
                      x="12"
                      y="34"
                      width="116"
                      height="24"
                      rx="5"
                      fill={corruptFrame && step >= 1 ? '#e11d48' : '#f1f5f9'}
                      stroke={corruptFrame && step >= 1 ? '#e11d48' : '#cbd5e1'}
                    />
                    <text
                      x="70"
                      y="49"
                      textAnchor="middle"
                      className={`text-[8.5px] font-bold ${
                        corruptFrame && step >= 1 ? 'fill-white' : 'fill-slate-700'
                      }`}
                    >
                      {corruptFrame && step >= 1 ? 'Buffer: DROPPED ✕' : 'Port Buffer (Error Chk)'}
                    </text>

                    {/* ASIC Hardware Chip */}
                    <rect x="12" y="66" width="116" height="30" rx="5" fill="#0f172a" />
                    <text x="70" y="79" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-bold">
                      ASIC Hardware
                    </text>
                    <text x="70" y="91" textAnchor="middle" className="fill-slate-300 text-[8px]">
                      High-Speed Forwarding
                    </text>
                  </g>

                  {/* PC-B (Top Right) */}
                  <g transform="translate(510, 32)">
                    <rect
                      width="122"
                      height="74"
                      rx="10"
                      fill={step === 3 && !corruptFrame ? '#ecfdf5' : '#ffffff'}
                      stroke={step === 3 && !corruptFrame ? '#10b981' : '#64748b'}
                      strokeWidth="2"
                    />
                    <text x="61" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      PC-B (Fa0/2)
                    </text>
                    <text x="61" y="42" textAnchor="middle" className="fill-emerald-700 font-mono text-[8.5px] font-semibold">
                      BB:BB:BB:00:02
                    </text>
                    <text x="61" y="60" textAnchor="middle" className="fill-slate-500 text-[9px]">
                      {step === 3 && !corruptFrame ? 'Accepted ✓' : 'Collision Dom. 2'}
                    </text>
                  </g>

                  {/* PC-C (Bottom Right) */}
                  <g transform="translate(510, 148)">
                    <rect
                      width="122"
                      height="74"
                      rx="10"
                      fill={
                        step === 3 && !corruptFrame && destState === 'unknown'
                          ? '#fffbeb'
                          : '#ffffff'
                      }
                      stroke={
                        step === 3 && !corruptFrame && destState === 'unknown'
                          ? '#d97706'
                          : '#cbd5e1'
                      }
                      strokeWidth="1.8"
                    />
                    <text x="61" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      PC-C (Fa0/3)
                    </text>
                    <text x="61" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                      CC:CC:CC:00:03
                    </text>
                    <text
                      x="61"
                      y="60"
                      textAnchor="middle"
                      className={`text-[9px] font-semibold ${
                        step === 3 && !corruptFrame && destState === 'unknown'
                          ? 'fill-amber-700'
                          : 'fill-slate-400'
                      }`}
                    >
                      {step === 3 && !corruptFrame && destState === 'unknown'
                        ? 'Flooded → Discards'
                        : 'Collision Dom. 3'}
                    </text>
                  </g>

                  {/* Animated Frame Dot */}
                  {step >= 1 && !corruptFrame && (
                    <circle
                      cx={step === 1 ? 230 : step === 2 ? 455 : 515}
                      cy={step === 1 ? 127 : step === 2 ? 89 : 68}
                      r="7"
                      fill={destState === 'known' ? '#10b981' : '#f59e0b'}
                      className="transition-all duration-700"
                    />
                  )}
                  {step >= 2 && !corruptFrame && destState === 'unknown' && (
                    <circle
                      cx={step === 2 ? 455 : 515}
                      cy={step === 2 ? 165 : 186}
                      r="7"
                      fill="#f59e0b"
                      className="transition-all duration-700"
                    />
                  )}
                </svg>
              </div>
            </div>
          </div>

          {/* Live CAM Table (4 Fields: MAC, Port, Static/Dynamic, VLAN) */}
          <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-2 text-xs font-semibold text-slate-900">
              CAM (MAC Address) Table — 4 Stored Fields
            </div>
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[440px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                    <th className="py-1.5 pr-3 font-semibold">MAC Address</th>
                    <th className="py-1.5 px-3 font-semibold">Switch Port</th>
                    <th className="py-1.5 px-3 font-semibold">Learning</th>
                    <th className="py-1.5 pl-3 font-semibold">VLAN / WLAN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {camRows.map((row) => (
                    <tr
                      key={row.mac}
                      className={
                        row.port === 'Fa0/2' && step >= 2 && !corruptFrame
                          ? 'bg-emerald-50 font-bold text-emerald-900'
                          : 'text-slate-700'
                      }
                    >
                      <td className="py-1.5 pr-3">{row.mac}</td>
                      <td className="py-1.5 px-3">{row.port}</td>
                      <td className="py-1.5 px-3 font-sans">{row.type}</td>
                      <td className="py-1.5 pl-3">{row.vlan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* TAB 2: MANAGEABLE VS NON-MANAGEABLE & L2 VS L3 (MLS) ARCHITECTURE */
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="w-full overflow-x-auto">
            <div className="min-w-[580px]">
              <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
                {/* Switch Chassis */}
                <rect
                  x="24"
                  y="24"
                  width="612"
                  height="172"
                  rx="14"
                  fill="#f8fafc"
                  stroke={layerMode === 'l3-mls' ? '#10b981' : '#4f46e5'}
                  strokeWidth="2.5"
                />

                {/* Chassis Header */}
                <text x="46" y="52" className="fill-slate-900 text-xs font-bold">
                  {manageMode === 'manageable' ? 'Manageable' : 'Non-Manageable'}{' '}
                  {layerMode === 'l3-mls' ? 'Layer 3 Switch (MLS)' : 'Layer 2 Switch'}
                </text>
                <text x="614" y="52" textAnchor="end" className="fill-slate-500 text-[10px] font-semibold">
                  {manageMode === 'manageable'
                    ? 'Enterprise · Higher Price'
                    : 'SOHO / Home · Lower Price'}
                </text>

                {/* Console Port Slot */}
                <g transform="translate(46, 74)">
                  <rect
                    width="126"
                    height="96"
                    rx="10"
                    fill={manageMode === 'manageable' ? '#eef2ff' : '#f1f5f9'}
                    stroke={manageMode === 'manageable' ? '#4f46e5' : '#cbd5e1'}
                    strokeWidth="2"
                    strokeDasharray={manageMode === 'manageable' ? undefined : '5 4'}
                  />
                  <text x="63" y="34" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
                    Console Port
                  </text>
                  <rect
                    x="18"
                    y="48"
                    width="90"
                    height="22"
                    rx="5"
                    fill={manageMode === 'manageable' ? '#4f46e5' : '#94a3b8'}
                  />
                  <text x="63" y="62" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {manageMode === 'manageable' ? 'PRESENT ✓' : 'NONE ✕'}
                  </text>
                  <text x="63" y="84" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    {manageMode === 'manageable' ? 'CLI Configurable' : 'Plug & Play Only'}
                  </text>
                </g>

                {/* L2 Engine + ASIC */}
                <g transform="translate(196, 74)">
                  <rect width="194" height="96" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                  <text x="97" y="28" textAnchor="middle" className="fill-emerald-950 text-[11px] font-bold">
                    L2 Switching Engine
                  </text>
                  <text x="97" y="46" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px] font-semibold">
                    L2 Header · MAC / CAM Table
                  </text>
                  <rect x="24" y="58" width="146" height="24" rx="5" fill="#0f172a" />
                  <text x="97" y="73" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-bold">
                    ASIC High-Speed Forwarding
                  </text>
                </g>

                {/* L3 Routing Engine (MLS Only) */}
                <g
                  transform="translate(414, 74)"
                  style={{ opacity: layerMode === 'l3-mls' ? 1 : 0.35 }}
                >
                  <rect
                    width="200"
                    height="96"
                    rx="10"
                    fill={
                      layerMode === 'l3-mls' && mlsRoutingOn
                        ? '#eef2ff'
                        : '#f8fafc'
                    }
                    stroke={
                      layerMode === 'l3-mls' && mlsRoutingOn
                        ? '#4f46e5'
                        : '#cbd5e1'
                    }
                    strokeWidth="2"
                    strokeDasharray={
                      layerMode === 'l3-mls' && mlsRoutingOn ? undefined : '5 4'
                    }
                  />
                  <text x="100" y="28" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
                    L3 Routing Engine (MLS)
                  </text>
                  <text x="100" y="46" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                    L3 Header · Routing Table
                  </text>
                  <rect
                    x="24"
                    y="58"
                    width="152"
                    height="24"
                    rx="5"
                    fill={
                      layerMode !== 'l3-mls'
                        ? '#94a3b8'
                        : mlsRoutingOn
                        ? '#4f46e5'
                        : '#d97706'
                    }
                  />
                  <text x="100" y="73" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {layerMode !== 'l3-mls'
                      ? 'NOT SUPPORTED (L2 ONLY)'
                      : mlsRoutingOn
                      ? 'ROUTING ACTIVE ✓'
                      : 'OFF BY DEFAULT'}
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
