'use client';

import React, { useState } from 'react';

type ViolationMode = 'shutdown' | 'restrict' | 'protect';
type LearnMethod = 'sticky' | 'static' | 'dynamic';
type TrafficEvent = 'normal-pc1' | 'second-pc2' | 'rogue-mac';
type VerifyTab = 'sh-ps-int' | 'sh-ps-addr' | 'mode-matrix' | 'errdisable-rec';

export default function PortSecurityVisual() {
  const [violationMode, setViolationMode] = useState<ViolationMode>('shutdown');
  const [learnMethod, setLearnMethod] = useState<LearnMethod>('sticky');
  const [maxMacs, setMaxMacs] = useState<1 | 2>(1);
  const [trafficEvent, setTrafficEvent] = useState<TrafficEvent>('rogue-mac');
  const [violationCount, setViolationCount] = useState<number>(1);
  const [isErrDisabled, setIsErrDisabled] = useState<boolean>(true);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-ps-int');

  const triggerEvent = (
    nextEvent: TrafficEvent,
    nextMode: ViolationMode = violationMode,
    nextMax: 1 | 2 = maxMacs
  ) => {
    setTrafficEvent(nextEvent);

    const causesViolation =
      nextEvent === 'rogue-mac' || (nextEvent === 'second-pc2' && nextMax === 1);

    if (!causesViolation) {
      return;
    }

    if (nextMode === 'shutdown') {
      setIsErrDisabled(true);
      setViolationCount((c) => Math.max(1, c + 1));
    } else if (nextMode === 'restrict') {
      setIsErrDisabled(false);
      setViolationCount((c) => Math.max(1, c + 1));
    } else {
      // Protect mode: drops silently, no counter increment, no syslog, stays up
      setIsErrDisabled(false);
      setViolationCount(0);
    }
  };

  const handleModeChange = (nextMode: ViolationMode) => {
    setViolationMode(nextMode);
    if (trafficEvent === 'rogue-mac' || (trafficEvent === 'second-pc2' && maxMacs === 1)) {
      if (nextMode === 'shutdown') {
        setIsErrDisabled(true);
        setViolationCount((c) => (c === 0 ? 1 : c));
      } else if (nextMode === 'restrict') {
        setIsErrDisabled(false);
        setViolationCount((c) => (c === 0 ? 1 : c));
      } else {
        setIsErrDisabled(false);
        setViolationCount(0);
      }
    } else {
      setIsErrDisabled(nextMode === 'shutdown' && isErrDisabled);
    }
  };

  const handleMaxChange = (nextMax: 1 | 2) => {
    setMaxMacs(nextMax);
    if (trafficEvent === 'second-pc2') {
      if (nextMax === 2) {
        setIsErrDisabled(false);
      } else {
        triggerEvent('second-pc2', violationMode, 1);
      }
    }
  };

  const handleRecoverPort = () => {
    setIsErrDisabled(false);
    setTrafficEvent('normal-pc1');
  };

  const isViolationActive =
    isErrDisabled ||
    trafficEvent === 'rogue-mac' ||
    (trafficEvent === 'second-pc2' && maxMacs === 1);

  const pc2Authorized = maxMacs === 2 && !isErrDisabled;
  const currentMacCount = pc2Authorized && trafficEvent === 'second-pc2' ? 2 : 1;

  const portStatusLabel = isErrDisabled ? 'secure-shutdown (err-disabled)' : 'secure-up';
  const accentHex = isErrDisabled
    ? '#e11d48'
    : isViolationActive
    ? '#d97706'
    : '#059669';

  const getCaption = (): string => {
    if (isErrDisabled) {
      return 'Shutdown Mode (Default): Unauthorized MAC triggered err-disabled (secure-shutdown) on Fa0/1 — ALL traffic (including PC1) is halted until you run "shutdown" then "no shutdown".';
    }
    if (isViolationActive && violationMode === 'restrict') {
      return 'Restrict Mode Active: Unauthorized MAC frames are dropped, syslog & SNMP traps fire, and the Security Violation Counter increments — while PC1 keeps working on Fa0/1.';
    }
    if (isViolationActive && violationMode === 'protect') {
      return 'Protect Mode Active: Unauthorized MAC frames are dropped silently — NO syslog message, NO SNMP trap, and the Violation Counter stays 0 while PC1 continues forwarding.';
    }
    if (trafficEvent === 'second-pc2' && maxMacs === 2) {
      return 'Maximum 2 MACs Permitted: Both PC1 (AA:10:01) and PC2 (AA:10:02) are learned into the Secure MAC table (2/2) — ideal for an IP Phone + PC daisy-chain.';
    }
    return `Normal Operation (${learnMethod.toUpperCase()}): Authorized PC1 (0050.56aa.1001) matches the Secure MAC table on Fa0/1 (${currentMacCount}/${maxMacs} MACs used) and forwards normally.`;
  };

  const bannerClasses = isErrDisabled
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : isViolationActive
    ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = isErrDisabled
    ? 'animate-pulse bg-rose-600'
    : isViolationActive
    ? 'animate-pulse bg-amber-600'
    : 'bg-emerald-600';

  const getSyslogLine = (): string => {
    if (isErrDisabled) {
      return '%PM-4-ERR_DISABLE: psecure-violation error detected on Fa0/1, putting Fa0/1 in err-disable state';
    }
    if (isViolationActive && violationMode === 'restrict') {
      return `%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation on Fa0/1 (Violations: ${violationCount})`;
    }
    if (isViolationActive && violationMode === 'protect') {
      return '! Protect Mode: Frame dropped silently — NO syslog alert generated & Violation Counter = 0';
    }
    return `SW1# show port-security interface Fa0/1  →  Port Status: Secure-up · Sticky/Secure MACs: ${currentMacCount}/${maxMacs}`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Layer 2 Security · Port Security
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Port Security: Sticky MAC &amp; Violation Modes (Protect, Restrict, Shutdown)
            </h3>
          </div>

          {/* Violation Mode Switcher */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'shutdown', label: 'Shutdown (Default)', activeCls: 'bg-rose-600 text-white' },
                { id: 'restrict', label: 'Restrict', activeCls: 'bg-amber-600 text-white' },
                { id: 'protect', label: 'Protect', activeCls: 'bg-indigo-600 text-white' },
              ] as { id: ViolationMode; label: string; activeCls: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  violationMode === m.id
                    ? `${m.activeCls} shadow-sm`
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Controls: MAC Learning Method, Max MACs & Traffic Stimulus */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Learn:</span>
              {(
                [
                  { id: 'sticky', label: 'Sticky' },
                  { id: 'static', label: 'Static' },
                  { id: 'dynamic', label: 'Dynamic' },
                ] as { id: LearnMethod; label: string }[]
              ).map((lm) => (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => setLearnMethod(lm.id)}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold ${
                    learnMethod === lm.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {lm.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Max:</span>
              {([1, 2] as (1 | 2)[]).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleMaxChange(num)}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold ${
                    maxMacs === num
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {num} MAC{num > 1 ? 's' : ''}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => triggerEvent('normal-pc1')}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                trafficEvent === 'normal-pc1' && !isErrDisabled
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                  : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
              }`}
            >
              Send PC1
            </button>
            <button
              type="button"
              onClick={() => triggerEvent('second-pc2')}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                trafficEvent === 'second-pc2'
                  ? 'border-indigo-400 bg-indigo-50 text-indigo-950'
                  : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
              }`}
            >
              Connect PC2
            </button>
            <button
              type="button"
              onClick={() => triggerEvent('rogue-mac')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white transition-colors ${
                trafficEvent === 'rogue-mac'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-slate-800 hover:bg-slate-900'
              }`}
            >
              Inject Rogue MAC
            </button>
            {isErrDisabled && (
              <button
                type="button"
                onClick={handleRecoverPort}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                Recover (shut / no shut)
              </button>
            )}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: SW1 Port Security Engine (Fa0/1) <-> Hosts */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 292" className="h-auto w-full select-none">
              {/* SW1 Port Security Switch Chassis (Top) */}
              <g transform="translate(24, 12)">
                <rect
                  width="612"
                  height="112"
                  rx="13"
                  fill="#0f172a"
                  stroke={accentHex}
                  strokeWidth="2.5"
                />
                <text x="18" y="23" className="fill-white font-mono text-[10.5px] font-bold">
                  SW1 · Interface FastEthernet0/1 (switchport port-security)
                </text>

                {/* Port Operational State Pill */}
                <rect
                  x="402"
                  y="9"
                  width="194"
                  height="22"
                  rx="6"
                  fill={isErrDisabled ? '#9f1239' : '#065f46'}
                />
                <text x="499" y="23" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {portStatusLabel}
                </text>

                {/* 3 Internal State Cards inside SW1 */}
                {/* Card 1: Secure MAC Table */}
                <g transform="translate(16, 38)">
                  <rect width="234" height="62" rx="8" fill="#1e293b" stroke="#34d399" />
                  <text x="117" y="16" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                    SECURE MAC TABLE ({currentMacCount}/{maxMacs} USED)
                  </text>
                  <text x="12" y="34" className="fill-white font-mono text-[8.5px] font-semibold">
                    1. 0050.56aa.1001 ({learnMethod})
                  </text>
                  <text
                    x="12"
                    y="50"
                    className={`font-mono text-[8.5px] font-semibold ${
                      maxMacs === 2 ? 'fill-indigo-200' : 'fill-slate-300'
                    }`}
                  >
                    {maxMacs === 2
                      ? '2. 0050.56aa.1002 (slot 2 ready)'
                      : 'Slot 2: Locked (maximum = 1)'}
                  </text>
                </g>

                {/* Card 2: Violation Action */}
                <g transform="translate(262, 38)">
                  <rect width="174" height="62" rx="8" fill="#1e293b" stroke="#fbbf24" />
                  <text x="87" y="16" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                    VIOLATION ACTION
                  </text>
                  <text x="87" y="34" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold uppercase">
                    Mode: {violationMode}
                  </text>
                  <text x="87" y="50" textAnchor="middle" className="fill-slate-100 font-mono text-[8px]">
                    {violationMode === 'shutdown'
                      ? 'Err-disable + Alert + Count'
                      : violationMode === 'restrict'
                      ? 'Drop + Alert + Count'
                      : 'Silent Drop (No Alert)'}
                  </text>
                </g>

                {/* Card 3: Security Violation Counter */}
                <g transform="translate(448, 38)">
                  <rect
                    width="148"
                    height="62"
                    rx="8"
                    fill={violationCount > 0 ? '#4c0519' : '#1e293b'}
                    stroke={violationCount > 0 ? '#fb7185' : '#64748b'}
                  />
                  <text x="74" y="16" textAnchor="middle" className="fill-rose-200 font-mono text-[8.5px] font-bold">
                    VIOLATION COUNTER
                  </text>
                  <text x="74" y="40" textAnchor="middle" className="fill-white font-mono text-base font-bold">
                    {violationCount}
                  </text>
                  <text x="74" y="53" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                    {violationMode === 'protect' ? 'Frozen in Protect' : 'Increments on hit'}
                  </text>
                </g>
              </g>

              {/* Wires from SW1 Fa0/1 to 3 Endpoints */}
              {/* Wire 1: PC1 */}
              <line
                x1="150"
                y1="124"
                x2="120"
                y2="168"
                stroke={isErrDisabled ? '#e11d48' : '#059669'}
                strokeWidth="4"
                strokeDasharray={isErrDisabled ? '5 4' : undefined}
              />
              {/* Wire 2: PC2 */}
              <line
                x1="330"
                y1="124"
                x2="330"
                y2="168"
                stroke={
                  isErrDisabled
                    ? '#e11d48'
                    : trafficEvent === 'second-pc2'
                    ? maxMacs === 2
                      ? '#059669'
                      : '#d97706'
                    : '#94a3b8'
                }
                strokeWidth={trafficEvent === 'second-pc2' ? '4' : '2.4'}
                strokeDasharray={isErrDisabled || (trafficEvent === 'second-pc2' && maxMacs === 1) ? '5 4' : undefined}
              />
              {/* Wire 3: Rogue Device */}
              <line
                x1="510"
                y1="124"
                x2="540"
                y2="168"
                stroke={trafficEvent === 'rogue-mac' ? '#e11d48' : '#94a3b8'}
                strokeWidth={trafficEvent === 'rogue-mac' ? '4.2' : '2.4'}
                strokeDasharray={trafficEvent === 'rogue-mac' ? '5 4' : undefined}
              />

              {/* Host 1: Authorized PC1 */}
              <g
                transform="translate(20, 168)"
                onClick={() => triggerEvent('normal-pc1')}
                className="cursor-pointer"
              >
                <rect
                  width="196"
                  height="64"
                  rx="10"
                  fill={isErrDisabled ? '#fff1f2' : '#ecfdf5'}
                  stroke={isErrDisabled ? '#e11d48' : '#059669'}
                  strokeWidth="2.2"
                />
                <text x="98" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  Authorized PC1
                </text>
                <text x="98" y="37" textAnchor="middle" className="fill-emerald-900 font-mono text-[8.5px] font-bold">
                  MAC: 0050.56aa.1001
                </text>
                <text
                  x="98"
                  y="53"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    isErrDisabled ? 'fill-rose-800' : 'fill-emerald-800'
                  }`}
                >
                  {isErrDisabled ? 'CUT OFF (Port Shutdown) ✕' : 'Forwarding Normally ✓'}
                </text>
              </g>

              {/* Host 2: Second Host / IP Phone PC2 */}
              <g
                transform="translate(232, 168)"
                onClick={() => triggerEvent('second-pc2')}
                className="cursor-pointer"
              >
                <rect
                  width="196"
                  height="64"
                  rx="10"
                  fill={
                    trafficEvent === 'second-pc2'
                      ? maxMacs === 2 && !isErrDisabled
                        ? '#ecfdf5'
                        : '#fff1f2'
                      : '#f8fafc'
                  }
                  stroke={
                    trafficEvent === 'second-pc2'
                      ? maxMacs === 2 && !isErrDisabled
                        ? '#059669'
                        : '#e11d48'
                      : '#cbd5e1'
                  }
                  strokeWidth={trafficEvent === 'second-pc2' ? '2.2' : '1.4'}
                />
                <text x="98" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  2nd Host / Phone (PC2)
                </text>
                <text x="98" y="37" textAnchor="middle" className="fill-indigo-900 font-mono text-[8.5px] font-bold">
                  MAC: 0050.56aa.1002
                </text>
                <text
                  x="98"
                  y="53"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    maxMacs === 2 && !isErrDisabled ? 'fill-emerald-800' : 'fill-amber-900'
                  }`}
                >
                  {maxMacs === 2 && !isErrDisabled
                    ? 'Permitted (Max = 2) ✓'
                    : 'Exceeds Max = 1 (Violation)'}
                </text>
              </g>

              {/* Host 3: Rogue / Unauthorized MAC */}
              <g
                transform="translate(444, 168)"
                onClick={() => triggerEvent('rogue-mac')}
                className="cursor-pointer"
              >
                <rect
                  width="196"
                  height="64"
                  rx="10"
                  fill={trafficEvent === 'rogue-mac' ? '#fff1f2' : '#f8fafc'}
                  stroke={trafficEvent === 'rogue-mac' ? '#e11d48' : '#cbd5e1'}
                  strokeWidth={trafficEvent === 'rogue-mac' ? '2.2' : '1.4'}
                />
                <text x="98" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  Rogue Laptop / Hub
                </text>
                <text x="98" y="37" textAnchor="middle" className="fill-rose-800 font-mono text-[8.5px] font-bold">
                  MAC: 0050.56ee.9999
                </text>
                <text x="98" y="53" textAnchor="middle" className="fill-rose-800 font-mono text-[8px] font-bold">
                  Unauthorized MAC Blocked ✕
                </text>
              </g>

              {/* Live IOS Syslog / Status Strip */}
              <g transform="translate(20, 246)">
                <rect width="620" height="34" rx="8" fill="#0f172a" stroke={accentHex} strokeWidth="1.6" />
                <text
                  x="14"
                  y="21"
                  className={`font-mono text-[9px] font-semibold ${
                    isErrDisabled
                      ? 'fill-rose-300'
                      : isViolationActive
                      ? 'fill-amber-300'
                      : 'fill-emerald-300'
                  }`}
                >
                  {getSyslogLine()}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS Config & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS Port Security Config */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Cisco IOS Port Security Configuration</span>
            <span className="text-amber-300">Requires Static Access / Trunk</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300">(conf)# interface FastEthernet0/1</div>
            <div className="text-slate-200">(conf-if)# switchport mode access</div>
            <div className="text-slate-200">(conf-if)# switchport access vlan 10</div>
            <div className="font-bold text-emerald-300">(conf-if)# switchport port-security</div>
            <div className="text-sky-300">
              (conf-if)# switchport port-security maximum {maxMacs}
            </div>
            {learnMethod === 'sticky' && (
              <div className="font-bold text-indigo-200">
                (conf-if)# switchport port-security mac-address sticky
              </div>
            )}
            {learnMethod === 'static' && (
              <div className="font-bold text-indigo-200">
                (conf-if)# switchport port-security mac-address 0050.56aa.1001
              </div>
            )}
            {learnMethod === 'dynamic' && (
              <div className="text-slate-200">
                ! Dynamic MAC learning active by default (stored in RAM only)
              </div>
            )}
            <div className="font-bold text-amber-300">
              (conf-if)# switchport port-security violation {violationMode}
            </div>
            <div className="pt-1 text-rose-300">
              ! Note: Fails on dynamic auto/desirable ports — set mode access or trunk first.
            </div>
          </div>
        </div>

        {/* Interactive Verification & Comparison Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Mode Comparison
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-ps-int', label: 'port-security int' },
                  { id: 'sh-ps-addr', label: 'security address' },
                  { id: 'mode-matrix', label: '3 Modes' },
                  { id: 'errdisable-rec', label: 'errdisable recovery' },
                ] as { id: VerifyTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setVerifyTab(t.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                    verifyTab === t.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-100">
            {verifyTab === 'sh-ps-int' && (
              <div className="space-y-0.5">
                <div className="text-slate-200">SW1# show port-security interface FastEthernet0/1</div>
                <div className="text-emerald-300">Port Security              : Enabled</div>
                <div className={isErrDisabled ? 'font-bold text-rose-300' : 'font-bold text-emerald-300'}>
                  Port Status                : {isErrDisabled ? 'Secure-shutdown' : 'Secure-up'}
                </div>
                <div className="text-amber-300">
                  Violation Mode             : {violationMode[0].toUpperCase() + violationMode.slice(1)}
                </div>
                <div>Maximum MAC Addresses      : {maxMacs}</div>
                <div>Total MAC Addresses        : {currentMacCount}</div>
                <div>
                  Sticky MAC Addresses       : {learnMethod === 'sticky' ? currentMacCount : 0}
                </div>
                <div className="text-sky-300">
                  Last Source Address:Vlan   :{' '}
                  {trafficEvent === 'rogue-mac'
                    ? '0050.56ee.9999:10'
                    : trafficEvent === 'second-pc2'
                    ? '0050.56aa.1002:10'
                    : '0050.56aa.1001:10'}
                </div>
                <div className={violationCount > 0 ? 'font-bold text-rose-300' : 'text-slate-200'}>
                  Security Violation Count   : {violationCount}
                </div>
              </div>
            )}

            {verifyTab === 'sh-ps-addr' && (
              <div className="space-y-1">
                <div className="text-slate-200">SW1# show port-security address</div>
                <div className="text-slate-300">
                  Vlan  Mac Address     Type             Ports  Remaining Age
                </div>
                <div className="font-bold text-emerald-300">
                  10    0050.56aa.1001  Secure{learnMethod[0].toUpperCase() + learnMethod.slice(1).padEnd(10, ' ')}Fa0/1  -
                </div>
                {pc2Authorized && trafficEvent === 'second-pc2' && (
                  <div className="font-bold text-indigo-200">
                    10    0050.56aa.1002  Secure{learnMethod[0].toUpperCase() + learnMethod.slice(1).padEnd(10, ' ')}Fa0/1  -
                  </div>
                )}
              </div>
            )}

            {verifyTab === 'mode-matrix' && (
              <div className="space-y-1">
                <div className="text-slate-300">
                  Mode      Drops Traffic?  Syslog / SNMP?  Counter +1?  Port State
                </div>
                <div className="text-indigo-200">
                  Protect   Yes             No              No           Up (secure-up)
                </div>
                <div className="text-amber-300">
                  Restrict  Yes             Yes             Yes          Up (secure-up)
                </div>
                <div className="font-bold text-rose-300">
                  Shutdown  Yes (All)       Yes             Yes          err-disabled
                </div>
              </div>
            )}

            {verifyTab === 'errdisable-rec' && (
              <div className="space-y-1">
                <div className="text-amber-300">! Option 1: Manual Interface Bounce</div>
                <div className="text-emerald-300">
                  (conf-if)# shutdown  →  (conf-if)# no shutdown
                </div>
                <div className="pt-1 text-amber-300">! Option 2: Automatic Errdisable Timer</div>
                <div className="text-sky-300">
                  (conf)# errdisable recovery cause psecure-violation
                </div>
                <div className="text-slate-100">
                  (conf)# errdisable recovery interval 300
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Defaults
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Max MAC = 1 · Violation = Shutdown
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Sticky MAC
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            mac-address sticky (saved in run-cfg)
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Protect vs. Restrict
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Both stay UP; Restrict logs &amp; counts
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Err-Disabled Fix
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            shutdown → no shutdown (or auto-rec)
          </div>
        </div>
      </div>
    </div>
  );
}
