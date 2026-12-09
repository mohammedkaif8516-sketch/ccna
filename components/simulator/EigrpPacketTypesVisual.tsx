'use client';

import React, { useState, useEffect, useCallback } from 'react';

type FlowMode = 'convergence' | 'query-reply' | 'sia';

interface PacketMeta {
  num: string;
  name: string;
  delivery: string;
  role: string;
}

const PACKET_LIST: PacketMeta[] = [
  { num: '1', name: 'Hello', delivery: 'Multicast 224.0.0.10', role: 'Form & keep neighbors (5s / 15s)' },
  { num: '2', name: 'Update', delivery: 'Unicast (Full) / Mcast (Partial)', role: 'Share routing info' },
  { num: '3', name: 'ACK', delivery: 'Unicast (RTP)', role: 'Confirm Update & Reply' },
  { num: '4', name: 'Query', delivery: 'Multicast 224.0.0.10', role: 'Ask for alternate path' },
  { num: '5', name: 'Reply', delivery: 'Unicast (ACKed)', role: 'Return alternate route' },
  { num: '6', name: 'SIA Query', delivery: 'Unicast (every 60s)', role: 'Check on delayed Query' },
  { num: '7', name: 'SIA Reply', delivery: 'Unicast', role: 'Confirm still searching' },
];

export default function EigrpPacketTypesVisual() {
  const [flow, setFlow] = useState<FlowMode>('convergence');
  const [step, setStep] = useState<number>(0); // 0..3
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleFlowChange = (next: FlowMode) => {
    setFlow(next);
    setStep(0);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1450);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const getCaption = (): string => {
    if (flow === 'convergence') {
      if (step === 0) {
        return 'Discovery: R1 and R2 start EIGRP and prepare to form a neighborship (Hello 5s / Hold-down 15s).';
      }
      if (step === 1) {
        return '1. Hello ↔ Hello (Multicast 224.0.0.10): neighborship established; 3 missed Hellos (15s) removes the peer.';
      }
      if (step === 2) {
        return '2. Update → (Unicast for full initial sync; Multicast 224.0.0.10 for partial post-convergence changes).';
      }
      return '3. ← ACK (Unicast via RTP): confirms reliable delivery of Updates — topology is now converged!';
    }

    if (flow === 'query-reply') {
      if (step === 0) {
        return 'Best Path Down: R1 loses its primary route and has NO Feasible Successor in its topology table.';
      }
      if (step === 1) {
        return '4. Query → (Multicast 224.0.0.10): R1 asks neighbors for an alternate route — route enters Active state.';
      }
      if (step === 2) {
        return '5. ← Reply (Unicast): R2 responds with an alternate path to the queried network.';
      }
      return '3. ACK → (Unicast via RTP): R1 acknowledges the Reply and installs the alternate route.';
    }

    // SIA Flow
    if (step === 0) {
      return 'Delayed Reply: R1 sent a Query, but 60 seconds pass with no Reply from R2.';
    }
    if (step === 1) {
      return '60s (Round 1): R1 sends SIA Query ("still working on it?") → R2 answers with SIA Reply.';
    }
    if (step === 2) {
      return '120s (Round 2): SIA Query / SIA Reply repeats every 60 seconds — up to 3 rounds total.';
    }
    return '180s (3 × 60s Expired): still no Reply after 3 rounds — R1 removes the queried route from its topology table.';
  };

  const getPacketLabel = (): { text: string; dir: 'right' | 'left' | 'both'; color: string } | null => {
    if (step === 0) return null;
    if (flow === 'convergence') {
      if (step === 1) return { text: 'HELLO ↔ HELLO (224.0.0.10)', dir: 'both', color: '#4f46e5' };
      if (step === 2) return { text: 'UPDATE (Unicast / Mcast) →', dir: 'right', color: '#10b981' };
      return { text: '← RTP ACK (Unicast)', dir: 'left', color: '#0ea5e9' };
    }
    if (flow === 'query-reply') {
      if (step === 1) return { text: 'QUERY (224.0.0.10) →', dir: 'right', color: '#d97706' };
      if (step === 2) return { text: '← REPLY (Unicast)', dir: 'left', color: '#10b981' };
      return { text: 'RTP ACK (Unicast) →', dir: 'right', color: '#0ea5e9' };
    }
    if (step === 1) return { text: '60s: SIA QUERY ↔ SIA REPLY', dir: 'both', color: '#d97706' };
    if (step === 2) return { text: '120s: SIA QUERY ↔ SIA REPLY', dir: 'both', color: '#d97706' };
    return { text: '180s: NO REPLY → ROUTE REMOVED ✕', dir: 'both', color: '#e11d48' };
  };

  const pkt = getPacketLabel();

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              EIGRP · 7 Packets
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              EIGRP Packet Types &amp; Exchange Flows
            </h3>
          </div>

          {/* 3-Flow Selector */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleFlowChange('convergence')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                flow === 'convergence'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Hello / Update / ACK
            </button>
            <button
              type="button"
              onClick={() => handleFlowChange('query-reply')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                flow === 'query-reply'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Query / Reply
            </button>
            <button
              type="button"
              onClick={() => handleFlowChange('sia')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                flow === 'sia'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              SIA Query / Reply
            </button>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            {flow === 'convergence'
              ? 'Hello: 5s · Hold-down: 15s (1:3 ratio)'
              : flow === 'query-reply'
              ? 'Triggered when Successor fails & no Feasible Successor exists'
              : 'SIA Follow-up: 3 × 60s = 180s before route removal'}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (step >= maxStep) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Play Flow'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStep((s) => (s < maxStep ? s + 1 : 0));
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Step ({step}/{maxStep})
            </button>
            <button
              type="button"
              onClick={resetSim}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            flow === 'sia' && step === 3
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : flow === 'sia' || (flow === 'query-reply' && step === 1)
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              flow === 'sia' && step === 3
                ? 'animate-pulse bg-rose-500'
                : flow === 'sia' || (flow === 'query-reply' && step === 1)
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: R1 <-> R2 Packet Exchange */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
              {/* Top Wire (R1 -> R2) */}
              <line
                x1="176"
                y1="90"
                x2="484"
                y2="90"
                stroke={
                  pkt && (pkt.dir === 'right' || pkt.dir === 'both')
                    ? pkt.color
                    : '#cbd5e1'
                }
                strokeWidth={pkt && (pkt.dir === 'right' || pkt.dir === 'both') ? '4' : '2.5'}
                className="transition-all duration-500"
              />

              {/* Bottom Wire (R2 -> R1) */}
              <line
                x1="176"
                y1="142"
                x2="484"
                y2="142"
                stroke={
                  pkt && (pkt.dir === 'left' || pkt.dir === 'both')
                    ? pkt.color
                    : '#cbd5e1'
                }
                strokeWidth={pkt && (pkt.dir === 'left' || pkt.dir === 'both') ? '4' : '2.5'}
                strokeDasharray="6 4"
                className="transition-all duration-500"
              />

              {/* R1 Box (Left) */}
              <g transform="translate(24, 52)">
                <rect
                  width="152"
                  height="122"
                  rx="12"
                  fill={flow === 'sia' && step === 3 ? '#fff1f2' : '#eef2ff'}
                  stroke={flow === 'sia' && step === 3 ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="76" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R1 (EIGRP AS 100)
                </text>
                <text x="76" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">
                  {flow === 'convergence'
                    ? 'Initiator'
                    : flow === 'query-reply'
                    ? 'Lost Best Path'
                    : 'Waiting on Query'}
                </text>
                <rect
                  x="14"
                  y="62"
                  width="124"
                  height="26"
                  rx="6"
                  fill={
                    flow === 'sia' && step === 3
                      ? '#e11d48'
                      : (flow === 'query-reply' && step === 1) || (flow === 'sia' && step >= 1)
                      ? '#d97706'
                      : step === 3
                      ? '#10b981'
                      : '#4f46e5'
                  }
                />
                <text x="76" y="78" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {flow === 'convergence'
                    ? step === 3
                      ? 'CONVERGED ✓'
                      : step >= 1
                      ? 'NEIGHBOR UP'
                      : 'IDLE'
                    : flow === 'query-reply'
                    ? step === 3
                      ? 'PASSIVE (FIXED) ✓'
                      : step >= 1
                      ? 'ACTIVE STATE !'
                      : 'NO BACKUP'
                    : step === 3
                    ? 'ROUTE PURGED ✕'
                    : `SIA TIMER: ${step * 60}s`}
                </text>
                <text x="76" y="108" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                  RTP Protocol 88
                </text>
              </g>

              {/* R2 Box (Right) */}
              <g transform="translate(484, 52)">
                <rect
                  width="152"
                  height="122"
                  rx="12"
                  fill={step === 3 && flow !== 'sia' ? '#ecfdf5' : '#f8fafc'}
                  stroke={step === 3 && flow !== 'sia' ? '#10b981' : '#64748b'}
                  strokeWidth="2.2"
                />
                <text x="76" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R2 (Neighbor)
                </text>
                <text x="76" y="45" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] font-semibold">
                  {flow === 'convergence'
                    ? 'Peer Router'
                    : flow === 'query-reply'
                    ? 'Has Alternate Path'
                    : 'Still Searching...'}
                </text>
                <rect
                  x="14"
                  y="62"
                  width="124"
                  height="26"
                  rx="6"
                  fill={
                    flow === 'sia' && step === 3
                      ? '#e11d48'
                      : step === 3
                      ? '#10b981'
                      : '#475569'
                  }
                />
                <text x="76" y="78" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {flow === 'convergence'
                    ? step === 3
                      ? 'CONVERGED ✓'
                      : step >= 1
                      ? 'SYNCING...'
                      : 'LISTENING'
                    : flow === 'query-reply'
                    ? step >= 2
                      ? 'SENT REPLY ✓'
                      : 'WAITING QUERY'
                    : step === 3
                    ? 'NO REPLY ✕'
                    : 'SIA REPLY SENT'}
                </text>
                <text x="76" y="108" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                  AS 100 Neighbor
                </text>
              </g>

              {/* Active Packet Pill in Center */}
              {pkt && (
                <g
                  transform={`translate(330, ${
                    pkt.dir === 'right' ? 90 : pkt.dir === 'left' ? 142 : 116
                  })`}
                >
                  <rect
                    x="-112"
                    y="-14"
                    width="224"
                    height="28"
                    rx="14"
                    fill={pkt.color}
                  />
                  <text x="0" y="4" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                    {pkt.text}
                  </text>
                </g>
              )}

              {/* Bottom Step Progress Strip */}
              <g transform="translate(24, 192)">
                <rect width="612" height="24" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
                <text x="306" y="15.5" textAnchor="middle" className="fill-slate-600 font-mono text-[9.5px] font-semibold">
                  {flow === 'convergence'
                    ? 'Hello (5s) → Hold-down (15s) · Full Update (Unicast) · Partial Update (Multicast 224.0.0.10)'
                    : flow === 'query-reply'
                    ? 'Query (Multicast 224.0.0.10) → Reply (Unicast) → ACK (Unicast via RTP)'
                    : 'SIA Cycle: 60s (SIA Query #1) → 120s (SIA Query #2) → 180s (3rd miss = Route Removed)'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* All 7 EIGRP Packet Types Reference Grid */}
      <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {PACKET_LIST.map((p) => (
          <div
            key={p.name}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-900">
                {p.num}. {p.name}
              </span>
              <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-indigo-700">
                {p.delivery.split(' ')[0]}
              </span>
            </div>
            <div className="mt-0.5 font-mono text-[9.5px] text-slate-500">{p.delivery}</div>
            <div className="mt-0.5 text-[10.5px] text-slate-600">{p.role}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
