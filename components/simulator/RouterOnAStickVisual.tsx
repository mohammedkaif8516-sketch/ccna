'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ArchMode = 'roas' | 'legacy';
type TargetVlanId = 20 | 30 | 40;
type VerifyCmd = 'ip-int-br' | 'ip-route' | 'int-trunk' | 'ping';

interface VlanGateway {
  id: 10 | 20 | 30 | 40;
  name: string;
  subif: string;
  legacyPort: string;
  gwIp: string;
  hostIp: string;
  subnet: string;
}

const VLANS: VlanGateway[] = [
  {
    id: 10,
    name: 'HR',
    subif: 'f0/0.10',
    legacyPort: 'f0/0',
    gwIp: '192.168.10.100',
    hostIp: '192.168.10.11',
    subnet: '192.168.10.0/24',
  },
  {
    id: 20,
    name: 'IT',
    subif: 'f0/0.20',
    legacyPort: 'f0/1',
    gwIp: '192.168.20.100',
    hostIp: '192.168.20.11',
    subnet: '192.168.20.0/24',
  },
  {
    id: 30,
    name: 'Marketing',
    subif: 'f0/0.30',
    legacyPort: 'f0/2',
    gwIp: '192.168.30.100',
    hostIp: '192.168.30.11',
    subnet: '192.168.30.0/24',
  },
  {
    id: 40,
    name: 'Mgmt',
    subif: 'f0/0.40',
    legacyPort: 'f0/3',
    gwIp: '192.168.40.100',
    hostIp: '192.168.40.11',
    subnet: '192.168.40.0/24',
  },
];

export default function RouterOnAStickVisual() {
  const [archMode, setArchMode] = useState<ArchMode>('roas');
  const [targetVlanId, setTargetVlanId] = useState<TargetVlanId>(20);
  const [selectedSubifVlan, setSelectedSubifVlan] = useState<10 | 20 | 30 | 40>(10);
  const [step, setStep] = useState<number>(2); // 0: Host->SW1, 1: Up to R1, 2: R1 L3 Route, 3: Down to Target
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('ip-int-br');

  const maxStep = 3;
  const isRoas = archMode === 'roas';
  const srcVlan = VLANS[0];
  const dstVlan = VLANS.find((v) => v.id === targetVlanId) ?? VLANS[1];
  const configVlan = VLANS.find((v) => v.id === selectedSubifVlan) ?? VLANS[0];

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

  const getCaption = (): string => {
    if (!isRoas) {
      return `Legacy Variant (1 Physical Link per VLAN): uses 4 separate switch access ports and 4 router interfaces — works without dot1q tagging, but wastes physical router ports.`;
    }

    if (step === 0) {
      return `Step 0 (Ingress Access Port): PC1 (${srcVlan.hostIp} · VLAN 10) sends an untagged packet destined for ${dstVlan.hostIp} to its default gateway (${srcVlan.gwIp}).`;
    }
    if (step === 1) {
      return `Step 1 (Trunk UP to R1): L2 SW1 cannot route, so it adds an 802.1Q VLAN 10 tag and forwards the frame UP the single trunk link to R1 subinterface ${srcVlan.subif}.`;
    }
    if (step === 2) {
      return `Step 2 (L3 Routing Inside R1): R1 strips the VLAN 10 tag on ${srcVlan.subif}, looks up ${dstVlan.subnet} in its routing table, and switches it to ${dstVlan.subif} with an 802.1Q VLAN ${dstVlan.id} tag.`;
    }
    return `Step 3 (Trunk DOWN → Target): R1 sends the VLAN ${dstVlan.id}-tagged frame back DOWN the same physical trunk; SW1 strips the tag and delivers it untagged to ${dstVlan.hostIp} (${dstVlan.name}).`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200">
              Inter-VLAN Routing · ROAS
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Router on a Stick (Single Trunk + 802.1Q Subinterfaces)
            </h3>
          </div>

          {/* Architecture Mode Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setArchMode('roas');
                setStep(2);
                setIsPlaying(false);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isRoas
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              Router on a Stick (1 Trunk)
            </button>
            <button
              type="button"
              onClick={() => {
                setArchMode('legacy');
                setIsPlaying(false);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isRoas
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              Legacy Variant (4 Ports)
            </button>
          </div>
        </div>

        {/* Target VLAN Selector & Packet Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-700">
              Ping from VLAN 10 →
            </span>
            {([20, 30, 40] as TargetVlanId[]).map((vid) => {
              const v = VLANS.find((item) => item.id === vid)!;
              return (
                <button
                  key={vid}
                  type="button"
                  onClick={() => {
                    setTargetVlanId(vid);
                    setSelectedSubifVlan(vid);
                    setIsPlaying(false);
                  }}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                    targetVlanId === vid
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  VLAN {v.id} ({v.name})
                </button>
              );
            })}
          </div>

          {isRoas && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (step >= maxStep) setStep(0);
                  setIsPlaying((p) => !p);
                }}
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Trace Packet'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStep((s) => (s < maxStep ? s + 1 : 0));
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Step ({step}/{maxStep})
              </button>
              <button
                type="button"
                onClick={resetSim}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !isRoas
              ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !isRoas ? 'bg-amber-600' : 'bg-emerald-600'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: R1 Subinterfaces <-> Trunk <-> L2 SW1 <-> VLAN Hosts */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 278" className="h-auto w-full select-none">
              {/* Router R1 Chassis (Top Center) */}
              <g transform="translate(130, 10)">
                <rect
                  width="400"
                  height="96"
                  rx="12"
                  fill="#0f172a"
                  stroke={isRoas && step === 2 ? '#10b981' : '#4f46e5'}
                  strokeWidth={isRoas && step === 2 ? '2.8' : '2.2'}
                />
                <text x="200" y="21" textAnchor="middle" className="fill-white font-mono text-[10.5px] font-bold">
                  {isRoas
                    ? 'R1 (L3 Router) · Physical f0/0 Split Into 4 Subinterfaces'
                    : 'R1 (L3 Router) · 4 Separate Physical Interfaces (Legacy)'}
                </text>

                {/* 4 Subinterface / Physical Interface Cards */}
                {VLANS.map((v, idx) => {
                  const x = 14 + idx * 94;
                  const isSrc = v.id === 10;
                  const isDst = v.id === targetVlanId;
                  const isConfigSelected = v.id === selectedSubifVlan;
                  const activeBorder =
                    isRoas && step >= 1 && isSrc
                      ? '#10b981'
                      : isRoas && step >= 2 && isDst
                      ? '#4f46e5'
                      : isConfigSelected
                      ? '#f59e0b'
                      : '#475569';
                  const activeFill =
                    isRoas && step >= 1 && isSrc
                      ? '#064e3b'
                      : isRoas && step >= 2 && isDst
                      ? '#1e1b4b'
                      : '#1e293b';

                  return (
                    <g
                      key={v.id}
                      transform={`translate(${x}, 31)`}
                      onClick={() => setSelectedSubifVlan(v.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        width="88"
                        height="54"
                        rx="7"
                        fill={activeFill}
                        stroke={activeBorder}
                        strokeWidth={isSrc || isDst || isConfigSelected ? '2' : '1.2'}
                      />
                      <text x="44" y="16" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                        {isRoas ? v.subif : v.legacyPort}
                      </text>
                      <text x="44" y="31" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                        {isRoas ? `dot1q ${v.id}` : `Access ${v.id}`}
                      </text>
                      <text x="44" y="45" textAnchor="middle" className="fill-indigo-200 font-mono text-[7.5px]">
                        .{v.id}.100 (GW)
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* MIDDLE UPLINK AREA: Single Trunk (ROAS) vs 4 Cables (Legacy) */}
              {isRoas ? (
                <g>
                  {/* Single Physical Trunk Cable */}
                  <line
                    x1="330"
                    y1="106"
                    x2="330"
                    y2="164"
                    stroke={step >= 1 ? '#4f46e5' : '#64748b'}
                    strokeWidth="5.5"
                  />
                  {/* Trunk Label Pill */}
                  <rect x="276" y="123" width="108" height="22" rx="11" fill="#0f172a" stroke="#6366f1" strokeWidth="1.6" />
                  <text x="330" y="137" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    1 TRUNK (f0/0)
                  </text>

                  {/* UP Traffic Indicator (Step 1+) */}
                  <g transform="translate(122, 118)" opacity={step >= 1 ? 1 : 0.35}>
                    <rect width="142" height="32" rx="7" fill="#ecfdf5" stroke="#059669" strokeWidth="1.6" />
                    <text x="71" y="14" textAnchor="middle" className="fill-emerald-950 font-mono text-[8.5px] font-bold">
                      ▲ UP: 802.1Q Tag 10
                    </text>
                    <text x="71" y="26" textAnchor="middle" className="fill-emerald-800 font-mono text-[7.5px] font-semibold">
                      To GW {srcVlan.gwIp}
                    </text>
                  </g>

                  {/* DOWN Traffic Indicator (Step 2+) */}
                  <g transform="translate(396, 118)" opacity={step >= 2 ? 1 : 0.35}>
                    <rect width="142" height="32" rx="7" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.6" />
                    <text x="71" y="14" textAnchor="middle" className="fill-indigo-950 font-mono text-[8.5px] font-bold">
                      ▼ DOWN: 802.1Q Tag {dstVlan.id}
                    </text>
                    <text x="71" y="26" textAnchor="middle" className="fill-indigo-800 font-mono text-[7.5px] font-semibold">
                      Routed to {dstVlan.hostIp}
                    </text>
                  </g>
                </g>
              ) : (
                <g>
                  {/* 4 Separate Physical Cables (Legacy Variant) */}
                  {[188, 282, 376, 470].map((xPos, idx) => (
                    <g key={`legacy-${idx}`}>
                      <line
                        x1={xPos}
                        y1="106"
                        x2={xPos}
                        y2="164"
                        stroke="#d97706"
                        strokeWidth="3.2"
                      />
                      <rect x={xPos - 26} y="124" width="52" height="18" rx="4" fill="#fffbeb" stroke="#d97706" />
                      <text x={xPos} y="136" textAnchor="middle" className="fill-amber-950 font-mono text-[7.5px] font-bold">
                        VLAN {VLANS[idx].id}
                      </text>
                    </g>
                  ))}
                </g>
              )}

              {/* L2 Switch SW1 Box (Center) */}
              <g transform="translate(150, 164)">
                <rect width="360" height="38" rx="10" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
                <text x="180" y="16" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW1 (Layer 2 Switch · Cannot Route)
                </text>
                <text x="180" y="30" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-semibold">
                  {isRoas
                    ? 'Uplink to R1: switchport mode trunk (Allows VLANs 10, 20, 30, 40)'
                    : '4 Access Ports to R1 (1 physical port per VLAN — untagged)'}
                </text>
              </g>

              {/* Access Links: SW1 -> 4 VLAN Hosts */}
              {VLANS.map((v, idx) => {
                const hostCenterX = 92 + idx * 158;
                const swAnchorX = 195 + idx * 90;
                const isSrcActive = isRoas && v.id === 10 && step >= 0;
                const isDstActive = isRoas && v.id === targetVlanId && step === 3;
                const stroke = isSrcActive
                  ? '#059669'
                  : isDstActive
                  ? '#4f46e5'
                  : '#94a3b8';

                return (
                  <line
                    key={`host-link-${v.id}`}
                    x1={swAnchorX}
                    y1="202"
                    x2={hostCenterX}
                    y2="220"
                    stroke={stroke}
                    strokeWidth={isSrcActive || isDstActive ? '3.5' : '2'}
                  />
                );
              })}

              {/* 4 Bottom VLAN Host Cards */}
              {VLANS.map((v, idx) => {
                const x = 18 + idx * 158;
                const isSrc = v.id === 10;
                const isDst = v.id === targetVlanId;
                const delivered = isRoas && isDst && step === 3;

                const fill = isSrc
                  ? '#ecfdf5'
                  : delivered
                  ? '#eef2ff'
                  : isDst
                  ? '#f8fafc'
                  : '#ffffff';
                const stroke = isSrc
                  ? '#059669'
                  : isDst
                  ? '#4f46e5'
                  : '#cbd5e1';

                return (
                  <g
                    key={`host-${v.id}`}
                    transform={`translate(${x}, 220)`}
                    onClick={() => {
                      if (v.id !== 10) {
                        setTargetVlanId(v.id as TargetVlanId);
                        setSelectedSubifVlan(v.id);
                      }
                    }}
                    className={v.id !== 10 ? 'cursor-pointer' : undefined}
                  >
                    <rect
                      width="148"
                      height="50"
                      rx="9"
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSrc || isDst ? '2.2' : '1.4'}
                    />
                    <text x="74" y="17" textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold">
                      VLAN {v.id} ({v.name})
                    </text>
                    <text x="74" y="31" textAnchor="middle" className="fill-slate-800 font-mono text-[8.5px] font-semibold">
                      {v.hostIp}
                    </text>
                    <text
                      x="74"
                      y="43"
                      textAnchor="middle"
                      className={`font-mono text-[7.5px] font-bold ${
                        isSrc
                          ? 'fill-emerald-800'
                          : delivered
                          ? 'fill-indigo-800'
                          : 'fill-slate-700'
                      }`}
                    >
                      {isSrc
                        ? 'SRC · GW .10.100'
                        : delivered
                        ? 'DELIVERED ✓'
                        : isDst
                        ? 'TARGET HOST'
                        : `GW .${v.id}.100`}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Router & Switch Configuration CLI Blocks */}
      <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
        {/* Router CLI */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Router Configuration (Click Any Subinterface Above)</span>
            <span className="text-emerald-300">Viewing {configVlan.subif}</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! Step 1: Bring up physical interface</div>
            <div># int f0/0</div>
            <div className="font-bold text-emerald-300"># no sh</div>
            <div># exit</div>
            <div className="pt-1 text-amber-300">
              ! Step 2: Create dot1q subinterface (repeat for 10, 20, 30, 40)
            </div>
            <div className="text-indigo-300">(conf)# interface {configVlan.subif}</div>
            <div>(conf-if)# description GW - vlan {configVlan.id}</div>
            <div className="font-bold text-emerald-300">
              (conf-if)# encapsulation dot1q {configVlan.id}
            </div>
            <div className="font-bold text-sky-300">
              (conf-if)# ip address {configVlan.gwIp} 255.255.255.0
            </div>
            <div>(conf-if)# no sh</div>
            <div>(conf-if)# exit</div>
          </div>
        </div>

        {/* Switch CLI + Verification Console */}
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
            <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
              <span>Switch Side (Port Facing R1)</span>
              <span className="text-indigo-300">{isRoas ? 'Trunk Port' : 'Access Variant'}</span>
            </div>
            <div className="space-y-1 text-[11px]">
              {isRoas ? (
                <>
                  <div className="text-indigo-300">(conf)# interface f0/1</div>
                  <div className="font-bold text-emerald-300">(conf-if)# switchport mode trunk</div>
                  <div className="text-sky-300">
                    (conf-if)# switchport trunk allowed vlan 10,20,30,40
                  </div>
                  <div>(conf-if)# no sh</div>
                </>
              ) : (
                <>
                  <div className="text-amber-300">! One access port per VLAN to R1:</div>
                  <div>(conf)# interface f0/1 → switchport access vlan 10</div>
                  <div>(conf)# interface f0/2 → switchport access vlan 20</div>
                  <div>(conf)# interface f0/3 → switchport access vlan 30</div>
                  <div>(conf)# interface f0/4 → switchport access vlan 40</div>
                </>
              )}
            </div>
          </div>

          {/* Interactive Verification Switcher */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-xs font-semibold text-slate-900">Verification</span>
              <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
                {(
                  [
                    { id: 'ip-int-br', label: 'ip int br' },
                    { id: 'ip-route', label: 'ip route' },
                    { id: 'int-trunk', label: 'int trunk' },
                    { id: 'ping', label: 'ping' },
                  ] as { id: VerifyCmd; label: string }[]
                ).map((cmd) => (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => setVerifyCmd(cmd.id)}
                    className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                      verifyCmd === cmd.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {cmd.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-100">
              {verifyCmd === 'ip-int-br' && (
                <div className="space-y-0.5">
                  <div className="text-slate-300">R1# show ip interface brief</div>
                  <div>Fa0/0      unassigned      up  up</div>
                  <div className="text-emerald-300">Fa0/0.10   192.168.10.100  up  up</div>
                  <div className="text-indigo-200">Fa0/0.20   192.168.20.100  up  up</div>
                  <div className="text-slate-200">Fa0/0.30   192.168.30.100  up  up</div>
                  <div className="text-slate-200">Fa0/0.40   192.168.40.100  up  up</div>
                </div>
              )}
              {verifyCmd === 'ip-route' && (
                <div className="space-y-0.5">
                  <div className="text-slate-300">R1# show ip route</div>
                  <div className="text-emerald-300">C  192.168.10.0/24 is directly connected, Fa0/0.10</div>
                  <div className="text-indigo-200">C  192.168.20.0/24 is directly connected, Fa0/0.20</div>
                  <div className="text-slate-200">C  192.168.30.0/24 is directly connected, Fa0/0.30</div>
                  <div className="text-slate-200">C  192.168.40.0/24 is directly connected, Fa0/0.40</div>
                </div>
              )}
              {verifyCmd === 'int-trunk' && (
                <div className="space-y-0.5">
                  <div className="text-slate-300">SW1# show interface trunk</div>
                  <div className="text-emerald-300">Fa0/1  on  802.1q  trunking  1</div>
                  <div className="text-sky-300">Vlans allowed on trunk: 10,20,30,40</div>
                </div>
              )}
              {verifyCmd === 'ping' && (
                <div className="space-y-0.5">
                  <div className="text-slate-300">
                    PC1(192.168.10.11)&gt; ping {dstVlan.hostIp}
                  </div>
                  <div className="font-bold text-emerald-300">
                    Reply from {dstVlan.hostIp}: bytes=32 time=2ms TTL=127 (Routed via R1 ✓)
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-800">
            Used When
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Only L2 switches are available
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
            Subinterface
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            int f0/0.&lt;vlan&gt; + encap dot1q &lt;vlan&gt;
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-800">
            Switch Port to Router
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Trunk (or 1 access port/VLAN variant)
          </div>
        </div>
      </div>
    </div>
  );
}
