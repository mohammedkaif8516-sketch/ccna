'use client';

import React, { useState, useEffect } from 'react';

type ArchTab = 'client-server' | 'mainframe' | 'p2p';

export default function NetworkArchitecturesVisual() {
  const [activeTab, setActiveTab] = useState<ArchTab>('client-server');

  // Client/Server: Single Point of Failure vs Backup Server
  const [backupServerOn, setBackupServerOn] = useState<boolean>(false);
  const [primaryDown, setPrimaryDown] = useState<boolean>(false);

  // Mainframe/Terminal: Trigger keystroke I/O -> Central Processing
  const [terminalInputActive, setTerminalInputActive] = useState<boolean>(false);

  // P2P: Fail one peer to show distributed resilience
  const [peerADown, setPeerADown] = useState<boolean>(false);

  // Calm packet animation pulse
  const [tick, setTick] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => (t + 1) % 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const handleTabChange = (tab: ArchTab) => {
    setActiveTab(tab);
    setPrimaryDown(false);
    setPeerADown(false);
    setTerminalInputActive(false);
  };

  const isCsOutage = activeTab === 'client-server' && primaryDown && !backupServerOn;
  const isCsFailover = activeTab === 'client-server' && primaryDown && backupServerOn;

  const getCaption = (): string => {
    if (activeTab === 'client-server') {
      if (isCsOutage) {
        return 'Single point of failure: Primary Server is down—clients lose access to data.';
      }
      if (isCsFailover) {
        return 'Backup Server takes over: clients stay connected despite primary server failure.';
      }
      return 'Centralized storage & security: clients request services from the central server.';
    }

    if (activeTab === 'mainframe') {
      return terminalInputActive
        ? 'Dumb Terminal sends keystrokes only; Mainframe does 100% of processing & returns screen.'
        : 'Mainframe handles all computing & storage; Terminals are input/output (I/O) only.';
    }

    return peerADown
      ? 'Peer A is offline, but Peer B and Peer C continue sharing resources directly.'
      : 'Distributed P2P: every host acts as both Client and Server simultaneously.';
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
              Network Architectures
            </h3>
          </div>

          {/* 3 Architecture Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'client-server', label: '1. Client / Server' },
                { id: 'mainframe', label: '2. Mainframe / Terminal' },
                { id: 'p2p', label: '3. Peer-to-Peer' },
              ] as { id: ArchTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Tab Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {activeTab === 'client-server' && (
            <>
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setBackupServerOn(false)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    !backupServerOn
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Single Server
                </button>
                <button
                  type="button"
                  onClick={() => setBackupServerOn(true)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    backupServerOn
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  With Backup Server
                </button>
              </div>

              <button
                type="button"
                onClick={() => setPrimaryDown((d) => !d)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-colors ${
                  primaryDown
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {primaryDown ? 'Restore Primary Server' : 'Fail Primary Server'}
              </button>
            </>
          )}

          {activeTab === 'mainframe' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTerminalInputActive((a) => !a)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-colors ${
                  terminalInputActive
                    ? 'bg-indigo-600 hover:bg-indigo-700'
                    : 'bg-slate-900 hover:bg-slate-800'
                }`}
              >
                {terminalInputActive ? 'Stop Terminal I/O' : 'Send Terminal Keystrokes'}
              </button>
              <span className="text-[11px] font-medium text-slate-500">
                Processing: 100% Mainframe · 0% Terminal
              </span>
            </div>
          )}

          {activeTab === 'p2p' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPeerADown((d) => !d)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-colors ${
                  peerADown
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {peerADown ? 'Bring Peer A Online' : 'Take Peer A Offline'}
              </button>
              <span className="text-[11px] font-medium text-slate-500">
                No central server required
              </span>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isCsOutage
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isCsFailover
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isCsOutage
                ? 'animate-pulse bg-rose-500'
                : isCsFailover
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {/* TAB 1: CLIENT / SERVER SVG */}
            {activeTab === 'client-server' && (
              <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
                {/* Links: 3 Clients -> Primary Server */}
                {[52, 125, 198].map((y, idx) => (
                  <line
                    key={idx}
                    x1="150"
                    y1={y}
                    x2="390"
                    y2="86"
                    stroke={primaryDown ? '#e11d48' : '#4f46e5'}
                    strokeWidth={primaryDown ? '2' : '2.8'}
                    strokeDasharray={primaryDown ? '6 5' : undefined}
                    className="transition-all duration-700"
                  />
                ))}

                {/* Backup Links when Backup Server is ON */}
                {backupServerOn &&
                  [52, 125, 198].map((y, idx) => (
                    <line
                      key={`b-${idx}`}
                      x1="150"
                      y1={y}
                      x2="390"
                      y2="184"
                      stroke={isCsFailover ? '#10b981' : '#cbd5e1'}
                      strokeWidth={isCsFailover ? '3' : '1.8'}
                      strokeDasharray={isCsFailover ? undefined : '4 4'}
                      className="transition-all duration-700"
                    />
                  ))}

                {/* 3 Client Nodes */}
                {[
                  { y: 24, name: 'Client 1' },
                  { y: 97, name: 'Client 2' },
                  { y: 170, name: 'Client 3' },
                ].map((c) => (
                  <g key={c.name} transform={`translate(30, ${c.y})`}>
                    <rect
                      width="120"
                      height="56"
                      rx="9"
                      fill="#f8fafc"
                      stroke={isCsOutage ? '#e11d48' : '#475569'}
                      strokeWidth="1.8"
                    />
                    <text x="60" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      {c.name}
                    </text>
                    <text
                      x="60"
                      y="42"
                      textAnchor="middle"
                      className={`text-[9px] font-semibold ${
                        isCsOutage ? 'fill-rose-600' : 'fill-indigo-600'
                      }`}
                    >
                      {isCsOutage ? 'No Data Access ✕' : 'Requests Data'}
                    </text>
                  </g>
                ))}

                {/* Primary Central Server */}
                <g transform="translate(390, 38)">
                  <rect
                    width="225"
                    height="92"
                    rx="12"
                    fill={primaryDown ? '#fff1f2' : '#eef2ff'}
                    stroke={primaryDown ? '#e11d48' : '#4f46e5'}
                    strokeWidth="2.5"
                    className="transition-all duration-700"
                  />
                  <text x="112" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Central Server (Primary)
                  </text>
                  <text x="112" y="44" textAnchor="middle" className="fill-slate-500 text-[9.5px]">
                    Central Storage · Security · Management
                  </text>
                  <rect
                    x="42"
                    y="58"
                    width="140"
                    height="20"
                    rx="5"
                    fill={primaryDown ? '#e11d48' : '#10b981'}
                  />
                  <text x="112" y="71" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    {primaryDown ? 'SERVER DOWN ✕' : 'ONLINE · SERVING'}
                  </text>
                </g>

                {/* Backup Server (Remote Location) */}
                <g
                  transform="translate(390, 146)"
                  style={{ opacity: backupServerOn ? 1 : 0.3 }}
                  className="transition-opacity duration-500"
                >
                  <rect
                    width="225"
                    height="78"
                    rx="12"
                    fill={isCsFailover ? '#ecfdf5' : '#f8fafc'}
                    stroke={isCsFailover ? '#10b981' : '#94a3b8'}
                    strokeWidth="2"
                    strokeDasharray={backupServerOn ? undefined : '5 4'}
                  />
                  <text x="112" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Backup Server (Remote)
                  </text>
                  <rect
                    x="42"
                    y="40"
                    width="140"
                    height="20"
                    rx="5"
                    fill={
                      !backupServerOn
                        ? '#94a3b8'
                        : isCsFailover
                        ? '#10b981'
                        : '#4f46e5'
                    }
                  />
                  <text x="112" y="53" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {!backupServerOn
                      ? 'NOT DEPLOYED'
                      : isCsFailover
                      ? 'ACTIVE FAILOVER ✓'
                      : 'STANDBY SYNC'}
                  </text>
                </g>

                {/* Animated Request Dot */}
                {!isCsOutage && (
                  <circle
                    cx={tick === 0 ? 225 : 340}
                    cy={isCsFailover ? (tick === 0 ? 152 : 172) : tick === 0 ? 105 : 92}
                    r="6"
                    fill={isCsFailover ? '#10b981' : '#4f46e5'}
                    className="transition-all duration-1000"
                  />
                )}
              </svg>
            )}

            {/* TAB 2: MAINFRAME / TERMINAL SVG */}
            {activeTab === 'mainframe' && (
              <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
                {/* Links from 3 Dumb Terminals -> Mainframe */}
                {[52, 122, 192].map((y, idx) => (
                  <line
                    key={idx}
                    x1="175"
                    y1={y}
                    x2="380"
                    y2="122"
                    stroke={terminalInputActive ? '#4f46e5' : '#94a3b8'}
                    strokeWidth={terminalInputActive ? '3' : '2.2'}
                    className="transition-all duration-700"
                  />
                ))}

                {/* 3 Dumb Terminals (Left) */}
                {[
                  { y: 24, name: 'Terminal 1' },
                  { y: 94, name: 'Terminal 2' },
                  { y: 164, name: 'Terminal 3' },
                ].map((t) => (
                  <g key={t.name} transform={`translate(25, ${t.y})`}>
                    <rect width="150" height="56" rx="9" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" />
                    <text x="75" y="23" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      {t.name} (Dumb)
                    </text>
                    <text x="75" y="40" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                      Keyboard + Screen · 0% CPU
                    </text>
                  </g>
                ))}

                {/* Central Mainframe Powerhouse (Right) */}
                <g transform="translate(380, 32)">
                  <rect
                    width="245"
                    height="180"
                    rx="14"
                    fill="#eef2ff"
                    stroke="#4f46e5"
                    strokeWidth="2.5"
                  />
                  <text x="122" y="28" textAnchor="middle" className="fill-indigo-950 text-xs font-bold">
                    Central Mainframe
                  </text>
                  <text x="122" y="45" textAnchor="middle" className="fill-indigo-600 text-[9.5px] font-semibold">
                    100% Computing · Processing · Storage
                  </text>

                  {/* CPU / Memory Bars */}
                  <g transform="translate(22, 64)">
                    <text x="0" y="10" className="fill-slate-600 text-[9px] font-semibold">
                      Central CPU Processing
                    </text>
                    <rect x="0" y="16" width="200" height="14" rx="4" fill="#e2e8f0" />
                    <rect
                      x="0"
                      y="16"
                      width={terminalInputActive ? '184' : '110'}
                      height="14"
                      rx="4"
                      fill="#4f46e5"
                      className="transition-all duration-1000"
                    />
                  </g>

                  <g transform="translate(22, 112)">
                    <text x="0" y="10" className="fill-slate-600 text-[9px] font-semibold">
                      Central Data Storage
                    </text>
                    <rect x="0" y="16" width="200" height="14" rx="4" fill="#e2e8f0" />
                    <rect x="0" y="16" width="160" height="14" rx="4" fill="#10b981" />
                  </g>
                </g>

                {/* Animated I/O Packet */}
                {terminalInputActive && (
                  <g
                    style={{
                      transform:
                        tick === 0
                          ? 'translate(295px, 102px)'
                          : 'translate(245px, 138px)',
                      transition: 'transform 1200ms ease-in-out',
                    }}
                  >
                    <rect
                      x="-48"
                      y="-11"
                      width="96"
                      height="22"
                      rx="6"
                      fill={tick === 0 ? '#4f46e5' : '#10b981'}
                    />
                    <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                      {tick === 0 ? 'Keystrokes →' : '← Screen Output'}
                    </text>
                  </g>
                )}
              </svg>
            )}

            {/* TAB 3: PEER-TO-PEER (P2P) SVG */}
            {activeTab === 'p2p' && (
              <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
                {/* Mesh Links between Peer A (Top), Peer B (Bottom Left), Peer C (Bottom Right) */}
                {/* A <-> B */}
                <line
                  x1="280"
                  y1="82"
                  x2="165"
                  y2="164"
                  stroke={peerADown ? '#e2e8f0' : '#4f46e5'}
                  strokeWidth="2.8"
                  strokeDasharray={peerADown ? '5 5' : undefined}
                  className="transition-all duration-700"
                />
                {/* A <-> C */}
                <line
                  x1="380"
                  y1="82"
                  x2="495"
                  y2="164"
                  stroke={peerADown ? '#e2e8f0' : '#4f46e5'}
                  strokeWidth="2.8"
                  strokeDasharray={peerADown ? '5 5' : undefined}
                  className="transition-all duration-700"
                />
                {/* B <-> C */}
                <line
                  x1="220"
                  y1="190"
                  x2="440"
                  y2="190"
                  stroke="#10b981"
                  strokeWidth="3.5"
                />

                {/* Peer A (Top Center) */}
                <g transform="translate(245, 20)">
                  <rect
                    width="170"
                    height="66"
                    rx="11"
                    fill={peerADown ? '#fff1f2' : '#eef2ff'}
                    stroke={peerADown ? '#e11d48' : '#4f46e5'}
                    strokeWidth="2.2"
                    className="transition-all duration-700"
                  />
                  <text x="85" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Peer A
                  </text>
                  <rect
                    x="22"
                    y="36"
                    width="126"
                    height="18"
                    rx="4"
                    fill={peerADown ? '#e11d48' : '#4f46e5'}
                  />
                  <text x="85" y="48" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {peerADown ? 'OFFLINE ✕' : 'CLIENT + SERVER'}
                  </text>
                </g>

                {/* Peer B (Bottom Left) */}
                <g transform="translate(50, 156)">
                  <rect width="170" height="66" rx="11" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <text x="85" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Peer B
                  </text>
                  <rect x="22" y="36" width="126" height="18" rx="4" fill="#10b981" />
                  <text x="85" y="48" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    CLIENT + SERVER
                  </text>
                </g>

                {/* Peer C (Bottom Right) */}
                <g transform="translate(440, 156)">
                  <rect width="170" height="66" rx="11" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <text x="85" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Peer C
                  </text>
                  <rect x="22" y="36" width="126" height="18" rx="4" fill="#10b981" />
                  <text x="85" y="48" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    CLIENT + SERVER
                  </text>
                </g>

                {/* Animated Direct Sharing Dot between Peer B & Peer C */}
                <circle
                  cx={tick === 0 ? 275 : 385}
                  cy="190"
                  r="6"
                  fill="#10b981"
                  className="transition-all duration-1000"
                />
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Compact Comparison Table */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3 font-semibold">Architecture</th>
                <th className="py-2 px-3 font-semibold">Processing &amp; Storage</th>
                <th className="py-2 pl-3 font-semibold">Key Trait</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr
                onClick={() => handleTabChange('client-server')}
                className={`cursor-pointer transition-colors ${
                  activeTab === 'client-server' ? 'bg-indigo-50/70 font-semibold' : 'hover:bg-slate-50'
                }`}
              >
                <td className="py-2 pr-3 text-slate-900">Client / Server</td>
                <td className="py-2 px-3 text-slate-700">Centralized on Server</td>
                <td className="py-2 pl-3 text-slate-600">Easy to manage; needs backup server</td>
              </tr>
              <tr
                onClick={() => handleTabChange('mainframe')}
                className={`cursor-pointer transition-colors ${
                  activeTab === 'mainframe' ? 'bg-indigo-50/70 font-semibold' : 'hover:bg-slate-50'
                }`}
              >
                <td className="py-2 pr-3 text-slate-900">Mainframe / Terminal</td>
                <td className="py-2 px-3 text-slate-700">100% Central Mainframe</td>
                <td className="py-2 pl-3 text-slate-600">Terminal is dumb I/O only</td>
              </tr>
              <tr
                onClick={() => handleTabChange('p2p')}
                className={`cursor-pointer transition-colors ${
                  activeTab === 'p2p' ? 'bg-indigo-50/70 font-semibold' : 'hover:bg-slate-50'
                }`}
              >
                <td className="py-2 pr-3 text-slate-900">Peer-to-Peer (P2P)</td>
                <td className="py-2 px-3 text-slate-700">Distributed across hosts</td>
                <td className="py-2 pl-3 text-slate-600">Every host is Client + Server</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
