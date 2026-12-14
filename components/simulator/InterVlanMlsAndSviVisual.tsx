'use client';

import React, { useState, useEffect, useCallback } from 'react';

type VerifyTab = 'sh-ip-int-br' | 'sh-ip-route' | 'svi-rules' | 'mls-vs-roas';

export default function InterVlanMlsAndSviVisual() {
  const [step, setStep] = useState<number>(1); // 0: PC1 -> MLS, 1: Internal ASIC SVI10 -> SVI20, 2: MLS -> PC2
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [ipRoutingOn, setIpRoutingOn] = useState<boolean>(true);
  const [vlan20Active, setVlan20Active] = useState<boolean>(true);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-ip-int-br');

  const maxStep = 2;
  const isBroken = !ipRoutingOn || !vlan20Active;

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
    }, 1400);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const getFrameState = (): {
    title: string;
    srcMac: string;
    dstMac: string;
    srcIp: string;
    dstIp: string;
    engineNote: string;
    accentHex: string;
  } => {
    if (!ipRoutingOn) {
      return {
        title: 'DROPPED · "ip routing" IS DISABLED ON MLS',
        srcMac: 'AA:10:01 (PC1)',
        dstMac: '00:11:22:ML:10 (SVI 10)',
        srcIp: '192.168.10.11',
        dstIp: '192.168.20.22',
        engineNote: 'MLS acts as L2-only switch — cannot route between Vlan10 and Vlan20 ✕',
        accentHex: '#e11d48',
      };
    }

    if (!vlan20Active && step >= 1) {
      return {
        title: 'DROPPED · INTERFACE VLAN 20 IS DOWN/DOWN',
        srcMac: 'AA:10:01 (PC1)',
        dstMac: '00:11:22:ML:10 (SVI 10)',
        srcIp: '192.168.10.11',
        dstIp: '192.168.20.22',
        engineNote: 'SVI Vlan20 requires VLAN 20 in DB + an active forwarding port ✕',
        accentHex: '#e11d48',
      };
    }

    if (step === 0) {
      return {
        title: 'STEP 0 · PC1 → MLS Fa0/1 (ACCESS VLAN 10)',
        srcMac: 'AA:10:01 (PC1)',
        dstMac: '00:11:22:ML:10 (SVI 10 GW)',
        srcIp: '192.168.10.11',
        dstIp: '192.168.20.22',
        engineNote: 'Untagged frame enters MLS Fa0/1 addressed to Default Gateway (SVI 10)',
        accentHex: '#4f46e5',
      };
    }

    if (step === 1) {
      return {
        title: 'STEP 1 · INTERNAL HARDWARE ASIC ROUTING (SVI 10 → SVI 20)',
        srcMac: '00:11:22:ML:20 (Rewritten)',
        dstMac: 'BB:20:02 (PC2 · Rewritten)',
        srcIp: '192.168.10.11 (Unchanged)',
        dstIp: '192.168.20.22 (Unchanged)',
        engineNote: 'Wire-speed CEF lookup inside MLS backplane — no external trunk needed ✓',
        accentHex: '#d97706',
      };
    }

    return {
      title: 'STEP 2 · MLS Fa0/2 → PC2 (ACCESS VLAN 20)',
      srcMac: '00:11:22:ML:20 (SVI 20)',
      dstMac: 'BB:20:02 (PC2)',
      srcIp: '192.168.10.11',
      dstIp: '192.168.20.22',
      engineNote: 'Delivered untagged out Fa0/2 to PC2 at full wire speed ✓',
      accentHex: '#059669',
    };
  };

  const frame = getFrameState();

  const getCaption = (): string => {
    if (!ipRoutingOn) {
      return 'Missing "ip routing" Trap: Cisco Catalyst multilayer switches often disable L3 routing by default — without global "ip routing", SVIs only serve management and cannot route between VLANs.';
    }
    if (!vlan20Active) {
      return 'SVI Down/Down Trap: Interface Vlan20 stays down unless VLAN 20 exists in the VLAN database, is not shut down, and has at least one active access or trunk port in STP Forwarding state.';
    }
    if (step === 0) {
      return 'Step 0 (Ingress): PC1 (192.168.10.11) sends its frame to Default Gateway 192.168.10.1, which is the virtual SVI interface Vlan10 inside the Multilayer Switch.';
    }
    if (step === 1) {
      return 'Step 1 (Internal ASIC Routing): MLS routes the packet internally from SVI Vlan10 to SVI Vlan20 using hardware CEF tables, rewriting L2 MACs at wire speed with zero external trunk bottleneck.';
    }
    return 'Step 2 (Egress): MLS forwards the rewritten frame directly out access port Fa0/2 to PC2 (192.168.20.22) in VLAN 20.';
  };

  const bannerClasses = isBroken
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : step === 1
    ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = isBroken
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
              Inter-VLAN Routing · MLS &amp; SVI
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Multilayer Switch (MLS) &amp; Switched Virtual Interfaces (SVIs)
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay Flow' : 'Trace Packet'}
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

        {/* Fault Injection Toggles */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIpRoutingOn((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                ipRoutingOn
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              ip routing: {ipRoutingOn ? 'ENABLED ✓' : 'DISABLED (L2 Only) ✕'}
            </button>

            <button
              type="button"
              onClick={() => setVlan20Active((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                vlan20Active
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-950'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              VLAN 20 / Fa0/2: {vlan20Active ? 'UP (SVI 20 Up/Up) ✓' : 'DOWN (SVI 20 Down) ✕'}
            </button>
          </div>

          <span className="font-mono text-[11px] font-bold text-slate-800">
            Internal ASIC Routing · No External Router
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

      {/* Main Visual Stage: Single MLS Chassis (SVI 10 <-> Internal ASIC <-> SVI 20) + PC1 & PC2 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 318" className="h-auto w-full select-none">
              {/* MLS Multilayer Switch Chassis (Top/Center) */}
              <g transform="translate(36, 12)">
                <rect
                  width="588"
                  height="150"
                  rx="14"
                  fill="#0f172a"
                  stroke={isBroken ? '#e11d48' : step === 1 ? '#d97706' : '#059669'}
                  strokeWidth="2.6"
                />
                <text x="18" y="23" className="fill-white font-mono text-[11px] font-bold">
                  MLS1 · Layer 3 Multilayer Switch (Hardware ASIC / CEF)
                </text>
                <rect
                  x="410"
                  y="9"
                  width="162"
                  height="22"
                  rx="6"
                  fill={ipRoutingOn ? '#065f46' : '#9f1239'}
                />
                <text x="491" y="23.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {ipRoutingOn ? 'ip routing: ACTIVE ✓' : 'ip routing: OFF ✕'}
                </text>

                {/* Internal L3 Routing Arrow between SVI 10 and SVI 20 */}
                <line
                  x1="210"
                  y1="72"
                  x2="378"
                  y2="72"
                  stroke={isBroken ? '#e11d48' : step === 1 ? '#fbbf24' : '#34d399'}
                  strokeWidth="4.5"
                  strokeDasharray={isBroken ? '6 5' : undefined}
                />
                <rect
                  x="232"
                  y="52"
                  width="124"
                  height="40"
                  rx="8"
                  fill={isBroken ? '#4c0519' : step === 1 ? '#78350f' : '#1e293b'}
                  stroke={isBroken ? '#fb7185' : '#fbbf24'}
                  strokeWidth="1.5"
                />
                <text x="294" y="68" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  {isBroken ? 'ROUTING BLOCKED ✕' : 'INTERNAL CEF →'}
                </text>
                <text x="294" y="82" textAnchor="middle" className="fill-white font-mono text-[7.5px]">
                  {isBroken ? 'Check ip routing/SVI' : 'Wire-Speed Backplane'}
                </text>

                {/* SVI Vlan10 Box (Inside MLS Left) */}
                <g transform="translate(18, 42)">
                  <rect
                    width="192"
                    height="62"
                    rx="8"
                    fill={step === 0 || step === 1 ? '#312e81' : '#1e293b'}
                    stroke="#818cf8"
                    strokeWidth="1.8"
                  />
                  <text x="96" y="18" textAnchor="middle" className="fill-indigo-200 font-mono text-[9px] font-bold">
                    interface Vlan10 (SVI)
                  </text>
                  <text x="96" y="35" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    192.168.10.1 /24
                  </text>
                  <text x="96" y="51" textAnchor="middle" className="fill-emerald-300 font-mono text-[7.5px] font-bold">
                    Status: up / up ✓
                  </text>
                </g>

                {/* SVI Vlan20 Box (Inside MLS Right) */}
                <g transform="translate(378, 42)">
                  <rect
                    width="192"
                    height="62"
                    rx="8"
                    fill={
                      !vlan20Active
                        ? '#4c0519'
                        : step === 1 || step === 2
                        ? '#065f46'
                        : '#1e293b'
                    }
                    stroke={!vlan20Active ? '#fb7185' : '#34d399'}
                    strokeWidth="1.8"
                  />
                  <text x="96" y="18" textAnchor="middle" className="fill-emerald-200 font-mono text-[9px] font-bold">
                    interface Vlan20 (SVI)
                  </text>
                  <text x="96" y="35" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    192.168.20.1 /24
                  </text>
                  <text
                    x="96"
                    y="51"
                    textAnchor="middle"
                    className={`font-mono text-[7.5px] font-bold ${
                      vlan20Active ? 'fill-emerald-300' : 'fill-rose-300'
                    }`}
                  >
                    {vlan20Active ? 'Status: up / up ✓' : 'Status: down / down ✕'}
                  </text>
                </g>

                {/* Bottom Ports Bar inside MLS */}
                <rect x="18" y="114" width="192" height="24" rx="5" fill="#1e293b" />
                <text x="114" y="129.5" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
                  Fa0/1 · Access VLAN 10 (L2)
                </text>

                <rect x="222" y="114" width="144" height="24" rx="5" fill="#1e293b" />
                <text x="294" y="129.5" textAnchor="middle" className="fill-amber-200 font-mono text-[7.5px] font-bold">
                  Gi0/1 · Routed (no switchport)
                </text>

                <rect x="378" y="114" width="192" height="24" rx="5" fill="#1e293b" />
                <text
                  x="474"
                  y="129.5"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    vlan20Active ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  Fa0/2 · Access VLAN 20 ({vlan20Active ? 'UP' : 'DOWN'})
                </text>
              </g>

              {/* Access Wires: MLS <-> PC1 and MLS <-> PC2 */}
              <line
                x1="150"
                y1="162"
                x2="150"
                y2="196"
                stroke={step === 0 ? '#4f46e5' : '#94a3b8'}
                strokeWidth={step === 0 ? '4.5' : '3'}
              />
              <line
                x1="510"
                y1="162"
                x2="510"
                y2="196"
                stroke={
                  !vlan20Active
                    ? '#e11d48'
                    : step === 2 && !isBroken
                    ? '#059669'
                    : '#94a3b8'
                }
                strokeWidth={step === 2 && !isBroken ? '4.5' : '3'}
                strokeDasharray={!vlan20Active ? '5 4' : undefined}
              />

              {/* PC1 Card (Bottom Left) */}
              <g transform="translate(36, 196)">
                <rect
                  width="228"
                  height="48"
                  rx="9"
                  fill={step === 0 ? '#eef2ff' : '#f8fafc'}
                  stroke={step === 0 ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={step === 0 ? '2.2' : '1.4'}
                />
                <text x="114" y="19" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  PC1 · VLAN 10 (Fa0/1)
                </text>
                <text x="114" y="36" textAnchor="middle" className="fill-indigo-900 font-mono text-[8.5px] font-bold">
                  192.168.10.11 · GW: 192.168.10.1
                </text>
              </g>

              {/* PC2 Card (Bottom Right) */}
              <g transform="translate(396, 196)">
                <rect
                  width="228"
                  height="48"
                  rx="9"
                  fill={
                    !vlan20Active
                      ? '#fff1f2'
                      : step === 2 && !isBroken
                      ? '#ecfdf5'
                      : '#f8fafc'
                  }
                  stroke={
                    !vlan20Active
                      ? '#e11d48'
                      : step === 2 && !isBroken
                      ? '#059669'
                      : '#cbd5e1'
                  }
                  strokeWidth={step === 2 || !vlan20Active ? '2.2' : '1.4'}
                />
                <text x="114" y="19" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  PC2 · VLAN 20 (Fa0/2)
                </text>
                <text
                  x="114"
                  y="36"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    vlan20Active ? 'fill-emerald-900' : 'fill-rose-800'
                  }`}
                >
                  192.168.20.22 · GW: 192.168.20.1
                </text>
              </g>

              {/* LIVE L2 / L3 PACKET INSPECTOR (Bottom) */}
              <g transform="translate(36, 254)">
                <rect width="588" height="56" rx="10" fill="#0f172a" stroke={frame.accentHex} strokeWidth="2" />
                <text x="14" y="17" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  {frame.title}
                </text>
                <text x="14" y="33" className="fill-white font-mono text-[8.5px]">
                  L2 MACs: <tspan className="fill-sky-300 font-bold">{frame.srcMac}</tspan> →{' '}
                  <tspan className="fill-sky-300 font-bold">{frame.dstMac}</tspan>  |  L3:{' '}
                  <tspan className="fill-emerald-300 font-bold">{frame.srcIp} → {frame.dstIp}</tspan>
                </text>
                <text x="14" y="47" className="fill-slate-200 font-mono text-[8px]">
                  {frame.engineNote}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced MLS IOS Configuration & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS MLS & SVI Config */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS Multilayer Switch (MLS) &amp; SVI Config</span>
            <span className="text-emerald-300">MLS1</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! 1. Enable Layer 3 IPv4 routing globally</div>
            <div className={ipRoutingOn ? 'font-bold text-emerald-300' : 'font-bold text-rose-300 line-through'}>
              MLS1(conf)# ip routing
            </div>

            <div className="pt-1 text-amber-300">! 2. Ensure VLANs exist in VLAN database</div>
            <div className="text-slate-100">MLS1(conf)# vlan 10 · vlan 20</div>

            <div className="pt-1 text-amber-300">! 3. Create SVIs (Default Gateways for each VLAN)</div>
            <div className="text-indigo-300">MLS1(conf)# interface Vlan10</div>
            <div>MLS1(conf-if)# ip address 192.168.10.1 255.255.255.0</div>
            <div className="text-emerald-300">MLS1(conf-if)# no shutdown</div>

            <div className="text-indigo-300">MLS1(conf)# interface Vlan20</div>
            <div>MLS1(conf-if)# ip address 192.168.20.1 255.255.255.0</div>
            <div className={vlan20Active ? 'text-emerald-300' : 'font-bold text-rose-300'}>
              MLS1(conf-if)# {vlan20Active ? 'no shutdown' : 'shutdown'}
            </div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Comparison
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-ip-int-br', label: 'ip int brief' },
                  { id: 'sh-ip-route', label: 'ip route' },
                  { id: 'svi-rules', label: 'SVI Up/Up Rules' },
                  { id: 'mls-vs-roas', label: 'MLS vs ROAS' },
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
            {verifyTab === 'sh-ip-int-br' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">MLS1# show ip interface brief</div>
                <div className="text-slate-200">
                  Interface   IP-Address      Status                 Protocol
                </div>
                <div className="text-emerald-300">
                  Vlan10      192.168.10.1    up                     up
                </div>
                <div className={vlan20Active ? 'text-emerald-300' : 'font-bold text-rose-300'}>
                  Vlan20      192.168.20.1    {vlan20Active ? 'up                     up' : 'administratively down  down'}
                </div>
              </div>
            )}

            {verifyTab === 'sh-ip-route' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">MLS1# show ip route connected</div>
                {!ipRoutingOn ? (
                  <div className="font-bold text-rose-300">
                    ! IP routing is disabled — run &quot;ip routing&quot; in global config.
                  </div>
                ) : (
                  <>
                    <div className="text-emerald-300">
                      C   192.168.10.0/24 is directly connected, Vlan10
                    </div>
                    {vlan20Active ? (
                      <div className="text-emerald-300">
                        C   192.168.20.0/24 is directly connected, Vlan20
                      </div>
                    ) : (
                      <div className="text-amber-300">
                        ! 192.168.20.0/24 absent because Vlan20 is down.
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {verifyTab === 'svi-rules' && (
              <div className="space-y-1">
                <div className="text-amber-300">! For an SVI (interface VlanX) to be up/up:</div>
                <div className="text-emerald-300">1. VLAN X must exist in the VLAN database (active).</div>
                <div className="text-sky-300">2. SVI interface VlanX must have &quot;no shutdown&quot;.</div>
                <div className="text-indigo-200">
                  3. At least 1 access or trunk port carrying VLAN X must be up/up and STP Forwarding.
                </div>
              </div>
            )}

            {verifyTab === 'mls-vs-roas' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • MLS + SVI: Hardware ASIC wire-speed routing, no external trunk bottleneck, scales to enterprise campuses.
                </div>
                <div className="text-sky-300">
                  • ROAS: Uses a separate router over 1 trunk link; lower cost for small branches but shares link bandwidth.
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
            Enable L3 Routing
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            ip routing (Global Config)
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            SVI Syntax
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            interface Vlan&lt;id&gt; + ip address
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Routed Port (L3)
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            no switchport (Switch-to-Router)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Performance
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Wire-speed ASIC / CEF forwarding
          </div>
        </div>
      </div>
    </div>
  );
}
