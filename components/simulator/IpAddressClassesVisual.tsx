'use client';

import React, { useState } from 'react';

type ClassId = 'A' | 'B' | 'C' | 'D' | 'E';

interface ClassMeta {
  id: ClassId;
  name: string;
  range: string;
  leadingBits: string;
  leadingFixedCount: number;
  structure: string[];
  defaultMask: string;
  cidr: string;
  networks: string;
  usableHosts: string;
  purpose: string;
  privateNote: string;
  exampleIp: string;
  firstOctetSample: number;
}

const CLASSES: ClassMeta[] = [
  {
    id: 'A',
    name: 'Class A',
    range: '1 – 126',
    leadingBits: '0',
    leadingFixedCount: 1,
    structure: ['N', 'H', 'H', 'H'],
    defaultMask: '255.0.0.0',
    cidr: '/8',
    networks: '126 (2⁷ − 2)',
    usableHosts: '16,777,214 (2²⁴ − 2)',
    purpose: 'Very large networks (Unicast)',
    privateNote: 'Private: 10.0.0.0/8 · 127.0.0.0/8 Loopback · 0.0.0.0/8 Reserved',
    exampleIp: '10.1.1.1',
    firstOctetSample: 10,
  },
  {
    id: 'B',
    name: 'Class B',
    range: '128 – 191',
    leadingBits: '10',
    leadingFixedCount: 2,
    structure: ['N', 'N', 'H', 'H'],
    defaultMask: '255.255.0.0',
    cidr: '/16',
    networks: '16,384 (2¹⁴)',
    usableHosts: '65,534 (2¹⁶ − 2)',
    purpose: 'Medium-to-large networks (Unicast)',
    privateNote: 'Private: 172.16.0.0/12 · APIPA: 169.254.0.0/16',
    exampleIp: '150.10.10.10',
    firstOctetSample: 150,
  },
  {
    id: 'C',
    name: 'Class C',
    range: '192 – 223',
    leadingBits: '110',
    leadingFixedCount: 3,
    structure: ['N', 'N', 'N', 'H'],
    defaultMask: '255.255.255.0',
    cidr: '/24',
    networks: '2,097,152 (2²¹)',
    usableHosts: '254 (2⁸ − 2)',
    purpose: 'Small LANs, offices & homes (Unicast)',
    privateNote: 'Private: 192.168.0.0/16',
    exampleIp: '192.168.10.1',
    firstOctetSample: 192,
  },
  {
    id: 'D',
    name: 'Class D',
    range: '224 – 239',
    leadingBits: '1110',
    leadingFixedCount: 4,
    structure: ['Multicast Group (224.0.0.0/4)'],
    defaultMask: 'No Default Mask',
    cidr: 'N/A',
    networks: 'Group IDs Only',
    usableHosts: 'Destination Only (No Host IPs)',
    purpose: 'Multicasting (OSPF 224.0.0.5/.6, RIPv2 .9, EIGRP .10)',
    privateNote: '224.0.0.1 All Hosts · 224.0.0.2 All Routers',
    exampleIp: '224.0.0.5',
    firstOctetSample: 224,
  },
  {
    id: 'E',
    name: 'Class E',
    range: '240 – 255',
    leadingBits: '1111',
    leadingFixedCount: 4,
    structure: ['Experimental / Research'],
    defaultMask: 'No Default Mask',
    cidr: 'N/A',
    networks: 'Reserved',
    usableHosts: 'None (Not for Host Assignment)',
    purpose: 'Scientific, experimental & research use',
    privateNote: '255.255.255.255 = Limited Broadcast (local network only)',
    exampleIp: '240.0.0.1',
    firstOctetSample: 240,
  },
];

function classifyFirstOctet(octet: number): {
  cls: ClassId | 'RESERVED';
  tag: string;
  color: 'indigo' | 'emerald' | 'amber' | 'rose';
} {
  if (octet === 0) return { cls: 'RESERVED', tag: '0.0.0.0/8 — Default Route / Unspecified', color: 'amber' };
  if (octet === 127) return { cls: 'RESERVED', tag: '127.0.0.0/8 — Loopback (Skipped between A & B)', color: 'amber' };
  if (octet >= 1 && octet <= 126) return { cls: 'A', tag: `Class A (${octet}.x.x.x · /8 · 255.0.0.0)`, color: 'emerald' };
  if (octet >= 128 && octet <= 191) return { cls: 'B', tag: `Class B (${octet}.x.x.x · /16 · 255.255.0.0)`, color: 'emerald' };
  if (octet >= 192 && octet <= 223) return { cls: 'C', tag: `Class C (${octet}.x.x.x · /24 · 255.255.255.0)`, color: 'emerald' };
  if (octet >= 224 && octet <= 239) return { cls: 'D', tag: `Class D (${octet}.x.x.x · Multicast Only)`, color: 'indigo' };
  return { cls: 'E', tag: `Class E (${octet}.x.x.x · Research / Reserved)`, color: 'rose' };
}

export default function IpAddressClassesVisual() {
  const [schemeMode, setSchemeMode] = useState<'classful' | 'cidr-why'>('classful');
  const [selectedClass, setSelectedClass] = useState<ClassId>('A');
  const [firstOctet, setFirstOctet] = useState<number>(192);

  const activeMeta = CLASSES.find((c) => c.id === selectedClass) ?? CLASSES[0];
  const probe = classifyFirstOctet(firstOctet);

  const binaryOctet = firstOctet.toString(2).padStart(8, '0');
  const activeOctetBinary = activeMeta.firstOctetSample.toString(2).padStart(8, '0');

  const getCaption = (): string => {
    if (schemeMode === 'cidr-why') {
      return 'Why CIDR Replaced Classful: a 500-host company needed Class B (65,534 IPs), wasting ~65,000 IPs!';
    }
    return `${activeMeta.name} (${activeMeta.range}): leading bits "${activeMeta.leadingBits}" · ${activeMeta.purpose}.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              IPv4 Addressing
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              IP Address Classes (A–E) &amp; Default Masks
            </h3>
          </div>

          {/* Why CIDR Replaced Classful Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setSchemeMode('classful')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                schemeMode === 'classful'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Classful A–E
            </button>
            <button
              type="button"
              onClick={() => setSchemeMode('cidr-why')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                schemeMode === 'cidr-why'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Why Classful Failed
            </button>
          </div>
        </div>

        {/* Class Selector Buttons */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 transition-opacity ${
            schemeMode === 'classful' ? 'opacity-100' : 'pointer-events-none opacity-40'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {CLASSES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedClass(c.id);
                  setFirstOctet(c.firstOctetSample);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedClass === c.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Class {c.id} ({c.range})
              </button>
            ))}
          </div>

          <span className="font-mono text-[11px] font-semibold text-slate-500">
            Usable Hosts = 2ᴴ − 2
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            schemeMode === 'cidr-why'
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              schemeMode === 'cidr-why' ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      {schemeMode === 'cidr-why' ? (
        /* WHY CLASSFUL WAS REPLACED BY CIDR/VLSM */
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="w-full overflow-x-auto">
            <div className="min-w-[580px]">
              <svg viewBox="0 0 660 205" className="h-auto w-full select-none">
                <rect x="20" y="16" width="620" height="78" rx="10" fill="#fff1f2" stroke="#e11d48" strokeWidth="1.8" />
                <text x="36" y="38" className="fill-rose-800 text-[10px] font-bold uppercase">
                  Classful Problem (500 Hosts Needed)
                </text>
                <rect x="36" y="48" width="588" height="24" rx="5" fill="#ffe4e6" stroke="#fda4af" />
                <rect x="36" y="48" width="16" height="24" rx="4" fill="#e11d48" />
                <text x="62" y="64" className="fill-rose-900 font-mono text-[10px] font-bold">
                  Class C (/24) = 254 hosts (Too Small) → Forced to assign Class B (/16) = 65,534 hosts (99% Wasted!)
                </text>

                <rect x="20" y="110" width="620" height="78" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.8" />
                <text x="36" y="132" className="fill-emerald-800 text-[10px] font-bold uppercase">
                  Modern Solution: CIDR / VLSM + NAT
                </text>
                <text x="36" y="155" className="fill-emerald-950 font-mono text-xs font-bold">
                  Assign /23 (510 usable hosts) + Private RFC 1918 + NAT ✓
                </text>
                <text x="36" y="173" className="fill-emerald-700 text-[9.5px] font-semibold">
                  Flexible prefix lengths eliminate address waste across IPv4
                </text>
              </svg>
            </div>
          </div>
        </div>
      ) : (
        /* CLASS A–E BIT BOUNDARY, OCTET STRUCTURE & FIRST-OCTET DECODER */
        <div className="w-full space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {/* Leading Bits & Network/Host Octet Structure */}
          <div className="w-full overflow-x-auto">
            <div className="min-w-[580px]">
              <svg viewBox="0 0 660 190" className="h-auto w-full select-none">
                {/* Leading Bits Identifier (Top Left) */}
                <g transform="translate(20, 14)">
                  <rect width="315" height="78" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                  <text x="14" y="21" className="fill-slate-500 text-[9.5px] font-bold uppercase">
                    Leading Bits ({activeMeta.exampleIp})
                  </text>
                  {[128, 64, 32, 16, 8, 4, 2, 1].map((w, idx) => {
                    const isFixed = idx < activeMeta.leadingFixedCount;
                    const bit = activeOctetBinary[idx];
                    const bx = 14 + idx * 36;
                    return (
                      <g key={w} transform={`translate(${bx}, 30)`}>
                        <rect
                          width="31"
                          height="36"
                          rx="5"
                          fill={isFixed ? '#4f46e5' : '#ffffff'}
                          stroke={isFixed ? '#4f46e5' : '#cbd5e1'}
                        />
                        <text
                          x="15.5"
                          y="13"
                          textAnchor="middle"
                          className={`font-mono text-[8px] ${
                            isFixed ? 'fill-indigo-200' : 'fill-slate-400'
                          }`}
                        >
                          {w}
                        </text>
                        <text
                          x="15.5"
                          y="28"
                          textAnchor="middle"
                          className={`font-mono text-xs font-bold ${
                            isFixed ? 'fill-white' : 'fill-slate-600'
                          }`}
                        >
                          {bit}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Default Mask & N/H Octet Split (Top Right) */}
                <g transform="translate(350, 14)">
                  <rect width="290" height="78" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                  <text x="14" y="21" className="fill-slate-500 text-[9.5px] font-bold uppercase">
                    Octet Boundary · Mask: {activeMeta.defaultMask} ({activeMeta.cidr})
                  </text>

                  {activeMeta.structure.length === 4 ? (
                    activeMeta.structure.map((part, idx) => {
                      const isNet = part === 'N';
                      const ox = 14 + idx * 67;
                      return (
                        <g key={idx} transform={`translate(${ox}, 30)`}>
                          <rect
                            width="60"
                            height="36"
                            rx="6"
                            fill={isNet ? '#eef2ff' : '#ecfdf5'}
                            stroke={isNet ? '#4f46e5' : '#10b981'}
                            strokeWidth="1.8"
                          />
                          <text
                            x="30"
                            y="22"
                            textAnchor="middle"
                            className={`font-mono text-xs font-bold ${
                              isNet ? 'fill-indigo-700' : 'fill-emerald-700'
                            }`}
                          >
                            {part} ({isNet ? '255' : '0'})
                          </text>
                        </g>
                      );
                    })
                  ) : (
                    <g transform="translate(14, 30)">
                      <rect
                        width="262"
                        height="36"
                        rx="6"
                        fill={activeMeta.id === 'D' ? '#eef2ff' : '#fff1f2'}
                        stroke={activeMeta.id === 'D' ? '#4f46e5' : '#e11d48'}
                        strokeWidth="1.8"
                      />
                      <text
                        x="131"
                        y="22"
                        textAnchor="middle"
                        className={`font-mono text-xs font-bold ${
                          activeMeta.id === 'D' ? 'fill-indigo-700' : 'fill-rose-700'
                        }`}
                      >
                        {activeMeta.structure[0]}
                      </text>
                    </g>
                  )}
                </g>

                {/* Bottom Metrics Bar */}
                <g transform="translate(20, 108)">
                  <rect width="620" height="68" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
                  <text x="18" y="26" className="fill-slate-900 text-xs font-bold">
                    Networks: <tspan className="font-mono text-indigo-700">{activeMeta.networks}</tspan> · Usable Hosts:{' '}
                    <tspan className="font-mono text-emerald-700">{activeMeta.usableHosts}</tspan>
                  </text>
                  <text x="18" y="48" className="fill-slate-600 font-mono text-[10.5px]">
                    {activeMeta.privateNote}
                  </text>
                </g>
              </svg>
            </div>
          </div>

          {/* Interactive First-Octet Classifier Slider */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-700">Test First Octet:</span>
                <input
                  type="range"
                  min={0}
                  max={255}
                  value={firstOctet}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setFirstOctet(val);
                    const res = classifyFirstOctet(val);
                    if (res.cls !== 'RESERVED') setSelectedClass(res.cls);
                  }}
                  className="h-1.5 w-36 cursor-pointer accent-indigo-600"
                />
                <span className="rounded bg-slate-900 px-2 py-0.5 font-mono font-bold text-white">
                  {firstOctet} ({binaryOctet})
                </span>
              </div>

              <span
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
                  probe.color === 'amber'
                    ? 'bg-amber-100 text-amber-900'
                    : probe.color === 'rose'
                    ? 'bg-rose-100 text-rose-800'
                    : probe.color === 'indigo'
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {probe.tag}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
