'use client';

import React, { useState } from 'react';

type ViewMode = 'no-ports' | 'with-ports';
type ProtoId = 'tcp' | 'udp' | 'icmp' | 'igmp';
type PortPresetId = 'http' | 'mysql' | 'rdp' | 'ephemeral';

interface ProtocolItem {
  id: ProtoId;
  name: string;
  num: number;
  hasPorts: boolean;
  role: string;
}

interface PortPreset {
  id: PortPresetId;
  label: string;
  port: number;
  proto: 'TCP' | 'UDP';
  category: 'Well-Known' | 'Registered' | 'Ephemeral';
  range: string;
  service: string;
}

const PROTOCOLS: ProtocolItem[] = [
  { id: 'tcp', name: 'TCP', num: 6, hasPorts: true, role: 'Reliable L4 Transport' },
  { id: 'udp', name: 'UDP', num: 17, hasPorts: true, role: 'Fast L4 Transport' },
  { id: 'icmp', name: 'ICMP', num: 1, hasPorts: false, role: 'Ping / Diagnostics' },
  { id: 'igmp', name: 'IGMP', num: 2, hasPorts: false, role: 'Multicast Groups' },
];

const PORT_PRESETS: PortPreset[] = [
  {
    id: 'http',
    label: 'HTTP (80)',
    port: 80,
    proto: 'TCP',
    category: 'Well-Known',
    range: '0 – 1023',
    service: 'Web Server',
  },
  {
    id: 'mysql',
    label: 'MySQL (3306)',
    port: 3306,
    proto: 'TCP',
    category: 'Registered',
    range: '1024 – 49151',
    service: 'Database',
  },
  {
    id: 'rdp',
    label: 'RDP (3389)',
    port: 3389,
    proto: 'TCP',
    category: 'Registered',
    range: '1024 – 49151',
    service: 'Remote Desktop',
  },
  {
    id: 'ephemeral',
    label: 'Client (54321)',
    port: 54321,
    proto: 'TCP',
    category: 'Ephemeral',
    range: '49152 – 65535',
    service: 'Dynamic Client Port',
  },
];

function classifyPort(port: number): {
  category: 'Well-Known' | 'Registered' | 'Ephemeral';
  range: string;
  color: 'indigo' | 'emerald' | 'amber';
} {
  if (port <= 1023) {
    return { category: 'Well-Known', range: '0 – 1023', color: 'indigo' };
  }
  if (port <= 49151) {
    return { category: 'Registered', range: '1024 – 49151', color: 'emerald' };
  }
  return { category: 'Ephemeral', range: '49152 – 65535', color: 'amber' };
}

export default function ProtocolNumbersPortRangesVisual() {
  const [viewMode, setViewMode] = useState<ViewMode>('with-ports');
  const [selectedProto, setSelectedProto] = useState<ProtoId>('tcp');
  const [portValue, setPortValue] = useState<number>(80);

  const activeProto = PROTOCOLS.find((p) => p.id === selectedProto) ?? PROTOCOLS[0];
  const portInfo = classifyPort(portValue);

  const getCaption = (): string => {
    if (viewMode === 'no-ports') {
      return 'Without Ports: IP delivers to the server, but the OS cannot tell if traffic belongs to HTTP, MySQL, or RDP!';
    }
    if (!activeProto.hasPorts) {
      return `Protocol ${activeProto.num} (${activeProto.name}): identified in the IP header—does not use L4 port numbers.`;
    }
    return `IP Protocol ${activeProto.num} (${activeProto.name}) + Port ${portValue} (${portInfo.category}: ${portInfo.range}) routes directly to the app.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Layer 3 / 4 IDs
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Protocol Numbers &amp; 16-Bit Port Ranges
            </h3>
          </div>

          {/* Why Ports Exist Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode('no-ports')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'no-ports'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              IP Only (No Ports)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('with-ports')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'with-ports'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Protocol + Port
            </button>
          </div>
        </div>

        {/* Protocol Number & Port Presets */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 transition-opacity ${
            viewMode === 'with-ports' ? 'opacity-100' : 'pointer-events-none opacity-40'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Protocol #:</span>
            {PROTOCOLS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProto(p.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  selectedProto === p.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.name} ({p.num})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Port:</span>
            {PORT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSelectedProto('tcp');
                  setPortValue(preset.port);
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  activeProto.hasPorts && portValue === preset.port
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            viewMode === 'no-ports'
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              viewMode === 'no-ports' ? 'animate-pulse bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Packet Demultiplexing (IP -> Protocol # -> Port # -> App) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
              {/* Incoming Packet (Left) */}
              <g transform="translate(20, 62)">
                <rect width="146" height="110" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                <text x="73" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Incoming Packet
                </text>
                <rect x="12" y="34" width="122" height="24" rx="5" fill="#4f46e5" />
                <text x="73" y="49" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  L3 Proto: {viewMode === 'no-ports' ? 'None' : `${activeProto.num} (${activeProto.name})`}
                </text>
                <rect
                  x="12"
                  y="66"
                  width="122"
                  height="24"
                  rx="5"
                  fill={
                    viewMode === 'no-ports'
                      ? '#e11d48'
                      : activeProto.hasPorts
                      ? '#10b981'
                      : '#64748b'
                  }
                />
                <text x="73" y="81" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {viewMode === 'no-ports'
                    ? 'Port: MISSING ✕'
                    : activeProto.hasPorts
                    ? `L4 Port: ${portValue}`
                    : 'No L4 Port Used'}
                </text>
              </g>

              {/* Wire: Packet -> Server OS Demux */}
              <line
                x1="166"
                y1="117"
                x2="256"
                y2="117"
                stroke={viewMode === 'no-ports' ? '#e11d48' : '#4f46e5'}
                strokeWidth="3.5"
              />

              {/* Server OS Protocol & Port Demultiplexer (Center) */}
              <g transform="translate(256, 52)">
                <rect
                  width="148"
                  height="130"
                  rx="12"
                  fill={viewMode === 'no-ports' ? '#fff1f2' : '#f8fafc'}
                  stroke={viewMode === 'no-ports' ? '#e11d48' : '#64748b'}
                  strokeWidth="2.2"
                />
                <text x="74" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Server OS Stack
                </text>
                <text x="74" y="44" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  IP: 192.168.10.5
                </text>

                <rect
                  x="14"
                  y="58"
                  width="120"
                  height="24"
                  rx="5"
                  fill={viewMode === 'no-ports' ? '#ffe4e6' : '#eef2ff'}
                  stroke={viewMode === 'no-ports' ? '#e11d48' : '#4f46e5'}
                />
                <text
                  x="74"
                  y="73"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${
                    viewMode === 'no-ports' ? 'fill-rose-700' : 'fill-indigo-800'
                  }`}
                >
                  {viewMode === 'no-ports'
                    ? 'WHICH APP? ?'
                    : `Proto #${activeProto.num} → ${activeProto.name}`}
                </text>

                <rect
                  x="14"
                  y="90"
                  width="120"
                  height="24"
                  rx="5"
                  fill={
                    viewMode === 'no-ports'
                      ? '#e11d48'
                      : activeProto.hasPorts
                      ? '#10b981'
                      : '#64748b'
                  }
                />
                <text x="74" y="105" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {viewMode === 'no-ports'
                    ? 'AMBIGUOUS ✕'
                    : activeProto.hasPorts
                    ? `${portInfo.category} Port ✓`
                    : 'OS Kernel Handled'}
                </text>
              </g>

              {/* 3 Application Service Doors (Right) */}
              {[
                { name: 'HTTP Web', port: 80, y: 20, match: portValue <= 1023 },
                { name: 'MySQL / RDP', port: 3306, y: 92, match: portValue >= 1024 && portValue <= 49151 },
                { name: 'Dynamic App', port: 54321, y: 164, match: portValue >= 49152 },
              ].map((svc) => {
                const isTarget = viewMode === 'with-ports' && activeProto.hasPorts && svc.match;
                return (
                  <g key={svc.name}>
                    <line
                      x1="404"
                      y1="117"
                      x2="486"
                      y2={svc.y + 26}
                      stroke={
                        viewMode === 'no-ports'
                          ? '#fda4af'
                          : isTarget
                          ? '#10b981'
                          : '#cbd5e1'
                      }
                      strokeWidth={isTarget ? '3.5' : '1.8'}
                      strokeDasharray={isTarget ? undefined : '5 4'}
                      className="transition-all duration-500"
                    />
                    <g transform={`translate(486, ${svc.y})`}>
                      <rect
                        width="154"
                        height="52"
                        rx="9"
                        fill={isTarget ? '#ecfdf5' : '#f8fafc'}
                        stroke={isTarget ? '#10b981' : '#cbd5e1'}
                        strokeWidth={isTarget ? '2.2' : '1.5'}
                        className="transition-all duration-500"
                      />
                      <text x="12" y="21" className="fill-slate-900 text-[11px] font-bold">
                        {svc.name}
                      </text>
                      <text
                        x="12"
                        y="39"
                        className={`font-mono text-[9px] font-semibold ${
                          isTarget ? 'fill-emerald-700' : 'fill-slate-400'
                        }`}
                      >
                        {isTarget
                          ? `Matched Port ${portValue} ✓`
                          : svc.port === 80
                          ? '0 – 1023 (Well-Known)'
                          : svc.port === 3306
                          ? '1024 – 49151 (Reg.)'
                          : '49152 – 65535 (Eph.)'}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Interactive 16-Bit Port Range Slider (0 – 65535) */}
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-700">16-Bit Port Slider:</span>
              <input
                type="range"
                min={0}
                max={65535}
                value={portValue}
                onChange={(e) => {
                  setViewMode('with-ports');
                  setSelectedProto('tcp');
                  setPortValue(Number(e.target.value));
                }}
                className="h-1.5 w-44 cursor-pointer accent-indigo-600"
              />
              <span className="rounded bg-slate-900 px-2 py-0.5 font-mono font-bold text-white">
                Port {portValue}
              </span>
            </div>

            <span
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
                portInfo.color === 'indigo'
                  ? 'bg-indigo-100 text-indigo-800'
                  : portInfo.color === 'emerald'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              {portInfo.category} ({portInfo.range})
            </span>
          </div>
        </div>
      </div>

      {/* Compact Protocol Numbers & Port Ranges Summary */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="font-mono text-xs font-bold text-indigo-800">0 – 1023</div>
          <div className="text-xs font-bold text-slate-900">Well-Known Ports</div>
          <div className="text-[10.5px] text-slate-500">e.g. HTTP = 80</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="font-mono text-xs font-bold text-emerald-800">1024 – 49151</div>
          <div className="text-xs font-bold text-slate-900">Registered Ports</div>
          <div className="text-[10.5px] text-slate-500">e.g. MySQL = 3306, RDP = 3389</div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="font-mono text-xs font-bold text-amber-800">49152 – 65535</div>
          <div className="text-xs font-bold text-slate-900">Ephemeral Ports</div>
          <div className="text-[10.5px] text-slate-500">Dynamically assigned client ports</div>
        </div>
      </div>
    </div>
  );
}
