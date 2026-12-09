'use client';

import React, { useState, useEffect } from 'react';

type ServiceId =
  | 'files'
  | 'email'
  | 'im'
  | 'web'
  | 'db'
  | 'stream'
  | 'conf';

interface ServiceMeta {
  id: ServiceId;
  label: string;
  badge: string;
  from: 'pc' | 'mobile' | 'server' | 'cctv' | 'auth';
  to: 'printer' | 'server' | 'mobile' | 'pc';
  caption: string;
}

const SERVICES: ServiceMeta[] = [
  {
    id: 'files',
    label: 'Documents & Files',
    badge: 'DOC / PDF',
    from: 'pc',
    to: 'printer',
    caption: 'Computer sends a document over the network to a shared Printer.',
  },
  {
    id: 'email',
    label: 'Emails',
    badge: 'EMAIL',
    from: 'pc',
    to: 'server',
    caption: 'Computer exchanges emails through a central Mail Server.',
  },
  {
    id: 'im',
    label: 'Instant Messaging',
    badge: 'CHAT / IM',
    from: 'mobile',
    to: 'pc',
    caption: 'Mobile phone exchanges real-time messages with a Computer.',
  },
  {
    id: 'web',
    label: 'Websites',
    badge: 'HTTP / WEB',
    from: 'server',
    to: 'mobile',
    caption: 'Web Server delivers websites wirelessly to Mobile & Tablets.',
  },
  {
    id: 'db',
    label: 'Databases',
    badge: 'SQL / DB',
    from: 'auth',
    to: 'server',
    caption: 'Authentication device verifies credentials against a Database Server.',
  },
  {
    id: 'stream',
    label: 'Streaming',
    badge: 'A/V STREAM',
    from: 'cctv',
    to: 'pc',
    caption: 'CCTV Camera streams live video across the network to a monitor.',
  },
  {
    id: 'conf',
    label: 'Conferencing',
    badge: 'VIDEO CALL',
    from: 'pc',
    to: 'mobile',
    caption: 'Computer and Mobile devices run live audio & video conferencing.',
  },
];

const NODE_COORDS: Record<string, { x: number; y: number }> = {
  pc: { x: 105, y: 68 },
  mobile: { x: 105, y: 198 },
  auth: { x: 330, y: 42 },
  cctv: { x: 330, y: 224 },
  server: { x: 555, y: 68 },
  printer: { x: 555, y: 198 },
};

export default function NetworkDefinitionsUsesVisual() {
  const [networkOn, setNetworkOn] = useState<boolean>(true);
  const [activeService, setActiveService] = useState<ServiceId>('files');
  const [pulsePhase, setPulsePhase] = useState<number>(0); // 0 = at source, 1 = at hub, 2 = at dest

  const service = SERVICES.find((s) => s.id === activeService) ?? SERVICES[0];

  // Calm 3-hop packet animation when network is connected
  useEffect(() => {
    if (!networkOn) {
      setPulsePhase(0);
      return;
    }
    const timer = setInterval(() => {
      setPulsePhase((p) => (p + 1) % 3);
    }, 1400);
    return () => clearInterval(timer);
  }, [networkOn, activeService]);

  const fromCoord = NODE_COORDS[service.from];
  const toCoord = NODE_COORDS[service.to];
  const hubCoord = { x: 330, y: 133 };

  const packetPos =
    pulsePhase === 0 ? fromCoord : pulsePhase === 1 ? hubCoord : toCoord;

  const getCaption = (): string => {
    if (!networkOn) {
      return 'No Network: Devices are isolated—cannot share files, printers, or services.';
    }
    return service.caption;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Fundamentals
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              What a Computer Network Does
            </h3>
          </div>

          {/* Why It Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setNetworkOn(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !networkOn
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No Network (Isolated)
            </button>
            <button
              type="button"
              onClick={() => setNetworkOn(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                networkOn
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Connected Network
            </button>
          </div>
        </div>

        {/* Service / Information Selector */}
        <div
          className={`mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 transition-opacity ${
            networkOn ? 'opacity-100' : 'pointer-events-none opacity-40'
          }`}
        >
          <span className="mr-1 text-[11px] font-semibold text-slate-500">
            Exchange:
          </span>
          {SERVICES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveService(item.id);
                setPulsePhase(0);
              }}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                activeService === item.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !networkOn
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !networkOn ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {/* Medium Legend */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="font-semibold text-slate-700">
            Devices + Medium + Purpose (Exchanging Information)
          </span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-5 bg-indigo-500" />
              Wired Medium
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-sky-500" />
              Wireless Medium
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 270" className="h-auto w-full select-none">
              {/* Links between 6 Devices and Central Network Medium */}
              {[
                { id: 'pc', wired: true },
                { id: 'mobile', wired: false },
                { id: 'auth', wired: true },
                { id: 'cctv', wired: false },
                { id: 'server', wired: true },
                { id: 'printer', wired: true },
              ].map((link) => {
                const pos = NODE_COORDS[link.id];
                const isActivePath =
                  networkOn && (service.from === link.id || service.to === link.id);

                return (
                  <line
                    key={link.id}
                    x1={pos.x}
                    y1={pos.y}
                    x2={hubCoord.x}
                    y2={hubCoord.y}
                    stroke={
                      !networkOn
                        ? '#e2e8f0'
                        : isActivePath
                        ? '#10b981'
                        : link.wired
                        ? '#818cf8'
                        : '#38bdf8'
                    }
                    strokeWidth={isActivePath ? '3.5' : '2'}
                    strokeDasharray={!networkOn ? '2 6' : link.wired ? undefined : '6 4'}
                    opacity={!networkOn ? 0.35 : 1}
                    className="transition-all duration-700"
                  />
                );
              })}

              {/* Central Network Hub / Medium */}
              <g transform="translate(265, 103)">
                <rect
                  width="130"
                  height="60"
                  rx="30"
                  fill={networkOn ? '#eef2ff' : '#f8fafc'}
                  stroke={networkOn ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth="2.5"
                  strokeDasharray={networkOn ? undefined : '5 4'}
                  className="transition-all duration-700"
                />
                <text
                  x="65"
                  y="27"
                  textAnchor="middle"
                  className={`text-xs font-bold ${
                    networkOn ? 'fill-indigo-900' : 'fill-slate-400'
                  }`}
                >
                  {networkOn ? 'Network Medium' : 'No Medium'}
                </text>
                <text
                  x="65"
                  y="44"
                  textAnchor="middle"
                  className={`text-[9px] font-semibold ${
                    networkOn ? 'fill-indigo-600' : 'fill-rose-500'
                  }`}
                >
                  {networkOn ? 'Wired & Wireless' : 'Disconnected ✕'}
                </text>
              </g>

              {/* 6 Device Nodes */}
              {[
                { id: 'pc', title: 'Computers', sub: 'Wired', x: 35, y: 40 },
                { id: 'mobile', title: 'Mobile & Tablets', sub: 'Wireless', x: 35, y: 170 },
                { id: 'auth', title: 'Auth Devices', sub: 'Wired', x: 260, y: 14 },
                { id: 'cctv', title: 'CCTV Cameras', sub: 'Wireless', x: 260, y: 196 },
                { id: 'server', title: 'Servers', sub: 'Wired', x: 485, y: 40 },
                { id: 'printer', title: 'Printers', sub: 'Wired', x: 485, y: 170 },
              ].map((dev) => {
                const isParticipating =
                  networkOn && (service.from === dev.id || service.to === dev.id);

                return (
                  <g key={dev.id} transform={`translate(${dev.x}, ${dev.y})`}>
                    <rect
                      width="140"
                      height="56"
                      rx="10"
                      fill={
                        !networkOn
                          ? '#f8fafc'
                          : isParticipating
                          ? '#ecfdf5'
                          : '#ffffff'
                      }
                      stroke={
                        !networkOn
                          ? '#cbd5e1'
                          : isParticipating
                          ? '#10b981'
                          : '#64748b'
                      }
                      strokeWidth={isParticipating ? '2.5' : '1.8'}
                      className="transition-all duration-700"
                    />
                    <text
                      x="70"
                      y="25"
                      textAnchor="middle"
                      className="fill-slate-900 text-xs font-bold"
                    >
                      {dev.title}
                    </text>
                    <text
                      x="70"
                      y="42"
                      textAnchor="middle"
                      className={`text-[9px] font-semibold ${
                        !networkOn
                          ? 'fill-rose-500'
                          : isParticipating
                          ? 'fill-emerald-700'
                          : 'fill-slate-500'
                      }`}
                    >
                      {!networkOn ? 'Isolated' : dev.sub}
                    </text>
                  </g>
                );
              })}

              {/* Animated Information / Service Packet */}
              {networkOn && (
                <g
                  style={{
                    transform: `translate(${packetPos.x}px, ${packetPos.y}px)`,
                    transition: 'transform 1200ms ease-in-out',
                  }}
                >
                  <rect
                    x="-42"
                    y="-12"
                    width="84"
                    height="24"
                    rx="12"
                    fill="#4f46e5"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    className="fill-white font-mono text-[9px] font-bold"
                  >
                    {service.badge}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Compact Formula Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        {[
          { label: '1. Devices', value: 'PCs, Phones, Printers, Servers, Auth, CCTV' },
          { label: '2. Medium', value: 'Wired cables or Wireless signals' },
          { label: '3. Purpose', value: 'Exchanging information & services' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm"
          >
            <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-600">
              {item.label}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-800">
              {item.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
