'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ViewTab = 'simulator' | 'compare';
type TargetVlanId = 20 | 30 | 40;
type VerifyCmd = 'ip-int-br' | 'ip-route' | 'show-vlan' | 'ping';

interface SviEntry {
  id: 10 | 20 | 30 | 40;
  name: string;
  sviName: string;
  gwIp: string;
  hostIp: string;
  subnet: string;
  accessSwitch: 'SW1' | 'SW2';
}

const SVIS: SviEntry[] = [
  {
    id: 10,
    name: 'HR',
    sviName: 'Vlan10',
    gwIp: '192.168.10.100',
    hostIp: '192.168.10.11',
    subnet: '192.168.10.0/24',
    accessSwitch: 'SW1',
  },
  {
    id: 20,
    name: 'IT',
    sviName: 'Vlan20',
    gwIp: '192.168.20.100',
    hostIp: '192.168.20.11',
    subnet: '192.168.20.0/24',
    accessSwitch: 'SW1',
  },
  {
    id: 30,
    name: 'Marketing',
    sviName: 'Vlan30',
    gwIp: '192.168.30.100',
    hostIp: '192.168.30.11',
    subnet: '192.168.30.0/24',
    accessSwitch: 'SW2',
  },
  {
    id: 40,
    name: 'Mgmt',
    sviName: 'Vlan40',
    gwIp: '192.168.40.100',
    hostIp: '192.168.40.11',
    subnet: '192.168.40.0/24',
    accessSwitch: 'SW2',
  },
];

export default function MlsSviInterVlanVisual() {
  const [tab, setTab] = useState<ViewTab>('simulator');
  const [ipRoutingOn, setIpRoutingOn] = useState<boolean>(true);
  const [vlan10Exists, setVlan10Exists] = useState<boolean>(true);
  const [targetVlanId, setTargetVlanId] = useState<TargetVlanId>(30);
  const [selectedSviId, setSelectedSviId] = useState<10 | 20 | 30 | 40>(10);
  const [step, setStep] = useState<number>(2); // 0: Host->SW1, 1: Up to MLS SVI10, 2: Internal L3 Route, 3: Down to Target
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('ip-int-br');

  const maxStep = 3;
  const srcSvi = SVIS[0];
  const dstSvi = SVIS.find((v) => v.id === targetVlanId) ?? SVIS[2];
  const configSvi = SVIS.find((v) => v.id === selectedSviId) ?? SVIS[0];

  const svi10Up = vlan10Exists;
  const canRoute = ipRoutingOn && svi10Up;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isPlaying || tab !== 'simulator') return;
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
  }, [isPlaying, tab]);

  const getCaption = (): string => {
    if (tab === 'compare') {
      return 'MLS & SVI vs. Router on a Stick: SVIs route internally inside the multilayer switch with no external router or single-trunk bottleneck—preferred in modern networks.';
    }

    if (!vlan10Exists) {
      return 'SVI Down Trap: VLAN 10 does not exist in vlan.dat—interface Vlan10 stays down/down until you create "vlan 10" in the VLAN database.';
    }
    if (!ipRoutingOn) {
      return 'Routing Disabled (Default MLS State): SVIs are UP, but without global "ip routing", the MLS will not forward packets between VLAN 10 and other VLANs.';
    }
    if (step === 0) {
      return `Step 0 (Access Ingress): PC1 (${srcSvi.hostIp}) sends traffic destined for ${dstSvi.hostIp} to its default gateway—SVI ${srcSvi.sviName} (${srcSvi.gwIp}).`;
    }
    if (step === 1) {
      return `Step 1 (Trunk to MLS): Access switch SW1 forwards the VLAN 10 frame up to the MLS, where virtual interface ${srcSvi.sviName} receives it without wasting any physical port.`;
    }
    if (step === 2) {
      return `Step 2 (Internal MLS Routing): With "ip routing" enabled, the MLS routes directly from ${srcSvi.sviName} to ${dstSvi.sviName} (${dstSvi.gwIp}) internally—no external router needed.`;
    }
    return `Step 3 (Egress Delivery): MLS forwards the frame into VLAN ${dstSvi.id} toward ${dstSvi.accessSwitch}, delivering it to ${dstSvi.hostIp} (${dstSvi.name}).`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200">
              Inter-VLAN Routing · MLS &amp; SVI
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Multilayer Switch (MLS) &amp; Switched Virtual Interfaces (SVI)
            </h3>
          </div>

          {/* Primary Tab Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('simulator')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'simulator'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              MLS &amp; SVI Lab
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setTab('compare');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'compare'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              ROAS vs. SVI
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        {tab === 'simulator' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIpRoutingOn((v) => !v)}
                className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  ipRoutingOn
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-rose-300 bg-rose-50 text-rose-900'
                }`}
              >
                ip routing: {ipRoutingOn ? 'ON ✓' : 'OFF (Default) ✕'}
              </button>

              <button
                type="button"
                onClick={() => setVlan10Exists((v) => !v)}
                className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  vlan10Exists
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-900'
                    : 'border-rose-300 bg-rose-50 text-rose-900'
                }`}
              >
                vlan 10 in DB: {vlan10Exists ? 'EXISTS ✓' : 'MISSING ✕'}
              </button>

              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <span className="px-1.5 text-[10.5px] font-bold text-slate-800">Target:</span>
                {([20, 30, 40] as TargetVlanId[]).map((vid) => {
                  const v = SVIS.find((item) => item.id === vid)!;
                  return (
                    <button
                      key={vid}
                      type="button"
                      onClick={() => {
                        setTargetVlanId(vid);
                        setSelectedSviId(vid);
                        setIsPlaying(false);
                      }}
                      className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold ${
                        targetVlanId === vid
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-800 hover:text-slate-950'
                      }`}
                    >
                      VLAN {v.id}
                    </button>
                  );
                })}
              </div>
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
                {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Trace Route'}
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
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            tab === 'simulator' && !canRoute
              ? 'bg-rose-50 text-rose-900 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              tab === 'simulator' && !canRoute
                ? 'animate-pulse bg-rose-600'
                : 'bg-emerald-600'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {tab === 'simulator' ? (
          <div className="w-full overflow-x-auto">
            <div className="min-w-[580px]">
              <svg viewBox="0 0 660 282" className="h-auto w-full select-none">
                {/* Multilayer Switch Chassis (Top) */}
                <g transform="translate(36, 10)">
                  <rect
                    width="588"
                    height="122"
                    rx="13"
                    fill="#0f172a"
                    stroke={canRoute ? '#10b981' : '#e11d48'}
                    strokeWidth="2.5"
                  />
                  <text x="20" y="24" className="fill-white font-mono text-[11px] font-bold">
                    MLS (Layer 3 Switch) · Internal Routing Engine + SVIs
                  </text>
                  <rect
                    x="416"
                    y="10"
                    width="156"
                    height="22"
                    rx="6"
                    fill={ipRoutingOn ? '#065f46' : '#9f1239'}
                  />
                  <text x="494" y="24" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    ip routing: {ipRoutingOn ? 'ENABLED ✓' : 'DISABLED ✕'}
                  </text>

                  {/* Internal Route Arc from SVI 10 to Target SVI */}
                  {(() => {
                    const dstIdx = SVIS.findIndex((v) => v.id === targetVlanId);
                    const startX = 82;
                    const endX = 82 + dstIdx * 141;
                    const midX = (startX + endX) / 2;
                    const routeActive = canRoute && step >= 2;
                    return (
                      <path
                        d={`M ${startX} 48 Q ${midX} 26 ${endX} 48`}
                        fill="none"
                        stroke={routeActive ? '#34d399' : !canRoute ? '#fb7185' : '#475569'}
                        strokeWidth={routeActive ? '3.2' : '2'}
                        strokeDasharray={routeActive ? undefined : '5 4'}
                      />
                    );
                  })()}

                  {/* 4 SVI Logical Interface Cards */}
                  {SVIS.map((v, idx) => {
                    const x = 16 + idx * 141;
                    const isVlan10 = v.id === 10;
                    const isDown = isVlan10 && !svi10Up;
                    const isDst = v.id === targetVlanId;
                    const isSelected = v.id === selectedSviId;

                    const fill = isDown
                      ? '#4c0519'
                      : isVlan10 && step >= 1
                      ? '#064e3b'
                      : isDst && canRoute && step >= 2
                      ? '#1e1b4b'
                      : '#1e293b';

                    const stroke = isDown
                      ? '#fb7185'
                      : isVlan10
                      ? '#10b981'
                      : isDst
                      ? '#818cf8'
                      : isSelected
                      ? '#fbbf24'
                      : '#475569';

                    return (
                      <g
                        key={v.id}
                        transform={`translate(${x}, 50)`}
                        onClick={() => setSelectedSviId(v.id)}
                        className="cursor-pointer"
                      >
                        <rect
                          width="132"
                          height="60"
                          rx="8"
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={isVlan10 || isDst || isSelected ? '2.2' : '1.3'}
                        />
                        <text x="66" y="17" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                          SVI {v.sviName} ({v.name})
                        </text>
                        <text x="66" y="33" textAnchor="middle" className="fill-sky-300 font-mono text-[8.5px] font-bold">
                          GW: {v.gwIp}
                        </text>
                        <text
                          x="66"
                          y="49"
                          textAnchor="middle"
                          className={`font-mono text-[8px] font-bold ${
                            isDown ? 'fill-rose-300' : 'fill-emerald-300'
                          }`}
                        >
                          {isDown ? 'DOWN (No vlan 10) ✕' : 'UP / UP · CPU Handled'}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Trunk Uplinks: MLS <-> SW1 (Left) and MLS <-> SW2 (Right) */}
                <line
                  x1="190"
                  y1="132"
                  x2="190"
                  y2="168"
                  stroke={step >= 1 ? (canRoute ? '#059669' : '#e11d48') : '#64748b'}
                  strokeWidth="4.2"
                />
                <text x="178" y="153" textAnchor="end" className="fill-slate-900 font-mono text-[8.5px] font-bold">
                  Trunk (10, 20)
                </text>

                <line
                  x1="470"
                  y1="132"
                  x2="470"
                  y2="168"
                  stroke={canRoute && step >= 3 && dstSvi.accessSwitch === 'SW2' ? '#4f46e5' : '#64748b'}
                  strokeWidth={canRoute && step >= 3 && dstSvi.accessSwitch === 'SW2' ? '4.2' : '3'}
                />
                <text x="482" y="153" className="fill-slate-900 font-mono text-[8.5px] font-bold">
                  Trunk (30, 40)
                </text>

                {/* Access Switch SW1 (Left) */}
                <g transform="translate(66, 168)">
                  <rect width="248" height="36" rx="9" fill="#0f172a" stroke="#4f46e5" strokeWidth="1.8" />
                  <text x="124" y="16" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                    SW1 (Access Switch)
                  </text>
                  <text x="124" y="29" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px]">
                    Access Ports: VLAN 10 (HR) &amp; VLAN 20 (IT)
                  </text>
                </g>

                {/* Access Switch SW2 (Right) */}
                <g transform="translate(346, 168)">
                  <rect width="248" height="36" rx="9" fill="#0f172a" stroke="#4f46e5" strokeWidth="1.8" />
                  <text x="124" y="16" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                    SW2 (Access Switch)
                  </text>
                  <text x="124" y="29" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px]">
                    Access Ports: VLAN 30 (Mktg) &amp; VLAN 40 (Mgmt)
                  </text>
                </g>

                {/* Access Switch to Host Drop Lines */}
                {[
                  { x1: 120, x2: 92, vid: 10 },
                  { x1: 260, x2: 250, vid: 20 },
                  { x1: 400, x2: 408, vid: 30 },
                  { x1: 540, x2: 566, vid: 40 },
                ].map((ln) => {
                  const isSrc = ln.vid === 10;
                  const isDstDelivered = canRoute && ln.vid === targetVlanId && step === 3;
                  return (
                    <line
                      key={`drop-${ln.vid}`}
                      x1={ln.x1}
                      y1="204"
                      x2={ln.x2}
                      y2="222"
                      stroke={isSrc ? '#059669' : isDstDelivered ? '#4f46e5' : '#94a3b8'}
                      strokeWidth={isSrc || isDstDelivered ? '3.5' : '2'}
                    />
                  );
                })}

                {/* 4 Bottom Host Cards */}
                {SVIS.map((v, idx) => {
                  const x = 18 + idx * 158;
                  const isSrc = v.id === 10;
                  const isDst = v.id === targetVlanId;
                  const delivered = canRoute && isDst && step === 3;
                  const failed = !canRoute && isDst && step >= 2;

                  return (
                    <g
                      key={`pc-${v.id}`}
                      transform={`translate(${x}, 222)`}
                      onClick={() => {
                        if (v.id !== 10) {
                          setTargetVlanId(v.id as TargetVlanId);
                          setSelectedSviId(v.id);
                        }
                      }}
                      className={v.id !== 10 ? 'cursor-pointer' : undefined}
                    >
                      <rect
                        width="148"
                        height="52"
                        rx="9"
                        fill={
                          isSrc
                            ? '#ecfdf5'
                            : failed
                            ? '#fff1f2'
                            : delivered
                            ? '#eef2ff'
                            : '#ffffff'
                        }
                        stroke={
                          isSrc
                            ? '#059669'
                            : failed
                            ? '#e11d48'
                            : isDst
                            ? '#4f46e5'
                            : '#cbd5e1'
                        }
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
                        y="44"
                        textAnchor="middle"
                        className={`font-mono text-[7.5px] font-bold ${
                          isSrc
                            ? 'fill-emerald-800'
                            : failed
                            ? 'fill-rose-700'
                            : delivered
                            ? 'fill-indigo-800'
                            : 'fill-slate-700'
                        }`}
                      >
                        {isSrc
                          ? 'SRC · GW .10.100'
                          : failed
                          ? 'BLOCKED ✕'
                          : delivered
                          ? 'ROUTED VIA SVI ✓'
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
        ) : (
          /* TAB 2: ROUTER ON A STICK VS SVI COMPARISON */
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-950">
                    Router on a Stick (ROAS)
                  </span>
                  <span className="rounded bg-amber-200 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-950">
                    L2 Switches + External Router
                  </span>
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-800">
                  <li>• Uses an external router with dot1q subinterfaces (e.g., <span className="font-mono font-bold">f0/0.10</span>).</li>
                  <li>• Traffic travels up and back down a single trunk link (a possible bottleneck).</li>
                  <li>• Used when only Layer 2 switches are available.</li>
                </ul>
              </div>

              <div className="rounded-xl border border-emerald-300 bg-emerald-50/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-950">
                    MLS &amp; SVI (Switched Virtual Interface)
                  </span>
                  <span className="rounded bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    Preferred in Modern Networks ✓
                  </span>
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-800">
                  <li>• Routing happens internally inside the multilayer switch — no extra router needed.</li>
                  <li>• No physical switchport is wasted; one virtual SVI per VLAN (<span className="font-mono font-bold">interface vlan 10</span>).</li>
                  <li>• Has physical switchport bandwidth, handled by the switch CPU.</li>
                </ul>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-700">
                    <th className="py-2 pr-3 font-semibold">Criteria</th>
                    <th className="py-2 px-3 font-semibold">Router on a Stick</th>
                    <th className="py-2 pl-3 font-semibold text-emerald-900">MLS &amp; SVI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px] text-slate-800">
                  <tr>
                    <td className="py-2 pr-3 font-semibold text-slate-900">Routing Hardware</td>
                    <td className="py-2 px-3">External Layer 3 Router</td>
                    <td className="py-2 pl-3 font-semibold text-emerald-900">Internal Multilayer Switch (MLS)</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-semibold text-slate-900">Gateway Interface</td>
                    <td className="py-2 px-3 font-mono">interface f0/0.&lt;vlan&gt;</td>
                    <td className="py-2 pl-3 font-mono font-bold text-emerald-900">interface vlan &lt;id&gt;</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-semibold text-slate-900">Bottleneck Risk</td>
                    <td className="py-2 px-3">Single shared trunk link</td>
                    <td className="py-2 pl-3 font-semibold text-emerald-900">No external trunk bottleneck</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-semibold text-slate-900">Physical Ports Used</td>
                    <td className="py-2 px-3">Requires router uplink port</td>
                    <td className="py-2 pl-3 font-semibold text-emerald-900">Zero physical switchports wasted</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-semibold text-slate-900">Prerequisite</td>
                    <td className="py-2 px-3">Physical port up + dot1q tag</td>
                    <td className="py-2 pl-3 font-semibold text-emerald-900">ip routing + VLAN in vlan.dat</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Synced 3-Step Configuration CLI & Interactive Verification Console */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* 3-Step MLS Configuration CLI */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>MLS &amp; SVI 3-Step Configuration</span>
            <span className="text-emerald-300">Viewing {configSvi.sviName}</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-amber-300">! Step 1: Enable routing (disabled by default on MLS)</div>
            <div className={ipRoutingOn ? 'font-bold text-emerald-300' : 'text-rose-300 line-through'}>
              (conf)# ip routing
            </div>
            <div className="pt-1 text-amber-300">! Step 2: Ensure VLAN exists in VLAN database</div>
            <div className={configSvi.id === 10 && !vlan10Exists ? 'text-rose-300 line-through' : 'font-bold text-indigo-300'}>
              (conf)# vlan {configSvi.id}
            </div>
            <div className="pt-1 text-amber-300">! Step 3: Create SVI &amp; assign gateway IP</div>
            <div className="text-indigo-300">(conf)# interface vlan {configSvi.id}</div>
            <div>(conf-if)# description GW-VLAN{configSvi.id}</div>
            <div className="font-bold text-sky-300">
              (conf-if)# ip address {configSvi.gwIp} 255.255.255.0
            </div>
            <div>(conf-if)# no sh</div>
            <div>(conf-if)# exit</div>
          </div>
        </div>

        {/* Interactive Verification Console */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">Verification</span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'ip-int-br', label: 'ip int br' },
                  { id: 'ip-route', label: 'ip route' },
                  { id: 'show-vlan', label: 'show vlan' },
                  { id: 'ping', label: 'ping' },
                ] as { id: VerifyCmd; label: string }[]
              ).map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => setVerifyCmd(cmd.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-semibold transition-all ${
                    verifyCmd === cmd.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-800 hover:text-slate-950'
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
                <div className="text-slate-300">MLS# show ip interface brief</div>
                <div className={svi10Up ? 'font-bold text-emerald-300' : 'font-bold text-rose-300'}>
                  Vlan10   192.168.10.100  YES manual {svi10Up ? 'up    up' : 'down  down'}
                </div>
                <div className="text-slate-200">Vlan20   192.168.20.100  YES manual up    up</div>
                <div className="text-slate-200">Vlan30   192.168.30.100  YES manual up    up</div>
                <div className="text-slate-200">Vlan40   192.168.40.100  YES manual up    up</div>
              </div>
            )}

            {verifyCmd === 'ip-route' && (
              <div className="space-y-0.5">
                <div className="text-slate-300">MLS# show ip route</div>
                {!ipRoutingOn ? (
                  <div className="font-bold text-rose-300">
                    % IP routing is disabled. Run &quot;(conf)# ip routing&quot; first.
                  </div>
                ) : (
                  <>
                    {svi10Up && (
                      <div className="text-emerald-300">
                        C  192.168.10.0/24 is directly connected, Vlan10
                      </div>
                    )}
                    <div className="text-slate-200">C  192.168.20.0/24 is directly connected, Vlan20</div>
                    <div className="text-indigo-200">C  192.168.30.0/24 is directly connected, Vlan30</div>
                    <div className="text-slate-200">C  192.168.40.0/24 is directly connected, Vlan40</div>
                  </>
                )}
              </div>
            )}

            {verifyCmd === 'show-vlan' && (
              <div className="space-y-0.5">
                <div className="text-slate-300">MLS# show vlan</div>
                {vlan10Exists ? (
                  <div className="text-emerald-300">10   HR          active</div>
                ) : (
                  <div className="font-bold text-rose-300">! VLAN 10 missing from vlan.dat — Vlan10 SVI stays down</div>
                )}
                <div className="text-slate-200">20   IT          active</div>
                <div className="text-slate-200">30   Marketing   active</div>
                <div className="text-slate-200">40   Mgmt        active</div>
              </div>
            )}

            {verifyCmd === 'ping' && (
              <div className="space-y-0.5">
                <div className="text-slate-300">
                  PC1(192.168.10.11)&gt; ping {dstSvi.hostIp}
                </div>
                {canRoute ? (
                  <div className="font-bold text-emerald-300">
                    Reply from {dstSvi.hostIp}: bytes=32 time&lt;1ms TTL=127 (Routed via MLS SVI ✓)
                  </div>
                ) : (
                  <div className="font-bold text-rose-300">
                    Request timed out. ({!vlan10Exists ? 'SVI Vlan10 is down' : 'ip routing is OFF'})
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
            Enable Routing
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            ip routing (global config)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-800">
            SVI Gateway
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            interface vlan &lt;id&gt; + ip address
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-800">
            SVI Stays Down If
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            VLAN does not exist in vlan.dat
          </div>
        </div>
      </div>
    </div>
  );
}
