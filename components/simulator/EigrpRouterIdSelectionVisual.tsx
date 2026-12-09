'use client';

import React, { useState } from 'react';

interface InterfaceItem {
  id: string;
  name: string;
  type: 'loopback' | 'physical';
  ip: string;
  numeric: number;
  up: boolean;
}

const INITIAL_INTERFACES: InterfaceItem[] = [
  { id: 'lo0', name: 'Loopback 0', type: 'loopback', ip: '1.1.1.1', numeric: 16843009, up: true },
  { id: 'lo1', name: 'Loopback 1', type: 'loopback', ip: '10.10.10.1', numeric: 168430081, up: true },
  { id: 'fa00', name: 'FastEthernet 0/0', type: 'physical', ip: '192.168.1.1', numeric: 3232235777, up: true },
  { id: 'gi00', name: 'GigabitEthernet 0/0', type: 'physical', ip: '172.16.50.1', numeric: 2886742529, up: true },
];

export default function EigrpRouterIdSelectionVisual() {
  const [manualEnabled, setManualEnabled] = useState<boolean>(false);
  const [manualRid, setManualRid] = useState<string>('4.4.4.4');
  const [interfaces, setInterfaces] = useState<InterfaceItem[]>(INITIAL_INTERFACES);

  const toggleInterface = (id: string) => {
    setInterfaces((prev) =>
      prev.map((iface) => (iface.id === id ? { ...iface, up: !iface.up } : iface))
    );
  };

  const applyPreset = (preset: 'manual' | 'loopback' | 'physical') => {
    if (preset === 'manual') {
      setManualEnabled(true);
      setInterfaces(INITIAL_INTERFACES);
    } else if (preset === 'loopback') {
      setManualEnabled(false);
      setInterfaces(INITIAL_INTERFACES);
    } else {
      setManualEnabled(false);
      setInterfaces(
        INITIAL_INTERFACES.map((i) =>
          i.type === 'loopback' ? { ...i, up: false } : { ...i, up: true }
        )
      );
    }
  };

  // Compute EIGRP Router ID election
  const upLoopbacks = interfaces
    .filter((i) => i.type === 'loopback' && i.up)
    .sort((a, b) => b.numeric - a.numeric);

  const upPhysicals = interfaces
    .filter((i) => i.type === 'physical' && i.up)
    .sort((a, b) => b.numeric - a.numeric);

  let electedRid = 'None (No UP Interface)';
  let winningTier: 1 | 2 | 3 | 0 = 0;
  let winningSource = 'None';

  if (manualEnabled) {
    electedRid = manualRid;
    winningTier = 1;
    winningSource = 'Manual CLI (eigrp router-id)';
  } else if (upLoopbacks.length > 0) {
    electedRid = upLoopbacks[0].ip;
    winningTier = 2;
    winningSource = `${upLoopbacks[0].name} (Highest UP Loopback)`;
  } else if (upPhysicals.length > 0) {
    electedRid = upPhysicals[0].ip;
    winningTier = 3;
    winningSource = `${upPhysicals[0].name} (Highest UP Physical IP)`;
  }

  const getCaption = (): string => {
    if (winningTier === 1) {
      return `Tier 1 Won (Manual): eigrp router-id ${manualRid} overrides all loopback and physical interface IPs.`;
    }
    if (winningTier === 2) {
      return `Tier 2 Won (Loopback): no manual ID set, so EIGRP picks the highest UP Loopback IP (${electedRid}) over higher physical IPs.`;
    }
    if (winningTier === 3) {
      return `Tier 3 Won (Physical): no manual ID or UP loopbacks, so EIGRP falls back to the highest UP physical IP (${electedRid}).`;
    }
    return 'No Router ID available: at least one manual ID or UP interface with an IP address is required for EIGRP to start.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              EIGRP · Router ID
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              EIGRP Router ID Selection Hierarchy (Manual → Loopback → Physical)
            </h3>
          </div>

          {/* Quick Presets */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => applyPreset('manual')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                winningTier === 1
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1. Manual
            </button>
            <button
              type="button"
              onClick={() => applyPreset('loopback')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                winningTier === 2
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2. Loopback
            </button>
            <button
              type="button"
              onClick={() => applyPreset('physical')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                winningTier === 3
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3. Physical
            </button>
          </div>
        </div>

        {/* Manual RID Toggle & Value */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setManualEnabled((m) => !m)}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                manualEnabled
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Manual Router-ID: {manualEnabled ? 'ON ✓' : 'OFF'}
            </button>

            {manualEnabled && (
              <div className="flex items-center gap-1">
                {['4.4.4.4', '1.1.1.100'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setManualRid(val)}
                    className={`rounded-md px-2 py-1 font-mono text-xs font-semibold ${
                      manualRid === val
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="font-mono text-xs font-bold text-emerald-700">
            Elected Router-ID: {electedRid}
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            winningTier === 0
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : winningTier === 1
              ? 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
              : winningTier === 2
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              winningTier === 0
                ? 'animate-pulse bg-rose-500'
                : winningTier === 1
                ? 'bg-indigo-500'
                : winningTier === 2
                ? 'bg-emerald-500'
                : 'bg-amber-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: 3-Tier Priority Election Ladder */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
              {/* Connectors between Tiers */}
              <line x1="196" y1="74" x2="226" y2="74" stroke={winningTier >= 2 ? '#4f46e5' : '#cbd5e1'} strokeWidth="2.5" />
              <polygon points="230,74 222,69 222,79" fill={winningTier >= 2 ? '#4f46e5' : '#cbd5e1'} />

              <line x1="406" y1="74" x2="436" y2="74" stroke={winningTier === 3 ? '#d97706' : '#cbd5e1'} strokeWidth="2.5" />
              <polygon points="440,74 432,69 432,79" fill={winningTier === 3 ? '#d97706' : '#cbd5e1'} />

              {/* Tier 1: Manual */}
              <g transform="translate(20, 22)">
                <rect
                  width="176"
                  height="104"
                  rx="11"
                  fill={winningTier === 1 ? '#eef2ff' : '#f8fafc'}
                  stroke={winningTier === 1 ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={winningTier === 1 ? '2.6' : '1.5'}
                />
                <text x="88" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  1. Manual Router-ID
                </text>
                <text x="88" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  eigrp router-id
                </text>
                <rect
                  x="22"
                  y="56"
                  width="132"
                  height="26"
                  rx="6"
                  fill={winningTier === 1 ? '#4f46e5' : '#e2e8f0'}
                />
                <text
                  x="88"
                  y="73"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    winningTier === 1 ? 'fill-white' : 'fill-slate-500'
                  }`}
                >
                  {winningTier === 1 ? `WINNER: ${manualRid} ✓` : 'NOT CONFIGURED'}
                </text>
              </g>

              {/* Tier 2: Highest UP Loopback */}
              <g transform="translate(230, 22)">
                <rect
                  width="176"
                  height="104"
                  rx="11"
                  fill={winningTier === 2 ? '#ecfdf5' : '#f8fafc'}
                  stroke={winningTier === 2 ? '#10b981' : '#cbd5e1'}
                  strokeWidth={winningTier === 2 ? '2.6' : '1.5'}
                />
                <text x="88" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  2. Highest Loopback
                </text>
                <text x="88" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  Must be UP/UP
                </text>
                <rect
                  x="20"
                  y="56"
                  width="136"
                  height="26"
                  rx="6"
                  fill={winningTier === 2 ? '#10b981' : '#e2e8f0'}
                />
                <text
                  x="88"
                  y="73"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    winningTier === 2 ? 'fill-white' : 'fill-slate-500'
                  }`}
                >
                  {winningTier === 2
                    ? `WINNER: ${upLoopbacks[0].ip} ✓`
                    : winningTier === 1
                    ? 'OVERRIDDEN'
                    : 'NO UP LOOPBACK'}
                </text>
              </g>

              {/* Tier 3: Highest UP Physical */}
              <g transform="translate(440, 22)">
                <rect
                  width="200"
                  height="104"
                  rx="11"
                  fill={winningTier === 3 ? '#fffbeb' : '#f8fafc'}
                  stroke={winningTier === 3 ? '#d97706' : '#cbd5e1'}
                  strokeWidth={winningTier === 3 ? '2.6' : '1.5'}
                />
                <text x="100" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  3. Highest Physical IP
                </text>
                <text x="100" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                  Fallback if no Loopbacks
                </text>
                <rect
                  x="22"
                  y="56"
                  width="156"
                  height="26"
                  rx="6"
                  fill={winningTier === 3 ? '#d97706' : '#e2e8f0'}
                />
                <text
                  x="100"
                  y="73"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    winningTier === 3 ? 'fill-white' : 'fill-slate-500'
                  }`}
                >
                  {winningTier === 3
                    ? `WINNER: ${upPhysicals[0].ip} ✓`
                    : winningTier > 0
                    ? 'OVERRIDDEN'
                    : 'NO UP PHYSICAL'}
                </text>
              </g>

              {/* Elected Result Banner (Bottom) */}
              <g transform="translate(20, 148)">
                <rect width="620" height="54" rx="10" fill="#0f172a" />
                <text x="20" y="23" className="fill-slate-400 font-mono text-[10px]">
                  ACTIVE EIGRP ROUTER-ID (32-bit dotted-decimal)
                </text>
                <text x="20" y="42" className="fill-emerald-400 font-mono text-sm font-bold">
                  {electedRid}
                </text>
                <text x="600" y="34" textAnchor="end" className="fill-indigo-300 font-mono text-[10.5px] font-semibold">
                  Source: {winningSource}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Interactive Interface Toggle Table */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-900">
            Router Interfaces (Click Status to Toggle UP / DOWN)
          </span>
          <span className="font-mono text-[10.5px] text-slate-500">
            DOWN interfaces are ignored during election
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                <th className="py-1.5 pr-2 font-semibold">Interface</th>
                <th className="py-1.5 px-2 font-semibold">Type</th>
                <th className="py-1.5 px-2 font-semibold">IP Address</th>
                <th className="py-1.5 pl-2 font-semibold">State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {interfaces.map((iface) => {
                const isWinner =
                  !manualEnabled &&
                  iface.up &&
                  ((winningTier === 2 && upLoopbacks[0]?.id === iface.id) ||
                    (winningTier === 3 && upPhysicals[0]?.id === iface.id));
                return (
                  <tr
                    key={iface.id}
                    className={
                      isWinner
                        ? 'bg-emerald-50/70 font-bold text-emerald-950'
                        : !iface.up
                        ? 'text-slate-400'
                        : 'text-slate-700'
                    }
                  >
                    <td className="py-2 pr-2 font-sans font-semibold">{iface.name}</td>
                    <td className="py-2 px-2 capitalize">{iface.type}</td>
                    <td className="py-2 px-2">
                      {iface.ip} {isWinner && <span className="ml-1 text-emerald-700">★ RID</span>}
                    </td>
                    <td className="py-2 pl-2">
                      <button
                        type="button"
                        onClick={() => toggleInterface(iface.id)}
                        className={`rounded-md px-2.5 py-0.5 text-[10px] font-bold transition-colors ${
                          iface.up
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                        }`}
                      >
                        {iface.up ? 'UP / UP' : 'DOWN / DOWN'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Synced Cisco IOS CLI Block */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
          <span>Cisco IOS Configuration &amp; Verification</span>
          <span>Verify: show ip protocols</span>
        </div>
        <div className="space-y-1 text-[11px]">
          <div>(conf)# router eigrp 100</div>
          {manualEnabled ? (
            <div className="font-bold text-indigo-300">
              (conf-router)# eigrp router-id {manualRid}
            </div>
          ) : (
            <div className="text-slate-400">
              ! No manual router-id configured — automatic election active
            </div>
          )}
          <div className="text-emerald-400">
            R1# show ip protocols | include Router-ID → EIGRP-IPv4 Router-ID: {electedRid}
          </div>
        </div>
      </div>
    </div>
  );
}
