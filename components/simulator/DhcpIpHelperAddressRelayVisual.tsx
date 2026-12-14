'use client';

import React, { useState, useEffect, useCallback } from 'react';

type VerifyTab = 'sh-ip-int' | 'sh-binding' | 'giaddr-role' | 'udp-ports';

export default function DhcpIpHelperAddressRelayVisual() {
  const [helperEnabled, setHelperEnabled] = useState<boolean>(true);
  const [step, setStep] = useState<number>(1); // 0: Broadcast Discover, 1: Unicast Relay (giaddr), 2: Server Offer -> R1, 3: R1 -> PC1
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-ip-int');

  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1450);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const getPacketInfo = (): {
    title: string;
    srcIp: string;
    dstIp: string;
    giaddr: string;
    note: string;
    accentHex: string;
  } => {
    if (!helperEnabled && step >= 1) {
      return {
        title: 'DROPPED AT R1 Gi0/0 · ROUTERS DO NOT FORWARD BROADCASTS',
        srcIp: '0.0.0.0',
        dstIp: '255.255.255.255 (Blocked ✕)',
        giaddr: '0.0.0.0',
        note: 'Without "ip helper-address 10.1.20.100" on R1 Gi0/0, the DHCP Discover broadcast is dropped — PC1 falls back to APIPA (169.254.x.x).',
        accentHex: '#e11d48',
      };
    }

    if (step === 0) {
      return {
        title: 'STEP 0 · PC1 BROADCASTS DHCPDISCOVER ON VLAN 10',
        srcIp: '0.0.0.0',
        dstIp: '255.255.255.255 (Broadcast)',
        giaddr: '0.0.0.0 (Not Relayed Yet)',
        note: 'PC1 has no IP yet and broadcasts UDP 68 → 67 across its local subnet (192.168.10.0/24).',
        accentHex: '#4f46e5',
      };
    }

    if (step === 1) {
      return {
        title: 'STEP 1 · R1 RELAY CONVERTS BROADCAST TO UNICAST + SETS giaddr',
        srcIp: '192.168.10.1 (R1 Gi0/0)',
        dstIp: '10.1.20.100 (Central DHCP)',
        giaddr: '192.168.10.1 (Injected by R1 ✓)',
        note: 'R1 intercepts UDP 67 on Gi0/0, rewrites Dst IP to 10.1.20.100, and stamps giaddr = 192.168.10.1 so the server knows which subnet pool to use.',
        accentHex: '#d97706',
      };
    }

    if (step === 2) {
      return {
        title: 'STEP 2 · CENTRAL DHCP SERVER MATCHES giaddr → POOL VLAN10',
        srcIp: '10.1.20.100 (Central DHCP)',
        dstIp: '192.168.10.1 (R1 Gi0/0)',
        giaddr: '192.168.10.1 (Pool Match ✓)',
        note: 'Server reads giaddr (192.168.10.1), selects pool 192.168.10.0/24, and unicasts DHCPOFFER (192.168.10.11) back to R1.',
        accentHex: '#0284c7',
      };
    }

    return {
      title: 'STEP 3 · R1 DELIVERS DHCPOFFER TO PC1 ON VLAN 10',
      srcIp: '192.168.10.1',
      dstIp: '255.255.255.255 / 192.168.10.11',
      giaddr: '192.168.10.1',
      note: 'R1 forwards the Offer out Gi0/0 to PC1. Request and ACK follow the exact same relay path to complete the lease.',
      accentHex: '#059669',
    };
  };

  const pkt = getPacketInfo();
  const isBlocked = !helperEnabled && step >= 1;

  const getCaption = (): string => {
    if (!helperEnabled) {
      return 'Relay Disabled (Default Router Behavior): Routers block Layer 3 broadcasts (255.255.255.255) at every interface — PC1 cannot reach the central DHCP server on 10.1.20.100.';
    }
    if (step === 0) {
      return 'Step 0 (Local Broadcast): PC1 broadcasts DHCPDISCOVER (0.0.0.0 → 255.255.255.255) into R1’s client-facing interface Gi0/0 (192.168.10.1).';
    }
    if (step === 1) {
      return 'Step 1 (Broadcast → Unicast Relay): Because "ip helper-address 10.1.20.100" is configured on Gi0/0, R1 unicasts the Discover to 10.1.20.100 and sets giaddr = 192.168.10.1.';
    }
    if (step === 2) {
      return 'Step 2 (Server Pool Selection): Central DHCP Server inspects giaddr (192.168.10.1), picks the 192.168.10.0/24 pool, and unicasts DHCPOFFER (192.168.10.11) back to R1.';
    }
    return 'Step 3 (Client Delivery): R1 receives the Offer from 10.1.20.100 and delivers it out Gi0/0 to PC1 on VLAN 10 — completing cross-subnet DHCP leasing.';
  };

  const bannerClasses = isBlocked
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : step === 1
    ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = isBlocked
    ? 'animate-pulse bg-rose-600'
    : step === 1
    ? 'bg-amber-600'
    : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              IP Services · DHCP Relay
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DHCP Relay Agent (ip helper-address) &amp; giaddr Mechanics
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (step >= maxStep) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay Relay' : 'Trace Relay'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStep((s) => (s < maxStep ? s + 1 : 0));
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-50"
            >
              Step ({step}/{maxStep})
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

        {/* Sub-Controls: Helper-Address Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setHelperEnabled((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
              helperEnabled
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                : 'border-rose-300 bg-rose-50 text-rose-950'
            }`}
          >
            R1 Gi0/0 ip helper-address 10.1.20.100: {helperEnabled ? 'ON ✓' : 'OFF (Blocked) ✕'}
          </button>

          <span className="font-mono text-[11px] font-bold text-slate-800">
            Client Subnet: 192.168.10.0/24  →  Server Subnet: 10.1.20.0/24
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: PC1 (VLAN 10) <-> R1 Relay Agent <-> Central DHCP Server */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 272" className="h-auto w-full select-none">
              {/* Left Link: PC1 <-> R1 Gi0/0 (Client Subnet 192.168.10.0/24) */}
              <line
                x1="172"
                y1="92"
                x2="236"
                y2="92"
                stroke={
                  step === 0
                    ? '#4f46e5'
                    : step === 3 && helperEnabled
                    ? '#059669'
                    : '#94a3b8'
                }
                strokeWidth={step === 0 || (step === 3 && helperEnabled) ? '4.5' : '2.8'}
              />
              <text x="204" y="76" textAnchor="middle" className="fill-indigo-900 font-mono text-[7.5px] font-bold">
                {step === 0 ? 'BCAST →' : step === 3 && helperEnabled ? '← OFFER' : 'LAN'}
              </text>
              <text x="204" y="110" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px] font-bold">
                .10.0/24
              </text>

              {/* Right Link: R1 Gi0/1 <-> Central DHCP Server (Server Subnet 10.1.20.0/24) */}
              <line
                x1="424"
                y1="92"
                x2="488"
                y2="92"
                stroke={
                  isBlocked
                    ? '#e11d48'
                    : step === 1
                    ? '#d97706'
                    : step === 2
                    ? '#0284c7'
                    : '#94a3b8'
                }
                strokeWidth={step === 1 || step === 2 ? '4.5' : '2.8'}
                strokeDasharray={isBlocked ? '6 5' : undefined}
              />
              <text
                x="456"
                y="76"
                textAnchor="middle"
                className={`font-mono text-[7.5px] font-bold ${
                  isBlocked ? 'fill-rose-800' : 'fill-amber-900'
                }`}
              >
                {isBlocked
                  ? 'DROPPED ✕'
                  : step === 1
                  ? 'UNICAST →'
                  : step === 2
                  ? '← UNICAST'
                  : 'WAN/Core'}
              </text>
              <text x="456" y="110" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px] font-bold">
                10.1.20.0/24
              </text>

              {/* PC1 Card (Left) */}
              <g transform="translate(16, 28)">
                <rect
                  width="156"
                  height="128"
                  rx="12"
                  fill="#0f172a"
                  stroke={step === 3 && helperEnabled ? '#10b981' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="78" y="23" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  PC1 (Client)
                </text>
                <rect x="10" y="34" width="136" height="36" rx="6" fill="#1e293b" />
                <text x="78" y="49" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  VLAN 10 Host
                </text>
                <text
                  x="78"
                  y="63"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    isBlocked
                      ? 'fill-rose-300'
                      : step === 3
                      ? 'fill-emerald-300'
                      : 'fill-amber-300'
                  }`}
                >
                  {isBlocked
                    ? '169.254.x.x !'
                    : step === 3
                    ? '192.168.10.11 ✓'
                    : 'IP: 0.0.0.0'}
                </text>
                <rect x="10" y="78" width="136" height="38" rx="6" fill="#1e293b" />
                <text x="78" y="94" textAnchor="middle" className="fill-sky-300 font-mono text-[7.5px] font-bold">
                  Sends Broadcast
                </text>
                <text x="78" y="108" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                  255.255.255.255
                </text>
              </g>

              {/* R1 Relay Agent Card (Center) */}
              <g transform="translate(236, 20)">
                <rect
                  width="188"
                  height="144"
                  rx="12"
                  fill="#0f172a"
                  stroke={isBlocked ? '#e11d48' : helperEnabled ? '#d97706' : '#64748b'}
                  strokeWidth="2.5"
                />
                <text x="94" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  R1 · DHCP Relay Agent
                </text>
                <rect x="12" y="32" width="164" height="38" rx="6" fill="#1e293b" stroke="#818cf8" />
                <text x="94" y="47" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  Gi0/0 (Client-Facing):
                </text>
                <text x="94" y="61" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  192.168.10.1 /24
                </text>

                <rect
                  x="12"
                  y="78"
                  width="164"
                  height="54"
                  rx="6"
                  fill={helperEnabled ? '#78350f' : '#4c0519'}
                  stroke={helperEnabled ? '#fbbf24' : '#fb7185'}
                />
                <text x="94" y="95" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  {helperEnabled ? 'ip helper-address ON ✓' : 'NO HELPER-ADDRESS ✕'}
                </text>
                <text x="94" y="110" textAnchor="middle" className="fill-amber-200 font-mono text-[7.5px] font-bold">
                  {helperEnabled ? 'Relays → 10.1.20.100' : 'Blocks Broadcast at Gi0/0'}
                </text>
                <text x="94" y="124" textAnchor="middle" className="fill-emerald-300 font-mono text-[7.5px]">
                  {helperEnabled ? 'Stamps giaddr = .10.1' : 'Client times out'}
                </text>
              </g>

              {/* Central DHCP Server Card (Right) */}
              <g transform="translate(488, 28)">
                <rect
                  width="156"
                  height="128"
                  rx="12"
                  fill="#0f172a"
                  stroke={step === 2 && helperEnabled ? '#0284c7' : '#059669'}
                  strokeWidth="2.4"
                />
                <text x="78" y="23" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  Central DHCP
                </text>
                <rect x="10" y="34" width="136" height="36" rx="6" fill="#1e293b" />
                <text x="78" y="49" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                  10.1.20.100 /24
                </text>
                <text x="78" y="63" textAnchor="middle" className="fill-sky-300 font-mono text-[7.5px]">
                  Remote Server Subnet
                </text>
                <rect x="10" y="78" width="136" height="38" rx="6" fill="#064e3b" />
                <text x="78" y="93" textAnchor="middle" className="fill-amber-300 font-mono text-[7.5px] font-bold">
                  Pools Hosted:
                </text>
                <text x="78" y="108" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                  .10.0/24 · .20.0/24
                </text>
              </g>

              {/* LIVE PACKET & giaddr INSPECTOR (Bottom) */}
              <g transform="translate(16, 178)">
                <rect width="628" height="82" rx="11" fill="#0f172a" stroke={pkt.accentHex} strokeWidth="2" />
                <text x="14" y="20" className="fill-amber-300 font-mono text-[9px] font-bold">
                  {pkt.title}
                </text>
                <text x="14" y="40" className="fill-white font-mono text-[8.5px]">
                  L3 Header: <tspan className="fill-sky-300 font-bold">{pkt.srcIp}</tspan> →{' '}
                  <tspan className="fill-emerald-300 font-bold">{pkt.dstIp}</tspan>  |  DHCP Field:{' '}
                  <tspan className="fill-amber-200 font-bold">giaddr = {pkt.giaddr}</tspan>
                </text>
                <text x="14" y="60" className="fill-slate-200 font-mono text-[8px]">
                  {pkt.note}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced R1 Relay CLI & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS Relay Configuration */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS DHCP Relay Configuration (R1)</span>
            <span className="text-emerald-300">Client-Facing Interface</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">
              ! Configure ip helper-address on the interface FACING the clients
            </div>
            <div className="text-indigo-300">R1(conf)# interface GigabitEthernet0/0</div>
            <div className="text-slate-100">R1(conf-if)# ip address 192.168.10.1 255.255.255.0</div>
            <div
              className={
                helperEnabled
                  ? 'font-bold text-emerald-300'
                  : 'font-bold text-rose-300 line-through'
              }
            >
              R1(conf-if)# ip helper-address 10.1.20.100
            </div>
            <div className="text-slate-100">R1(conf-if)# no shutdown</div>

            <div className="pt-1.5 text-amber-300">
              ! On an MLS, apply ip helper-address on the client VLAN SVI:
            </div>
            <div className="text-sky-300">MLS1(conf)# interface Vlan10</div>
            <div className="text-sky-300">MLS1(conf-if)# ip helper-address 10.1.20.100</div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Relay Details
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-ip-int', label: 'ip int Gi0/0' },
                  { id: 'sh-binding', label: 'dhcp binding' },
                  { id: 'giaddr-role', label: 'giaddr Role' },
                  { id: 'udp-ports', label: '8 UDP Ports' },
                ] as { id: VerifyTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setVerifyTab(t.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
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

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-100">
            {verifyTab === 'sh-ip-int' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">R1# show ip interface GigabitEthernet0/0</div>
                <div className="text-sky-300">Internet address is 192.168.10.1/24</div>
                <div className={helperEnabled ? 'font-bold text-emerald-300' : 'font-bold text-rose-300'}>
                  Helper address is {helperEnabled ? '10.1.20.100' : 'not set'}
                </div>
              </div>
            )}

            {verifyTab === 'sh-binding' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">Central-DHCP# show ip dhcp binding</div>
                {helperEnabled ? (
                  <div className="font-bold text-emerald-300">
                    192.168.10.11    0100.5056.aa10.01   24 hours   Automatic (Relayed via .10.1)
                  </div>
                ) : (
                  <div className="text-rose-300">
                    ! No binding for VLAN 10 — Discover never reached 10.1.20.100.
                  </div>
                )}
              </div>
            )}

            {verifyTab === 'giaddr-role' && (
              <div className="space-y-1">
                <div className="text-amber-300">
                  • giaddr (Gateway IP Address) is stamped by R1 with Gi0/0&apos;s IP (192.168.10.1).
                </div>
                <div className="text-emerald-300">
                  • The central DHCP server uses giaddr to match the correct subnet pool (192.168.10.0/24) and route the Offer back to R1.
                </div>
              </div>
            )}

            {verifyTab === 'udp-ports' && (
              <div className="space-y-1">
                <div className="text-sky-300">
                  • By default, ip helper-address forwards 8 UDP broadcast ports:
                </div>
                <div className="text-emerald-300">
                  TFTP (69), DNS (53), Time (37), NetBIOS (137, 138), BOOTP/DHCP (67, 68), TACACS (49).
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Where to Apply
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Client-facing interface / SVI
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            IOS Command
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            ip helper-address &lt;server-ip&gt;
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Pool Matching
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            giaddr = Relay Interface IP
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Packet Conversion
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Broadcast → Unicast to Server
          </div>
        </div>
      </div>
    </div>
  );
}
