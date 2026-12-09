'use client';

import React, { useState, useEffect } from 'react';

type PoEMode = 'legacy' | 'poe';
type DeviceId = 'ip-phone' | 'wifi-ap' | 'ptz-camera' | 'led-panel' | 'laptop';
type StandardId = '802.3af' | '802.3at' | '802.3bt-t3' | '802.3bt-t4';

interface DeviceMeta {
  id: DeviceId;
  name: string;
  poeSupported: boolean;
  needWatts: number;
  role: string;
}

interface StandardMeta {
  id: StandardId;
  code: string;
  name: string;
  maxWatts: number;
}

const DEVICES: DeviceMeta[] = [
  { id: 'ip-phone', name: 'IP Phone', poeSupported: true, needWatts: 12, role: 'PD (VoIP)' },
  { id: 'wifi-ap', name: 'Wi-Fi AP', poeSupported: true, needWatts: 25, role: 'PD (Ceiling)' },
  { id: 'ptz-camera', name: 'IP Camera', poeSupported: true, needWatts: 50, role: 'PD (CCTV)' },
  { id: 'led-panel', name: 'LED Lighting', poeSupported: true, needWatts: 75, role: 'PD (High Power)' },
  { id: 'laptop', name: 'Regular Laptop', poeSupported: false, needWatts: 0, role: 'Non-PoE Device' },
];

const STANDARDS: StandardMeta[] = [
  { id: '802.3af', code: '802.3af', name: 'PoE (Original)', maxWatts: 15.4 },
  { id: '802.3at', code: '802.3at', name: 'PoE+', maxWatts: 30 },
  { id: '802.3bt-t3', code: '802.3bt', name: 'PoE++ (Type 3)', maxWatts: 60 },
  { id: '802.3bt-t4', code: '802.3bt', name: 'PoE++ (Type 4)', maxWatts: 90 },
];

export default function PowerOverEthernetVisual() {
  const [mode, setMode] = useState<PoEMode>('poe');
  const [deviceId, setDeviceId] = useState<DeviceId>('wifi-ap');
  const [standardId, setStandardId] = useState<StandardId>('802.3at');
  const [pulseTick, setPulseTick] = useState<number>(0);

  const activeDevice = DEVICES.find((d) => d.id === deviceId) ?? DEVICES[1];
  const activeStd = STANDARDS.find((s) => s.id === standardId) ?? STANDARDS[1];

  const isEnoughPower = activeDevice.poeSupported && activeStd.maxWatts >= activeDevice.needWatts;
  const isNonPoeSafe = !activeDevice.poeSupported;

  useEffect(() => {
    const timer = setInterval(() => {
      setPulseTick((t) => (t + 1) % 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const getCaption = (): string => {
    if (mode === 'legacy') {
      return `Before PoE: ${activeDevice.name} needs 2 separate cables—1 Ethernet cable + 1 wall power outlet.`;
    }
    if (isNonPoeSafe) {
      return 'Safe Detection: Regular Laptop does not support PoE—PSE sends DATA ONLY (0 W) to prevent damage.';
    }
    if (!isEnoughPower) {
      return `Insufficient Power: ${activeDevice.name} needs ${activeDevice.needWatts}W, but ${activeStd.code} (${activeStd.name}) supplies max ${activeStd.maxWatts}W.`;
    }
    return `PoE Active: PSE sends Data + ${activeDevice.needWatts}W Power over 1 cable (${activeStd.code} · max ${activeStd.maxWatts}W).`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Cabling · PoE
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Power over Ethernet (PoE) — PSE, PD &amp; Standards
            </h3>
          </div>

          {/* Why PoE Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('legacy')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'legacy'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Before PoE (2 Cables)
            </button>
            <button
              type="button"
              onClick={() => setMode('poe')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'poe'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With PoE (1 Cable)
            </button>
          </div>
        </div>

        {/* Device & Standard Selectors */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Device (PD):</span>
            {DEVICES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDeviceId(d.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  deviceId === d.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>

          <div
            className={`flex flex-wrap items-center gap-1.5 transition-opacity ${
              mode === 'poe' ? 'opacity-100' : 'pointer-events-none opacity-40'
            }`}
          >
            <span className="text-[11px] font-semibold text-slate-500">Switch PSE:</span>
            {STANDARDS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStandardId(s.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  standardId === s.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s.name.split(' ')[0]} ({s.maxWatts}W)
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            mode === 'legacy'
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : isNonPoeSafe
              ? 'bg-sky-50 text-sky-800 ring-1 ring-sky-200'
              : isEnoughPower
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              mode === 'legacy'
                ? 'bg-amber-500'
                : isNonPoeSafe
                ? 'bg-sky-500'
                : isEnoughPower
                ? 'bg-emerald-500'
                : 'animate-pulse bg-rose-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
              {/* Left Node: Switch (PSE) */}
              <g transform="translate(24, 52)">
                <rect
                  width="156"
                  height="112"
                  rx="12"
                  fill="#eef2ff"
                  stroke="#4f46e5"
                  strokeWidth="2.2"
                />
                <text x="78" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {mode === 'poe' ? 'PoE Switch (PSE)' : 'Standard Switch'}
                </text>
                <text x="78" y="46" textAnchor="middle" className="fill-indigo-600 text-[9.5px] font-semibold">
                  {mode === 'poe' ? 'Power Sourcing Equip.' : 'Data Only'}
                </text>
                <rect x="20" y="62" width="116" height="22" rx="5" fill="#4f46e5" />
                <text x="78" y="76" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {mode === 'poe' ? `${activeStd.code} · ${activeStd.maxWatts}W` : 'No PoE Output'}
                </text>
                <text x="78" y="100" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {mode === 'poe' ? 'Test Signal → Confirm' : 'Needs Wall Socket'}
                </text>
              </g>

              {/* Cable(s) */}
              {mode === 'legacy' ? (
                <>
                  {/* Cable 1: Data Ethernet */}
                  <line x1="180" y1="92" x2="480" y2="92" stroke="#4f46e5" strokeWidth="3.5" />
                  <text x="330" y="82" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                    Cable 1: Ethernet Data Only
                  </text>

                  {/* Cable 2: Separate Wall Power Adapter */}
                  <g transform="translate(250, 146)">
                    <rect width="124" height="50" rx="8" fill="#fffbeb" stroke="#d97706" strokeWidth="2" />
                    <text x="62" y="22" textAnchor="middle" className="fill-amber-900 text-[10px] font-bold">
                      Wall Power Outlet
                    </text>
                    <text x="62" y="38" textAnchor="middle" className="fill-amber-700 text-[9px]">
                      Separate AC Adapter
                    </text>
                  </g>
                  <line
                    x1="374"
                    y1="171"
                    x2="480"
                    y2="136"
                    stroke="#d97706"
                    strokeWidth="3.5"
                    strokeDasharray="6 4"
                  />
                  <text x="428" y="172" textAnchor="middle" className="fill-amber-700 font-mono text-[9px] font-bold">
                    Cable 2: Power
                  </text>
                </>
              ) : (
                <>
                  {/* Single PoE Ethernet Cable carrying Data + Power */}
                  <line
                    x1="180"
                    y1="108"
                    x2="480"
                    y2="108"
                    stroke={
                      isNonPoeSafe
                        ? '#0284c7'
                        : isEnoughPower
                        ? '#10b981'
                        : '#e11d48'
                    }
                    strokeWidth="5"
                    className="transition-all duration-500"
                  />

                  {/* Animated Data Packet (Top of Cable) */}
                  <g
                    style={{
                      transform:
                        pulseTick === 0
                          ? 'translate(245px, 84px)'
                          : 'translate(415px, 84px)',
                      transition: 'transform 1300ms ease-in-out',
                    }}
                  >
                    <rect x="-34" y="-10" width="68" height="20" rx="10" fill="#4f46e5" />
                    <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                      DATA →
                    </text>
                  </g>

                  {/* Animated Power Bolt (Bottom of Cable, only if PoE supported & enough watts) */}
                  {activeDevice.poeSupported && isEnoughPower && (
                    <g
                      style={{
                        transform:
                          pulseTick === 0
                            ? 'translate(265px, 134px)'
                            : 'translate(395px, 134px)',
                        transition: 'transform 1300ms ease-in-out',
                      }}
                    >
                      <rect x="-42" y="-10" width="84" height="20" rx="10" fill="#f59e0b" />
                      <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                        ⚡ {activeDevice.needWatts}W →
                      </text>
                    </g>
                  )}

                  {/* Safe / Insufficient Status Label under Cable */}
                  <g transform="translate(230, 164)">
                    <rect
                      width="200"
                      height="26"
                      rx="6"
                      fill={
                        isNonPoeSafe
                          ? '#e0f2fe'
                          : isEnoughPower
                          ? '#ecfdf5'
                          : '#fff1f2'
                      }
                      stroke={
                        isNonPoeSafe
                          ? '#0284c7'
                          : isEnoughPower
                          ? '#10b981'
                          : '#e11d48'
                      }
                    />
                    <text
                      x="100"
                      y="16"
                      textAnchor="middle"
                      className={`font-mono text-[9.5px] font-bold ${
                        isNonPoeSafe
                          ? 'fill-sky-800'
                          : isEnoughPower
                          ? 'fill-emerald-800'
                          : 'fill-rose-700'
                      }`}
                    >
                      {isNonPoeSafe
                        ? 'NON-PoE: POWER BLOCKED ✓'
                        : isEnoughPower
                        ? '1 CABLE = DATA + POWER ✓'
                        : `NEED ${activeDevice.needWatts}W > MAX ${activeStd.maxWatts}W ✕`}
                    </text>
                  </g>
                </>
              )}

              {/* Right Node: Endpoint Device (PD) */}
              <g transform="translate(480, 52)">
                <rect
                  width="156"
                  height="112"
                  rx="12"
                  fill={
                    mode === 'legacy'
                      ? '#f8fafc'
                      : isNonPoeSafe
                      ? '#f0f9ff'
                      : isEnoughPower
                      ? '#ecfdf5'
                      : '#fff1f2'
                  }
                  stroke={
                    mode === 'legacy'
                      ? '#64748b'
                      : isNonPoeSafe
                      ? '#0284c7'
                      : isEnoughPower
                      ? '#10b981'
                      : '#e11d48'
                  }
                  strokeWidth="2.2"
                  className="transition-all duration-500"
                />
                <text x="78" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {activeDevice.name}
                </text>
                <text x="78" y="46" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-semibold">
                  {activeDevice.role}
                </text>
                <rect
                  x="20"
                  y="62"
                  width="116"
                  height="22"
                  rx="5"
                  fill={
                    mode === 'legacy'
                      ? '#64748b'
                      : isNonPoeSafe
                      ? '#0284c7'
                      : isEnoughPower
                      ? '#10b981'
                      : '#e11d48'
                  }
                />
                <text x="78" y="76" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {isNonPoeSafe
                    ? 'SAFE · DATA ONLY'
                    : mode === 'legacy'
                    ? `Needs ${activeDevice.needWatts}W AC`
                    : isEnoughPower
                    ? `POWERED (${activeDevice.needWatts}W) ✓`
                    : 'UNDERPOWERED ✕'}
                </text>
                <text x="78" y="100" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {activeDevice.poeSupported ? 'Powered Device (PD)' : 'No PoE Requested'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* PoE Standards Reference Strip */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {STANDARDS.map((s) => (
          <div
            key={s.id}
            onClick={() => {
              setMode('poe');
              setStandardId(s.id);
            }}
            className={`cursor-pointer rounded-xl border px-3 py-2.5 shadow-sm transition-colors ${
              mode === 'poe' && standardId === s.id
                ? 'border-indigo-400 bg-indigo-50/60'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-900">{s.code}</span>
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
                {s.maxWatts} W
              </span>
            </div>
            <div className="mt-1 text-[11px] font-medium text-slate-600">{s.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
