'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabId = 'cam-flow' | 'mac-frame';
type VendorKey = 'cisco' | 'intel' | 'apple';

interface VendorPreset {
  key: VendorKey;
  name: string;
  oui: string;
  hostId: string;
}

const VENDORS: VendorPreset[] = [
  { key: 'cisco', name: 'Cisco Systems', oui: '00:1A:2B', hostId: '00:00:A1' },
  { key: 'intel', name: 'Intel Corp', oui: '3C:A9:F4', hostId: '7E:12:09' },
  { key: 'apple', name: 'Apple Inc', oui: 'AC:BC:32', hostId: '91:4F:C0' },
];

interface CamRow {
  mac: string;
  port: string;
  aging: string;
}

export default function DataLinkLayerMacCamVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('cam-flow');

  // Tab 1: CAM Table & L2 Frame Forwarding
  const [camEnabled, setCamEnabled] = useState<boolean>(true);
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Tab 2: 48-Bit MAC & Frame Inspector
  const [vendor, setVendor] = useState<VendorKey>('cisco');
  const [selectedPart, setSelectedPart] = useState<'oui' | 'host'>('oui');

  const maxStep = 3;
  const activeVendor = VENDORS.find((v) => v.key === vendor) ?? VENDORS[0];

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleModeToggle = (enabled: boolean) => {
    setCamEnabled(enabled);
    setStep(0);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!isPlaying || activeTab !== 'cam-flow') return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1700);
    return () => clearInterval(timer);
  }, [isPlaying, activeTab]);

  const camEntries: CamRow[] = !camEnabled
    ? []
    : step === 0
    ? [{ mac: '00:1A:2B:00:00:B2', port: 'Fa0/2', aging: '300s' }]
    : [
        { mac: '00:1A:2B:00:00:A1', port: 'Fa0/1', aging: '300s' },
        { mac: '00:1A:2B:00:00:B2', port: 'Fa0/2', aging: '298s' },
      ];

  const getCaption = (): string => {
    if (activeTab === 'mac-frame') {
      return selectedPart === 'oui'
        ? `First 24 bits (${activeVendor.oui}) = OUI identifying manufacturer (${activeVendor.name}).`
        : `Last 24 bits (${activeVendor.hostId}) = Host ID uniquely identifying this device.`;
    }
    if (!camEnabled) {
      if (step === 0) return 'No CAM Table: Switch has no MAC-to-port mapping.';
      if (step === 1) return 'PC-A encapsulates a Frame (Dst: ...00:B2) and sends it to the Switch.';
      if (step === 2) return 'Switch cannot look up ...00:B2—floods Frame out every port!';
      return 'Wasted bandwidth: PC-C receives PC-B’s Frame and has to discard it.';
    }
    if (step === 0) return 'PC-A prepares a Layer 2 Frame (Src: ...00:A1, Dst: ...00:B2, Checksum).';
    if (step === 1) return 'Switch learns PC-A’s MAC on Fa0/1 and stores it in the CAM table (300s aging).';
    if (step === 2) return 'Switch matches Dst MAC ...00:B2 → Fa0/2 and forwards directly to PC-B.';
    return 'PC-B verifies the L2 Checksum and decapsulates the Frame; PC-C stays undisturbed.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSI Layer 2
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Data-Link Layer: Frames, MAC &amp; CAM Table
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('cam-flow');
                setIsPlaying(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'cam-flow'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              CAM Table &amp; Flow
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('mac-frame');
                setIsPlaying(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'mac-frame'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              48-Bit MAC &amp; Frame
            </button>
          </div>
        </div>

        {/* Tab-Specific Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {activeTab === 'cam-flow' ? (
            <>
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => handleModeToggle(false)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    !camEnabled
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  No CAM (Flood All)
                </button>
                <button
                  type="button"
                  onClick={() => handleModeToggle(true)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    camEnabled
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  With CAM Table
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
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500">
                Manufacturer Preset:
              </span>
              {VENDORS.map((v) => (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => setVendor(v.key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    vendor === v.key
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {v.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            activeTab === 'cam-flow' && !camEnabled && step >= 2
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : activeTab === 'cam-flow' && camEnabled && step === 3
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              activeTab === 'cam-flow' && !camEnabled && step >= 2
                ? 'bg-amber-500'
                : activeTab === 'cam-flow' && camEnabled && step === 3
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {activeTab === 'cam-flow' ? (
        <>
          {/* TAB 1: TOPOLOGY & FRAME FLOW SVG */}
          <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="w-full overflow-x-auto">
              <div className="min-w-[580px]">
                <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
                  {/* Link: PC-A (Fa0/1) -> Switch */}
                  <line
                    x1="155"
                    y1="122"
                    x2="275"
                    y2="122"
                    stroke={step >= 1 ? '#4f46e5' : '#94a3b8'}
                    strokeWidth={step >= 1 ? '3.5' : '2.5'}
                    className="transition-all duration-700"
                  />

                  {/* Link: Switch (Fa0/2) -> PC-B (Top Right) */}
                  <line
                    x1="395"
                    y1="108"
                    x2="505"
                    y2="64"
                    stroke={step >= 2 ? '#10b981' : '#94a3b8'}
                    strokeWidth={step >= 2 ? '3.5' : '2.5'}
                    className="transition-all duration-700"
                  />

                  {/* Link: Switch (Fa0/3) -> PC-C (Bottom Right) */}
                  <line
                    x1="395"
                    y1="136"
                    x2="505"
                    y2="180"
                    stroke={!camEnabled && step >= 2 ? '#f59e0b' : '#cbd5e1'}
                    strokeWidth={!camEnabled && step >= 2 ? '3' : '2'}
                    strokeDasharray={!camEnabled && step >= 2 ? '6 4' : undefined}
                    className="transition-all duration-700"
                  />

                  {/* Port Labels */}
                  <text x="236" y="112" className="fill-slate-500 font-mono text-[9.5px] font-semibold">
                    Fa0/1
                  </text>
                  <text x="404" y="88" className="fill-slate-500 font-mono text-[9.5px] font-semibold">
                    Fa0/2
                  </text>
                  <text x="404" y="164" className="fill-slate-500 font-mono text-[9.5px] font-semibold">
                    Fa0/3
                  </text>

                  {/* PC-A (Left) */}
                  <g transform="translate(20, 82)">
                    <rect width="135" height="80" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                    <text x="67" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      PC-A (Sender)
                    </text>
                    <text x="67" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-semibold">
                      00:1A:2B:00:00:A1
                    </text>
                    <text x="67" y="64" textAnchor="middle" className="fill-slate-500 text-[9px]">
                      Encapsulates Frame
                    </text>
                  </g>

                  {/* Layer 2 Switch (Center) */}
                  <g transform="translate(275, 80)">
                    <rect
                      width="120"
                      height="84"
                      rx="12"
                      fill={camEnabled ? '#ecfdf5' : '#fffbeb'}
                      stroke={camEnabled ? '#10b981' : '#d97706'}
                      strokeWidth="2.5"
                      className="transition-all duration-700"
                    />
                    <text x="60" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      L2 Switch
                    </text>
                    <text x="60" y="46" textAnchor="middle" className="fill-slate-500 text-[9px]">
                      {camEnabled ? 'CAM Lookup' : 'No CAM Table'}
                    </text>
                    <rect
                      x="14"
                      y="56"
                      width="92"
                      height="18"
                      rx="4"
                      fill={camEnabled ? '#10b981' : '#d97706'}
                    />
                    <text x="60" y="68" textAnchor="middle" className="fill-white text-[8.5px] font-bold">
                      {camEnabled ? 'UNICAST FWD ✓' : 'FLOOD ALL !'}
                    </text>
                  </g>

                  {/* PC-B (Top Right - Target) */}
                  <g transform="translate(505, 26)">
                    <rect
                      width="135"
                      height="76"
                      rx="10"
                      fill={step === 3 ? '#ecfdf5' : '#f8fafc'}
                      stroke={step === 3 ? '#10b981' : '#64748b'}
                      strokeWidth="2"
                      className="transition-all duration-700"
                    />
                    <text x="67" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      PC-B (Target)
                    </text>
                    <text x="67" y="43" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px] font-semibold">
                      00:1A:2B:00:00:B2
                    </text>
                    <text x="67" y="61" textAnchor="middle" className="fill-slate-500 text-[9px]">
                      {step === 3 ? 'Frame Accepted ✓' : 'Waiting...'}
                    </text>
                  </g>

                  {/* PC-C (Bottom Right - Bystander) */}
                  <g transform="translate(505, 144)">
                    <rect
                      width="135"
                      height="76"
                      rx="10"
                      fill={!camEnabled && step === 3 ? '#fffbeb' : '#f8fafc'}
                      stroke={!camEnabled && step === 3 ? '#d97706' : '#cbd5e1'}
                      strokeWidth="1.8"
                      className="transition-all duration-700"
                    />
                    <text x="67" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      PC-C (Other)
                    </text>
                    <text x="67" y="43" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                      00:1A:2B:00:00:C3
                    </text>
                    <text
                      x="67"
                      y="61"
                      textAnchor="middle"
                      className={`text-[9px] font-semibold ${
                        !camEnabled && step === 3 ? 'fill-amber-700' : 'fill-slate-400'
                      }`}
                    >
                      {!camEnabled && step === 3 ? 'Discards Unneeded ✕' : 'Quiet ✓'}
                    </text>
                  </g>

                  {/* Animated Frame (Main Path: PC-A -> Switch -> PC-B) */}
                  {step >= 1 && (
                    <g
                      style={{
                        transform:
                          step === 1
                            ? 'translate(215px, 122px)'
                            : step === 2
                            ? 'translate(450px, 86px)'
                            : 'translate(540px, 64px)',
                        transition: 'transform 1300ms ease-in-out',
                      }}
                    >
                      <rect x="-38" y="-11" width="76" height="22" rx="11" fill="#4f46e5" />
                      <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                        L2 Frame
                      </text>
                    </g>
                  )}

                  {/* Flooded Copy to PC-C when CAM is OFF */}
                  {!camEnabled && step >= 2 && (
                    <g
                      style={{
                        transform:
                          step === 2
                            ? 'translate(450px, 158px)'
                            : 'translate(540px, 180px)',
                        transition: 'transform 1300ms ease-in-out',
                      }}
                    >
                      <rect x="-42" y="-11" width="84" height="22" rx="11" fill="#f59e0b" />
                      <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                        Flood Copy
                      </text>
                    </g>
                  )}
                </svg>
              </div>
            </div>
          </div>

          {/* Live Synced CAM (MAC Address) Table */}
          <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900">
                Switch CAM (MAC Address) Table
              </span>
              <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-700">
                Default Aging: 300 sec (5 min)
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[400px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                    <th className="py-1.5 pr-3 font-semibold">MAC Address</th>
                    <th className="py-1.5 px-3 font-semibold">Switchport</th>
                    <th className="py-1.5 pl-3 font-semibold">Aging Timer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {camEntries.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-3 text-center font-sans text-slate-400">
                        CAM table empty — Switch must flood unknown destinations.
                      </td>
                    </tr>
                  ) : (
                    camEntries.map((row) => (
                      <tr
                        key={row.mac}
                        className={
                          row.port === 'Fa0/2' && step >= 2
                            ? 'bg-emerald-50 font-bold text-emerald-900'
                            : 'text-slate-700'
                        }
                      >
                        <td className="py-2 pr-3">{row.mac}</td>
                        <td className="py-2 px-3">{row.port}</td>
                        <td className="py-2 pl-3 text-slate-500">{row.aging}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* TAB 2: 48-BIT MAC ADDRESS & L2 FRAME STRUCTURE INSPECTOR */
        <div className="w-full space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {/* Interactive 48-Bit MAC Breakdown */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-900">
              <span>48-Bit MAC Address (Hexadecimal · Globally Unique)</span>
              <span className="font-mono text-[11px] text-slate-500">
                Click either half to inspect
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setSelectedPart('oui')}
                className={`rounded-xl border-2 p-4 text-left transition-all ${
                  selectedPart === 'oui'
                    ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wide text-indigo-600">
                  First 24 Bits · OUI (Manufacturer)
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900">
                  {activeVendor.oui}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-600">
                  {activeVendor.name}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPart('host')}
                className={`rounded-xl border-2 p-4 text-left transition-all ${
                  selectedPart === 'host'
                    ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                  Remaining 24 Bits · Host ID (Device)
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-slate-900">
                  {activeVendor.hostId}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-600">
                  Unique NIC Serial
                </div>
              </button>
            </div>
          </div>

          {/* Layer 2 Frame Encapsulation Bar */}
          <div className="border-t border-slate-100 pt-3">
            <div className="mb-2 text-xs font-semibold text-slate-900">
              Layer 2 Frame Format (PDU = Frame)
            </div>
            <div className="w-full overflow-x-auto">
              <div className="flex min-w-[500px] items-stretch overflow-hidden rounded-lg border border-slate-200 font-mono text-[11px]">
                <div className="bg-indigo-600 px-3 py-2.5 font-bold text-white">
                  Dst MAC: ...00:B2
                </div>
                <div className="bg-indigo-500 px-3 py-2.5 font-bold text-white">
                  Src MAC: {activeVendor.oui}:{activeVendor.hostId}
                </div>
                <div className="flex-1 bg-slate-50 px-3 py-2.5 text-center font-semibold text-slate-700">
                  L3 Packet Payload
                </div>
                <div className="bg-emerald-600 px-3 py-2.5 font-bold text-white">
                  Checksum (Error Check)
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
