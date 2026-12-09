'use client';

import React, { useState } from 'react';

type ScopeMode = 'igp' | 'egp';
type ProtoId = 'rip' | 'eigrp' | 'ospf' | 'bgp';

interface ProtoMeta {
  id: ProtoId;
  name: string;
  category: 'IGP' | 'EGP';
  algorithm: string;
  scope: ScopeMode;
  howItWorks: string;
  caption: string;
}

const PROTOCOLS: ProtoMeta[] = [
  {
    id: 'rip',
    name: 'RIP',
    category: 'IGP',
    algorithm: 'Distance Vector',
    scope: 'igp',
    howItWorks: 'Counts hops inside the AS',
    caption: 'RIP (IGP · Distance Vector): routes inside one Autonomous System using hop count.',
  },
  {
    id: 'eigrp',
    name: 'EIGRP',
    category: 'IGP',
    algorithm: 'Hybrid',
    scope: 'igp',
    howItWorks: 'Blends distance-vector & link-state',
    caption: 'EIGRP (IGP · Hybrid): routes inside one AS combining distance-vector and link-state ideas.',
  },
  {
    id: 'ospf',
    name: 'OSPF',
    category: 'IGP',
    algorithm: 'Link State',
    scope: 'igp',
    howItWorks: 'Builds a full map of links in the AS',
    caption: 'OSPF (IGP · Link State): routes inside one AS by building a shared topology map.',
  },
  {
    id: 'bgp',
    name: 'BGP',
    category: 'EGP',
    algorithm: 'Path Vector',
    scope: 'egp',
    howItWorks: 'Connects different ASes across the internet',
    caption: 'BGP (EGP · Path Vector): exchanges routes between separate Autonomous Systems.',
  },
];

export default function DynamicRoutingProtocolsOverviewVisual() {
  const [selectedProto, setSelectedProto] = useState<ProtoId>('ospf');

  const activeProto = PROTOCOLS.find((p) => p.id === selectedProto) ?? PROTOCOLS[2];
  const scope: ScopeMode = activeProto.scope;

  const handleScopeToggle = (next: ScopeMode) => {
    if (next === 'egp') {
      setSelectedProto('bgp');
    } else if (selectedProto === 'bgp') {
      setSelectedProto('ospf');
    }
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Dynamic Routing
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Autonomous Systems: IGP vs. EGP &amp; Protocol Families
            </h3>
          </div>

          {/* IGP vs EGP Scope Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleScopeToggle('igp')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                scope === 'igp'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              IGP (Inside AS)
            </button>
            <button
              type="button"
              onClick={() => handleScopeToggle('egp')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                scope === 'egp'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EGP (Between ASes)
            </button>
          </div>
        </div>

        {/* Protocol Selector Chips */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Select Protocol:</span>
            {PROTOCOLS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProto(p.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  selectedProto === p.id
                    ? p.category === 'EGP'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.name} ({p.category})
              </button>
            ))}
          </div>

          <span className="font-mono text-[11px] font-semibold text-indigo-700">
            Algorithm: {activeProto.algorithm}
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            scope === 'egp'
              ? 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              scope === 'egp' ? 'bg-indigo-500' : 'bg-emerald-500'
            }`}
          />
          <span>{activeProto.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: Two Autonomous Systems (Private Corp AS <-> Public ISP AS) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
              {/* LEFT AS: Enterprise (Private AS) */}
              <rect
                x="18"
                y="18"
                width="268"
                height="198"
                rx="16"
                fill={scope === 'igp' ? '#ecfdf5' : '#f8fafc'}
                stroke={scope === 'igp' ? '#10b981' : '#cbd5e1'}
                strokeWidth={scope === 'igp' ? '2.4' : '1.6'}
                strokeDasharray={scope === 'igp' ? undefined : '6 4'}
                className="transition-all duration-500"
              />
              <text x="152" y="40" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                Autonomous System A (Private Corp)
              </text>
              <text x="152" y="56" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-semibold">
                {scope === 'igp' ? `Active IGP: ${activeProto.name} (${activeProto.algorithm})` : 'Internal IGP Domain'}
              </text>

              {/* Internal Links inside AS A */}
              <line
                x1="88"
                y1="106"
                x2="216"
                y2="106"
                stroke={scope === 'igp' ? '#10b981' : '#cbd5e1'}
                strokeWidth={scope === 'igp' ? '3.5' : '2'}
              />
              <line
                x1="88"
                y1="106"
                x2="152"
                y2="168"
                stroke={scope === 'igp' ? '#10b981' : '#cbd5e1'}
                strokeWidth={scope === 'igp' ? '3.5' : '2'}
              />
              <line
                x1="216"
                y1="106"
                x2="152"
                y2="168"
                stroke={scope === 'igp' ? '#10b981' : '#cbd5e1'}
                strokeWidth={scope === 'igp' ? '3.5' : '2'}
              />

              {/* Routers in AS A */}
              <g transform="translate(56, 86)">
                <rect width="64" height="38" rx="8" fill="#ffffff" stroke={scope === 'igp' ? '#10b981' : '#94a3b8'} strokeWidth="2" />
                <text x="32" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">R1</text>
              </g>
              <g transform="translate(184, 86)">
                <rect
                  width="64"
                  height="38"
                  rx="8"
                  fill={scope === 'egp' ? '#eef2ff' : '#ffffff'}
                  stroke={scope === 'egp' ? '#4f46e5' : '#10b981'}
                  strokeWidth="2.2"
                />
                <text x="32" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">R2</text>
              </g>
              <g transform="translate(120, 150)">
                <rect width="64" height="38" rx="8" fill="#ffffff" stroke={scope === 'igp' ? '#10b981' : '#94a3b8'} strokeWidth="2" />
                <text x="32" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">R3</text>
              </g>

              {/* INTER-AS LINK (EGP / BGP) */}
              <line
                x1="248"
                y1="105"
                x2="412"
                y2="105"
                stroke={scope === 'egp' ? '#4f46e5' : '#cbd5e1'}
                strokeWidth={scope === 'egp' ? '4.5' : '2.5'}
                strokeDasharray={scope === 'egp' ? undefined : '6 5'}
                className="transition-all duration-500"
              />
              <g transform="translate(274, 88)">
                <rect
                  width="112"
                  height="34"
                  rx="17"
                  fill={scope === 'egp' ? '#4f46e5' : '#f1f5f9'}
                  stroke={scope === 'egp' ? '#4f46e5' : '#cbd5e1'}
                />
                <text
                  x="56"
                  y="15"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    scope === 'egp' ? 'fill-white' : 'fill-slate-500'
                  }`}
                >
                  EGP: BGP
                </text>
                <text
                  x="56"
                  y="27"
                  textAnchor="middle"
                  className={`text-[8px] font-semibold ${
                    scope === 'egp' ? 'fill-indigo-100' : 'fill-slate-400'
                  }`}
                >
                  Between ASes
                </text>
              </g>

              {/* RIGHT AS: ISP (Public AS) */}
              <rect
                x="374"
                y="18"
                width="268"
                height="198"
                rx="16"
                fill={scope === 'igp' ? '#ecfdf5' : '#f8fafc'}
                stroke={scope === 'igp' ? '#10b981' : '#cbd5e1'}
                strokeWidth={scope === 'igp' ? '2.4' : '1.6'}
                strokeDasharray={scope === 'igp' ? undefined : '6 4'}
                className="transition-all duration-500"
              />
              <text x="508" y="40" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                Autonomous System B (Public ISP)
              </text>
              <text x="508" y="56" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-semibold">
                {scope === 'igp' ? `Active IGP: ${activeProto.name} (${activeProto.algorithm})` : 'Internal IGP Domain'}
              </text>

              {/* Internal Links inside AS B */}
              <line
                x1="444"
                y1="106"
                x2="572"
                y2="106"
                stroke={scope === 'igp' ? '#10b981' : '#cbd5e1'}
                strokeWidth={scope === 'igp' ? '3.5' : '2'}
              />
              <line
                x1="444"
                y1="106"
                x2="508"
                y2="168"
                stroke={scope === 'igp' ? '#10b981' : '#cbd5e1'}
                strokeWidth={scope === 'igp' ? '3.5' : '2'}
              />
              <line
                x1="572"
                y1="106"
                x2="508"
                y2="168"
                stroke={scope === 'igp' ? '#10b981' : '#cbd5e1'}
                strokeWidth={scope === 'igp' ? '3.5' : '2'}
              />

              {/* Routers in AS B */}
              <g transform="translate(412, 86)">
                <rect
                  width="64"
                  height="38"
                  rx="8"
                  fill={scope === 'egp' ? '#eef2ff' : '#ffffff'}
                  stroke={scope === 'egp' ? '#4f46e5' : '#10b981'}
                  strokeWidth="2.2"
                />
                <text x="32" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">R4</text>
              </g>
              <g transform="translate(540, 86)">
                <rect width="64" height="38" rx="8" fill="#ffffff" stroke={scope === 'igp' ? '#10b981' : '#94a3b8'} strokeWidth="2" />
                <text x="32" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">R5</text>
              </g>
              <g transform="translate(476, 150)">
                <rect width="64" height="38" rx="8" fill="#ffffff" stroke={scope === 'igp' ? '#10b981' : '#94a3b8'} strokeWidth="2" />
                <text x="32" y="23" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">R6</text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Protocol Classification Matrix */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {PROTOCOLS.map((p) => {
          const isSel = selectedProto === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedProto(p.id)}
              className={`rounded-xl border px-3.5 py-2.5 text-left shadow-sm transition-colors ${
                isSel
                  ? p.category === 'EGP'
                    ? 'border-indigo-400 bg-indigo-50/70'
                    : 'border-emerald-400 bg-emerald-50/70'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-slate-900">{p.name}</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[9.5px] font-bold ${
                    p.category === 'EGP'
                      ? 'bg-indigo-100 text-indigo-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {p.category}
                </span>
              </div>
              <div className="mt-1 text-[11px] font-semibold text-slate-700">{p.algorithm}</div>
              <div className="mt-0.5 text-[10px] text-slate-500">{p.howItWorks}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
