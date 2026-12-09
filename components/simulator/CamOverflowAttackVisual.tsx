'use client';

import React, { useState, useEffect, useCallback } from 'react';

type AttackTool = 'macof' | 'yersinia';

interface CamEntry {
  mac: string;
  port: string;
  vlan: string;
  type: 'Dynamic' | 'Static';
  malicious?: boolean;
}

const LEGIT_ENTRIES: CamEntry[] = [
  { mac: '00:1A:2B:00:00:A1', port: 'Fa0/1', vlan: '10', type: 'Dynamic' },
  { mac: '00:1A:2B:00:00:B2', port: 'Fa0/2', vlan: '10', type: 'Dynamic' },
  { mac: '00:1A:2B:00:00:C3', port: 'Fa0/3', vlan: '10', type: 'Dynamic' },
];

const FAKE_ENTRIES: CamEntry[] = [
  { mac: 'D4:9F:12:8A:3C:01', port: 'Fa0/4', vlan: '10', type: 'Dynamic', malicious: true },
  { mac: '7E:41:B9:02:FF:88', port: 'Fa0/4', vlan: '10', type: 'Dynamic', malicious: true },
  { mac: '91:C0:44:7B:19:E2', port: 'Fa0/4', vlan: '10', type: 'Dynamic', malicious: true },
  { mac: '3B:88:A5:D1:60:4F', port: 'Fa0/4', vlan: '10', type: 'Dynamic', malicious: true },
];

export default function CamOverflowAttackVisual() {
  const [portSecurity, setPortSecurity] = useState<boolean>(false);
  const [attackTool, setAttackTool] = useState<AttackTool>('macof');
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleModeChange = (enabled: boolean) => {
    setPortSecurity(enabled);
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
    }, 1700);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const isOverflowed = !portSecurity && step >= 2;
  const isPortBlocked = portSecurity && step >= 2;

  const camCount =
    step === 0
      ? 3
      : step === 1
      ? portSecurity
        ? 4
        : 2840
      : portSecurity
      ? 3
      : 6500;

  const camPercent = Math.min(100, Math.round((camCount / 6500) * 100));

  const visibleRows: CamEntry[] = isOverflowed
    ? FAKE_ENTRIES
    : step === 1 && !portSecurity
    ? [LEGIT_ENTRIES[0], LEGIT_ENTRIES[2], FAKE_ENTRIES[0], FAKE_ENTRIES[1]]
    : LEGIT_ENTRIES;

  const getCaption = (): string => {
    if (step === 0) {
      return 'CAM table holds 3 legitimate Dynamic entries (limit: ~6,500).';
    }
    if (step === 1) {
      return `Attacker runs ${attackTool} on Fa0/4, flooding random MAC addresses.`;
    }
    if (step === 2) {
      return portSecurity
        ? 'Port Security hits MAC limit on Fa0/4 and shuts port down.'
        : 'CAM table hits 6,500/6,500 FULL—legitimate MAC entries are evicted.';
    }
    return portSecurity
      ? 'PC-A reaches Server cleanly; Fa0/4 stays blocked and secure.'
      : 'Switch fails open like a hub—unicast traffic floods to Attacker.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              L2 Security
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              CAM Overflow Attack vs. Port Security
            </h3>
          </div>

          {/* Attack Tool Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500">Tool:</span>
            {(['macof', 'yersinia'] as AttackTool[]).map((tool) => (
              <button
                key={tool}
                type="button"
                onClick={() => setAttackTool(tool)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  attackTool === tool
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tool}
              </button>
            ))}
          </div>
        </div>

        {/* Mode Toggle & Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeChange(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !portSecurity
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unprotected
            </button>
            <button
              type="button"
              onClick={() => handleModeChange(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                portSecurity
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With Port Security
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
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            step === 0
              ? 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
              : portSecurity && step >= 2
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : !portSecurity && step >= 2
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              step === 0
                ? 'bg-indigo-500'
                : portSecurity && step >= 2
                ? 'bg-emerald-500'
                : !portSecurity && step >= 2
                ? 'animate-pulse bg-rose-500'
                : 'bg-amber-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Topology Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 640 250" className="h-auto w-full select-none">
              {/* Links from Switch (320, 125) to 4 Hosts */}
              {/* Fa0/1 -> PC-A */}
              <line
                x1="145"
                y1="62"
                x2="265"
                y2="112"
                stroke={step === 3 ? '#4f46e5' : '#94a3b8'}
                strokeWidth={step === 3 ? '3.5' : '2.5'}
                className="transition-all duration-1000"
              />
              {/* Fa0/2 -> PC-B */}
              <line
                x1="145"
                y1="188"
                x2="265"
                y2="138"
                stroke={step === 3 && !portSecurity ? '#f59e0b' : '#94a3b8'}
                strokeWidth={step === 3 && !portSecurity ? '3' : '2.5'}
                strokeDasharray={step === 3 && !portSecurity ? '6 4' : undefined}
                className="transition-all duration-1000"
              />
              {/* Fa0/3 -> Server */}
              <line
                x1="375"
                y1="112"
                x2="495"
                y2="62"
                stroke={step === 3 ? '#10b981' : '#94a3b8'}
                strokeWidth={step === 3 ? '3.5' : '2.5'}
                className="transition-all duration-1000"
              />
              {/* Fa0/4 -> Attacker */}
              <line
                x1="375"
                y1="138"
                x2="495"
                y2="188"
                stroke={
                  isPortBlocked
                    ? '#e11d48'
                    : step >= 1 && !portSecurity
                    ? '#e11d48'
                    : '#94a3b8'
                }
                strokeWidth={step >= 1 ? '3' : '2.5'}
                strokeDasharray={isPortBlocked ? '5 5' : undefined}
                className="transition-all duration-1000"
              />

              {/* Port Labels */}
              <text x="234" y="92" className="fill-slate-500 font-mono text-[10px]">Fa0/1</text>
              <text x="234" y="165" className="fill-slate-500 font-mono text-[10px]">Fa0/2</text>
              <text x="382" y="92" className="fill-slate-500 font-mono text-[10px]">Fa0/3</text>
              <text
                x="382"
                y="165"
                className={`font-mono text-[10px] font-bold ${
                  isPortBlocked ? 'fill-rose-600' : 'fill-slate-500'
                }`}
              >
                Fa0/4
              </text>

              {/* Central Cisco Switch */}
              <g transform="translate(260, 88)">
                <rect
                  width="120"
                  height="74"
                  rx="10"
                  fill={isOverflowed ? '#fff1f2' : '#eef2ff'}
                  stroke={isOverflowed ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.5"
                  className="transition-all duration-1000"
                />
                <text x="60" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Cisco Switch
                </text>
                <text x="60" y="45" textAnchor="middle" className="fill-slate-500 text-[10px]">
                  {isOverflowed ? 'Acting Like Hub!' : 'L2 Forwarding'}
                </text>
                <rect
                  x="16"
                  y="52"
                  width="88"
                  height="16"
                  rx="4"
                  fill={
                    isOverflowed
                      ? '#e11d48'
                      : portSecurity
                      ? '#10b981'
                      : '#4f46e5'
                  }
                />
                <text x="60" y="63" textAnchor="middle" className="fill-white text-[9px] font-bold">
                  {isOverflowed
                    ? 'CAM FULL (6,500)'
                    : portSecurity
                    ? 'PORT-SEC ON'
                    : 'CAM: ' + camCount}
                </text>
              </g>

              {/* PC-A (Top Left) */}
              <g transform="translate(35, 34)">
                <rect width="110" height="56" rx="8" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" />
                <text x="55" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  PC-A
                </text>
                <text x="55" y="41" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  ...00:A1 | VLAN 10
                </text>
              </g>

              {/* PC-B (Bottom Left) */}
              <g transform="translate(35, 160)">
                <rect width="110" height="56" rx="8" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" />
                <text x="55" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  PC-B
                </text>
                <text x="55" y="41" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  ...00:B2 | VLAN 10
                </text>
              </g>

              {/* Server (Top Right) */}
              <g transform="translate(495, 34)">
                <rect width="110" height="56" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.8" />
                <text x="55" y="24" textAnchor="middle" className="fill-emerald-950 text-xs font-bold">
                  Server
                </text>
                <text x="55" y="41" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px]">
                  ...00:C3 | VLAN 10
                </text>
              </g>

              {/* Attacker (Bottom Right) */}
              <g transform="translate(495, 160)">
                <rect width="110" height="56" rx="8" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                <text x="55" y="22" textAnchor="middle" className="fill-rose-900 text-xs font-bold">
                  Attacker
                </text>
                <text x="55" y="38" textAnchor="middle" className="fill-rose-600 font-mono text-[9px]">
                  {attackTool} flood
                </text>
                {step === 3 && !portSecurity && (
                  <text x="55" y="51" textAnchor="middle" className="fill-rose-700 text-[8px] font-bold">
                    SNIFFING DATA!
                  </text>
                )}
              </g>

              {/* Port Security Shield / Block on Fa0/4 */}
              {isPortBlocked && (
                <g transform="translate(392, 145)">
                  <circle cx="0" cy="0" r="11" fill="#e11d48" />
                  <text x="0" y="4" textAnchor="middle" className="fill-white text-xs font-bold">
                    ✕
                  </text>
                  <rect x="14" y="-9" width="66" height="18" rx="4" fill="#ffe4e6" stroke="#e11d48" />
                  <text x="47" y="3" textAnchor="middle" className="fill-rose-700 text-[8px] font-bold">
                    err-disabled
                  </text>
                </g>
              )}

              {/* Animated Flood Packet (Step 1 & 2) */}
              {step >= 1 && step <= 2 && (
                <g
                  style={{
                    transform:
                      step === 1
                        ? 'translate(435px, 165px)'
                        : isPortBlocked
                        ? 'translate(415px, 156px)'
                        : 'translate(320px, 125px)',
                    transition: 'transform 1400ms ease-in-out, opacity 600ms',
                    opacity: isPortBlocked ? 0.3 : 1,
                  }}
                >
                  <rect x="-44" y="-11" width="88" height="22" rx="6" fill="#e11d48" />
                  <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    Random MACs
                  </text>
                </g>
              )}

              {/* Animated Data Frame from PC-A -> Server (Step 3) */}
              {step === 3 && (
                <>
                  {/* Main Frame to Server */}
                  <g
                    style={{
                      transform: 'translate(435px, 85px)',
                      transition: 'transform 1400ms ease-in-out',
                    }}
                  >
                    <rect x="-34" y="-10" width="68" height="20" rx="5" fill="#10b981" />
                    <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                      PC-A → Srv
                    </text>
                  </g>

                  {/* Unprotected Flood Copies to PC-B & Attacker */}
                  {!portSecurity && (
                    <>
                      <g
                        style={{
                          transform: 'translate(200px, 168px)',
                          transition: 'transform 1400ms ease-in-out',
                        }}
                      >
                        <rect x="-34" y="-10" width="68" height="20" rx="5" fill="#f59e0b" />
                        <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                          Flood Copy
                        </text>
                      </g>
                      <g
                        style={{
                          transform: 'translate(445px, 168px)',
                          transition: 'transform 1400ms ease-in-out',
                        }}
                      >
                        <rect x="-36" y="-10" width="72" height="20" rx="5" fill="#e11d48" />
                        <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                          Leaked Copy
                        </text>
                      </g>
                    </>
                  )}
                </>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Live Synced CAM (MAC Address) Table Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-slate-900">
            CAM (MAC Address) Table
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="text-slate-500">Capacity:</span>
            <span
              className={
                isOverflowed
                  ? 'text-rose-600'
                  : camCount > 100
                  ? 'text-amber-600'
                  : 'text-emerald-600'
              }
            >
              {camCount.toLocaleString()} / 6,500 ({camPercent}%)
            </span>
          </div>
        </div>

        {/* Capacity Progress Bar */}
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              isOverflowed
                ? 'bg-rose-600'
                : camCount > 100
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.max(3, camPercent)}%` }}
          />
        </div>

        {/* Table */}
        <div className="mt-3 w-full overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3 font-semibold">MAC Address</th>
                <th className="py-2 px-3 font-semibold">Switchport</th>
                <th className="py-2 px-3 font-semibold">VLAN</th>
                <th className="py-2 pl-3 font-semibold">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {visibleRows.map((row) => (
                <tr
                  key={row.mac}
                  className={`transition-colors duration-700 ${
                    row.malicious ? 'bg-rose-50/70 text-rose-800' : 'text-slate-700'
                  }`}
                >
                  <td className="py-2 pr-3 font-medium">{row.mac}</td>
                  <td className="py-2 px-3">{row.port}</td>
                  <td className="py-2 px-3">{row.vlan}</td>
                  <td className="py-2 pl-3">
                    <span
                      className={`inline-flex rounded px-1.5 py-0.5 font-sans text-[10px] font-semibold ${
                        row.malicious
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {row.type}
                    </span>
                  </td>
                </tr>
              ))}
              {isOverflowed && (
                <tr className="bg-rose-50 text-rose-700">
                  <td colSpan={4} className="py-2 text-center font-sans text-[11px] font-semibold">
                    + 6,496 more spoofed MAC entries — Legitimate MACs evicted!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
