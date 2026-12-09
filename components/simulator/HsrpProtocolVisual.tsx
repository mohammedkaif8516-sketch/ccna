'use client';

import React, { useState, useEffect } from 'react';

type TabId = 'election' | 'load-balance';
type RouterRole = 'Active' | 'Standby' | 'Listening' | 'Down';

interface RouterNode {
  id: 'R1' | 'R2' | 'R3';
  ip: string;
  ipNum: number;
  prio: number;
  down: boolean;
}

export default function HsrpProtocolVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('election');

  // Tab 1: Election & Failover (3 routers in HSRP Group 10)
  const [r1Prio, setR1Prio] = useState<number>(110);
  const [r2Prio, setR2Prio] = useState<number>(100);
  const [r3Prio, setR3Prio] = useState<number>(100);
  const [r1Down, setR1Down] = useState<boolean>(false);
  const [holddown, setHolddown] = useState<number>(0); // 0 = stable, 10..1 = counting down

  // Tab 2: Load Balancing (Single Group vs Multi-Group)
  const [loadBalanceOn, setLoadBalanceOn] = useState<boolean>(true);
  const [packetTick, setPacketTick] = useState<number>(0);

  // Calm packet animation pulse
  useEffect(() => {
    const timer = setInterval(() => {
      setPacketTick((t) => (t + 1) % 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  // Holddown countdown when R1 fails
  useEffect(() => {
    if (holddown <= 0) return;
    const timer = setTimeout(() => {
      setHolddown((h) => Math.max(0, h - 2));
    }, 600);
    return () => clearTimeout(timer);
  }, [holddown]);

  const handleFailR1 = () => {
    if (!r1Down) {
      setR1Down(true);
      setHolddown(10);
    } else {
      setR1Down(false);
      setHolddown(0);
    }
  };

  // Compute live HSRP roles (Highest Priority, then Highest IP)
  const routers: RouterNode[] = [
    { id: 'R1', ip: '192.168.1.100', ipNum: 100, prio: r1Prio, down: r1Down && holddown === 0 },
    { id: 'R2', ip: '192.168.1.200', ipNum: 200, prio: r2Prio, down: false },
    { id: 'R3', ip: '192.168.1.50', ipNum: 50, prio: r3Prio, down: false },
  ];

  const sortedUp = [...routers]
    .filter((r) => !r.down)
    .sort((a, b) => (b.prio !== a.prio ? b.prio - a.prio : b.ipNum - a.ipNum));

  const getRole = (id: 'R1' | 'R2' | 'R3'): RouterRole => {
    if (id === 'R1' && r1Down) return 'Down';
    const idx = sortedUp.findIndex((r) => r.id === id);
    if (idx === 0) return 'Active';
    if (idx === 1) return 'Standby';
    return 'Listening';
  };

  const activeRouterId = sortedUp[0]?.id ?? 'R2';

  const getCaption = (): string => {
    if (activeTab === 'load-balance') {
      return loadBalanceOn
        ? 'Load Balancing: R1 is Active for Group 10 (1.150); R2 is Active for Group 20 (2.150).'
        : 'Single Group: R1 handles all traffic while R2 sits completely idle as Standby.';
    }
    if (r1Down && holddown > 0) {
      return `R1 stopped sending 3s Hellos—Holddown timer expiring (${holddown}s left)...`;
    }
    if (r1Down && holddown === 0) {
      return `Holddown expired! ${activeRouterId} takes over Active role for VIP 192.168.1.150.`;
    }
    if (r1Prio === r2Prio && r1Prio >= r3Prio) {
      return 'Priority tie! R2 (1.200) beats R1 (1.100) via Highest IP address.';
    }
    return `${activeRouterId} wins Active role (Highest Priority); 3rd router enters Listening state.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              FHRP · Cisco
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              HSRP Election, Roles &amp; Load Balancing
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('election')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'election'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Election &amp; Failover
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('load-balance')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'load-balance'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Load Balancing
            </button>
          </div>
        </div>

        {/* Tab-Specific Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {activeTab === 'election' ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-500">Presets:</span>
                <button
                  type="button"
                  onClick={() => {
                    setR1Down(false);
                    setHolddown(0);
                    setR1Prio(110);
                    setR2Prio(100);
                    setR3Prio(100);
                  }}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  R1 Priority 110
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setR1Down(false);
                    setHolddown(0);
                    setR1Prio(100);
                    setR2Prio(100);
                    setR3Prio(100);
                  }}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Tie Priority (100)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setR1Down(false);
                    setHolddown(0);
                    setR1Prio(100);
                    setR2Prio(100);
                    setR3Prio(120);
                  }}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  R3 Priority 120
                </button>
              </div>

              <button
                type="button"
                onClick={handleFailR1}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-colors ${
                  r1Down
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {r1Down ? 'Restore R1' : 'Fail R1 (10s Holddown)'}
              </button>
            </>
          ) : (
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setLoadBalanceOn(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  !loadBalanceOn
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Single Group (R2 Idle)
              </button>
              <button
                type="button"
                onClick={() => setLoadBalanceOn(true)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  loadBalanceOn
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Multi-Group Load Balancing
              </button>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            r1Down && holddown > 0 && activeTab === 'election'
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : activeTab === 'load-balance' && !loadBalanceOn
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              r1Down && holddown > 0 && activeTab === 'election'
                ? 'animate-pulse bg-amber-500'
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
            {activeTab === 'election' ? (
              /* TAB 1: ELECTION, ROLES & HOLDDOWN FAILOVER SVG */
              <svg viewBox="0 0 660 275" className="h-auto w-full select-none">
                {/* HSRP Group 10 Virtual Boundary */}
                <rect
                  x="275"
                  y="14"
                  width="215"
                  height="246"
                  rx="14"
                  fill="#f8fafc"
                  stroke="#6366f1"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />
                <rect x="305" y="4" width="155" height="20" rx="5" fill="#4f46e5" />
                <text x="382" y="17" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  HSRP 10 · VIP 192.168.1.150
                </text>

                {/* Clients -> Switch */}
                <line x1="120" y1="138" x2="175" y2="138" stroke="#64748b" strokeWidth="2.5" />

                {/* Switch -> R1, R2, R3 */}
                {[
                  { id: 'R1' as const, y: 62 },
                  { id: 'R2' as const, y: 138 },
                  { id: 'R3' as const, y: 214 },
                ].map((r) => {
                  const role = getRole(r.id);
                  const isAct = role === 'Active';
                  const isDown = role === 'Down';
                  return (
                    <g key={r.id}>
                      <line
                        x1="245"
                        y1="138"
                        x2="295"
                        y2={r.y}
                        stroke={isDown ? '#e11d48' : isAct ? '#10b981' : '#cbd5e1'}
                        strokeWidth={isAct ? '3.5' : '2'}
                        strokeDasharray={isDown ? '5 4' : undefined}
                        className="transition-all duration-700"
                      />
                      <line
                        x1="470"
                        y1={r.y}
                        x2="545"
                        y2="138"
                        stroke={isDown ? '#e11d48' : isAct ? '#10b981' : '#cbd5e1'}
                        strokeWidth={isAct ? '3.5' : '2'}
                        strokeDasharray={isDown ? '5 4' : undefined}
                        className="transition-all duration-700"
                      />
                    </g>
                  );
                })}

                {/* Client Node */}
                <g transform="translate(20, 102)">
                  <rect width="100" height="72" rx="10" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
                  <text x="50" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Clients
                  </text>
                  <text x="50" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                    GW: .1.150
                  </text>
                  <text x="50" y="57" textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
                    DNS: 8.8.8.8
                  </text>
                </g>

                {/* Switch */}
                <g transform="translate(175, 112)">
                  <rect width="70" height="52" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="35" y="30" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
                    Switch
                  </text>
                </g>

                {/* 3 Router Nodes (R1, R2, R3) */}
                {routers.map((r, i) => {
                  const yPos = i === 0 ? 34 : i === 1 ? 110 : 186;
                  const role = getRole(r.id);
                  const badgeColor =
                    role === 'Active'
                      ? '#10b981'
                      : role === 'Standby'
                      ? '#f59e0b'
                      : role === 'Down'
                      ? '#e11d48'
                      : '#64748b';
                  const bgColor =
                    role === 'Active'
                      ? '#ecfdf5'
                      : role === 'Down'
                      ? '#fff1f2'
                      : '#ffffff';

                  return (
                    <g key={r.id} transform={`translate(295, ${yPos})`}>
                      <rect
                        width="175"
                        height="56"
                        rx="9"
                        fill={bgColor}
                        stroke={badgeColor}
                        strokeWidth={role === 'Active' ? '2.5' : '1.8'}
                        className="transition-all duration-700"
                      />
                      <text x="12" y="22" className="fill-slate-900 text-xs font-bold">
                        {r.id}
                      </text>
                      <text x="38" y="22" className="fill-slate-500 font-mono text-[9px]">
                        {r.ip}
                      </text>
                      <text x="12" y="42" className="fill-slate-600 font-mono text-[10px]">
                        Prio: {r.prio}
                      </text>
                      <rect x="88" y="30" width="76" height="18" rx="4" fill={badgeColor} />
                      <text x="126" y="42" textAnchor="middle" className="fill-white text-[9px] font-bold">
                        {role.toUpperCase()}
                      </text>
                    </g>
                  );
                })}

                {/* Internet / ISP */}
                <g transform="translate(545, 104)">
                  <rect width="95" height="68" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="47" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Internet
                  </text>
                  <text x="47" y="48" textAnchor="middle" className="fill-indigo-600 text-[9px] font-semibold">
                    ISP1 / ISP2
                  </text>
                </g>

                {/* Animated Traffic Dot along Active Router Path */}
                {holddown === 0 && (
                  <circle
                    cx={packetTick === 0 ? 270 : 508}
                    cy={
                      activeRouterId === 'R1'
                        ? 98
                        : activeRouterId === 'R2'
                        ? 138
                        : 178
                    }
                    r="6"
                    fill="#10b981"
                    className="transition-all duration-1000"
                  />
                )}
              </svg>
            ) : (
              /* TAB 2: HSRP LOAD BALANCING SVG (GROUP 10 + GROUP 20) */
              <svg viewBox="0 0 660 265" className="h-auto w-full select-none">
                {/* Clients -> Switch */}
                <line x1="140" y1="68" x2="215" y2="122" stroke="#4f46e5" strokeWidth="2.5" />
                <line x1="140" y1="196" x2="215" y2="142" stroke="#0284c7" strokeWidth="2.5" />

                {/* Switch -> R1 (Top) */}
                <line x1="285" y1="120" x2="365" y2="72" stroke="#10b981" strokeWidth="3.5" />
                {/* Switch -> R2 (Bottom) */}
                <line
                  x1="285"
                  y1="144"
                  x2="365"
                  y2="192"
                  stroke={loadBalanceOn ? '#0284c7' : '#cbd5e1'}
                  strokeWidth={loadBalanceOn ? '3.5' : '2'}
                  strokeDasharray={loadBalanceOn ? undefined : '5 4'}
                  className="transition-all duration-700"
                />

                {/* Routers -> Internet */}
                <line x1="515" y1="72" x2="565" y2="118" stroke="#10b981" strokeWidth="3" />
                <line
                  x1="515"
                  y1="192"
                  x2="565"
                  y2="146"
                  stroke={loadBalanceOn ? '#0284c7' : '#cbd5e1'}
                  strokeWidth={loadBalanceOn ? '3' : '2'}
                  className="transition-all duration-700"
                />

                {/* VLAN 10 / Group 10 Clients */}
                <g transform="translate(20, 36)">
                  <rect width="120" height="64" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="60" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Subnet 1 Clients
                  </text>
                  <text x="60" y="43" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-semibold">
                    GW: 1.150 (Grp 10)
                  </text>
                </g>

                {/* VLAN 20 / Group 20 Clients */}
                <g transform="translate(20, 164)">
                  <rect width="120" height="64" rx="10" fill="#f0f9ff" stroke="#0284c7" strokeWidth="2" />
                  <text x="60" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Subnet 2 Clients
                  </text>
                  <text x="60" y="43" textAnchor="middle" className="fill-sky-700 font-mono text-[9px] font-semibold">
                    GW: {loadBalanceOn ? '2.150 (Grp 20)' : '1.150 (Grp 10)'}
                  </text>
                </g>

                {/* Switch */}
                <g transform="translate(215, 106)">
                  <rect width="70" height="52" rx="8" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
                  <text x="35" y="30" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
                    Switch
                  </text>
                </g>

                {/* R1 */}
                <g transform="translate(365, 32)">
                  <rect width="150" height="82" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <text x="75" y="22" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R1 (1.100 / 2.100)
                  </text>
                  <rect x="12" y="32" width="126" height="18" rx="4" fill="#10b981" />
                  <text x="75" y="44" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    HSRP 10: ACTIVE (110)
                  </text>
                  <rect
                    x="12"
                    y="55"
                    width="126"
                    height="18"
                    rx="4"
                    fill={loadBalanceOn ? '#f59e0b' : '#e2e8f0'}
                  />
                  <text
                    x="75"
                    y="67"
                    textAnchor="middle"
                    className={`text-[9px] font-bold ${loadBalanceOn ? 'fill-white' : 'fill-slate-500'}`}
                  >
                    {loadBalanceOn ? 'HSRP 20: STANDBY (100)' : 'No Group 20'}
                  </text>
                </g>

                {/* R2 */}
                <g transform="translate(365, 150)">
                  <rect
                    width="150"
                    height="82"
                    rx="10"
                    fill={loadBalanceOn ? '#f0f9ff' : '#f8fafc'}
                    stroke={loadBalanceOn ? '#0284c7' : '#94a3b8'}
                    strokeWidth="2.2"
                    className="transition-all duration-700"
                  />
                  <text x="75" y="22" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R2 (1.200 / 2.200)
                  </text>
                  <rect x="12" y="32" width="126" height="18" rx="4" fill="#f59e0b" />
                  <text x="75" y="44" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    HSRP 10: STANDBY (100)
                  </text>
                  <rect
                    x="12"
                    y="55"
                    width="126"
                    height="18"
                    rx="4"
                    fill={loadBalanceOn ? '#0284c7' : '#e2e8f0'}
                  />
                  <text
                    x="75"
                    y="67"
                    textAnchor="middle"
                    className={`text-[9px] font-bold ${loadBalanceOn ? 'fill-white' : 'fill-slate-500'}`}
                  >
                    {loadBalanceOn ? 'HSRP 20: ACTIVE (110)' : 'IDLE / UNUSED'}
                  </text>
                </g>

                {/* Internet */}
                <g transform="translate(565, 98)">
                  <rect width="78" height="68" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="39" y="38" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Internet
                  </text>
                </g>

                {/* Traffic Dot 1 (Group 10 -> R1) */}
                <circle
                  cx={packetTick === 0 ? 320 : 540}
                  cy={packetTick === 0 ? 96 : 95}
                  r="6"
                  fill="#10b981"
                  className="transition-all duration-1000"
                />

                {/* Traffic Dot 2 (Group 20 -> R2 when Load Balancing is ON) */}
                {loadBalanceOn && (
                  <circle
                    cx={packetTick === 0 ? 320 : 540}
                    cy={packetTick === 0 ? 168 : 169}
                    r="6"
                    fill="#0284c7"
                    className="transition-all duration-1000"
                  />
                )}
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Compact HSRP Protocol Specs Strip */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Group Range', value: '0–255 (up to 16/router)' },
          { label: 'Hello / Holddown', value: '3 sec / 10 sec' },
          { label: 'Transport', value: 'UDP 1985 · 224.0.0.2' },
          { label: 'Default Priority', value: '100 (Highest wins)' },
        ].map((spec) => (
          <div
            key={spec.label}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm"
          >
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {spec.label}
            </div>
            <div className="mt-0.5 font-mono text-xs font-bold text-slate-800">
              {spec.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
