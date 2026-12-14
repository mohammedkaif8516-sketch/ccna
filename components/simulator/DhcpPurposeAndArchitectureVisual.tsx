'use client';

import React, { useState } from 'react';

type AddressingMode = 'dhcp-dynamic' | 'static-manual';
type VerifyTab = 'sh-binding' | 'sh-pool' | 'udp-ports' | 'static-vs-dhcp';

interface ClientHost {
  id: 'PC1' | 'PC2' | 'Laptop';
  label: string;
  mac: string;
  leasedIp: string | null;
  staticIp: string;
}

const INITIAL_CLIENTS: ClientHost[] = [
  {
    id: 'PC1',
    label: 'PC1 (HR Desk)',
    mac: '0050.56AA.1001',
    leasedIp: '192.168.10.11',
    staticIp: '192.168.10.11',
  },
  {
    id: 'PC2',
    label: 'PC2 (IT Desk)',
    mac: '0050.56AA.1002',
    leasedIp: null,
    staticIp: '192.168.10.12',
  },
  {
    id: 'Laptop',
    label: 'Guest Laptop',
    mac: '0050.56AA.1003',
    leasedIp: null,
    staticIp: '192.168.10.13',
  },
];

const POOL_IPS = ['192.168.10.11', '192.168.10.12', '192.168.10.13'];

export default function DhcpPurposeAndArchitectureVisual() {
  const [mode, setMode] = useState<AddressingMode>('dhcp-dynamic');
  const [serverOnline, setServerOnline] = useState<boolean>(true);
  const [clients, setClients] = useState<ClientHost[]>(INITIAL_CLIENTS);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-binding');

  const isDhcp = mode === 'dhcp-dynamic';

  const leasedCount = clients.filter((c) => c.leasedIp !== null).length;

  const handleRequestLease = (clientId: ClientHost['id']) => {
    if (!isDhcp) return;
    setClients((prev) =>
      prev.map((c, idx) => {
        if (c.id !== clientId) return c;
        if (!serverOnline) {
          return { ...c, leasedIp: `169.254.10.${10 + idx}` };
        }
        return { ...c, leasedIp: POOL_IPS[idx] };
      })
    );
  };

  const handleReleaseAll = () => {
    setClients((prev) =>
      prev.map((c, idx) => ({
        ...c,
        leasedIp: idx === 0 && serverOnline ? '192.168.10.11' : null,
      }))
    );
  };

  const handleToggleServer = () => {
    setServerOnline((prev) => {
      const next = !prev;
      if (!next) {
        setClients((curr) =>
          curr.map((c, idx) =>
            c.leasedIp === null ? c : { ...c, leasedIp: idx === 0 ? c.leasedIp : `169.254.10.${10 + idx}` }
          )
        );
      } else {
        setClients((curr) =>
          curr.map((c, idx) =>
            c.leasedIp && c.leasedIp.startsWith('169.254')
              ? { ...c, leasedIp: POOL_IPS[idx] }
              : c
          )
        );
      }
      return next;
    });
  };

  const getCaption = (): string => {
    if (!isDhcp) {
      return 'Static Manual Addressing: An administrator must manually type IP, Subnet Mask, Gateway, and DNS on every device—ideal for routers, printers, and servers (.1–.10), but error-prone at scale.';
    }
    if (!serverOnline) {
      return 'DHCP Server Unreachable (APIPA Fallback): New clients cannot reach UDP port 67 and self-assign link-local APIPA addresses (169.254.0.0/16), which cannot route outside the local LAN.';
    }
    return `DHCP Client-Server Architecture Active: Central server (UDP 67) dynamically leases IPs (.11–.254), Subnet Mask, Default Gateway (.1), and DNS (8.8.8.8) to clients (UDP 68) — ${leasedCount}/3 hosts leased.`;
  };

  const bannerClasses = !isDhcp
    ? 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
    : !serverOnline
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = !isDhcp
    ? 'bg-indigo-600'
    : !serverOnline
    ? 'animate-pulse bg-rose-600'
    : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              IP Services · DHCP Architecture
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DHCP Purpose &amp; Server-Client Architecture (UDP 67 / 68)
            </h3>
          </div>

          {/* Dynamic vs Static Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('dhcp-dynamic')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isDhcp
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Dynamic (DHCP Server)
            </button>
            <button
              type="button"
              onClick={() => setMode('static-manual')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isDhcp
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Static (Manual Config)
            </button>
          </div>
        </div>

        {/* Sub-Controls: Server Online Toggle & Client Lease Buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!isDhcp}
              onClick={handleToggleServer}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                serverOnline
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              DHCP Server: {serverOnline ? 'ONLINE (UDP 67) ✓' : 'OFFLINE (APIPA) ✕'}
            </button>

            {isDhcp && (
              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Lease Host:</span>
                {clients.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleRequestLease(c.id)}
                    className={`rounded-md px-2 py-1 font-mono text-[10.5px] font-semibold transition-colors ${
                      c.leasedIp && !c.leasedIp.startsWith('169.254')
                        ? 'bg-emerald-600 text-white'
                        : c.leasedIp && c.leasedIp.startsWith('169.254')
                        ? 'bg-rose-600 text-white'
                        : 'bg-white text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    + {c.id}
                  </button>
                ))}
              </div>
            )}
          </div>

          {isDhcp && (
            <button
              type="button"
              onClick={handleReleaseAll}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-900 hover:bg-slate-50"
            >
              Reset Pool
            </button>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: DHCP Server & 4 Delivered Parameters <-> Switch <-> 3 Clients */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 296" className="h-auto w-full select-none">
              {/* Top Section: DHCP Server (Left) + 4 Core Parameters Card (Right) */}
              <g transform="translate(20, 12)">
                <rect
                  width="274"
                  height="96"
                  rx="12"
                  fill={isDhcp && !serverOnline ? '#4c0519' : '#0f172a'}
                  stroke={!isDhcp ? '#64748b' : serverOnline ? '#10b981' : '#fb7185'}
                  strokeWidth="2.4"
                />
                <text x="137" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  {isDhcp ? 'DHCP Server (192.168.10.1)' : 'Manual Admin Configuration'}
                </text>
                <text
                  x="137"
                  y="38"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    !isDhcp ? 'fill-indigo-200' : serverOnline ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  {isDhcp
                    ? serverOnline
                      ? 'Listening on UDP Port 67 ✓'
                      : 'SERVICE DOWN (No Replies) ✕'
                    : 'No DHCP Server Used'}
                </text>
                <rect x="12" y="48" width="250" height="38" rx="6" fill="#1e293b" />
                <text x="137" y="63" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Excluded (Static): .1 – .10 (GW, Printers, Servers)
                </text>
                <text x="137" y="77" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  Dynamic Pool: 192.168.10.11 – .254
                </text>
              </g>

              {/* 4 Core Parameters Delivered Box (Top Right) */}
              <g transform="translate(314, 12)">
                <rect width="326" height="96" rx="12" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.2" />
                <text x="163" y="21" textAnchor="middle" className="fill-indigo-200 font-mono text-[9.5px] font-bold">
                  4 CORE PARAMETERS ASSIGNED TO CLIENTS
                </text>
                <g transform="translate(12, 30)">
                  <rect width="146" height="24" rx="5" fill="#1e293b" />
                  <text x="73" y="15.5" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                    1. IP: 192.168.10.x
                  </text>
                </g>
                <g transform="translate(168, 30)">
                  <rect width="146" height="24" rx="5" fill="#1e293b" />
                  <text x="73" y="15.5" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                    2. Mask: 255.255.255.0
                  </text>
                </g>
                <g transform="translate(12, 60)">
                  <rect width="146" height="24" rx="5" fill="#1e293b" />
                  <text x="73" y="15.5" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                    3. GW: 192.168.10.1
                  </text>
                </g>
                <g transform="translate(168, 60)">
                  <rect width="146" height="24" rx="5" fill="#1e293b" />
                  <text x="73" y="15.5" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                    4. DNS: 8.8.8.8 (24h Lease)
                  </text>
                </g>
              </g>

              {/* Wire: Server <-> Access Switch SW1 */}
              <line
                x1="157"
                y1="108"
                x2="330"
                y2="140"
                stroke={!isDhcp ? '#64748b' : serverOnline ? '#059669' : '#e11d48'}
                strokeWidth="3.8"
                strokeDasharray={isDhcp && !serverOnline ? '5 4' : undefined}
              />

              {/* Access Switch SW1 (Middle Center) */}
              <g transform="translate(210, 136)">
                <rect width="240" height="34" rx="9" fill="#0f172a" stroke="#4f46e5" strokeWidth="1.8" />
                <text x="120" y="15" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  SW1 · LAN Broadcast Domain (VLAN 10)
                </text>
                <text x="120" y="27.5" textAnchor="middle" className="fill-sky-300 font-mono text-[7.5px]">
                  Clients use UDP Port 68 · Server uses UDP Port 67
                </text>
              </g>

              {/* Wires: SW1 -> 3 Client Hosts */}
              {clients.map((c, idx) => {
                const targetX = 118 + idx * 212;
                const displayIp = isDhcp ? c.leasedIp : c.staticIp;
                const isApipa = Boolean(displayIp && displayIp.startsWith('169.254'));
                const hasValidIp = Boolean(displayIp && !isApipa);

                return (
                  <g key={`wire-${c.id}`}>
                    <line
                      x1={250 + idx * 80}
                      y1="170"
                      x2={targetX}
                      y2="196"
                      stroke={isApipa ? '#e11d48' : hasValidIp ? '#059669' : '#94a3b8'}
                      strokeWidth={hasValidIp || isApipa ? '3.5' : '2.2'}
                      strokeDasharray={isApipa ? '5 4' : undefined}
                    />
                  </g>
                );
              })}

              {/* 3 Client Host Cards (Bottom Row) */}
              {clients.map((c, idx) => {
                const x = 20 + idx * 212;
                const displayIp = isDhcp ? c.leasedIp : c.staticIp;
                const isApipa = Boolean(displayIp && displayIp.startsWith('169.254'));
                const hasValidIp = Boolean(displayIp && !isApipa);

                return (
                  <g
                    key={c.id}
                    transform={`translate(${x}, 196)`}
                    onClick={() => handleRequestLease(c.id)}
                    className={isDhcp ? 'cursor-pointer' : undefined}
                  >
                    <rect
                      width="196"
                      height="62"
                      rx="10"
                      fill={
                        isApipa
                          ? '#fff1f2'
                          : hasValidIp
                          ? '#ecfdf5'
                          : '#f8fafc'
                      }
                      stroke={
                        isApipa
                          ? '#e11d48'
                          : hasValidIp
                          ? '#059669'
                          : '#cbd5e1'
                      }
                      strokeWidth={hasValidIp || isApipa ? '2.2' : '1.4'}
                    />
                    <text x="98" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                      {c.label}
                    </text>
                    <text
                      x="98"
                      y="35"
                      textAnchor="middle"
                      className={`font-mono text-[8.5px] font-bold ${
                        isApipa
                          ? 'fill-rose-800'
                          : hasValidIp
                          ? 'fill-emerald-900'
                          : 'fill-slate-700'
                      }`}
                    >
                      {displayIp
                        ? isApipa
                          ? `APIPA: ${displayIp} !`
                          : `IP: ${displayIp} /24 ✓`
                        : 'Click to Request Lease'}
                    </text>
                    <text x="98" y="51" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px]">
                      {isDhcp
                        ? isApipa
                          ? 'No Gateway (Local Only)'
                          : hasValidIp
                          ? 'UDP 68 · Auto GW & DNS'
                          : `MAC: ${c.mac}`
                        : 'Manually Typed by Admin'}
                    </text>
                  </g>
                );
              })}

              {/* Bottom Rule Strip */}
              <g transform="translate(20, 268)">
                <rect width="620" height="22" rx="6" fill="#0f172a" />
                <text x="310" y="14.5" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                  DHCP eliminates duplicate IP typos and automatically reclaims unused addresses when leases expire.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS CLI & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS DHCP Pool Configuration */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS Basic DHCP Server Configuration</span>
            <span className="text-emerald-300">R1 (Router / MLS)</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! 1. Exclude static IPs (gateway, servers, printers)</div>
            <div className="font-bold text-rose-300">
              R1(conf)# ip dhcp excluded-address 192.168.10.1 192.168.10.10
            </div>

            <div className="pt-1 text-amber-300">! 2. Create DHCP Pool &amp; assign 4 core parameters</div>
            <div className="text-indigo-300">R1(conf)# ip dhcp pool LAN_VLAN10</div>
            <div className="font-bold text-emerald-300">
              R1(dhcp-config)# network 192.168.10.0 255.255.255.0
            </div>
            <div className="text-sky-300">R1(dhcp-config)# default-router 192.168.10.1</div>
            <div className="text-sky-300">R1(dhcp-config)# dns-server 8.8.8.8</div>
            <div className="text-slate-100">R1(dhcp-config)# lease 1</div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Reference
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-binding', label: 'dhcp binding' },
                  { id: 'sh-pool', label: 'dhcp pool' },
                  { id: 'udp-ports', label: 'UDP 67/68' },
                  { id: 'static-vs-dhcp', label: 'Static vs DHCP' },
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
            {verifyTab === 'sh-binding' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">R1# show ip dhcp binding</div>
                <div className="text-slate-200">
                  IP address       Client-ID/Hardware  Lease expiration  Type
                </div>
                {clients
                  .filter((c) => c.leasedIp && !c.leasedIp.startsWith('169.254'))
                  .map((c) => (
                    <div key={c.id} className="font-bold text-emerald-300">
                      {c.leasedIp?.padEnd(17, ' ')}{c.mac}      24 hours          Automatic
                    </div>
                  ))}
              </div>
            )}

            {verifyTab === 'sh-pool' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">R1# show ip dhcp pool LAN_VLAN10</div>
                <div className="text-emerald-300">
                  Pool LAN_VLAN10 : Total addresses = 254 · Leased = {leasedCount}
                </div>
                <div className="text-sky-300">
                  Subnet: 192.168.10.0 /24 · Excluded: .1 – .10
                </div>
              </div>
            )}

            {verifyTab === 'udp-ports' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • UDP Port 67 → DHCP Server listening port (destination for Discover &amp; Request).
                </div>
                <div className="text-sky-300">
                  • UDP Port 68 → DHCP Client listening port (destination for Offer &amp; Ack).
                </div>
                <div className="text-amber-300">
                  • Transport: Uses UDP (connectionless) because clients have no IP address yet for TCP.
                </div>
              </div>
            )}

            {verifyTab === 'static-vs-dhcp' && (
              <div className="space-y-1">
                <div className="text-indigo-200">
                  • Static IP: Best for routers, switches, firewalls, servers, and network printers.
                </div>
                <div className="text-emerald-300">
                  • Dynamic DHCP: Best for workstations, laptops, phones, and Wi-Fi devices.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Transport Ports
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            Server: UDP 67 · Client: UDP 68
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Core Parameters
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            IP, Mask, Default GW &amp; DNS
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            APIPA Fallback
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            169.254.0.0/16 (No DHCP Server)
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Static Exclusions
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            ip dhcp excluded-address
          </div>
        </div>
      </div>
    </div>
  );
}
