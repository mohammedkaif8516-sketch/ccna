'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ViewTab = 'modes' | 'verify';
type ViolationMode = 'shutdown' | 'restrict' | 'protect';
type TrafficSender = 'trusted' | 'untrusted';
type FrameAnim = 'idle' | 'in-flight' | 'allowed' | 'dropped';
type RecoveryStage = 'none' | 'shut-applied' | 'recovered';

type VerifyCmd =
  | 'show port-security'
  | 'show port-security interface fa0/1'
  | 'show interface status'
  | 'show ip int br'
  | 'show log | include port-security';

const VERIFY_COMMANDS: VerifyCmd[] = [
  'show port-security',
  'show port-security interface fa0/1',
  'show interface status',
  'show ip int br',
  'show log | include port-security',
];

export default function PortSecurityViolationRecoveryVisual() {
  const [activeTab, setActiveTab] = useState<ViewTab>('modes');
  const [mode, setMode] = useState<ViolationMode>('shutdown');
  const [portState, setPortState] = useState<'up' | 'err-disabled' | 'admin-down'>('up');
  const [recoveryStage, setRecoveryStage] = useState<RecoveryStage>('none');

  const [sender, setSender] = useState<TrafficSender>('untrusted');
  const [frameAnim, setFrameAnim] = useState<FrameAnim>('idle');
  const [violationCount, setViolationCount] = useState<number>(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [selectedCmd, setSelectedCmd] = useState<VerifyCmd>('show port-security');

  const resetAll = useCallback((nextMode: ViolationMode = mode) => {
    setMode(nextMode);
    setPortState('up');
    setRecoveryStage('none');
    setFrameAnim('idle');
    setViolationCount(0);
    setLogs([]);
  }, [mode]);

  const sendTraffic = (who: TrafficSender) => {
    setSender(who);
    setFrameAnim('in-flight');
  };

  useEffect(() => {
    if (frameAnim !== 'in-flight') return;

    const timer = setTimeout(() => {
      // If port is down (err-disabled or admin-down), ALL traffic stops
      if (portState !== 'up') {
        setFrameAnim('dropped');
        return;
      }

      if (sender === 'trusted') {
        setFrameAnim('allowed');
        return;
      }

      // Untrusted MAC received while port is UP
      setFrameAnim('dropped');
      if (mode === 'shutdown') {
        setPortState('err-disabled');
        setRecoveryStage('none');
        setViolationCount((c) => c + 1);
        setLogs((prev) => [
          '%PM-4-ERR_DISABLE: psecure-violation error detected on Fa0/1, putting Fa0/1 in err-disable state',
          '%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation from dead.beef.9999 on Fa0/1',
          ...prev.slice(0, 2),
        ]);
      } else if (mode === 'restrict') {
        setViolationCount((c) => c + 1);
        setLogs((prev) => [
          '%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation from dead.beef.9999 on Fa0/1 (dropped)',
          ...prev.slice(0, 3),
        ]);
      } else {
        // Protect: silently drops, no log, no counter increment
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [frameAnim, portState, sender, mode]);

  const handleRecoveryStep = () => {
    if (portState === 'err-disabled') {
      setPortState('admin-down');
      setRecoveryStage('shut-applied');
      setFrameAnim('idle');
    } else if (portState === 'admin-down') {
      setPortState('up');
      setRecoveryStage('recovered');
      setFrameAnim('idle');
    }
  };

  const getCaption = (): string => {
    if (activeTab === 'verify') {
      return `Inspecting live Fa0/1 state (${portState}) with Cisco IOS verification commands.`;
    }
    if (frameAnim === 'in-flight') {
      return sender === 'untrusted'
        ? 'Untrusted MAC (dead.beef.9999) sends a frame into Fa0/1...'
        : 'Trusted MAC (aaaa.1111.0001) sends a frame into Fa0/1...';
    }
    if (portState === 'err-disabled') {
      return frameAnim === 'dropped' && sender === 'trusted'
        ? 'Port is err-disabled: even Trusted MAC traffic is blocked until recovered.'
        : 'Shutdown triggered: Fa0/1 is err-disabled. Run sh then no sh to recover.';
    }
    if (portState === 'admin-down') {
      return 'Step 1 done (shutdown). Now run no shutdown to bring Fa0/1 back UP.';
    }
    if (recoveryStage === 'recovered' && frameAnim === 'idle') {
      return 'Step 2 done (no shutdown): Fa0/1 is UP and forwarding again.';
    }
    if (frameAnim === 'allowed') {
      return 'Trusted MAC allowed — Fa0/1 stays UP and forwards traffic normally.';
    }
    if (frameAnim === 'dropped' && sender === 'untrusted') {
      return mode === 'restrict'
        ? 'Restrict: Untrusted frame dropped, port stays UP, syslog alert logged.'
        : 'Protect: Untrusted frame silently dropped, port stays UP, zero logs.';
    }
    return `Mode: ${mode.toUpperCase()}. Send Untrusted or Trusted traffic to compare behavior.`;
  };

  const getCliOutput = (): string => {
    if (selectedCmd === 'show port-security') {
      return `Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action
-----------  -------------  -----------  -----------------  ---------------
      Fa0/1              1            1                  ${violationCount}          ${
        mode === 'shutdown' ? 'Shutdown' : mode === 'restrict' ? 'Restrict' : 'Protect'
      }`;
    }
    if (selectedCmd === 'show port-security interface fa0/1') {
      const statusText =
        portState === 'err-disabled'
          ? 'Secure-shutdown'
          : portState === 'admin-down'
          ? 'Secure-down'
          : 'Secure-up';
      return `Port Security              : Enabled
Port Status                : ${statusText}
Violation Mode             : ${mode.charAt(0).toUpperCase() + mode.slice(1)}
Maximum MAC Addresses      : 1
Security Violation Count   : ${violationCount}`;
    }
    if (selectedCmd === 'show interface status') {
      const st =
        portState === 'err-disabled'
          ? 'err-disabled'
          : portState === 'admin-down'
          ? 'disabled'
          : 'connected';
      return `Port      Name       Status        Vlan   Duplex  Speed Type
Fa0/1     Office-PC  ${st.padEnd(13)} 10     a-full  a-100 10/100BaseTX`;
    }
    if (selectedCmd === 'show ip int br') {
      const st =
        portState === 'admin-down'
          ? 'administratively down  down'
          : portState === 'err-disabled'
          ? 'down                   down'
          : 'up                     up';
      return `Interface        IP-Address   OK? Method Status                 Protocol
FastEthernet0/1  unassigned   YES unset  ${st}`;
    }
    return logs.length > 0
      ? logs.join('\n')
      : '% No port-security syslog messages recorded.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Top Controls */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              L2 Security
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Violation Modes, Verification &amp; Recovery
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('modes')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'modes'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Modes &amp; Recovery
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('verify')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'verify'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Verify &amp; CLI
            </button>
          </div>
        </div>

        {/* Mode Selector Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {(['shutdown', 'restrict', 'protect'] as ViolationMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => resetAll(m)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-all ${
                  mode === m
                    ? m === 'shutdown'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : m === 'restrict'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m === 'shutdown' ? '1. Shutdown (Default)' : m === 'restrict' ? '2. Restrict' : '3. Protect'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => resetAll(mode)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Reset Lab
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            portState === 'err-disabled'
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : portState === 'admin-down'
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : frameAnim === 'allowed'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              portState === 'err-disabled'
                ? 'animate-pulse bg-rose-500'
                : portState === 'admin-down'
                ? 'bg-amber-500'
                : frameAnim === 'allowed'
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {activeTab === 'modes' ? (
        <>
          {/* Interactive Simulation Stage */}
          <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            {/* Traffic Triggers & Recovery Action */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => sendTraffic('untrusted')}
                  disabled={frameAnim === 'in-flight'}
                  className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
                >
                  Send Untrusted MAC
                </button>
                <button
                  type="button"
                  onClick={() => sendTraffic('trusted')}
                  disabled={frameAnim === 'in-flight'}
                  className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                >
                  Send Trusted MAC
                </button>
              </div>

              {/* 2-Step err-disabled Recovery Control */}
              {(portState === 'err-disabled' || portState === 'admin-down') && (
                <button
                  type="button"
                  onClick={handleRecoveryStep}
                  className="rounded-lg bg-slate-900 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-300 shadow-sm transition-colors hover:bg-slate-800"
                >
                  {portState === 'err-disabled'
                    ? 'Step 1: # shutdown'
                    : 'Step 2: # no shutdown'}
                </button>
              )}
            </div>

            {/* SVG Diagram */}
            <div className="w-full overflow-x-auto">
              <div className="min-w-[560px]">
                <svg viewBox="0 0 640 215" className="h-auto w-full select-none">
                  {/* Links */}
                  <line
                    x1="175"
                    y1="62"
                    x2="370"
                    y2="108"
                    stroke={
                      portState !== 'up'
                        ? '#e11d48'
                        : frameAnim === 'allowed' && sender === 'trusted'
                        ? '#10b981'
                        : '#94a3b8'
                    }
                    strokeWidth="3"
                    strokeDasharray={portState !== 'up' ? '6 5' : undefined}
                    className="transition-all duration-1000"
                  />
                  <line
                    x1="175"
                    y1="158"
                    x2="370"
                    y2="112"
                    stroke={
                      portState !== 'up' || (frameAnim === 'dropped' && sender === 'untrusted')
                        ? '#e11d48'
                        : '#94a3b8'
                    }
                    strokeWidth="3"
                    strokeDasharray={portState !== 'up' ? '6 5' : undefined}
                    className="transition-all duration-1000"
                  />

                  {/* Trusted Host */}
                  <g transform="translate(30, 34)">
                    <rect width="145" height="56" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.8" />
                    <text x="72" y="24" textAnchor="middle" className="fill-emerald-950 text-xs font-bold">
                      Trusted PC
                    </text>
                    <text x="72" y="42" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px]">
                      aaaa.1111.0001
                    </text>
                  </g>

                  {/* Untrusted Host */}
                  <g transform="translate(30, 130)">
                    <rect width="145" height="56" rx="8" fill="#fff1f2" stroke="#e11d48" strokeWidth="1.8" />
                    <text x="72" y="24" textAnchor="middle" className="fill-rose-950 text-xs font-bold">
                      Untrusted Host
                    </text>
                    <text x="72" y="42" textAnchor="middle" className="fill-rose-600 font-mono text-[9px]">
                      dead.beef.9999
                    </text>
                  </g>

                  {/* Switch Node */}
                  <g transform="translate(370, 48)">
                    <rect
                      width="240"
                      height="124"
                      rx="12"
                      fill={
                        portState === 'err-disabled'
                          ? '#fff1f2'
                          : portState === 'admin-down'
                          ? '#fffbeb'
                          : '#eef2ff'
                      }
                      stroke={
                        portState === 'err-disabled'
                          ? '#e11d48'
                          : portState === 'admin-down'
                          ? '#d97706'
                          : '#4f46e5'
                      }
                      strokeWidth="2.5"
                      className="transition-all duration-700"
                    />
                    <text x="120" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      Switchport Fa0/1
                    </text>

                    {/* Port State Pill */}
                    <rect
                      x="35"
                      y="38"
                      width="170"
                      height="22"
                      rx="5"
                      fill={
                        portState === 'err-disabled'
                          ? '#e11d48'
                          : portState === 'admin-down'
                          ? '#d97706'
                          : '#10b981'
                      }
                    />
                    <text x="120" y="53" textAnchor="middle" className="fill-white text-[10px] font-bold">
                      {portState === 'err-disabled'
                        ? 'STATE: ERR-DISABLED'
                        : portState === 'admin-down'
                        ? 'STATE: ADMIN DOWN (SH)'
                        : 'STATE: UP / CONNECTED'}
                    </text>

                    {/* Live Counters */}
                    <text x="120" y="84" textAnchor="middle" className="fill-slate-600 font-mono text-[10px]">
                      Action: {mode.toUpperCase()}
                    </text>
                    <text x="120" y="104" textAnchor="middle" className="fill-slate-600 font-mono text-[10px]">
                      Violations: {violationCount} | Logs: {logs.length}
                    </text>
                  </g>

                  {/* Animated Frame */}
                  {frameAnim !== 'idle' && (
                    <g
                      style={{
                        transform:
                          frameAnim === 'in-flight'
                            ? `translate(270px, ${sender === 'trusted' ? '72px' : '128px'})`
                            : frameAnim === 'allowed'
                            ? 'translate(345px, 95px)'
                            : `translate(310px, ${sender === 'trusted' ? '85px' : '120px'})`,
                        transition: 'transform 1200ms ease-in-out, opacity 600ms',
                        opacity: frameAnim === 'dropped' ? 0.4 : 1,
                      }}
                    >
                      <rect
                        x="-42"
                        y="0"
                        width="84"
                        height="22"
                        rx="6"
                        fill={
                          frameAnim === 'dropped'
                            ? '#e11d48'
                            : frameAnim === 'allowed'
                            ? '#10b981'
                            : sender === 'trusted'
                            ? '#4f46e5'
                            : '#e11d48'
                        }
                      />
                      <text x="0" y="14" textAnchor="middle" className="fill-white text-[9px] font-bold">
                        {frameAnim === 'dropped'
                          ? 'DROPPED ✕'
                          : frameAnim === 'allowed'
                          ? 'ALLOWED ✓'
                          : 'FRAME →'}
                      </text>
                    </g>
                  )}
                </svg>
              </div>
            </div>
          </div>

          {/* Live Comparison Matrix */}
          <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Mode</th>
                    <th className="py-2 px-3 font-semibold">Port State</th>
                    <th className="py-2 px-3 font-semibold">Trusted Traffic</th>
                    <th className="py-2 px-3 font-semibold">Untrusted Traffic</th>
                    <th className="py-2 pl-3 font-semibold">Syslog / Alert</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className={mode === 'shutdown' ? 'bg-rose-50/70 font-semibold' : ''}>
                    <td className="py-2 pr-3 text-slate-900">Shutdown (Default)</td>
                    <td className="py-2 px-3 text-rose-700">err-disabled</td>
                    <td className="py-2 px-3 text-rose-700">Stopped</td>
                    <td className="py-2 px-3 text-rose-700">Dropped</td>
                    <td className="py-2 pl-3 text-emerald-700">Yes</td>
                  </tr>
                  <tr className={mode === 'restrict' ? 'bg-amber-50/70 font-semibold' : ''}>
                    <td className="py-2 pr-3 text-slate-900">Restrict</td>
                    <td className="py-2 px-3 text-emerald-700">Stays UP</td>
                    <td className="py-2 px-3 text-emerald-700">Allowed</td>
                    <td className="py-2 px-3 text-rose-700">Dropped</td>
                    <td className="py-2 pl-3 text-emerald-700">Yes</td>
                  </tr>
                  <tr className={mode === 'protect' ? 'bg-indigo-50/70 font-semibold' : ''}>
                    <td className="py-2 pr-3 text-slate-900">Protect</td>
                    <td className="py-2 px-3 text-emerald-700">Stays UP</td>
                    <td className="py-2 px-3 text-emerald-700">Allowed</td>
                    <td className="py-2 px-3 text-rose-700">Dropped</td>
                    <td className="py-2 pl-3 text-slate-500">None</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* VERIFICATION & TROUBLESHOOTING CLI TAB */
        <div className="w-full space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap gap-1.5">
            {VERIFY_COMMANDS.map((cmd) => (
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

          <div className="w-full overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs text-emerald-300">
            <div className="min-w-[520px]">
              <div className="mb-1.5 text-slate-400">SW1# {selectedCmd}</div>
              <pre className="leading-relaxed whitespace-pre">{getCliOutput()}</pre>
            </div>
          </div>

          {/* Recovery Command Strip */}
          <div className="w-full overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800">
            <div className="min-w-[400px]">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                err-disabled Recovery Sequence:
              </span>
              <div className="mt-1 text-indigo-700">
                (conf)# int fa0/1 &nbsp;→&nbsp; # sh &nbsp;→&nbsp; # no sh &nbsp;→&nbsp; # ex
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
