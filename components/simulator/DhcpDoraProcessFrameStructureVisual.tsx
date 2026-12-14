'use client';

import React, { useState, useEffect, useCallback } from 'react';

type DoraStep = 0 | 1 | 2 | 3; // 0=Discover, 1=Offer, 2=Request, 3=ACK
type VerifyTab = 'debug-dhcp' | 'dora-matrix' | 'dhcp-fields' | 'why-bcast';

interface FrameDetails {
  stepIndex: DoraStep;
  letter: 'D' | 'O' | 'R' | 'A';
  name: string;
  direction: 'client-to-server' | 'server-to-client';
  castType: 'Broadcast' | 'Unicast';
  srcMac: string;
  dstMac: string;
  srcIp: string;
  dstIp: string;
  srcPort: number;
  dstPort: number;
  yiaddr: string;
  siaddr: string;
  options: string;
  caption: string;
  accentHex: string;
}

export default function DhcpDoraProcessFrameStructureVisual() {
  const [step, setStep] = useState<DoraStep>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [broadcastFlag, setBroadcastFlag] = useState<boolean>(true);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('debug-dhcp');

  const steps: FrameDetails[] = [
    {
      stepIndex: 0,
      letter: 'D',
      name: 'DHCP Discover',
      direction: 'client-to-server',
      castType: 'Broadcast',
      srcMac: '0050.56AA.1001 (PC1)',
      dstMac: 'FFFF.FFFF.FFFF (Broadcast)',
      srcIp: '0.0.0.0',
      dstIp: '255.255.255.255',
      srcPort: 68,
      dstPort: 67,
      yiaddr: '0.0.0.0',
      siaddr: '0.0.0.0',
      options: 'Opt 53: Discover · Opt 55: Param Req (Mask, GW, DNS)',
      caption:
        'Step 1 (Discover — Broadcast): PC1 has no IP address yet (0.0.0.0), so it broadcasts a DHCP Discover from UDP 68 to UDP 67 (255.255.255.255 / FFFF.FFFF.FFFF) to locate any DHCP server.',
      accentHex: '#4f46e5',
    },
    {
      stepIndex: 1,
      letter: 'O',
      name: 'DHCP Offer',
      direction: 'server-to-client',
      castType: broadcastFlag ? 'Broadcast' : 'Unicast',
      srcMac: '0011.2233.4401 (R1)',
      dstMac: broadcastFlag ? 'FFFF.FFFF.FFFF (Broadcast)' : '0050.56AA.1001 (PC1)',
      srcIp: '192.168.10.1',
      dstIp: broadcastFlag ? '255.255.255.255' : '192.168.10.11',
      srcPort: 67,
      dstPort: 68,
      yiaddr: '192.168.10.11 (Offered)',
      siaddr: '192.168.10.1',
      options: 'Opt 53: Offer · Opt 1: /24 · Opt 3: .10.1 · Opt 51: 86400s',
      caption: broadcastFlag
        ? 'Step 2 (Offer — Broadcast, B=1): Server R1 reserves 192.168.10.11 in yiaddr and broadcasts the Offer (UDP 67 → 68) because the client set the Broadcast flag.'
        : 'Step 2 (Offer — Unicast, B=0): Server R1 reserves 192.168.10.11 in yiaddr and unicasts the Offer directly to PC1’s hardware MAC (0050.56AA.1001) on UDP 67 → 68.',
      accentHex: '#0284c7',
    },
    {
      stepIndex: 2,
      letter: 'R',
      name: 'DHCP Request',
      direction: 'client-to-server',
      castType: 'Broadcast',
      srcMac: '0050.56AA.1001 (PC1)',
      dstMac: 'FFFF.FFFF.FFFF (Broadcast)',
      srcIp: '0.0.0.0',
      dstIp: '255.255.255.255',
      srcPort: 68,
      dstPort: 67,
      yiaddr: '0.0.0.0',
      siaddr: '192.168.10.1',
      options: 'Opt 53: Request · Opt 50: Req IP .10.11 · Opt 54: Srv .10.1',
      caption:
        'Step 3 (Request — Always Broadcast): PC1 broadcasts its acceptance of 192.168.10.11 with Server Identifier (.10.1) so any other DHCP servers know to withdraw their unused offers.',
      accentHex: '#d97706',
    },
    {
      stepIndex: 3,
      letter: 'A',
      name: 'DHCP Acknowledge (ACK)',
      direction: 'server-to-client',
      castType: broadcastFlag ? 'Broadcast' : 'Unicast',
      srcMac: '0011.2233.4401 (R1)',
      dstMac: broadcastFlag ? 'FFFF.FFFF.FFFF (Broadcast)' : '0050.56AA.1001 (PC1)',
      srcIp: '192.168.10.1',
      dstIp: broadcastFlag ? '255.255.255.255' : '192.168.10.11',
      srcPort: 67,
      dstPort: 68,
      yiaddr: '192.168.10.11 (Committed)',
      siaddr: '192.168.10.1',
      options: 'Opt 53: ACK · Lease 24h · Mask /24 · GW .10.1 · DNS 8.8.8.8',
      caption:
        'Step 4 (ACK — Lease Finalized): Server R1 commits 192.168.10.11 to its binding table and sends DHCP ACK. PC1 performs a Gratuitous ARP check and configures its NIC.',
      accentHex: '#059669',
    },
  ];

  const activeFrame = steps[step];

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= 3) {
          setIsPlaying(false);
          return prev;
        }
        return (prev + 1) as DoraStep;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const bannerClasses =
    step === 3
      ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
      : step === 2
      ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
      : 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200';

  const dotClasses =
    step === 3
      ? 'bg-emerald-600'
      : step === 2
      ? 'bg-amber-600'
      : 'bg-indigo-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              IP Services · DHCP DORA
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DHCP DORA Process &amp; Packet Frame Structure (L2 / L3 / L4 / Payload)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (step >= 3) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= 3 ? 'Replay DORA' : 'Play DORA'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStep((s) => ((s + 1) % 4) as DoraStep);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-50"
            >
              Next Step ({step + 1}/4)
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

        {/* Sub-Controls: Direct DORA Step Selector + Broadcast Flag Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {steps.map((s) => (
              <button
                key={s.letter}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStep(s.stepIndex);
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  step === s.stepIndex
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {s.stepIndex + 1}. {s.name.replace('DHCP ', '')}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setBroadcastFlag((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
              broadcastFlag
                ? 'border-amber-400 bg-amber-50 text-amber-950'
                : 'border-emerald-300 bg-emerald-50 text-emerald-950'
            }`}
          >
            Offer/ACK Flag: {broadcastFlag ? 'Broadcast (B=1)' : 'Unicast (B=0)'}
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{activeFrame.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: DORA Sequence Ladder + Live Frame Anatomy */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 338" className="h-auto w-full select-none">
              {/* Client Endpoint Card (Top Left) */}
              <g transform="translate(18, 10)">
                <rect
                  width="180"
                  height="54"
                  rx="10"
                  fill="#0f172a"
                  stroke={step === 3 ? '#10b981' : '#4f46e5'}
                  strokeWidth="2.2"
                />
                <text x="90" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  DHCP Client (PC1)
                </text>
                <text
                  x="90"
                  y="36"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    step === 3 ? 'fill-emerald-300' : 'fill-amber-300'
                  }`}
                >
                  {step === 3 ? 'IP: 192.168.10.11 /24 ✓' : 'IP: 0.0.0.0 (Unassigned)'}
                </text>
                <text x="90" y="48" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                  MAC: 0050.56AA.1001 · UDP 68
                </text>
              </g>

              {/* Server Endpoint Card (Top Right) */}
              <g transform="translate(462, 10)">
                <rect width="180" height="54" rx="10" fill="#0f172a" stroke="#059669" strokeWidth="2.2" />
                <text x="90" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  DHCP Server (R1)
                </text>
                <text x="90" y="36" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                  IP: 192.168.10.1 /24
                </text>
                <text x="90" y="48" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                  MAC: 0011.2233.4401 · UDP 67
                </text>
              </g>

              {/* Vertical Lifelines */}
              <line x1="108" y1="64" x2="108" y2="200" stroke="#94a3b8" strokeWidth="2.4" strokeDasharray="4 4" />
              <line x1="552" y1="64" x2="552" y2="200" stroke="#94a3b8" strokeWidth="2.4" strokeDasharray="4 4" />

              {/* 4 DORA Horizontal Exchange Arrows */}
              {steps.map((s, idx) => {
                const y = 84 + idx * 32;
                const isCurrent = step === idx;
                const isPast = idx < step;
                const isC2S = s.direction === 'client-to-server';
                const strokeColor = isCurrent
                  ? s.accentHex
                  : isPast
                  ? '#64748b'
                  : '#cbd5e1';

                return (
                  <g
                    key={s.letter}
                    onClick={() => {
                      setIsPlaying(false);
                      setStep(s.stepIndex);
                    }}
                    className="cursor-pointer"
                  >
                    <line
                      x1="116"
                      y1={y}
                      x2="544"
                      y2={y}
                      stroke={strokeColor}
                      strokeWidth={isCurrent ? '4' : '2.2'}
                    />
                    {/* Arrowhead */}
                    {isC2S ? (
                      <polygon
                        points={`548,${y} 537,${y - 5.5} 537,${y + 5.5}`}
                        fill={strokeColor}
                      />
                    ) : (
                      <polygon
                        points={`112,${y} 123,${y - 5.5} 123,${y + 5.5}`}
                        fill={strokeColor}
                      />
                    )}

                    {/* Center Label Pill */}
                    <rect
                      x="206"
                      y={y - 11}
                      width="248"
                      height="22"
                      rx="6"
                      fill={isCurrent ? s.accentHex : '#f8fafc'}
                      stroke={strokeColor}
                      strokeWidth="1.4"
                    />
                    <text
                      x="330"
                      y={y + 3.5}
                      textAnchor="middle"
                      className={`font-mono text-[8.5px] font-bold ${
                        isCurrent ? 'fill-white' : 'fill-slate-900'
                      }`}
                    >
                      {s.stepIndex + 1}. {s.name} ({s.castType})
                    </text>
                  </g>
                );
              })}

              {/* LIVE PACKET / FRAME STRUCTURE INSPECTOR (Bottom) */}
              <g transform="translate(18, 210)">
                <rect
                  width="624"
                  height="118"
                  rx="12"
                  fill="#0f172a"
                  stroke={activeFrame.accentHex}
                  strokeWidth="2.2"
                />
                <text x="14" y="20" className="fill-amber-300 font-mono text-[9.5px] font-bold">
                  FRAME STRUCTURE: {activeFrame.name.toUpperCase()} ({activeFrame.castType.toUpperCase()})
                </text>
                <text x="610" y="20" textAnchor="end" className="fill-sky-300 font-mono text-[8.5px] font-bold">
                  Transaction ID (xid): 0x3903F326
                </text>

                {/* 4 Header Blocks: L2 Ethernet | L3 IPv4 | L4 UDP | DHCP Payload */}
                <g transform="translate(12, 30)">
                  {/* L2 Ethernet */}
                  <rect x="0" y="0" width="144" height="76" rx="7" fill="#1e293b" stroke="#818cf8" />
                  <text x="72" y="15" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                    L2 ETHERNET
                  </text>
                  <text x="8" y="34" className="fill-white font-mono text-[7.5px]">
                    Src: {activeFrame.srcMac.split(' ')[0]}
                  </text>
                  <text x="8" y="49" className="fill-amber-200 font-mono text-[7.5px] font-bold">
                    Dst: {activeFrame.dstMac.split(' ')[0]}
                  </text>
                  <text x="8" y="64" className="fill-slate-200 font-mono text-[7px]">
                    ({activeFrame.castType})
                  </text>

                  {/* L3 IPv4 */}
                  <rect x="150" y="0" width="136" height="76" rx="7" fill="#1e293b" stroke="#38bdf8" />
                  <text x="218" y="15" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                    L3 IPv4 HEADER
                  </text>
                  <text x="158" y="34" className="fill-white font-mono text-[7.5px]">
                    Src: {activeFrame.srcIp}
                  </text>
                  <text x="158" y="49" className="fill-amber-200 font-mono text-[7.5px] font-bold">
                    Dst: {activeFrame.dstIp}
                  </text>
                  <text x="158" y="64" className="fill-slate-200 font-mono text-[7px]">
                    Protocol: 17 (UDP)
                  </text>

                  {/* L4 UDP */}
                  <rect x="292" y="0" width="102" height="76" rx="7" fill="#1e293b" stroke="#fbbf24" />
                  <text x="343" y="15" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                    L4 UDP
                  </text>
                  <text x="300" y="34" className="fill-white font-mono text-[8px] font-bold">
                    Src Port: {activeFrame.srcPort}
                  </text>
                  <text x="300" y="49" className="fill-emerald-300 font-mono text-[8px] font-bold">
                    Dst Port: {activeFrame.dstPort}
                  </text>
                  <text x="300" y="64" className="fill-slate-200 font-mono text-[7px]">
                    {activeFrame.direction === 'client-to-server' ? 'Client → Server' : 'Server → Client'}
                  </text>

                  {/* DHCP Payload */}
                  <rect x="400" y="0" width="200" height="76" rx="7" fill="#1e293b" stroke="#34d399" />
                  <text x="500" y="15" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                    DHCP PAYLOAD (BOOTP)
                  </text>
                  <text x="408" y="32" className="fill-white font-mono text-[7.5px]">
                    yiaddr: {activeFrame.yiaddr}
                  </text>
                  <text x="408" y="46" className="fill-sky-200 font-mono text-[7.5px]">
                    siaddr: {activeFrame.siaddr}
                  </text>
                  <text x="408" y="62" className="fill-amber-200 font-mono text-[7px] font-bold">
                    {activeFrame.options.slice(0, 34)}...
                  </text>
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Interactive Verification & Deep-Dive Console */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900">
            IOS Debug Output &amp; Frame Structure Reference
          </span>
          <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'debug-dhcp', label: 'debug ip dhcp' },
                { id: 'dora-matrix', label: 'DORA Table' },
                { id: 'dhcp-fields', label: 'Payload Fields' },
                { id: 'why-bcast', label: 'Why Broadcast?' },
              ] as { id: VerifyTab; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setVerifyTab(t.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-[10.5px] font-semibold transition-all ${
                  verifyTab === t.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-[11px] text-slate-100">
          {verifyTab === 'debug-dhcp' && (
            <div className="space-y-1">
              <div className="text-slate-200">R1# debug ip dhcp server packet</div>
              <div className={step === 0 ? 'font-bold text-indigo-300' : 'text-slate-200'}>
                DHCPD: DHCPDISCOVER received from client 0100.5056.aa10.01 on interface Gi0/0.
              </div>
              <div className={step === 1 ? 'font-bold text-sky-300' : 'text-slate-200'}>
                DHCPD: Sending DHCPOFFER to client 0100.5056.aa10.01 (192.168.10.11).
              </div>
              <div className={step === 2 ? 'font-bold text-amber-300' : 'text-slate-200'}>
                DHCPD: DHCPREQUEST received from client 0100.5056.aa10.01.
              </div>
              <div className={step === 3 ? 'font-bold text-emerald-300' : 'text-slate-200'}>
                DHCPD: Sending DHCPACK to client 0100.5056.aa10.01 (192.168.10.11).
              </div>
            </div>
          )}

          {verifyTab === 'dora-matrix' && (
            <div className="space-y-1">
              <div className="text-slate-200">
                Step        Dir      Src IP         Dst IP            UDP Ports
              </div>
              <div className="text-indigo-200">
                1. Discover C → S    0.0.0.0        255.255.255.255   68 → 67
              </div>
              <div className="text-sky-300">
                2. Offer    S → C    192.168.10.1   {broadcastFlag ? '255.255.255.255' : '192.168.10.11  '}   67 → 68
              </div>
              <div className="text-amber-300">
                3. Request  C → S    0.0.0.0        255.255.255.255   68 → 67
              </div>
              <div className="text-emerald-300">
                4. ACK      S → C    192.168.10.1   {broadcastFlag ? '255.255.255.255' : '192.168.10.11  '}   67 → 68
              </div>
            </div>
          )}

          {verifyTab === 'dhcp-fields' && (
            <div className="space-y-1">
              <div className="text-emerald-300">
                • xid (Transaction ID) → Random 32-bit number matching all 4 DORA messages in one session.
              </div>
              <div className="text-sky-300">
                • yiaddr (Your IP) → IP address offered/assigned by the server (192.168.10.11).
              </div>
              <div className="text-amber-300">
                • chaddr (Client Hardware) → Client’s Layer 2 MAC address (0050.56AA.1001).
              </div>
              <div className="text-indigo-200">
                • giaddr (Gateway IP) → Populated by a DHCP Relay Agent (ip helper-address) across subnets.
              </div>
            </div>
          )}

          {verifyTab === 'why-bcast' && (
            <div className="space-y-1">
              <div className="text-amber-300">
                • Why is DHCP Request sent as a Broadcast even after receiving an Offer?
              </div>
              <div className="text-slate-100">
                Multiple DHCP servers may have sent Offers. Broadcasting the Request with Option 54 (Server ID) notifies the chosen server to commit the lease and tells all other servers to release their reserved IPs back to their pools.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            DORA Sequence
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Discover · Offer · Request · ACK
          </div>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-sky-900">
            Client → Server
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            0.0.0.0 → 255.255.255.255 (68→67)
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Key Payload Field
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            yiaddr (Offered IP) · xid (Session)
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Post-ACK Check
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Gratuitous ARP checks IP conflict
          </div>
        </div>
      </div>
    </div>
  );
}
