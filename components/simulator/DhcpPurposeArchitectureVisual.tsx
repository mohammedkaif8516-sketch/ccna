'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ScenarioMode = 'dhcp-online' | 'no-dhcp-apipa';
type ServerKind = 'enterprise-server' | 'l3-device';

interface DoraStep {
  index: number;
  letter: 'D' | 'O' | 'R' | 'A';
  name: string;
  direction: 'Client → Server' | 'Server → Client';
  dirArrow: 'right' | 'left';
  ports: string;
  caption: string;
  pillText: string;
}

const DORA_STEPS: DoraStep[] = [
  {
    index: 0,
    letter: 'D',
    name: 'Discover',
    direction: 'Client → Server',
    dirArrow: 'right',
    ports: 'UDP 68 → 67',
    pillText: 'D: DISCOVER (UDP 68 → 67) →',
    caption:
      'Step 1 (D — Discover): Client boots with no IP and sends a DHCP Discover from UDP port 68 to find a DHCP server listening on UDP port 67.',
  },
  {
    index: 1,
    letter: 'O',
    name: 'Offer',
    direction: 'Server → Client',
    dirArrow: 'left',
    ports: 'UDP 67 → 68',
    pillText: '← O: OFFER (UDP 67 → 68)',
    caption:
      'Step 2 (O — Offer): Server (port 67) responds to the client (port 68) offering an available IP, subnet mask, gateway, DNS IP, and domain name.',
  },
  {
    index: 2,
    letter: 'R',
    name: 'Request',
    direction: 'Client → Server',
    dirArrow: 'right',
    ports: 'UDP 68 → 67',
    pillText: 'R: REQUEST (UDP 68 → 67) →',
    caption:
      'Step 3 (R — Request): Client formally requests the offered IP configuration back to the DHCP server on UDP port 67.',
  },
  {
    index: 3,
    letter: 'A',
    name: 'Ack',
    direction: 'Server → Client',
    dirArrow: 'left',
    ports: 'UDP 67 → 68',
    pillText: '← A: ACK (UDP 67 → 68)',
    caption:
      'Step 4 (A — Ack): Server acknowledges the lease—client automatically applies all 5 network parameters without any manual static configuration.',
  },
];

interface AssignedParam {
  label: string;
  dhcpValue: string;
  apipaValue: string;
}

const CLIENT_PARAMS: AssignedParam[] = [
  { label: 'Device IP', dhcpValue: '192.168.10.25', apipaValue: '169.254.42.18 (APIPA)' },
  { label: 'Subnet Mask', dhcpValue: '255.255.255.0', apipaValue: '255.255.0.0 (/16)' },
  { label: 'Gateway IP', dhcpValue: '192.168.10.1', apipaValue: 'None (Local Only)' },
  { label: 'DNS Server IP', dhcpValue: '8.8.8.8', apipaValue: 'None' },
  { label: 'Domain Name', dhcpValue: 'corp.example.com', apipaValue: 'None' },
];

export default function DhcpPurposeArchitectureVisual() {
  const [scenario, setScenario] = useState<ScenarioMode>('dhcp-online');
  const [serverKind, setServerKind] = useState<ServerKind>('enterprise-server');
  const [stepIdx, setStepIdx] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const isOnline = scenario === 'dhcp-online';
  const maxStep = DORA_STEPS.length - 1;
  const activeStep = DORA_STEPS[stepIdx] ?? DORA_STEPS[0];
  const leased = isOnline && stepIdx === maxStep;

  const resetSim = useCallback(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isPlaying || !isOnline) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1350);
    return () => clearInterval(timer);
  }, [isPlaying, isOnline, maxStep]);

  const serverTitle =
    serverKind === 'enterprise-server'
      ? 'DHCP Server'
      : 'L3 Device (DHCP)';
  const serverSubtitle =
    serverKind === 'enterprise-server'
      ? 'Windows / Linux / Cloud'
      : 'MLS / Router / Firewall';

  const getCaption = (): string => {
    if (!isOnline) {
      return 'No DHCP Server Reachable: Windows client falls back to APIPA (Automatic Private IP Address Allocation) and self-assigns an IP from 169.254.0.0/16 with no gateway or DNS.';
    }
    return activeStep.caption;
  };

  const wireColor = !isOnline
    ? '#d97706'
    : activeStep.dirArrow === 'right'
    ? '#4f46e5'
    : '#059669';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              DHCP · Architecture
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DHCP Purpose, UDP Ports (67/68), DORA Handshake &amp; APIPA
            </h3>
          </div>

          {/* DHCP Online vs No DHCP (APIPA) Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setScenario('dhcp-online');
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isOnline
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              DHCP Server Active (DORA)
            </button>
            <button
              type="button"
              onClick={() => {
                setScenario('no-dhcp-apipa');
                setIsPlaying(false);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isOnline
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              No DHCP (Windows APIPA)
            </button>
          </div>
        </div>

        {/* Sub-Controls: Server Host Type + DORA Playback */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-slate-800">Server Option:</span>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setServerKind('enterprise-server')}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  serverKind === 'enterprise-server'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                Win / Linux / Cloud
              </button>
              <button
                type="button"
                onClick={() => setServerKind('l3-device')}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  serverKind === 'l3-device'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                MLS / Router / FW
              </button>
            </div>
          </div>

          {isOnline ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (stepIdx >= maxStep) setStepIdx(0);
                  setIsPlaying((p) => !p);
                }}
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                {isPlaying ? 'Pause' : stepIdx >= maxStep ? 'Replay DORA' : 'Run DORA'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((s) => (s < maxStep ? s + 1 : 0));
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Next ({activeStep.letter})
              </button>
              <button
                type="button"
                onClick={resetSim}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Reset
              </button>
            </div>
          ) : (
            <span className="rounded-md bg-amber-100 px-2.5 py-1 font-mono text-xs font-bold text-amber-950">
              Fallback Range: 169.254.0.0/16
            </span>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !isOnline
              ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
              : leased
              ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !isOnline ? 'animate-pulse bg-amber-600' : leased ? 'bg-emerald-600' : 'bg-indigo-600'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Client (UDP 68) <-> DORA Exchange <-> DHCP Server (UDP 67) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* Top & Bottom Exchange Lines */}
              <line
                x1="186"
                y1="72"
                x2="474"
                y2="72"
                stroke={isOnline && activeStep.dirArrow === 'right' ? '#4f46e5' : '#94a3b8'}
                strokeWidth={isOnline && activeStep.dirArrow === 'right' ? '4' : '2.2'}
                strokeDasharray={isOnline ? undefined : '6 5'}
              />
              <polygon
                points="474,72 464,66 464,78"
                fill={isOnline && activeStep.dirArrow === 'right' ? '#4f46e5' : '#94a3b8'}
              />

              <line
                x1="474"
                y1="126"
                x2="186"
                y2="126"
                stroke={isOnline && activeStep.dirArrow === 'left' ? '#059669' : '#94a3b8'}
                strokeWidth={isOnline && activeStep.dirArrow === 'left' ? '4' : '2.2'}
                strokeDasharray="6 4"
              />
              <polygon
                points="186,126 196,120 196,132"
                fill={isOnline && activeStep.dirArrow === 'left' ? '#059669' : '#94a3b8'}
              />

              {/* Center Handshake Pill */}
              <g transform="translate(216, 79)">
                <rect
                  width="228"
                  height="40"
                  rx="11"
                  fill={wireColor}
                  className="transition-colors duration-300"
                />
                <text x="114" y="17" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  {isOnline ? activeStep.pillText : 'NO DHCP RESPONSE ✕'}
                </text>
                <text x="114" y="32" textAnchor="middle" className="fill-white font-mono text-[8px] font-semibold">
                  {isOnline
                    ? `Protocol: UDP · ${activeStep.direction}`
                    : 'Windows Auto-Config → APIPA 169.254.0.0/16'}
                </text>
              </g>

              {/* Client Box (Left) */}
              <g transform="translate(18, 22)">
                <rect
                  width="168"
                  height="154"
                  rx="12"
                  fill="#0f172a"
                  stroke={!isOnline ? '#d97706' : leased ? '#059669' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="84" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  DHCP Client
                </text>
                <rect x="20" y="32" width="128" height="22" rx="5" fill="#1e293b" stroke="#818cf8" />
                <text x="84" y="46.5" textAnchor="middle" className="fill-indigo-200 font-mono text-[9px] font-bold">
                  Listens on UDP Port 68
                </text>

                <text x="84" y="72" textAnchor="middle" className="fill-slate-200 font-mono text-[8.5px] font-semibold">
                  Assigned IP Status:
                </text>
                <rect
                  x="12"
                  y="80"
                  width="144"
                  height="34"
                  rx="6"
                  fill={!isOnline ? '#78350f' : leased ? '#065f46' : '#1e293b'}
                />
                <text x="84" y="95" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {!isOnline
                    ? '169.254.42.18 /16'
                    : leased
                    ? '192.168.10.25 /24'
                    : '0.0.0.0 (Requesting)'}
                </text>
                <text x="84" y="108" textAnchor="middle" className="fill-amber-200 font-mono text-[7.5px] font-bold">
                  {!isOnline
                    ? 'APIPA Autoconfigured'
                    : leased
                    ? 'GW + DNS + Domain Set ✓'
                    : `DORA Stage: ${activeStep.name}`}
                </text>

                <text x="84" y="136" textAnchor="middle" className="fill-slate-200 font-mono text-[8px]">
                  No manual static typing
                </text>
              </g>

              {/* DHCP Server Box (Right) */}
              <g transform="translate(474, 22)" opacity={isOnline ? 1 : 0.45}>
                <rect
                  width="168"
                  height="154"
                  rx="12"
                  fill="#0f172a"
                  stroke={isOnline ? '#059669' : '#e11d48'}
                  strokeWidth="2.4"
                />
                <text x="84" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  {serverTitle}
                </text>
                <rect x="20" y="32" width="128" height="22" rx="5" fill="#1e293b" stroke="#34d399" />
                <text x="84" y="46.5" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-bold">
                  Listens on UDP Port 67
                </text>

                <text x="84" y="72" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  {serverSubtitle}
                </text>
                <rect
                  x="12"
                  y="82"
                  width="144"
                  height="32"
                  rx="6"
                  fill={isOnline ? '#064e3b' : '#4c0519'}
                />
                <text x="84" y="101.5" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {isOnline ? 'DHCP POOL ONLINE ✓' : 'SERVER UNREACHABLE ✕'}
                </text>

                <text x="84" y="136" textAnchor="middle" className="fill-slate-200 font-mono text-[8px]">
                  Dynamic Pool Distribution
                </text>
              </g>

              {/* Interactive 4-Step DORA Strip Inside SVG */}
              {DORA_STEPS.map((st, idx) => {
                const x = 18 + idx * 158;
                const isCurrent = isOnline && idx === stepIdx;
                const isDone = isOnline && idx < stepIdx;
                const boxFill = !isOnline
                  ? '#f1f5f9'
                  : isCurrent
                  ? st.dirArrow === 'right'
                    ? '#4f46e5'
                    : '#059669'
                  : isDone
                  ? '#ecfdf5'
                  : '#f8fafc';
                const boxStroke = !isOnline
                  ? '#cbd5e1'
                  : isCurrent
                  ? st.dirArrow === 'right'
                    ? '#4f46e5'
                    : '#059669'
                  : isDone
                  ? '#059669'
                  : '#cbd5e1';

                return (
                  <g
                    key={st.letter}
                    transform={`translate(${x}, 190)`}
                    onClick={() => {
                      if (!isOnline) setScenario('dhcp-online');
                      setIsPlaying(false);
                      setStepIdx(idx);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      width="150"
                      height="48"
                      rx="9"
                      fill={boxFill}
                      stroke={boxStroke}
                      strokeWidth={isCurrent ? '2.4' : '1.4'}
                    />
                    <text
                      x="75"
                      y="19"
                      textAnchor="middle"
                      className={`font-mono text-[10px] font-bold ${
                        isCurrent ? 'fill-white' : 'fill-slate-900'
                      }`}
                    >
                      {st.letter} · {st.name}
                    </text>
                    <text
                      x="75"
                      y="36"
                      textAnchor="middle"
                      className={`font-mono text-[8.5px] font-semibold ${
                        isCurrent ? 'fill-white' : 'fill-slate-800'
                      }`}
                    >
                      {st.direction} ({st.ports.replace('UDP ', '')})
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Live 5 Delivered Parameters + DORA Summary Table */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* 5 Parameters Dynamically Configured */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Client IP Configuration (5 Core Parameters)
            </span>
            <span
              className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                !isOnline
                  ? 'bg-amber-100 text-amber-950'
                  : leased
                  ? 'bg-emerald-100 text-emerald-950'
                  : 'bg-slate-100 text-slate-800'
              }`}
            >
              {!isOnline ? 'APIPA Fallback' : leased ? 'Leased via DHCP ✓' : 'Pending Ack'}
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {CLIENT_PARAMS.map((param) => (
              <div key={param.label} className="flex items-center justify-between py-1.5">
                <span className="font-semibold text-slate-800">{param.label}</span>
                <span
                  className={`font-mono text-[11px] font-bold ${
                    !isOnline
                      ? 'text-amber-900'
                      : leased
                      ? 'text-emerald-800'
                      : 'text-slate-700'
                  }`}
                >
                  {!isOnline
                    ? param.apipaValue
                    : leased
                    ? param.dhcpValue
                    : '— awaiting ACK —'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* DORA Handshake Table */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              DORA Process Reference (Click Any Step)
            </span>
            <span className="font-mono text-[10.5px] font-semibold text-indigo-800">
              UDP 67 (Server) / 68 (Client)
            </span>
          </div>

          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-800">
                <th className="py-1.5 pr-2 font-semibold">Step</th>
                <th className="py-1.5 px-2 font-semibold">Message</th>
                <th className="py-1.5 px-2 font-semibold">Direction</th>
                <th className="py-1.5 pl-2 font-semibold">UDP Ports</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {DORA_STEPS.map((st, idx) => {
                const isSel = isOnline && idx === stepIdx;
                return (
                  <tr
                    key={st.letter}
                    onClick={() => {
                      setScenario('dhcp-online');
                      setIsPlaying(false);
                      setStepIdx(idx);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSel
                        ? 'bg-indigo-50 font-bold text-indigo-950'
                        : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2 pr-2 font-bold text-indigo-800">{st.letter}</td>
                    <td className="py-2 px-2 font-bold">{st.name}</td>
                    <td className="py-2 px-2">{st.direction}</td>
                    <td className="py-2 pl-2">{st.ports}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            UDP Ports
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            Server: 67 · Client: 68
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Handshake
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            DORA (Discover, Offer, Request, Ack)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            APIPA Range
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            169.254.0.0/16 (No DHCP)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Server Options
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Win/Linux/Cloud or MLS/Router/FW
          </div>
        </div>
      </div>
    </div>
  );
}
