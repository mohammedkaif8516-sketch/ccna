'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TopoMode = 'linear' | 'diamond';
type RouterId = 'R1' | 'R2' | 'R3';

interface RouteEntry {
  code: 'C' | 'S';
  network: string;
  via: string;
  cmd?: string;
}

const LINEAR_TABLES: Record<RouterId, RouteEntry[]> = {
  R1: [
    { code: 'C', network: '192.168.1.0/24', via: 'f0/0' },
    { code: 'C', network: '192.168.6.0/24', via: 'f0/1' },
    { code: 'C', network: '192.168.4.0/24', via: 'f0/2' },
    {
      code: 'S',
      network: '192.168.2.0/24',
      via: '192.168.4.2',
      cmd: 'ip route 192.168.2.0 255.255.255.0 192.168.4.2',
    },
    {
      code: 'S',
      network: '192.168.3.0/24',
      via: '192.168.4.2',
      cmd: 'ip route 192.168.3.0 255.255.255.0 192.168.4.2',
    },
    {
      code: 'S',
      network: '192.168.5.0/24',
      via: '192.168.4.2',
      cmd: 'ip route 192.168.5.0 255.255.255.0 192.168.4.2',
    },
    {
      code: 'S',
      network: '192.168.7.0/24',
      via: '192.168.4.2',
      cmd: 'ip route 192.168.7.0 255.255.255.0 192.168.4.2',
    },
  ],
  R2: [
    { code: 'C', network: '192.168.4.0/24', via: 'f0/0' },
    { code: 'C', network: '192.168.2.0/24', via: 'f0/1' },
    { code: 'C', network: '192.168.5.0/24', via: 'f0/2' },
    {
      code: 'S',
      network: '192.168.1.0/24',
      via: '192.168.4.1',
      cmd: 'ip route 192.168.1.0 255.255.255.0 192.168.4.1',
    },
    {
      code: 'S',
      network: '192.168.3.0/24',
      via: '192.168.5.2',
      cmd: 'ip route 192.168.3.0 255.255.255.0 192.168.5.2',
    },
    {
      code: 'S',
      network: '192.168.6.0/24',
      via: '192.168.4.1',
      cmd: 'ip route 192.168.6.0 255.255.255.0 192.168.4.1',
    },
    {
      code: 'S',
      network: '192.168.7.0/24',
      via: '192.168.5.2',
      cmd: 'ip route 192.168.7.0 255.255.255.0 192.168.5.2',
    },
  ],
  R3: [
    { code: 'C', network: '192.168.5.0/24', via: 'f0/0' },
    { code: 'C', network: '192.168.3.0/24', via: 'f0/1' },
    { code: 'C', network: '192.168.7.0/24', via: 'f0/2' },
    {
      code: 'S',
      network: '192.168.2.0/24',
      via: '192.168.5.1',
      cmd: 'ip route 192.168.2.0 255.255.255.0 192.168.5.1',
    },
    {
      code: 'S',
      network: '192.168.4.0/24',
      via: '192.168.5.1',
      cmd: 'ip route 192.168.4.0 255.255.255.0 192.168.5.1',
    },
    {
      code: 'S',
      network: '192.168.1.0/24',
      via: '192.168.5.1',
      cmd: 'ip route 192.168.1.0 255.255.255.0 192.168.5.1',
    },
    {
      code: 'S',
      network: '192.168.6.0/24',
      via: '192.168.5.1',
      cmd: 'ip route 192.168.6.0 255.255.255.0 192.168.5.1',
    },
  ],
};

export default function StaticRoutingMechanicsVisual() {
  const [topoMode, setTopoMode] = useState<TopoMode>('linear');
  const [staticConfigured, setStaticConfigured] = useState<boolean>(true);
  const [selectedRouter, setSelectedRouter] = useState<RouterId>('R1');
  const [step, setStep] = useState<number>(0); // linear: 0..3, diamond: 0..4 (outbound via R2, return via R4)
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = topoMode === 'linear' ? 3 : 4;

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
    }, 1500);
    return () => clearInterval(timer);
  }, [isPlaying, maxStep]);

  const handleTopoChange = (next: TopoMode) => {
    setTopoMode(next);
    setStep(0);
    setIsPlaying(false);
  };

  const getCaption = (): string => {
    if (topoMode === 'diamond') {
      if (step === 0) return 'Asymmetric Static Routing: outbound LAN1 → LAN3 uses R2, return path uses R4.';
      if (step === 1) return 'Outbound: R1 forwards 192.168.3.0/24 to next-hop R2 (top path).';
      if (step === 2) return 'Outbound: R2 forwards to R3 (192.168.5.3) → delivered to LAN 3!';
      if (step === 3) return 'Return: R3 routes 192.168.1.0/24 through R4 (bottom path) instead of R2.';
      return 'Return: R4 delivers back to R1—asymmetric path controlled manually by next-hop IPs.';
    }

    if (!staticConfigured) {
      if (step === 0) return 'No Static Routes: R1 only knows Connected (C) networks—192.168.3.0/24 is unknown.';
      return 'Packet DROPPED at R1! Every router needs manual "ip route" entries for unknown networks.';
    }

    if (step === 0) return `Inspecting ${selectedRouter}: Connected (C) + manual Static (S) routes configured.`;
    if (step === 1) return 'Hop 1 (R1): matches S 192.168.3.0/24 → forwards to next-hop 192.168.4.2 (R2).';
    if (step === 2) return 'Hop 2 (R2): matches S 192.168.3.0/24 → forwards to next-hop 192.168.5.2 (R3).';
    return 'Hop 3 (R3): matches C 192.168.3.0/24 → delivered to LAN 3!';
  };

  const activeRoutes = LINEAR_TABLES[selectedRouter].filter((r) =>
    staticConfigured ? true : r.code === 'C'
  );

  // Diamond packet position
  const getDiamondPos = (): { x: number; y: number } => {
    if (step === 0) return { x: 110, y: 120 };
    if (step === 1) return { x: 330, y: 46 }; // R2 (Top)
    if (step === 2) return { x: 550, y: 120 }; // R3 (Right)
    if (step === 3) return { x: 330, y: 194 }; // R4 (Bottom)
    return { x: 110, y: 120 }; // Back to R1
  };

  const dPos = getDiamondPos();

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Static Routing
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Static Routing Mechanics &amp; ip route Syntax
            </h3>
          </div>

          {/* Topology Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleTopoChange('linear')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                topoMode === 'linear'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3-Router (R1–R2–R3)
            </button>
            <button
              type="button"
              onClick={() => handleTopoChange('diamond')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                topoMode === 'diamond'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              4-Router Asymmetric
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {topoMode === 'linear' ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setStaticConfigured((s) => !s);
                  resetSim();
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  staticConfigured
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-rose-300 bg-rose-50 text-rose-700'
                }`}
              >
                Static Routes: {staticConfigured ? 'ON ✓' : 'OFF ✕'}
              </button>

              <div className="flex items-center gap-1">
                {(['R1', 'R2', 'R3'] as RouterId[]).map((rid) => (
                  <button
                    key={rid}
                    type="button"
                    onClick={() => setSelectedRouter(rid)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      selectedRouter === rid
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {rid} Table
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <span className="font-mono text-[11px] font-semibold text-indigo-700">
              Outbound: R1 → R2 → R3 · Return: R3 → R4 → R1
            </span>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (step >= maxStep) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Trace Flow'}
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
            topoMode === 'linear' && !staticConfigured && step >= 1
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : step === maxStep
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              topoMode === 'linear' && !staticConfigured && step >= 1
                ? 'animate-pulse bg-rose-500'
                : step === maxStep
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
            {topoMode === 'linear' ? (
              /* 3-ROUTER LINEAR TOPOLOGY */
              <svg viewBox="0 0 660 205" className="h-auto w-full select-none">
                {/* Link R1 <-> R2 (192.168.4.0/24) */}
                <line
                  x1="184"
                  y1="96"
                  x2="274"
                  y2="96"
                  stroke={staticConfigured && step >= 1 ? '#10b981' : '#94a3b8'}
                  strokeWidth="3.5"
                />
                <text x="229" y="84" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] font-bold">
                  192.168.4.0/24
                </text>
                <text x="195" y="112" className="fill-slate-500 font-mono text-[8.5px]">.1</text>
                <text x="258" y="112" className="fill-slate-500 font-mono text-[8.5px]">.2</text>

                {/* Link R2 <-> R3 (192.168.5.0/24) */}
                <line
                  x1="386"
                  y1="96"
                  x2="476"
                  y2="96"
                  stroke={staticConfigured && step >= 2 ? '#10b981' : '#94a3b8'}
                  strokeWidth="3.5"
                />
                <text x="431" y="84" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] font-bold">
                  192.168.5.0/24
                </text>
                <text x="397" y="112" className="fill-slate-500 font-mono text-[8.5px]">.1</text>
                <text x="460" y="112" className="fill-slate-500 font-mono text-[8.5px]">.2</text>

                {/* R1 */}
                <g
                  transform="translate(72, 52)"
                  onClick={() => setSelectedRouter('R1')}
                  className="cursor-pointer"
                >
                  <rect
                    width="112"
                    height="88"
                    rx="11"
                    fill={selectedRouter === 'R1' ? '#eef2ff' : '#f8fafc'}
                    stroke={selectedRouter === 'R1' ? '#4f46e5' : '#94a3b8'}
                    strokeWidth={selectedRouter === 'R1' ? '2.5' : '1.6'}
                  />
                  <text x="56" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R1
                  </text>
                  <text x="56" y="44" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-semibold">
                    LAN: .1.0 &amp; .6.0
                  </text>
                  <text x="56" y="68" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    Click to inspect
                  </text>
                </g>

                {/* R2 */}
                <g
                  transform="translate(274, 52)"
                  onClick={() => setSelectedRouter('R2')}
                  className="cursor-pointer"
                >
                  <rect
                    width="112"
                    height="88"
                    rx="11"
                    fill={selectedRouter === 'R2' ? '#eef2ff' : '#f8fafc'}
                    stroke={selectedRouter === 'R2' ? '#4f46e5' : '#94a3b8'}
                    strokeWidth={selectedRouter === 'R2' ? '2.5' : '1.6'}
                  />
                  <text x="56" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R2
                  </text>
                  <text x="56" y="44" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-semibold">
                    LAN: .2.0
                  </text>
                  <text x="56" y="68" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    Click to inspect
                  </text>
                </g>

                {/* R3 */}
                <g
                  transform="translate(476, 52)"
                  onClick={() => setSelectedRouter('R3')}
                  className="cursor-pointer"
                >
                  <rect
                    width="112"
                    height="88"
                    rx="11"
                    fill={selectedRouter === 'R3' ? '#eef2ff' : '#f8fafc'}
                    stroke={selectedRouter === 'R3' ? '#4f46e5' : '#94a3b8'}
                    strokeWidth={selectedRouter === 'R3' ? '2.5' : '1.6'}
                  />
                  <text x="56" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R3
                  </text>
                  <text x="56" y="44" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px] font-semibold">
                    LAN: .3.0 &amp; .7.0
                  </text>
                  <text x="56" y="68" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    Click to inspect
                  </text>
                </g>

                {/* Animated Packet */}
                {step >= 1 && (
                  <g
                    style={{
                      transform:
                        !staticConfigured
                          ? 'translate(128px, 174px)'
                          : step === 1
                          ? 'translate(229px, 174px)'
                          : step === 2
                          ? 'translate(431px, 174px)'
                          : 'translate(532px, 174px)',
                      transition: 'transform 1200ms ease-in-out',
                    }}
                  >
                    <rect
                      x="-54"
                      y="-12"
                      width="108"
                      height="24"
                      rx="12"
                      fill={!staticConfigured ? '#e11d48' : '#10b981'}
                    />
                    <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                      {!staticConfigured
                        ? 'DROPPED AT R1 ✕'
                        : step === 3
                        ? 'REACHED .3.0 ✓'
                        : '→ Dst: 192.168.3.1'}
                    </text>
                  </g>
                )}
              </svg>
            ) : (
              /* 4-ROUTER DIAMOND ASYMMETRIC TOPOLOGY */
              <svg viewBox="0 0 660 240" className="h-auto w-full select-none">
                {/* Top Path: R1 -> R2 -> R3 (Outbound) */}
                <line x1="164" y1="106" x2="274" y2="56" stroke="#4f46e5" strokeWidth="3.5" />
                <line x1="386" y1="56" x2="496" y2="106" stroke="#4f46e5" strokeWidth="3.5" />

                {/* Bottom Path: R3 -> R4 -> R1 (Return) */}
                <line x1="496" y1="134" x2="386" y2="184" stroke="#10b981" strokeWidth="3.5" strokeDasharray="6 4" />
                <line x1="274" y1="184" x2="164" y2="134" stroke="#10b981" strokeWidth="3.5" strokeDasharray="6 4" />

                {/* R1 (Left) */}
                <g transform="translate(52, 86)">
                  <rect width="112" height="68" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="56" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">R1</text>
                  <text x="56" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">LAN 1 (.1.0)</text>
                </g>

                {/* R2 (Top) */}
                <g transform="translate(274, 18)">
                  <rect width="112" height="58" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="56" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">R2 (Outbound)</text>
                  <text x="56" y="42" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px]">→ 192.168.5.3</text>
                </g>

                {/* R3 (Right) */}
                <g transform="translate(496, 86)">
                  <rect width="112" height="68" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                  <text x="56" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">R3</text>
                  <text x="56" y="45" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px] font-bold">LAN 3 (.3.0)</text>
                </g>

                {/* R4 (Bottom) */}
                <g transform="translate(274, 164)">
                  <rect width="112" height="58" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                  <text x="56" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">R4 (Return)</text>
                  <text x="56" y="42" textAnchor="middle" className="fill-emerald-700 font-mono text-[8.5px]">← Back to R1</text>
                </g>

                {/* Animated Packet Dot */}
                <circle
                  cx={dPos.x}
                  cy={dPos.y}
                  r="9"
                  fill={step <= 2 ? '#4f46e5' : '#10b981'}
                  className="transition-all duration-700"
                />
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Syntax Breakdown & Synced Routing Table */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 rounded-lg bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-slate-100">
          <span className="text-slate-400">(conf)# </span>
          <span className="font-bold text-indigo-300">ip route</span>{' '}
          <span className="text-emerald-300">&lt;destination-network&gt;</span>{' '}
          <span className="text-amber-300">&lt;subnet-mask&gt;</span>{' '}
          <span className="text-sky-300">&lt;next-hop-IP&gt;</span>
        </div>

        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-900">
            {topoMode === 'linear'
              ? `${selectedRouter} Routing Table (${activeRoutes.length} entries)`
              : 'R2 Static Route Commands (4-Router Diamond)'}
          </span>
          <span className="font-mono text-[10.5px] text-slate-500">
            C = Connected · S = Static
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          {topoMode === 'linear' ? (
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                  <th className="py-1.5 pr-2 font-semibold">Code</th>
                  <th className="py-1.5 px-2 font-semibold">Network</th>
                  <th className="py-1.5 px-2 font-semibold">Exit / Next-Hop</th>
                  <th className="py-1.5 pl-2 font-semibold">CLI Command</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {activeRoutes.map((r) => (
                  <tr key={`${r.code}-${r.network}`} className="text-slate-700">
                    <td
                      className={`py-1.5 pr-2 font-bold ${
                        r.code === 'C' ? 'text-emerald-700' : 'text-indigo-700'
                      }`}
                    >
                      {r.code}
                    </td>
                    <td className="py-1.5 px-2">{r.network}</td>
                    <td className="py-1.5 px-2">{r.via}</td>
                    <td className="py-1.5 pl-2 text-[10px] text-slate-500">
                      {r.cmd ?? 'Auto-learned (Connected)'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="space-y-1 rounded-lg bg-slate-50 p-3 font-mono text-[11px] text-slate-700">
              <div>(conf-R2)# ip route 192.168.7.0 255.255.255.0 192.168.5.3</div>
              <div>(conf-R2)# ip route 192.168.6.0 255.255.255.0 192.168.4.1</div>
              <div>(conf-R2)# ip route 192.168.1.0 255.255.255.0 192.168.4.1</div>
              <div>(conf-R2)# ip route 192.168.3.0 255.255.255.0 192.168.5.3</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
