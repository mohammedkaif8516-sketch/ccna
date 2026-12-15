'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type TermId = 'inside-local' | 'inside-global' | 'outside-local' | 'outside-global';
type OutsideMode = 'untranslated' | 'translated';

interface TermDef {
  id: TermId;
  label: string;
  side: 'Inside' | 'Outside';
  view: 'Local' | 'Global';
  ipUntranslated: string;
  ipTranslated: string;
  captionUntranslated: string;
  captionTranslated: string;
  color: string;
}

const TERMS: TermDef[] = [
  {
    id: 'inside-local',
    label: 'Inside Local',
    side: 'Inside',
    view: 'Local',
    ipUntranslated: '192.168.1.1',
    ipTranslated: '192.168.1.1',
    captionUntranslated: 'Inside Local: actual IP assigned to the internal host (192.168.1.1).',
    captionTranslated: 'Inside Local: actual IP assigned to the internal host (192.168.1.1).',
    color: '#4f46e5',
  },
  {
    id: 'inside-global',
    label: 'Inside Global',
    side: 'Inside',
    view: 'Global',
    ipUntranslated: '150.10.10.100',
    ipTranslated: '150.10.10.100',
    captionUntranslated: 'Inside Global: translated IP representing the inside host to the outside (150.10.10.100).',
    captionTranslated: 'Inside Global: translated IP representing the inside host to the outside (150.10.10.100).',
    color: '#0284c7',
  },
  {
    id: 'outside-local',
    label: 'Outside Local',
    side: 'Outside',
    view: 'Local',
    ipUntranslated: '160.10.10.10',
    ipTranslated: '10.10.10.10',
    captionUntranslated: 'Outside Local: matches Outside Global (160.10.10.10) when outside IP is not translated.',
    captionTranslated: 'Outside Local: IP representing the external server to the inside network (10.10.10.10).',
    color: '#d97706',
  },
  {
    id: 'outside-global',
    label: 'Outside Global',
    side: 'Outside',
    view: 'Global',
    ipUntranslated: '160.10.10.10',
    ipTranslated: '160.10.10.10',
    captionUntranslated: 'Outside Global: actual public IP of the external destination server (160.10.10.10).',
    captionTranslated: 'Outside Global: actual public IP of the external destination server (160.10.10.10).',
    color: '#059669',
  },
];

export default function NatInsideOutsideTerminologyVisual() {
  const [outsideMode, setOutsideMode] = useState<OutsideMode>('translated');
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    timerRef.current = setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % TERMS.length);
    }, 2000);
    return () => clearTimer();
  }, [autoPlay, activeIdx, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const activeTerm = TERMS[activeIdx];
  const getIp = (t: TermDef) =>
    outsideMode === 'translated' ? t.ipTranslated : t.ipUntranslated;

  const handleModeToggle = (next: OutsideMode) => {
    clearTimer();
    setAutoPlay(false);
    setOutsideMode(next);
  };

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    setActiveIdx((prev) => (prev + 1) % TERMS.length);
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setActiveIdx(0);
    setOutsideMode('translated');
  };

  const isInsideHost = activeTerm.side === 'Inside';
  const isLocalView = activeTerm.view === 'Local';

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">4 NAT Address Categories</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            Side × Perspective
          </span>
        </div>

        {/* Outside Translation Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleModeToggle('untranslated')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              outsideMode === 'untranslated'
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Outside Untranslated
          </button>
          <button
            type="button"
            onClick={() => handleModeToggle('translated')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              outsideMode === 'translated'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Outside Translated
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Term Pills + Playback */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {TERMS.map((t, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    clearTimer();
                    setAutoPlay(false);
                    setActiveIdx(idx);
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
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
            viewBox="0 0 680 245"
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="Inside Local, Inside Global, Outside Local, Outside Global NAT terminology diagram"
          >
            {/* Local Perspective Zone (Left) */}
            <rect
              x="18"
              y="16"
              width="312"
              height="212"
              rx="12"
              fill="#6366f1"
              fillOpacity={isLocalView ? 0.1 : 0.03}
              stroke="#6366f1"
              strokeWidth={isLocalView ? 2 : 1}
              strokeDasharray="6 4"
              className="transition-all duration-500"
            />
            <text x="32" y="36" fontSize="10.5" fontWeight="700" fill="#4f46e5">
              LOCAL VIEW (INSIDE NETWORK)
            </text>

            {/* Global Perspective Zone (Right) */}
            <rect
              x="350"
              y="16"
              width="312"
              height="212"
              rx="12"
              fill="#10b981"
              fillOpacity={!isLocalView ? 0.1 : 0.03}
              stroke="#10b981"
              strokeWidth={!isLocalView ? 2 : 1}
              strokeDasharray="6 4"
              className="transition-all duration-500"
            />
            <text x="648" y="36" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#059669">
              GLOBAL VIEW (OUTSIDE NETWORK)
            </text>

            {/* Link */}
            <line x1="144" y1="125" x2="536" y2="125" stroke="#94a3b8" strokeWidth="3" />

            {/* Inside Host */}
            <g>
              <rect
                x="36"
                y="93"
                width="108"
                height="64"
                rx="10"
                fill="#ffffff"
                stroke={isInsideHost ? activeTerm.color : '#94a3b8'}
                strokeWidth={isInsideHost ? 2.6 : 1.5}
              />
              <text x="90" y="117" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                Inside Host
              </text>
              <text x="90" y="135" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#4f46e5">
                192.168.1.1
              </text>
            </g>

            {/* NAT Router (Boundary) */}
            <g>
              <rect x="292" y="88" width="96" height="74" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="2" />
              <text x="340" y="118" textAnchor="middle" fontSize="12" fontWeight="700" fill="#f8fafc">
                NAT Router
              </text>
              <text x="340" y="136" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#38bdf8">
                Boundary
              </text>
            </g>

            {/* Outside Host */}
            <g>
              <rect
                x="536"
                y="93"
                width="108"
                height="64"
                rx="10"
                fill="#ffffff"
                stroke={!isInsideHost ? activeTerm.color : '#94a3b8'}
                strokeWidth={!isInsideHost ? 2.6 : 1.5}
              />
              <text x="590" y="117" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                Outside Host
              </text>
              <text x="590" y="135" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#059669">
                160.10.10.10
              </text>
            </g>

            {/* Active Term Callout Pill */}
            <g
              transform={`translate(${isLocalView ? 175 : 505}, 188)`}
              className="transition-all duration-500"
            >
              <rect
                x="-110"
                y="-18"
                width="220"
                height="34"
                rx="8"
                fill={activeTerm.color}
              />
              <text y="-3" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
                {activeTerm.label.toUpperCase()}
              </text>
              <text y="10" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="800" fill="#ffffff">
                {getIp(activeTerm)}
              </text>
            </g>
          </svg>
        </div>

        {/* 2x2 Matrix Reference */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-1.5 pr-3 font-semibold">Host Side \ View</th>
                <th className="py-1.5 px-3 font-semibold text-indigo-600 dark:text-indigo-400">Local (Inside View)</th>
                <th className="py-1.5 px-3 font-semibold text-emerald-600 dark:text-emerald-400">Global (Outside View)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(['Inside', 'Outside'] as const).map((side) => {
                const localT = TERMS.find((t) => t.side === side && t.view === 'Local')!;
                const globalT = TERMS.find((t) => t.side === side && t.view === 'Global')!;
                return (
                  <tr key={side}>
                    <td className="py-2 pr-3 font-semibold">{side} Host</td>
                    {[localT, globalT].map((t) => {
                      const isSel = t.id === activeTerm.id;
                      return (
                        <td
                          key={t.id}
                          onClick={() => {
                            clearTimer();
                            setAutoPlay(false);
                            setActiveIdx(TERMS.findIndex((x) => x.id === t.id));
                          }}
                          className={`py-2 px-3 cursor-pointer rounded transition-colors ${
                            isSel
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 ring-1 ring-inset ring-indigo-500 font-bold'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="text-[11px] font-semibold">{t.label}</div>
                          <div className="font-mono text-xs text-slate-600 dark:text-slate-300">
                            {getIp(t)}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: activeTerm.color }}
            />
            <span>
              {outsideMode === 'translated'
                ? activeTerm.captionTranslated
                : activeTerm.captionUntranslated}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
