'use client';

import React, { useState, useEffect } from 'react';

type MainTab = 'scale' | 'vpn';
type NetworkTypeId = 'pan' | 'lan' | 'can' | 'man' | 'wan' | 'san';
type VpnMode = 'site-to-site' | 'remote-access';

interface NetworkTypeMeta {
  id: NetworkTypeId;
  code: string;
  name: string;
  scope: string;
  ownership: string;
  examples: string;
  caption: string;
}

const NETWORK_TYPES: NetworkTypeMeta[] = [
  {
    id: 'pan',
    code: 'PAN',
    name: 'Personal Area Network',
    scope: '1 Room / Home',
    ownership: 'Personal (Technically a LAN)',
    examples: 'Home Wi-Fi, Phone + Laptop',
    caption: 'PAN: Personal home network connecting your own devices (technically a LAN).',
  },
  {
    id: 'lan',
    code: 'LAN',
    name: 'Local Area Network',
    scope: '1 Building / Office',
    ownership: 'Private · Local Admin',
    examples: 'Office building, Home, Campus',
    caption: 'LAN: High-speed private network inside a small geographical area.',
  },
  {
    id: 'can',
    code: 'CAN',
    name: 'Campus Area Network',
    scope: 'Multiple Buildings',
    ownership: 'Private · Organization',
    examples: 'University or Corporate Campus',
    caption: 'CAN: Connects multiple LANs across buildings inside one campus.',
  },
  {
    id: 'man',
    code: 'MAN',
    name: 'Metropolitan Area Network',
    scope: 'Entire City',
    ownership: 'Public · City ISP',
    examples: 'ACT Fibernet, Hathway',
    caption: 'MAN: Public broadband network spanning across a whole city.',
  },
  {
    id: 'wan',
    code: 'WAN',
    name: 'Wide Area Network',
    scope: 'Country / Global',
    ownership: 'ISP / Telecom',
    examples: 'Jio, Airtel, Vi (Internet)',
    caption: 'WAN: Collection of LANs across a large geographical area—the Internet.',
  },
  {
    id: 'san',
    code: 'SAN',
    name: 'Storage Area Network',
    scope: 'Data Center',
    ownership: 'Private · Dedicated',
    examples: 'Data Center Storage Arrays',
    caption: 'SAN: High-speed, low-loss dedicated network solely for storing & accessing data.',
  },
];

export default function TypesOfNetworksVisual() {
  const [activeTab, setActiveTab] = useState<MainTab>('scale');
  const [selectedNet, setSelectedNet] = useState<NetworkTypeId>('lan');

  // VPN tab state ("Why It Exists": Public Internet vs Encrypted Tunnel)
  const [vpnEnabled, setVpnEnabled] = useState<boolean>(true);
  const [vpnMode, setVpnMode] = useState<VpnMode>('site-to-site');
  const [packetTick, setPacketTick] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPacketTick((t) => (t + 1) % 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const currentNet =
    NETWORK_TYPES.find((n) => n.id === selectedNet) ?? NETWORK_TYPES[1];

  const getCaption = (): string => {
    if (activeTab === 'scale') {
      return currentNet.caption;
    }
    if (!vpnEnabled) {
      return 'Without VPN: Private data travels exposed across the public Internet with real IP.';
    }
    return vpnMode === 'site-to-site'
      ? 'Site-to-Site VPN: Encrypted tunnel links Branch Office to HQ over the Internet.'
      : 'Remote Access (SSL) VPN: Secures a remote user to HQ and masks original IP.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Top Control Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Fundamentals
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Types of Networks &amp; VPN Tunnels
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('scale')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'scale'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Network Scope (PAN–WAN, SAN)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vpn')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'vpn'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              VPN Tunnel
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {activeTab === 'scale' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {NETWORK_TYPES.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedNet(n.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selectedNet === n.id
                      ? n.id === 'san'
                        ? 'bg-amber-600 text-white'
                        : 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {n.code}
                </button>
              ))}
            </div>
          ) : (
            <>
              {/* Why VPN Exists Toggle */}
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setVpnEnabled(false)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    !vpnEnabled
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Public Internet Only
                </button>
                <button
                  type="button"
                  onClick={() => setVpnEnabled(true)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    vpnEnabled
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  With VPN Tunnel
                </button>
              </div>

              {/* VPN Type Selector */}
              <div
                className={`flex items-center gap-1.5 transition-opacity ${
                  vpnEnabled ? 'opacity-100' : 'pointer-events-none opacity-40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setVpnMode('site-to-site')}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    vpnMode === 'site-to-site'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Site-to-Site
                </button>
                <button
                  type="button"
                  onClick={() => setVpnMode('remote-access')}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    vpnMode === 'remote-access'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Remote Access (SSL)
                </button>
              </div>
            </>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            activeTab === 'vpn' && !vpnEnabled
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : activeTab === 'vpn' && vpnEnabled
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              activeTab === 'vpn' && !vpnEnabled
                ? 'animate-pulse bg-rose-500'
                : activeTab === 'vpn' && vpnEnabled
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {activeTab === 'scale' ? (
              /* TAB 1: GEOGRAPHIC SCOPE & SAN VISUALIZER */
              <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
                {/* WAN Outer Ring */}
                <rect
                  x="16"
                  y="14"
                  width="428"
                  height="222"
                  rx="16"
                  fill={selectedNet === 'wan' ? '#eef2ff' : '#f8fafc'}
                  stroke={selectedNet === 'wan' ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={selectedNet === 'wan' ? '2.5' : '1.5'}
                  onClick={() => setSelectedNet('wan')}
                  className="cursor-pointer transition-all duration-500"
                />
                <text
                  x="30"
                  y="34"
                  className={`text-[10px] font-bold ${
                    selectedNet === 'wan' ? 'fill-indigo-700' : 'fill-slate-400'
                  }`}
                >
                  WAN · Global / ISP (Jio, Airtel, Vi)
                </text>

                {/* MAN Ring */}
                <rect
                  x="34"
                  y="44"
                  width="392"
                  height="178"
                  rx="14"
                  fill={selectedNet === 'man' ? '#eef2ff' : '#ffffff'}
                  stroke={selectedNet === 'man' ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={selectedNet === 'man' ? '2.5' : '1.5'}
                  onClick={() => setSelectedNet('man')}
                  className="cursor-pointer transition-all duration-500"
                />
                <text
                  x="48"
                  y="64"
                  className={`text-[10px] font-bold ${
                    selectedNet === 'man' ? 'fill-indigo-700' : 'fill-slate-400'
                  }`}
                >
                  MAN · City-Wide (ACT Fibernet, Hathway)
                </text>

                {/* CAN Ring */}
                <rect
                  x="52"
                  y="74"
                  width="356"
                  height="134"
                  rx="12"
                  fill={selectedNet === 'can' ? '#eef2ff' : '#f8fafc'}
                  stroke={selectedNet === 'can' ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={selectedNet === 'can' ? '2.5' : '1.5'}
                  onClick={() => setSelectedNet('can')}
                  className="cursor-pointer transition-all duration-500"
                />
                <text
                  x="66"
                  y="94"
                  className={`text-[10px] font-bold ${
                    selectedNet === 'can' ? 'fill-indigo-700' : 'fill-slate-400'
                  }`}
                >
                  CAN · Multi-Building Campus
                </text>

                {/* LAN Box (Left inside CAN) */}
                <g
                  transform="translate(70, 108)"
                  onClick={() => setSelectedNet('lan')}
                  className="cursor-pointer"
                >
                  <rect
                    width="155"
                    height="84"
                    rx="10"
                    fill={selectedNet === 'lan' ? '#ecfdf5' : '#ffffff'}
                    stroke={selectedNet === 'lan' ? '#10b981' : '#94a3b8'}
                    strokeWidth={selectedNet === 'lan' ? '2.5' : '1.5'}
                    className="transition-all duration-500"
                  />
                  <text x="77" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    LAN
                  </text>
                  <text x="77" y="48" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    Private Office Building
                  </text>
                  <text x="77" y="66" textAnchor="middle" className="fill-emerald-700 text-[9px] font-semibold">
                    High Speed · Local Admin
                  </text>
                </g>

                {/* PAN Box (Right inside CAN) */}
                <g
                  transform="translate(242, 108)"
                  onClick={() => setSelectedNet('pan')}
                  className="cursor-pointer"
                >
                  <rect
                    width="148"
                    height="84"
                    rx="10"
                    fill={selectedNet === 'pan' ? '#ecfdf5' : '#ffffff'}
                    stroke={selectedNet === 'pan' ? '#10b981' : '#94a3b8'}
                    strokeWidth={selectedNet === 'pan' ? '2.5' : '1.5'}
                    className="transition-all duration-500"
                  />
                  <text x="74" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    PAN
                  </text>
                  <text x="74" y="48" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    Personal Home Network
                  </text>
                  <text x="74" y="66" textAnchor="middle" className="fill-indigo-600 text-[9px] font-semibold">
                    (Technically a LAN)
                  </text>
                </g>

                {/* Dedicated SAN Card (Right Side) */}
                <g
                  transform="translate(464, 14)"
                  onClick={() => setSelectedNet('san')}
                  className="cursor-pointer"
                >
                  <rect
                    width="180"
                    height="222"
                    rx="14"
                    fill={selectedNet === 'san' ? '#fffbeb' : '#f8fafc'}
                    stroke={selectedNet === 'san' ? '#d97706' : '#cbd5e1'}
                    strokeWidth={selectedNet === 'san' ? '2.5' : '1.5'}
                    className="transition-all duration-500"
                  />
                  <text
                    x="90"
                    y="38"
                    textAnchor="middle"
                    className={`text-xs font-bold ${
                      selectedNet === 'san' ? 'fill-amber-900' : 'fill-slate-700'
                    }`}
                  >
                    SAN (Specialized)
                  </text>
                  <text x="90" y="56" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    Data Center Storage
                  </text>

                  {/* Storage Array Blocks */}
                  {[0, 1, 2].map((row) => (
                    <g key={row} transform={`translate(24, ${74 + row * 36})`}>
                      <rect
                        width="132"
                        height="26"
                        rx="5"
                        fill="#ffffff"
                        stroke={selectedNet === 'san' ? '#f59e0b' : '#cbd5e1'}
                      />
                      <circle
                        cx="16"
                        cy="13"
                        r="4"
                        fill={selectedNet === 'san' ? '#10b981' : '#94a3b8'}
                      />
                      <text x="30" y="16" className="fill-slate-700 font-mono text-[9px] font-semibold">
                        Storage Array #{row + 1}
                      </text>
                    </g>
                  ))}

                  <text x="90" y="198" textAnchor="middle" className="fill-amber-700 text-[9px] font-bold">
                    High Speed · Low Loss
                  </text>
                  <text x="90" y="212" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    Single Purpose: Storage
                  </text>
                </g>
              </svg>
            ) : (
              /* TAB 2: VPN TUNNEL OVER PUBLIC INTERNET SVG */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                {/* Public Internet Cloud Backdrop */}
                <rect
                  x="205"
                  y="34"
                  width="250"
                  height="156"
                  rx="22"
                  fill={vpnEnabled ? '#f8fafc' : '#fff1f2'}
                  stroke={vpnEnabled ? '#94a3b8' : '#e11d48'}
                  strokeWidth="2"
                  strokeDasharray="6 4"
                  className="transition-all duration-700"
                />
                <text
                  x="330"
                  y="58"
                  textAnchor="middle"
                  className={`text-[10px] font-bold uppercase tracking-wide ${
                    vpnEnabled ? 'fill-slate-500' : 'fill-rose-600'
                  }`}
                >
                  Public Domain (Internet)
                </text>

                {/* Encrypted Virtual Tunnel Pipe when VPN is ON */}
                {vpnEnabled ? (
                  <g>
                    <rect
                      x="170"
                      y="92"
                      width="320"
                      height="42"
                      rx="21"
                      fill="#ecfdf5"
                      stroke="#10b981"
                      strokeWidth="2.5"
                    />
                    <text
                      x="330"
                      y="152"
                      textAnchor="middle"
                      className="fill-emerald-700 text-[9.5px] font-bold"
                    >
                      Encrypted Virtual Tunnel · IP Masked
                    </text>
                  </g>
                ) : (
                  <g>
                    <line
                      x1="170"
                      y1="113"
                      x2="490"
                      y2="113"
                      stroke="#e11d48"
                      strokeWidth="3"
                      strokeDasharray="6 5"
                    />
                    <text
                      x="330"
                      y="152"
                      textAnchor="middle"
                      className="fill-rose-600 text-[9.5px] font-bold"
                    >
                      Unencrypted · Real IP Exposed ✕
                    </text>
                  </g>
                )}

                {/* Left Endpoint (Branch Office or Remote User) */}
                <g transform="translate(24, 68)">
                  <rect width="146" height="90" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="73" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    {vpnMode === 'site-to-site' ? 'Branch Office' : 'Remote User PC'}
                  </text>
                  <text x="73" y="48" textAnchor="middle" className="fill-indigo-600 font-mono text-[9px]">
                    {vpnMode === 'site-to-site' ? 'Site-to-Site GW' : 'SSL VPN Client'}
                  </text>
                  <rect x="20" y="60" width="106" height="18" rx="4" fill="#4f46e5" />
                  <text x="73" y="72" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {vpnEnabled ? 'IP: Masked ✓' : 'IP: 203.0.113.5'}
                  </text>
                </g>

                {/* Right Endpoint (HQ Office Network) */}
                <g transform="translate(490, 68)">
                  <rect width="146" height="90" rx="12" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                  <text x="73" y="30" textAnchor="middle" className="fill-emerald-950 text-xs font-bold">
                    Main (HQ) Office
                  </text>
                  <text x="73" y="48" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px]">
                    Private LAN
                  </text>
                  <rect x="20" y="60" width="106" height="18" rx="4" fill="#10b981" />
                  <text x="73" y="72" textAnchor="middle" className="fill-white text-[8.5px] font-bold">
                    Internal Servers
                  </text>
                </g>

                {/* Animated Private Packet */}
                <g
                  style={{
                    transform:
                      packetTick === 0
                        ? 'translate(260px, 113px)'
                        : 'translate(400px, 113px)',
                    transition: 'transform 1300ms ease-in-out',
                  }}
                >
                  <rect
                    x="-46"
                    y="-12"
                    width="92"
                    height="24"
                    rx="12"
                    fill={vpnEnabled ? '#10b981' : '#e11d48'}
                  />
                  <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {vpnEnabled ? 'Encrypted 🔒' : 'Plain Data !'}
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Compact Quick-Spec Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Selected Type
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            {activeTab === 'scale'
              ? `${currentNet.code} — ${currentNet.name}`
              : vpnMode === 'site-to-site'
              ? 'Site-to-Site VPN'
              : 'Remote Access / SSL VPN'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Scope &amp; Ownership
          </div>
          <div className="mt-0.5 text-xs font-semibold text-indigo-700">
            {activeTab === 'scale'
              ? `${currentNet.scope} · ${currentNet.ownership}`
              : 'Private tunnel over Public Internet'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Examples
          </div>
          <div className="mt-0.5 text-xs font-semibold text-slate-700">
            {activeTab === 'scale'
              ? currentNet.examples
              : 'Branch-to-HQ, Work-from-Home, IP Masking'}
          </div>
        </div>
      </div>
    </div>
  );
}
