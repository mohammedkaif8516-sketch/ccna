'use client';

import React, { useState, useEffect } from 'react';

type FhrpProtocol = 'hsrp' | 'vrrp' | 'glbp';

interface ProtocolMeta {
  name: string;
  full: string;
  vendor: string;
  activeCount: string;
  useCase: string;
}

const PROTOCOL_INFO: Record<FhrpProtocol, ProtocolMeta> = {
  hsrp: {
    name: 'HSRP',
    full: 'Hot Standby Router Protocol',
    vendor: 'Cisco Proprietary',
    activeCount: '1 Active + 1 Standby',
    useCase: 'Enterprise LAN Failover',
  },
  vrrp: {
    name: 'VRRP',
    full: 'Virtual Router Redundancy Protocol',
    vendor: 'Open Standard',
    activeCount: '1 Master + 1 Backup',
    useCase: 'Multi-Vendor LAN Failover',
  },
  glbp: {
    name: 'GLBP',
    full: 'Gateway Load Balancing Protocol',
    vendor: 'Cisco Proprietary',
    activeCount: 'Multiple Active Routers',
    useCase: 'Data Centres (Load Balancing)',
  },
};

export default function FhrpProtocolsVisual() {
  const [fhrpEnabled, setFhrpEnabled] = useState<boolean>(true);
  const [protocol, setProtocol] = useState<FhrpProtocol>('hsrp');
  const [r1Down, setR1Down] = useState<boolean>(false);
  const [packetTick, setPacketTick] = useState<number>(0);

  // Slow, calm packet pulse for live traffic flow
  useEffect(() => {
    const timer = setInterval(() => {
      setPacketTick((t) => (t + 1) % 2);
    }, 1600);
    return () => clearInterval(timer);
  }, []);

  const handleModeToggle = (enabled: boolean) => {
    setFhrpEnabled(enabled);
    setR1Down(false);
  };

  const isOutage = !fhrpEnabled && r1Down;
  const isGlbpActive = fhrpEnabled && protocol === 'glbp' && !r1Down;
  const isFailoverActive = fhrpEnabled && r1Down;

  const getR1Role = (): string => {
    if (r1Down) return 'DOWN ✕';
    if (!fhrpEnabled) return 'ONLY GATEWAY';
    if (protocol === 'hsrp') return 'ACTIVE';
    if (protocol === 'vrrp') return 'MASTER';
    return 'ACTIVE #1';
  };

  const getR2Role = (): string => {
    if (!fhrpEnabled) return 'NOT CONFIGURED';
    if (r1Down) {
      if (protocol === 'vrrp') return 'MASTER (FAILOVER)';
      return 'ACTIVE (FAILOVER)';
    }
    if (protocol === 'hsrp') return 'STANDBY';
    if (protocol === 'vrrp') return 'BACKUP';
    return 'ACTIVE #2';
  };

  const getCaption = (): string => {
    if (!fhrpEnabled) {
      return r1Down
        ? 'Downtime! Single gateway R1 failed—all clients lose Internet access.'
        : 'No FHRP: Clients point to R1 only. Click "Fail R1" to test resilience.';
    }
    if (r1Down) {
      return `${PROTOCOL_INFO[protocol].name} Failover: R1 failed, R2 takes over Virtual Gateway seamlessly.`;
    }
    if (protocol === 'glbp') {
      return 'GLBP: Both R1 and R2 forward client traffic simultaneously (load balancing).';
    }
    return `${PROTOCOL_INFO[protocol].name}: Traffic flows via R1; R2 waits as standby for instant failover.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Top Control Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              FHRP
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              First Hop Redundancy Protocols
            </h3>
          </div>

          {/* Why It Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeToggle(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !fhrpEnabled
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No FHRP
            </button>
            <button
              type="button"
              onClick={() => handleModeToggle(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                fhrpEnabled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With FHRP
            </button>
          </div>
        </div>

        {/* Protocol Tabs & Failover Trigger */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div
            className={`flex flex-wrap items-center gap-1.5 transition-opacity ${
              fhrpEnabled ? 'opacity-100' : 'pointer-events-none opacity-40'
            }`}
          >
            {(['hsrp', 'vrrp', 'glbp'] as FhrpProtocol[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setProtocol(p);
                  setR1Down(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase transition-colors ${
                  protocol === p
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setR1Down((d) => !d)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-colors ${
              r1Down
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {r1Down ? 'Restore Primary R1' : 'Simulate R1 Failure'}
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isOutage
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isFailoverActive
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isOutage
                ? 'animate-pulse bg-rose-500'
                : isFailoverActive
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Topology Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 270" className="h-auto w-full select-none">
              {/* Links: Clients -> Switch -> R1 & R2 -> Internet */}
              {/* PC-1 -> Switch */}
              <line x1="125" y1="80" x2="195" y2="130" stroke="#64748b" strokeWidth="2.5" />
              {/* PC-2 -> Switch */}
              <line x1="125" y1="190" x2="195" y2="140" stroke="#64748b" strokeWidth="2.5" />

              {/* Switch -> R1 (Primary) */}
              <line
                x1="275"
                y1="120"
                x2="365"
                y2="72"
                stroke={r1Down ? '#e11d48' : '#10b981'}
                strokeWidth={r1Down ? '2.5' : '3.5'}
                strokeDasharray={r1Down ? '6 5' : undefined}
                className="transition-all duration-1000"
              />
              {/* R1 -> Internet */}
              <line
                x1="485"
                y1="72"
                x2="555"
                y2="122"
                stroke={r1Down ? '#e11d48' : '#10b981'}
                strokeWidth={r1Down ? '2.5' : '3.5'}
                strokeDasharray={r1Down ? '6 5' : undefined}
                className="transition-all duration-1000"
              />

              {/* Switch -> R2 (Secondary) */}
              <line
                x1="275"
                y1="150"
                x2="365"
                y2="198"
                stroke={
                  !fhrpEnabled
                    ? '#e2e8f0'
                    : isFailoverActive || isGlbpActive
                    ? '#10b981'
                    : '#94a3b8'
                }
                strokeWidth={isFailoverActive || isGlbpActive ? '3.5' : '2.5'}
                strokeDasharray={!fhrpEnabled ? '4 4' : undefined}
                className="transition-all duration-1000"
              />
              {/* R2 -> Internet */}
              <line
                x1="485"
                y1="198"
                x2="555"
                y2="148"
                stroke={
                  !fhrpEnabled
                    ? '#e2e8f0'
                    : isFailoverActive || isGlbpActive
                    ? '#10b981'
                    : '#94a3b8'
                }
                strokeWidth={isFailoverActive || isGlbpActive ? '3.5' : '2.5'}
                strokeDasharray={!fhrpEnabled ? '4 4' : undefined}
                className="transition-all duration-1000"
              />

              {/* Virtual Gateway Group Outline when FHRP is ON */}
              {fhrpEnabled && (
                <g>
                  <rect
                    x="352"
                    y="22"
                    width="146"
                    height="226"
                    rx="14"
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                  />
                  <rect x="372" y="12" width="106" height="18" rx="4" fill="#4f46e5" />
                  <text x="425" y="24" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    Virtual GW: 10.0.0.1
                  </text>
                </g>
              )}

              {/* PC-1 */}
              <g transform="translate(25, 52)">
                <rect width="100" height="54" rx="8" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" />
                <text x="50" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Client 1
                </text>
                <text x="50" y="40" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  GW: 10.0.0.1
                </text>
              </g>

              {/* PC-2 */}
              <g transform="translate(25, 162)">
                <rect width="100" height="54" rx="8" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" />
                <text x="50" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Client 2
                </text>
                <text x="50" y="40" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  GW: 10.0.0.1
                </text>
              </g>

              {/* Access Switch */}
              <g transform="translate(195, 108)">
                <rect width="80" height="54" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                <text x="40" y="31" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Switch
                </text>
              </g>

              {/* Primary Gateway R1 */}
              <g transform="translate(365, 42)">
                <rect
                  width="120"
                  height="64"
                  rx="10"
                  fill={r1Down ? '#fff1f2' : '#ecfdf5'}
                  stroke={r1Down ? '#e11d48' : '#10b981'}
                  strokeWidth="2.2"
                  className="transition-all duration-700"
                />
                <text x="60" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R1 (Primary)
                </text>
                <rect
                  x="16"
                  y="36"
                  width="88"
                  height="18"
                  rx="4"
                  fill={r1Down ? '#e11d48' : '#10b981'}
                />
                <text x="60" y="48" textAnchor="middle" className="fill-white text-[9px] font-bold">
                  {getR1Role()}
                </text>
              </g>

              {/* Secondary Gateway R2 */}
              <g
                transform="translate(365, 164)"
                style={{ opacity: fhrpEnabled ? 1 : 0.35 }}
                className="transition-opacity duration-500"
              >
                <rect
                  width="120"
                  height="64"
                  rx="10"
                  fill={
                    isFailoverActive
                      ? '#fffbeb'
                      : isGlbpActive
                      ? '#ecfdf5'
                      : '#f8fafc'
                  }
                  stroke={
                    isFailoverActive
                      ? '#d97706'
                      : isGlbpActive
                      ? '#10b981'
                      : '#64748b'
                  }
                  strokeWidth="2.2"
                  className="transition-all duration-700"
                />
                <text x="60" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R2 (Secondary)
                </text>
                <rect
                  x="10"
                  y="36"
                  width="100"
                  height="18"
                  rx="4"
                  fill={
                    isFailoverActive
                      ? '#d97706'
                      : isGlbpActive
                      ? '#10b981'
                      : '#64748b'
                  }
                />
                <text x="60" y="48" textAnchor="middle" className="fill-white text-[8px] font-bold">
                  {getR2Role()}
                </text>
              </g>

              {/* Internet / WAN */}
              <g transform="translate(555, 102)">
                <rect
                  width="85"
                  height="66"
                  rx="12"
                  fill={isOutage ? '#fff1f2' : '#eef2ff'}
                  stroke={isOutage ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2"
                  className="transition-all duration-700"
                />
                <text x="42" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Internet
                </text>
                <text
                  x="42"
                  y="48"
                  textAnchor="middle"
                  className={`text-[9px] font-bold ${
                    isOutage ? 'fill-rose-600' : 'fill-emerald-600'
                  }`}
                >
                  {isOutage ? 'UNREACHABLE' : 'ONLINE ✓'}
                </text>
              </g>

              {/* Animated Traffic Dots (Top Path via R1) */}
              {!r1Down && (
                <circle
                  cx={packetTick === 0 ? 310 : 520}
                  cy={packetTick === 0 ? 100 : 97}
                  r="6"
                  fill="#10b981"
                  className="transition-all duration-1000"
                />
              )}

              {/* Animated Traffic Dots (Bottom Path via R2 on Failover or GLBP) */}
              {(isFailoverActive || isGlbpActive) && (
                <circle
                  cx={packetTick === 0 ? 310 : 520}
                  cy={packetTick === 0 ? 170 : 173}
                  r="6"
                  fill={isFailoverActive ? '#d97706' : '#4f46e5'}
                  className="transition-all duration-1000"
                />
              )}

              {/* Outage Indicator */}
              {isOutage && (
                <g transform="translate(312, 92)">
                  <circle cx="0" cy="0" r="11" fill="#e11d48" />
                  <text x="0" y="4" textAnchor="middle" className="fill-white text-xs font-bold">
                    ✕
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* 3 Cisco-Supported FHRPs Comparison Table */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-3 font-semibold">Protocol</th>
                <th className="py-2 px-3 font-semibold">Standard</th>
                <th className="py-2 px-3 font-semibold">Active Routers</th>
                <th className="py-2 pl-3 font-semibold">Primary Use</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(['hsrp', 'vrrp', 'glbp'] as FhrpProtocol[]).map((key) => {
                const item = PROTOCOL_INFO[key];
                const isSelected = fhrpEnabled && protocol === key;
                return (
                  <tr
                    key={key}
                    onClick={() => {
                      setFhrpEnabled(true);
                      setProtocol(key);
                      setR1Down(false);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-indigo-50/70 font-semibold' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2 pr-3 text-slate-900">
                      {item.name}{' '}
                      <span className="font-normal text-slate-500">({item.full})</span>
                    </td>
                    <td className="py-2 px-3 text-slate-700">{item.vendor}</td>
                    <td className="py-2 px-3 text-indigo-700">{item.activeCount}</td>
                    <td className="py-2 pl-3 text-slate-600">{item.useCase}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
