'use client';

import React, { useState, useEffect, useCallback } from 'react';

type LeaseScenario = 't1-renew' | 't2-rebind' | 'expire';
type DurationId = 'cisco-24h' | 'win-8d' | 'guest-2h';
type CliTab = 'ios-config' | 'ios-verify' | 'client-cmds';

interface DurationPreset {
  id: DurationId;
  label: string;
  total: string;
  t1: string;
  t2: string;
  cliLease: string;
  note: string;
}

const DURATION_PRESETS: DurationPreset[] = [
  {
    id: 'cisco-24h',
    label: '24 Hours (Cisco IOS)',
    total: '24h',
    t1: '12h',
    t2: '21h',
    cliLease: 'lease 1',
    note: 'Typical Cisco IOS default (1 day)',
  },
  {
    id: 'win-8d',
    label: '8 Days (Windows)',
    total: '8d',
    t1: '4d',
    t2: '7d',
    cliLease: 'lease 8',
    note: 'Typical Windows Server default',
  },
  {
    id: 'guest-2h',
    label: '2 Hours (Guest Wi-Fi)',
    total: '2h',
    t1: '1h',
    t2: '1h 45m',
    cliLease: 'lease 0 2 0',
    note: 'Short pool turnover for transient users',
  },
];

export default function DhcpLeasePeriodMechanicsVisual() {
  const [scenario, setScenario] = useState<LeaseScenario>('t1-renew');
  const [durationId, setDurationId] = useState<DurationId>('cisco-24h');
  const [step, setStep] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [cliTab, setCliTab] = useState<CliTab>('ios-config');

  const duration =
    DURATION_PRESETS.find((d) => d.id === durationId) ?? DURATION_PRESETS[0];

  const maxStep = scenario === 't1-renew' ? 2 : 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleScenarioChange = (next: LeaseScenario) => {
    setScenario(next);
    setStep(1);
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
  }, [isPlaying, maxStep]);

  const srv1Online = scenario === 't1-renew';
  const srv2Online = scenario !== 'expire';

  // Progress bar fill percentage (0 to 100)
  const getProgressPercent = (): number => {
    if (step === 0) return 15;
    if (step === 1) return 50;
    if (scenario === 't1-renew' && step === 2) return 0; // Reset after ACK
    if (step === 2) return 87.5;
    if (scenario === 't2-rebind' && step === 3) return 0; // Reset after Rebind ACK
    return 100; // Expired
  };

  const progressPct = getProgressPercent();

  const isRenewed =
    (scenario === 't1-renew' && step === 2) ||
    (scenario === 't2-rebind' && step === 3);
  const isExpired = scenario === 'expire' && step === 3;
  const isT1Step = step === 1;
  const isT2Step = scenario !== 't1-renew' && step === 2;

  const getWireBadge = (): {
    text: string;
    subtext: string;
    color: string;
    target: 'srv1' | 'srv2' | 'both' | 'none';
  } => {
    if (step === 0) {
      return {
        text: `BOUND STATE (0% → ${duration.total})`,
        subtext: 'Client actively uses 192.168.10.25',
        color: '#059669',
        target: 'none',
      };
    }

    if (scenario === 't1-renew') {
      if (step === 1) {
        return {
          text: 'T1 (50%): UNICAST DHCP REQUEST →',
          subtext: `At ${duration.t1} · Direct to DHCP Server 1`,
          color: '#4f46e5',
          target: 'srv1',
        };
      }
      return {
        text: '← DHCP ACK (LEASE RESET TO 0%) ✓',
        subtext: `Full ${duration.total} timer restarts cleanly`,
        color: '#059669',
        target: 'srv1',
      };
    }

    if (scenario === 't2-rebind') {
      if (step === 1) {
        return {
          text: 'T1 (50%): UNICAST REQUEST → NO REPLY ✕',
          subtext: `At ${duration.t1} · Server 1 unreachable`,
          color: '#d97706',
          target: 'srv1',
        };
      }
      if (step === 2) {
        return {
          text: 'T2 (87.5%): BROADCAST DHCP REQUEST →',
          subtext: `At ${duration.t2} · 255.255.255.255 to ANY Server`,
          color: '#d97706',
          target: 'both',
        };
      }
      return {
        text: '← SERVER 2 DHCP ACK (REBOUND ✓)',
        subtext: `Backup server extends lease (${duration.total})`,
        color: '#059669',
        target: 'srv2',
      };
    }

    // Expire scenario
    if (step === 1) {
      return {
        text: 'T1 (50%): UNICAST REQUEST → NO REPLY ✕',
        subtext: `At ${duration.t1} · Original server down`,
        color: '#d97706',
        target: 'srv1',
      };
    }
    if (step === 2) {
      return {
        text: 'T2 (87.5%): BROADCAST REQUEST → NO REPLY ✕',
        subtext: `At ${duration.t2} · No DHCP server responds`,
        color: '#e11d48',
        target: 'both',
      };
    }
    return {
      text: '100% EXPIRED: IP RELEASED ✕',
      subtext: 'Must drop IP & restart full DORA (or APIPA)',
      color: '#e11d48',
      target: 'none',
    };
  };

  const wire = getWireBadge();

  const getCaption = (): string => {
    if (step === 0) {
      return `Bound State (0%): Client holds 192.168.10.25 for a ${duration.total} lease period — no DHCP renewal traffic is sent until the 50% T1 timer hits (${duration.t1}).`;
    }

    if (scenario === 't1-renew') {
      if (step === 1) {
        return `T1 Renewal Timer (50% · ${duration.t1}): Client sends a UNICAST DHCP Request directly to original DHCP Server 1 to extend its lease.`;
      }
      return `Lease Renewed (ACK): DHCP Server 1 replies with DHCP Ack — the client keeps 192.168.10.25 and its ${duration.total} lease timer resets back to 0%.`;
    }

    if (scenario === 't2-rebind') {
      if (step === 1) {
        return `T1 Failed (50% · ${duration.t1}): Unicast DHCP Request to Server 1 gets no reply (server offline) — client keeps using its IP and waits for T2.`;
      }
      if (step === 2) {
        return `T2 Rebinding Timer (87.5% · ${duration.t2}): Client escalates to a BROADCAST DHCP Request (255.255.255.255) seeking ANY reachable DHCP server.`;
      }
      return `Rebound via Backup Server 2: Server 2 responds with DHCP Ack (if a server replied with DHCP NAK instead, the client would drop its IP and restart DORA).`;
    }

    if (step === 1) {
      return `T1 Failed (50% · ${duration.t1}): Original Server 1 is offline; client continues operating while retrying until the 87.5% T2 threshold.`;
    }
    if (step === 2) {
      return `T2 Failed (87.5% · ${duration.t2}): Broadcast Rebinding Request receives zero replies from any server on the network.`;
    }
    return `Lease Expired (100% · ${duration.total}): Client must immediately stop using 192.168.10.25, release the address, and restart full DORA discovery (or fall back to APIPA).`;
  };

  const statusToneClass = isExpired
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : isRenewed || step === 0
    ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
    : 'bg-amber-50 text-amber-950 ring-1 ring-amber-200';

  const statusDotClass = isExpired
    ? 'animate-pulse bg-rose-600'
    : isRenewed || step === 0
    ? 'bg-emerald-600'
    : 'bg-amber-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              DHCP · Lease Timers
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DHCP Lease Period Mechanics: T1 (50%), T2 (87.5%) &amp; Expiration
            </h3>
          </div>

          {/* Scenario Selector */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 't1-renew', label: 'Normal (T1 Renew)', activeCls: 'bg-emerald-600 text-white' },
                { id: 't2-rebind', label: 'Srv 1 Down (T2 Rebind)', activeCls: 'bg-amber-600 text-white' },
                { id: 'expire', label: 'No Server (100% Expire)', activeCls: 'bg-rose-600 text-white' },
              ] as { id: LeaseScenario; label: string; activeCls: string }[]
            ).map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleScenarioChange(sc.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  scenario === sc.id
                    ? `${sc.activeCls} shadow-sm`
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Controls: Lease Duration Preset + Timeline Playback */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-800">Lease Duration:</span>
            {DURATION_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setDurationId(preset.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  durationId === preset.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Play Lease'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStep((s) => (s < maxStep ? s + 1 : 0));
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-50"
            >
              Step ({step}/{maxStep})
            </button>
            <button
              type="button"
              onClick={resetSim}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${statusToneClass}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${statusDotClass}`} />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Client <-> Servers + Interactive Lease Timeline Bar */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 288" className="h-auto w-full select-none">
              {/* Line: Client -> Server 1 (Original DHCP Server) */}
              <line
                x1="184"
                y1="62"
                x2="472"
                y2="46"
                stroke={
                  wire.target === 'srv1' || wire.target === 'both'
                    ? srv1Online
                      ? wire.color
                      : '#e11d48'
                    : '#94a3b8'
                }
                strokeWidth={wire.target === 'srv1' || wire.target === 'both' ? '4' : '2'}
                strokeDasharray={srv1Online ? undefined : '6 5'}
              />

              {/* Line: Client -> Server 2 (Backup DHCP Server) */}
              <line
                x1="184"
                y1="104"
                x2="472"
                y2="122"
                stroke={
                  wire.target === 'srv2' || wire.target === 'both'
                    ? srv2Online
                      ? wire.color
                      : '#e11d48'
                    : '#94a3b8'
                }
                strokeWidth={wire.target === 'srv2' || wire.target === 'both' ? '4' : '2'}
                strokeDasharray={wire.target === 'both' || !srv2Online ? '6 4' : undefined}
              />

              {/* Center Live Status Pill */}
              <g transform="translate(206, 56)">
                <rect
                  width="248"
                  height="52"
                  rx="12"
                  fill={wire.color}
                  className="transition-colors duration-300"
                />
                <text x="124" y="22" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  {wire.text}
                </text>
                <text x="124" y="39" textAnchor="middle" className="fill-white font-mono text-[8px] font-semibold">
                  {wire.subtext}
                </text>
              </g>

              {/* Client PC Box (Left) */}
              <g transform="translate(18, 22)">
                <rect
                  width="166"
                  height="126"
                  rx="12"
                  fill="#0f172a"
                  stroke={isExpired ? '#e11d48' : isRenewed ? '#059669' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="83" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  DHCP Client PC
                </text>
                <rect
                  x="12"
                  y="34"
                  width="142"
                  height="34"
                  rx="6"
                  fill={isExpired ? '#4c0519' : '#065f46'}
                />
                <text x="83" y="48" textAnchor="middle" className="fill-slate-100 font-mono text-[8px]">
                  Leased IP Address:
                </text>
                <text
                  x="83"
                  y="62"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    isExpired ? 'fill-rose-300' : 'fill-emerald-300'
                  }`}
                >
                  {isExpired ? '0.0.0.0 (DROPPED) ✕' : '192.168.10.25 /24'}
                </text>

                <rect x="12" y="76" width="142" height="38" rx="6" fill="#1e293b" />
                <text x="83" y="92" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  {isExpired
                    ? 'State: INIT (Restart DORA)'
                    : isRenewed
                    ? 'State: BOUND (Reset ✓)'
                    : isT2Step
                    ? 'State: REBINDING (T2)'
                    : isT1Step
                    ? 'State: RENEWING (T1)'
                    : 'State: BOUND (Active)'}
                </text>
                <text x="83" y="106" textAnchor="middle" className="fill-slate-100 font-mono text-[8px]">
                  {isT1Step
                    ? 'Unicast → Server 1'
                    : isT2Step
                    ? 'Broadcast → Any Server'
                    : isExpired
                    ? 'Must stop using IP'
                    : `Lease: ${duration.total}`}
                </text>
              </g>

              {/* Original DHCP Server 1 (Top Right) */}
              <g transform="translate(472, 16)">
                <rect
                  width="170"
                  height="62"
                  rx="10"
                  fill={srv1Online ? '#0f172a' : '#4c0519'}
                  stroke={srv1Online ? '#059669' : '#e11d48'}
                  strokeWidth="2.2"
                />
                <text x="85" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  DHCP Server 1 (Primary)
                </text>
                <text x="85" y="37" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px]">
                  192.168.10.100 · Original Issuer
                </text>
                <text
                  x="85"
                  y="52"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    srv1Online ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  {srv1Online ? 'ONLINE · Answers T1 ✓' : 'OFFLINE / UNREACHABLE ✕'}
                </text>
              </g>

              {/* Backup DHCP Server 2 (Bottom Right) */}
              <g transform="translate(472, 90)">
                <rect
                  width="170"
                  height="62"
                  rx="10"
                  fill={srv2Online ? '#0f172a' : '#4c0519'}
                  stroke={
                    scenario === 't2-rebind' && step >= 2
                      ? '#059669'
                      : srv2Online
                      ? '#4f46e5'
                      : '#e11d48'
                  }
                  strokeWidth="2.2"
                />
                <text x="85" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  DHCP Server 2 (Backup)
                </text>
                <text x="85" y="37" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px]">
                  192.168.10.101 · Rebind Peer
                </text>
                <text
                  x="85"
                  y="52"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    srv2Online ? 'fill-indigo-200' : 'fill-rose-300'
                  }`}
                >
                  {!srv2Online
                    ? 'OFFLINE / NO REPLY ✕'
                    : scenario === 't2-rebind' && step >= 2
                    ? 'HEARS T2 BROADCAST ✓'
                    : 'STANDBY (Listens for T2)'}
                </text>
              </g>

              {/* INTERACTIVE LEASE TIMELINE BAR (0% -> 50% T1 -> 87.5% T2 -> 100% EXPIRY) */}
              <g transform="translate(18, 170)">
                <rect width="624" height="106" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
                <text x="16" y="22" className="fill-white font-mono text-[10px] font-bold">
                  LEASE TIMELINE ({duration.total.toUpperCase()}) — CLICK ANY MILESTONE
                </text>
                <text x="608" y="22" textAnchor="end" className="fill-amber-300 font-mono text-[9px] font-bold">
                  {isRenewed
                    ? 'TIMER RESET TO 0% ✓'
                    : isExpired
                    ? '100% EXPIRED ✕'
                    : `ELAPSED: ${progressPct}%`}
                </text>

                {/* Base Track (x: 36 to 588, width: 552) */}
                <rect x="36" y="42" width="552" height="14" rx="7" fill="#1e293b" />

                {/* Active Progress Fill */}
                <rect
                  x="36"
                  y="42"
                  width={Math.max(0, (552 * progressPct) / 100)}
                  height="14"
                  rx="7"
                  fill={isExpired ? '#e11d48' : isT2Step ? '#d97706' : '#10b981'}
                  className="transition-all duration-500"
                />

                {/* Milestone Nodes: 0%, 50% (T1), 87.5% (T2), 100% (Expiry) */}
                {[
                  {
                    pct: 0,
                    x: 36,
                    topLabel: '0% (Bound)',
                    subLabel: '0h · Start',
                    stepTarget: 0,
                    color: '#10b981',
                  },
                  {
                    pct: 50,
                    x: 36 + 552 * 0.5,
                    topLabel: `50% · T1 (${duration.t1})`,
                    subLabel: 'Unicast Renew',
                    stepTarget: 1,
                    color: '#4f46e5',
                  },
                  {
                    pct: 87.5,
                    x: 36 + 552 * 0.875,
                    topLabel: `87.5% · T2 (${duration.t2})`,
                    subLabel: 'Broadcast Rebind',
                    stepTarget: scenario === 't1-renew' ? 2 : 2,
                    color: '#d97706',
                  },
                  {
                    pct: 100,
                    x: 588,
                    topLabel: `100% (${duration.total})`,
                    subLabel: 'Expire / Drop',
                    stepTarget: maxStep,
                    color: '#e11d48',
                  },
                ].map((m) => {
                  const isActiveNode =
                    (m.pct === 0 && (step === 0 || isRenewed)) ||
                    (m.pct === 50 && isT1Step) ||
                    (m.pct === 87.5 && isT2Step) ||
                    (m.pct === 100 && isExpired);

                  return (
                    <g
                      key={m.pct}
                      onClick={() => {
                        setIsPlaying(false);
                        if (m.pct === 87.5 && scenario === 't1-renew') {
                          setScenario('t2-rebind');
                          setStep(2);
                        } else if (m.pct === 100 && scenario !== 'expire') {
                          setScenario('expire');
                          setStep(3);
                        } else {
                          setStep(m.stepTarget);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={m.x}
                        cy="49"
                        r={isActiveNode ? '9.5' : '7'}
                        fill={m.color}
                        stroke="#ffffff"
                        strokeWidth={isActiveNode ? '2.5' : '1.5'}
                      />
                      <text
                        x={m.pct === 0 ? m.x + 28 : m.pct === 100 ? m.x - 24 : m.x}
                        y="77"
                        textAnchor="middle"
                        className="fill-white font-mono text-[8.5px] font-bold"
                      >
                        {m.topLabel}
                      </text>
                      <text
                        x={m.pct === 0 ? m.x + 28 : m.pct === 100 ? m.x - 24 : m.x}
                        y="92"
                        textAnchor="middle"
                        className="fill-slate-200 font-mono text-[7.5px] font-semibold"
                      >
                        {m.subLabel}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Milestone Breakdown Table + Synced IOS / Client CLI Panel */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Timer Breakdown Table */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Lease Timer Milestones ({duration.total} Example)
            </span>
            <span className="font-mono text-[10.5px] font-semibold text-indigo-900">
              DHCP NAK → Drop &amp; Restart DORA
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-800">
                  <th className="py-1.5 pr-2 font-semibold">Timer</th>
                  <th className="py-1.5 px-2 font-semibold">At</th>
                  <th className="py-1.5 px-2 font-semibold">Packet Cast</th>
                  <th className="py-1.5 pl-2 font-semibold">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px] text-slate-900">
                <tr className={isT1Step ? 'bg-indigo-50 font-bold text-indigo-950' : ''}>
                  <td className="py-2 pr-2 font-bold text-indigo-900">T1 (50%)</td>
                  <td className="py-2 px-2">{duration.t1}</td>
                  <td className="py-2 px-2 font-bold">Unicast Request</td>
                  <td className="py-2 pl-2">Original Server</td>
                </tr>
                <tr className={isT2Step ? 'bg-amber-50 font-bold text-amber-950' : ''}>
                  <td className="py-2 pr-2 font-bold text-amber-900">T2 (87.5%)</td>
                  <td className="py-2 px-2">{duration.t2}</td>
                  <td className="py-2 px-2 font-bold">Broadcast Request</td>
                  <td className="py-2 pl-2">Any DHCP Server</td>
                </tr>
                <tr className={isExpired ? 'bg-rose-50 font-bold text-rose-950' : ''}>
                  <td className="py-2 pr-2 font-bold text-rose-800">Expiry (100%)</td>
                  <td className="py-2 px-2">{duration.total}</td>
                  <td className="py-2 px-2 font-bold">Release / DORA</td>
                  <td className="py-2 pl-2">Stop using IP</td>
                </tr>
                <tr>
                  <td className="py-2 pr-2 font-bold text-emerald-900">Early Release</td>
                  <td className="py-2 px-2">Manual</td>
                  <td className="py-2 px-2 font-bold">Unicast Release</td>
                  <td className="py-2 pl-2">Returns IP to pool</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive CLI & Verification Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              CLI Configuration &amp; Verification
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'ios-config', label: 'IOS Lease Config' },
                  { id: 'ios-verify', label: 'show ip dhcp binding' },
                  { id: 'client-cmds', label: 'Windows ipconfig' },
                ] as { id: CliTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCliTab(t.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                    cliTab === t.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-100">
            {cliTab === 'ios-config' && (
              <div className="space-y-1">
                <div className="text-amber-300">! {duration.note}</div>
                <div className="text-indigo-300">(conf)# ip dhcp pool LAN_VLAN10</div>
                <div>(dhcp-config)# network 192.168.10.0 255.255.255.0</div>
                <div>(dhcp-config)# default-router 192.168.10.1</div>
                <div className="font-bold text-emerald-300">
                  (dhcp-config)# {duration.cliLease}{' '}
                  <span className="text-slate-200 font-normal">! days [hours] [minutes]</span>
                </div>
                <div className="text-sky-300">! Or never expire: (dhcp-config)# lease infinite</div>
              </div>
            )}

            {cliTab === 'ios-verify' && (
              <div className="space-y-1">
                <div className="text-slate-200">R1# show ip dhcp binding</div>
                <div className="text-slate-300">
                  IP address      Client-ID/MAC      Lease expiration      Type
                </div>
                <div className="font-bold text-emerald-300">
                  192.168.10.25   01aa.aabb.ccdd.ee  Dec 15 2026 12:26 PM  Automatic
                </div>
                <div className="text-amber-300">
                  ! Clear a binding manually: R1# clear ip dhcp binding 192.168.10.25
                </div>
              </div>
            )}

            {cliTab === 'client-cmds' && (
              <div className="space-y-1">
                <div className="text-amber-300">! Inspect lease obtained &amp; expiration timestamps:</div>
                <div className="text-emerald-300">C:\&gt; ipconfig /all</div>
                <div className="pt-1 text-amber-300">! Send unicast DHCP Release &amp; return IP early:</div>
                <div className="text-rose-300">C:\&gt; ipconfig /release</div>
                <div className="pt-1 text-amber-300">! Trigger immediate renewal / DORA request:</div>
                <div className="text-sky-300">C:\&gt; ipconfig /renew</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            T1 Renewal (50%)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Unicast Request → Original Server
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            T2 Rebinding (87.5%)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Broadcast Request → Any Server
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Expiry (100%) / NAK
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Drop IP &amp; restart full DORA
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Typical Defaults
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            IOS: 1 day · Windows: 8 days
          </div>
        </div>
      </div>
    </div>
  );
}
