'use client';

import React, { useState, useEffect, useCallback } from 'react';

type VerifyTab = 'sh-ip-int-br' | 'sh-ip-route' | 'sh-vlans' | 'roas-tradeoffs';

export default function InterVlanRouterOnAStickVisual() {
  const [step, setStep] = useState<number>(2); // 0..4
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [parentIntUp, setParentIntUp] = useState<boolean>(true);
  const [trunkCorrect, setTrunkCorrect] = useState<boolean>(true);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-ip-int-br');

  const maxStep = 4;
  const isBroken = !parentIntUp || !trunkCorrect;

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
    dot1q: string;
    srcIp: string;
    dstIp: string;
    accentHex: string;
  } => {
    if (!parentIntUp) {
      return {
        title: 'LINK DOWN · PARENT INTERFACE Gi0/0 IS SHUTDOWN',
        srcMac: 'AA:10:01 (PC1)',
        dstMac: 'R1 Gi0/0 (Unreachable)',
        dot1q: 'Dropped (Gi0/0.10 & .20 Down)',
        srcIp: '192.168.10.11',
        dstIp: '192.168.20.22',
        accentHex: '#e11d48',
      };
    }

    if (!trunkCorrect && step >= 1) {
      return {
        title: 'DROPPED · SW1 Gi0/1 IS NOT A TRUNK (NO 802.1Q TAGS)',
        srcMac: 'AA:10:01 (PC1)',
        dstMac: '00:11:22:R1:00',
        dot1q: 'UNTAGGED (R1 expects VID 10 ✕)',
        srcIp: '192.168.10.11',
        dstIp: '192.168.20.22',
        accentHex: '#e11d48',
      };
    }

    if (step === 0) {
      return {
        title: 'STEP 0 · PC1 → SW1 (ACCESS PORT Fa0/1 · VLAN 10)',
        srcMac: 'AA:10:01 (PC1)',
        dstMac: '00:11:22:R1:00 (GW)',
        dot1q: 'None (Untagged Access)',
        srcIp: '192.168.10.11',
        dstIp: '192.168.20.22',
        accentHex: '#4f46e5',
      };
    }

    if (step === 1) {
      return {
        title: 'STEP 1 · SW1 → R1 (TRUNK Gi0/1 · 802.1Q VID 10)',
        srcMac: 'AA:10:01 (PC1)',
        dstMac: '00:11:22:R1:00 (GW)',
        dot1q: '802.1Q Tag: VID 10',
        srcIp: '192.168.10.11',
        dstIp: '192.168.20.22',
        accentHex: '#4f46e5',
      };
    }

    if (step === 2) {
      return {
        title: 'STEP 2 · R1 L3 ROUTING (Gi0/0.10 → Gi0/0.20)',
        srcMac: '00:11:22:R1:00 (Rewritten)',
        dstMac: 'BB:20:02 (PC2 · Rewritten)',
        dot1q: 'Tag Swap: VID 10 → VID 20',
        srcIp: '192.168.10.11 (Unchanged)',
        dstIp: '192.168.20.22 (Unchanged)',
        accentHex: '#d97706',
      };
    }

    if (step === 3) {
      return {
        title: 'STEP 3 · R1 → SW1 (SAME TRUNK Gi0/1 · 802.1Q VID 20)',
        srcMac: '00:11:22:R1:00 (R1)',
        dstMac: 'BB:20:02 (PC2)',
        dot1q: '802.1Q Tag: VID 20',
        srcIp: '192.168.10.11',
        dstIp: '192.168.20.22',
        accentHex: '#059669',
      };
    }

    return {
      title: 'STEP 4 · SW1 → PC2 (ACCESS PORT Fa0/2 · VLAN 20)',
      srcMac: '00:11:22:R1:00 (R1)',
      dstMac: 'BB:20:02 (PC2)',
      dot1q: 'Stripped (Untagged Access)',
      srcIp: '192.168.10.11',
      dstIp: '192.168.20.22',
      accentHex: '#059669',
    };
  };

  const frame = getFrameState();

  const getCaption = (): string => {
    if (!parentIntUp) {
      return 'Parent Interface Shutdown Trap: Physical Gi0/0 on R1 is administratively down — all logical subinterfaces (Gi0/0.10 and Gi0/0.20) inherit the down state until you run "no shutdown" on Gi0/0.';
    }
    if (!trunkCorrect) {
      return 'Missing Trunk Trap: SW1 Gi0/1 is configured as an access port instead of an 802.1Q trunk — R1 subinterfaces expect tagged VLAN 10/20 frames and drop untagged traffic.';
    }
    if (step === 0) {
      return 'Step 0 (Ingress Access): PC1 (192.168.10.11) sees 192.168.20.22 is on another subnet, so it sends an untagged frame addressed to its Default Gateway MAC (R1 Gi0/0.10).';
    }
    if (step === 1) {
      return 'Step 1 (Up the Stick — VID 10): SW1 tags the frame with 802.1Q VID 10 and forwards it up the single trunk link (Gi0/1) to R1.';
    }
    if (step === 2) {
      return 'Step 2 (L3 Routing & Rewrite): R1 receives VID 10 on Gi0/0.10, routes to connected 192.168.20.0/24 via Gi0/0.20, rewrites L2 MACs, and swaps the 802.1Q tag to VID 20.';
    }
    if (step === 3) {
      return 'Step 3 (Down the Stick — VID 20): R1 sends the newly tagged VID 20 frame back down the exact same physical cable (Gi0/0 ↔ Gi0/1) to SW1.';
    }
    return 'Step 4 (Egress Access): SW1 strips the 802.1Q VID 20 tag and delivers the untagged Ethernet frame out Fa0/2 to PC2 (192.168.20.22).';
  };

  const bannerClasses = isBroken
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : step === 2
    ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = isBroken
    ? 'animate-pulse bg-rose-600'
    : step === 2
    ? 'bg-amber-600'
    : 'bg-emerald-600';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Inter-VLAN Routing · ROAS
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Router-on-a-Stick (ROAS): 802.1Q Subinterfaces &amp; Tag Swapping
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
              onClick={() => setParentIntUp((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                parentIntUp
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              R1 Parent Gi0/0: {parentIntUp ? 'no shutdown (UP) ✓' : 'shutdown (DOWN) ✕'}
            </button>

            <button
              type="button"
              onClick={() => setTrunkCorrect((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                trunkCorrect
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-950'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              SW1 Gi0/1: {trunkCorrect ? '802.1Q Trunk ✓' : 'Access Mode (Broken) ✕'}
            </button>
          </div>

          <span className="font-mono text-[11px] font-bold text-slate-800">
            PC1 (VLAN 10) → R1 → PC2 (VLAN 20)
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

      {/* Main Visual Stage: R1 (Top) <-> Single Trunk "Stick" <-> SW1 (Middle) <-> PC1 & PC2 (Bottom) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 326" className="h-auto w-full select-none">
              {/* Single Physical Trunk Link ("The Stick") Between R1 and SW1 */}
              <line
                x1="330"
                y1="92"
                x2="330"
                y2="146"
                stroke={
                  isBroken
                    ? '#e11d48'
                    : step === 1
                    ? '#4f46e5'
                    : step === 3
                    ? '#059669'
                    : '#64748b'
                }
                strokeWidth="5.5"
                strokeDasharray={isBroken ? '6 5' : undefined}
              />

              {/* Up-the-stick (VID 10) & Down-the-stick (VID 20) Indicators */}
              <text
                x="316"
                y="115"
                textAnchor="end"
                className={`font-mono text-[8.5px] font-bold ${
                  step === 1 && !isBroken ? 'fill-indigo-800' : 'fill-slate-700'
                }`}
              >
                ▲ VID 10 (Up)
              </text>
              <text
                x="344"
                y="115"
                className={`font-mono text-[8.5px] font-bold ${
                  step === 3 && !isBroken ? 'fill-emerald-800' : 'fill-slate-700'
                }`}
              >
                VID 20 (Down) ▼
              </text>
              <text
                x="344"
                y="133"
                className={`font-mono text-[7.5px] font-bold ${
                  trunkCorrect ? 'fill-slate-800' : 'fill-rose-800'
                }`}
              >
                {trunkCorrect ? 'Single 802.1Q Trunk' : 'NOT A TRUNK ✕'}
              </text>

              {/* R1 Router-on-a-Stick Card (Top Center) */}
              <g transform="translate(130, 10)">
                <rect
                  width="400"
                  height="82"
                  rx="12"
                  fill="#0f172a"
                  stroke={!parentIntUp ? '#e11d48' : step === 2 ? '#d97706' : '#4f46e5'}
                  strokeWidth="2.5"
                />
                <text x="200" y="21" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  R1 · Physical Gi0/0 ({parentIntUp ? 'UP · No IP' : 'ADMIN DOWN ✕'})
                </text>

                {/* Subinterface Gi0/0.10 */}
                <g transform="translate(14, 30)">
                  <rect
                    width="180"
                    height="40"
                    rx="7"
                    fill={!parentIntUp ? '#4c0519' : step === 1 || step === 2 ? '#312e81' : '#1e293b'}
                    stroke={step === 1 || step === 2 ? '#818cf8' : '#475569'}
                  />
                  <text x="90" y="16" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-bold">
                    Gi0/0.10 (encap dot1Q 10)
                  </text>
                  <text x="90" y="31" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    GW: 192.168.10.1 /24
                  </text>
                </g>

                {/* Subinterface Gi0/0.20 */}
                <g transform="translate(206, 30)">
                  <rect
                    width="180"
                    height="40"
                    rx="7"
                    fill={!parentIntUp ? '#4c0519' : step === 2 || step === 3 ? '#065f46' : '#1e293b'}
                    stroke={step === 2 || step === 3 ? '#34d399' : '#475569'}
                  />
                  <text x="90" y="16" textAnchor="middle" className="fill-emerald-200 font-mono text-[8.5px] font-bold">
                    Gi0/0.20 (encap dot1Q 20)
                  </text>
                  <text x="90" y="31" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    GW: 192.168.20.1 /24
                  </text>
                </g>
              </g>

              {/* SW1 Layer 2 Switch Card (Middle) */}
              <g transform="translate(185, 146)">
                <rect
                  width="290"
                  height="42"
                  rx="10"
                  fill="#0f172a"
                  stroke={trunkCorrect ? '#4f46e5' : '#e11d48'}
                  strokeWidth="2.2"
                />
                <text x="145" y="18" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW1 (L2 Switch) · Gi0/1 {trunkCorrect ? 'Trunk' : 'Access ✕'}
                </text>
                <text x="145" y="33" textAnchor="middle" className="fill-sky-300 font-mono text-[8px]">
                  Fa0/1: Access VLAN 10  ·  Fa0/2: Access VLAN 20
                </text>
              </g>

              {/* Access Wires: SW1 <-> PC1 and SW1 <-> PC2 */}
              <line
                x1="230"
                y1="188"
                x2="135"
                y2="212"
                stroke={step === 0 ? '#4f46e5' : '#94a3b8'}
                strokeWidth={step === 0 ? '4.2' : '2.8'}
              />
              <line
                x1="430"
                y1="188"
                x2="525"
                y2="212"
                stroke={step === 4 && !isBroken ? '#059669' : '#94a3b8'}
                strokeWidth={step === 4 && !isBroken ? '4.2' : '2.8'}
              />

              {/* PC1 Card (Left) */}
              <g transform="translate(22, 200)">
                <rect
                  width="196"
                  height="46"
                  rx="9"
                  fill={step === 0 ? '#eef2ff' : '#f8fafc'}
                  stroke={step === 0 ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={step === 0 ? '2.2' : '1.4'}
                />
                <text x="98" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  PC1 · VLAN 10 (Fa0/1)
                </text>
                <text x="98" y="34" textAnchor="middle" className="fill-indigo-900 font-mono text-[8.5px] font-bold">
                  192.168.10.11 · GW .10.1
                </text>
              </g>

              {/* PC2 Card (Right) */}
              <g transform="translate(442, 200)">
                <rect
                  width="196"
                  height="46"
                  rx="9"
                  fill={step === 4 && !isBroken ? '#ecfdf5' : '#f8fafc'}
                  stroke={step === 4 && !isBroken ? '#059669' : '#cbd5e1'}
                  strokeWidth={step === 4 && !isBroken ? '2.2' : '1.4'}
                />
                <text x="98" y="18" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                  PC2 · VLAN 20 (Fa0/2)
                </text>
                <text x="98" y="34" textAnchor="middle" className="fill-emerald-900 font-mono text-[8.5px] font-bold">
                  192.168.20.22 · GW .20.1
                </text>
              </g>

              {/* LIVE L2 / 802.1Q / L3 PACKET INSPECTOR (Bottom) */}
              <g transform="translate(22, 258)">
                <rect width="616" height="58" rx="10" fill="#0f172a" stroke={frame.accentHex} strokeWidth="2" />
                <text x="14" y="18" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  {frame.title}
                </text>
                <text x="14" y="35" className="fill-white font-mono text-[8.5px]">
                  L2 MACs: <tspan className="fill-sky-300 font-bold">{frame.srcMac}</tspan> →{' '}
                  <tspan className="fill-sky-300 font-bold">{frame.dstMac}</tspan>
                </text>
                <text x="14" y="49" className="fill-white font-mono text-[8.5px]">
                  802.1Q: <tspan className="fill-amber-200 font-bold">{frame.dot1q}</tspan>  |  L3 IPs:{' '}
                  <tspan className="fill-emerald-300 font-bold">{frame.srcIp} → {frame.dstIp}</tspan>
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced R1 & SW1 CLI Configs + Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS ROAS Configuration */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-100">
            <span>Cisco IOS Router-on-a-Stick Configuration</span>
            <span className="text-emerald-300">R1 &amp; SW1</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! R1: Enable physical parent interface (no IP here)</div>
            <div className="text-indigo-300">R1(conf)# interface GigabitEthernet0/0</div>
            <div className={parentIntUp ? 'font-bold text-emerald-300' : 'font-bold text-rose-300'}>
              R1(conf-if)# {parentIntUp ? 'no shutdown' : 'shutdown'}
            </div>

            <div className="pt-1 text-amber-300">! R1: Create 802.1Q subinterfaces (encapsulation FIRST!)</div>
            <div className="text-indigo-300">R1(conf)# interface GigabitEthernet0/0.10</div>
            <div className="font-bold text-sky-300">R1(conf-subif)# encapsulation dot1Q 10</div>
            <div>R1(conf-subif)# ip address 192.168.10.1 255.255.255.0</div>

            <div className="text-indigo-300">R1(conf)# interface GigabitEthernet0/0.20</div>
            <div className="font-bold text-sky-300">R1(conf-subif)# encapsulation dot1Q 20</div>
            <div>R1(conf-subif)# ip address 192.168.20.1 255.255.255.0</div>

            <div className="pt-1 text-amber-300">! SW1: Trunk uplink facing R1</div>
            <div className="text-indigo-300">SW1(conf)# interface GigabitEthernet0/1</div>
            <div className={trunkCorrect ? 'font-bold text-emerald-300' : 'font-bold text-rose-300'}>
              SW1(conf-if)# {trunkCorrect ? 'switchport mode trunk' : 'switchport mode access'}
            </div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification &amp; Design Notes
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-ip-int-br', label: 'ip int brief' },
                  { id: 'sh-ip-route', label: 'ip route' },
                  { id: 'sh-vlans', label: 'show vlans' },
                  { id: 'roas-tradeoffs', label: 'Pros / Cons' },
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
                <div className="text-slate-100">R1# show ip interface brief</div>
                <div className="text-slate-200">
                  Interface       IP-Address      Status                 Protocol
                </div>
                <div className={parentIntUp ? 'text-emerald-300' : 'font-bold text-rose-300'}>
                  Gi0/0           unassigned      {parentIntUp ? 'up                     up' : 'administratively down  down'}
                </div>
                <div className={parentIntUp ? 'text-sky-300' : 'text-rose-300'}>
                  Gi0/0.10        192.168.10.1    {parentIntUp ? 'up                     up' : 'administratively down  down'}
                </div>
                <div className={parentIntUp ? 'text-sky-300' : 'text-rose-300'}>
                  Gi0/0.20        192.168.20.1    {parentIntUp ? 'up                     up' : 'administratively down  down'}
                </div>
              </div>
            )}

            {verifyTab === 'sh-ip-route' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">R1# show ip route connected</div>
                {parentIntUp ? (
                  <>
                    <div className="text-emerald-300">
                      C   192.168.10.0/24 is directly connected, GigabitEthernet0/0.10
                    </div>
                    <div className="text-emerald-300">
                      C   192.168.20.0/24 is directly connected, GigabitEthernet0/0.20
                    </div>
                  </>
                ) : (
                  <div className="font-bold text-rose-300">
                    ! No connected routes — Gi0/0 is administratively down.
                  </div>
                )}
              </div>
            )}

            {verifyTab === 'sh-vlans' && (
              <div className="space-y-0.5">
                <div className="text-slate-100">R1# show vlans</div>
                <div className="text-sky-300">
                  Virtual LAN ID: 10 (IEEE 802.1Q Encapsulation) · Gi0/0.10 (192.168.10.1)
                </div>
                <div className="text-emerald-300">
                  Virtual LAN ID: 20 (IEEE 802.1Q Encapsulation) · Gi0/0.20 (192.168.20.1)
                </div>
              </div>
            )}

            {verifyTab === 'roas-tradeoffs' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • Pros: Saves physical router ports (1 link handles dozens of VLANs); cost-effective for small branches.
                </div>
                <div className="text-amber-300">
                  • Cons: Single physical link is a bandwidth bottleneck (traffic traverses twice) &amp; single point of failure.
                </div>
                <div className="text-sky-300">
                  • Upgrade path: Use a Multilayer Switch (MLS) with SVIs for wire-speed inter-VLAN routing.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Subinterface Order
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            encapsulation dot1Q &lt;id&gt; BEFORE IP
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Parent Interface
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            no shutdown on Gi0/0 (no IP)
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Switch Uplink
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            switchport mode trunk (802.1Q)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Native VLAN Option
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            encapsulation dot1Q 99 native
          </div>
        </div>
      </div>
    </div>
  );
}
