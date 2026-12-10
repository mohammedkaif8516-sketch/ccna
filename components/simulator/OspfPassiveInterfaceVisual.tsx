'use client';

import React, { useState, useEffect } from 'react';

type TabMode = 'passive' | 'interface-adv';
type PassiveMode = 'active' | 'passive-lan' | 'passive-default';

export default function OspfPassiveInterfaceVisual() {
  const [tab, setTab] = useState<TabMode>('passive');
  const [passiveMode, setPassiveMode] = useState<PassiveMode>('active');
  const [advMethod, setAdvMethod] = useState<'network' | 'interface'>('interface');
  const [step, setStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const lanBlocked = passiveMode === 'passive-lan' || passiveMode === 'passive-default';
  const r2Blocked = passiveMode === 'passive-default';

  const passiveCaption =
    passiveMode === 'active'
      ? 'No passive interface: R1 wastes bandwidth & exposes OSPF Hellos on the user LAN (f0/0).'
      : passiveMode === 'passive-lan'
      ? 'passive-interface f0/0: Hellos blocked toward users, yet 192.168.1.0/24 is still advertised to R2.'
      : 'passive-interface default: Hellos blocked on ALL interfaces — R2 adjacency drops until excluded.';

  const passiveCli =
    passiveMode === 'active'
      ? `router ospf 100\n  no passive-interface f0/0   ! Hellos active on all links`
      : passiveMode === 'passive-lan'
      ? `router ospf 100\n  passive-interface f0/0      ! Block Hellos on user LAN only`
      : `router ospf 100\n  passive-interface default   ! Block Hellos on ALL interfaces`;

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            OSPF Passive & Interface Mode
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-mono font-semibold border ${
              tab === 'interface-adv'
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800'
                : passiveMode === 'passive-lan'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                tab === 'interface-adv'
                  ? 'bg-indigo-500'
                  : passiveMode === 'passive-lan'
                  ? 'bg-emerald-500'
                  : 'bg-amber-500'
              }`}
            />
            {tab === 'interface-adv'
              ? 'ip ospf 100 area 10'
              : passiveMode === 'active'
              ? 'Hellos Leaking'
              : passiveMode === 'passive-lan'
              ? 'LAN Secured'
              : 'All Passive'}
          </span>
        </div>

        {/* Main Concept Tabs */}
        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1">
          <button
            type="button"
            onClick={() => setTab('passive')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'passive'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            1. Passive Interface
          </button>
          <button
            type="button"
            onClick={() => setTab('interface-adv')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'interface-adv'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            2. Interface-Level OSPF
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {tab === 'passive' ? (
          <>
            {/* Dynamic 1-Line Caption */}
            <div
              className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
                passiveMode === 'passive-lan'
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
                  : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
              }`}
            >
              <span>{passiveCaption}</span>
              <span className="font-mono text-[11px] font-bold">
                192.168.1.0/24 Advertised: YES
              </span>
            </div>

            {/* Scenario Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'active', label: 'No Passive (Problem)' },
                  { id: 'passive-lan', label: 'passive-interface f0/0 (Best)' },
                  { id: 'passive-default', label: 'passive-interface default' },
                ] as { id: PassiveMode; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPassiveMode(item.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                    passiveMode === item.id
                      ? item.id === 'passive-lan'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : item.id === 'active'
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-rose-600 text-white border-rose-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* SVG Topology */}
            <div className="w-full overflow-x-auto">
              <div className="min-w-[600px]">
                <svg viewBox="0 0 640 200" className="w-full h-auto select-none">
                  {/* Link: User LAN (f0/0) <-> R1 */}
                  <line
                    x1="140"
                    y1="95"
                    x2="275"
                    y2="95"
                    stroke={lanBlocked ? '#10b981' : '#f59e0b'}
                    strokeWidth="3.5"
                    strokeDasharray={lanBlocked ? '0' : '6 4'}
                    className="transition-colors duration-700"
                  />

                  {/* Link: R1 (f0/1) <-> R2 */}
                  <line
                    x1="365"
                    y1="95"
                    x2="500"
                    y2="95"
                    stroke={r2Blocked ? '#e11d48' : '#10b981'}
                    strokeWidth="3.5"
                    strokeDasharray={r2Blocked ? '8 6' : '0'}
                    className="transition-colors duration-700"
                  />

                  {/* Interface labels */}
                  <text x="246" y="83" className="fill-slate-500 text-[10px] font-mono">f0/0</text>
                  <text x="372" y="83" className="fill-slate-500 text-[10px] font-mono">f0/1</text>

                  {/* Left Animated Hello (R1 -> User LAN) */}
                  <g
                    style={{
                      transform: `translateX(${
                        lanBlocked
                          ? 235
                          : step === 0
                          ? 250
                          : step === 1
                          ? 195
                          : 155
                      }px)`,
                      transition: 'transform 1400ms ease-in-out',
                    }}
                  >
                    <rect
                      x="-30"
                      y="42"
                      width="60"
                      height="20"
                      rx="6"
                      fill={lanBlocked ? '#10b981' : '#f59e0b'}
                    />
                    <text x="0" y="56" textAnchor="middle" className="fill-white text-[9px] font-mono font-bold">
                      {lanBlocked ? 'BLOCKED' : 'HELLO →'}
                    </text>
                  </g>

                  {/* Right Animated Hello / LSA (R1 -> R2) */}
                  <g
                    style={{
                      transform: `translateX(${
                        r2Blocked
                          ? 405
                          : step === 0
                          ? 390
                          : step === 1
                          ? 440
                          : 485
                      }px)`,
                      transition: 'transform 1400ms ease-in-out',
                    }}
                  >
                    <rect
                      x="-36"
                      y="42"
                      width="72"
                      height="20"
                      rx="6"
                      fill={r2Blocked ? '#e11d48' : '#4f46e5'}
                    />
                    <text x="0" y="56" textAnchor="middle" className="fill-white text-[9px] font-mono font-bold">
                      {r2Blocked ? 'NO HELLO' : 'LSA + HELLO'}
                    </text>
                  </g>

                  {/* Shield on f0/0 if blocked */}
                  {lanBlocked && (
                    <g transform="translate(215, 95)">
                      <rect x="-24" y="-13" width="48" height="26" rx="6" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                      <text x="0" y="3" textAnchor="middle" className="fill-emerald-700 text-[9px] font-mono font-bold">
                        PASSIVE
                      </text>
                    </g>
                  )}

                  {/* Shield on f0/1 if default passive */}
                  {r2Blocked && (
                    <g transform="translate(425, 95)">
                      <rect x="-24" y="-13" width="48" height="26" rx="6" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                      <text x="0" y="3" textAnchor="middle" className="fill-rose-700 text-[9px] font-mono font-bold">
                        PASSIVE
                      </text>
                    </g>
                  )}

                  {/* User LAN */}
                  <g transform="translate(82, 95)">
                    <rect x="-58" y="-36" width="116" height="72" rx="12" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
                    <text x="0" y="-8" textAnchor="middle" className="fill-slate-800 text-xs font-bold">User LAN</text>
                    <text x="0" y="9" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">192.168.1.0/24</text>
                    <text x="0" y="25" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">No OSPF Routers</text>
                  </g>

                  {/* R1 */}
                  <g transform="translate(320, 95)">
                    <rect x="-46" y="-36" width="92" height="72" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="0" y="-6" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R1</text>
                    <text x="0" y="13" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">OSPF 100</text>
                  </g>

                  {/* R2 */}
                  <g transform="translate(558, 95)">
                    <rect
                      x="-58"
                      y="-36"
                      width="116"
                      height="72"
                      rx="12"
                      fill="#f8fafc"
                      stroke={r2Blocked ? '#e11d48' : '#10b981'}
                      strokeWidth="2.5"
                    />
                    <text x="0" y="-8" textAnchor="middle" className="fill-slate-800 text-xs font-bold">R2</text>
                    <text
                      x="0"
                      y="9"
                      textAnchor="middle"
                      className={`text-[10px] font-mono font-bold ${
                        r2Blocked ? 'fill-rose-600' : 'fill-emerald-700'
                      }`}
                    >
                      {r2Blocked ? 'ADJACENCY DOWN' : 'FULL ADJACENCY'}
                    </text>
                    <text x="0" y="25" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                      {r2Blocked ? 'Route Lost' : 'Learns 192.168.1.0'}
                    </text>
                  </g>

                  {/* Bottom Status Note */}
                  <g transform="translate(155, 156)">
                    <rect x="0" y="0" width="330" height="30" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                    <text x="165" y="19" textAnchor="middle" className="fill-slate-700 text-[10px] font-mono font-semibold">
                      {r2Blocked
                        ? 'Tip: Use "no passive-interface f0/1" to restore R2'
                        : '192.168.1.0/24 stays in OSPF LSDB even when f0/0 is passive'}
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            {/* CLI Block */}
            <div className="w-full overflow-x-auto">
              <pre className="min-w-[440px] rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100 leading-relaxed">
                {passiveCli}
              </pre>
            </div>
          </>
        ) : (
          /* TAB 2: INTERFACE-LEVEL NETWORK ADVERTISEMENT */
          <div className="space-y-4">
            <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-lg bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 px-3.5 py-2 text-xs font-medium text-sky-900 dark:text-sky-200">
              <span>
                {advMethod === 'interface'
                  ? 'Interface-level command enables OSPF directly on f0/0 — no wildcard mask math needed.'
                  : 'Classic network statement requires computing a wildcard mask under router ospf.'}
              </span>
              <span className="font-mono text-[11px] font-bold">Same Result in LSDB</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAdvMethod('network')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  advMethod === 'network'
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Classic (router ospf)
              </button>
              <button
                type="button"
                onClick={() => setAdvMethod('interface')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  advMethod === 'interface'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Interface-Level (Direct)
              </button>
            </div>

            <div className="w-full overflow-x-auto">
              <pre className="min-w-[460px] rounded-lg bg-slate-950 p-4 font-mono text-xs text-slate-100 leading-relaxed">
{advMethod === 'interface'
  ? `interface f0/0
  ip address 192.168.1.1 255.255.255.0
  ip ospf 100 area 10      ! ip ospf <process-id> area <area-id>
  no shutdown
  exit`
  : `router ospf 100
  network 192.168.1.0 0.0.0.255 area 10
  exit`}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Verification Footer */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-300">Verify Passive Interfaces:</span>
        <code className="rounded bg-slate-950 px-2.5 py-1 font-mono text-[11px] text-sky-300">
          show ip protocols | show ip ospf interface
        </code>
      </div>
    </div>
  );
}
