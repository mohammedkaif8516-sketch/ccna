'use client';

import React, { useState } from 'react';

type DevicePlatform = 'mls' | 'router';
type ActivePool = 'vlan10' | 'vlan20';
type VerifyTab = 'sh-pool' | 'sh-binding' | 'sh-conflict' | 'matching-rules';

interface PoolSpec {
  id: ActivePool;
  poolName: string;
  vlanId: number;
  dept: string;
  network: string;
  mask: string;
  gateway: string;
  excludeEnd: string;
  firstLeasedIp: string;
  secondLeasedIp: string;
  mlsInt: string;
  routerInt: string;
  dns: string;
}

const POOLS: Record<ActivePool, PoolSpec> = {
  vlan10: {
    id: 'vlan10',
    poolName: 'VLAN10_HR',
    vlanId: 10,
    dept: 'HR',
    network: '192.168.10.0',
    mask: '255.255.255.0',
    gateway: '192.168.10.1',
    excludeEnd: '192.168.10.10',
    firstLeasedIp: '192.168.10.11',
    secondLeasedIp: '192.168.10.12',
    mlsInt: 'Vlan10 (SVI)',
    routerInt: 'Gi0/0.10',
    dns: '8.8.8.8',
  },
  vlan20: {
    id: 'vlan20',
    poolName: 'VLAN20_IT',
    vlanId: 20,
    dept: 'IT',
    network: '192.168.20.0',
    mask: '255.255.255.0',
    gateway: '192.168.20.1',
    excludeEnd: '192.168.20.10',
    firstLeasedIp: '192.168.20.11',
    secondLeasedIp: '192.168.20.12',
    mlsInt: 'Vlan20 (SVI)',
    routerInt: 'Gi0/0.20',
    dns: '1.1.1.1',
  },
};

export default function DhcpConfigOnRouterMlsVisual() {
  const [platform, setPlatform] = useState<DevicePlatform>('mls');
  const [activePool, setActivePool] = useState<ActivePool>('vlan10');
  const [exclusionsOn, setExclusionsOn] = useState<boolean>(true);
  const [serviceDhcpOn, setServiceDhcpOn] = useState<boolean>(true);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-pool');

  const isMls = platform === 'mls';
  const pool = POOLS[activePool];
  const deviceName = isMls ? 'MLS1' : 'R1';
  const activeInterface = isMls ? pool.mlsInt : pool.routerInt;

  const assignedPc1Ip = !serviceDhcpOn
    ? '169.254.10.5 (APIPA)'
    : exclusionsOn
    ? pool.firstLeasedIp
    : pool.gateway; // Conflict if gateway wasn't excluded!

  const hasConflict = serviceDhcpOn && !exclusionsOn;

  const getCaption = (): string => {
    if (!serviceDhcpOn) {
      return `"no service dhcp" Active: The IOS DHCP server daemon is disabled on ${deviceName} — all incoming DHCPDISCOVER packets on ${activeInterface} are ignored and clients fall back to APIPA.`;
    }
    if (hasConflict) {
      return `Missing Excluded-Address Trap: Without "ip dhcp excluded-address ${pool.gateway} ${pool.excludeEnd}", ${deviceName} tries to lease ${pool.gateway} (its own gateway IP!), triggering an IP conflict log.`;
    }
    return `${isMls ? 'MLS (SVI)' : 'Router (Subinterface)'} DHCP Active: ${deviceName} matches incoming discovers on ${activeInterface} (${pool.gateway}/24) to pool ${pool.poolName} and leases ${pool.firstLeasedIp} cleanly.`;
  };

  const statusColor = !serviceDhcpOn
    ? '#e11d48'
    : hasConflict
    ? '#d97706'
    : '#059669';

  const bannerClasses = !serviceDhcpOn
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : hasConflict
    ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = !serviceDhcpOn
    ? 'animate-pulse bg-rose-600'
    : hasConflict
    ? 'animate-pulse bg-amber-600'
    : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              IP Services · Cisco IOS DHCP
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DHCP Configuration on Cisco Router &amp; Multilayer Switch (MLS)
            </h3>
          </div>

          {/* Platform Switcher: MLS vs Router */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setPlatform('mls')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isMls
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Multilayer Switch (MLS + SVI)
            </button>
            <button
              type="button"
              onClick={() => setPlatform('router')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isMls
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Cisco Router (Subinterfaces)
            </button>
          </div>
        </div>

        {/* Sub-Controls: Pool Switcher + Exclusion & Service Toggles */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Active Pool:</span>
            {(['vlan10', 'vlan20'] as ActivePool[]).map((pid) => (
              <button
                key={pid}
                type="button"
                onClick={() => setActivePool(pid)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                  activePool === pid
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {POOLS[pid].poolName} (.{POOLS[pid].vlanId}.0/24)
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setExclusionsOn((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                exclusionsOn
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-amber-400 bg-amber-50 text-amber-950'
              }`}
            >
              Excluded (.1–.10): {exclusionsOn ? 'CONFIGURED ✓' : 'MISSING (Conflict!) !'}
            </button>

            <button
              type="button"
              onClick={() => setServiceDhcpOn((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                serviceDhcpOn
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-950'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              service dhcp: {serviceDhcpOn ? 'ON (Default) ✓' : 'OFF (Disabled) ✕'}
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Router/MLS DHCP Engine -> Pool-to-Interface Matching -> Hosts */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 282" className="h-auto w-full select-none">
              {/* Top Chassis: MLS1 or R1 DHCP Server */}
              <g transform="translate(24, 12)">
                <rect
                  width="612"
                  height="118"
                  rx="13"
                  fill="#0f172a"
                  stroke={statusColor}
                  strokeWidth="2.5"
                />
                <text x="18" y="23" className="fill-white font-mono text-[10.5px] font-bold">
                  {isMls
                    ? 'MLS1 · Multilayer Switch (ip routing + Local DHCP Server)'
                    : 'R1 · Cisco IOS Router (Router-on-a-Stick + Local DHCP Server)'}
                </text>
                <rect
                  x="434"
                  y="9"
                  width="162"
                  height="22"
                  rx="6"
                  fill={serviceDhcpOn ? '#065f46' : '#9f1239'}
                />
                <text x="515" y="23.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {serviceDhcpOn ? 'service dhcp: ACTIVE ✓' : 'no service dhcp ✕'}
                </text>

                {/* Internal Card 1: Excluded Addresses */}
                <g transform="translate(16, 38)">
                  <rect
                    width="180"
                    height="68"
                    rx="8"
                    fill={exclusionsOn ? '#1e293b' : '#451a03'}
                    stroke={exclusionsOn ? '#34d399' : '#fbbf24'}
                  />
                  <text x="90" y="16" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                    EXCLUDED RANGE (GLOBAL)
                  </text>
                  <text x="90" y="36" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {exclusionsOn ? `${pool.gateway} – ${pool.excludeEnd}` : 'NONE CONFIGURED !'}
                  </text>
                  <text x="90" y="54" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                    {exclusionsOn ? 'Protects GW & static servers ✓' : 'Gateway IP may be leased!'}
                  </text>
                </g>

                {/* Internal Card 2: Active DHCP Pool */}
                <g transform="translate(208, 38)">
                  <rect width="196" height="68" rx="8" fill="#1e293b" stroke="#818cf8" />
                  <text x="98" y="16" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-bold">
                    POOL: {pool.poolName}
                  </text>
                  <text x="98" y="34" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    Net: {pool.network} /24
                  </text>
                  <text x="98" y="50" textAnchor="middle" className="fill-sky-300 font-mono text-[8px]">
                    GW: {pool.gateway} · DNS: {pool.dns}
                  </text>
                </g>

                {/* Internal Card 3: Matched Interface / SVI */}
                <g transform="translate(416, 38)">
                  <rect width="180" height="68" rx="8" fill="#1e293b" stroke="#38bdf8" />
                  <text x="90" y="16" textAnchor="middle" className="fill-sky-300 font-mono text-[8.5px] font-bold">
                    MATCHED {isMls ? 'SVI' : 'SUBINTERFACE'}
                  </text>
                  <text x="90" y="35" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {activeInterface}
                  </text>
                  <text x="90" y="52" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                    IP: {pool.gateway} /24 ✓
                  </text>
                </g>
              </g>

              {/* Downlink Wires to VLAN 10 & VLAN 20 Clients */}
              <line
                x1="200"
                y1="130"
                x2="176"
                y2="178"
                stroke={activePool === 'vlan10' ? statusColor : '#94a3b8'}
                strokeWidth={activePool === 'vlan10' ? '4.2' : '2.4'}
                strokeDasharray={!serviceDhcpOn && activePool === 'vlan10' ? '5 4' : undefined}
              />
              <line
                x1="460"
                y1="130"
                x2="484"
                y2="178"
                stroke={activePool === 'vlan20' ? statusColor : '#94a3b8'}
                strokeWidth={activePool === 'vlan20' ? '4.2' : '2.4'}
                strokeDasharray={!serviceDhcpOn && activePool === 'vlan20' ? '5 4' : undefined}
              />

              {/* VLAN 10 Client Card (Left) */}
              <g
                transform="translate(24, 178)"
                onClick={() => setActivePool('vlan10')}
                className="cursor-pointer"
              >
                <rect
                  width="296"
                  height="64"
                  rx="10"
                  fill={
                    activePool === 'vlan10'
                      ? !serviceDhcpOn
                        ? '#fff1f2'
                        : hasConflict
                        ? '#fffbeb'
                        : '#ecfdf5'
                      : '#f8fafc'
                  }
                  stroke={activePool === 'vlan10' ? statusColor : '#cbd5e1'}
                  strokeWidth={activePool === 'vlan10' ? '2.4' : '1.4'}
                />
                <text x="148" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  VLAN 10 (HR) · PC1 (Fa0/1)
                </text>
                <text
                  x="148"
                  y="37"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    activePool === 'vlan10' && !serviceDhcpOn
                      ? 'fill-rose-800'
                      : activePool === 'vlan10' && hasConflict
                      ? 'fill-amber-900'
                      : 'fill-emerald-900'
                  }`}
                >
                  {activePool === 'vlan10'
                    ? hasConflict
                      ? `CONFLICT! Offered ${POOLS.vlan10.gateway} (GW IP) ✕`
                      : `Leased: ${assignedPc1Ip}`
                    : `Leased: ${POOLS.vlan10.firstLeasedIp} /24 ✓`}
                </text>
                <text x="148" y="53" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px]">
                  GW: {POOLS.vlan10.gateway} · DNS: {POOLS.vlan10.dns}
                </text>
              </g>

              {/* VLAN 20 Client Card (Right) */}
              <g
                transform="translate(340, 178)"
                onClick={() => setActivePool('vlan20')}
                className="cursor-pointer"
              >
                <rect
                  width="296"
                  height="64"
                  rx="10"
                  fill={
                    activePool === 'vlan20'
                      ? !serviceDhcpOn
                        ? '#fff1f2'
                        : hasConflict
                        ? '#fffbeb'
                        : '#ecfdf5'
                      : '#f8fafc'
                  }
                  stroke={activePool === 'vlan20' ? statusColor : '#cbd5e1'}
                  strokeWidth={activePool === 'vlan20' ? '2.4' : '1.4'}
                />
                <text x="148" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  VLAN 20 (IT) · PC2 (Fa0/2)
                </text>
                <text
                  x="148"
                  y="37"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    activePool === 'vlan20' && !serviceDhcpOn
                      ? 'fill-rose-800'
                      : activePool === 'vlan20' && hasConflict
                      ? 'fill-amber-900'
                      : 'fill-emerald-900'
                  }`}
                >
                  {activePool === 'vlan20'
                    ? hasConflict
                      ? `CONFLICT! Offered ${POOLS.vlan20.gateway} (GW IP) ✕`
                      : `Leased: ${assignedPc1Ip}`
                    : `Leased: ${POOLS.vlan20.firstLeasedIp} /24 ✓`}
                </text>
                <text x="148" y="53" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px]">
                  GW: {POOLS.vlan20.gateway} · DNS: {POOLS.vlan20.dns}
                </text>
              </g>

              {/* Bottom Rule Strip */}
              <g transform="translate(24, 252)">
                <rect width="612" height="22" rx="6" fill="#0f172a" />
                <text x="306" y="14.5" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  IOS automatically matches a DHCP pool to the receiving interface&apos;s IP subnet — no manual binding per interface needed.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS Configuration Block */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS DHCP Server Configuration ({deviceName})</span>
            <span className="text-emerald-300">{pool.poolName}</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className={serviceDhcpOn ? 'text-emerald-300' : 'font-bold text-rose-300'}>
              {deviceName}(conf)# {serviceDhcpOn ? 'service dhcp   ! Enabled by default' : 'no service dhcp   ! Daemon stopped'}
            </div>

            <div className="pt-1 text-amber-300">! 1. Exclude static IPs globally (BEFORE pool)</div>
            <div className={exclusionsOn ? 'font-bold text-emerald-300' : 'text-rose-300 line-through'}>
              {deviceName}(conf)# ip dhcp excluded-address {pool.gateway} {pool.excludeEnd}
            </div>

            <div className="pt-1 text-amber-300">! 2. Define DHCP Pool parameters</div>
            <div className="text-indigo-300">{deviceName}(conf)# ip dhcp pool {pool.poolName}</div>
            <div className="font-bold text-sky-300">
              {deviceName}(dhcp-config)# network {pool.network} {pool.mask}
            </div>
            <div>{deviceName}(dhcp-config)# default-router {pool.gateway}</div>
            <div>{deviceName}(dhcp-config)# dns-server {pool.dns}</div>
            <div className="text-slate-100">{deviceName}(dhcp-config)# domain-name corp.local</div>
            <div className="text-slate-100">{deviceName}(dhcp-config)# lease 1</div>

            <div className="pt-1 text-amber-300">
              ! 3. Matching {isMls ? 'SVI' : 'Subinterface'} on {deviceName}
            </div>
            <div className="text-indigo-300">
              {deviceName}(conf)# interface {isMls ? `Vlan${pool.vlanId}` : `GigabitEthernet0/0.${pool.vlanId}`}
            </div>
            {!isMls && (
              <div className="text-sky-300">
                {deviceName}(conf-subif)# encapsulation dot1Q {pool.vlanId}
              </div>
            )}
            <div className="text-emerald-300">
              {deviceName}(conf-{isMls ? 'if' : 'subif'})# ip address {pool.gateway} {pool.mask}
            </div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification Commands
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-pool', label: 'dhcp pool' },
                  { id: 'sh-binding', label: 'dhcp binding' },
                  { id: 'sh-conflict', label: 'dhcp conflict' },
                  { id: 'matching-rules', label: 'Pool Rules' },
                ] as { id: VerifyTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setVerifyTab(t.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                    verifyTab === t.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-100">
            {verifyTab === 'sh-pool' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">{deviceName}# show ip dhcp pool {pool.poolName}</div>
                <div className="text-emerald-300">
                  Pool {pool.poolName} : Total addresses = 254 · Leased = {serviceDhcpOn ? 1 : 0}
                </div>
                <div className="text-sky-300">
                  Subnet: {pool.network} /24 · Excluded: {exclusionsOn ? `${pool.gateway} - ${pool.excludeEnd}` : 'None'}
                </div>
              </div>
            )}

            {verifyTab === 'sh-binding' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">{deviceName}# show ip dhcp binding</div>
                <div className="text-slate-200">
                  IP address       Client-ID           Lease expiration  Type
                </div>
                {serviceDhcpOn ? (
                  <div className={hasConflict ? 'font-bold text-amber-300' : 'font-bold text-emerald-300'}>
                    {(hasConflict ? pool.gateway : pool.firstLeasedIp).padEnd(17, ' ')}0100.5056.aa10.01   24 hours          Automatic
                  </div>
                ) : (
                  <div className="text-rose-300">! No active bindings (service dhcp disabled).</div>
                )}
              </div>
            )}

            {verifyTab === 'sh-conflict' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">{deviceName}# show ip dhcp conflict</div>
                {hasConflict ? (
                  <div className="font-bold text-rose-300">
                    {pool.gateway}   Ping   Dec 14 2026 19:40 PM   (Gateway IP not excluded!)
                  </div>
                ) : (
                  <div className="text-emerald-300">
                    ! Zero IP conflicts detected — static gateway &amp; servers properly excluded.
                  </div>
                )}
              </div>
            )}

            {verifyTab === 'matching-rules' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  1. Configure &quot;ip dhcp excluded-address&quot; in global config (not inside pool mode).
                </div>
                <div className="text-sky-300">
                  2. Pool selection is automatic: IOS matches the incoming interface/SVI subnet to the pool&apos;s &quot;network&quot; statement.
                </div>
                <div className="text-amber-300">
                  3. Pool names are case-sensitive (e.g., VLAN10_HR ≠ vlan10_hr).
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Global Exclusion
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            ip dhcp excluded-address &lt;low&gt; &lt;high&gt;
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Pool Creation
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            ip dhcp pool &lt;NAME&gt; + network
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Gateway &amp; DNS
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            default-router · dns-server
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Daemon Control
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            service dhcp (ON by default)
          </div>
        </div>
      </div>
    </div>
  );
}
