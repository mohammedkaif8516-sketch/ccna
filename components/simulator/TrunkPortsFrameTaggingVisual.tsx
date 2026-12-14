'use client';

import React, { useState, useEffect, useCallback } from 'react';

type EncapProtocol = 'dot1q' | 'isl';
type SampleVlanId = 10 | 20 | 1;

interface VlanSample {
  id: SampleVlanId;
  label: string;
  name: string;
  isNative: boolean;
}

const VLAN_SAMPLES: VlanSample[] = [
  { id: 10, label: 'VLAN 10 (HR)', name: 'HR', isNative: false },
  { id: 20, label: 'VLAN 20 (IT)', name: 'IT', isNative: false },
  { id: 1, label: 'VLAN 1 (Native)', name: 'Native', isNative: true },
];

export default function TrunkPortsFrameTaggingVisual() {
  const [protocol, setProtocol] = useState<EncapProtocol>('dot1q');
  const [vlanId, setVlanId] = useState<SampleVlanId>(10);
  const [step, setStep] = useState<number>(2); // 0: Access In, 1: Trunk Tagging, 2: On Trunk Link, 3: Access Out
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 3;
  const isDot1q = protocol === 'dot1q';
  const activeVlan =
    VLAN_SAMPLES.find((v) => v.id === vlanId) ?? VLAN_SAMPLES[0];

  const isUntaggedOnTrunk = isDot1q && activeVlan.isNative;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleProtocolChange = (next: EncapProtocol) => {
    setProtocol(next);
    setStep(2);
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
    }, 1400);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const getCaption = (): string => {
    if (step === 0) {
      return `Step 0 (Access Port Ingress): Host A sends an untagged Ethernet frame into SW1’s VLAN ${activeVlan.id} access port.`;
    }
    if (step === 1) {
      if (isUntaggedOnTrunk) {
        return 'Step 1 (802.1Q Native VLAN): VLAN 1 is the native VLAN—SW1 leaves the frame UNTAGGED when forwarding onto the dot1q trunk.';
      }
      return isDot1q
        ? `Step 1 (802.1Q Tagging): SW1 inserts a 4-byte IEEE 802.1Q VLAN ${activeVlan.id} tag inside the Layer 2 header before transmitting.`
        : `Step 1 (ISL Tagging): SW1 attaches a 26-byte Cisco-proprietary ISL tag for VLAN ${activeVlan.id} (higher overhead & latency).`;
    }
    if (step === 2) {
      if (isUntaggedOnTrunk) {
        return 'Step 2 (Trunk Uplink): frame crosses the dot1q trunk untagged; SW2 recognizes it as native VLAN 1 traffic.';
      }
      return isDot1q
        ? `Step 2 (Trunk Uplink): 4-byte 802.1Q tag (VLAN ${activeVlan.id}) identifies the VLAN across the multi-VLAN uplink—open standard, VLANs 1–4094.`
        : `Step 2 (Trunk Uplink): 26-byte ISL tag (VLAN ${activeVlan.id}) rides the Cisco-only trunk—limited to old VLAN range 1–1005.`;
    }
    return `Step 3 (Access Port Egress): SW2 reads the ${
      isUntaggedOnTrunk ? 'native VLAN' : `VLAN ${activeVlan.id} tag, strips it,`
    } and delivers a standard untagged frame out Host B’s access port.`;
  };

  const trunkColor = isUntaggedOnTrunk
    ? '#d97706'
    : isDot1q
    ? '#10b981'
    : '#4f46e5';

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Trunking · Frame Tagging
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Trunk Ports &amp; Frame Tagging: IEEE 802.1Q (dot1q) vs. ISL
            </h3>
          </div>

          {/* Protocol Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleProtocolChange('dot1q')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isDot1q
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              IEEE 802.1Q (4-byte)
            </button>
            <button
              type="button"
              onClick={() => handleProtocolChange('isl')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isDot1q
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ISL (26-byte · Cisco)
            </button>
          </div>
        </div>

        {/* VLAN Selector & Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Frame Traffic:</span>
            {VLAN_SAMPLES.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setVlanId(v.id);
                  setIsPlaying(false);
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  vlanId === v.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {v.label}
              </button>
            ))}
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Play Frame'}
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

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isUntaggedOnTrunk
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : isDot1q
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: trunkColor }}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: End-to-End Tagging Lifecycle + Live Frame Structure */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* Access Link Left (Host A -> SW1) */}
              <line
                x1="106"
                y1="74"
                x2="164"
                y2="74"
                stroke={step === 0 ? '#10b981' : '#94a3b8'}
                strokeWidth={step === 0 ? '4' : '2.5'}
              />
              <text x="135" y="61" textAnchor="middle" className="fill-slate-500 font-mono text-[8px] font-bold">
                Access
              </text>
              <text x="135" y="90" textAnchor="middle" className="fill-slate-400 font-mono text-[7.5px]">
                Untagged
              </text>

              {/* Trunk Link Center (SW1 <-> SW2) */}
              <line
                x1="276"
                y1="74"
                x2="384"
                y2="74"
                stroke={step === 1 || step === 2 ? trunkColor : '#94a3b8'}
                strokeWidth={step === 1 || step === 2 ? '4.5' : '3'}
                strokeDasharray={isUntaggedOnTrunk ? '6 4' : undefined}
                className="transition-all duration-500"
              />
              <text
                x="330"
                y="56"
                textAnchor="middle"
                className="font-mono text-[8.5px] font-bold"
                style={{ fill: trunkColor }}
              >
                {isDot1q ? '802.1Q TRUNK' : 'ISL TRUNK'}
              </text>
              <text x="330" y="92" textAnchor="middle" className="fill-slate-500 font-mono text-[8px]">
                {isUntaggedOnTrunk
                  ? 'Native VLAN (Untagged)'
                  : isDot1q
                  ? '4-byte VLAN Tag'
                  : '26-byte ISL Tag'}
              </text>

              {/* Access Link Right (SW2 -> Host B) */}
              <line
                x1="496"
                y1="74"
                x2="554"
                y2="74"
                stroke={step === 3 ? '#10b981' : '#94a3b8'}
                strokeWidth={step === 3 ? '4' : '2.5'}
              />
              <text x="525" y="61" textAnchor="middle" className="fill-slate-500 font-mono text-[8px] font-bold">
                Access
              </text>
              <text x="525" y="90" textAnchor="middle" className="fill-slate-400 font-mono text-[7.5px]">
                Untagged
              </text>

              {/* Host A */}
              <g transform="translate(16, 36)">
                <rect
                  width="90"
                  height="76"
                  rx="10"
                  fill={step === 0 ? '#ecfdf5' : '#f8fafc'}
                  stroke={step === 0 ? '#10b981' : '#64748b'}
                  strokeWidth={step === 0 ? '2.4' : '1.8'}
                />
                <text x="45" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  Host A
                </text>
                <text x="45" y="44" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                  VLAN {activeVlan.id}
                </text>
                <text x="45" y="62" textAnchor="middle" className="fill-emerald-700 font-mono text-[8px] font-bold">
                  Untagged
                </text>
              </g>

              {/* SW1 */}
              <g transform="translate(164, 30)">
                <rect
                  width="112"
                  height="88"
                  rx="11"
                  fill="#0f172a"
                  stroke={step === 1 ? trunkColor : '#334155'}
                  strokeWidth={step === 1 ? '2.6' : '1.8'}
                />
                <text x="56" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW1
                </text>
                <text x="56" y="42" textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
                  Trunk Egress
                </text>
                <rect x="10" y="52" width="92" height="24" rx="5" fill={trunkColor} />
                <text x="56" y="67" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  {isUntaggedOnTrunk
                    ? 'NO TAG (NATIVE)'
                    : isDot1q
                    ? '+ 4B TAG'
                    : '+ 26B ISL TAG'}
                </text>
              </g>

              {/* SW2 */}
              <g transform="translate(384, 30)">
                <rect
                  width="112"
                  height="88"
                  rx="11"
                  fill="#0f172a"
                  stroke={step === 2 || step === 3 ? trunkColor : '#334155'}
                  strokeWidth={step === 2 || step === 3 ? '2.6' : '1.8'}
                />
                <text x="56" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW2
                </text>
                <text x="56" y="42" textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
                  Trunk Ingress
                </text>
                <rect x="10" y="52" width="92" height="24" rx="5" fill="#1e293b" stroke={trunkColor} />
                <text x="56" y="67" textAnchor="middle" className="fill-slate-100 font-mono text-[8px] font-bold">
                  {isUntaggedOnTrunk ? 'READ NATIVE' : 'READ & STRIP'}
                </text>
              </g>

              {/* Host B */}
              <g transform="translate(554, 36)">
                <rect
                  width="90"
                  height="76"
                  rx="10"
                  fill={step === 3 ? '#ecfdf5' : '#f8fafc'}
                  stroke={step === 3 ? '#10b981' : '#64748b'}
                  strokeWidth={step === 3 ? '2.4' : '1.8'}
                />
                <text x="45" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  Host B
                </text>
                <text x="45" y="44" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                  VLAN {activeVlan.id}
                </text>
                <text x="45" y="62" textAnchor="middle" className="fill-emerald-700 font-mono text-[8px] font-bold">
                  {step === 3 ? 'Delivered ✓' : 'Untagged'}
                </text>
              </g>

              {/* LIVE LAYER 2 FRAME STRUCTURE BOX */}
              <g transform="translate(16, 138)">
                <rect width="628" height="98" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
                <text x="16" y="22" className="fill-slate-300 font-mono text-[10px] font-bold">
                  LIVE FRAME STRUCTURE ({step === 0 || step === 3 ? 'ACCESS PORT · UNTAGGED' : isUntaggedOnTrunk ? 'DOT1Q TRUNK · NATIVE VLAN UNTAGGED' : isDot1q ? 'DOT1Q TRUNK · 4-BYTE TAG INSERTED' : 'ISL TRUNK · 26-BYTE TAG ATTACHED'})
                </text>

                {/* Frame Fields */}
                {(() => {
                  const showTag = (step === 1 || step === 2) && !isUntaggedOnTrunk;
                  return (
                    <g transform="translate(16, 36)">
                      {/* Dst MAC */}
                      <rect x="0" y="0" width="82" height="44" rx="6" fill="#1e293b" stroke="#475569" />
                      <text x="41" y="20" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                        Dst MAC
                      </text>
                      <text x="41" y="34" textAnchor="middle" className="fill-slate-400 font-mono text-[7.5px]">
                        L2 Header
                      </text>

                      {/* Src MAC */}
                      <rect x="86" y="0" width="82" height="44" rx="6" fill="#1e293b" stroke="#475569" />
                      <text x="127" y="20" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                        Src MAC
                      </text>
                      <text x="127" y="34" textAnchor="middle" className="fill-slate-400 font-mono text-[7.5px]">
                        L2 Header
                      </text>

                      {/* VLAN Tag Slot */}
                      {showTag ? (
                        <g>
                          <rect
                            x="172"
                            y="0"
                            width={isDot1q ? '114' : '142'}
                            height="44"
                            rx="6"
                            fill={trunkColor}
                          />
                          <text
                            x={172 + (isDot1q ? 57 : 71)}
                            y="19"
                            textAnchor="middle"
                            className="fill-white font-mono text-[9.5px] font-bold"
                          >
                            {isDot1q ? `802.1Q Tag (${activeVlan.id})` : `ISL Tag (${activeVlan.id})`}
                          </text>
                          <text
                            x={172 + (isDot1q ? 57 : 71)}
                            y="34"
                            textAnchor="middle"
                            className="fill-white/90 font-mono text-[8px] font-bold"
                          >
                            {isDot1q ? '4 Bytes' : '26 Bytes (Heavy)'}
                          </text>
                        </g>
                      ) : (
                        <g>
                          <rect
                            x="172"
                            y="0"
                            width="114"
                            height="44"
                            rx="6"
                            fill="#0f172a"
                            stroke="#475569"
                            strokeDasharray="4 3"
                          />
                          <text x="229" y="20" textAnchor="middle" className="fill-slate-400 font-mono text-[9px] font-bold">
                            No VLAN Tag
                          </text>
                          <text x="229" y="34" textAnchor="middle" className="fill-amber-300 font-mono text-[7.5px]">
                            {step === 1 || step === 2 ? 'Native VLAN' : 'Access Port'}
                          </text>
                        </g>
                      )}

                      {/* IP Header */}
                      <rect
                        x={showTag && !isDot1q ? '318' : '290'}
                        y="0"
                        width="92"
                        height="44"
                        rx="6"
                        fill="#1e293b"
                        stroke="#475569"
                      />
                      <text
                        x={(showTag && !isDot1q ? 318 : 290) + 46}
                        y="20"
                        textAnchor="middle"
                        className="fill-sky-300 font-mono text-[9.5px] font-bold"
                      >
                        IP Header
                      </text>
                      <text
                        x={(showTag && !isDot1q ? 318 : 290) + 46}
                        y="34"
                        textAnchor="middle"
                        className="fill-slate-400 font-mono text-[7.5px]"
                      >
                        Layer 3
                      </text>

                      {/* TCP Header */}
                      <rect
                        x={showTag && !isDot1q ? '414' : '386'}
                        y="0"
                        width="86"
                        height="44"
                        rx="6"
                        fill="#1e293b"
                        stroke="#475569"
                      />
                      <text
                        x={(showTag && !isDot1q ? 414 : 386) + 43}
                        y="20"
                        textAnchor="middle"
                        className="fill-indigo-300 font-mono text-[9.5px] font-bold"
                      >
                        TCP Header
                      </text>
                      <text
                        x={(showTag && !isDot1q ? 414 : 386) + 43}
                        y="34"
                        textAnchor="middle"
                        className="fill-slate-400 font-mono text-[7.5px]"
                      >
                        Layer 4
                      </text>

                      {/* Data Payload */}
                      <rect
                        x={showTag && !isDot1q ? '504' : '476'}
                        y="0"
                        width={showTag && !isDot1q ? '92' : '120'}
                        height="44"
                        rx="6"
                        fill="#1e293b"
                        stroke="#475569"
                      />
                      <text
                        x={(showTag && !isDot1q ? 504 : 476) + (showTag && !isDot1q ? 46 : 60)}
                        y="25"
                        textAnchor="middle"
                        className="fill-emerald-300 font-mono text-[9.5px] font-bold"
                      >
                        Data Payload
                      </text>
                    </g>
                  );
                })()}
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* ISL vs IEEE 802.1Q Comparison Table */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-900">
            Trunk Encapsulation Comparison: IEEE 802.1Q vs. ISL
          </span>
          <span className="font-mono text-[10.5px] text-emerald-700">
            Newer Cisco switches default to 802.1Q
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                <th className="py-1.5 pr-3 font-semibold">Feature</th>
                <th
                  onClick={() => handleProtocolChange('dot1q')}
                  className={`cursor-pointer py-1.5 px-3 font-mono font-bold ${
                    isDot1q ? 'rounded-t-md bg-emerald-50 text-emerald-800' : 'text-slate-800'
                  }`}
                >
                  IEEE 802.1Q (dot1q)
                </th>
                <th
                  onClick={() => handleProtocolChange('isl')}
                  className={`cursor-pointer py-1.5 px-3 font-mono font-bold ${
                    !isDot1q ? 'rounded-t-md bg-indigo-50 text-indigo-800' : 'text-slate-800'
                  }`}
                >
                  ISL (Inter-Switch Link)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[11px]">
              <tr>
                <td className="py-2 pr-3 font-semibold text-slate-700">Standard</td>
                <td className={`py-2 px-3 font-mono ${isDot1q ? 'bg-emerald-50/60 font-bold text-emerald-950' : 'text-slate-600'}`}>
                  Open standard (IEEE · multi-vendor)
                </td>
                <td className={`py-2 px-3 font-mono ${!isDot1q ? 'bg-indigo-50/60 font-bold text-indigo-950' : 'text-slate-600'}`}>
                  Cisco proprietary (Cisco only)
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-slate-700">Tag Size</td>
                <td className={`py-2 px-3 font-mono ${isDot1q ? 'bg-emerald-50/60 font-bold text-emerald-950' : 'text-slate-600'}`}>
                  4 bytes (faster, low overhead)
                </td>
                <td className={`py-2 px-3 font-mono ${!isDot1q ? 'bg-indigo-50/60 font-bold text-indigo-950' : 'text-slate-600'}`}>
                  26 bytes (adds latency)
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-slate-700">VLAN Range</td>
                <td className={`py-2 px-3 font-mono ${isDot1q ? 'bg-emerald-50/60 font-bold text-emerald-950' : 'text-slate-600'}`}>
                  1–4094 (new / extended range)
                </td>
                <td className={`py-2 px-3 font-mono ${!isDot1q ? 'bg-indigo-50/60 font-bold text-indigo-950' : 'text-slate-600'}`}>
                  1–1005 (old / normal range only)
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-semibold text-slate-700">Native VLAN</td>
                <td className={`py-2 px-3 font-mono ${isDot1q ? 'bg-emerald-50/60 font-bold text-emerald-950' : 'text-slate-600'}`}>
                  Untagged by default
                </td>
                <td className={`py-2 px-3 font-mono ${!isDot1q ? 'bg-indigo-50/60 font-bold text-indigo-950' : 'text-slate-600'}`}>
                  All VLAN traffic is tagged
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
