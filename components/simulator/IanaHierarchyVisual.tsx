'use client';

import React, { useState, useEffect, useCallback } from 'react';

type RegistryMode = 'iana' | 'uncoordinated';
type RirId = 'arin' | 'ripe' | 'apnic';

interface RirMeta {
  id: RirId;
  name: string;
  region: string;
  block: string;
  ispBlock: string;
  custBlock: string;
}

const RIRS: RirMeta[] = [
  {
    id: 'arin',
    name: 'ARIN',
    region: 'North America',
    block: '198.0.0.0/8',
    ispBlock: '198.51.100.0/24',
    custBlock: '198.51.100.0/28',
  },
  {
    id: 'ripe',
    name: 'RIPE NCC',
    region: 'Europe & Middle East',
    block: '193.0.0.0/8',
    ispBlock: '193.0.14.0/24',
    custBlock: '193.0.14.0/28',
  },
  {
    id: 'apnic',
    name: 'APNIC',
    region: 'Asia-Pacific',
    block: '203.0.0.0/8',
    ispBlock: '203.0.113.0/24',
    custBlock: '203.0.113.0/28',
  },
];

export default function IanaHierarchyVisual() {
  const [mode, setMode] = useState<RegistryMode>('iana');
  const [selectedRir, setSelectedRir] = useState<RirId>('apnic');
  const [step, setStep] = useState<number>(0); // 0=IANA pool, 1=IANA->RIR, 2=RIR->ISP, 3=ISP->Customer
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const activeRir = RIRS.find((r) => r.id === selectedRir) ?? RIRS[2];
  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isPlaying || mode !== 'iana') return;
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
  }, [isPlaying, mode]);

  const handleModeToggle = (next: RegistryMode) => {
    setMode(next);
    setStep(0);
    setIsPlaying(false);
  };

  const getCaption = (): string => {
    if (mode === 'uncoordinated') {
      return 'Without IANA: two organizations pick the same public IP block—causing global routing collisions!';
    }
    if (step === 0) {
      return 'IANA sits at the top—managing global IP addresses, ASNs, and protocol parameters.';
    }
    if (step === 1) {
      return `Step 1: IANA delegates large block ${activeRir.block} down to ${activeRir.name} (${activeRir.region}).`;
    }
    if (step === 2) {
      return `Step 2: ${activeRir.name} allocates smaller block ${activeRir.ispBlock} to a regional ISP.`;
    }
    return `Step 3: ISP assigns ${activeRir.custBlock} to the end customer—globally unique with zero overlap.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Global Registry
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              IANA Hierarchy: Top-Down IP &amp; ASN Allocation
            </h3>
          </div>

          {/* Why IANA Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeToggle('uncoordinated')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'uncoordinated'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No Central Authority
            </button>
            <button
              type="button"
              onClick={() => handleModeToggle('iana')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'iana'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              IANA Hierarchy
            </button>
          </div>
        </div>

        {/* RIR & Stepper Controls */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 transition-opacity ${
            mode === 'iana' ? 'opacity-100' : 'pointer-events-none opacity-40'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Select RIR:</span>
            {RIRS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setSelectedRir(r.id);
                  setStep(1);
                  setIsPlaying(false);
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  selectedRir === r.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {r.name}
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Play Flow'}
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
            mode === 'uncoordinated'
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              mode === 'uncoordinated' ? 'animate-pulse bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {mode === 'uncoordinated' ? (
              /* WITHOUT IANA: DUPLICATE IP BLOCK COLLISION */
              <svg viewBox="0 0 660 205" className="h-auto w-full select-none">
                <line x1="210" y1="102" x2="450" y2="102" stroke="#e11d48" strokeWidth="3" strokeDasharray="6 5" />

                <g transform="translate(30, 50)">
                  <rect width="180" height="104" rx="12" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                  <text x="90" y="30" textAnchor="middle" className="fill-rose-950 text-xs font-bold">
                    Organization A
                  </text>
                  <text x="90" y="50" textAnchor="middle" className="fill-rose-700 font-mono text-[10.5px] font-bold">
                    Claims 203.0.113.0/24
                  </text>
                  <rect x="30" y="66" width="120" height="22" rx="5" fill="#e11d48" />
                  <text x="90" y="80" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    SELF-ASSIGNED
                  </text>
                </g>

                <g transform="translate(262, 82)">
                  <rect width="136" height="40" rx="8" fill="#e11d48" />
                  <text x="68" y="18" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    IP COLLISION ✕
                  </text>
                  <text x="68" y="31" textAnchor="middle" className="fill-rose-100 text-[8.5px]">
                    Duplicate Public Block
                  </text>
                </g>

                <g transform="translate(450, 50)">
                  <rect width="180" height="104" rx="12" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                  <text x="90" y="30" textAnchor="middle" className="fill-rose-950 text-xs font-bold">
                    Organization B
                  </text>
                  <text x="90" y="50" textAnchor="middle" className="fill-rose-700 font-mono text-[10.5px] font-bold">
                    Also Claims 203.0.113.0/24
                  </text>
                  <rect x="30" y="66" width="120" height="22" rx="5" fill="#e11d48" />
                  <text x="90" y="80" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    ROUTING BROKEN
                  </text>
                </g>
              </svg>
            ) : (
              /* TOP-DOWN IANA -> RIR -> ISP -> END CUSTOMER TREE */
              <svg viewBox="0 0 660 285" className="h-auto w-full select-none">
                {/* Tier 1 -> Tier 2 Connectors (IANA to 3 RIRs) */}
                {RIRS.map((r, idx) => {
                  const rx = 125 + idx * 205;
                  const isActive = r.id === selectedRir && step >= 1;
                  return (
                    <line
                      key={r.id}
                      x1="330"
                      y1="66"
                      x2={rx}
                      y2="104"
                      stroke={isActive ? '#4f46e5' : '#cbd5e1'}
                      strokeWidth={isActive ? '3' : '1.8'}
                      className="transition-all duration-500"
                    />
                  );
                })}

                {/* Tier 2 -> Tier 3 Connector (Selected RIR to ISP) */}
                {(() => {
                  const rirIdx = RIRS.findIndex((r) => r.id === selectedRir);
                  const rx = 125 + rirIdx * 205;
                  return (
                    <>
                      <line
                        x1={rx}
                        y1="158"
                        x2="330"
                        y2="184"
                        stroke={step >= 2 ? '#10b981' : '#cbd5e1'}
                        strokeWidth={step >= 2 ? '3' : '1.8'}
                        strokeDasharray={step >= 2 ? undefined : '5 4'}
                        className="transition-all duration-500"
                      />
                      <line
                        x1="330"
                        y1="226"
                        x2="330"
                        y2="244"
                        stroke={step >= 3 ? '#10b981' : '#cbd5e1'}
                        strokeWidth={step >= 3 ? '3' : '1.8'}
                        strokeDasharray={step >= 3 ? undefined : '5 4'}
                        className="transition-all duration-500"
                      />
                    </>
                  );
                })()}

                {/* TIER 1: IANA (Top) */}
                <g transform="translate(185, 10)">
                  <rect
                    width="290"
                    height="56"
                    rx="11"
                    fill="#eef2ff"
                    stroke="#4f46e5"
                    strokeWidth="2.4"
                  />
                  <text x="145" y="23" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    1. IANA (Top-Level Global Authority)
                  </text>
                  <text x="145" y="42" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-semibold">
                    Global IP Blocks · ASNs · Protocol Parameters
                  </text>
                </g>

                {/* TIER 2: Regional Internet Registries (RIRs) */}
                {RIRS.map((r, idx) => {
                  const x = 35 + idx * 205;
                  const isSelected = r.id === selectedRir;
                  const isHighlighted = isSelected && step >= 1;
                  return (
                    <g
                      key={r.id}
                      transform={`translate(${x}, 104)`}
                      onClick={() => {
                        setSelectedRir(r.id);
                        setStep(1);
                        setIsPlaying(false);
                      }}
                      className="cursor-pointer"
                    >
                      <rect
                        width="180"
                        height="54"
                        rx="10"
                        fill={isHighlighted ? '#eef2ff' : '#f8fafc'}
                        stroke={isSelected ? '#4f46e5' : '#cbd5e1'}
                        strokeWidth={isSelected ? '2.2' : '1.5'}
                      />
                      <text x="90" y="21" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
                        2. RIR: {r.name}
                      </text>
                      <text x="90" y="38" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                        {r.block} · {r.region.split(' ')[0]}
                      </text>
                    </g>
                  );
                })}

                {/* TIER 3: ISP / Organization */}
                <g transform="translate(195, 184)">
                  <rect
                    width="270"
                    height="42"
                    rx="9"
                    fill={step >= 2 ? '#ecfdf5' : '#f8fafc'}
                    stroke={step >= 2 ? '#10b981' : '#cbd5e1'}
                    strokeWidth={step >= 2 ? '2' : '1.5'}
                  />
                  <text x="135" y="18" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
                    3. ISP / Regional Organization ({activeRir.name})
                  </text>
                  <text x="135" y="33" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                    Receives {activeRir.ispBlock}
                  </text>
                </g>

                {/* TIER 4: End Customer */}
                <g transform="translate(215, 244)">
                  <rect
                    width="230"
                    height="36"
                    rx="8"
                    fill={step >= 3 ? '#ecfdf5' : '#f8fafc'}
                    stroke={step >= 3 ? '#10b981' : '#cbd5e1'}
                    strokeWidth={step >= 3 ? '2' : '1.5'}
                  />
                  <text x="115" y="22" textAnchor="middle" className="fill-slate-900 font-mono text-[10px] font-bold">
                    4. End Customer → {activeRir.custBlock} ✓
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Quick Check Summary Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-600">
            Top Tier · IANA
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Global IP, ASN &amp; Protocol Registry
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Middle Tier · RIRs
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Regional Registries → ISPs &amp; Orgs
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Bottom Tier · Customers
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            IANA → RIR → ISP → Customer
          </div>
        </div>
      </div>
    </div>
  );
}
