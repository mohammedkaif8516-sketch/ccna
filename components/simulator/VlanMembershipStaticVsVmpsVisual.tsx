'use client';

import React, { useState, useEffect, useCallback } from 'react';

type MembershipMode = 'static' | 'vmps';
type HostId = 'aaa' | 'bbb' | 'ccc';

interface HostProfile {
  id: HostId;
  label: string;
  mac: string;
  vmpsVlan: number | null;
  vmpsDept: string;
}

const HOSTS: HostProfile[] = [
  { id: 'aaa', label: 'Host A (MAC aaa)', mac: '0000.0000.0aaa', vmpsVlan: 10, vmpsDept: 'HR' },
  { id: 'bbb', label: 'Host B (MAC bbb)', mac: '0000.0000.0bbb', vmpsVlan: 20, vmpsDept: 'IT' },
  { id: 'ccc', label: 'Unknown Host (MAC ccc)', mac: '0000.0000.0ccc', vmpsVlan: null, vmpsDept: 'Unlisted' },
];

export default function VlanMembershipStaticVsVmpsVisual() {
  const [mode, setMode] = useState<MembershipMode>('vmps');
  const [hostId, setHostId] = useState<HostId>('aaa');
  const [step, setStep] = useState<number>(0); // static: 0..1, vmps: 0..4
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const isStatic = mode === 'static';
  const maxStep = isStatic ? 1 : 4;
  const activeHost = HOSTS.find((h) => h.id === hostId) ?? HOSTS[0];

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleModeChange = (next: MembershipMode) => {
    setMode(next);
    setStep(0);
    setIsPlaying(false);
  };

  const handleHostChange = (next: HostId) => {
    setHostId(next);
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
    }, 1350);
    return () => clearInterval(timer);
  }, [isPlaying, maxStep]);

  const vmpsDenied = !isStatic && step >= 3 && activeHost.vmpsVlan === null;
  const assignedVlan: number | null = isStatic
    ? step >= 1
      ? 10
      : null
    : step >= 4
    ? activeHost.vmpsVlan
    : null;

  const getCaption = (): string => {
    if (isStatic) {
      if (step === 0) {
        return `Static Membership: port Fa0/1 is manually configured for VLAN 10—connect ${activeHost.label} to test assignment.`;
      }
      return `Immediate Assignment: Fa0/1 is already statically bound to VLAN 10—${activeHost.label} joins VLAN 10 instantly with zero negotiation.`;
    }

    if (step === 0) {
      return `Dynamic Membership (VMPS): Fa0/1 awaits a host connection to query the central VMPS MAC-to-VLAN database.`;
    }
    if (step === 1) {
      return `Step 1 (Host Connects): ${activeHost.label} plugs into Fa0/1—SW1 reads source MAC ${activeHost.mac}.`;
    }
    if (step === 2) {
      return `Step 2 (VMPS Request →): SW1 sends a VMPS query to the VMPS server asking which VLAN owns MAC ${activeHost.mac}.`;
    }
    if (step === 3) {
      return activeHost.vmpsVlan
        ? `Step 3 (← VMPS Response): VMPS matches ${activeHost.mac} → VLAN ${activeHost.vmpsVlan} (${activeHost.vmpsDept}) and replies to SW1.`
        : `Step 3 (← VMPS Deny): MAC ${activeHost.mac} is not in the VMPS database—negotiation fails and the port stays unassigned.`;
    }
    return activeHost.vmpsVlan
      ? `Step 4 (Port Assigned): SW1 dynamically assigns Fa0/1 to VLAN ${activeHost.vmpsVlan} (${activeHost.vmpsDept}) after the server round-trip.`
      : `Step 4 (Access Blocked): Fa0/1 remains unassigned because ${activeHost.mac} failed VMPS lookup.`;
  };

  const getWirePacket = (): { text: string; dir: 'right' | 'left'; color: string } | null => {
    if (isStatic) return null;
    if (step === 2) {
      return { text: `VMPS REQUEST (MAC ${activeHost.id}) →`, dir: 'right', color: '#4f46e5' };
    }
    if (step === 3) {
      return activeHost.vmpsVlan
        ? { text: `← VMPS REPLY (VLAN ${activeHost.vmpsVlan})`, dir: 'left', color: '#10b981' }
        : { text: '← VMPS DENY (UNKNOWN MAC)', dir: 'left', color: '#e11d48' };
    }
    return null;
  };

  const pkt = getWirePacket();

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              VLANs · Membership
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Static VLAN Membership vs. Dynamic Membership (VMPS)
            </h3>
          </div>

          {/* Static vs VMPS Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeChange('static')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isStatic
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Static (Manual)
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('vmps')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isStatic
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Dynamic (VMPS)
            </button>
          </div>
        </div>

        {/* Host Picker & Playback Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Connecting Host:</span>
            {HOSTS.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => handleHostChange(h.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  hostId === h.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                MAC {h.id}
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Plug In Host'}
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
            vmpsDenied
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : assignedVlan !== null
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              vmpsDenied
                ? 'animate-pulse bg-rose-500'
                : assignedVlan !== null
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Host -> Switch Fa0/1 -> VMPS Server */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 230" className="h-auto w-full select-none">
              {/* Link 1: Host <-> SW1 (Fa0/1) */}
              <line
                x1="154"
                y1="108"
                x2="236"
                y2="108"
                stroke={
                  vmpsDenied
                    ? '#e11d48'
                    : step >= 1
                    ? '#10b981'
                    : '#cbd5e1'
                }
                strokeWidth={step >= 1 ? '4' : '2.5'}
                strokeDasharray={step >= 1 ? undefined : '5 4'}
                className="transition-all duration-500"
              />
              <text x="195" y="96" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px] font-bold">
                Fa0/1
              </text>

              {/* Link 2: SW1 <-> VMPS Server */}
              <line
                x1="398"
                y1="92"
                x2="478"
                y2="92"
                stroke={!isStatic && step === 2 ? '#4f46e5' : '#cbd5e1'}
                strokeWidth={!isStatic && step === 2 ? '4' : '2'}
                strokeDasharray={isStatic ? '4 4' : undefined}
              />
              <line
                x1="398"
                y1="126"
                x2="478"
                y2="126"
                stroke={
                  !isStatic && step === 3
                    ? activeHost.vmpsVlan
                      ? '#10b981'
                      : '#e11d48'
                    : '#cbd5e1'
                }
                strokeWidth={!isStatic && step === 3 ? '4' : '2'}
                strokeDasharray="5 4"
              />

              {/* Host Box (Left) */}
              <g transform="translate(20, 56)">
                <rect
                  width="134"
                  height="104"
                  rx="12"
                  fill={step >= 1 ? '#ecfdf5' : '#f8fafc'}
                  stroke={step >= 1 ? '#10b981' : '#94a3b8'}
                  strokeWidth="2.2"
                />
                <text x="67" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                  Host ({activeHost.id})
                </text>
                <text x="67" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">
                  {activeHost.mac}
                </text>
                <rect
                  x="15"
                  y="62"
                  width="104"
                  height="24"
                  rx="6"
                  fill={step >= 1 ? '#10b981' : '#64748b'}
                />
                <text x="67" y="77.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {step >= 1 ? 'CONNECTED ✓' : 'DISCONNECTED'}
                </text>
              </g>

              {/* Switch SW1 Box (Center) */}
              <g transform="translate(236, 44)">
                <rect
                  width="162"
                  height="128"
                  rx="12"
                  fill="#0f172a"
                  stroke={
                    vmpsDenied
                      ? '#e11d48'
                      : assignedVlan !== null
                      ? '#10b981'
                      : '#4f46e5'
                  }
                  strokeWidth="2.5"
                />
                <text x="81" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW1 · Port Fa0/1
                </text>
                <text x="81" y="42" textAnchor="middle" className="fill-indigo-300 font-mono text-[9px]">
                  Mode: {isStatic ? 'Static Access' : 'Dynamic (VMPS)'}
                </text>

                <rect
                  x="14"
                  y="56"
                  width="134"
                  height="34"
                  rx="7"
                  fill={
                    vmpsDenied
                      ? '#9f1239'
                      : assignedVlan !== null
                      ? '#065f46'
                      : '#1e293b'
                  }
                />
                <text
                  x="81"
                  y="71"
                  textAnchor="middle"
                  className="fill-slate-300 font-mono text-[8px]"
                >
                  Assigned VLAN:
                </text>
                <text
                  x="81"
                  y="84"
                  textAnchor="middle"
                  className={`font-mono text-[10.5px] font-bold ${
                    vmpsDenied
                      ? 'fill-rose-200'
                      : assignedVlan !== null
                      ? 'fill-emerald-300'
                      : 'fill-amber-300'
                  }`}
                >
                  {vmpsDenied
                    ? 'DENIED / NONE ✕'
                    : assignedVlan !== null
                    ? `VLAN ${assignedVlan} ACTIVE ✓`
                    : !isStatic && step >= 2
                    ? 'QUERYING VMPS...'
                    : 'WAITING...'}
                </text>

                <text x="81" y="112" textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
                  {isStatic ? 'Zero negotiation delay' : 'Depends on VMPS reply'}
                </text>
              </g>

              {/* VMPS Server Box (Right) */}
              <g transform="translate(478, 30)" opacity={isStatic ? 0.4 : 1}>
                <rect
                  width="164"
                  height="156"
                  rx="12"
                  fill={isStatic ? '#f8fafc' : '#eef2ff'}
                  stroke={isStatic ? '#cbd5e1' : '#4f46e5'}
                  strokeWidth="2.2"
                />
                <text x="82" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-[11px] font-bold">
                  VMPS Server
                </text>
                <text x="82" y="37" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                  {isStatic ? '(Not Used in Static Mode)' : 'MAC → VLAN Database'}
                </text>

                {/* Database Entries */}
                {[
                  { id: 'aaa', row: 'MAC aaa → VLAN 10 (HR)' },
                  { id: 'bbb', row: 'MAC bbb → VLAN 20 (IT)' },
                ].map((entry, idx) => {
                  const matched = !isStatic && step >= 3 && activeHost.id === entry.id;
                  return (
                    <g key={entry.id} transform={`translate(10, ${48 + idx * 34})`}>
                      <rect
                        width="144"
                        height="26"
                        rx="5"
                        fill={matched ? '#10b981' : '#ffffff'}
                        stroke={matched ? '#059669' : '#cbd5e1'}
                      />
                      <text
                        x="72"
                        y="16.5"
                        textAnchor="middle"
                        className={`font-mono text-[8.5px] font-bold ${
                          matched ? 'fill-white' : 'fill-slate-700'
                        }`}
                      >
                        {entry.row}
                      </text>
                    </g>
                  );
                })}

                <rect
                  x="10"
                  y="118"
                  width="144"
                  height="26"
                  rx="5"
                  fill={vmpsDenied ? '#e11d48' : '#f1f5f9'}
                />
                <text
                  x="82"
                  y="134.5"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    vmpsDenied ? 'fill-white' : 'fill-slate-500'
                  }`}
                >
                  {vmpsDenied ? 'MAC ccc → NOT FOUND ✕' : 'Other MACs → Deny'}
                </text>
              </g>

              {/* Center Packet Pill during VMPS Query / Reply */}
              {pkt && (
                <g transform={`translate(438, ${pkt.dir === 'right' ? 74 : 144})`}>
                  <rect x="-78" y="-13" width="156" height="24" rx="12" fill={pkt.color} />
                  <text x="0" y="2.5" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                    {pkt.text}
                  </text>
                </g>
              )}

              {/* Bottom Summary Strip */}
              <g transform="translate(20, 198)">
                <rect width="622" height="24" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
                <text x="311" y="15.5" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] font-semibold">
                  {isStatic
                    ? 'Static Membership: manual config on switchport · immediate VLAN assignment · standard production choice'
                    : 'Dynamic Membership (VMPS): Cisco proprietary · MAC-to-VLAN server lookup · prone to delays & rarely used'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Strip */}
      <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
        <div
          className={`rounded-xl border p-3.5 shadow-sm transition-colors ${
            isStatic ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800">Static Membership</span>
            <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-[9.5px] font-bold text-emerald-800">
              Recommended
            </span>
          </div>
          <ul className="mt-2 space-y-1 text-[11px] text-slate-600">
            <li>• Manually configured directly on the switchport</li>
            <li>• Port joins the VLAN immediately</li>
            <li>• No server lookup or negotiation overhead</li>
          </ul>
        </div>

        <div
          className={`rounded-xl border p-3.5 shadow-sm transition-colors ${
            !isStatic ? 'border-indigo-300 bg-indigo-50/40' : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-900">Dynamic Membership (VMPS)</span>
            <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[9.5px] font-bold text-amber-800">
              Rarely Used
            </span>
          </div>
          <ul className="mt-2 space-y-1 text-[11px] text-slate-600">
            <li>• Separate VMPS server stores MAC-to-VLAN mappings</li>
            <li>• Cisco proprietary; switch queries VMPS when a host connects</li>
            <li>• Complex, inefficient, and prone to negotiation delays/errors</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
