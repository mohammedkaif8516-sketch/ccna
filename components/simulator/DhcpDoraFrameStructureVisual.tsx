'use client';

import React, { useState, useEffect, useCallback } from 'react';

interface DoraFrame {
  step: 1 | 2 | 3 | 4;
  letter: 'D' | 'O' | 'R' | 'A';
  name: string;
  shortName: string;
  direction: 'Client → Server' | 'Server → Client';
  dirArrow: 'right' | 'left';
  srcUdp: string;
  dstUdp: string;
  srcIp: string;
  dstIp: string;
  srcMac: string;
  dstMac: string;
  l2Cast: 'Broadcast' | 'Unicast';
  l3Cast: 'Broadcast';
  accentHex: string;
  payloadSummary: string;
  caption: string;
}

const DORA_FRAMES: DoraFrame[] = [
  {
    step: 1,
    letter: 'D',
    name: 'DHCP Discover (1)',
    shortName: 'Discover',
    direction: 'Client → Server',
    dirArrow: 'right',
    srcUdp: '68',
    dstUdp: '67',
    srcIp: '0.0.0.0',
    dstIp: '255.255.255.255',
    srcMac: 'aaa',
    dstMac: 'FFFF.FFFF.FFFF',
    l2Cast: 'Broadcast',
    l3Cast: 'Broadcast',
    accentHex: '#4f46e5',
    payloadSummary: 'Searching for any DHCP server on the local network',
    caption:
      'Step 1 — DHCP Discover (Client → Server): client boots with 0.0.0.0 and broadcasts at BOTH Layer 3 (255.255.255.255) and Layer 2 (FFFF.FFFF.FFFF) from UDP 68 → 67.',
  },
  {
    step: 2,
    letter: 'O',
    name: 'DHCP Offer (2)',
    shortName: 'Offer',
    direction: 'Server → Client',
    dirArrow: 'left',
    srcUdp: '67',
    dstUdp: '68',
    srcIp: '192.168.1.100',
    dstIp: '255.255.255.255',
    srcMac: 'ccc',
    dstMac: 'aaa',
    l2Cast: 'Unicast',
    l3Cast: 'Broadcast',
    accentHex: '#059669',
    payloadSummary: 'Offers 1st free IP, mask, gateway, domain, DNS & lease time',
    caption:
      'Step 2 — DHCP Offer (Server → Client): server (192.168.1.100 / MAC ccc) replies UDP 67 → 68 to client MAC aaa with L3 Dst 255.255.255.255 and the 6 lease parameters.',
  },
  {
    step: 3,
    letter: 'R',
    name: 'DHCP Request (3)',
    shortName: 'Request',
    direction: 'Client → Server',
    dirArrow: 'right',
    srcUdp: '68',
    dstUdp: '67',
    srcIp: '0.0.0.0',
    dstIp: '255.255.255.255',
    srcMac: 'aaa',
    dstMac: 'ccc',
    l2Cast: 'Unicast',
    l3Cast: 'Broadcast',
    accentHex: '#d97706',
    payloadSummary: 'Formally requests to accept the offered IP configuration',
    caption:
      'Step 3 — DHCP Request (Client → Server): client still has IP 0.0.0.0 (L3 Dst 255.255.255.255), sending UDP 68 → 67 toward server MAC ccc to accept the offer.',
  },
  {
    step: 4,
    letter: 'A',
    name: 'DHCP Ack (4)',
    shortName: 'Ack',
    direction: 'Server → Client',
    dirArrow: 'left',
    srcUdp: '67',
    dstUdp: '68',
    srcIp: '192.168.1.100',
    dstIp: '255.255.255.255',
    srcMac: 'ccc',
    dstMac: 'aaa',
    l2Cast: 'Unicast',
    l3Cast: 'Broadcast',
    accentHex: '#059669',
    payloadSummary: 'Confirms lease binding — client applies the offered IP config',
    caption:
      'Step 4 — DHCP Acknowledgment (Server → Client): server (192.168.1.100 / MAC ccc) sends final ACK (UDP 67 → 68, Dst MAC aaa) confirming the client’s lease.',
  },
];

interface OfferField {
  label: string;
  sample: string;
}

const OFFER_FIELDS: OfferField[] = [
  { label: 'First available IP from pool', sample: '192.168.1.1' },
  { label: 'Subnet mask', sample: '255.255.255.0' },
  { label: 'Gateway IP address', sample: '192.168.1.254' },
  { label: 'Company domain name', sample: 'corp.local' },
  { label: 'DNS server IP address', sample: '8.8.8.8' },
  { label: 'Lease time', sample: '8 days' },
];

export default function DhcpDoraFrameStructureVisual() {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxIdx = DORA_FRAMES.length - 1;
  const frame = DORA_FRAMES[activeIdx] ?? DORA_FRAMES[0];

  const resetSim = useCallback(() => {
    setActiveIdx(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => {
        if (prev >= maxIdx) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [isPlaying, maxIdx]);

  const isClientToServer = frame.dirArrow === 'right';
  const isL2Broadcast = frame.l2Cast === 'Broadcast';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              DHCP · DORA Headers
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              The DORA Process — Detailed L2, L3 &amp; L4 Frame Structure
            </h3>
          </div>

          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: frame.accentHex }}
          >
            {frame.name} · {frame.direction}
          </span>
        </div>

        {/* Step Picker & Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {DORA_FRAMES.map((item, idx) => (
              <button
                key={item.letter}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIdx(idx);
                }}
                className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition-all ${
                  activeIdx === idx
                    ? 'text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
                style={activeIdx === idx ? { backgroundColor: item.accentHex } : undefined}
              >
                {item.step}. {item.shortName}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (activeIdx >= maxIdx) setActiveIdx(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : activeIdx >= maxIdx ? 'Replay DORA' : 'Play DORA'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveIdx((i) => (i < maxIdx ? i + 1 : 0));
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-50"
            >
              Step ({frame.step}/4)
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
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            frame.step === 1
              ? 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
              : frame.step === 3
              ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: frame.accentHex }}
          />
          <span>{frame.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: PC <-> DHCP Server + Live 4-Layer Frame Anatomy */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 278" className="h-auto w-full select-none">
              {/* Top Exchange Arrow: Client -> Server (Discover / Request) */}
              <line
                x1="176"
                y1="56"
                x2="484"
                y2="56"
                stroke={isClientToServer ? frame.accentHex : '#94a3b8'}
                strokeWidth={isClientToServer ? '4.2' : '2'}
                strokeDasharray={isClientToServer ? undefined : '5 4'}
              />
              <polygon
                points="484,56 474,50 474,62"
                fill={isClientToServer ? frame.accentHex : '#94a3b8'}
              />

              {/* Bottom Exchange Arrow: Server -> Client (Offer / Ack) */}
              <line
                x1="484"
                y1="104"
                x2="176"
                y2="104"
                stroke={!isClientToServer ? frame.accentHex : '#94a3b8'}
                strokeWidth={!isClientToServer ? '4.2' : '2'}
                strokeDasharray={!isClientToServer ? undefined : '5 4'}
              />
              <polygon
                points="176,104 186,98 186,110"
                fill={!isClientToServer ? frame.accentHex : '#94a3b8'}
              />

              {/* Center Active Packet Pill */}
              <g transform="translate(216, 61)">
                <rect
                  width="228"
                  height="38"
                  rx="11"
                  fill={frame.accentHex}
                  className="transition-colors duration-300"
                />
                <text x="114" y="16" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  {isClientToServer ? `${frame.name} →` : `← ${frame.name}`}
                </text>
                <text x="114" y="30" textAnchor="middle" className="fill-white font-mono text-[8px] font-semibold">
                  L2: {frame.l2Cast} · L3: {frame.l3Cast} · UDP {frame.srcUdp}→{frame.dstUdp}
                </text>
              </g>

              {/* Client PC Box (Left) */}
              <g transform="translate(16, 20)">
                <rect
                  width="160"
                  height="112"
                  rx="12"
                  fill="#0f172a"
                  stroke={frame.step === 4 ? '#059669' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="80" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  Client PC
                </text>
                <rect x="14" y="32" width="132" height="22" rx="5" fill="#1e293b" stroke="#818cf8" />
                <text x="80" y="46.5" textAnchor="middle" className="fill-indigo-200 font-mono text-[9px] font-bold">
                  MAC: aaa · UDP 68
                </text>
                <rect
                  x="14"
                  y="62"
                  width="132"
                  height="38"
                  rx="6"
                  fill={frame.step === 4 ? '#065f46' : '#1e293b'}
                />
                <text x="80" y="78" textAnchor="middle" className="fill-slate-100 font-mono text-[8px]">
                  Current IP Address:
                </text>
                <text
                  x="80"
                  y="92"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    frame.step === 4 ? 'fill-emerald-300' : 'fill-amber-300'
                  }`}
                >
                  {frame.step === 4 ? '192.168.1.1 ✓' : '0.0.0.0 (Unassigned)'}
                </text>
              </g>

              {/* DHCP Server Box (Right) */}
              <g transform="translate(484, 20)">
                <rect
                  width="160"
                  height="112"
                  rx="12"
                  fill="#0f172a"
                  stroke="#059669"
                  strokeWidth="2.4"
                />
                <text x="80" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  DHCP Server
                </text>
                <rect x="14" y="32" width="132" height="22" rx="5" fill="#1e293b" stroke="#34d399" />
                <text x="80" y="46.5" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-bold">
                  MAC: ccc · UDP 67
                </text>
                <rect x="14" y="62" width="132" height="38" rx="6" fill="#064e3b" />
                <text x="80" y="78" textAnchor="middle" className="fill-slate-100 font-mono text-[8px]">
                  Server IP Address:
                </text>
                <text x="80" y="92" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  192.168.1.100
                </text>
              </g>

              {/* LIVE FRAME STRUCTURE ANATOMY PANEL */}
              <g transform="translate(16, 148)">
                <rect width="628" height="118" rx="12" fill="#0f172a" stroke={frame.accentHex} strokeWidth="2" />
                <text x="16" y="22" className="fill-white font-mono text-[10px] font-bold">
                  LIVE WIRE HEADER — {frame.name.toUpperCase()} ({frame.direction.toUpperCase()})
                </text>
                <text x="612" y="22" textAnchor="end" className="fill-amber-300 font-mono text-[9px] font-bold">
                  L2: {frame.l2Cast}  |  L3: {frame.l3Cast}
                </text>

                {/* 4 Protocol Header Blocks: L2 MAC | L3 IP | L4 UDP | DHCP Message */}
                <g transform="translate(14, 34)">
                  {/* L2 Ethernet Header */}
                  <rect
                    x="0"
                    y="0"
                    width="154"
                    height="70"
                    rx="8"
                    fill={isL2Broadcast ? '#312e81' : '#1e293b'}
                    stroke={isL2Broadcast ? '#818cf8' : '#64748b'}
                    strokeWidth="1.6"
                  />
                  <text x="77" y="16" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                    L2 MAC HEADER
                  </text>
                  <text x="10" y="34" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                    Src: <tspan className="fill-white font-bold">{frame.srcMac}</tspan>
                  </text>
                  <text x="10" y="50" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                    Dst:{' '}
                    <tspan className={isL2Broadcast ? 'fill-amber-300 font-bold' : 'fill-emerald-300 font-bold'}>
                      {frame.dstMac}
                    </tspan>
                  </text>
                  <text x="10" y="63" className="fill-indigo-200 font-mono text-[7.5px] font-semibold">
                    {isL2Broadcast ? 'L2 Broadcast Frame' : 'L2 Unicast Frame'}
                  </text>

                  {/* L3 IP Header */}
                  <rect
                    x="162"
                    y="0"
                    width="172"
                    height="70"
                    rx="8"
                    fill="#1e293b"
                    stroke="#38bdf8"
                    strokeWidth="1.6"
                  />
                  <text x="248" y="16" textAnchor="middle" className="fill-sky-300 font-mono text-[8.5px] font-bold">
                    L3 IP HEADER
                  </text>
                  <text x="172" y="34" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                    Src: <tspan className="fill-white font-bold">{frame.srcIp}</tspan>
                  </text>
                  <text x="172" y="50" className="fill-slate-100 font-mono text-[8.5px] font-semibold">
                    Dst: <tspan className="fill-amber-300 font-bold">{frame.dstIp}</tspan>
                  </text>
                  <text x="172" y="63" className="fill-sky-200 font-mono text-[7.5px] font-semibold">
                    L3 Limited Broadcast
                  </text>

                  {/* L4 UDP Header */}
                  <rect
                    x="342"
                    y="0"
                    width="112"
                    height="70"
                    rx="8"
                    fill="#1e293b"
                    stroke="#34d399"
                    strokeWidth="1.6"
                  />
                  <text x="398" y="16" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                    L4 UDP PORTS
                  </text>
                  <text x="352" y="35" className="fill-slate-100 font-mono text-[9px] font-semibold">
                    Src UDP: <tspan className="fill-white font-bold">{frame.srcUdp}</tspan>
                  </text>
                  <text x="352" y="51" className="fill-slate-100 font-mono text-[9px] font-semibold">
                    Dst UDP: <tspan className="fill-emerald-300 font-bold">{frame.dstUdp}</tspan>
                  </text>
                  <text x="352" y="63" className="fill-slate-200 font-mono text-[7.5px]">
                    68=Client · 67=Srv
                  </text>

                  {/* DHCP Payload */}
                  <rect
                    x="462"
                    y="0"
                    width="138"
                    height="70"
                    rx="8"
                    fill={frame.accentHex}
                  />
                  <text x="531" y="20" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                    {frame.name}
                  </text>
                  <text x="531" y="38" textAnchor="middle" className="fill-white font-mono text-[8px] font-semibold">
                    {frame.step === 1
                      ? 'Find DHCP Server'
                      : frame.step === 2
                      ? '6 Offer Fields'
                      : frame.step === 3
                      ? 'Accept Offer'
                      : 'Confirm Lease ✓'}
                  </text>
                  <text x="531" y="56" textAnchor="middle" className="fill-white font-mono text-[7.5px]">
                    BOOTP / DHCP
                  </text>
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Complete 4-Message Frame Structure Table + Offer Payload Inspector */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-3">
        {/* 4-Row Complete Frame Table */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-900">
              Complete DORA Frame Structure Table (Click Any Row)
            </span>
            <span className="font-mono text-[10.5px] font-semibold text-indigo-900">
              PC MAC = aaa · Server = 192.168.1.100 / ccc
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[500px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-800">
                  <th className="py-1.5 pr-2 font-semibold">Message</th>
                  <th className="py-1.5 px-2 font-semibold">UDP</th>
                  <th className="py-1.5 px-2 font-semibold">IP Src → Dst</th>
                  <th className="py-1.5 pl-2 font-semibold">MAC Src → Dst</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {DORA_FRAMES.map((row, idx) => {
                  const isSel = idx === activeIdx;
                  return (
                    <tr
                      key={row.name}
                      onClick={() => {
                        setIsPlaying(false);
                        setActiveIdx(idx);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSel
                          ? 'bg-indigo-50 font-bold text-indigo-950'
                          : 'text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2 pr-2 font-bold">{row.name}</td>
                      <td className="py-2 px-2">
                        {row.srcUdp}→{row.dstUdp}
                      </td>
                      <td className="py-2 px-2">
                        {row.srcIp} → {row.dstIp}
                      </td>
                      <td className="py-2 pl-2">
                        {row.srcMac} →{' '}
                        <span
                          className={
                            row.dstMac === 'FFFF.FFFF.FFFF'
                              ? 'font-bold text-indigo-800'
                              : ''
                          }
                        >
                          {row.dstMac}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* DHCP Offer Payload (6 Fields) */}
        <div
          className={`rounded-xl border p-4 shadow-sm transition-all ${
            frame.step === 2 || frame.step === 4
              ? 'border-emerald-400 bg-emerald-50/40'
              : 'border-slate-200 bg-white'
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">
              What DHCP Offer Carries
            </span>
            <span className="rounded bg-emerald-700 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              6 Fields
            </span>
          </div>
          <div className="divide-y divide-slate-200 text-xs">
            {OFFER_FIELDS.map((f) => (
              <div key={f.label} className="flex items-center justify-between gap-2 py-1.5">
                <span className="text-[11px] font-semibold text-slate-800">{f.label}</span>
                <span className="font-mono text-[10.5px] font-bold text-emerald-900">
                  {f.sample}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            1. Discover
          </div>
          <div className="mt-0.5 font-mono text-[11px] font-bold text-slate-900">
            68→67 · 0.0.0.0→255.255.255.255
          </div>
          <div className="mt-0.5 font-mono text-[10px] font-semibold text-slate-800">
            MAC: aaa → FFFF.FFFF.FFFF
          </div>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            2. Offer
          </div>
          <div className="mt-0.5 font-mono text-[11px] font-bold text-slate-900">
            67→68 · 1.100→255.255.255.255
          </div>
          <div className="mt-0.5 font-mono text-[10px] font-semibold text-slate-800">
            MAC: ccc → aaa (6 fields)
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            3. Request
          </div>
          <div className="mt-0.5 font-mono text-[11px] font-bold text-slate-900">
            68→67 · 0.0.0.0→255.255.255.255
          </div>
          <div className="mt-0.5 font-mono text-[10px] font-semibold text-slate-800">
            MAC: aaa → ccc
          </div>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            4. Ack
          </div>
          <div className="mt-0.5 font-mono text-[11px] font-bold text-slate-900">
            67→68 · 1.100→255.255.255.255
          </div>
          <div className="mt-0.5 font-mono text-[10px] font-semibold text-slate-800">
            MAC: ccc → aaa (Lease OK ✓)
          </div>
        </div>
      </div>
    </div>
  );
}
