'use client';

import React, { useState, useEffect, useCallback } from 'react';

type VlanId = 10 | 20 | 99;
type VerifyCmd = 'sh-vlan-br' | 'sh-int-trunk' | 'sh-run-int' | 'dot1q-frame';

interface VlanSpec {
  id: VlanId;
  name: string;
  subnet: string;
  pc1Ip: string;
  pc2Ip: string;
  pc1Port: string;
  pc2Port: string;
  isNativeDefault: boolean;
}

const VLANS: Record<VlanId, VlanSpec> = {
  10: {
    id: 10,
    name: 'HR',
    subnet: '192.168.10.0/24',
    pc1Ip: '192.168.10.11',
    pc2Ip: '192.168.10.12',
    pc1Port: 'Fa0/1',
    pc2Port: 'Fa0/1',
    isNativeDefault: false,
  },
  20: {
    id: 20,
    name: 'IT',
    subnet: '192.168.20.0/24',
    pc1Ip: '192.168.20.21',
    pc2Ip: '192.168.20.22',
    pc1Port: 'Fa0/2',
    pc2Port: 'Fa0/2',
    isNativeDefault: false,
  },
  99: {
    id: 99,
    name: 'NATIVE',
    subnet: '192.168.99.0/24',
    pc1Ip: '192.168.99.91',
    pc2Ip: '192.168.99.92',
    pc1Port: 'Fa0/3',
    pc2Port: 'Fa0/3',
    isNativeDefault: true,
  },
};

export default function VlansAccessAndDot1qTrunkVisual() {
  const [srcVlan, setSrcVlan] = useState<VlanId>(10);
  const [dstVlan, setDstVlan] = useState<VlanId>(10); // 10 = same VLAN (allowed), 20 = different VLAN (blocked at L2)
  const [nativeVlan, setNativeVlan] = useState<1 | 99>(1);
  const [allowedVlan20, setAllowedVlan20] = useState<boolean>(true);
  const [step, setStep] = useState<number>(2); // 0: Access ingress, 1: 802.1Q on Trunk, 2: Egress / Block
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('sh-vlan-br');

  const maxStep = 2;
  const isSameVlan = srcVlan === dstVlan;
  const targetAllowedOnTrunk = dstVlan === 20 ? allowedVlan20 : true;
  const canDeliver = isSameVlan && targetAllowedOnTrunk;

  const isSrcNative = srcVlan === nativeVlan;
  const isDstNative = dstVlan === nativeVlan;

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
    }, 1350);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const getCaption = (): string => {
    if (!isSameVlan) {
      return `Inter-VLAN Broadcast / L2 Block: PC1 (VLAN ${srcVlan}) cannot reach PC2 (VLAN ${dstVlan}) on a Layer 2 switch alone—each VLAN is a separate broadcast domain requiring an L3 router or SVI.`;
    }
    if (!targetAllowedOnTrunk) {
      return `Pruned on Trunk: VLAN ${dstVlan} is removed from "switchport trunk allowed vlan"—frames for VLAN ${dstVlan} are dropped before crossing the trunk link.`;
    }
    if (step === 0) {
      return `Step 0 (Access Port Ingress): PC1 (${VLANS[srcVlan].pc1Ip}) sends an untagged frame into SW1 access port ${VLANS[srcVlan].pc1Port} assigned to VLAN ${srcVlan} (${VLANS[srcVlan].name}).`;
    }
    if (step === 1) {
      if (isSrcNative) {
        return `Step 1 (Native VLAN ${nativeVlan} Untagged): Because VLAN ${srcVlan} matches the trunk's Native VLAN (${nativeVlan}), 802.1Q leaves the frame UNTAGGED across the trunk to SW2.`;
      }
      return `Step 1 (802.1Q Tag Inserted): SW1 inserts a 4-byte IEEE 802.1Q header with VID = ${srcVlan} and sends the tagged frame across the trunk link (Gi0/1) to SW2.`;
    }
    return `Step 2 (Access Port Egress): SW2 ${isDstNative ? `receives untagged Native VLAN ${dstVlan} frame and ` : `strips the 802.1Q VID ${dstVlan} tag and `}delivers the frame untagged to PC2 (${VLANS[dstVlan].pc2Ip}).`;
  };

  const bannerClasses = !canDeliver
    ? 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
    : isSrcNative && step >= 1
    ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
    : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200';

  const dotClasses = !canDeliver
    ? 'animate-pulse bg-rose-600'
    : isSrcNative && step >= 1
    ? 'bg-amber-600'
    : 'bg-emerald-600';

  const trunkWireColor = !canDeliver
    ? '#e11d48'
    : isSrcNative
    ? '#d97706'
    : '#4f46e5';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · VLANs &amp; 802.1Q
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VLANs, Access Ports &amp; 802.1Q Trunking (Native &amp; Allowed VLANs)
            </h3>
          </div>

          {/* Native VLAN Switcher */}
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Native VLAN:</span>
            {([1, 99] as (1 | 99)[]).map((nv) => (
              <button
                key={nv}
                type="button"
                onClick={() => setNativeVlan(nv)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                  nativeVlan === nv
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-800 hover:text-slate-950'
                }`}
              >
                VLAN {nv}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Controls: Source VLAN, Destination VLAN, Allowed VLAN 20 & Playback */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <span className="px-1.5 text-[10.5px] font-bold text-slate-800">From PC1:</span>
              {([10, 20, 99] as VlanId[]).map((vid) => (
                <button
                  key={`src-${vid}`}
                  type="button"
                  onClick={() => {
                    setSrcVlan(vid);
                    setDstVlan(vid);
                    setIsPlaying(false);
                  }}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold ${
                    srcVlan === vid
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  V{vid}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <span className="px-1.5 text-[10.5px] font-bold text-slate-800">To PC2:</span>
              {([10, 20, 99] as VlanId[]).map((vid) => (
                <button
                  key={`dst-${vid}`}
                  type="button"
                  onClick={() => {
                    setDstVlan(vid);
                    setIsPlaying(false);
                  }}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold ${
                    dstVlan === vid
                      ? vid === srcVlan
                        ? 'bg-indigo-600 text-white'
                        : 'bg-rose-600 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  V{vid} ({VLANS[vid].name})
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAllowedVlan20((v) => !v)}
              className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                allowedVlan20
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-rose-300 bg-rose-50 text-rose-950'
              }`}
            >
              Trunk Allow V20: {allowedVlan20 ? 'YES ✓' : 'NO (Pruned) ✕'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (step >= maxStep) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Trace Frame'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStep((s) => (s < maxStep ? s + 1 : 0));
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-50"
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

      {/* Main Visual Stage: PC1 <-> SW1 Access <-> 802.1Q Trunk <-> SW2 Access <-> PC2 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 282" className="h-auto w-full select-none">
              {/* Access Link 1: PC1 <-> SW1 */}
              <line
                x1="128"
                y1="72"
                x2="176"
                y2="72"
                stroke="#059669"
                strokeWidth="3.8"
              />
              <text x="152" y="58" textAnchor="middle" className="fill-slate-900 font-mono text-[8px] font-bold">
                {VLANS[srcVlan].pc1Port} (Access)
              </text>
              <text x="152" y="88" textAnchor="middle" className="fill-emerald-900 font-mono text-[7.5px] font-bold">
                Untagged
              </text>

              {/* Trunk Link: SW1 (Gi0/1) <-> SW2 (Gi0/1) */}
              <line
                x1="284"
                y1="72"
                x2="376"
                y2="72"
                stroke={trunkWireColor}
                strokeWidth="5"
                strokeDasharray={!canDeliver ? '6 5' : undefined}
              />
              <rect
                x="284"
                y="40"
                width="92"
                height="22"
                rx="6"
                fill="#0f172a"
                stroke={trunkWireColor}
                strokeWidth="1.6"
              />
              <text x="330" y="54" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                802.1Q TRUNK
              </text>

              {/* Access Link 2: SW2 <-> PC2 */}
              <line
                x1="484"
                y1="72"
                x2="532"
                y2="72"
                stroke={canDeliver && step >= 2 ? '#059669' : !canDeliver ? '#e11d48' : '#94a3b8'}
                strokeWidth="3.8"
                strokeDasharray={!canDeliver ? '5 4' : undefined}
              />
              <text x="508" y="58" textAnchor="middle" className="fill-slate-900 font-mono text-[8px] font-bold">
                {VLANS[dstVlan].pc2Port} (Access)
              </text>
              <text x="508" y="88" textAnchor="middle" className="fill-emerald-900 font-mono text-[7.5px] font-bold">
                Untagged
              </text>

              {/* PC1 Card (Left) */}
              <g transform="translate(14, 24)">
                <rect width="114" height="96" rx="11" fill="#0f172a" stroke="#059669" strokeWidth="2.2" />
                <text x="57" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  PC1 (Sender)
                </text>
                <text x="57" y="40" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-bold">
                  VLAN {srcVlan} ({VLANS[srcVlan].name})
                </text>
                <text x="57" y="58" textAnchor="middle" className="fill-sky-200 font-mono text-[8px]">
                  {VLANS[srcVlan].pc1Ip}
                </text>
                <rect x="10" y="68" width="94" height="20" rx="5" fill="#1e293b" />
                <text x="57" y="81" textAnchor="middle" className="fill-amber-300 font-mono text-[7.5px] font-bold">
                  Sends Untagged
                </text>
              </g>

              {/* SW1 Card (Center-Left) */}
              <g transform="translate(176, 24)">
                <rect width="108" height="96" rx="11" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.2" />
                <text x="54" y="22" textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">
                  SW1 (L2)
                </text>
                <text x="54" y="40" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  Native: VLAN {nativeVlan}
                </text>
                <text x="54" y="58" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px]">
                  {isSrcNative ? 'No Tag (Native)' : `+ Tag VID ${srcVlan}`}
                </text>
                <rect x="10" y="68" width="88" height="20" rx="5" fill="#1e293b" />
                <text x="54" y="81" textAnchor="middle" className="fill-slate-100 font-mono text-[7.5px]">
                  Gi0/1 Trunk
                </text>
              </g>

              {/* SW2 Card (Center-Right) */}
              <g transform="translate(376, 24)">
                <rect
                  width="108"
                  height="96"
                  rx="11"
                  fill="#0f172a"
                  stroke={canDeliver ? '#4f46e5' : '#e11d48'}
                  strokeWidth="2.2"
                />
                <text x="54" y="22" textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">
                  SW2 (L2)
                </text>
                <text x="54" y="40" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  Native: VLAN {nativeVlan}
                </text>
                <text x="54" y="58" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px]">
                  {canDeliver ? 'Strips Tag → PC2' : 'Blocks / Drops'}
                </text>
                <rect x="10" y="68" width="88" height="20" rx="5" fill="#1e293b" />
                <text x="54" y="81" textAnchor="middle" className="fill-slate-100 font-mono text-[7.5px]">
                  Gi0/1 Trunk
                </text>
              </g>

              {/* PC2 Card (Right) */}
              <g transform="translate(532, 24)">
                <rect
                  width="114"
                  height="96"
                  rx="11"
                  fill="#0f172a"
                  stroke={canDeliver && step >= 2 ? '#10b981' : !canDeliver ? '#e11d48' : '#64748b'}
                  strokeWidth="2.2"
                />
                <text x="57" y="22" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  PC2 (Target)
                </text>
                <text x="57" y="40" textAnchor="middle" className="fill-indigo-200 font-mono text-[9px] font-bold">
                  VLAN {dstVlan} ({VLANS[dstVlan].name})
                </text>
                <text x="57" y="58" textAnchor="middle" className="fill-sky-200 font-mono text-[8px]">
                  {VLANS[dstVlan].pc2Ip}
                </text>
                <rect
                  x="10"
                  y="68"
                  width="94"
                  height="20"
                  rx="5"
                  fill={canDeliver && step >= 2 ? '#065f46' : !canDeliver ? '#9f1239' : '#1e293b'}
                />
                <text x="57" y="81" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                  {canDeliver && step >= 2
                    ? 'FRAME RECEIVED ✓'
                    : !canDeliver
                    ? 'BLOCKED ✕'
                    : 'Waiting...'}
                </text>
              </g>

              {/* LIVE ETHERNET + 802.1Q FRAME ANATOMY BOX (Bottom) */}
              <g transform="translate(14, 140)">
                <rect width="632" height="128" rx="12" fill="#0f172a" stroke={trunkWireColor} strokeWidth="2" />
                <text x="16" y="22" className="fill-white font-mono text-[9.5px] font-bold">
                  WIRE FRAME ON TRUNK LINK (Gi0/1) — {canDeliver ? (isSrcNative ? `NATIVE VLAN ${nativeVlan} (UNTAGGED)` : `802.1Q TAGGED (VID ${srcVlan})`) : 'DROPPED AT L2'}
                </text>
                <text x="616" y="22" textAnchor="end" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  Allowed: 10,{allowedVlan20 ? '20,' : ''}99
                </text>

                <g transform="translate(14, 34)">
                  {/* Dst / Src MAC */}
                  <rect x="0" y="0" width="156" height="78" rx="8" fill="#1e293b" stroke="#475569" />
                  <text x="78" y="18" textAnchor="middle" className="fill-sky-300 font-mono text-[8.5px] font-bold">
                    ETHERNET MACS
                  </text>
                  <text x="78" y="38" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-semibold">
                    Dst: PC2 · Src: PC1
                  </text>
                  <text x="78" y="56" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                    Broadcast domain = VLAN {srcVlan}
                  </text>

                  {/* 802.1Q Tag Field (4 Bytes) */}
                  <rect
                    x="164"
                    y="0"
                    width="184"
                    height="78"
                    rx="8"
                    fill={isSrcNative ? '#78350f' : '#312e81'}
                    stroke={isSrcNative ? '#fbbf24' : '#818cf8'}
                    strokeWidth="1.8"
                  />
                  <text x="256" y="18" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                    802.1Q TAG (4 BYTES)
                  </text>
                  <text x="256" y="38" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                    {isSrcNative
                      ? `NONE (Native VLAN ${nativeVlan})`
                      : `TPID 0x8100 · VID = ${srcVlan}`}
                  </text>
                  <text x="256" y="56" textAnchor="middle" className="fill-indigo-200 font-mono text-[7.5px]">
                    {isSrcNative
                      ? 'Sent untagged across trunk'
                      : `Identifies VLAN ${srcVlan} (${VLANS[srcVlan].name})`}
                  </text>

                  {/* Payload & FCS */}
                  <rect x="356" y="0" width="248" height="78" rx="8" fill="#1e293b" stroke="#34d399" />
                  <text x="480" y="18" textAnchor="middle" className="fill-emerald-300 font-mono text-[8.5px] font-bold">
                    PAYLOAD &amp; STATUS
                  </text>
                  <text x="480" y="38" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {!isSameVlan
                      ? `Blocked: VLAN ${srcVlan} ≠ VLAN ${dstVlan}`
                      : !targetAllowedOnTrunk
                      ? `Blocked: VLAN ${dstVlan} not in allowed list`
                      : `Delivered to ${VLANS[dstVlan].pc2Ip} ✓`}
                  </text>
                  <text x="480" y="56" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                    Native VLAN must match on both ends of trunk
                  </text>
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS Config & Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Cisco IOS VLAN, Access & Trunk Config */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Cisco IOS VLAN, Access &amp; 802.1Q Trunk CLI</span>
            <span className="text-emerald-300">SW1</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! 1. Create VLANs in global config (vlan.dat)</div>
            <div className="text-emerald-300">(conf)# vlan 10 · name HR</div>
            <div className="text-emerald-300">(conf)# vlan 20 · name IT</div>
            <div className="text-emerald-300">(conf)# vlan 99 · name NATIVE</div>

            <div className="pt-1 text-amber-300">! 2. Assign static access port to VLAN {srcVlan}</div>
            <div className="text-indigo-300">(conf)# interface {VLANS[srcVlan].pc1Port}</div>
            <div className="text-slate-200">(conf-if)# switchport mode access</div>
            <div className="font-bold text-sky-300">
              (conf-if)# switchport access vlan {srcVlan}
            </div>

            <div className="pt-1 text-amber-300">! 3. Configure 802.1Q trunk on uplink Gi0/1</div>
            <div className="text-indigo-300">(conf)# interface GigabitEthernet0/1</div>
            <div className="font-bold text-emerald-300">(conf-if)# switchport mode trunk</div>
            <div className="font-bold text-amber-300">
              (conf-if)# switchport trunk native vlan {nativeVlan}
            </div>
            <div className="text-sky-300">
              (conf-if)# switchport trunk allowed vlan 10,{allowedVlan20 ? '20,' : ''}99
            </div>
          </div>
        </div>

        {/* Interactive Verification Command Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">
              Verification Commands
            </span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'sh-vlan-br', label: 'vlan brief' },
                  { id: 'sh-int-trunk', label: 'int trunk' },
                  { id: 'sh-run-int', label: 'run int' },
                  { id: 'dot1q-frame', label: '802.1Q Rules' },
                ] as { id: VerifyCmd; label: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setVerifyCmd(c.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                    verifyCmd === c.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-100">
            {verifyCmd === 'sh-vlan-br' && (
              <div className="space-y-0.5">
                <div className="text-slate-200">SW1# show vlan brief</div>
                <div className="text-slate-300">VLAN Name                             Status    Ports</div>
                <div className="text-emerald-300">10   HR                               active    Fa0/1</div>
                <div className="text-sky-300">20   IT                               active    Fa0/2</div>
                <div className="text-amber-300">99   NATIVE                           active    Fa0/3</div>
              </div>
            )}

            {verifyCmd === 'sh-int-trunk' && (
              <div className="space-y-1">
                <div className="text-slate-200">SW1# show interface trunk</div>
                <div className="text-slate-300">
                  Port   Mode       Encapsulation  Status    Native vlan
                </div>
                <div className="font-bold text-emerald-300">
                  Gi0/1  on         802.1q         trunking  {nativeVlan}
                </div>
                <div className="text-sky-300">
                  Vlans allowed on trunk: 10,{allowedVlan20 ? '20,' : ''}99
                </div>
              </div>
            )}

            {verifyCmd === 'sh-run-int' && (
              <div className="space-y-0.5">
                <div className="text-slate-200">SW1# show running-config interface GigabitEthernet0/1</div>
                <div className="text-indigo-300">interface GigabitEthernet0/1</div>
                <div className="text-emerald-300"> switchport mode trunk</div>
                <div className="text-amber-300"> switchport trunk native vlan {nativeVlan}</div>
                <div className="text-sky-300">
                  {' '}switchport trunk allowed vlan 10,{allowedVlan20 ? '20,' : ''}99
                </div>
              </div>
            )}

            {verifyCmd === 'dot1q-frame' && (
              <div className="space-y-1">
                <div className="text-emerald-300">
                  • Access Ports → Carry untagged frames for a single VLAN; hosts don&apos;t know they&apos;re in a VLAN.
                </div>
                <div className="text-sky-300">
                  • 802.1Q Trunk → Carries multiple VLANs with a 4-byte tag (VID 1–4094).
                </div>
                <div className="text-amber-300">
                  • Native VLAN (default 1) → Sent UNTAGGED on 802.1Q trunks; must match on both ends.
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
            Access Port
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            switchport mode access + vlan &lt;id&gt;
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            802.1Q Trunk
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            switchport mode trunk (Multi-VLAN)
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Native VLAN
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Untagged on trunk (Default VLAN 1)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-800">
            Verify Commands
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show vlan brief · show int trunk
          </div>
        </div>
      </div>
    </div>
  );
}
