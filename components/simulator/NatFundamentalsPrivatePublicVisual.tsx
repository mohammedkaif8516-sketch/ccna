'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type NatMode = 'without-nat' | 'with-nat';
type Phase =
  | 'idle'
  | 'to-router'
  | 'translating'
  | 'to-isp'
  | 'isp-dropped'
  | 'to-server'
  | 'reply-to-router'
  | 'untranslating'
  | 'reply-to-host'
  | 'done';

interface HostPreset {
  id: string;
  label: string;
  ip: string;
  rfcClass: 'A' | 'B' | 'C';
  range: string;
}

const HOSTS: HostPreset[] = [
  { id: 'c', label: 'Class C Host', ip: '192.168.1.10', rfcClass: 'C', range: '192.168.0.0/16' },
  { id: 'a', label: 'Class A Host', ip: '10.0.0.5', rfcClass: 'A', range: '10.0.0.0/8' },
  { id: 'b', label: 'Class B Host', ip: '172.16.1.20', rfcClass: 'B', range: '172.16.0.0/12' },
];

const PUBLIC_NAT_IP = '203.0.113.10';
const SERVER_IP = '8.8.8.8';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export default function NatFundamentalsPrivatePublicVisual() {
  const [natMode, setNatMode] = useState<NatMode>('with-nat');
  const [hostIdx, setHostIdx] = useState<number>(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    rafRef.current = null;
    timerRef.current = null;
  }, []);

  const animateSegment = useCallback((durationMs: number, onDone: () => void) => {
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setProgress(eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        onDone();
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const runFlow = useCallback(
    (idx: number, mode: NatMode, onComplete?: () => void) => {
      clearTimers();
      setHostIdx(idx % HOSTS.length);
      setPhase('to-router');
      setProgress(0);

      animateSegment(1300, () => {
        if (mode === 'without-nat') {
          setPhase('to-isp');
          setProgress(0);
          animateSegment(1200, () => {
            setPhase('isp-dropped');
            timerRef.current = setTimeout(() => {
              if (onComplete) onComplete();
            }, 1500);
          });
          return;
        }

        setPhase('translating');
        timerRef.current = setTimeout(() => {
          setPhase('to-server');
          setProgress(0);
          animateSegment(1500, () => {
            timerRef.current = setTimeout(() => {
              setPhase('reply-to-router');
              setProgress(0);
              animateSegment(1500, () => {
                setPhase('untranslating');
                timerRef.current = setTimeout(() => {
                  setPhase('reply-to-host');
                  setProgress(0);
                  animateSegment(1300, () => {
                    setPhase('done');
                    timerRef.current = setTimeout(() => {
                      if (onComplete) onComplete();
                    }, 1300);
                  });
                }, 900);
              });
            }, 700);
          });
        }, 1000);
      });
    },
    [animateSegment, clearTimers]
  );

  useEffect(() => {
    if (!autoPlay) return;
    runFlow(hostIdx, natMode, () => {
      setHostIdx((prev) => (prev + 1) % HOSTS.length);
    });
    return () => clearTimers();
  }, [autoPlay, hostIdx, natMode, runFlow, clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const host = HOSTS[hostIdx % HOSTS.length];

  const handleModeToggle = (next: NatMode) => {
    clearTimers();
    setAutoPlay(false);
    setNatMode(next);
    setPhase('idle');
    setProgress(0);
  };

  const handleStep = () => {
    setAutoPlay(false);
    const nextIdx = (hostIdx + (phase === 'idle' ? 0 : 1)) % HOSTS.length;
    runFlow(nextIdx, natMode);
  };

  const handleReset = () => {
    clearTimers();
    setAutoPlay(false);
    setPhase('idle');
    setProgress(0);
  };

  // X positions: Host(95) -> Router(275) -> ISP(440) -> Server(595)
  let pktX = 140;
  let pktSrc = host.ip;
  let pktDst = SERVER_IP;
  let isReply = false;

  if (phase === 'to-router') {
    pktX = lerp(140, 275, progress);
  } else if (phase === 'translating') {
    pktX = 275;
    pktSrc = PUBLIC_NAT_IP;
  } else if (phase === 'to-isp') {
    pktX = lerp(275, 440, progress);
  } else if (phase === 'isp-dropped') {
    pktX = 440;
  } else if (phase === 'to-server') {
    pktX = lerp(275, 550, progress);
    pktSrc = PUBLIC_NAT_IP;
  } else if (phase === 'reply-to-router') {
    pktX = lerp(550, 275, progress);
    pktSrc = SERVER_IP;
    pktDst = PUBLIC_NAT_IP;
    isReply = true;
  } else if (phase === 'untranslating') {
    pktX = 275;
    pktSrc = SERVER_IP;
    pktDst = host.ip;
    isReply = true;
  } else if (phase === 'reply-to-host' || phase === 'done') {
    pktX = phase === 'done' ? 140 : lerp(275, 140, progress);
    pktSrc = SERVER_IP;
    pktDst = host.ip;
    isReply = true;
  }

  const natTableActive =
    natMode === 'with-nat' &&
    phase !== 'idle' &&
    phase !== 'to-router';

  const getCaption = () => {
    if (phase === 'idle') {
      return natMode === 'without-nat'
        ? 'Private IPs cannot route on the public internet — ISPs drop them.'
        : 'NAT translates private LAN IPs to a public IP and tracks the session.';
    }
    if (phase === 'to-router') {
      return `Host sends packet with Private Src ${host.ip} → ${SERVER_IP}.`;
    }
    if (phase === 'to-isp') {
      return `No NAT: Private Src ${host.ip} enters the public ISP unchanged.`;
    }
    if (phase === 'isp-dropped') {
      return `Dropped by ISP! Private IP ${host.ip} is not globally routable.`;
    }
    if (phase === 'translating') {
      return `NAT Router swaps Src ${host.ip} → Public ${PUBLIC_NAT_IP} & logs table entry.`;
    }
    if (phase === 'to-server') {
      return `Public packet (${PUBLIC_NAT_IP} → ${SERVER_IP}) crosses ISP to server.`;
    }
    if (phase === 'reply-to-router') {
      return `Server replies to Public IP ${PUBLIC_NAT_IP}.`;
    }
    if (phase === 'untranslating') {
      return `NAT Router looks up ${PUBLIC_NAT_IP} → translates Dst back to ${host.ip}.`;
    }
    return `Reply delivered to private host ${host.ip} seamlessly.`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">NAT: Private vs Public IP</span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('without-nat')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              natMode === 'without-nat'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Without NAT (Problem)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('with-nat')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              natMode === 'with-nat'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            With NAT (Fix)
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Host Selector + Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {HOSTS.map((h, idx) => (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  runFlow(idx, natMode);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                  hostIdx === idx && phase !== 'idle'
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                {h.ip}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                autoPlay
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90'
              }`}
            >
              {autoPlay ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={handleStep}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Step
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </div>

        {/* SVG Topology */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
          <svg
            viewBox="0 0 680 230"
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="Private LAN to Public Internet NAT packet translation"
          >
            {/* Zone Backgrounds */}
            <rect x="16" y="16" width="248" height="198" rx="12" fill="#6366f1" fillOpacity="0.06" stroke="#6366f1" strokeDasharray="5 4" strokeOpacity="0.4" />
            <text x="30" y="34" fontSize="10" fontWeight="700" fill="#4f46e5">
              PRIVATE LAN (NOT ROUTABLE)
            </text>

            <rect x="286" y="16" width="378" height="198" rx="12" fill="#10b981" fillOpacity="0.05" stroke="#10b981" strokeDasharray="5 4" strokeOpacity="0.4" />
            <text x="650" y="34" textAnchor="end" fontSize="10" fontWeight="700" fill="#059669">
              PUBLIC INTERNET (GLOBALLY ROUTABLE)
            </text>

            {/* Main Link */}
            <line x1="140" y1="120" x2="550" y2="120" stroke="#94a3b8" strokeWidth="3" />

            {/* Private Host */}
            <g>
              <rect x="34" y="88" width="106" height="64" rx="10" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
              <text x="87" y="112" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                LAN Host
              </text>
              <text x="87" y="130" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#4f46e5">
                {host.ip}
              </text>
            </g>

            {/* CE / NAT Router */}
            <g>
              <rect
                x="225"
                y="80"
                width="100"
                height="80"
                rx="12"
                fill="#0f172a"
                stroke={phase === 'translating' || phase === 'untranslating' ? '#10b981' : '#334155'}
                strokeWidth="2.2"
              />
              <text x="275" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f8fafc">
                CE Router
              </text>
              <text x="275" y="126" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#38bdf8">
                {PUBLIC_NAT_IP}
              </text>
              <text
                x="275"
                y="146"
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill={natMode === 'with-nat' ? '#34d399' : '#fbbf24'}
              >
                {natMode === 'with-nat' ? 'NAT: ON' : 'NAT: OFF'}
              </text>
            </g>

            {/* ISP Filter Node */}
            <g>
              <rect
                x="398"
                y="92"
                width="84"
                height="56"
                rx="28"
                fill={phase === 'isp-dropped' ? '#fff1f2' : '#ffffff'}
                stroke={phase === 'isp-dropped' ? '#f43f5e' : '#94a3b8'}
                strokeWidth="2"
              />
              <text x="440" y="117" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={phase === 'isp-dropped' ? '#be123c' : '#334155'}>
                ISP
              </text>
              <text x="440" y="133" textAnchor="middle" fontSize="9" fontFamily="monospace" fill={phase === 'isp-dropped' ? '#e11d48' : '#64748b'}>
                {phase === 'isp-dropped' ? 'DROPPED!' : 'Public Only'}
              </text>
            </g>

            {/* Public Server */}
            <g>
              <rect x="550" y="88" width="96" height="64" rx="10" fill="#ffffff" stroke="#059669" strokeWidth="2" />
              <text x="598" y="112" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                Web Server
              </text>
              <text x="598" y="130" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#059669">
                {SERVER_IP}
              </text>
            </g>

            {/* Moving Packet Badge */}
            {phase !== 'idle' && (
              <g transform={`translate(${pktX}, 120)`}>
                <rect
                  x="-54"
                  y="-38"
                  width="108"
                  height="30"
                  rx="7"
                  fill={phase === 'isp-dropped' ? '#f43f5e' : isReply ? '#0284c7' : '#4f46e5'}
                />
                <text y="-25" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill="#ffffff">
                  Src: {pktSrc}
                </text>
                <text y="-14" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#e0e7ff">
                  Dst: {pktDst}
                </text>
                <circle r="7" fill={phase === 'isp-dropped' ? '#f43f5e' : isReply ? '#0284c7' : '#10b981'} />
              </g>
            )}
          </svg>
        </div>

        {/* Live NAT Table + RFC 1918 Private Ranges */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {/* NAT Table */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-2.5 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-slate-700 dark:text-slate-200">NAT Translation Table</span>
              <span className="font-mono text-[10px] text-slate-500">
                {natTableActive ? '1 Active Entry' : 'Empty'}
              </span>
            </div>
            {natTableActive ? (
              <div className="flex items-center justify-between rounded bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1.5 font-mono text-[11px]">
                <span className="text-indigo-700 dark:text-indigo-300 font-bold">{host.ip}</span>
                <span className="text-slate-400">⇄</span>
                <span className="text-emerald-700 dark:text-emerald-300 font-bold">{PUBLIC_NAT_IP}</span>
              </div>
            ) : (
              <div className="rounded bg-slate-100 dark:bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] text-slate-400">
                No active translation
              </div>
            )}
          </div>

          {/* Private IPv4 Ranges */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-2.5 text-xs">
            <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Private IPv4 Ranges
            </div>
            <div className="grid grid-cols-3 gap-1.5 font-mono text-[10.5px]">
              {[
                { cls: 'A', range: '10.0.0.0/8' },
                { cls: 'B', range: '172.16.0.0/12' },
                { cls: 'C', range: '192.168.0.0/16' },
              ].map((r) => (
                <div
                  key={r.cls}
                  className={`rounded border px-2 py-1 text-center transition-colors ${
                    host.rfcClass === r.cls
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500'
                  }`}
                >
                  <div>Class {r.cls}</div>
                  <div className="text-[9.5px]">{r.range}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                phase === 'isp-dropped'
                  ? 'bg-rose-500'
                  : phase === 'done'
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            NAT ≠ Routing
          </span>
        </div>
      </div>
    </div>
  );
}
