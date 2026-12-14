'use client';

import React, { useState } from 'react';

type PortMode = 'l2' | 'l3';

export default function MlsRoutingPortConversionVisual() {
  const [ipRoutingEnabled, setIpRoutingEnabled] = useState<boolean>(false);
  const [portMode, setPortMode] = useState<PortMode>('l2');
  const [lastAction, setLastAction] = useState<'none' | 'reset'>('none');

  const handleResetInterface = () => {
    setPortMode('l2');
    setLastAction('reset');
  };

  const isL3Port = portMode === 'l3';

  const getCaption = (): string => {
    if (lastAction === 'reset') {
      return 'Interface Reset ("default interface f0/0"): clears custom port settings back to factory defaults (L2 switchport mode).';
    }
    if (!ipRoutingEnabled && isL3Port) {
      return 'Port f0/0 is a routed L3 port (192.168.1.1), but global "ip routing" is still OFF—inter-VLAN/L3 routing on the MLS remains disabled by default.';
    }
    if (ipRoutingEnabled && isL3Port) {
      return 'Global "ip routing" is ON and f0/0 is converted via "no switchport" into a routed L3 port carrying IP 192.168.1.1/24.';
    }
    if (ipRoutingEnabled && !isL3Port) {
      return 'Global "ip routing" is ON, while f0/0 remains a Layer 2 switchport (frames/VLANs); use "no switchport" to make it a routed port.';
    }
    return 'Default MLS state: "ip routing" is disabled and f0/0 is a Layer 2 switchport.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              MLS · Port Modes
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              MLS Routing, L2/L3 Port Conversion &amp; Interface Reset
            </h3>
          </div>

          <span
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
              ipRoutingEnabled
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            ip routing: {ipRoutingEnabled ? 'ENABLED ✓' : 'DISABLED (Default)'}
          </span>
        </div>

        {/* Interactive Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLastAction('none');
                setIpRoutingEnabled((v) => !v);
              }}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                ipRoutingEnabled
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {ipRoutingEnabled ? 'ip routing (ON)' : 'Enable ip routing'}
            </button>

            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setLastAction('none');
                  setPortMode('l2');
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  !isL3Port
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                L2 (switchport)
              </button>
              <button
                type="button"
                onClick={() => {
                  setLastAction('none');
                  setPortMode('l3');
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  isL3Port
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                L3 (no switchport)
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetInterface}
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-mono text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100"
          >
            default interface f0/0
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            lastAction === 'reset'
              ? 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
              : ipRoutingEnabled && isL3Port
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              lastAction === 'reset'
                ? 'bg-indigo-500'
                : ipRoutingEnabled && isL3Port
                ? 'bg-emerald-500'
                : 'bg-amber-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: MLS Control Plane + Interface f0/0 Mode */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[560px]">
            <svg viewBox="0 0 660 215" className="h-auto w-full select-none">
              {/* MLS Chassis */}
              <g transform="translate(24, 24)">
                <rect width="276" height="164" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                <text x="138" y="26" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  Multilayer Switch (MLS)
                </text>

                {/* Global Routing Engine Pill */}
                <rect
                  x="20"
                  y="42"
                  width="236"
                  height="42"
                  rx="8"
                  fill={ipRoutingEnabled ? '#064e3b' : '#1e293b'}
                  stroke={ipRoutingEnabled ? '#10b981' : '#475569'}
                  strokeWidth="1.6"
                />
                <text x="138" y="60" textAnchor="middle" className="fill-slate-300 font-mono text-[9px]">
                  Global Control Plane
                </text>
                <text
                  x="138"
                  y="75"
                  textAnchor="middle"
                  className={`font-mono text-[10px] font-bold ${
                    ipRoutingEnabled ? 'fill-emerald-400' : 'fill-amber-300'
                  }`}
                >
                  {ipRoutingEnabled ? 'ip routing: ACTIVE ✓' : 'ip routing: OFF (Default)'}
                </text>

                {/* Interface f0/0 Status Box */}
                <rect
                  x="20"
                  y="98"
                  width="236"
                  height="48"
                  rx="8"
                  fill={isL3Port ? '#312e81' : '#1e293b'}
                  stroke={isL3Port ? '#818cf8' : '#64748b'}
                  strokeWidth="1.6"
                />
                <text x="138" y="117" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  Port f0/0: {isL3Port ? 'Routed L3 Port' : 'Switchport L2'}
                </text>
                <text x="138" y="135" textAnchor="middle" className="fill-indigo-200 font-mono text-[9px]">
                  {isL3Port ? 'IP: 192.168.1.1 /24' : 'VLAN / Frame Mode'}
                </text>
              </g>

              {/* Connector */}
              <line
                x1="300"
                y1="106"
                x2="374"
                y2="106"
                stroke={isL3Port ? '#4f46e5' : '#64748b'}
                strokeWidth="3.5"
              />
              <polygon
                points="378,106 369,101 369,111"
                fill={isL3Port ? '#4f46e5' : '#64748b'}
              />

              {/* Attached Peer / Segment Box */}
              <g transform="translate(378, 48)">
                <rect
                  width="258"
                  height="116"
                  rx="12"
                  fill={isL3Port ? '#eef2ff' : '#f8fafc'}
                  stroke={isL3Port ? '#4f46e5' : '#94a3b8'}
                  strokeWidth="2.2"
                />
                <text x="129" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {isL3Port ? 'Routed Point-to-Point Link' : 'Layer 2 Switched Segment'}
                </text>
                <text x="129" y="52" textAnchor="middle" className="fill-indigo-700 font-mono text-[10px] font-bold">
                  {isL3Port ? '192.168.1.0/24 L3 Subnet' : 'Single VLAN / Broadcast Domain'}
                </text>
                <text x="129" y="76" textAnchor="middle" className="fill-slate-600 text-[9.5px]">
                  {isL3Port
                    ? 'no switchport → ip address configured'
                    : 'switchport → no switchport IP'}
                </text>
                <text x="129" y="98" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                  Reset anytime: default interface f0/0
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Cisco IOS CLI Reference */}
      <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
            <span>MLS Routing &amp; L2 ↔ L3 Port</span>
            <span>Global + Interface</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="font-bold text-emerald-400">(conf)# ip routing</div>
            <div className="text-indigo-300">(conf)# interface f0/0</div>
            <div className="font-bold text-amber-300">(conf-if)# no switchport</div>
            <div>(conf-if)# ip address 192.168.1.1 255.255.255.0</div>
            <div className="text-slate-400">! Back to L2: (conf-if)# switchport</div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
            <span>Interface Reset to Defaults</span>
            <span>Single or Range</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="font-bold text-emerald-400">(conf)# default interface f0/0</div>
            <div className="mt-2 text-indigo-300">
              (conf)# default interface range f0/0-3, f2/1-2
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
