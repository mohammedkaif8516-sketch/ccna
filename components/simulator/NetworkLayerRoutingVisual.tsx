'use client';

import React, { useState, useEffect, useCallback } from 'react';

interface RouteEntry {
  network: string;
  nextHop: string;
  exitInt: string;
  metric: number;
  best: boolean;
}

const ROUTING_TABLE: RouteEntry[] = [
  { network: '192.168.1.0/24', nextHop: 'Connected', exitInt: 'Gi0/0', metric: 0, best: false },
  { network: '10.0.0.0/24', nextHop: '172.16.1.2 (Path A)', exitInt: 'Gi0/1', metric: 10, best: true },
  { network: '10.0.0.0/24', nextHop: '172.16.2.2 (Path B)', exitInt: 'Gi0/2', metric: 50, best: false },
];

export default function NetworkLayerRoutingVisual() {
  const [routerOn, setRouterOn] = useState<boolean>(true);
  const [corruptChecksum, setCorruptChecksum] = useState<boolean>(false);
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleModeToggle = (enabled: boolean) => {
    setRouterOn(enabled);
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
    }, 1700);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const isDroppedAtRouter = routerOn && corruptChecksum && step >= 2;
  const isIsolatedFail = !routerOn && step >= 1;

  const getPacketPos = (): { x: number; y: number } => {
    if (step === 0) return { x: 110, y: 122 };
    if (!routerOn) return { x: 245, y: 122 };
    if (step === 1) return { x: 315, y: 122 };
    if (corruptChecksum) return { x: 315, y: 122 };
    if (step === 2) return { x: 435, y: 74 };
    return { x: 555, y: 122 };
  };

  const getCaption = (): string => {
    if (!routerOn) {
      return step === 0
        ? 'No Layer 3 Router: 192.168.1.0/24 and 10.0.0.0/24 are isolated networks.'
        : 'Blocked: Without an IP router, traffic cannot cross between different networks.';
    }
    if (step === 0) {
      return 'Sender L3 encapsulates the IP Header (Src, Dst, Checksum) into a Packet.';
    }
    if (step === 1) {
      return 'Router (L3) receives the Packet, checks IP Checksum, and queries its Routing Table.';
    }
    if (step === 2) {
      return corruptChecksum
        ? 'Checksum mismatch! Router drops the corrupted IP Packet immediately.'
        : 'Best Path selected (Path A, Metric 10) — Router forwards Packet toward 10.0.0.20.';
    }
    return corruptChecksum
      ? 'Packet dropped at Router due to failed IP header integrity check.'
      : 'Receiver L3 decapsulates the IP Header and passes the Segment up to L4.';
  };

  const pos = getPacketPos();

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSI Layer 3
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Network Layer: Packets, IP Headers &amp; Routing
            </h3>
          </div>

          {/* Why Layer 3 Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeToggle(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !routerOn
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No L3 Router
            </button>
            <button
              type="button"
              onClick={() => handleModeToggle(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                routerOn
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With L3 Router
            </button>
          </div>
        </div>

        {/* Playback & Checksum Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCorruptChecksum((c) => !c);
                setStep(0);
                setIsPlaying(false);
              }}
              disabled={!routerOn}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40 ${
                corruptChecksum
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              IP Checksum: {corruptChecksum ? 'Corrupted ✕' : 'Valid ✓'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (step >= maxStep) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Play'}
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
            isIsolatedFail || isDroppedAtRouter
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : step === 3 && routerOn && !corruptChecksum
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isIsolatedFail || isDroppedAtRouter
                ? 'bg-rose-500'
                : step === 3 && routerOn && !corruptChecksum
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Topology Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
              {/* Network A -> Router */}
              <line
                x1="155"
                y1="122"
                x2="265"
                y2="122"
                stroke={!routerOn ? '#e11d48' : step >= 1 ? '#4f46e5' : '#94a3b8'}
                strokeWidth="3"
                strokeDasharray={!routerOn ? '6 5' : undefined}
                className="transition-all duration-700"
              />

              {/* Router -> Network B via Path A (Best Path - Top) */}
              <path
                d="M 365 108 Q 435 44 505 108"
                fill="none"
                stroke={
                  !routerOn
                    ? '#e2e8f0'
                    : step >= 2 && !corruptChecksum
                    ? '#10b981'
                    : '#94a3b8'
                }
                strokeWidth={step >= 2 && !corruptChecksum ? '3.5' : '2.5'}
                className="transition-all duration-700"
              />
              <text
                x="435"
                y="58"
                textAnchor="middle"
                className={`font-mono text-[9.5px] font-bold ${
                  step >= 2 && routerOn && !corruptChecksum ? 'fill-emerald-700' : 'fill-slate-500'
                }`}
              >
                Path A · Metric 10 (Best)
              </text>

              {/* Router -> Network B via Path B (Slower Backup - Bottom) */}
              <path
                d="M 365 136 Q 435 200 505 136"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <text x="435" y="192" textAnchor="middle" className="fill-slate-400 font-mono text-[9px]">
                Path B · Metric 50
              </text>

              {/* Host A (Network 192.168.1.0/24) */}
              <g transform="translate(20, 74)">
                <rect width="135" height="96" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                <text x="67" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Host A
                </text>
                <text x="67" y="43" textAnchor="middle" className="fill-indigo-700 font-mono text-[10px] font-semibold">
                  192.168.1.10
                </text>
                <rect x="16" y="54" width="103" height="26" rx="5" fill="#ffffff" stroke="#c7d2fe" />
                <text x="67" y="70" textAnchor="middle" className="fill-slate-600 text-[9px] font-semibold">
                  {step === 0 ? 'Encapsulate IP' : 'Net: 192.168.1.0'}
                </text>
              </g>

              {/* Layer 3 Router (Center) */}
              <g transform="translate(265, 76)">
                <rect
                  width="100"
                  height="92"
                  rx="12"
                  fill={
                    !routerOn
                      ? '#fff1f2'
                      : isDroppedAtRouter
                      ? '#fff1f2'
                      : '#ecfdf5'
                  }
                  stroke={
                    !routerOn
                      ? '#e11d48'
                      : isDroppedAtRouter
                      ? '#e11d48'
                      : '#10b981'
                  }
                  strokeWidth="2.5"
                  strokeDasharray={!routerOn ? '5 4' : undefined}
                  className="transition-all duration-700"
                />
                <text x="50" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {routerOn ? 'L3 Router' : 'No Router'}
                </text>
                <text x="50" y="48" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {routerOn ? 'Routing Table' : 'Isolated LANs'}
                </text>
                <rect
                  x="12"
                  y="60"
                  width="76"
                  height="18"
                  rx="4"
                  fill={
                    !routerOn || isDroppedAtRouter
                      ? '#e11d48'
                      : '#10b981'
                  }
                />
                <text x="50" y="72" textAnchor="middle" className="fill-white text-[8.5px] font-bold">
                  {!routerOn
                    ? 'BLOCKED ✕'
                    : isDroppedAtRouter
                    ? 'BAD HASH ✕'
                    : 'FORWARD ✓'}
                </text>
              </g>

              {/* Host B (Network 10.0.0.0/24) */}
              <g transform="translate(505, 74)">
                <rect
                  width="135"
                  height="96"
                  rx="10"
                  fill={step === 3 && routerOn && !corruptChecksum ? '#ecfdf5' : '#f8fafc'}
                  stroke={step === 3 && routerOn && !corruptChecksum ? '#10b981' : '#64748b'}
                  strokeWidth="2"
                  className="transition-all duration-700"
                />
                <text x="67" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Host B
                </text>
                <text x="67" y="43" textAnchor="middle" className="fill-emerald-700 font-mono text-[10px] font-semibold">
                  10.0.0.20
                </text>
                <rect x="16" y="54" width="103" height="26" rx="5" fill="#ffffff" stroke="#cbd5e1" />
                <text x="67" y="70" textAnchor="middle" className="fill-slate-600 text-[9px] font-semibold">
                  {step === 3 && routerOn && !corruptChecksum
                    ? 'Decapsulate IP ✓'
                    : 'Net: 10.0.0.0'}
                </text>
              </g>

              {/* Animated IP Packet */}
              <g
                style={{
                  transform: `translate(${pos.x}px, ${pos.y}px)`,
                  transition: 'transform 1300ms ease-in-out, opacity 600ms',
                  opacity: isIsolatedFail || isDroppedAtRouter ? 0.45 : 1,
                }}
              >
                <rect
                  x="-42"
                  y="-12"
                  width="84"
                  height="24"
                  rx="12"
                  fill={
                    isIsolatedFail || isDroppedAtRouter
                      ? '#e11d48'
                      : step === 3
                      ? '#10b981'
                      : '#4f46e5'
                  }
                />
                <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {isIsolatedFail
                    ? 'No Route ✕'
                    : isDroppedAtRouter
                    ? 'Dropped ✕'
                    : 'IP Packet'}
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* IP Packet Structure Bar */}
        <div className="mt-3 w-full overflow-x-auto">
          <div className="flex min-w-[480px] items-stretch overflow-hidden rounded-lg border border-indigo-200 font-mono text-[11px]">
            <div className="bg-indigo-600 px-3 py-2 font-bold text-white">
              Src: 192.168.1.10
            </div>
            <div className="bg-indigo-500 px-3 py-2 font-bold text-white">
              Dst: 10.0.0.20
            </div>
            <div
              className={`px-3 py-2 font-bold text-white ${
                corruptChecksum ? 'bg-rose-600' : 'bg-emerald-600'
              }`}
            >
              Checksum: {corruptChecksum ? 'BAD' : 'OK'}
            </div>
            <div className="flex-1 bg-slate-50 px-3 py-2 text-center font-semibold text-slate-700">
              L4 Segment Payload (PDU = Packet)
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Split: Routing Table & Layer 3 Quick Facts */}
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
        {/* Synced Routing Table */}
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Router Routing Table
            </span>
            <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              Best Path Stored
            </span>
          </div>
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[300px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                  <th className="py-1.5 pr-2 font-semibold">Network</th>
                  <th className="py-1.5 px-2 font-semibold">Next Hop</th>
                  <th className="py-1.5 pl-2 font-semibold">Metric</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {ROUTING_TABLE.map((r, i) => {
                  const highlight = routerOn && !corruptChecksum && step >= 1 && r.best;
                  return (
                    <tr
                      key={i}
                      className={`transition-colors duration-500 ${
                        highlight ? 'bg-emerald-50 font-bold text-emerald-900' : 'text-slate-600'
                      }`}
                    >
                      <td className="py-1.5 pr-2">{r.network}</td>
                      <td className="py-1.5 px-2">{r.nextHop}</td>
                      <td className="py-1.5 pl-2">{r.metric}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Layer 3 Quick Specs */}
        <div className="grid w-full grid-cols-2 gap-2.5">
          {[
            { label: 'Layer 3 PDU', value: 'Packet' },
            { label: 'Layer 3 Device', value: 'Router' },
            { label: 'Legacy Protocols', value: 'IPX, AppleTalk' },
            { label: 'Error Control', value: 'IP Header Checksum' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 shadow-sm"
            >
              <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                {item.label}
              </div>
              <div className="mt-1 text-xs font-bold text-slate-900">
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
