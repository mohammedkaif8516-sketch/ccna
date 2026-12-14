'use client';

import React, { useState } from 'react';

type PoolKey = 'vlan10' | 'vlan20';
type VerifyCmd = 'binding' | 'pool' | 'conflict' | 'run-dhcp';

interface PoolSpec {
  id: PoolKey;
  poolName: string;
  vlanLabel: string;
  prefix: string;
  network: string;
  mask: string;
  gateway: string;
  dnsPrimary: string;
  dnsSecondary: string;
  domain: string;
  leaseCmd: string;
  leaseDesc: string;
}

const POOLS: Record<PoolKey, PoolSpec> = {
  vlan10: {
    id: 'vlan10',
    poolName: 'LAN_VLAN10',
    vlanLabel: 'VLAN 10 (HR)',
    prefix: '192.168.10',
    network: '192.168.10.0',
    mask: '255.255.255.0',
    gateway: '192.168.10.1',
    dnsPrimary: '8.8.8.8',
    dnsSecondary: '1.1.1.1',
    domain: 'corp.local',
    leaseCmd: 'lease 1 0 0',
    leaseDesc: '1 day (Cisco IOS typical default)',
  },
  vlan20: {
    id: 'vlan20',
    poolName: 'LAN_VLAN20',
    vlanLabel: 'VLAN 20 (IT)',
    prefix: '192.168.20',
    network: '192.168.20.0',
    mask: '255.255.255.0',
    gateway: '192.168.20.1',
    dnsPrimary: '8.8.8.8',
    dnsSecondary: '9.9.9.9',
    domain: 'it.corp.local',
    leaseCmd: 'lease 0 8 0',
    leaseDesc: '8 hours (custom lease)',
  },
};

const SAMPLE_MACS = [
  '01aa.bbcc.0001',
  '01aa.bbcc.0002',
  '01aa.bbcc.0003',
  '01aa.bbcc.0004',
  '01aa.bbcc.0005',
];

type TileStatus = 'excluded' | 'conflict' | 'leased' | 'free' | 'disabled';

interface IpTile {
  octet: number;
  ip: string;
  status: TileStatus;
  tag: string;
  staticRole?: string;
}

export default function DhcpCiscoIosConfigVisual() {
  const [poolKey, setPoolKey] = useState<PoolKey>('vlan10');
  const [excludeEnabled, setExcludeEnabled] = useState<boolean>(true);
  const [serviceDhcpOn, setServiceDhcpOn] = useState<boolean>(true);
  const [leasedCount, setLeasedCount] = useState<number>(2);
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('binding');

  const pool = POOLS[poolKey];

  // Static devices occupy .1 (Gateway), .2 (Switch Mgmt), .3 (Local Server)
  const staticMap: Record<number, string> = {
    1: 'GW',
    2: 'SW1',
    3: 'SRV',
  };

  // Build 15 sample addresses (.1 to .15) to visualize exclusion, conflict, and leasing
  const tiles: IpTile[] = Array.from({ length: 15 }, (_, idx) => {
    const octet = idx + 1;
    const ip = `${pool.prefix}.${octet}`;
    const staticRole = staticMap[octet];

    if (!serviceDhcpOn) {
      if (staticRole) {
        return { octet, ip, status: 'excluded', tag: `STATIC ${staticRole}`, staticRole };
      }
      return { octet, ip, status: 'disabled', tag: 'DHCP OFF' };
    }

    if (excludeEnabled) {
      if (octet <= 10) {
        return {
          octet,
          ip,
          status: 'excluded',
          tag: staticRole ? `EXCL (${staticRole})` : 'EXCLUDED',
          staticRole,
        };
      }
      const leaseIndex = octet - 11;
      if (leaseIndex < leasedCount) {
        return {
          octet,
          ip,
          status: 'leased',
          tag: `PC${leaseIndex + 1} ✓`,
        };
      }
      return { octet, ip, status: 'free', tag: 'FREE' };
    }

    // Exclusion range forgotten: router pings .1, .2, .3 before offering -> detects static conflicts,
    // then hands out .4 onwards to DHCP clients
    if (octet <= 3) {
      return {
        octet,
        ip,
        status: leasedCount > 0 ? 'conflict' : 'excluded',
        tag: leasedCount > 0 ? `CONFLICT (${staticRole})` : `STATIC ${staticRole}`,
        staticRole,
      };
    }
    const leaseIndex = octet - 4;
    if (leaseIndex < leasedCount) {
      return {
        octet,
        ip,
        status: 'leased',
        tag: `PC${leaseIndex + 1} ✓`,
      };
    }
    return { octet, ip, status: 'free', tag: 'FREE' };
  });

  const leasedTiles = tiles.filter((t) => t.status === 'leased');
  const conflictTiles = tiles.filter((t) => t.status === 'conflict');
  const hasConflict = conflictTiles.length > 0;

  const getCaption = (): string => {
    if (!serviceDhcpOn) {
      return 'DHCP Service Disabled (no service dhcp): router ignores Discover messages—clients cannot obtain leases until "service dhcp" is re-enabled.';
    }
    if (!excludeEnabled && leasedCount > 0) {
      return `Missing Exclusions Trap: without "ip dhcp excluded-address", IOS tries leasing ${pool.prefix}.1–.3, detects active static hosts via ping, logs them in "show ip dhcp conflict", and starts leasing at ${pool.prefix}.4.`;
    }
    if (leasedCount === 0) {
      return `Pool ${pool.poolName} Ready: ${pool.prefix}.1–.10 are reserved for static infrastructure—click "+ Lease Client PC" to hand out ${pool.prefix}.11 first.`;
    }
    return `Clean Allocation (${pool.poolName}): ${pool.prefix}.1–.10 stay safely excluded while ${leasedCount} client${leasedCount === 1 ? '' : 's'} hold active leases (${leasedTiles[0]?.ip}${leasedTiles.length > 1 ? ` – ${leasedTiles[leasedTiles.length - 1]?.ip}` : ''}).`;
  };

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

  const tileVisuals = (status: TileStatus) => {
    if (status === 'excluded') {
      return { fill: '#1e1b4b', stroke: '#818cf8', textCls: 'fill-indigo-200' };
    }
    if (status === 'conflict') {
      return { fill: '#4c0519', stroke: '#fb7185', textCls: 'fill-rose-200' };
    }
    if (status === 'leased') {
      return { fill: '#064e3b', stroke: '#34d399', textCls: 'fill-emerald-200' };
    }
    if (status === 'disabled') {
      return { fill: '#1e293b', stroke: '#64748b', textCls: 'fill-slate-200' };
    }
    return { fill: '#1e293b', stroke: '#475569', textCls: 'fill-sky-200' };
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              DHCP · Cisco IOS Config
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Cisco IOS DHCP Server: Pools, Exclusions, Conflicts &amp; Verification
            </h3>
          </div>

          {/* Pool Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {(['vlan10', 'vlan20'] as PoolKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPoolKey(key)}
                className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition-all ${
                  poolKey === key
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {POOLS[key].vlanLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Controls Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setExcludeEnabled((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                excludeEnabled
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-amber-400 bg-amber-50 text-amber-950'
              }`}
            >
              excluded-address (.1–.10): {excludeEnabled ? 'ON ✓' : 'REMOVED !'}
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
              service dhcp: {serviceDhcpOn ? 'ON ✓' : 'OFF ✕'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!serviceDhcpOn || leasedCount >= 5}
              onClick={() => setLeasedCount((c) => Math.min(5, c + 1))}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-700"
            >
              + Lease Client PC ({leasedCount}/5)
            </button>
            <button
              type="button"
              onClick={() => setLeasedCount(0)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-900 hover:bg-slate-50"
            >
              clear binding *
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

      {/* Main Visual Stage: Router -> Switch -> Static / Dynamic Clients + Live 15-IP Pool Map */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 282" className="h-auto w-full select-none">
              {/* Wire: R1 <-> SW1 */}
              <line
                x1="202"
                y1="71"
                x2="264"
                y2="71"
                stroke={!serviceDhcpOn ? '#e11d48' : hasConflict ? '#d97706' : '#059669'}
                strokeWidth="4"
                strokeDasharray={serviceDhcpOn ? undefined : '6 4'}
              />
              <text x="233" y="60" textAnchor="middle" className="fill-slate-900 font-mono text-[8px] font-bold">
                G0/0 (.1)
              </text>

              {/* Wire: SW1 -> Static Hosts (Top Right) */}
              <line
                x1="388"
                y1="56"
                x2="448"
                y2="41"
                stroke={hasConflict ? '#e11d48' : '#4f46e5'}
                strokeWidth={hasConflict ? '3.8' : '2.6'}
              />

              {/* Wire: SW1 -> DHCP Clients (Bottom Right) */}
              <line
                x1="388"
                y1="86"
                x2="448"
                y2="101"
                stroke={!serviceDhcpOn ? '#e11d48' : leasedCount > 0 ? '#059669' : '#64748b'}
                strokeWidth={leasedCount > 0 ? '3.8' : '2.4'}
                strokeDasharray={serviceDhcpOn ? undefined : '5 4'}
              />

              {/* R1 Cisco IOS DHCP Server (Left) */}
              <g transform="translate(18, 16)">
                <rect
                  width="184"
                  height="110"
                  rx="12"
                  fill="#0f172a"
                  stroke={!serviceDhcpOn ? '#e11d48' : hasConflict ? '#d97706' : '#059669'}
                  strokeWidth="2.4"
                />
                <text x="92" y="23" textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">
                  R1 · Cisco IOS DHCP
                </text>
                <text x="92" y="39" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-bold">
                  Pool: {pool.poolName}
                </text>
                <rect
                  x="12"
                  y="48"
                  width="160"
                  height="24"
                  rx="5"
                  fill={!serviceDhcpOn ? '#4c0519' : excludeEnabled ? '#065f46' : '#78350f'}
                />
                <text x="92" y="63.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {!serviceDhcpOn
                    ? 'SERVICE DHCP OFF ✕'
                    : excludeEnabled
                    ? 'EXCLUDED: .1 – .10 ✓'
                    : 'NO EXCLUSIONS SET !'}
                </text>
                <text x="92" y="92" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-semibold">
                  Ping-before-offer conflict check
                </text>
              </g>

              {/* SW1 Access Switch (Center) */}
              <g transform="translate(264, 34)">
                <rect width="124" height="74" rx="10" fill="#0f172a" stroke="#4f46e5" strokeWidth="2" />
                <text x="62" y="27" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  SW1 (L2)
                </text>
                <text x="62" y="44" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-semibold">
                  {pool.vlanLabel}
                </text>
                <text x="62" y="60" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  {pool.network}/24
                </text>
              </g>

              {/* Static Infrastructure Hosts (Top Right) */}
              <g transform="translate(448, 16)">
                <rect
                  width="194"
                  height="50"
                  rx="10"
                  fill={hasConflict ? '#fff1f2' : '#eef2ff'}
                  stroke={hasConflict ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.2"
                />
                <text x="97" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  Static Hosts ({pool.prefix}.1–.3)
                </text>
                <text
                  x="97"
                  y="37"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    hasConflict ? 'fill-rose-800' : 'fill-indigo-900'
                  }`}
                >
                  {hasConflict ? 'PING CONFLICT LOGGED !' : 'GW .1 · SW1 .2 · SRV .3 ✓'}
                </text>
              </g>

              {/* Dynamic DHCP Client PCs (Bottom Right) */}
              <g transform="translate(448, 76)">
                <rect
                  width="194"
                  height="50"
                  rx="10"
                  fill={!serviceDhcpOn ? '#fff1f2' : '#ecfdf5'}
                  stroke={!serviceDhcpOn ? '#e11d48' : '#059669'}
                  strokeWidth="2.2"
                />
                <text x="97" y="20" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  DHCP Clients ({leasedTiles.length} Bound)
                </text>
                <text
                  x="97"
                  y="37"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    !serviceDhcpOn ? 'fill-rose-800' : 'fill-emerald-900'
                  }`}
                >
                  {!serviceDhcpOn
                    ? 'NO LEASE (APIPA 169.254.x.x)'
                    : leasedTiles.length > 0
                    ? `Active: ${leasedTiles[0].ip}…`
                    : 'Waiting for Discover'}
                </text>
              </g>

              {/* LIVE 15-IP POOL ALLOCATION MAP (.1 TO .15) */}
              <g transform="translate(18, 140)">
                <rect width="624" height="130" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
                <text x="14" y="21" className="fill-white font-mono text-[9.5px] font-bold">
                  LIVE ADDRESS POOL MAP ({pool.prefix}.1 – .15 SAMPLE OF /24)
                </text>
                <text x="610" y="21" textAnchor="end" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  Excluded: {excludeEnabled ? '10' : '0'} · Conflicts: {conflictTiles.length} · Leased: {leasedTiles.length}
                </text>

                {tiles.map((t, idx) => {
                  const col = idx % 5;
                  const row = Math.floor(idx / 5);
                  const x = 14 + col * 122;
                  const y = 32 + row * 30;
                  const vis = tileVisuals(t.status);

                  return (
                    <g key={t.ip} transform={`translate(${x}, ${y})`}>
                      <rect
                        width="112"
                        height="24"
                        rx="5"
                        fill={vis.fill}
                        stroke={vis.stroke}
                        strokeWidth="1.4"
                      />
                      <text x="8" y="15.5" className="fill-white font-mono text-[9px] font-bold">
                        .{t.octet}
                      </text>
                      <text
                        x="105"
                        y="15.5"
                        textAnchor="end"
                        className={`font-mono text-[7.5px] font-bold ${vis.textCls}`}
                      >
                        {t.tag}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS Config & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS Configuration Block */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Cisco IOS DHCP Server Configuration</span>
            <span className="text-emerald-300">{pool.poolName}</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! Step 0: DHCP service (enabled by default in IOS)</div>
            <div className={serviceDhcpOn ? 'text-emerald-300' : 'font-bold text-rose-300'}>
              (conf)# {serviceDhcpOn ? 'service dhcp' : 'no service dhcp'}
            </div>

            <div className="pt-1 text-amber-300">
              ! Step 1: Exclude static IPs (global config — before/outside pool)
            </div>
            <div
              className={
                excludeEnabled
                  ? 'font-bold text-indigo-200'
                  : 'text-rose-300 line-through'
              }
            >
              (conf)# ip dhcp excluded-address {pool.prefix}.1 {pool.prefix}.10
            </div>

            <div className="pt-1 text-amber-300">! Step 2: Define DHCP pool &amp; client options</div>
            <div className="font-bold text-emerald-300">(conf)# ip dhcp pool {pool.poolName}</div>
            <div>
              (dhcp-config)# network {pool.network} {pool.mask}
            </div>
            <div className="text-sky-300">(dhcp-config)# default-router {pool.gateway}</div>
            <div>
              (dhcp-config)# dns-server {pool.dnsPrimary} {pool.dnsSecondary}
            </div>
            <div>(dhcp-config)# domain-name {pool.domain}</div>
            <div className="text-emerald-300">
              (dhcp-config)# {pool.leaseCmd}{' '}
              <span className="text-slate-200">! {pool.leaseDesc}</span>
            </div>
            <div>(dhcp-config)# exit</div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              IOS Verification Commands
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'binding', label: 'dhcp binding' },
                  { id: 'pool', label: 'dhcp pool' },
                  { id: 'conflict', label: 'dhcp conflict' },
                  { id: 'run-dhcp', label: 'run | sec dhcp' },
                ] as { id: VerifyCmd; label: string }[]
              ).map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => setVerifyCmd(cmd.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-semibold transition-all ${
                    verifyCmd === cmd.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {cmd.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-100">
            {verifyCmd === 'binding' && (
              <div className="space-y-1">
                <div className="text-slate-200">R1# show ip dhcp binding</div>
                <div className="text-slate-300">
                  IP address       Client-ID/MAC      Lease expiration      Type
                </div>
                {leasedTiles.length === 0 ? (
                  <div className="text-amber-300">! No active DHCP bindings currently leased.</div>
                ) : (
                  leasedTiles.map((t, idx) => (
                    <div key={t.ip} className="font-bold text-emerald-300">
                      {t.ip.padEnd(17, ' ')}
                      {(SAMPLE_MACS[idx] ?? '01aa.bbcc.0009').padEnd(19, ' ')}
                      {'Dec 15 2026 12:30 PM  '}
                      Automatic
                    </div>
                  ))
                )}
              </div>
            )}

            {verifyCmd === 'pool' && (
              <div className="space-y-1">
                <div className="text-slate-200">R1# show ip dhcp pool</div>
                <div className="font-bold text-indigo-200">Pool {pool.poolName} :</div>
                <div>
                  {' '}Utilization mark (high/low) : 100 / 0
                </div>
                <div className="text-emerald-300">
                  {' '}Subnet size (first/next)    : 0 / 0 · Total addresses : 254
                </div>
                <div className="text-sky-300">
                  {' '}Leased addresses : {leasedTiles.length} · Excluded addresses : {excludeEnabled ? 10 : 0}
                </div>
                <div className="text-amber-300">
                  {' '}Current index    : {pool.prefix}.{excludeEnabled ? 11 + leasedTiles.length : 4 + leasedTiles.length}
                </div>
              </div>
            )}

            {verifyCmd === 'conflict' && (
              <div className="space-y-1">
                <div className="text-slate-200">R1# show ip dhcp conflict</div>
                <div className="text-slate-300">
                  IP address        Detection method   Detection time
                </div>
                {conflictTiles.length === 0 ? (
                  <div className="font-bold text-emerald-300">
                    ! No IP address conflicts detected (exclusions protect static hosts ✓)
                  </div>
                ) : (
                  <>
                    {conflictTiles.map((t) => (
                      <div key={t.ip} className="font-bold text-rose-300">
                        {t.ip.padEnd(18, ' ')}Ping               Dec 14 2026 12:28 PM
                      </div>
                    ))}
                    <div className="pt-1 text-amber-300">
                      ! Fix: add excluded-address &amp; run &quot;clear ip dhcp conflict *&quot;
                    </div>
                  </>
                )}
              </div>
            )}

            {verifyCmd === 'run-dhcp' && (
              <div className="space-y-0.5">
                <div className="text-slate-200">R1# show running-config | section dhcp</div>
                {!serviceDhcpOn && <div className="font-bold text-rose-300">no service dhcp</div>}
                {excludeEnabled && (
                  <div className="text-indigo-200">
                    ip dhcp excluded-address {pool.prefix}.1 {pool.prefix}.10
                  </div>
                )}
                <div className="text-emerald-300">ip dhcp pool {pool.poolName}</div>
                <div> network {pool.network} {pool.mask}</div>
                <div> default-router {pool.gateway}</div>
                <div> dns-server {pool.dnsPrimary} {pool.dnsSecondary}</div>
                <div> domain-name {pool.domain}</div>
                <div> {pool.leaseCmd}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Exclusions (Global)
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            ip dhcp excluded-address &lt;low&gt; [high]
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Pool Essentials
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            network · default-router · dns-server
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Conflict Check
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show ip dhcp conflict (Ping / GARP)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Active Leases
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show ip dhcp binding / pool
          </div>
        </div>
      </div>
    </div>
  );
}
