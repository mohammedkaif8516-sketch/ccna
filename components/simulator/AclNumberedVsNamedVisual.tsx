'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

type AclStyle = 'numbered' | 'named';
type NamedType = 'standard' | 'extended';

interface RangeBand {
  id: string;
  min: number;
  max: number;
  label: string;
  category: 'ip-std' | 'ip-ext' | 'mac' | 'legacy';
  tag: string;
}

const RANGE_BANDS: RangeBand[] = [
  { id: '1-99', min: 1, max: 99, label: 'IP Standard ACL', category: 'ip-std', tag: 'Old Range' },
  { id: '100-199', min: 100, max: 199, label: 'IP Extended ACL', category: 'ip-ext', tag: 'Old Range' },
  { id: '200-299', min: 200, max: 299, label: 'Protocol Type-Code ACL', category: 'legacy', tag: 'Legacy' },
  { id: '300-399', min: 300, max: 399, label: 'DECnet ACL', category: 'legacy', tag: 'Legacy' },
  { id: '400-499', min: 400, max: 499, label: 'XNS Standard ACL', category: 'legacy', tag: 'Legacy' },
  { id: '500-599', min: 500, max: 599, label: 'XNS Extended ACL', category: 'legacy', tag: 'Legacy' },
  { id: '600-699', min: 600, max: 699, label: 'AppleTalk ACL', category: 'legacy', tag: 'Legacy' },
  { id: '700-799', min: 700, max: 799, label: 'MAC ACL', category: 'mac', tag: 'L2 MAC' },
  { id: '800-899', min: 800, max: 899, label: 'IPX Standard ACL', category: 'legacy', tag: 'Legacy' },
  { id: '900-999', min: 900, max: 999, label: 'IPX Extended ACL', category: 'legacy', tag: 'Legacy' },
  { id: '1000-1099', min: 1000, max: 1099, label: 'IPX SAP ACL', category: 'legacy', tag: 'Legacy' },
  { id: '1100-1199', min: 1100, max: 1199, label: 'MAC Extended ACL', category: 'mac', tag: 'L2 MAC' },
  { id: '1200-1299', min: 1200, max: 1299, label: 'IPX Summary ACL', category: 'legacy', tag: 'Legacy' },
  { id: '1300-1999', min: 1300, max: 1999, label: 'IP Standard ACL', category: 'ip-std', tag: 'New Range' },
  { id: '2000-2699', min: 2000, max: 2699, label: 'IP Extended ACL', category: 'ip-ext', tag: 'New Range' },
];

const NUMBER_PRESETS = [50, 150, 750, 1150, 1400, 2100];
const NAMED_EXAMPLES: Array<{ name: string; type: NamedType }> = [
  { name: 'ACL-RP', type: 'standard' },
  { name: 'TELNET', type: 'extended' },
  { name: 'BL_UDP', type: 'extended' },
  { name: 'HTTP', type: 'extended' },
  { name: 'NL_TCP-SSH', type: 'extended' },
];

function findBand(num: number): RangeBand {
  return RANGE_BANDS.find((b) => num >= b.min && num <= b.max) ?? RANGE_BANDS[0];
}

export default function AclNumberedVsNamedVisual() {
  const [aclStyle, setAclStyle] = useState<AclStyle>('numbered');
  const [aclNumber, setAclNumber] = useState<number>(50);
  const [namedIdx, setNamedIdx] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [tourIdx, setTourIdx] = useState<number>(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    timerRef.current = setTimeout(() => {
      if (aclStyle === 'numbered') {
        const nextIdx = (tourIdx + 1) % NUMBER_PRESETS.length;
        setTourIdx(nextIdx);
        setAclNumber(NUMBER_PRESETS[nextIdx]);
      } else {
        const nextIdx = (namedIdx + 1) % NAMED_EXAMPLES.length;
        setNamedIdx(nextIdx);
      }
    }, 1800);
    return () => clearTimer();
  }, [autoPlay, aclStyle, tourIdx, namedIdx, clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const activeBand = findBand(aclNumber);
  const activeNamed = NAMED_EXAMPLES[namedIdx];

  const handleStyleToggle = (next: AclStyle) => {
    clearTimer();
    setAutoPlay(false);
    setAclStyle(next);
  };

  const handleStep = () => {
    clearTimer();
    setAutoPlay(false);
    if (aclStyle === 'numbered') {
      const nextIdx = (tourIdx + 1) % NUMBER_PRESETS.length;
      setTourIdx(nextIdx);
      setAclNumber(NUMBER_PRESETS[nextIdx]);
    } else {
      setNamedIdx((prev) => (prev + 1) % NAMED_EXAMPLES.length);
    }
  };

  const handleReset = () => {
    clearTimer();
    setAutoPlay(false);
    setAclStyle('numbered');
    setAclNumber(50);
    setTourIdx(0);
    setNamedIdx(0);
  };

  const categoryColor = (cat: RangeBand['category']) => {
    if (cat === 'ip-std') return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700';
    if (cat === 'ip-ext') return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700';
    if (cat === 'mac') return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-700';
    return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700';
  };

  const getCaption = () => {
    if (aclStyle === 'numbered') {
      return `ACL ${aclNumber} falls in ${activeBand.id} → ${activeBand.label} (${activeBand.tag}).`;
    }
    return `Named ACL "${activeNamed.name}" (${activeNamed.type}): human-readable with no range limit.`;
  };

  return (
    <div className="w-full space-y-3 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold tracking-tight">Numbered vs Named ACLs</span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-300">
            1 – 2699
          </span>
        </div>

        {/* Why It Exists Toggle */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleStyleToggle('numbered')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              aclStyle === 'numbered'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Numbered (Fixed Ranges)
          </button>
          <button
            type="button"
            onClick={() => handleStyleToggle('named')}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              aclStyle === 'named'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Named (No Limit)
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3">
        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {aclStyle === 'numbered'
              ? NUMBER_PRESETS.map((num, idx) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setTourIdx(idx);
                      setAclNumber(num);
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-semibold transition-colors ${
                      aclNumber === num
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    #{num}
                  </button>
                ))
              : NAMED_EXAMPLES.map((item, idx) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setNamedIdx(idx);
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-mono font-semibold transition-colors ${
                      namedIdx === idx
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {item.name}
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

        {/* Interactive Inspector Body */}
        {aclStyle === 'numbered' ? (
          <div className="space-y-3">
            {/* Live Slider + Readout */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-sm">
                  <span className="text-xs text-slate-500">ACL #</span>
                  <span className="rounded-md bg-slate-900 dark:bg-slate-100 px-2.5 py-0.5 font-bold text-white dark:text-slate-900">
                    {aclNumber}
                  </span>
                </div>
                <span
                  className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${categoryColor(
                    activeBand.category
                  )}`}
                >
                  {activeBand.label} ({activeBand.id})
                </span>
              </div>

              <input
                type="range"
                min={1}
                max={2699}
                value={aclNumber}
                onChange={(e) => {
                  setAutoPlay(false);
                  setAclNumber(Number(e.target.value));
                }}
                className="w-full accent-indigo-600 cursor-pointer"
                aria-label="Select ACL number from 1 to 2699"
              />
              <div className="flex justify-between font-mono text-[10px] text-slate-400">
                <span>1</span>
                <span>100</span>
                <span>700</span>
                <span>1300</span>
                <span>2000</span>
                <span>2699</span>
              </div>
            </div>

            {/* Range Map Grid */}
            <div className="w-full overflow-x-auto">
              <div className="grid grid-cols-5 gap-1.5 min-w-[580px]">
                {RANGE_BANDS.map((band) => {
                  const isMatch = band.id === activeBand.id;
                  return (
                    <button
                      key={band.id}
                      type="button"
                      onClick={() => {
                        setAutoPlay(false);
                        setAclNumber(band.min);
                      }}
                      className={`rounded-lg border p-2 text-left transition-all duration-500 ${
                        isMatch
                          ? `${categoryColor(band.category)} ring-2 ring-indigo-500/50 scale-[1.02]`
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <div className="font-mono text-[11px] font-bold">{band.id}</div>
                      <div className="text-[11px] font-medium truncate mt-0.5">{band.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
            <div className="min-w-[520px] grid grid-cols-2 gap-3">
              {/* CLI Preview */}
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-100 space-y-1.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Named ACL Declaration
                </div>
                <div className="text-emerald-400">
                  (config)# ip access-list{' '}
                  <span className="text-amber-300 font-bold">{activeNamed.type}</span>{' '}
                  <span className="text-sky-300 font-bold">{activeNamed.name}</span>
                </div>
                <div className="text-slate-400">
                  (config-{activeNamed.type === 'standard' ? 'std' : 'ext'}-nacl)# ...
                </div>
              </div>

              {/* Named ACL Benefits */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Identifier</span>
                  <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    Any name or number
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Max ACL Count</span>
                  <span className="rounded bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                    No fixed range limit
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Available Modes</span>
                  <span className="font-mono font-semibold">Standard & Extended</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Single Dynamic 1-Line Caption */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium">
            <span className="inline-block h-2 w-2 rounded-full bg-indigo-500" />
            <span>{getCaption()}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Std: 1-99, 1300-1999 • Ext: 100-199, 2000-2699
          </span>
        </div>
      </div>
    </div>
  );
}
