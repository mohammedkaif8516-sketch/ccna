'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type Mode = 'without-rev' | 'with-rev';
type VtpMode = 'Server' | 'Client' | 'Transparent';
type AnimPhase = 'idle' | 'edit' | 'hop1' | 'check2' | 'hop2' | 'synced' | 'conflict';

interface SwitchState {
  id: 'sw1' | 'sw2' | 'sw3';
  name: string;
  vtpMode: VtpMode;
  rev: number;
  vlans: string[];
  status: 'idle' | 'updated' | 'conflict' | 'reset';
}

const INITIAL_VLANS = ['1', '10:HR'];
const VLAN_POOL = ['20:IT', '30:Sales', '40:Mgmt', '50:CCTV'];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export default function VtpRevisionNumberVisual() {
  const [mode, setMode] = useState<Mode>('with-rev');
  const [switches, setSwitches] = useState<Record<'sw1' | 'sw2' | 'sw3', SwitchState>>({
    sw1: { id: 'sw1', name: 'SW1', vtpMode: 'Server', rev: 0, vlans: [...INITIAL_VLANS], status: 'idle' },
    sw2: { id: 'sw2', name: 'SW2', vtpMode: 'Client', rev: 0, vlans: [...INITIAL_VLANS], status: 'idle' },
    sw3: { id: 'sw3', name: 'SW3', vtpMode: 'Client', rev: 0, vlans: [...INITIAL_VLANS], status: 'idle' },
  });

  const [phase, setPhase] = useState<AnimPhase>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [advRev, setAdvRev] = useState<number>(0);
  const [caption, setCaption] = useState<string>(
    'All switches start synchronized at Revision 0 with the same VLAN database.'
  );
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [tourStep, setTourStep] = useState<number>(0);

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

  useEffect(() => () => clearTimers(), [clearTimers]);

  const resetAll = useCallback(
    (nextMode?: Mode) => {
      clearTimers();
      setAutoPlay(false);
      setTourStep(0);
      if (nextMode) setMode(nextMode);
      const activeMode = nextMode ?? mode;
      setSwitches({
        sw1: { id: 'sw1', name: 'SW1', vtpMode: 'Server', rev: 0, vlans: [...INITIAL_VLANS], status: 'idle' },
        sw2: { id: 'sw2', name: 'SW2', vtpMode: 'Client', rev: 0, vlans: [...INITIAL_VLANS], status: 'idle' },
        sw3: { id: 'sw3', name: 'SW3', vtpMode: 'Client', rev: 0, vlans: [...INITIAL_VLANS], status: 'idle' },
      });
      setPhase('idle');
      setProgress(0);
      setAdvRev(0);
      setCaption(
        activeMode === 'with-rev'
          ? 'All switches start synchronized at Revision 0 with the same VLAN database.'
          : 'Without revision numbers, switches cannot tell which VLAN database is newest.'
      );
    },
    [clearTimers, mode]
  );

  const triggerVlanChange = useCallback(
    (action: 'add' | 'modify' | 'delete', onComplete?: () => void) => {
      clearTimers();

      setSwitches((prev) => {
        if (prev.sw1.vtpMode === 'Transparent') {
          setCaption('SW1 is Transparent: local VLANs change, but revision stays 0.');
          return prev;
        }

        let nextVlans = [...prev.sw1.vlans];
        let actionLabel = '';

        if (action === 'add') {
          const candidate = VLAN_POOL.find((v) => !nextVlans.some((x) => x.startsWith(v.split(':')[0])));
          if (candidate) {
            nextVlans.push(candidate);
            actionLabel = `Created VLAN ${candidate.split(':')[0]}`;
          } else {
            const newId = 60 + prev.sw1.rev;
            nextVlans.push(`${newId}:Lab`);
            actionLabel = `Created VLAN ${newId}`;
          }
        } else if (action === 'modify') {
          const idx = nextVlans.length - 1;
          if (idx >= 1) {
            const [vid, vname] = nextVlans[idx].split(':');
            const renamed = vname.endsWith('*') ? vname.slice(0, -1) : `${vname}*`;
            nextVlans[idx] = `${vid}:${renamed}`;
            actionLabel = `Renamed VLAN ${vid}`;
          } else {
            nextVlans.push('20:IT');
            actionLabel = 'Created VLAN 20';
          }
        } else {
          if (nextVlans.length > 1) {
            const removed = nextVlans.pop()!;
            actionLabel = `Deleted VLAN ${removed.split(':')[0]}`;
          } else {
            nextVlans.push('20:IT');
            actionLabel = 'Created VLAN 20';
          }
        }

        const nextRev = mode === 'with-rev' ? prev.sw1.rev + 1 : 0;
        setAdvRev(nextRev);
        setPhase('edit');
        setProgress(0);
        setCaption(
          mode === 'with-rev'
            ? `${actionLabel} on SW1 → Revision increments to ${nextRev}.`
            : `${actionLabel} on SW1 → No revision number attached.`
        );

        const updatedSw1: SwitchState = {
          ...prev.sw1,
          rev: nextRev,
          vlans: nextVlans,
          status: 'updated',
        };

        timerRef.current = setTimeout(() => {
          setPhase('hop1');
          setProgress(0);
          setCaption(
            mode === 'with-rev'
              ? `SW1 advertises Rev ${nextRev} over the trunk to SW2.`
              : `SW1 sends VLAN update to SW2 without a version number.`
          );

          animateSegment(1400, () => {
            if (mode === 'without-rev') {
              setPhase('conflict');
              setSwitches((curr) => ({
                ...curr,
                sw2: { ...curr.sw2, status: 'conflict' },
                sw3: { ...curr.sw3, status: 'conflict' },
              }));
              setCaption('Sync failed: SW2 cannot verify if incoming DB is newer.');
              timerRef.current = setTimeout(() => {
                if (onComplete) onComplete();
              }, 1400);
              return;
            }

            setPhase('check2');
            setSwitches((curr) => {
              const sw2Accepts = curr.sw2.vtpMode !== 'Transparent' && nextRev > curr.sw2.rev;
              return {
                ...curr,
                sw2: sw2Accepts
                  ? { ...curr.sw2, rev: nextRev, vlans: [...nextVlans], status: 'updated' }
                  : curr.sw2,
              };
            });
            setCaption(`SW2 checks Rev ${nextRev} > local → accepts and updates DB.`);

            timerRef.current = setTimeout(() => {
              setPhase('hop2');
              setProgress(0);
              setCaption(`SW2 forwards Rev ${nextRev} advertisement to SW3.`);

              animateSegment(1400, () => {
                setPhase('synced');
                setSwitches((curr) => ({
                  ...curr,
                  sw3:
                    curr.sw3.vtpMode !== 'Transparent' && nextRev > curr.sw3.rev
                      ? { ...curr.sw3, rev: nextRev, vlans: [...nextVlans], status: 'updated' }
                      : curr.sw3,
                }));
                setCaption(`All switches synchronized at Revision ${nextRev}.`);
                timerRef.current = setTimeout(() => {
                  if (onComplete) onComplete();
                }, 1300);
              });
            }, 1000);
          });
        }, 1000);

        return {
          ...prev,
          sw1: updatedSw1,
          sw2: { ...prev.sw2, status: 'idle' },
          sw3: { ...prev.sw3, status: 'idle' },
        };
      });
    },
    [animateSegment, clearTimers, mode]
  );

  const toggleTransparentReset = useCallback(
    (target: 'sw1' | 'sw2' | 'sw3') => {
      clearTimers();
      setAutoPlay(false);
      setPhase('idle');
      setSwitches((prev) => {
        const sw = prev[target];
        if (sw.vtpMode !== 'Transparent') {
          setCaption(`${sw.name} changed to Transparent → Revision reset to 0.`);
          return {
            ...prev,
            [target]: { ...sw, vtpMode: 'Transparent', rev: 0, status: 'reset' },
          };
        }
        const restoredMode: VtpMode = target === 'sw1' ? 'Server' : 'Client';
        setCaption(`${sw.name} returned to ${restoredMode} mode at Revision 0.`);
        return {
          ...prev,
          [target]: { ...sw, vtpMode: restoredMode, rev: 0, status: 'idle' },
        };
      });
    },
    [clearTimers]
  );

  useEffect(() => {
    if (!autoPlay) return;
    const actions: Array<'add' | 'modify' | 'delete' | 'reset'> = ['add', 'modify', 'delete', 'reset'];
    const current = actions[tourStep % actions.length];

    if (current === 'reset') {
      toggleTransparentReset('sw3');
      timerRef.current = setTimeout(() => {
        setSwitches((prev) => ({
          ...prev,
          sw3: { ...prev.sw3, vtpMode: 'Client', status: 'idle' },
        }));
        setTourStep((s) => s + 1);
      }, 1800);
    } else {
      triggerVlanChange(current, () => {
        setTourStep((s) => s + 1);
      });
    }
    return () => clearTimers();
  }, [autoPlay, tourStep, triggerVlanChange, toggleTransparentReset, clearTimers]);

  const handleStep = () => {
    setAutoPlay(false);
    const actions: Array<'add' | 'modify' | 'delete'> = ['add', 'modify', 'delete'];
    const nextAction = actions[tourStep % actions.length];
    setTourStep((s) => s + 1);
    triggerVlanChange(nextAction);
  };

  // Packet position along trunks: SW1(110,145) -> SW2(340,145) -> SW3(570,145)
  const showPacket = phase === 'hop1' || phase === 'hop2';
  const pktX =
    phase === 'hop1'
      ? lerp(175, 275, progress)
      : phase === 'hop2'
      ? lerp(405, 505, progress)
      : 175;

  const nodes: Array<{ key: 'sw1' | 'sw2' | 'sw3'; x: number }> = [
    { key: 'sw1', x: 110 },
    { key: 'sw2', x: 340 },
    { key: 'sw3', x: 570 },
  ];

  const allSynced =
    mode === 'with-rev' &&
    switches.sw1.rev === switches.sw2.rev &&
    switches.sw2.rev === switches.sw3.rev &&
    switches.sw1.vtpMode !== 'Transparent' &&
    switches.sw2.vtpMode !== 'Transparent' &&
    switches.sw3.vtpMode !== 'Transparent';

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">VTP Revision Number</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            32-bit Counter
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => resetAll('without-rev')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'without-rev'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            No Rev # (Problem)
          </button>
          <button
            type="button"
            onClick={() => resetAll('with-rev')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              mode === 'with-rev'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            With Rev # (Fix)
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                triggerVlanChange('add');
              }}
              className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
            >
              + Create VLAN
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                triggerVlanChange('modify');
              }}
              className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
            >
              ✎ Modify VLAN
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                triggerVlanChange('delete');
              }}
              className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50"
            >
              − Delete VLAN
            </button>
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
              onClick={() => resetAll()}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </div>

        {/* SVG Topology */}
        <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
          <svg
            viewBox="0 0 680 270"
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="VTP Revision Number synchronization across SW1, SW2, and SW3"
          >
            {/* Domain Frame */}
            <rect
              x="18"
              y="14"
              width="644"
              height="242"
              rx="14"
              fill="none"
              stroke={allSynced ? '#10b981' : phase === 'conflict' ? '#f43f5e' : '#6366f1'}
              strokeWidth="1.5"
              strokeDasharray="6 4"
              opacity="0.55"
            />
            <text x="34" y="34" fontSize="11" fontWeight="700" fill="#6366f1">
              VTP DOMAIN: CORP
            </text>
            <text
              x="646"
              y="34"
              textAnchor="end"
              fontSize="11"
              fontWeight="700"
              fill={allSynced ? '#059669' : phase === 'conflict' ? '#e11d48' : '#d97706'}
            >
              {allSynced
                ? `SYNCED (REV ${switches.sw1.rev})`
                : phase === 'conflict'
                ? 'OUT OF SYNC'
                : 'SYNCING...'}
            </text>

            {/* Trunk Links */}
            <line
              x1="175"
              y1="130"
              x2="275"
              y2="130"
              stroke={phase === 'hop1' ? '#6366f1' : '#94a3b8'}
              strokeWidth={phase === 'hop1' ? 3.5 : 2.5}
            />
            <text x="225" y="118" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#64748b">
              Trunk
            </text>

            <line
              x1="405"
              y1="130"
              x2="505"
              y2="130"
              stroke={phase === 'hop2' ? '#6366f1' : '#94a3b8'}
              strokeWidth={phase === 'hop2' ? 3.5 : 2.5}
            />
            <text x="455" y="118" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#64748b">
              Trunk
            </text>

            {/* Switch Cards */}
            {nodes.map(({ key, x }) => {
              const sw = switches[key];
              const isTrans = sw.vtpMode === 'Transparent';
              const strokeColor =
                sw.status === 'conflict'
                  ? '#f43f5e'
                  : isTrans
                  ? '#f59e0b'
                  : sw.status === 'updated'
                  ? '#10b981'
                  : '#334155';

              return (
                <g key={key}>
                  {/* Switch Body */}
                  <rect
                    x={x - 65}
                    y="66"
                    width="130"
                    height="128"
                    rx="12"
                    fill="#0f172a"
                    stroke={strokeColor}
                    strokeWidth="2.2"
                    className="transition-colors duration-500"
                  />

                  {/* Switch Name & Mode */}
                  <text x={x} y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill="#f8fafc">
                    {sw.name}
                  </text>
                  <rect
                    x={x - 42}
                    y="96"
                    width="84"
                    height="18"
                    rx="9"
                    fill={
                      sw.vtpMode === 'Server'
                        ? '#4f46e5'
                        : sw.vtpMode === 'Transparent'
                        ? '#d97706'
                        : '#334155'
                    }
                  />
                  <text x={x} y="108.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
                    {sw.vtpMode.toUpperCase()}
                  </text>

                  {/* Revision Badge */}
                  <rect
                    x={x - 52}
                    y="122"
                    width="104"
                    height="30"
                    rx="8"
                    fill={
                      mode === 'without-rev'
                        ? '#3f1d2e'
                        : isTrans
                        ? '#451a03'
                        : '#1e293b'
                    }
                    stroke={
                      mode === 'without-rev'
                        ? '#f43f5e'
                        : isTrans
                        ? '#f59e0b'
                        : '#475569'
                    }
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y="141"
                    textAnchor="middle"
                    fontSize="13"
                    fontFamily="monospace"
                    fontWeight="800"
                    fill={
                      mode === 'without-rev'
                        ? '#fda4af'
                        : isTrans
                        ? '#fcd34d'
                        : '#38bdf8'
                    }
                  >
                    {mode === 'without-rev' ? 'REV: N/A' : `REV: ${sw.rev}`}
                  </text>

                  {/* VLAN Count */}
                  <text
                    x={x}
                    y="174"
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="monospace"
                    fill="#cbd5e1"
                  >
                    {sw.vlans.length} VLANs
                  </text>

                  {/* Transparent Reset Action Pill */}
                  <g
                    onClick={() => toggleTransparentReset(key)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x - 58}
                      y="206"
                      width="116"
                      height="26"
                      rx="7"
                      fill={isTrans ? '#fef3c7' : '#e2e8f0'}
                      stroke={isTrans ? '#f59e0b' : '#cbd5e1'}
                      strokeWidth="1"
                    />
                    <text
                      x={x}
                      y="223"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={isTrans ? '#b45309' : '#334155'}
                    >
                      {isTrans ? `Back to ${key === 'sw1' ? 'Server' : 'Client'}` : 'Set Transparent (0)'}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Moving VTP Advertisement Badge */}
            {showPacket && (
              <g transform={`translate(${pktX}, 130)`}>
                <rect
                  x="-34"
                  y="-14"
                  width="68"
                  height="28"
                  rx="8"
                  fill={mode === 'without-rev' ? '#f43f5e' : '#4f46e5'}
                />
                <text
                  y="4"
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="800"
                  fill="#ffffff"
                >
                  {mode === 'without-rev' ? 'VTP ?' : `REV ${advRev}`}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                phase === 'conflict'
                  ? 'bg-rose-500'
                  : phase === 'synced'
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500'
              }`}
            />
            <span>{caption}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Higher Rev = Newer DB
          </span>
        </div>
      </div>

      {/* Synced VLAN Database Comparison */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-1.5 pr-3 font-semibold">Switch</th>
                <th className="py-1.5 px-3 font-semibold">VTP Mode</th>
                <th className="py-1.5 px-3 font-semibold">Revision #</th>
                <th className="py-1.5 pl-3 font-semibold">vlan.dat Entries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {(['sw1', 'sw2', 'sw3'] as const).map((k) => {
                const sw = switches[k];
                return (
                  <tr key={k}>
                    <td className="py-2 pr-3 font-semibold">{sw.name}</td>
                    <td className="py-2 px-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          sw.vtpMode === 'Server'
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                            : sw.vtpMode === 'Transparent'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {sw.vtpMode}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-mono font-bold text-sky-600 dark:text-sky-400">
                      {mode === 'without-rev' ? '—' : sw.rev}
                    </td>
                    <td className="py-2 pl-3">
                      <div className="flex flex-wrap gap-1">
                        {sw.vlans.map((v) => (
                          <span
                            key={v}
                            className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300"
                          >
                            {v}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
