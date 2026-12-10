'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabMode = 'states' | 'rid';

interface StateStepInfo {
  index: number;
  name: string;
  shortDesc: string;
  caption: string;
}

const NEIGHBOR_STATES: StateStepInfo[] = [
  {
    index: 0,
    name: 'Down',
    shortDesc: 'No Hellos heard yet',
    caption: 'Down State: no OSPF Hello packets received from the neighbor yet.',
  },
  {
    index: 1,
    name: 'Init',
    shortDesc: 'Hello received, own RID absent',
    caption: 'Init State: Hello received from peer, but your own Router ID does not appear in its Neighbor list yet.',
  },
  {
    index: 2,
    name: '2-Way',
    shortDesc: 'Bidirectional Hello confirmed',
    caption: '2-Way State: bidirectional communication confirmed; DR/BDR election happens on broadcast segments here.',
  },
  {
    index: 3,
    name: 'ExStart',
    shortDesc: 'Master/Slave & DBD sequence',
    caption: 'ExStart State: routers negotiate Master/Slave roles and initial Database Description (DBD) sequence numbers.',
  },
  {
    index: 4,
    name: 'Exchange',
    shortDesc: 'DBD summaries exchanged',
    caption: 'Exchange State: routers send DBD packet summaries of their LSDBs and request missing LSAs (LSR).',
  },
  {
    index: 5,
    name: 'Loading',
    shortDesc: 'LSR / LSU / LSAck exchange',
    caption: 'Loading State: routers send LSRs, receive LSUs containing full LSAs, and confirm with LSAcks.',
  },
  {
    index: 6,
    name: 'Full',
    shortDesc: 'LSDBs synchronized & adjacent',
    caption: 'Full State: both routers share identical LSDBs and are fully adjacent—SPF can now compute routes.',
  },
];

interface RidIface {
  id: string;
  name: string;
  kind: 'loopback' | 'physical';
  ip: string;
  num: number;
  up: boolean;
}

const INIT_RID_IFACES: RidIface[] = [
  { id: 'lo0', name: 'Loopback 0', kind: 'loopback', ip: '1.1.1.1', num: 16843009, up: true },
  { id: 'lo1', name: 'Loopback 1', kind: 'loopback', ip: '10.1.1.1', num: 167837953, up: true },
  { id: 'fa00', name: 'FastEthernet 0/0', kind: 'physical', ip: '172.16.10.1', num: 2886732289, up: true },
  { id: 'gi00', name: 'GigabitEthernet 0/0', kind: 'physical', ip: '192.168.100.1', num: 3232261121, up: true },
];

export default function OspfRouterIdAndStatesVisual() {
  const [tab, setTab] = useState<TabMode>('states');
  const [stateIdx, setStateIdx] = useState<number>(6);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [manualRidOn, setManualRidOn] = useState<boolean>(false);
  const [manualRid, setManualRid] = useState<string>('5.5.5.5');
  const [ifaces, setIfaces] = useState<RidIface[]>(INIT_RID_IFACES);

  const maxIdx = NEIGHBOR_STATES.length - 1;

  const resetStates = useCallback(() => {
    setStateIdx(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isPlaying || tab !== 'states') return;
    const timer = setInterval(() => {
      setStateIdx((prev) => {
        if (prev >= maxIdx) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1200);
    return () => clearInterval(timer);
  }, [isPlaying, tab, maxIdx]);

  const upLo = ifaces
    .filter((i) => i.kind === 'loopback' && i.up)
    .sort((a, b) => b.num - a.num);
  const upPhys = ifaces
    .filter((i) => i.kind === 'physical' && i.up)
    .sort((a, b) => b.num - a.num);

  let electedRid = 'None (No UP IP)';
  let ridTier: 1 | 2 | 3 | 0 = 0;
  let ridReason = '';

  if (manualRidOn) {
    electedRid = manualRid;
    ridTier = 1;
    ridReason = `Manual router-id ${manualRid} (highest priority)`;
  } else if (upLo.length > 0) {
    electedRid = upLo[0].ip;
    ridTier = 2;
    ridReason = `Highest UP Loopback (${upLo[0].name}: ${upLo[0].ip})`;
  } else if (upPhys.length > 0) {
    electedRid = upPhys[0].ip;
    ridTier = 3;
    ridReason = `Highest UP Physical IP (${upPhys[0].name}: ${upPhys[0].ip})`;
  } else {
    ridReason = 'No manual RID or UP IP interface active';
  }

  const activeStateInfo = NEIGHBOR_STATES[stateIdx] ?? NEIGHBOR_STATES[0];

  const getCaption = (): string => {
    if (tab === 'states') {
      return activeStateInfo.caption;
    }
    if (ridTier === 1) {
      return `OSPF Router ID (${electedRid}): set manually via "router-id ${manualRid}"—overrides loopback and physical IPs.`;
    }
    if (ridTier === 2) {
      return `OSPF Router ID (${electedRid}): no manual router-id configured, so the highest UP Loopback IP wins over physical IPs.`;
    }
    if (ridTier === 3) {
      return `OSPF Router ID (${electedRid}): no UP loopbacks available, so OSPF picks the highest UP physical interface IP.`;
    }
    return 'No OSPF Router ID elected: bring up an interface with an IP or configure router-id manually.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSPF · Adjacency &amp; RID
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Neighbour States (Down → Full) &amp; Router ID Selection
            </h3>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('states')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'states'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              7 Neighbour States
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setTab('rid');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'rid'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Router ID Election
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {tab === 'states' ? (
            <>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                State {stateIdx + 1}/7: {activeStateInfo.name} · {activeStateInfo.shortDesc}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (stateIdx >= maxIdx) setStateIdx(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                >
                  {isPlaying ? 'Pause' : stateIdx >= maxIdx ? 'Replay' : 'Walk States'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStateIdx((s) => (s < maxIdx ? s + 1 : 0));
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Next State
                </button>
                <button
                  type="button"
                  onClick={resetStates}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setManualRidOn((m) => !m)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    manualRidOn
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Manual router-id: {manualRidOn ? 'ON ✓' : 'OFF'}
                </button>
                {manualRidOn &&
                  ['5.5.5.5', '2.2.2.20'].map((val) => (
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
              <span className="font-mono text-xs font-bold text-emerald-700">
                Router ID: {electedRid}
              </span>
            </>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            tab === 'states' && stateIdx === maxIdx
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              tab === 'states' && stateIdx === maxIdx ? 'bg-emerald-500' : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {tab === 'states' ? (
          <div className="space-y-4">
            {/* 7-State Pipeline */}
            <div className="w-full overflow-x-auto">
              <div className="min-w-[580px]">
                <svg viewBox="0 0 660 155" className="h-auto w-full select-none">
                  {NEIGHBOR_STATES.map((st, idx) => {
                    const x = 14 + idx * 91;
                    const isCurrent = idx === stateIdx;
                    const isDone = idx < stateIdx;
                    const fill = isCurrent
                      ? idx === maxIdx
                        ? '#10b981'
                        : '#4f46e5'
                      : isDone
                      ? '#ecfdf5'
                      : '#f8fafc';
                    const stroke = isCurrent
                      ? idx === maxIdx
                        ? '#10b981'
                        : '#4f46e5'
                      : isDone
                      ? '#10b981'
                      : '#cbd5e1';

                    return (
                      <g
                        key={st.name}
                        transform={`translate(${x}, 24)`}
                        onClick={() => {
                          setIsPlaying(false);
                          setStateIdx(idx);
                        }}
                        className="cursor-pointer"
                      >
                        {idx < NEIGHBOR_STATES.length - 1 && (
                          <line
                            x1="78"
                            y1="30"
                            x2="91"
                            y2="30"
                            stroke={idx < stateIdx ? '#10b981' : '#cbd5e1'}
                            strokeWidth="2.5"
                          />
                        )}
                        <rect
                          width="78"
                          height="60"
                          rx="9"
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={isCurrent ? '2.4' : '1.5'}
                          className="transition-all duration-300"
                        />
                        <text
                          x="39"
                          y="24"
                          textAnchor="middle"
                          className={`font-mono text-[10px] font-bold ${
                            isCurrent ? 'fill-white' : isDone ? 'fill-emerald-900' : 'fill-slate-700'
                          }`}
                        >
                          {idx + 1}. {st.name}
                        </text>
                        <text
                          x="39"
                          y="42"
                          textAnchor="middle"
                          className={`text-[7.5px] font-medium ${
                            isCurrent ? 'fill-white/90' : 'fill-slate-500'
                          }`}
                        >
                          {idx === maxIdx ? 'LSDB Synced ✓' : `Step ${idx + 1}`}
                        </text>
                      </g>
                    );
                  })}

                  {/* Active State Detail Strip */}
                  <g transform="translate(14, 102)">
                    <rect width="632" height="40" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
                    <text x="16" y="24" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                      {activeStateInfo.name}:
                    </text>
                    <text x="112" y="24" className="fill-slate-600 text-[10.5px]">
                      {activeStateInfo.shortDesc}
                    </text>
                  </g>
                </svg>
              </div>
            </div>
          </div>
        ) : (
          /* TAB 2: ROUTER ID ELECTION & INTERFACE TOGGLES */
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div
                className={`rounded-xl border p-3 ${
                  ridTier === 1
                    ? 'border-indigo-400 bg-indigo-50/70'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="text-[10px] font-bold uppercase text-indigo-700">1. Manual</div>
                <div className="mt-1 font-mono text-xs font-bold text-slate-900">
                  {manualRidOn ? `${manualRid} ★` : 'Not set'}
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500">router-id &lt;IP&gt;</div>
              </div>

              <div
                className={`rounded-xl border p-3 ${
                  ridTier === 2
                    ? 'border-emerald-400 bg-emerald-50/70'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="text-[10px] font-bold uppercase text-emerald-700">2. Loopback</div>
                <div className="mt-1 font-mono text-xs font-bold text-slate-900">
                  {upLo.length > 0 ? `${upLo[0].ip} (${upLo[0].name})` : 'No UP Loopback'}
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500">Highest UP loopback IP</div>
              </div>

              <div
                className={`rounded-xl border p-3 ${
                  ridTier === 3
                    ? 'border-amber-400 bg-amber-50/70'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="text-[10px] font-bold uppercase text-amber-700">3. Physical</div>
                <div className="mt-1 font-mono text-xs font-bold text-slate-900">
                  {upPhys.length > 0 ? `${upPhys[0].ip} (${upPhys[0].name})` : 'No UP Physical'}
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500">Highest UP physical IP</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ifaces.map((iface) => {
                const isWinner =
                  !manualRidOn &&
                  iface.up &&
                  ((ridTier === 2 && upLo[0]?.id === iface.id) ||
                    (ridTier === 3 && upPhys[0]?.id === iface.id));
                return (
                  <div
                    key={iface.id}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                      isWinner
                        ? 'border-emerald-400 bg-emerald-50/70 font-semibold'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <span className="font-mono font-bold text-slate-900">{iface.name}</span>
                      <span className="ml-2 font-mono text-[11px] text-slate-600">{iface.ip}</span>
                      {isWinner && (
                        <span className="ml-2 rounded bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                          RID ★
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setIfaces((prev) =>
                          prev.map((item) =>
                            item.id === iface.id ? { ...item, up: !item.up } : item
                          )
                        )
                      }
                      className={`rounded-md px-2.5 py-1 font-mono text-[10px] font-bold ${
                        iface.up
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                      }`}
                    >
                      {iface.up ? 'UP' : 'DOWN'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="rounded-lg bg-slate-950 px-3.5 py-2.5 font-mono text-[11px] text-slate-200">
              <div className="text-slate-400">! Active Selection Reason: {ridReason}</div>
              <div className="mt-0.5 text-emerald-400">
                R1# show ip protocols | include Routing Protocol is &quot;ospf 1&quot;|Router ID → Router ID {electedRid}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
