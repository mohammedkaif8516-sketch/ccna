'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TrafficType = 'unicast' | 'broadcast';
type DestLan = 'lan-b' | 'lan-c';

interface RouteRow {
  id: string;
  network: string;
  exitInt: string;
  pathType: string;
  targetLan?: DestLan;
}

const ROUTES: RouteRow[] = [
  { id: 'r1', network: '192.168.1.0/24', exitInt: 'Gi0/0', pathType: 'Connected (LAN A)' },
  { id: 'r2', network: '10.0.1.0/24', exitInt: 'Gi0/1', pathType: 'Best Path (LAN B)', targetLan: 'lan-b' },
  { id: 'r3', network: '172.16.1.0/24', exitInt: 'Gi0/2', pathType: 'Best Path (LAN C)', targetLan: 'lan-c' },
];

export default function RoutersL3ForwardingVisual() {
  const [trafficType, setTrafficType] = useState<TrafficType>('unicast');
  const [destLan, setDestLan] = useState<DestLan>('lan-b');
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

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
    }, 1600);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const dstIp = destLan === 'lan-b' ? '10.0.1.10' : '172.16.1.10';
  const dstNet = destLan === 'lan-b' ? '10.0.1.0/24' : '172.16.1.0/24';
  const exitPort = destLan === 'lan-b' ? 'Gi0/1' : 'Gi0/2';

  const getCaption = (): string => {
    if (trafficType === 'broadcast') {
      if (step === 0) return 'LAN A Host sends a Broadcast (FF:FF:FF:FF:FF:FF) into Router port Gi0/0.';
      if (step === 1) return 'Router stops the broadcast at Gi0/0 — every router port is its own Broadcast Domain.';
      return 'LAN B and LAN C stay completely isolated from LAN A’s broadcast traffic.';
    }
    if (step === 0) return `LAN A Host (192.168.1.10) sends a Packet addressed to ${dstIp}.`;
    if (step === 1) return `Router inspects the L3 IP Header (Dst: ${dstIp}) and checks its Routing Table.`;
    if (step === 2) return `Best Path matched (${dstNet} → ${exitPort}) — Router forwards Packet out ${exitPort}.`;
    return `Packet delivered to ${destLan === 'lan-b' ? 'LAN B' : 'LAN C'} (${dstIp}) across separate networks.`;
  };

  const getPacketPos = (): { x: number; y: number } => {
    if (step === 0) return { x: 112, y: 128 };
    if (trafficType === 'broadcast') return { x: 258, y: 128 };
    if (step === 1) return { x: 325, y: 128 };
    if (step === 2) return destLan === 'lan-b' ? { x: 445, y: 86 } : { x: 445, y: 170 };
    return destLan === 'lan-b' ? { x: 545, y: 66 } : { x: 545, y: 190 };
  };

  const pos = getPacketPos();

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Layer 3 · Router
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Routers: Routing Tables &amp; Domains per Port
            </h3>
          </div>

          {/* Unicast vs Broadcast Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setTrafficType('unicast');
                resetSim();
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                trafficType === 'unicast'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Routed Packet (L3)
            </button>
            <button
              type="button"
              onClick={() => {
                setTrafficType('broadcast');
                resetSim();
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                trafficType === 'broadcast'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Broadcast Test
            </button>
          </div>
        </div>

        {/* Destination & Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div
            className={`flex flex-wrap items-center gap-1.5 transition-opacity ${
              trafficType === 'unicast' ? 'opacity-100' : 'pointer-events-none opacity-40'
            }`}
          >
            <span className="text-[11px] font-semibold text-slate-500">Destination:</span>
            <button
              type="button"
              onClick={() => {
                setDestLan('lan-b');
                resetSim();
              }}
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                destLan === 'lan-b'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              LAN B (10.0.1.10)
            </button>
            <button
              type="button"
              onClick={() => {
                setDestLan('lan-c');
                resetSim();
              }}
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                destLan === 'lan-c'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              LAN C (172.16.1.10)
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
            trafficType === 'broadcast' && step >= 1
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : trafficType === 'unicast' && step === 3
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              trafficType === 'broadcast' && step >= 1
                ? 'bg-amber-500'
                : trafficType === 'unicast' && step === 3
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Topology Stage: 3 Separate Networks Connected to 1 Router */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 255" className="h-auto w-full select-none">
              {/* Broadcast/Collision Domain 1 (LAN A) */}
              <rect
                x="14"
                y="62"
                width="172"
                height="132"
                rx="14"
                fill="#eef2ff"
                fillOpacity="0.45"
                stroke="#6366f1"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text x="100" y="79" textAnchor="middle" className="fill-indigo-700 text-[8.5px] font-bold uppercase">
                Domain 1 (BD + CD)
              </text>

              {/* Broadcast/Collision Domain 2 (LAN B) */}
              <rect
                x="474"
                y="12"
                width="172"
                height="108"
                rx="14"
                fill="#ecfdf5"
                fillOpacity="0.45"
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text x="560" y="29" textAnchor="middle" className="fill-emerald-700 text-[8.5px] font-bold uppercase">
                Domain 2 (BD + CD)
              </text>

              {/* Broadcast/Collision Domain 3 (LAN C) */}
              <rect
                x="474"
                y="136"
                width="172"
                height="108"
                rx="14"
                fill="#f0f9ff"
                fillOpacity="0.5"
                stroke="#0284c7"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text x="560" y="153" textAnchor="middle" className="fill-sky-700 text-[8.5px] font-bold uppercase">
                Domain 3 (BD + CD)
              </text>

              {/* Links */}
              {/* LAN A -> Gi0/0 */}
              <line
                x1="172"
                y1="128"
                x2="265"
                y2="128"
                stroke={
                  step >= 1
                    ? trafficType === 'broadcast'
                      ? '#d97706'
                      : '#4f46e5'
                    : '#94a3b8'
                }
                strokeWidth={step >= 1 ? '3.5' : '2.5'}
              />

              {/* Gi0/1 -> LAN B */}
              <line
                x1="385"
                y1="112"
                x2="488"
                y2="72"
                stroke={
                  trafficType === 'unicast' && destLan === 'lan-b' && step >= 2
                    ? '#10b981'
                    : '#94a3b8'
                }
                strokeWidth={
                  trafficType === 'unicast' && destLan === 'lan-b' && step >= 2 ? '3.5' : '2.5'
                }
              />

              {/* Gi0/2 -> LAN C */}
              <line
                x1="385"
                y1="144"
                x2="488"
                y2="184"
                stroke={
                  trafficType === 'unicast' && destLan === 'lan-c' && step >= 2
                    ? '#0284c7'
                    : '#94a3b8'
                }
                strokeWidth={
                  trafficType === 'unicast' && destLan === 'lan-c' && step >= 2 ? '3.5' : '2.5'
                }
              />

              {/* Interface Labels */}
              <text x="234" y="118" className="fill-slate-600 font-mono text-[9.5px] font-bold">
                Gi0/0
              </text>
              <text x="394" y="96" className="fill-slate-600 font-mono text-[9.5px] font-bold">
                Gi0/1
              </text>
              <text x="394" y="170" className="fill-slate-600 font-mono text-[9.5px] font-bold">
                Gi0/2
              </text>

              {/* LAN A Box */}
              <g transform="translate(28, 92)">
                <rect width="144" height="74" rx="10" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
                <text x="72" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  LAN A (Sender)
                </text>
                <text x="72" y="43" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-semibold">
                  192.168.1.0/24
                </text>
                <text x="72" y="60" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Host: .10
                </text>
              </g>

              {/* Center Layer 3 Router */}
              <g transform="translate(265, 82)">
                <rect
                  width="120"
                  height="92"
                  rx="12"
                  fill={trafficType === 'broadcast' && step >= 1 ? '#fffbeb' : '#ffffff'}
                  stroke={trafficType === 'broadcast' && step >= 1 ? '#d97706' : '#4f46e5'}
                  strokeWidth="2.5"
                />
                <text x="60" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  L3 Router
                </text>
                <text x="60" y="46" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Routing Table
                </text>
                <rect
                  x="12"
                  y="58"
                  width="96"
                  height="20"
                  rx="5"
                  fill={
                    trafficType === 'broadcast' && step >= 1
                      ? '#d97706'
                      : '#10b981'
                  }
                />
                <text x="60" y="71" textAnchor="middle" className="fill-white text-[8.5px] font-bold">
                  {trafficType === 'broadcast' && step >= 1
                    ? 'BCAST BLOCKED ✕'
                    : 'L3 ROUTING ✓'}
                </text>
              </g>

              {/* LAN B Box (Top Right) */}
              <g transform="translate(488, 38)">
                <rect
                  width="144"
                  height="68"
                  rx="10"
                  fill={
                    trafficType === 'unicast' && destLan === 'lan-b' && step === 3
                      ? '#ecfdf5'
                      : '#ffffff'
                  }
                  stroke="#10b981"
                  strokeWidth="2"
                />
                <text x="72" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  LAN B
                </text>
                <text x="72" y="41" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-semibold">
                  10.0.1.0/24
                </text>
                <text x="72" y="57" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {trafficType === 'unicast' && destLan === 'lan-b' && step === 3
                    ? 'Received ✓'
                    : 'Isolated Network'}
                </text>
              </g>

              {/* LAN C Box (Bottom Right) */}
              <g transform="translate(488, 162)">
                <rect
                  width="144"
                  height="68"
                  rx="10"
                  fill={
                    trafficType === 'unicast' && destLan === 'lan-c' && step === 3
                      ? '#f0f9ff'
                      : '#ffffff'
                  }
                  stroke="#0284c7"
                  strokeWidth="2"
                />
                <text x="72" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  LAN C
                </text>
                <text x="72" y="41" textAnchor="middle" className="fill-sky-700 font-mono text-[9.5px] font-semibold">
                  172.16.1.0/24
                </text>
                <text x="72" y="57" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {trafficType === 'unicast' && destLan === 'lan-c' && step === 3
                    ? 'Received ✓'
                    : 'Isolated Network'}
                </text>
              </g>

              {/* Animated Packet / Broadcast */}
              <g
                style={{
                  transform: `translate(${pos.x}px, ${pos.y}px)`,
                  transition: 'transform 1250ms ease-in-out',
                }}
              >
                <rect
                  x="-42"
                  y="-11"
                  width="84"
                  height="22"
                  rx="11"
                  fill={
                    trafficType === 'broadcast'
                      ? '#d97706'
                      : step === 3
                      ? '#10b981'
                      : '#4f46e5'
                  }
                />
                <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {trafficType === 'broadcast'
                    ? step >= 1
                      ? 'Stopped ✕'
                      : 'Broadcast'
                    : 'L3 Packet'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Routing Table & Per-Port Domain Summary */}
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 text-xs font-semibold text-slate-900">
            Router Routing Table (Best Paths)
          </div>
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[300px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                  <th className="py-1.5 pr-2 font-semibold">Destination</th>
                  <th className="py-1.5 px-2 font-semibold">Exit Port</th>
                  <th className="py-1.5 pl-2 font-semibold">Route</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {ROUTES.map((r) => {
                  const matched =
                    trafficType === 'unicast' && step >= 1 && r.targetLan === destLan;
                  return (
                    <tr
                      key={r.id}
                      className={`transition-colors duration-500 ${
                        matched ? 'bg-emerald-50 font-bold text-emerald-900' : 'text-slate-600'
                      }`}
                    >
                      <td className="py-1.5 pr-2">{r.network}</td>
                      <td className="py-1.5 px-2">{r.exitInt}</td>
                      <td className="py-1.5 pl-2 font-sans text-[11px]">{r.pathType}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-2.5">
          {[
            { label: 'Layer', value: 'Layer 3 (Network)' },
            { label: 'Decision', value: 'L3 Header + Routing Table' },
            { label: 'Broadcast Domain', value: '1 per Router Port' },
            { label: 'Collision Domain', value: '1 per Router Port' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 shadow-sm"
            >
              <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                {item.label}
              </div>
              <div className="mt-1 text-xs font-bold text-slate-900">{item.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
