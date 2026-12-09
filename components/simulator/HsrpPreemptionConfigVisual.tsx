'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabId = 'preempt' | 'config-verify';
type VerifyCmd =
  | 'show standby brief'
  | 'show standby'
  | 'show run interface f0/0'
  | 'show log | include hsrp';

const VERIFY_CMDS: VerifyCmd[] = [
  'show standby brief',
  'show standby',
  'show run interface f0/0',
  'show log | include hsrp',
];

export default function HsrpPreemptionConfigVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('preempt');

  // Preempt Simulator state
  const [preemptOn, setPreemptOn] = useState<boolean>(false);
  const [delayOn, setDelayOn] = useState<boolean>(false);
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Advanced Config toggles
  const [authOn, setAuthOn] = useState<boolean>(true);
  const [fastTimersOn, setFastTimersOn] = useState<boolean>(false);
  const [selectedCmd, setSelectedCmd] = useState<VerifyCmd>('show standby brief');

  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handlePreemptToggle = (enabled: boolean) => {
    setPreemptOn(enabled);
    if (!enabled) setDelayOn(false);
    setStep(0);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!isPlaying || activeTab !== 'preempt') return;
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

  // Derived router roles per step
  const r1Status =
    step === 0
      ? 'ACTIVE'
      : step === 1
      ? 'DOWN ✕'
      : step === 2
      ? delayOn
        ? 'WAITING (300s)'
        : 'RECOVERING'
      : preemptOn
      ? 'ACTIVE (RECLAIMED)'
      : 'STANDBY (STUCK)';

  const r2Status =
    step === 0
      ? 'STANDBY'
      : step === 1
      ? 'ACTIVE (FAILOVER)'
      : step === 2
      ? 'ACTIVE'
      : preemptOn
      ? 'STANDBY'
      : 'ACTIVE';

  const r1IsActive = step === 0 || (step === 3 && preemptOn);
  const r2IsActive = !r1IsActive;

  const getCaption = (): string => {
    if (activeTab === 'config-verify') {
      return 'Toggle HSRP options below to update the live Cisco IOS config and verification output.';
    }
    if (step === 0) {
      return 'Normal: R1 (Prio 110) is Active; R2 (Prio 100) is Standby for VIP 1.150.';
    }
    if (step === 1) {
      return 'R1 fails! R2 takes over as Active gateway to keep traffic flowing.';
    }
    if (step === 2) {
      return preemptOn && delayOn
        ? 'R1 is back UP—Preempt Delay waits 300s to stabilize before reclaiming Active.'
        : 'R1 recovers and comes back online with higher priority (110 vs 100).';
    }
    return preemptOn
      ? 'With Preempt: R1 forcefully reclaims the Active role; R2 returns to Standby.'
      : 'Default (No Preempt): R1 stays stuck in Standby despite having higher priority!';
  };

  const getVerifyOutput = (): string => {
    const activeIp = r1IsActive ? 'local' : '192.168.1.200';
    const standbyIp = r1IsActive ? '192.168.1.200' : 'local';
    const r1State = r1IsActive ? 'Active' : 'Standby';

    if (selectedCmd === 'show standby brief') {
      return `Interface   Grp  Pri P State   Active          Standby         Virtual IP
Fa0/0       10   110 ${preemptOn ? 'P' : ' '} ${r1State.padEnd(7)} ${activeIp.padEnd(15)} ${standbyIp.padEnd(15)} 192.168.1.150`;
    }
    if (selectedCmd === 'show standby') {
      return `FastEthernet0/0 - Group 10
  State is ${r1State}
  Virtual IP address is 192.168.1.150
  Hello time ${fastTimersOn ? '1' : '3'} sec, hold time ${fastTimersOn ? '3' : '10'} sec
  ${authOn ? 'Authentication text, string "CCNA123"' : 'Authentication: default (cisco)'}
  Preemption ${preemptOn ? (delayOn ? 'enabled, delay min 300 secs' : 'enabled') : 'disabled'}
  Priority 110 (configured 110)`;
    }
    if (selectedCmd === 'show run interface f0/0') {
      return `interface FastEthernet0/0
 ip address 192.168.1.100 255.255.255.0
 standby 10 ip 192.168.1.150
 standby 10 priority 110${preemptOn ? (delayOn ? '\n standby 10 preempt delay minimum 300' : '\n standby 10 preempt') : ''}${
        authOn ? '\n standby 10 authentication CCNA123' : ''
      }${fastTimersOn ? '\n standby 10 timers 1 3' : ''}`;
    }
    return preemptOn
      ? `%HSRP-5-STATECHANGE: FastEthernet0/0 Grp 10 state Standby -> Active (Preempt)`
      : `%HSRP-5-STATECHANGE: FastEthernet0/0 Grp 10 state Speak -> Standby`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              FHRP · HSRP
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              HSRP Preemption, Config &amp; Verification
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('preempt')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'preempt'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Preempt Simulator
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('config-verify')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'config-verify'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Config &amp; Verify CLI
            </button>
          </div>
        </div>

        {/* Mode Toggle & Playback Controls */}
        {activeTab === 'preempt' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => handlePreemptToggle(false)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    !preemptOn
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  No Preempt (Default)
                </button>
                <button
                  type="button"
                  onClick={() => handlePreemptToggle(true)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    preemptOn
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  With Preempt
                </button>
              </div>

              {preemptOn && (
                <button
                  type="button"
                  onClick={() => {
                    setDelayOn((d) => !d);
                    setStep(0);
                    setIsPlaying(false);
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    delayOn
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Delay 300s: {delayOn ? 'ON' : 'OFF'}
                </button>
              )}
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
          </div>
        )}

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            activeTab === 'preempt' && step === 1
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : activeTab === 'preempt' && step === 3 && !preemptOn
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : activeTab === 'preempt' && step === 3 && preemptOn
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              activeTab === 'preempt' && step === 1
                ? 'animate-pulse bg-rose-500'
                : activeTab === 'preempt' && step === 3 && !preemptOn
                ? 'bg-amber-500'
                : activeTab === 'preempt' && step === 3 && preemptOn
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {activeTab === 'preempt' ? (
        /* TAB 1: PREEMPTION FAILOVER & RECOVERY SVG */
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {/* 4-Stage Timeline Pills */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            {[
              '0. Normal',
              '1. R1 Fails',
              '2. R1 Recovers',
              '3. Final Role',
            ].map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStep(idx);
                }}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  step === idx
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="w-full overflow-x-auto">
            <div className="min-w-[580px]">
              <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
                {/* HSRP Group 10 Boundary */}
                <rect
                  x="270"
                  y="14"
                  width="225"
                  height="220"
                  rx="14"
                  fill="#f8fafc"
                  stroke="#6366f1"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />
                <rect x="305" y="4" width="155" height="20" rx="5" fill="#4f46e5" />
                <text x="382" y="17" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  HSRP 10 · VIP 192.168.1.150
                </text>

                {/* Links */}
                <line x1="120" y1="125" x2="180" y2="125" stroke="#64748b" strokeWidth="2.5" />

                {/* Switch -> R1 */}
                <line
                  x1="245"
                  y1="115"
                  x2="295"
                  y2="72"
                  stroke={step === 1 ? '#e11d48' : r1IsActive ? '#10b981' : '#cbd5e1'}
                  strokeWidth={r1IsActive ? '3.5' : '2.5'}
                  strokeDasharray={step === 1 ? '6 4' : undefined}
                  className="transition-all duration-700"
                />
                <line
                  x1="470"
                  y1="72"
                  x2="550"
                  y2="115"
                  stroke={step === 1 ? '#e11d48' : r1IsActive ? '#10b981' : '#cbd5e1'}
                  strokeWidth={r1IsActive ? '3.5' : '2.5'}
                  strokeDasharray={step === 1 ? '6 4' : undefined}
                  className="transition-all duration-700"
                />

                {/* Switch -> R2 */}
                <line
                  x1="245"
                  y1="135"
                  x2="295"
                  y2="178"
                  stroke={r2IsActive ? '#10b981' : '#cbd5e1'}
                  strokeWidth={r2IsActive ? '3.5' : '2.5'}
                  className="transition-all duration-700"
                />
                <line
                  x1="470"
                  y1="178"
                  x2="550"
                  y2="135"
                  stroke={r2IsActive ? '#10b981' : '#cbd5e1'}
                  strokeWidth={r2IsActive ? '3.5' : '2.5'}
                  className="transition-all duration-700"
                />

                {/* Clients */}
                <g transform="translate(20, 92)">
                  <rect width="100" height="66" rx="10" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
                  <text x="50" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Clients
                  </text>
                  <text x="50" y="46" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                    GW: 1.150
                  </text>
                </g>

                {/* Switch */}
                <g transform="translate(180, 98)">
                  <rect width="65" height="54" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="32" y="31" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
                    Switch
                  </text>
                </g>

                {/* R1 (Priority 110) */}
                <g transform="translate(295, 36)">
                  <rect
                    width="175"
                    height="72"
                    rx="10"
                    fill={
                      step === 1
                        ? '#fff1f2'
                        : r1IsActive
                        ? '#ecfdf5'
                        : '#fffbeb'
                    }
                    stroke={
                      step === 1
                        ? '#e11d48'
                        : r1IsActive
                        ? '#10b981'
                        : '#d97706'
                    }
                    strokeWidth="2.2"
                    className="transition-all duration-700"
                  />
                  <text x="12" y="22" className="fill-slate-900 text-xs font-bold">
                    R1 · 1.100
                  </text>
                  <text x="163" y="22" textAnchor="end" className="fill-indigo-700 font-mono text-[10px] font-bold">
                    Prio 110
                  </text>
                  <rect
                    x="12"
                    y="38"
                    width="151"
                    height="20"
                    rx="5"
                    fill={
                      step === 1
                        ? '#e11d48'
                        : r1IsActive
                        ? '#10b981'
                        : '#d97706'
                    }
                  />
                  <text x="87" y="51" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {r1Status}
                  </text>
                </g>

                {/* R2 (Priority 100) */}
                <g transform="translate(295, 142)">
                  <rect
                    width="175"
                    height="72"
                    rx="10"
                    fill={r2IsActive ? '#ecfdf5' : '#f8fafc'}
                    stroke={r2IsActive ? '#10b981' : '#64748b'}
                    strokeWidth="2.2"
                    className="transition-all duration-700"
                  />
                  <text x="12" y="22" className="fill-slate-900 text-xs font-bold">
                    R2 · 1.200
                  </text>
                  <text x="163" y="22" textAnchor="end" className="fill-slate-500 font-mono text-[10px] font-bold">
                    Prio 100
                  </text>
                  <rect
                    x="12"
                    y="38"
                    width="151"
                    height="20"
                    rx="5"
                    fill={r2IsActive ? '#10b981' : '#64748b'}
                  />
                  <text x="87" y="51" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {r2Status}
                  </text>
                </g>

                {/* Internet */}
                <g transform="translate(550, 92)">
                  <rect width="90" height="66" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="45" y="37" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Internet
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: INTERACTIVE CONFIG & VERIFICATION CLI */
        <div className="w-full space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {/* Interactive Feature Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Include Options:</span>
            <button
              type="button"
              onClick={() => setPreemptOn((p) => !p)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                preemptOn ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Preempt {preemptOn ? '✓' : ''}
            </button>
            <button
              type="button"
              onClick={() => setAuthOn((a) => !a)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                authOn ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Auth (CCNA123) {authOn ? '✓' : ''}
            </button>
            <button
              type="button"
              onClick={() => setFastTimersOn((t) => !t)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                fastTimersOn ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Timers (1s/3s) {fastTimersOn ? '✓' : ''}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!delayOn) setPreemptOn(true);
                setDelayOn((d) => !d);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                delayOn ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Preempt Delay (300s) {delayOn ? '✓' : ''}
            </button>
          </div>

          {/* Live R1 Config */}
          <div className="w-full overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs text-emerald-300">
            <div className="min-w-[460px]">
              <div className="mb-1.5 text-[11px] text-slate-400">
                R1 (Active) — Cisco IOS Configuration
              </div>
              <pre className="leading-relaxed">
{`(conf)# interface f0/0
(conf-if)# ip address 192.168.1.100 255.255.255.0
(conf-if)# standby 10 priority 110
(conf-if)# standby 10 ip 192.168.1.150${
  preemptOn
    ? delayOn
      ? '\n(conf-if)# standby 10 preempt delay minimum 300'
      : '\n(conf-if)# standby 10 preempt'
    : ''
}${authOn ? '\n(conf-if)# standby 10 authentication CCNA123' : ''}${
  fastTimersOn ? '\n(conf-if)# standby 10 timers 1 3' : ''
}
(conf-if)# no shutdown`}
              </pre>
            </div>
          </div>

          {/* Verification Command Selector */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {VERIFY_CMDS.map((cmd) => (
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

          {/* Verification Output */}
          <div className="w-full overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs text-sky-300">
            <div className="min-w-[520px]">
              <div className="mb-1.5 text-slate-400">R1# {selectedCmd}</div>
              <pre className="leading-relaxed whitespace-pre">{getVerifyOutput()}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
