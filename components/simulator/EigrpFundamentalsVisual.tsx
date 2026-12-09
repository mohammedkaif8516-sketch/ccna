'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabMode = 'updates' | 'as-match';
type UpdateType = 'full' | 'partial';

export default function EigrpFundamentalsVisual() {
  const [tab, setTab] = useState<TabMode>('updates');
  const [updateType, setUpdateType] = useState<UpdateType>('full');
  const [r2As, setR2As] = useState<number>(100);
  const [step, setStep] = useState<number>(0); // 0=idle, 1=packet sent, 2=RTP ACK / converged
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 2;
  const r1As = 100;
  const asMatches = r1As === r2As;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleTabChange = (next: TabMode) => {
    setTab(next);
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
    if (tab === 'as-match') {
      return asMatches
        ? 'AS 100 matches on R1 and R2: EIGRP forms a neighborship over IP Protocol 88 (no TCP/UDP).'
        : `AS Mismatch (R1 = AS 100, R2 = AS ${r2As}): routers belong to different Autonomous Systems and will NOT form a neighborship.`;
    }

    if (updateType === 'full') {
      if (step === 0) {
        return 'Initial Convergence: EIGRP sends a Full Update as Unicast using IP Protocol 88 (RTP).';
      }
      if (step === 1) {
        return 'R1 sends Full Update (Unicast) directly to R2 with all known routes (supports FLSM/VLSM).';
      }
      return 'R2 returns an RTP ACK (Unicast) — DUAL calculates the best path and topology converges.';
    }

    if (step === 0) {
      return 'Triggered Update: EIGRP stays quiet until a topology change happens (unlike RIP’s 30s timer).';
    }
    if (step === 1) {
      return 'Link 192.168.5.0/24 changes! R1 multicasts a Partial Update to 224.0.0.10 (only the changed route).';
    }
    return 'Neighbors acknowledge via RTP — fast convergence with minimal bandwidth overhead.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              EIGRP · Hybrid / DUAL
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              EIGRP Fundamentals: Protocol 88, RTP, Triggered Updates &amp; AS
            </h3>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleTabChange('updates')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'updates'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Triggered Updates (RTP)
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('as-match')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'as-match'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              AS Number &amp; Proto 88
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {tab === 'updates' ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Update Type:</span>
                <button
                  type="button"
                  onClick={() => {
                    setUpdateType('full');
                    resetSim();
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    updateType === 'full'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Full (Unicast)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUpdateType('partial');
                    resetSim();
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    updateType === 'partial'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Partial (Multicast 224.0.0.10)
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
                  {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Send Update'}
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
            </>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-500">
                  R1 = AS 100 · Set R2 AS:
                </span>
                {[100, 200].map((asNum) => (
                  <button
                    key={asNum}
                    type="button"
                    onClick={() => setR2As(asNum)}
                    className={`rounded-md px-3 py-1 font-mono text-xs font-semibold transition-colors ${
                      r2As === asNum
                        ? asNum === 100
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    AS {asNum}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                16-bit AS Range: 1 – 65535 · Hop Limit: 100 (Max 255)
              </span>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            tab === 'as-match' && !asMatches
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              tab === 'as-match' && !asMatches
                ? 'animate-pulse bg-rose-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {tab === 'updates' ? (
              /* TAB 1: TRIGGERED UPDATES (FULL UNICAST VS PARTIAL MULTICAST) */
              <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
                {/* Link: R1 -> R2 */}
                <line
                  x1="176"
                  y1="96"
                  x2="484"
                  y2="96"
                  stroke={step >= 1 ? '#10b981' : '#94a3b8'}
                  strokeWidth="3.5"
                />
                {/* RTP Return ACK Path */}
                <line
                  x1="176"
                  y1="146"
                  x2="484"
                  y2="146"
                  stroke={step === 2 ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={step === 2 ? '3' : '2'}
                  strokeDasharray="6 4"
                />

                {/* Protocol 88 Header Pill (Top Center) */}
                <g transform="translate(212, 16)">
                  <rect width="236" height="32" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.6" />
                  <text x="118" y="14" textAnchor="middle" className="fill-indigo-800 font-mono text-[9.5px] font-bold">
                    IP Protocol 88 · RTP (No TCP/UDP)
                  </text>
                  <text x="118" y="26" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                    {updateType === 'full' ? 'Dst: Unicast (R2 IP)' : 'Dst: Multicast 224.0.0.10'}
                  </text>
                </g>

                {/* R1 Sender */}
                <g transform="translate(24, 58)">
                  <rect width="152" height="118" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="76" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R1 (EIGRP AS 100)
                  </text>
                  <text x="76" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                    Algorithm: DUAL
                  </text>
                  <rect x="14" y="60" width="124" height="24" rx="5" fill="#4f46e5" />
                  <text x="76" y="75" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {updateType === 'full' ? 'FULL TABLE INIT' : 'LINK CHANGE ONLY'}
                  </text>
                  <text x="76" y="103" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    Hybrid: BW + Hops
                  </text>
                </g>

                {/* R2 Neighbor */}
                <g transform="translate(484, 58)">
                  <rect
                    width="152"
                    height="118"
                    rx="12"
                    fill={step === 2 ? '#ecfdf5' : '#f8fafc'}
                    stroke={step === 2 ? '#10b981' : '#64748b'}
                    strokeWidth="2.2"
                  />
                  <text x="76" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    R2 (EIGRP AS 100)
                  </text>
                  <text x="76" y="45" textAnchor="middle" className="fill-slate-600 font-mono text-[9.5px] font-semibold">
                    Classless (FLSM/VLSM)
                  </text>
                  <rect
                    x="14"
                    y="60"
                    width="124"
                    height="24"
                    rx="5"
                    fill={step === 2 ? '#10b981' : '#64748b'}
                  />
                  <text x="76" y="75" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {step === 2 ? 'CONVERGED + ACK ✓' : 'WAITING UPDATE'}
                  </text>
                  <text x="76" y="103" textAnchor="middle" className="fill-slate-500 text-[8.5px]">
                    IP / IPX / AppleTalk
                  </text>
                </g>

                {/* Animated Update Packet (Top Wire) */}
                {step >= 1 && (
                  <g
                    style={{
                      transform:
                        step === 1
                          ? 'translate(330px, 96px)'
                          : 'translate(430px, 96px)',
                      transition: 'transform 1100ms ease-in-out',
                    }}
                  >
                    <rect x="-66" y="-12" width="132" height="24" rx="12" fill="#10b981" />
                    <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                      {updateType === 'full' ? 'FULL UPDATE →' : 'PARTIAL (224.0.0.10) →'}
                    </text>
                  </g>
                )}

                {/* Animated RTP ACK Packet (Bottom Wire) */}
                {step === 2 && (
                  <g transform="translate(330, 146)">
                    <rect x="-56" y="-12" width="112" height="24" rx="12" fill="#4f46e5" />
                    <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                      ← RTP ACK (Unicast)
                    </text>
                  </g>
                )}

                {/* Bottom Footer Strip */}
                <text x="330" y="214" textAnchor="middle" className="fill-slate-500 text-[10px]">
                  Cisco-proprietary until 2013 (now open standard) · Classful predecessor: IGRP
                </text>
              </svg>
            ) : (
              /* TAB 2: AS NUMBER MATCHING & PROTOCOL 88 */
              <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
                {/* Link R1 <-> R2 */}
                <line
                  x1="210"
                  y1="108"
                  x2="450"
                  y2="108"
                  stroke={asMatches ? '#10b981' : '#e11d48'}
                  strokeWidth="4"
                  strokeDasharray={asMatches ? undefined : '6 5'}
                  className="transition-all duration-500"
                />

                {/* Center Status Pill */}
                <g transform="translate(248, 88)">
                  <rect
                    width="164"
                    height="40"
                    rx="20"
                    fill={asMatches ? '#10b981' : '#e11d48'}
                    className="transition-colors duration-500"
                  />
                  <text x="82" y="18" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                    {asMatches ? 'NEIGHBORS UP ✓' : 'BLOCKED (DIFF AS) ✕'}
                  </text>
                  <text x="82" y="31" textAnchor="middle" className="fill-white/90 font-mono text-[8px]">
                    IP Protocol 88
                  </text>
                </g>

                {/* R1 Box */}
                <g transform="translate(36, 48)">
                  <rect width="174" height="120" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="87" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Router R1
                  </text>
                  <rect x="27" y="42" width="120" height="30" rx="6" fill="#4f46e5" />
                  <text x="87" y="61" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    AS {r1As}
                  </text>
                  <text x="87" y="96" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                    router eigrp {r1As}
                  </text>
                </g>

                {/* R2 Box */}
                <g transform="translate(450, 48)">
                  <rect
                    width="174"
                    height="120"
                    rx="12"
                    fill={asMatches ? '#ecfdf5' : '#fff1f2'}
                    stroke={asMatches ? '#10b981' : '#e11d48'}
                    strokeWidth="2.2"
                  />
                  <text x="87" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Router R2
                  </text>
                  <rect
                    x="27"
                    y="42"
                    width="120"
                    height="30"
                    rx="6"
                    fill={asMatches ? '#10b981' : '#e11d48'}
                  />
                  <text x="87" y="61" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    AS {r2As}
                  </text>
                  <text x="87" y="96" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                    router eigrp {r2As}
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-5">
        {[
          { label: 'Protocol #', val: '88 (RTP)' },
          { label: 'Algorithm', val: 'DUAL' },
          { label: 'AS Range', val: '1 – 65535' },
          { label: 'Multicast', val: '224.0.0.10' },
          { label: 'Max Hops', val: '255 (Def 100)' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center shadow-sm"
          >
            <div className="text-[9.5px] font-semibold uppercase tracking-wide text-slate-400">
              {item.label}
            </div>
            <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">{item.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
