'use client';

import React, { useState, useEffect, useCallback } from 'react';

type LearnMode = 'sticky' | 'manual';
type ViolationMode = 'shutdown' | 'restrict' | 'protect';
type PortStatus = 'up' | 'err-disabled';

interface DeviceOption {
  id: string;
  name: string;
  mac: string;
  role: 'trusted' | 'rogue';
}

const DEVICES: DeviceOption[] = [
  { id: 'pc1', name: 'Office PC-1', mac: 'aaaa.1111.0001', role: 'trusted' },
  { id: 'pc2', name: 'IP Phone', mac: 'bbbb.2222.0002', role: 'trusted' },
  { id: 'rogue', name: 'Rogue Laptop', mac: 'dead.beef.9999', role: 'rogue' },
];

export default function PortSecurityConfigurationVisual() {
  const [enabled, setEnabled] = useState<boolean>(true);
  const [learnMode, setLearnMode] = useState<LearnMode>('sticky');
  const [maxMacs, setMaxMacs] = useState<1 | 2>(1);
  const [violation, setViolation] = useState<ViolationMode>('shutdown');

  const [activeDeviceId, setActiveDeviceId] = useState<string>('pc1');
  const [learnedMacs, setLearnedMacs] = useState<string[]>(['aaaa.1111.0001']);
  const [portStatus, setPortStatus] = useState<PortStatus>('up');
  const [violationCount, setViolationCount] = useState<number>(0);
  const [syslogAlert, setSyslogAlert] = useState<boolean>(false);
  const [frameState, setFrameState] = useState<'idle' | 'sending' | 'forwarded' | 'dropped'>('idle');

  const activeDevice = DEVICES.find((d) => d.id === activeDeviceId) ?? DEVICES[0];

  const resetPort = useCallback(
    (nextLearnMode: LearnMode = learnMode, nextMax: 1 | 2 = maxMacs) => {
      setPortStatus('up');
      setViolationCount(0);
      setSyslogAlert(false);
      setFrameState('idle');
      setActiveDeviceId('pc1');
      if (nextLearnMode === 'manual') {
        setLearnedMacs(
          nextMax === 1
            ? ['aaaa.1111.0001']
            : ['aaaa.1111.0001', 'bbbb.2222.0002']
        );
      } else {
        setLearnedMacs(['aaaa.1111.0001']);
      }
    },
    [learnMode, maxMacs]
  );

  const handleToggleEnabled = (nextEnabled: boolean) => {
    setEnabled(nextEnabled);
    resetPort(learnMode, maxMacs);
  };

  const handleLearnModeChange = (mode: LearnMode) => {
    setLearnMode(mode);
    resetPort(mode, maxMacs);
  };

  const handleMaxChange = (nextMax: 1 | 2) => {
    setMaxMacs(nextMax);
    resetPort(learnMode, nextMax);
  };

  const handleViolationChange = (mode: ViolationMode) => {
    setViolation(mode);
    setPortStatus('up');
    setViolationCount(0);
    setSyslogAlert(false);
    setFrameState('idle');
  };

  const testDevice = (device: DeviceOption) => {
    setActiveDeviceId(device.id);
    setFrameState('sending');
    setSyslogAlert(false);
  };

  useEffect(() => {
    if (frameState !== 'sending') return;

    const timer = setTimeout(() => {
      // Unprotected mode allows any MAC
      if (!enabled) {
        if (!learnedMacs.includes(deviceMac(activeDeviceId))) {
          setLearnedMacs((prev) => [...prev, deviceMac(activeDeviceId)]);
        }
        setFrameState('forwarded');
        return;
      }

      // If port is already err-disabled, drop everything
      if (portStatus === 'err-disabled') {
        setFrameState('dropped');
        return;
      }

      const mac = deviceMac(activeDeviceId);
      const isAlreadyTrusted = learnedMacs.includes(mac);

      if (isAlreadyTrusted) {
        setFrameState('forwarded');
        return;
      }

      // Sticky learning can dynamically add if under maximum
      if (learnMode === 'sticky' && learnedMacs.length < maxMacs) {
        setLearnedMacs((prev) => [...prev, mac]);
        setFrameState('forwarded');
        return;
      }

      // Otherwise, trigger Port Security Violation
      setFrameState('dropped');
      if (violation === 'shutdown') {
        setPortStatus('err-disabled');
        setViolationCount((c) => c + 1);
        setSyslogAlert(true);
      } else if (violation === 'restrict') {
        setViolationCount((c) => c + 1);
        setSyslogAlert(true);
      } else {
        // protect: silently drops frame, no counter/syslog
        setSyslogAlert(false);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [frameState, enabled, portStatus, activeDeviceId, learnedMacs, learnMode, maxMacs, violation]);

  function deviceMac(id: string): string {
    return DEVICES.find((d) => d.id === id)?.mac ?? 'aaaa.1111.0001';
  }

  const getCaption = (): string => {
    if (!enabled) {
      return frameState === 'forwarded' && activeDevice.role === 'rogue'
        ? 'Unprotected: Rogue Laptop connects freely to Fa0/1 without restriction.'
        : 'Port Security is OFF—any MAC address can plug into Fa0/1.';
    }
    if (frameState === 'sending') {
      return `${activeDevice.name} (${activeDevice.mac}) sends a frame into Fa0/1...`;
    }
    if (portStatus === 'err-disabled') {
      return 'Violation (shutdown): Fa0/1 is err-disabled. Reset port to recover.';
    }
    if (frameState === 'dropped') {
      return violation === 'restrict'
        ? 'Violation (restrict): Frame dropped, counter incremented, syslog alert sent.'
        : 'Violation (protect): Frame silently dropped; port stays UP with no alert.';
    }
    if (frameState === 'forwarded') {
      return `${activeDevice.name} matched trusted MAC list (${learnedMacs.length}/${maxMacs}). Frame forwarded.`;
    }
    return `Click a device below to plug it into Fa0/1 (${learnMode}, max ${maxMacs}).`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Top Control Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              L2 Security
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Port Security Configuration Lab
            </h3>
          </div>

          {/* Why It Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleToggleEnabled(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !enabled
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unprotected
            </button>
            <button
              type="button"
              onClick={() => handleToggleEnabled(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                enabled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With Port Security
            </button>
          </div>
        </div>

        {/* Parameter Controls (Active when Port Security is ON) */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 transition-opacity ${
            enabled ? 'opacity-100' : 'pointer-events-none opacity-40'
          }`}
        >
          {/* Learning Mode */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">MACs:</span>
            {(['sticky', 'manual'] as LearnMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleLearnModeChange(m)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
                  learnMode === m
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Maximum Count */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Max:</span>
            {([1, 2] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleMaxChange(n)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  maxMacs === n
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          {/* Violation Action */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Violation:</span>
            {(['shutdown', 'restrict', 'protect'] as ViolationMode[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => handleViolationChange(v)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  violation === v
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            portStatus === 'err-disabled' || frameState === 'dropped'
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : frameState === 'forwarded' && enabled
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : !enabled && activeDevice.role === 'rogue' && frameState === 'forwarded'
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                portStatus === 'err-disabled' || frameState === 'dropped'
                  ? 'bg-rose-500'
                  : frameState === 'forwarded'
                  ? enabled
                    ? 'bg-emerald-500'
                    : 'bg-rose-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
          {portStatus === 'err-disabled' && (
            <button
              type="button"
              onClick={() => resetPort(learnMode, maxMacs)}
              className="shrink-0 rounded bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
            >
              Reset Port
            </button>
          )}
        </div>
      </div>

      {/* Interactive Plug-In Device Selector + SVG Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Test Device on Fa0/1:</span>
          {DEVICES.map((dev) => (
            <button
              key={dev.id}
              type="button"
              onClick={() => testDevice(dev)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                activeDeviceId === dev.id
                  ? dev.role === 'rogue'
                    ? 'border-rose-300 bg-rose-50 text-rose-800'
                    : 'border-indigo-300 bg-indigo-50 text-indigo-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {dev.name}{' '}
              <span className="ml-1 font-mono text-[10px] opacity-75">{dev.mac}</span>
            </button>
          ))}
        </div>

        <div className="w-full overflow-x-auto">
          <div className="min-w-[560px]">
            <svg viewBox="0 0 640 200" className="h-auto w-full select-none">
              {/* Cable between Device and Switch */}
              <line
                x1="185"
                y1="100"
                x2="385"
                y2="100"
                stroke={
                  portStatus === 'err-disabled'
                    ? '#e11d48'
                    : frameState === 'forwarded'
                    ? '#10b981'
                    : '#94a3b8'
                }
                strokeWidth="3.5"
                strokeDasharray={portStatus === 'err-disabled' ? '6 5' : undefined}
                className="transition-all duration-1000"
              />

              {/* Connected Device Box */}
              <g transform="translate(35, 58)">
                <rect
                  width="150"
                  height="84"
                  rx="10"
                  fill={activeDevice.role === 'rogue' ? '#fff1f2' : '#f8fafc'}
                  stroke={activeDevice.role === 'rogue' ? '#e11d48' : '#475569'}
                  strokeWidth="2"
                />
                <text
                  x="75"
                  y="30"
                  textAnchor="middle"
                  className={`text-xs font-bold ${
                    activeDevice.role === 'rogue' ? 'fill-rose-900' : 'fill-slate-900'
                  }`}
                >
                  {activeDevice.name}
                </text>
                <text
                  x="75"
                  y="49"
                  textAnchor="middle"
                  className="fill-slate-500 font-mono text-[10px]"
                >
                  {activeDevice.mac}
                </text>
                <rect
                  x="32"
                  y="59"
                  width="86"
                  height="16"
                  rx="4"
                  fill={activeDevice.role === 'rogue' ? '#e11d48' : '#4f46e5'}
                />
                <text x="75" y="70" textAnchor="middle" className="fill-white text-[9px] font-bold">
                  {activeDevice.role === 'rogue' ? 'UNAUTHORIZED' : 'CLIENT DEVICE'}
                </text>
              </g>

              {/* Switch Box */}
              <g transform="translate(385, 45)">
                <rect
                  width="220"
                  height="110"
                  rx="12"
                  fill={portStatus === 'err-disabled' ? '#fff1f2' : '#eef2ff'}
                  stroke={portStatus === 'err-disabled' ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.5"
                  className="transition-all duration-700"
                />
                <text x="110" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Access Switch (Fa0/1)
                </text>
                <text x="110" y="44" textAnchor="middle" className="fill-slate-600 text-[10px]">
                  {enabled
                    ? `Port-Sec: ON | Max: ${maxMacs} | ${violation}`
                    : 'Port-Sec: DISABLED'}
                </text>

                {/* Port Status Pill */}
                <rect
                  x="35"
                  y="56"
                  width="150"
                  height="20"
                  rx="5"
                  fill={portStatus === 'err-disabled' ? '#e11d48' : '#10b981'}
                />
                <text x="110" y="69" textAnchor="middle" className="fill-white text-[10px] font-bold">
                  PORT: {portStatus === 'err-disabled' ? 'ERR-DISABLED' : 'UP / FORWARDING'}
                </text>

                {/* Violation Counter & Syslog */}
                <text x="110" y="95" textAnchor="middle" className="fill-slate-600 font-mono text-[10px]">
                  Violations: {violationCount} | Syslog: {syslogAlert ? 'SENT' : 'None'}
                </text>
              </g>

              {/* Animated Frame */}
              {frameState !== 'idle' && (
                <g
                  style={{
                    transform:
                      frameState === 'sending'
                        ? 'translate(290px, 78px)'
                        : frameState === 'forwarded'
                        ? 'translate(355px, 78px)'
                        : 'translate(325px, 78px)',
                    transition: 'transform 1200ms ease-in-out, opacity 600ms',
                    opacity: frameState === 'dropped' ? 0.35 : 1,
                  }}
                >
                  <rect
                    x="-46"
                    y="0"
                    width="92"
                    height="22"
                    rx="6"
                    fill={
                      frameState === 'dropped'
                        ? '#e11d48'
                        : frameState === 'forwarded'
                        ? '#10b981'
                        : '#4f46e5'
                    }
                  />
                  <text x="0" y="14" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {frameState === 'dropped'
                      ? 'DROPPED ✕'
                      : frameState === 'forwarded'
                      ? 'ALLOWED ✓'
                      : 'ETH FRAME →'}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Split: Trusted MAC Table & Live 2-Step Cisco CLI */}
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
        {/* Trusted MAC Table */}
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Fa0/1 Secure MAC Table
            </span>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
              {learnedMacs.length} / {enabled ? maxMacs : '∞'}
            </span>
          </div>
          <div className="mt-2.5 space-y-1.5">
            {learnedMacs.map((mac) => (
              <div
                key={mac}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5 font-mono text-xs"
              >
                <span className="font-semibold text-slate-800">{mac}</span>
                <span className="rounded bg-indigo-50 px-2 py-0.5 font-sans text-[10px] font-semibold text-indigo-700">
                  {enabled ? (learnMode === 'sticky' ? 'Sticky' : 'Static') : 'Dynamic'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Live 2-Step Cisco CLI */}
        <div className="w-full overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-100 shadow-sm">
          <div className="min-w-[300px]">
            <div className="mb-2 text-[11px] font-semibold text-slate-400">
              Cisco IOS — 2-Step Configuration
            </div>
            <pre className="leading-relaxed text-emerald-300">
{`! Step 1: Configure parameters
(conf)# int fa0/1
(conf-if)# switchport port-security maximum ${maxMacs}
(conf-if)# switchport port-security mac-address ${
  learnMode === 'sticky' ? 'sticky' : 'aaaa.1111.0001'
}
(conf-if)# switchport port-security violation ${violation}

! Step 2: Enable on interface
(conf-if)# ${enabled ? 'switchport port-security' : '! (disabled)'}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
