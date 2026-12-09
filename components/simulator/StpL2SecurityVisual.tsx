'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabId = 'root-guard' | 'bpdu-guard' | 'bpdu-filter' | 'troubleshoot';
type CliCmd =
  | 'show spanning-tree'
  | 'show spanning-tree root'
  | 'show spanning-tree inconsistentports'
  | 'show spanning-tree detail'
  | 'show mac address-table';

const TABS: { id: TabId; label: string }[] = [
  { id: 'root-guard', label: 'Root Guard' },
  { id: 'bpdu-guard', label: 'BPDU Guard' },
  { id: 'bpdu-filter', label: 'BPDU Filter' },
  { id: 'troubleshoot', label: 'Troubleshooting' },
];

const CLI_COMMANDS: CliCmd[] = [
  'show spanning-tree',
  'show spanning-tree root',
  'show spanning-tree inconsistentports',
  'show spanning-tree detail',
  'show mac address-table',
];

export default function StpL2SecurityVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('root-guard');
  const [protectedMode, setProtectedMode] = useState<boolean>(false);
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Troubleshooting tab state
  const [loopActive, setLoopActive] = useState<boolean>(false);
  const [selectedCmd, setSelectedCmd] = useState<CliCmd>('show spanning-tree inconsistentports');

  const maxStep = activeTab === 'bpdu-filter' ? 2 : 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    setStep(0);
    setIsPlaying(false);
  };

  const handleModeToggle = (nextProtected: boolean) => {
    setProtectedMode(nextProtected);
    setStep(0);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!isPlaying || activeTab === 'troubleshoot') return;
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
  }, [isPlaying, maxStep, activeTab]);

  // Dynamic 1-line status caption (<15 words)
  const getCaption = (): string => {
    if (activeTab === 'root-guard') {
      if (step === 0) return 'SW1 is the legitimate Root Bridge (BID 4096). All ports forwarding.';
      if (step === 1) return 'Rogue switch injects a Superior BPDU (BID 0) toward SW1.';
      if (step === 2) {
        return protectedMode
          ? 'SW1 Gi0/1 detects Superior BPDU on a Root Guard uplink.'
          : 'SW1 accepts Superior BPDU and begins yielding Root Bridge role.';
      }
      return protectedMode
        ? 'Gi0/1 enters root-inconsistent state. SW1 stays Root Bridge.'
        : 'Attack succeeds: Rogue switch hijacks Root Bridge and traffic path.';
    }

    if (activeTab === 'bpdu-guard') {
      if (step === 0) return 'SW2 Fa0/1 is a PortFast access port meant for end hosts.';
      if (step === 1) return 'Rogue switch connects to Fa0/1 and transmits a BPDU.';
      if (step === 2) {
        return protectedMode
          ? 'BPDU Guard intercepts the unexpected BPDU on Fa0/1.'
          : 'SW2 processes the rogue BPDU on the access port.';
      }
      return protectedMode
        ? 'Fa0/1 shuts down into err-disabled state immediately.'
        : 'Rogue switch joins STP and triggers topology recalculation.';
    }

    if (activeTab === 'bpdu-filter') {
      if (step === 0) return 'SW2 Fa0/1 is active and connected to a downstream device.';
      if (step === 1) {
        return protectedMode
          ? 'BPDU Filter blocks outgoing BPDUs from leaving Fa0/1.'
          : 'SW2 transmits standard STP BPDUs out of Fa0/1.';
      }
      return protectedMode
        ? 'Incoming BPDUs are silently dropped. Port stays UP (no err-disable).'
        : 'Incoming BPDUs are received and processed normally by STP.';
    }

    return loopActive
      ? 'Loop detected: MAC addresses flapping across ports and TCN flags overflowing.'
      : 'Topology stable: no duplicate MACs, zero TCN spikes, Root Bridge healthy.';
  };

  const getCliOutput = (): string => {
    if (selectedCmd === 'show spanning-tree') {
      return loopActive
        ? `VLAN0001
  Root ID    Priority 4096   Address aabb.cc00.0100
  Interface  Role  Sts  Cost  Prio.Nbr
  Gi0/1      Desg  FWD  4     128.1  ! High CPU / TCN flood
  Gi0/2      Desg  FWD  4     128.2  ! Loop path active`
        : `VLAN0001
  Root ID    Priority 4096   Address aabb.cc00.0100 (This bridge is the root)
  Interface  Role  Sts  Cost  Prio.Nbr
  Gi0/1      Desg  FWD  4     128.1
  Fa0/1      Desg  FWD  19    128.3  (PortFast)`;
    }
    if (selectedCmd === 'show spanning-tree root') {
      return `Vlan      Root ID          Root Cost  Hello Max Fwd  Root Port
VLAN0001  4096 aabb.cc00.0100      0     2   20  15  (This bridge is root)`;
    }
    if (selectedCmd === 'show spanning-tree inconsistentports') {
      return loopActive
        ? `Name       Interface   Inconsistency
---------  ----------  ------------------
VLAN0001   Gi0/1       Root Inconsistent
Number of inconsistent ports in the system : 1`
        : `Name       Interface   Inconsistency
---------  ----------  ------------------
Number of inconsistent ports in the system : 0`;
    }
    if (selectedCmd === 'show spanning-tree detail') {
      return loopActive
        ? `VLAN0001 is executing the ieee compatible Spanning Tree protocol
  Number of topology changes 482 last change occurred 00:00:01 ago
  from GigabitEthernet0/1   [TCN OVERFLOWING]`
        : `VLAN0001 is executing the ieee compatible Spanning Tree protocol
  Number of topology changes 2 last change occurred 04:18:12 ago
  from GigabitEthernet0/1`;
    }
    return loopActive
      ? `Vlan   Mac Address       Type     Ports
----   ---------------   -------  -----
   1   0050.7966.6801    DYNAMIC  Gi0/1  <-- FLAPPING
   1   0050.7966.6801    DYNAMIC  Gi0/2  <-- DUPLICATE MAC`
      : `Vlan   Mac Address       Type     Ports
----   ---------------   -------  -----
   1   0050.7966.6801    DYNAMIC  Fa0/1
   1   0050.7966.6802    DYNAMIC  Fa0/2`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Top Bar: Title & Tabs */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              L2 Security
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              STP Protection &amp; Loop Diagnostics
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mode Toggle & Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {activeTab !== 'troubleshoot' ? (
            <>
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => handleModeToggle(false)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    !protectedMode
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {activeTab === 'bpdu-filter' ? 'Normal STP' : 'Unprotected'}
                </button>
                <button
                  type="button"
                  onClick={() => handleModeToggle(true)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    protectedMode
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {activeTab === 'root-guard'
                    ? 'With Root Guard'
                    : activeTab === 'bpdu-guard'
                    ? 'With BPDU Guard'
                    : 'With BPDU Filter'}
                </button>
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
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>
            </>
          ) : (
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setLoopActive(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  !loopActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Healthy Topology
              </button>
              <button
                type="button"
                onClick={() => setLoopActive(true)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  loopActive
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Simulate L2 Loop
              </button>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Status Bar */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            activeTab === 'troubleshoot'
              ? loopActive
                ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
                : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : step === maxStep
              ? protectedMode
                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              activeTab === 'troubleshoot'
                ? loopActive
                  ? 'animate-pulse bg-rose-500'
                  : 'bg-emerald-500'
                : step === maxStep
                ? protectedMode
                  ? 'bg-emerald-500'
                  : 'bg-rose-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      {activeTab !== 'troubleshoot' ? (
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="w-full overflow-x-auto">
            <div className="min-w-[580px]">
              {/* ROOT GUARD SVG */}
              {activeTab === 'root-guard' && (
                <svg viewBox="0 0 640 240" className="h-auto w-full select-none">
                  {/* Links */}
                  <line
                    x1="150"
                    y1="115"
                    x2="310"
                    y2="115"
                    stroke={
                      step === 3 && protectedMode
                        ? '#f59e0b'
                        : step === 3 && !protectedMode
                        ? '#e11d48'
                        : '#94a3b8'
                    }
                    strokeWidth="3"
                    strokeDasharray={step === 3 && protectedMode ? '6 4' : undefined}
                    className="transition-all duration-1000"
                  />
                  <line
                    x1="410"
                    y1="115"
                    x2="510"
                    y2="115"
                    stroke="#94a3b8"
                    strokeWidth="3"
                  />

                  {/* SW1 (Legitimate Root) */}
                  <g transform="translate(40, 75)">
                    <rect
                      width="110"
                      height="80"
                      rx="10"
                      fill={step === 3 && !protectedMode ? '#f8fafc' : '#eef2ff'}
                      stroke={step === 3 && !protectedMode ? '#94a3b8' : '#4f46e5'}
                      strokeWidth="2"
                      className="transition-all duration-1000"
                    />
                    <text x="55" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      SW1
                    </text>
                    <text x="55" y="48" textAnchor="middle" className="fill-slate-500 text-[10px]">
                      BID: 4096
                    </text>
                    <rect
                      x="18"
                      y="56"
                      width="74"
                      height="16"
                      rx="4"
                      fill={step === 3 && !protectedMode ? '#e2e8f0' : '#4f46e5'}
                    />
                    <text
                      x="55"
                      y="67"
                      textAnchor="middle"
                      className={`text-[9px] font-semibold ${
                        step === 3 && !protectedMode ? 'fill-slate-600' : 'fill-white'
                      }`}
                    >
                      {step === 3 && !protectedMode ? 'NON-ROOT' : 'ROOT BRIDGE'}
                    </text>
                  </g>

                  {/* Gi0/1 Port Badge on SW1 */}
                  <g transform="translate(158, 92)">
                    <rect
                      width="92"
                      height="20"
                      rx="4"
                      fill={
                        step === 3 && protectedMode
                          ? '#fef3c7'
                          : protectedMode
                          ? '#ecfdf5'
                          : '#f1f5f9'
                      }
                      stroke={
                        step === 3 && protectedMode
                          ? '#d97706'
                          : protectedMode
                          ? '#10b981'
                          : '#cbd5e1'
                      }
                    />
                    <text
                      x="46"
                      y="13"
                      textAnchor="middle"
                      className={`text-[9px] font-bold ${
                        step === 3 && protectedMode
                          ? 'fill-amber-800'
                          : protectedMode
                          ? 'fill-emerald-700'
                          : 'fill-slate-600'
                      }`}
                    >
                      {step === 3 && protectedMode
                        ? 'root-inconsistent'
                        : protectedMode
                        ? 'Gi0/1 [Root Guard]'
                        : 'Gi0/1 [FWD]'}
                    </text>
                  </g>

                  {/* SW2 (Distribution) */}
                  <g transform="translate(310, 75)">
                    <rect
                      width="100"
                      height="80"
                      rx="10"
                      fill="#f8fafc"
                      stroke="#64748b"
                      strokeWidth="2"
                    />
                    <text x="50" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      SW2
                    </text>
                    <text x="50" y="52" textAnchor="middle" className="fill-slate-500 text-[10px]">
                      BID: 32768
                    </text>
                  </g>

                  {/* Rogue Switch */}
                  <g transform="translate(510, 75)">
                    <rect
                      width="105"
                      height="80"
                      rx="10"
                      fill="#fff1f2"
                      stroke="#e11d48"
                      strokeWidth="2"
                    />
                    <text x="52" y="30" textAnchor="middle" className="fill-rose-900 text-xs font-bold">
                      Rogue SW
                    </text>
                    <text x="52" y="48" textAnchor="middle" className="fill-rose-600 text-[10px]">
                      BID: 0 (Lower!)
                    </text>
                    {step === 3 && !protectedMode && (
                      <>
                        <rect x="14" y="56" width="77" height="16" rx="4" fill="#e11d48" />
                        <text x="52" y="67" textAnchor="middle" className="fill-white text-[9px] font-bold">
                          NEW ROOT!
                        </text>
                      </>
                    )}
                  </g>

                  {/* Animated Superior BPDU Packet */}
                  {step >= 1 && (
                    <g
                      style={{
                        transform:
                          step === 1
                            ? 'translate(430px, 128px)'
                            : step === 2
                            ? 'translate(225px, 128px)'
                            : protectedMode
                            ? 'translate(225px, 128px)'
                            : 'translate(105px, 128px)',
                        transition: 'transform 1400ms ease-in-out, opacity 600ms',
                        opacity: step === 3 && protectedMode ? 0.35 : 1,
                      }}
                    >
                      <rect
                        x="-42"
                        y="0"
                        width="84"
                        height="22"
                        rx="6"
                        fill="#e11d48"
                      />
                      <text x="0" y="14" textAnchor="middle" className="fill-white text-[9px] font-bold">
                        Superior BPDU
                      </text>
                    </g>
                  )}

                  {/* Block Shield Icon when Root Guard triggers */}
                  {step === 3 && protectedMode && (
                    <g transform="translate(154, 125)">
                      <circle cx="0" cy="0" r="10" fill="#d97706" />
                      <text x="0" y="4" textAnchor="middle" className="fill-white text-xs font-bold">
                        ✕
                      </text>
                    </g>
                  )}
                </svg>
              )}

              {/* BPDU GUARD SVG */}
              {activeTab === 'bpdu-guard' && (
                <svg viewBox="0 0 640 240" className="h-auto w-full select-none">
                  <line x1="150" y1="115" x2="290" y2="115" stroke="#94a3b8" strokeWidth="3" />
                  <line
                    x1="400"
                    y1="115"
                    x2="510"
                    y2="115"
                    stroke={step === 3 && protectedMode ? '#e11d48' : '#94a3b8'}
                    strokeWidth="3"
                    strokeDasharray={step === 3 && protectedMode ? '5 5' : undefined}
                    className="transition-all duration-1000"
                  />

                  {/* SW1 */}
                  <g transform="translate(40, 75)">
                    <rect width="110" height="80" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                    <text x="55" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      SW1
                    </text>
                    <text x="55" y="52" textAnchor="middle" className="fill-indigo-600 text-[10px] font-semibold">
                      Root Bridge
                    </text>
                  </g>

                  {/* SW2 Access Switch */}
                  <g transform="translate(290, 75)">
                    <rect width="110" height="80" rx="10" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
                    <text x="55" y="32" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      SW2
                    </text>
                    <text x="55" y="50" textAnchor="middle" className="fill-slate-500 text-[10px]">
                      Access Switch
                    </text>
                  </g>

                  {/* Fa0/1 Port Badge */}
                  <g transform="translate(406, 86)">
                    <rect
                      width="96"
                      height="22"
                      rx="4"
                      fill={
                        step === 3 && protectedMode
                          ? '#ffe4e6'
                          : protectedMode
                          ? '#ecfdf5'
                          : '#f1f5f9'
                      }
                      stroke={
                        step === 3 && protectedMode
                          ? '#e11d48'
                          : protectedMode
                          ? '#10b981'
                          : '#cbd5e1'
                      }
                    />
                    <text
                      x="48"
                      y="14"
                      textAnchor="middle"
                      className={`text-[9px] font-bold ${
                        step === 3 && protectedMode
                          ? 'fill-rose-700'
                          : protectedMode
                          ? 'fill-emerald-700'
                          : 'fill-slate-600'
                      }`}
                    >
                      {step === 3 && protectedMode
                        ? 'err-disabled'
                        : protectedMode
                        ? 'Fa0/1 [BPDU Guard]'
                        : 'Fa0/1 [PortFast]'}
                    </text>
                  </g>

                  {/* Rogue Switch */}
                  <g transform="translate(510, 75)">
                    <rect width="105" height="80" rx="10" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                    <text x="52" y="34" textAnchor="middle" className="fill-rose-900 text-xs font-bold">
                      Rogue SW
                    </text>
                    <text x="52" y="52" textAnchor="middle" className="fill-rose-600 text-[10px]">
                      Unauthorized
                    </text>
                  </g>

                  {/* Animated BPDU */}
                  {step >= 1 && (
                    <g
                      style={{
                        transform:
                          step === 1
                            ? 'translate(485px, 128px)'
                            : step === 2
                            ? 'translate(415px, 128px)'
                            : protectedMode
                            ? 'translate(415px, 128px)'
                            : 'translate(345px, 128px)',
                        transition: 'transform 1400ms ease-in-out, opacity 600ms',
                        opacity: step === 3 && protectedMode ? 0.3 : 1,
                      }}
                    >
                      <rect x="-30" y="0" width="60" height="22" rx="6" fill="#e11d48" />
                      <text x="0" y="14" textAnchor="middle" className="fill-white text-[9px] font-bold">
                        BPDU
                      </text>
                    </g>
                  )}

                  {step === 3 && protectedMode && (
                    <g transform="translate(402, 115)">
                      <circle cx="0" cy="0" r="10" fill="#e11d48" />
                      <text x="0" y="4" textAnchor="middle" className="fill-white text-xs font-bold">
                        ✕
                      </text>
                    </g>
                  )}
                </svg>
              )}

              {/* BPDU FILTER SVG */}
              {activeTab === 'bpdu-filter' && (
                <svg viewBox="0 0 640 240" className="h-auto w-full select-none">
                  <line x1="210" y1="115" x2="430" y2="115" stroke="#10b981" strokeWidth="3" />

                  {/* SW2 */}
                  <g transform="translate(90, 75)">
                    <rect width="120" height="80" rx="10" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
                    <text x="60" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      SW2
                    </text>
                    <text x="60" y="52" textAnchor="middle" className="fill-slate-500 text-[10px]">
                      Fa0/1 (UP)
                    </text>
                  </g>

                  {/* Filter Wall */}
                  <g transform="translate(222, 85)">
                    <rect
                      width="102"
                      height="22"
                      rx="4"
                      fill={protectedMode ? '#eef2ff' : '#f1f5f9'}
                      stroke={protectedMode ? '#4f46e5' : '#cbd5e1'}
                    />
                    <text
                      x="51"
                      y="14"
                      textAnchor="middle"
                      className={`text-[9px] font-bold ${
                        protectedMode ? 'fill-indigo-700' : 'fill-slate-600'
                      }`}
                    >
                      {protectedMode ? 'BPDU Filter ON' : 'Normal STP'}
                    </text>
                  </g>

                  {/* Downstream Device */}
                  <g transform="translate(430, 75)">
                    <rect width="120" height="80" rx="10" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
                    <text x="60" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      Downstream
                    </text>
                    <text x="60" y="52" textAnchor="middle" className="fill-slate-500 text-[10px]">
                      Port stays UP
                    </text>
                  </g>

                  {/* Outgoing BPDU (Step 1) */}
                  {step === 1 && (
                    <g
                      style={{
                        transform: protectedMode
                          ? 'translate(245px, 128px)'
                          : 'translate(380px, 128px)',
                        transition: 'transform 1400ms ease-in-out',
                      }}
                    >
                      <rect
                        x="-38"
                        y="0"
                        width="76"
                        height="22"
                        rx="6"
                        fill={protectedMode ? '#64748b' : '#4f46e5'}
                      />
                      <text x="0" y="14" textAnchor="middle" className="fill-white text-[9px] font-bold">
                        {protectedMode ? 'Out BPDU ✕' : 'Out BPDU →'}
                      </text>
                    </g>
                  )}

                  {/* Incoming BPDU (Step 2) */}
                  {step === 2 && (
                    <g
                      style={{
                        transform: protectedMode
                          ? 'translate(310px, 128px)'
                          : 'translate(225px, 128px)',
                        transition: 'transform 1400ms ease-in-out',
                      }}
                    >
                      <rect
                        x="-38"
                        y="0"
                        width="76"
                        height="22"
                        rx="6"
                        fill={protectedMode ? '#f59e0b' : '#0284c7'}
                      />
                      <text x="0" y="14" textAnchor="middle" className="fill-white text-[9px] font-bold">
                        {protectedMode ? 'In BPDU ✕' : '← In BPDU'}
                      </text>
                    </g>
                  )}
                </svg>
              )}
            </div>
          </div>

          {/* Compact CLI Reference Strip */}
          <div className="mt-3 w-full overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-xs text-slate-100">
            <div className="min-w-[420px]">
              {activeTab === 'root-guard' && (
                <pre className="leading-relaxed">
{`(conf)# interface gi0/1
(conf-if)# spanning-tree guard root`}
                </pre>
              )}
              {activeTab === 'bpdu-guard' && (
                <pre className="leading-relaxed">
{`! Global:   (conf)# spanning-tree portfast bpduguard default
! Per-Port: (conf-if)# spanning-tree bpduguard enable`}
                </pre>
              )}
              {activeTab === 'bpdu-filter' && (
                <pre className="leading-relaxed">
{`! Global:   (conf)# spanning-tree portfast bpdufilter default
! Per-Port: (conf-if)# spanning-tree bpdufilter enable`}
                </pre>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* TROUBLESHOOTING & LOOP DETECTION STAGE */
        <div className="w-full space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {/* Loop Indicator Badges */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className={`rounded-lg border p-3 transition-colors duration-700 ${
                loopActive
                  ? 'border-rose-200 bg-rose-50'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                MAC Address Table
              </div>
              <div
                className={`mt-1 text-sm font-bold ${
                  loopActive ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                {loopActive ? 'Duplicate MACs Flapping' : 'Stable (Unique Entries)'}
              </div>
            </div>

            <div
              className={`rounded-lg border p-3 transition-colors duration-700 ${
                loopActive
                  ? 'border-rose-200 bg-rose-50'
                  : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                STP TCN Flags
              </div>
              <div
                className={`mt-1 text-sm font-bold ${
                  loopActive ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                {loopActive ? 'Overflowing (482 changes/sec)' : 'Normal (2 changes)'}
              </div>
            </div>
          </div>

          {/* Interactive CLI Command Buttons */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {CLI_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => setSelectedCmd(cmd)}
                className={`rounded-md px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                  selectedCmd === cmd
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                # {cmd}
              </button>
            ))}
          </div>

          {/* Terminal Output */}
          <div className="w-full overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs text-emerald-300">
            <div className="min-w-[520px]">
              <div className="mb-1.5 text-slate-400">SW1# {selectedCmd}</div>
              <pre className="leading-relaxed whitespace-pre">{getCliOutput()}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

