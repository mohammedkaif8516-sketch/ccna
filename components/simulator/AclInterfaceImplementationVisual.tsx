'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type PolicyMode = 'unapplied' | 'applied';
type Phase = 'idle' | 'to-svi' | 'checking' | 'blocked' | 'to-dst' | 'delivered';

interface Scenario {
  id: string;
  label: string;
  srcLabel: string;
  srcIp: string;
  srcVlan: number;
  dstVlan: number;
  dstLabel: string;
  srcX: number;
  srcY: number;
  dstX: number;
  dstY: number;
  allowedInPolicy: boolean;
  aclName: string;
  ruleNote: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: 'v10-v20-deny',
    label: '10.5 → VLAN 20',
    srcLabel: 'VLAN 10 (Host)',
    srcIp: '192.168.10.5',
    srcVlan: 10,
    dstVlan: 20,
    dstLabel: 'VLAN 20',
    srcX: 110,
    srcY: 85,
    dstX: 570,
    dstY: 85,
    allowedInPolicy: false,
    aclName: 'VLAN10_IN',
    ruleNote: 'VLAN 10 hosts blocked from other VLANs',
  },
  {
    id: 'v10-1-v20-ok',
    label: '10.1 → VLAN 20',
    srcLabel: 'VLAN 10 (Admin)',
    srcIp: '192.168.10.1',
    srcVlan: 10,
    dstVlan: 20,
    dstLabel: 'VLAN 20',
    srcX: 110,
    srcY: 85,
    dstX: 570,
    dstY: 85,
    allowedInPolicy: true,
    aclName: 'VLAN10_IN',
    ruleNote: 'Exception: host 192.168.10.1 permitted',
  },
  {
    id: 'v20-v40-deny',
    label: 'VLAN 20 → VLAN 40',
    srcLabel: 'VLAN 20',
    srcIp: '192.168.20.12',
    srcVlan: 20,
    dstVlan: 40,
    dstLabel: 'VLAN 40',
    srcX: 110,
    srcY: 165,
    dstX: 570,
    dstY: 225,
    allowedInPolicy: false,
    aclName: 'VLAN20_IN',
    ruleNote: 'VLAN 20 denied access to VLAN 40',
  },
  {
    id: 'v30-v40-ok',
    label: 'VLAN 30 → VLAN 40',
    srcLabel: 'VLAN 30',
    srcIp: '192.168.30.15',
    srcVlan: 30,
    dstVlan: 40,
    dstLabel: 'VLAN 40',
    srcX: 110,
    srcY: 245,
    dstX: 570,
    dstY: 225,
    allowedInPolicy: true,
    aclName: 'VLAN30_IN',
    ruleNote: 'VLAN 30 permitted to reach VLAN 40',
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export default function AclInterfaceImplementationVisual() {
  const [policyMode, setPolicyMode] = useState<PolicyMode>('applied');
  const [scIdx, setScIdx] = useState<number>(0);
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

  const runScenario = useCallback(
    (idx: number, mode: PolicyMode, onComplete?: () => void) => {
      clearTimers();
      const target = SCENARIOS[idx % SCENARIOS.length];
      setScIdx(idx % SCENARIOS.length);
      setPhase('to-svi');
      setProgress(0);

      const allowed = mode === 'unapplied' ? true : target.allowedInPolicy;

      animateSegment(1300, () => {
        setPhase('checking');
        timerRef.current = setTimeout(() => {
          if (!allowed) {
            setPhase('blocked');
            timerRef.current = setTimeout(() => {
              if (onComplete) onComplete();
            }, 1400);
          } else {
            setPhase('to-dst');
            setProgress(0);
            animateSegment(1300, () => {
              setPhase('delivered');
              timerRef.current = setTimeout(() => {
                if (onComplete) onComplete();
              }, 1300);
            });
          }
        }, 1000);
      });
    },
    [animateSegment, clearTimers]
  );

  useEffect(() => {
    if (!autoPlay) return;
    runScenario(scIdx, policyMode, () => {
      setScIdx((prev) => (prev + 1) % SCENARIOS.length);
    });
    return () => clearTimers();
  }, [autoPlay, scIdx, policyMode, runScenario, clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const sc = SCENARIOS[scIdx % SCENARIOS.length];
  const isPolicyViolation = policyMode === 'unapplied' && !sc.allowedInPolicy;

  const sviInX = 285;
  const sviInY = 165;
  const sviOutX = 395;
  const sviOutY = 165;

  let pktX = sc.srcX;
  let pktY = sc.srcY;
  if (phase === 'to-svi') {
    pktX = lerp(sc.srcX + 52, sviInX, progress);
    pktY = lerp(sc.srcY, sviInY, progress);
  } else if (phase === 'checking' || phase === 'blocked') {
    pktX = sviInX;
    pktY = sviInY;
  } else if (phase === 'to-dst') {
    pktX = lerp(sviOutX, sc.dstX - 52, progress);
    pktY = lerp(sviOutY, sc.dstY, progress);
  } else if (phase === 'delivered') {
    pktX = sc.dstX - 52;
    pktY = sc.dstY;
  }

  const handleModeToggle = (next: PolicyMode) => {
    clearTimers();
    setAutoPlay(false);
    setPolicyMode(next);
    setPhase('idle');
    setProgress(0);
  };

  const handleStep = () => {
    setAutoPlay(false);
    const nextIdx = (scIdx + (phase === 'idle' ? 0 : 1)) % SCENARIOS.length;
    runScenario(nextIdx, policyMode);
  };

  const handleReset = () => {
    clearTimers();
    setAutoPlay(false);
    setPhase('idle');
    setProgress(0);
  };

  const getCaption = () => {
    if (phase === 'idle') {
      return policyMode === 'unapplied'
        ? 'No ACLs applied on SVIs: all VLANs can reach each other freely.'
        : 'Extended ACLs applied inbound on VLAN SVIs (1 ACL per protocol, direction, interface).';
    }
    if (phase === 'to-svi') {
      return `${sc.srcIp} sends packet toward ${sc.dstLabel} via SVI interface vlan ${sc.srcVlan}.`;
    }
    if (phase === 'checking') {
      return policyMode === 'unapplied'
        ? `No ip access-group on interface vlan ${sc.srcVlan} — routing directly.`
        : `Checking ${sc.aclName} (in) on interface vlan ${sc.srcVlan}...`;
    }
    if (phase === 'blocked') {
      return `Blocked at interface vlan ${sc.srcVlan}: ${sc.ruleNote}.`;
    }
    if (isPolicyViolation) {
      return `Policy breach! ${sc.srcIp} reached ${sc.dstLabel} because no ACL was applied.`;
    }
    return `Forwarded to ${sc.dstLabel}: ${sc.ruleNote}.`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Branch SVI ACL Implementation</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            GW .100
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('unapplied')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              policyMode === 'unapplied'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Unfiltered SVIs (Problem)
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('applied')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              policyMode === 'applied'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            SVI ACLs Applied (Fix)
          </button>
        </div>
      </div>

      {/* Main Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Scenario Chips & Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {SCENARIOS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  runScenario(idx, policyMode);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-medium transition-colors ${
                  scIdx === idx && phase !== 'idle'
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                {item.label}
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

        {/* SVG Branch Topology */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
          <svg
            viewBox="0 0 680 300"
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="Branch MLS inter-VLAN ACL implementation"
          >
            {/* Left Links (Source VLANs -> MLS) */}
            <line x1="162" y1="85" x2="285" y2="145" stroke={sc.srcVlan === 10 && phase !== 'idle' ? '#6366f1' : '#cbd5e1'} strokeWidth={sc.srcVlan === 10 && phase !== 'idle' ? 3 : 2} />
            <line x1="162" y1="165" x2="285" y2="165" stroke={sc.srcVlan === 20 && phase !== 'idle' ? '#6366f1' : '#cbd5e1'} strokeWidth={sc.srcVlan === 20 && phase !== 'idle' ? 3 : 2} />
            <line x1="162" y1="245" x2="285" y2="185" stroke={sc.srcVlan === 30 && phase !== 'idle' ? '#6366f1' : '#cbd5e1'} strokeWidth={sc.srcVlan === 30 && phase !== 'idle' ? 3 : 2} />

            {/* Right Links (MLS -> Target VLANs) */}
            <line x1="395" y1="145" x2="518" y2="85" stroke={sc.dstVlan === 20 && (phase === 'to-dst' || phase === 'delivered') ? (isPolicyViolation ? '#f59e0b' : '#10b981') : '#cbd5e1'} strokeWidth={sc.dstVlan === 20 && (phase === 'to-dst' || phase === 'delivered') ? 3 : 2} />
            <line x1="395" y1="185" x2="518" y2="225" stroke={sc.dstVlan === 40 && (phase === 'to-dst' || phase === 'delivered') ? (isPolicyViolation ? '#f59e0b' : '#10b981') : '#cbd5e1'} strokeWidth={sc.dstVlan === 40 && (phase === 'to-dst' || phase === 'delivered') ? 3 : 2} />

            {/* Source VLAN Nodes */}
            {[
              { vlan: 10, y: 85, title: 'VLAN 10', sub: '10.1 (Admin) / 10.5' },
              { vlan: 20, y: 165, title: 'VLAN 20', sub: '192.168.20.0/24' },
              { vlan: 30, y: 245, title: 'VLAN 30', sub: '192.168.30.0/24' },
            ].map((node) => (
              <g key={`src-${node.vlan}`}>
                <rect
                  x="48"
                  y={node.y - 26}
                  width="114"
                  height="52"
                  rx="10"
                  fill="#ffffff"
                  stroke={sc.srcVlan === node.vlan ? '#4f46e5' : '#94a3b8'}
                  strokeWidth={sc.srcVlan === node.vlan ? 2.2 : 1.5}
                />
                <text x="105" y={node.y - 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                  {node.title}
                </text>
                <text x="105" y={node.y + 13} textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#64748b">
                  {node.sub}
                </text>
              </g>
            ))}

            {/* Destination VLAN Nodes */}
            {[
              { vlan: 20, y: 85, title: 'VLAN 20', sub: 'Target Subnet' },
              { vlan: 40, y: 225, title: 'VLAN 40', sub: 'Restricted Subnet' },
            ].map((node) => (
              <g key={`dst-${node.vlan}`}>
                <rect
                  x="518"
                  y={node.y - 26}
                  width="114"
                  height="52"
                  rx="10"
                  fill="#ffffff"
                  stroke={sc.dstVlan === node.vlan ? '#10b981' : '#94a3b8'}
                  strokeWidth={sc.dstVlan === node.vlan ? 2.2 : 1.5}
                />
                <text x="575" y={node.y - 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                  {node.title}
                </text>
                <text x="575" y={node.y + 13} textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#64748b">
                  {node.sub}
                </text>
              </g>
            ))}

            {/* Center Branch MLS / Router */}
            <g>
              <rect
                x="285"
                y="112"
                width="110"
                height="106"
                rx="14"
                fill="#0f172a"
                stroke={phase === 'blocked' ? '#f43f5e' : '#334155'}
                strokeWidth="2.2"
              />
              <text x="340" y="148" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f8fafc">
                BRANCH MLS
              </text>
              <text x="340" y="166" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#94a3b8">
                SVI Gateways
              </text>
              <text
                x="340"
                y="186"
                textAnchor="middle"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
                fill={policyMode === 'applied' ? '#38bdf8' : '#fbbf24'}
              >
                {policyMode === 'applied' ? `vlan ${sc.srcVlan} (in)` : 'NO ACLs'}
              </text>

              {/* Inbound ACL Gate Bar */}
              {policyMode === 'applied' && (
                <rect
                  x="279"
                  y="124"
                  width="10"
                  height="82"
                  rx="4"
                  fill={phase === 'blocked' ? '#f43f5e' : '#4f46e5'}
                />
              )}
            </g>

            {/* Moving Packet */}
            {phase !== 'idle' && (
              <g transform={`translate(${pktX}, ${pktY})`}>
                <circle
                  r={phase === 'blocked' ? 14 : 11}
                  fill={
                    phase === 'blocked'
                      ? '#f43f5e'
                      : isPolicyViolation && (phase === 'to-dst' || phase === 'delivered')
                      ? '#f59e0b'
                      : '#10b981'
                  }
                />
                <text y="4" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#ffffff">
                  {phase === 'blocked' ? '✕' : 'IP'}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Live Interface CLI + Verify Strip */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200">
          <div className="min-w-[540px] flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-slate-400">(config)#</span> interface vlan {sc.srcVlan}{' '}
              <span className="text-slate-600">|</span>{' '}
              {policyMode === 'applied' ? (
                <span className="text-emerald-400 font-bold">
                  ip access-group {sc.aclName} in
                </span>
              ) : (
                <span className="text-amber-400 italic">! no ip access-group applied</span>
              )}
            </div>
            <span className="text-[10px] text-sky-400">
              # show run int vlan {sc.srcVlan}
            </span>
          </div>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                phase === 'blocked'
                  ? 'bg-rose-500'
                  : isPolicyViolation
                  ? 'bg-amber-500'
                  : phase === 'delivered'
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{getCaption()}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            1 ACL / protocol / direction / intf
          </span>
        </div>
      </div>
    </div>
  );
}
