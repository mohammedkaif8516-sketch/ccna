'use client';

import React, { useState, useEffect } from 'react';

type TopologyMode = 'broadcast' | 'drother' | 'p2p';

interface StateNode {
  id: string;
  label: string;
  packet: string;
  caption: string;
  x: number;
}

const STATES: StateNode[] = [
  {
    id: 'down',
    label: 'Down',
    packet: 'No Hello',
    caption: 'Down: No Hello received from neighbor yet — initial silent state.',
    x: 52,
  },
  {
    id: 'init',
    label: 'Init',
    packet: 'Hello (1-way)',
    caption: 'Init: Hello received, but local Router-ID is not listed in it yet.',
    x: 142,
  },
  {
    id: 'twoway',
    label: 'Two-Way',
    packet: 'Hello (2-way)',
    caption: 'Two-Way: Bidirectional Hellos confirmed — DR/BDR election happens here.',
    x: 232,
  },
  {
    id: 'exstart',
    label: 'ExStart',
    packet: 'Empty DBD',
    caption: 'ExStart: Master/Slave negotiation and initial sequence number agreed.',
    x: 322,
  },
  {
    id: 'exchange',
    label: 'Exchange',
    packet: 'DBD Summary',
    caption: 'Exchange: Routers swap DBD packets to compare LSDB summaries.',
    x: 412,
  },
  {
    id: 'loading',
    label: 'Loading',
    packet: 'LSR / LSU',
    caption: 'Loading: Missing LSAs are requested (LSR) and delivered (LSU).',
    x: 502,
  },
  {
    id: 'full',
    label: 'Full',
    packet: 'LSAck • Synced',
    caption: 'Full: Identical LSDBs — adjacency complete and routes installed.',
    x: 592,
  },
];

export default function OspfAdjacencyStatesVisual() {
  const [mode, setMode] = useState<TopologyMode>('broadcast');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const maxIdx = mode === 'drother' ? 2 : 6;
  const activeIdx = Math.min(stepIdx, maxIdx);
  const current = STATES[activeIdx];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev >= maxIdx ? 0 : prev + 1));
    }, 1700);
    return () => clearInterval(timer);
  }, [isPlaying, maxIdx]);

  const handleModeChange = (next: TopologyMode) => {
    setMode(next);
    setStepIdx(0);
    setIsPlaying(true);
  };

  const getDynamicCaption = () => {
    if (mode === 'drother' && activeIdx === 2) {
      return 'Two-Way (Final): Two DROthers stop here by design — no full LSDB exchange needed.';
    }
    if (mode === 'p2p' && activeIdx === 2) {
      return 'Two-Way (P2P): Point-to-point link skips DR/BDR election and moves straight to ExStart.';
    }
    return current.caption;
  };

  const routesInstalled = activeIdx === 6;

  return (
    <div className="w-full space-y-4 font-sans text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            OSPF 7-State Machine
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
              routesInstalled
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : mode === 'drother' && activeIdx === 2
                ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                : 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                routesInstalled
                  ? 'bg-emerald-500'
                  : mode === 'drother' && activeIdx === 2
                  ? 'bg-amber-500'
                  : 'bg-sky-500'
              }`}
            />
            {current.label.toUpperCase()}
          </span>
        </div>

        {/* Network Type / Behavior Toggle */}
        <div className="flex flex-wrap items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-1 gap-1">
          {(
            [
              { id: 'broadcast', label: 'Broadcast (Full)' },
              { id: 'drother', label: 'DROther ↔ DROther' },
              { id: 'p2p', label: 'Point-to-Point' },
            ] as { id: TopologyMode; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleModeChange(item.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                mode === item.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        {/* Dynamic 1-Line Caption */}
        <div
          className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-xs font-medium border ${
            routesInstalled
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
              : mode === 'drother' && activeIdx === 2
              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
              : 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900 text-sky-900 dark:text-sky-200'
          }`}
        >
          <span>{getDynamicCaption()}</span>
          <span className="font-mono text-[11px] font-bold">
            {routesInstalled ? 'Routes Installed' : `State ${activeIdx + 1} / ${maxIdx + 1}`}
          </span>
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono text-slate-500">
            Click any state node to inspect
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((prev) => (prev >= maxIdx ? 0 : prev + 1));
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Step
            </button>
            <button
              type="button"
              onClick={() => {
                setStepIdx(0);
                setIsPlaying(true);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Reset
            </button>
          </div>
        </div>

        {/* SVG State Timeline */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[640px]">
            <svg viewBox="0 0 644 195" className="w-full h-auto select-none">
              {/* Base Connector Track */}
              <line x1="52" y1="88" x2="592" y2="88" stroke="#e2e8f0" strokeWidth="4" />

              {/* Active Progress Track */}
              <line
                x1="52"
                y1="88"
                x2={STATES[activeIdx].x}
                y2="88"
                stroke={routesInstalled ? '#10b981' : '#4f46e5'}
                strokeWidth="4"
                style={{ transition: 'all 1200ms ease-in-out' }}
              />

              {/* Moving Packet Indicator */}
              <g
                style={{
                  transform: `translateX(${STATES[activeIdx].x}px)`,
                  transition: 'transform 1200ms ease-in-out',
                }}
              >
                <rect
                  x="-46"
                  y="18"
                  width="92"
                  height="26"
                  rx="7"
                  fill={routesInstalled ? '#10b981' : '#4f46e5'}
                />
                <text
                  x="0"
                  y="35"
                  textAnchor="middle"
                  className="fill-white text-[10px] font-mono font-bold"
                >
                  {current.packet}
                </text>
              </g>

              {/* State Nodes */}
              {STATES.map((st, idx) => {
                const isDisabled = idx > maxIdx;
                const isCurrent = idx === activeIdx;
                const isPassed = idx < activeIdx;

                return (
                  <g
                    key={st.id}
                    transform={`translate(${st.x}, 88)`}
                    onClick={() => {
                      if (!isDisabled) {
                        setIsPlaying(false);
                        setStepIdx(idx);
                      }
                    }}
                    className={isDisabled ? 'opacity-35 cursor-not-allowed' : 'cursor-pointer'}
                  >
                    <circle
                      r={isCurrent ? 22 : 18}
                      fill={
                        isCurrent
                          ? st.id === 'full'
                            ? '#10b981'
                            : '#4f46e5'
                          : isPassed
                          ? '#eef2ff'
                          : '#f8fafc'
                      }
                      stroke={
                        isCurrent
                          ? st.id === 'full'
                            ? '#059669'
                            : '#3730a3'
                          : isPassed
                          ? '#6366f1'
                          : '#94a3b8'
                      }
                      strokeWidth="2.5"
                      className="transition-all duration-500"
                    />
                    <text
                      x="0"
                      y="4"
                      textAnchor="middle"
                      className={`text-[11px] font-bold ${
                        isCurrent ? 'fill-white' : 'fill-slate-700'
                      }`}
                    >
                      {idx + 1}
                    </text>
                    <text
                      x="0"
                      y="38"
                      textAnchor="middle"
                      className={`text-[11px] font-semibold ${
                        isCurrent ? 'fill-indigo-700 dark:fill-indigo-300' : 'fill-slate-600'
                      }`}
                    >
                      {st.label}
                    </text>

                    {/* Milestone Badges */}
                    {st.id === 'twoway' && (
                      <g transform="translate(0, 56)">
                        <rect
                          x="-44"
                          y="-10"
                          width="88"
                          height="20"
                          rx="5"
                          fill={mode === 'p2p' ? '#f1f5f9' : '#fef3c7'}
                          stroke={mode === 'p2p' ? '#94a3b8' : '#f59e0b'}
                        />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          className={`text-[9px] font-mono font-bold ${
                            mode === 'p2p' ? 'fill-slate-500' : 'fill-amber-800'
                          }`}
                        >
                          {mode === 'p2p' ? 'Skip Election' : 'DR/BDR Elect'}
                        </text>
                      </g>
                    )}

                    {st.id === 'full' && (
                      <g transform="translate(0, 56)">
                        <rect
                          x="-42"
                          y="-10"
                          width="84"
                          height="20"
                          rx="5"
                          fill="#ecfdf5"
                          stroke="#10b981"
                        />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          className="fill-emerald-700 text-[9px] font-mono font-bold"
                        >
                          Install Routes
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Verification Footer */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          Verify stable state in CLI:
        </span>
        <code className="rounded bg-slate-950 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
          show ip ospf neighbor → {mode === 'drother' ? '2WAY/DROTHER' : 'FULL'}
        </code>
      </div>
    </div>
  );
}
