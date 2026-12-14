'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ClientVlanKey = 'vlan10' | 'vlan20';
type VerifyTab = 'sh-ip-int' | 'sh-run-int' | 'udp-forwards' | 'troubleshoot';

interface ClientSubnetSpec {
  id: ClientVlanKey;
  vlanLabel: string;
  sviName: string;
  giaddr: string;
  subnet: string;
  poolName: string;
  leasedIp: string;
}

const CLIENT_SUBNETS: Record<ClientVlanKey, ClientSubnetSpec> = {
  vlan10: {
    id: 'vlan10',
    vlanLabel: 'VLAN 10 (HR)',
    sviName: 'Vlan10',
    giaddr: '192.168.10.1',
    subnet: '192.168.10.0/24',
    poolName: 'POOL_VLAN10',
    leasedIp: '192.168.10.25',
  },
  vlan20: {
    id: 'vlan20',
    vlanLabel: 'VLAN 20 (IT)',
    sviName: 'Vlan20',
    giaddr: '192.168.20.1',
    subnet: '192.168.20.0/24',
    poolName: 'POOL_VLAN20',
    leasedIp: '192.168.20.25',
  },
};

const DHCP_SERVER_IP = '192.168.50.100';
const SERVER_GATEWAY_IP = '192.168.50.1';

const DEFAULT_UDP_PORTS = [
  { port: 'UDP 67 / 68', service: 'BOOTP / DHCP Server & Client' },
  { port: 'UDP 53', service: 'DNS' },
  { port: 'UDP 69', service: 'TFTP' },
  { port: 'UDP 37', service: 'Time' },
  { port: 'UDP 49', service: 'TACACS' },
  { port: 'UDP 137 / 138', service: 'NetBIOS Name & Datagram' },
];

export default function DhcpRelayAgentHelperAddressVisual() {
  const [helperEnabled, setHelperEnabled] = useState<boolean>(true);
  const [vlanKey, setVlanKey] = useState<ClientVlanKey>('vlan10');
  const [step, setStep] = useState<number>(1); // 0: Broadcast Discover, 1: Relay Rewrite / Drop, 2: Server GIADDR Lookup & Unicast Offer, 3: Client Delivery
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-ip-int');

  const subnet = CLIENT_SUBNETS[vlanKey];
  const maxStep = helperEnabled ? 3 : 1;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleToggleHelper = () => {
    setHelperEnabled((prev) => {
      const next = !prev;
      setStep(1);
      setIsPlaying(false);
      return next;
    });
  };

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
  }, [isPlaying, maxStep]);

  const isDropped = !helperEnabled && step >= 1;
  const isDelivered = helperEnabled && step === 3;

  const getHeaderFields = (): {
    stageTitle: string;
    castType: string;
    srcIp: string;
    dstIp: string;
    udpPorts: string;
    giaddr: string;
    accentHex: string;
  } => {
    if (step === 0) {
      return {
        stageTitle: 'STEP 0 · CLIENT → RELAY (LOCAL BROADCAST)',
        castType: 'L2 & L3 BROADCAST',
        srcIp: '0.0.0.0',
        dstIp: '255.255.255.255',
        udpPorts: 'UDP 68 → 67',
        giaddr: '0.0.0.0 (Empty)',
        accentHex: '#4f46e5',
      };
    }

    if (!helperEnabled) {
      return {
        stageTitle: 'STEP 1 · DROPPED AT ROUTER / MLS BOUNDARY',
        castType: 'BROADCAST BLOCKED ✕',
        srcIp: '0.0.0.0',
        dstIp: '255.255.255.255 (Dropped)',
        udpPorts: 'UDP 68 → 67',
        giaddr: 'N/A (No Relay)',
        accentHex: '#e11d48',
      };
    }

    if (step === 1) {
      return {
        stageTitle: 'STEP 1 · RELAY → CENTRAL DHCP SERVER (UNICAST)',
        castType: 'L3 UNICAST RELAY ✓',
        srcIp: subnet.giaddr,
        dstIp: DHCP_SERVER_IP,
        udpPorts: 'UDP 67 → 67',
        giaddr: `${subnet.giaddr} (Stamped!)`,
        accentHex: '#d97706',
      };
    }

    if (step === 2) {
      return {
        stageTitle: 'STEP 2 · DHCP SERVER → RELAY (UNICAST OFFER)',
        castType: 'L3 UNICAST REPLY ✓',
        srcIp: DHCP_SERVER_IP,
        dstIp: subnet.giaddr,
        udpPorts: 'UDP 67 → 67',
        giaddr: `${subnet.giaddr} → ${subnet.poolName}`,
        accentHex: '#059669',
      };
    }

    return {
      stageTitle: 'STEP 3 · RELAY → CLIENT (OFFER / ACK DELIVERED)',
      castType: 'LOCAL DELIVERY ✓',
      srcIp: subnet.giaddr,
      dstIp: '255.255.255.255',
      udpPorts: 'UDP 67 → 68',
      giaddr: `${subnet.leasedIp} Leased ✓`,
      accentHex: '#059669',
    };
  };

  const hdr = getHeaderFields();

  const getCaption = (): string => {
    if (step === 0) {
      return `Step 0 (Broadcast Discover): PC1 in ${subnet.vlanLabel} sends a DHCP Discover broadcast (255.255.255.255) to find a DHCP server—routers block broadcasts by default.`;
    }

    if (!helperEnabled) {
      return `Broadcast Dropped (No ip helper-address): L3 boundary on ${subnet.sviName} (${subnet.giaddr}) discards 255.255.255.255—the central DHCP server (${DHCP_SERVER_IP}) never sees the request.`;
    }

    if (step === 1) {
      return `Step 1 (Broadcast → Unicast + GIADDR): "ip helper-address ${DHCP_SERVER_IP}" on client-facing ${subnet.sviName} converts the broadcast into a unicast packet and sets GIADDR = ${subnet.giaddr}.`;
    }

    if (step === 2) {
      return `Step 2 (Pool Selection via GIADDR): Central DHCP Server (${DHCP_SERVER_IP}) inspects GIADDR (${subnet.giaddr}), matches ${subnet.poolName} (${subnet.subnet}), and unicasts an Offer back to ${subnet.giaddr}.`;
    }

    return `Step 3 (Relayed to Client): Router/MLS forwards the Offer out ${subnet.sviName} to PC1—completing DORA so PC1 leases ${subnet.leasedIp} from a remote subnet.`;
  };

  const bannerClasses = isDropped
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : step === 1 && helperEnabled
    ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = isDropped
    ? 'animate-pulse bg-rose-600'
    : step === 1 && helperEnabled
    ? 'bg-amber-600'
    : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              DHCP · Relay Agent
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DHCP Relay Agent (ip helper-address) &amp; GIADDR Across Subnets
            </h3>
          </div>

          {/* Helper-Address On/Off Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                if (!helperEnabled) handleToggleHelper();
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                helperEnabled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              ip helper-address ON ✓
            </button>
            <button
              type="button"
              onClick={() => {
                if (helperEnabled) handleToggleHelper();
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !helperEnabled
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              No Helper (Blocked) ✕
            </button>
          </div>
        </div>

        {/* Sub-Controls: Client VLAN Picker + Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-800">Client Subnet:</span>
            {(['vlan10', 'vlan20'] as ClientVlanKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setVlanKey(key);
                  setIsPlaying(false);
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  vlanKey === key
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                {CLIENT_SUBNETS[key].vlanLabel}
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

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClasses}`} />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Client Subnet -> Router/MLS Relay -> Central DHCP Server + Live GIADDR Header */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 284" className="h-auto w-full select-none">
              {/* Segment 1 Wire: PC1 <-> Router/MLS (Client Subnet) */}
              <line
                x1="146"
                y1="74"
                x2="236"
                y2="74"
                stroke={
                  step === 0
                    ? '#4f46e5'
                    : isDelivered
                    ? '#059669'
                    : isDropped
                    ? '#e11d48'
                    : '#64748b'
                }
                strokeWidth={step === 0 || isDelivered ? '4.5' : '3'}
              />
              <text x="191" y="58" textAnchor="middle" className="fill-slate-900 font-mono text-[8px] font-bold">
                {step === 0
                  ? 'BCAST →'
                  : isDelivered
                  ? '← OFFER/ACK'
                  : subnet.vlanLabel.split(' ')[0] + ' ' + subnet.vlanLabel.split(' ')[1]}
              </text>
              <text x="191" y="92" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px] font-semibold">
                {subnet.subnet}
              </text>

              {/* Segment 2 Wire: Router/MLS <-> Central DHCP Server (Server Subnet) */}
              <line
                x1="414"
                y1="74"
                x2="504"
                y2="74"
                stroke={
                  !helperEnabled
                    ? '#e11d48'
                    : step === 1
                    ? '#d97706'
                    : step === 2
                    ? '#059669'
                    : '#94a3b8'
                }
                strokeWidth={helperEnabled && (step === 1 || step === 2) ? '4.5' : '2.8'}
                strokeDasharray={!helperEnabled ? '6 5' : undefined}
              />
              <text
                x="459"
                y="58"
                textAnchor="middle"
                className={`font-mono text-[8px] font-bold ${
                  !helperEnabled
                    ? 'fill-rose-800'
                    : step === 1
                    ? 'fill-amber-900'
                    : step === 2
                    ? 'fill-emerald-900'
                    : 'fill-slate-800'
                }`}
              >
                {!helperEnabled
                  ? 'BLOCKED ✕'
                  : step === 1
                  ? 'UNICAST →'
                  : step === 2
                  ? '← UNICAST'
                  : 'Routed L3'}
              </text>
              <text x="459" y="92" textAnchor="middle" className="fill-slate-800 font-mono text-[7.5px] font-semibold">
                192.168.50.0/24
              </text>

              {/* PC1 Client Card (Left) */}
              <g transform="translate(16, 20)">
                <rect
                  width="130"
                  height="112"
                  rx="12"
                  fill="#0f172a"
                  stroke={isDelivered ? '#059669' : isDropped ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="65" y="23" textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">
                  Client PC1
                </text>
                <text x="65" y="39" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-bold">
                  {subnet.vlanLabel}
                </text>
                <rect
                  x="10"
                  y="48"
                  width="110"
                  height="34"
                  rx="6"
                  fill={isDelivered ? '#065f46' : isDropped ? '#4c0519' : '#1e293b'}
                />
                <text x="65" y="63" textAnchor="middle" className="fill-slate-100 font-mono text-[7.5px]">
                  Client IP Status:
                </text>
                <text
                  x="65"
                  y="76"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    isDelivered
                      ? 'fill-emerald-300'
                      : isDropped
                      ? 'fill-rose-300'
                      : 'fill-amber-300'
                  }`}
                >
                  {isDelivered
                    ? `${subnet.leasedIp} ✓`
                    : isDropped
                    ? 'APIPA 169.254.x.x'
                    : '0.0.0.0 (Booting)'}
                </text>
                <text x="65" y="100" textAnchor="middle" className="fill-slate-100 font-mono text-[7.5px]">
                  Broadcasts Discover
                </text>
              </g>

              {/* Router / MLS Relay Agent Card (Center) */}
              <g transform="translate(236, 14)">
                <rect
                  width="178"
                  height="124"
                  rx="12"
                  fill="#0f172a"
                  stroke={isDropped ? '#e11d48' : helperEnabled ? '#d97706' : '#64748b'}
                  strokeWidth="2.6"
                />
                <text x="89" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  R1 / MLS (Relay Agent)
                </text>

                {/* Client-Facing Interface Highlight */}
                <rect
                  x="10"
                  y="31"
                  width="158"
                  height="42"
                  rx="7"
                  fill={helperEnabled ? '#78350f' : '#4c0519'}
                  stroke={helperEnabled ? '#fbbf24' : '#fb7185'}
                  strokeWidth="1.5"
                />
                <text x="89" y="45" textAnchor="middle" className="fill-amber-200 font-mono text-[8px] font-bold">
                  Client-Facing: {subnet.sviName} ({subnet.giaddr})
                </text>
                <text x="89" y="61" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {helperEnabled
                    ? `ip helper-address ${DHCP_SERVER_IP}`
                    : 'NO HELPER — DROPS BCAST ✕'}
                </text>

                {/* Server-Facing Interface */}
                <rect x="10" y="81" width="158" height="32" rx="6" fill="#1e293b" />
                <text x="89" y="95" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  Server-Facing: Vlan50 ({SERVER_GATEWAY_IP})
                </text>
                <text x="89" y="107" textAnchor="middle" className="fill-slate-100 font-mono text-[7.5px]">
                  {helperEnabled
                    ? `Stamps GIADDR = ${subnet.giaddr}`
                    : 'Broadcasts never cross L3'}
                </text>
              </g>

              {/* Central DHCP Server Card (Right) */}
              <g transform="translate(504, 14)" opacity={helperEnabled ? 1 : 0.45}>
                <rect
                  width="140"
                  height="124"
                  rx="12"
                  fill="#0f172a"
                  stroke={helperEnabled && step >= 2 ? '#059669' : '#4f46e5'}
                  strokeWidth="2.4"
                />
                <text x="70" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  Central DHCP
                </text>
                <text x="70" y="36" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                  {DHCP_SERVER_IP}
                </text>

                {/* Two Scopes Inside Server: Highlight Matched Scope */}
                {(['vlan10', 'vlan20'] as ClientVlanKey[]).map((key, idx) => {
                  const sc = CLIENT_SUBNETS[key];
                  const matched = helperEnabled && step >= 2 && key === vlanKey;
                  return (
                    <g key={key} transform={`translate(10, ${46 + idx * 36})`}>
                      <rect
                        width="120"
                        height="30"
                        rx="6"
                        fill={matched ? '#065f46' : '#1e293b'}
                        stroke={matched ? '#34d399' : '#475569'}
                        strokeWidth={matched ? '1.8' : '1.1'}
                      />
                      <text x="60" y="13" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                        {sc.poolName} {matched ? '✓' : ''}
                      </text>
                      <text x="60" y="24.5" textAnchor="middle" className="fill-indigo-200 font-mono text-[7.5px]">
                        {sc.subnet}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* LIVE PACKET REWRITE & GIADDR INSPECTOR PANEL */}
              <g transform="translate(16, 152)">
                <rect width="628" height="120" rx="12" fill="#0f172a" stroke={hdr.accentHex} strokeWidth="2" />
                <text x="16" y="22" className="fill-white font-mono text-[9.5px] font-bold">
                  {hdr.stageTitle}
                </text>
                <text x="612" y="22" textAnchor="end" className="fill-amber-300 font-mono text-[9px] font-bold">
                  {hdr.castType}
                </text>

                <g transform="translate(14, 34)">
                  {/* Source IP */}
                  <rect x="0" y="0" width="138" height="72" rx="8" fill="#1e293b" stroke="#475569" />
                  <text x="69" y="18" textAnchor="middle" className="fill-sky-300 font-mono text-[8.5px] font-bold">
                    SOURCE IP (L3)
                  </text>
                  <text x="69" y="42" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                    {hdr.srcIp}
                  </text>
                  <text x="69" y="60" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                    {step === 1 && helperEnabled ? 'Relay SVI IP' : step === 2 ? 'DHCP Server' : 'Originator'}
                  </text>

                  {/* Destination IP */}
                  <rect x="146" y="0" width="154" height="72" rx="8" fill="#1e293b" stroke="#475569" />
                  <text x="223" y="18" textAnchor="middle" className="fill-sky-300 font-mono text-[8.5px] font-bold">
                    DESTINATION IP (L3)
                  </text>
                  <text
                    x="223"
                    y="42"
                    textAnchor="middle"
                    className={`font-mono text-[10px] font-bold ${
                      isDropped ? 'fill-rose-300' : 'fill-emerald-300'
                    }`}
                  >
                    {hdr.dstIp}
                  </text>
                  <text x="223" y="60" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                    {step === 1 && helperEnabled
                      ? 'Unicast to Helper IP'
                      : step === 2
                      ? 'Unicast back to GIADDR'
                      : 'Broadcast / Local'}
                  </text>

                  {/* UDP Ports */}
                  <rect x="308" y="0" width="106" height="72" rx="8" fill="#1e293b" stroke="#475569" />
                  <text x="361" y="18" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                    UDP PORTS
                  </text>
                  <text x="361" y="42" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                    {hdr.udpPorts}
                  </text>
                  <text x="361" y="60" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                    Relay uses 67↔67
                  </text>

                  {/* GIADDR Field (The Star of DHCP Relay!) */}
                  <rect
                    x="422"
                    y="0"
                    width="178"
                    height="72"
                    rx="8"
                    fill={helperEnabled && step >= 1 ? '#78350f' : '#1e293b'}
                    stroke={helperEnabled && step >= 1 ? '#fbbf24' : '#64748b'}
                    strokeWidth={helperEnabled && step >= 1 ? '2' : '1.2'}
                  />
                  <text x="511" y="18" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                    DHCP GIADDR FIELD
                  </text>
                  <text x="511" y="42" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                    {hdr.giaddr}
                  </text>
                  <text x="511" y="60" textAnchor="middle" className="fill-amber-100 font-mono text-[7.5px] font-semibold">
                    Tells Server Which Scope to Use
                  </text>
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Configuration CLI & Interactive Verification Panel */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS Relay Config */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Cisco IOS DHCP Relay Configuration</span>
            <span className="text-amber-300">Apply on Client-Facing Intf!</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">
              ! Configure on the interface receiving client broadcasts ({subnet.sviName})
            </div>
            <div className="text-indigo-300">(conf)# interface {subnet.sviName}</div>
            <div>(conf-if)# ip address {subnet.giaddr} 255.255.255.0</div>
            <div
              className={
                helperEnabled
                  ? 'font-bold text-emerald-300'
                  : 'font-bold text-rose-300 line-through'
              }
            >
              (conf-if)# ip helper-address {DHCP_SERVER_IP}
            </div>
            <div className="text-sky-300">
              ! Redundancy: add a 2nd line for a backup DHCP server if needed
            </div>
            <div className="text-slate-200">(conf-if)# no shutdown</div>
            <div className="text-slate-200">(conf-if)# exit</div>
            <div className="pt-1 text-rose-300">
              ! Common Mistake: Do NOT put ip helper-address on Vlan50 (server-facing)
            </div>
          </div>
        </div>

        {/* Verification & Protocol Details Switcher */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Details
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-ip-int', label: 'sh ip int' },
                  { id: 'sh-run-int', label: 'sh run int' },
                  { id: 'udp-forwards', label: '8 Default UDP' },
                  { id: 'troubleshoot', label: 'Checklist' },
                ] as { id: VerifyTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVerifyTab(tab.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                    verifyTab === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-100">
            {verifyTab === 'sh-ip-int' && (
              <div className="space-y-1">
                <div className="text-slate-200">R1# show ip interface {subnet.sviName}</div>
                <div>{subnet.sviName} is up, line protocol is up</div>
                <div>  Internet address is {subnet.giaddr}/24</div>
                <div className={helperEnabled ? 'font-bold text-emerald-300' : 'font-bold text-rose-300'}>
                  {'  '}Helper address is {helperEnabled ? DHCP_SERVER_IP : 'not set'}
                </div>
                <div className="text-sky-300">  Directed broadcast forwarding is disabled</div>
              </div>
            )}

            {verifyTab === 'sh-run-int' && (
              <div className="space-y-0.5">
                <div className="text-slate-200">R1# show running-config interface {subnet.sviName}</div>
                <div className="text-indigo-300">interface {subnet.sviName}</div>
                <div> ip address {subnet.giaddr} 255.255.255.0</div>
                {helperEnabled ? (
                  <div className="font-bold text-emerald-300">
                    {' '}ip helper-address {DHCP_SERVER_IP}
                  </div>
                ) : (
                  <div className="text-rose-300"> ! Missing ip helper-address</div>
                )}
              </div>
            )}

            {verifyTab === 'udp-forwards' && (
              <div className="space-y-1">
                <div className="text-amber-300">
                  ! Cisco IOS ip helper-address forwards 8 UDP services by default:
                </div>
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {DEFAULT_UDP_PORTS.map((u) => (
                    <div key={u.port} className="text-slate-100">
                      <span className="font-bold text-emerald-300">{u.port}</span> · {u.service}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {verifyTab === 'troubleshoot' && (
              <div className="space-y-1">
                <div className="text-emerald-300">1. Helper set on CLIENT-facing interface ({subnet.sviName})?</div>
                <div className="text-sky-300">2. L3 reachability from {subnet.giaddr} to {DHCP_SERVER_IP} (and return route)?</div>
                <div className="text-amber-300">3. Central DHCP Server has matching scope ({subnet.poolName})?</div>
                <div className="text-indigo-200">4. No ACL blocking UDP 67/68 between relay and server?</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Where to Configure
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Client-facing SVI / router interface
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Packet Rewrite
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Broadcast → Unicast to DHCP Server
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            GIADDR Field
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Selects matching subnet pool on server
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            IOS Command
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            ip helper-address &lt;server-ip&gt;
          </div>
        </div>
      </div>
    </div>
  );
}
