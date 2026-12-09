'use client';

import React, { useState, useEffect, useCallback } from 'react';

type RoleMode = 'client-server' | 'peer-to-peer';
type TrafficPhase = 'idle' | 'request' | 'response';

export default function HostDevicesVisual() {
  const [hasIp, setHasIp] = useState<boolean>(true);
  const [roleMode, setRoleMode] = useState<RoleMode>('client-server');
  const [phase, setPhase] = useState<TrafficPhase>('idle');
  const [peerInitiator, setPeerInitiator] = useState<'A' | 'B'>('A');

  const triggerExchange = useCallback((initiator: 'A' | 'B' = 'A') => {
    setPeerInitiator(initiator);
    setPhase('request');
  }, []);

  const handleIpToggle = (assigned: boolean) => {
    setHasIp(assigned);
    setPhase('idle');
  };

  const handleRoleChange = (next: RoleMode) => {
    setRoleMode(next);
    setPhase('idle');
    setPeerInitiator('A');
  };

  useEffect(() => {
    if (phase === 'idle') return;
    if (!hasIp) {
      const timer = setTimeout(() => setPhase('idle'), 1400);
      return () => clearTimeout(timer);
    }
    if (phase === 'request') {
      const timer = setTimeout(() => setPhase('response'), 1400);
      return () => clearTimeout(timer);
    }
    if (phase === 'response') {
      const timer = setTimeout(() => setPhase('idle'), 1600);
      return () => clearTimeout(timer);
    }
  }, [phase, hasIp]);

  const getCaption = (): string => {
    if (!hasIp) {
      return phase === 'request'
        ? 'Blocked: Without an assigned IP address, a device cannot send or receive traffic.'
        : 'No IP Assigned: Devices are not active hosts and cannot communicate.';
    }
    if (roleMode === 'client-server') {
      if (phase === 'request') return 'Client (192.168.1.10) requests a service from Server (192.168.1.50).';
      if (phase === 'response') return 'Server (192.168.1.50) provides the requested service back to Client.';
      return 'Client-Server: Client requests services; dedicated Server provides them.';
    }
    if (phase === 'request') {
      return peerInitiator === 'A'
        ? 'Peer A requests a file from Peer B (acting as Client).'
        : 'Peer B requests a file from Peer A (acting as Client).';
    }
    if (phase === 'response') {
      return peerInitiator === 'A'
        ? 'Peer B provides the file back to Peer A (acting as Server).'
        : 'Peer A provides the file back to Peer B (acting as Server).';
    }
    return 'Peer-to-Peer: Each host can both request and provide services.';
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
              Host Devices: Client, Server &amp; Peer
            </h3>
          </div>

          {/* Why IP Matters Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleIpToggle(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !hasIp
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No IP Address
            </button>
            <button
              type="button"
              onClick={() => handleIpToggle(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                hasIp
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Assigned IP (Host)
            </button>
          </div>
        </div>

        {/* Role Mode Selector & Traffic Triggers */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleRoleChange('client-server')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                roleMode === 'client-server'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Client → Server
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('peer-to-peer')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                roleMode === 'peer-to-peer'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Peer ↔ Peer
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {roleMode === 'client-server' ? (
              <button
                type="button"
                onClick={() => triggerExchange('A')}
                disabled={phase !== 'idle'}
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
              >
                Send Request
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => triggerExchange('A')}
                  disabled={phase !== 'idle'}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
                >
                  Peer A → B
                </button>
                <button
                  type="button"
                  onClick={() => triggerExchange('B')}
                  disabled={phase !== 'idle'}
                  className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700 disabled:opacity-50"
                >
                  Peer B → A
                </button>
              </>
            )}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !hasIp
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : phase === 'response'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !hasIp
                ? 'bg-rose-500'
                : phase === 'response'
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
            <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
              {/* Network Link */}
              <line
                x1="210"
                y1="110"
                x2="450"
                y2="110"
                stroke={
                  !hasIp
                    ? '#e11d48'
                    : phase === 'response'
                    ? '#10b981'
                    : phase === 'request'
                    ? '#4f46e5'
                    : '#94a3b8'
                }
                strokeWidth="3.5"
                strokeDasharray={!hasIp ? '6 5' : undefined}
                className="transition-all duration-700"
              />

              {/* Left Host Node (Client or Peer A) */}
              <g transform="translate(30, 48)">
                <rect
                  width="180"
                  height="124"
                  rx="12"
                  fill={!hasIp ? '#fff1f2' : '#eef2ff'}
                  stroke={!hasIp ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.2"
                  className="transition-all duration-700"
                />
                <text x="90" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {roleMode === 'client-server' ? 'Client (Computer)' : 'Peer A (Laptop)'}
                </text>
                <text
                  x="90"
                  y="48"
                  textAnchor="middle"
                  className={`font-mono text-[10px] font-semibold ${
                    hasIp ? 'fill-indigo-700' : 'fill-rose-600'
                  }`}
                >
                  {hasIp ? 'IP: 192.168.1.10' : 'IP: None ✕'}
                </text>

                <rect
                  x="24"
                  y="64"
                  width="132"
                  height="22"
                  rx="5"
                  fill={
                    !hasIp
                      ? '#e11d48'
                      : roleMode === 'client-server'
                      ? '#4f46e5'
                      : '#0284c7'
                  }
                />
                <text x="90" y="78" textAnchor="middle" className="fill-white text-[9px] font-bold">
                  {!hasIp
                    ? 'NOT A HOST'
                    : roleMode === 'client-server'
                    ? 'REQUESTS SERVICES'
                    : 'REQUESTS & PROVIDES'}
                </text>

                <text x="90" y="106" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {roleMode === 'peer-to-peer' && phase !== 'idle'
                    ? peerInitiator === 'A'
                      ? 'Current: Client'
                      : 'Current: Server'
                    : 'Host Role'}
                </text>
              </g>

              {/* Right Host Node (Server or Peer B) */}
              <g transform="translate(450, 48)">
                <rect
                  width="180"
                  height="124"
                  rx="12"
                  fill={
                    !hasIp
                      ? '#fff1f2'
                      : roleMode === 'client-server'
                      ? '#ecfdf5'
                      : '#f0f9ff'
                  }
                  stroke={
                    !hasIp
                      ? '#e11d48'
                      : roleMode === 'client-server'
                      ? '#10b981'
                      : '#0284c7'
                  }
                  strokeWidth="2.2"
                  className="transition-all duration-700"
                />
                <text x="90" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {roleMode === 'client-server' ? 'Server' : 'Peer B (Desktop)'}
                </text>
                <text
                  x="90"
                  y="48"
                  textAnchor="middle"
                  className={`font-mono text-[10px] font-semibold ${
                    hasIp ? 'fill-emerald-700' : 'fill-rose-600'
                  }`}
                >
                  {hasIp ? 'IP: 192.168.1.50' : 'IP: None ✕'}
                </text>

                <rect
                  x="24"
                  y="64"
                  width="132"
                  height="22"
                  rx="5"
                  fill={
                    !hasIp
                      ? '#e11d48'
                      : roleMode === 'client-server'
                      ? '#10b981'
                      : '#0284c7'
                  }
                />
                <text x="90" y="78" textAnchor="middle" className="fill-white text-[9px] font-bold">
                  {!hasIp
                    ? 'NOT A HOST'
                    : roleMode === 'client-server'
                    ? 'PROVIDES SERVICES'
                    : 'REQUESTS & PROVIDES'}
                </text>

                <text x="90" y="106" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {roleMode === 'peer-to-peer' && phase !== 'idle'
                    ? peerInitiator === 'B'
                      ? 'Current: Client'
                      : 'Current: Server'
                    : 'Host Role'}
                </text>
              </g>

              {/* Animated Traffic Packet */}
              {phase !== 'idle' && (
                <g
                  style={{
                    transform: !hasIp
                      ? 'translate(260px, 82px)'
                      : phase === 'request'
                      ? peerInitiator === 'A'
                        ? 'translate(390px, 82px)'
                        : 'translate(270px, 82px)'
                      : peerInitiator === 'A'
                      ? 'translate(270px, 122px)'
                      : 'translate(390px, 122px)',
                    transition: 'transform 1250ms ease-in-out, opacity 500ms',
                    opacity: !hasIp ? 0.5 : 1,
                  }}
                >
                  <rect
                    x="-48"
                    y="-11"
                    width="96"
                    height="22"
                    rx="6"
                    fill={
                      !hasIp
                        ? '#e11d48'
                        : phase === 'request'
                        ? '#4f46e5'
                        : '#10b981'
                    }
                  />
                  <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {!hasIp
                      ? 'NO IP ✕'
                      : phase === 'request'
                      ? peerInitiator === 'A'
                        ? 'Request →'
                        : '← Request'
                      : peerInitiator === 'A'
                      ? '← Service'
                      : 'Service →'}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Host Device Examples Strip */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { name: 'Computers', ip: '192.168.1.10', role: 'Client / Peer' },
          { name: 'Printers', ip: '192.168.1.25', role: 'Network Host' },
          { name: 'Servers', ip: '192.168.1.50', role: 'Service Provider' },
          { name: 'IoT Devices', ip: '192.168.1.88', role: 'Smart Host' },
        ].map((item) => (
          <div
            key={item.name}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm"
          >
            <div className="text-xs font-bold text-slate-900">{item.name}</div>
            <div className="mt-0.5 font-mono text-[10px] text-indigo-600">
              {hasIp ? item.ip : 'No IP'}
            </div>
            <div className="text-[10px] text-slate-500">{item.role}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
