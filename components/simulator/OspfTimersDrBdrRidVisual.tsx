'use client';

import React, { useState, useEffect } from 'react';

type TabKey = 'timers' | 'drbdr' | 'rid';

export default function OspfTimersDrBdrRidVisual() {
  const [activeTab, setActiveTab] = useState<TabKey>('timers');
  const [pulseStep, setPulseStep] = useState<0 | 1 | 2>(0);

  // Tab 1: Timers state (1:4 ratio, must match on both sides)
  const [r1Fast, setR1Fast] = useState<boolean>(true);
  const [r2Fast, setR2Fast] = useState<boolean>(false);

  // Tab 2: DR/BDR Non-Preemptive Election state
  const [r3Joined, setR3Joined] = useState<boolean>(false);
  const [electionReset, setElectionReset] = useState<boolean>(false);
  const [r3PriorityZero, setR3PriorityZero] = useState<boolean>(false);

  // Tab 3: Router-ID Non-Preemptive state
  const [manualRidSet, setManualRidSet] = useState<boolean>(true);
  const [ospfCleared, setOspfCleared] = useState<boolean>(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setPulseStep((s) => ((s + 1) % 3) as 0 | 1 | 2);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  // Derived states — Tab 1
  const r1Hello = r1Fast ? 5 : 10;
  const r1Dead = r1Fast ? 20 : 40;
  const r2Hello = r2Fast ? 5 : 10;
  const r2Dead = r2Fast ? 20 : 40;
  const timersMatch = r1Fast === r2Fast;

  // Derived states — Tab 2
  const drRouter =
    r3Joined && electionReset && !r3PriorityZero ? 'R3' : 'R2';
  const bdrRouter =
    r3Joined && electionReset && !r3PriorityZero ? 'R2' : 'R1';
  const r3Role = !r3Joined
    ? 'Offline'
    : r3PriorityZero
    ? 'DROther (Opt-Out)'
    : electionReset
    ? 'DR (Elected)'
    : 'DROther (Blocked)';

  // Derived states — Tab 3
  const activeRid = manualRidSet && ospfCleared ? '1.1.1.1' : '20.20.20.20';
  const ridPending = manualRidSet && !ospfCleared;

  const captionByTab: Record<TabKey, string> = {
    timers: timersMatch
      ? r1Fast
        ? 'Timers match (5s / 20s, 1:4 ratio) — adjacency UP with 2× faster failover.'
        : 'Default timers match (10s / 40s, 1:4 ratio) — adjacency UP.'
      : `Timer mismatch (R1 ${r1Hello}s/${r1Dead}s vs R2 ${r2Hello}s/${r2Dead}s) — OSPF drops neighborship.`,
    drbdr: !r3Joined
      ? 'BDR elected first (R1), then DR (R2) — both Priority 1, higher RID wins.'
      : r3PriorityZero
      ? 'R3 has Priority 0 — excluded from DR/BDR election permanently.'
      : !electionReset
      ? 'R3 joins with Priority 100, but election is NON-PREEMPTIVE — R2 remains DR.'
      : 'OSPF restarted — R3 (Priority 100) wins DR, R2 becomes BDR.',
    rid: ridPending
      ? 'Manual router-id 1.1.1.1 saved, but non-preemptive — 20.20.20.20 stays active until reset.'
      : manualRidSet && ospfCleared
      ? 'clear ip ospf process completed — manual Router-ID 1.1.1.1 is now active.'
      : 'No manual router-id — OSPF uses highest loopback IP (20.20.20.20).',
  };

  const cliByTab: Record<TabKey, string> = {
    timers: `interface f0/0
  ip ospf hello-interval ${r1Hello}
  ip ospf dead-interval ${r1Dead}
  no shutdown
  exit`,
    drbdr: `interface f0/0
  ip ospf priority ${r3PriorityZero ? 0 : 100}
  no shutdown
  exit`,
    rid: `router ospf 100
  router-id 1.1.1.1
  exit
${ospfCleared ? 'R1# clear ip ospf process  ! Applied: 1.1.1.1' : '! Run "clear ip ospf process" to apply 1.1.1.1'}`,
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
          OSPF Timers, DR/BDR & RID
        </span>

        {/* 3-Tab Switcher */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'timers', label: '1. Timers (1:4)' },
              { id: 'drbdr', label: '2. DR/BDR Priority' },
              { id: 'rid', label: '3. Router-ID' },
            ] as { id: TabKey; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            (activeTab === 'timers' && !timersMatch) ||
            (activeTab === 'drbdr' && r3Joined && !electionReset && !r3PriorityZero) ||
            (activeTab === 'rid' && ridPending)
              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
              : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
          }`}
        >
          <span>{captionByTab[activeTab]}</span>
          <span className="font-mono text-[11px] font-bold">
            {activeTab === 'timers'
              ? timersMatch
                ? 'FULL UP'
                : 'DOWN'
              : activeTab === 'drbdr'
              ? `DR: ${drRouter} | BDR: ${bdrRouter}`
              : `RID: ${activeRid}`}
          </span>
        </div>

        {/* TAB 1: OSPF TIMERS */}
        {activeTab === 'timers' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setR1Fast(true);
                  setR2Fast(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  !timersMatch
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Mismatch (R1 Fast, R2 Default)
              </button>
              <button
                type="button"
                onClick={() => {
                  setR1Fast(true);
                  setR2Fast(true);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  r1Fast && r2Fast
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Match Both Fast (5s / 20s)
              </button>
              <button
                type="button"
                onClick={() => {
                  setR1Fast(false);
                  setR2Fast(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  !r1Fast && !r2Fast
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Default Both (10s / 40s)
              </button>
            </div>

            <div className="w-full overflow-x-auto">
              <div className="min-w-[580px]">
                <svg viewBox="0 0 620 175" className="w-full h-auto select-none">
                  <line
                    x1="145"
                    y1="88"
                    x2="475"
                    y2="88"
                    stroke={timersMatch ? '#10b981' : '#e11d48'}
                    strokeWidth="3.5"
                    strokeDasharray={timersMatch ? '0' : '8 6'}
                    className="transition-colors duration-700"
                  />

                  {/* Moving Hello */}
                  <g
                    style={{
                      transform: `translateX(${
                        timersMatch
                          ? pulseStep === 0
                            ? 175
                            : pulseStep === 1
                            ? 310
                            : 430
                          : pulseStep === 0
                          ? 175
                          : 265
                      }px)`,
                      transition: 'transform 1350ms ease-in-out',
                    }}
                  >
                    <rect
                      x="-46"
                      y="32"
                      width="92"
                      height="24"
                      rx="6"
                      fill={timersMatch ? '#10b981' : '#e11d48'}
                    />
                    <text x="0" y="48" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
                      H:{r1Hello}s / D:{r1Dead}s
                    </text>
                  </g>

                  {/* Center Gate */}
                  <g transform="translate(310, 128)">
                    <rect
                      x="-86"
                      y="-16"
                      width="172"
                      height="32"
                      rx="8"
                      fill={timersMatch ? '#ecfdf5' : '#fff1f2'}
                      stroke={timersMatch ? '#10b981' : '#e11d48'}
                      strokeWidth="1.5"
                    />
                    <text
                      x="0"
                      y="4"
                      textAnchor="middle"
                      className={`text-[10px] font-mono font-bold ${
                        timersMatch ? 'fill-emerald-700' : 'fill-rose-700'
                      }`}
                    >
                      {timersMatch ? 'Timers Match → FULL' : 'Mismatch → Hello Dropped'}
                    </text>
                  </g>

                  {/* R1 */}
                  <g transform="translate(88, 88)">
                    <rect x="-56" y="-38" width="112" height="76" rx="12" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="0" y="-12" textAnchor="middle" className="fill-indigo-700 text-sm font-bold">R1 (f0/0)</text>
                    <text x="0" y="8" textAnchor="middle" className="fill-slate-700 text-[10px] font-mono font-semibold">
                      Hello: {r1Hello}s
                    </text>
                    <text x="0" y="24" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                      Dead: {r1Dead}s
                    </text>
                  </g>

                  {/* R2 */}
                  <g transform="translate(532, 88)">
                    <rect
                      x="-56"
                      y="-38"
                      width="112"
                      height="76"
                      rx="12"
                      fill="#f8fafc"
                      stroke={timersMatch ? '#10b981' : '#e11d48'}
                      strokeWidth="2.5"
                    />
                    <text x="0" y="-12" textAnchor="middle" className="fill-slate-800 text-sm font-bold">R2 (f0/0)</text>
                    <text x="0" y="8" textAnchor="middle" className="fill-slate-700 text-[10px] font-mono font-semibold">
                      Hello: {r2Hello}s
                    </text>
                    <text x="0" y="24" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                      Dead: {r2Dead}s
                    </text>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DR/BDR NON-PREEMPTIVE ELECTION */}
        {activeTab === 'drbdr' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setR3Joined(false);
                  setElectionReset(false);
                  setR3PriorityZero(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  !r3Joined
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                1. Initial (R1 & R2)
              </button>
              <button
                type="button"
                onClick={() => {
                  setR3Joined(true);
                  setElectionReset(false);
                  setR3PriorityZero(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  r3Joined && !electionReset && !r3PriorityZero
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                2. R3 Joins (Prio 100 — No Preempt)
              </button>
              <button
                type="button"
                onClick={() => {
                  setR3Joined(true);
                  setElectionReset(true);
                  setR3PriorityZero(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  r3Joined && electionReset && !r3PriorityZero
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                3. After Reset (R3 Wins DR)
              </button>
              <button
                type="button"
                onClick={() => {
                  setR3Joined(true);
                  setElectionReset(true);
                  setR3PriorityZero(true);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  r3PriorityZero
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                R3 Priority 0 (Never DR/BDR)
              </button>
            </div>

            <div className="w-full overflow-x-auto">
              <div className="min-w-[580px]">
                <svg viewBox="0 0 620 195" className="w-full h-auto select-none">
                  {/* BMA Bus */}
                  <rect x="60" y="138" width="500" height="34" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
                  <text x="310" y="159" textAnchor="middle" className="fill-slate-600 text-[11px] font-mono font-bold">
                    BMA Broadcast Segment • Non-Preemptive Election
                  </text>

                  {/* R1 */}
                  <line x1="120" y1="88" x2="120" y2="138" stroke="#64748b" strokeWidth="2.5" />
                  <g transform="translate(120, 56)">
                    <rect
                      x="-64"
                      y="-32"
                      width="128"
                      height="64"
                      rx="10"
                      fill={bdrRouter === 'R1' ? '#eef2ff' : '#f8fafc'}
                      stroke={bdrRouter === 'R1' ? '#4f46e5' : '#94a3b8'}
                      strokeWidth="2"
                    />
                    <text x="0" y="-10" textAnchor="middle" className="fill-slate-800 text-xs font-bold">R1 (RID 1.1.1.1)</text>
                    <text x="0" y="6" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">Priority: 1</text>
                    <text x="0" y="22" textAnchor="middle" className="fill-indigo-700 text-[10px] font-mono font-bold">
                      {bdrRouter === 'R1' ? 'BDR' : 'DROther'}
                    </text>
                  </g>

                  {/* R2 */}
                  <line x1="310" y1="88" x2="310" y2="138" stroke="#10b981" strokeWidth="2.5" />
                  <g transform="translate(310, 56)">
                    <rect
                      x="-64"
                      y="-32"
                      width="128"
                      height="64"
                      rx="10"
                      fill={drRouter === 'R2' ? '#ecfdf5' : '#eef2ff'}
                      stroke={drRouter === 'R2' ? '#10b981' : '#4f46e5'}
                      strokeWidth="2.5"
                    />
                    <text x="0" y="-10" textAnchor="middle" className="fill-slate-800 text-xs font-bold">R2 (RID 2.2.2.2)</text>
                    <text x="0" y="6" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">Priority: 1</text>
                    <text
                      x="0"
                      y="22"
                      textAnchor="middle"
                      className={`text-[10px] font-mono font-bold ${
                        drRouter === 'R2' ? 'fill-emerald-700' : 'fill-indigo-700'
                      }`}
                    >
                      {drRouter === 'R2' ? 'DR (Active)' : 'BDR'}
                    </text>
                  </g>

                  {/* R3 */}
                  <line
                    x1="500"
                    y1="88"
                    x2="500"
                    y2="138"
                    stroke={r3Joined ? (drRouter === 'R3' ? '#10b981' : '#f59e0b') : '#cbd5e1'}
                    strokeWidth="2.5"
                    strokeDasharray={r3Joined ? '0' : '6 4'}
                  />
                  <g transform="translate(500, 56)" opacity={r3Joined ? 1 : 0.45}>
                    <rect
                      x="-72"
                      y="-32"
                      width="144"
                      height="64"
                      rx="10"
                      fill={
                        drRouter === 'R3'
                          ? '#ecfdf5'
                          : r3PriorityZero
                          ? '#fff1f2'
                          : r3Joined
                          ? '#fffbeb'
                          : '#f8fafc'
                      }
                      stroke={
                        drRouter === 'R3'
                          ? '#10b981'
                          : r3PriorityZero
                          ? '#e11d48'
                          : r3Joined
                          ? '#f59e0b'
                          : '#94a3b8'
                      }
                      strokeWidth="2.5"
                    />
                    <text x="0" y="-10" textAnchor="middle" className="fill-slate-800 text-xs font-bold">R3 (RID 3.3.3.3)</text>
                    <text x="0" y="6" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                      Priority: {r3PriorityZero ? 0 : 100}
                    </text>
                    <text
                      x="0"
                      y="22"
                      textAnchor="middle"
                      className={`text-[10px] font-mono font-bold ${
                        drRouter === 'R3'
                          ? 'fill-emerald-700'
                          : r3PriorityZero
                          ? 'fill-rose-600'
                          : 'fill-amber-700'
                      }`}
                    >
                      {r3Role}
                    </text>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ROUTER-ID NON-PREEMPTIVE */}
        {activeTab === 'rid' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setManualRidSet(true);
                  setOspfCleared(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  ridPending
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Set router-id 1.1.1.1 (Before Reset)
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualRidSet(true);
                  setOspfCleared(true);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  manualRidSet && ospfCleared
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Run clear ip ospf process
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { rank: '1st Priority', label: 'Manual router-id', val: '1.1.1.1', active: activeRid === '1.1.1.1', pending: ridPending },
                { rank: '2nd Priority', label: 'Highest Loopback IP', val: '20.20.20.20', active: activeRid === '20.20.20.20', pending: false },
                { rank: '3rd Priority', label: 'Highest Physical IP', val: '192.168.1.1', active: false, pending: false },
              ].map((item) => (
                <div
                  key={item.rank}
                  className={`rounded-lg border p-3 transition-colors ${
                    item.active
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : item.pending
                      ? 'border-amber-300 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mb-1">
                    <span>{item.rank}</span>
                    {item.active && (
                      <span className="rounded bg-emerald-600 text-white px-1.5 py-0.5 font-bold">ACTIVE</span>
                    )}
                    {item.pending && (
                      <span className="rounded bg-amber-600 text-white px-1.5 py-0.5 font-bold">PENDING</span>
                    )}
                  </div>
                  <div className="text-xs font-bold">{item.label}</div>
                  <div className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300 mt-0.5">
                    {item.val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Live CLI Footer */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            IOS Configuration
          </span>
          <code className="text-[11px] font-mono text-slate-500">
            show ip ospf neighbor | show ip protocols
          </code>
        </div>
        <div className="w-full overflow-x-auto">
          <pre className="min-w-[440px] rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100 leading-relaxed">
            {cliByTab[activeTab]}
          </pre>
        </div>
      </div>
    </div>
  );
}
