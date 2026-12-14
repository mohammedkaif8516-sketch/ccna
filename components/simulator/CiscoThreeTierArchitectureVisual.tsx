'use client';

import React, { useState, useEffect, useCallback } from 'react';

type LayerId = 'edge' | 'core' | 'distribution' | 'access';
type TrafficFlow = 'wan' | 'inter-vlan';

interface LayerSpec {
  id: LayerId;
  title: string;
  subtitle: string;
  devices: string;
  keyTech: string;
  caption: string;
  accent: string;
}

const LAYER_SPECS: Record<LayerId, LayerSpec> = {
  edge: {
    id: 'edge',
    title: 'Edge Routers & ISPs',
    subtitle: 'External WAN Handoff',
    devices: 'Edge-1 & Edge-2 → ISP 1 & ISP 2',
    keyTech: 'Dual ISP redundancy & WAN routing',
    caption:
      'Edge Routers connect the high-speed Core layer to external ISPs with redundant paths so internet access stays online if one ISP or router fails.',
    accent: '#d97706',
  },
  core: {
    id: 'core',
    title: 'Core Layer',
    subtitle: 'High-Speed Backbone',
    devices: 'Core-1 & Core-2',
    keyTech: 'Fast packet switching + redundant EtherChannel uplinks',
    caption:
      'Core Layer: high-speed backbone that connects the Distribution layers and Edge routers to the ISPs with maximum speed and redundancy.',
    accent: '#4f46e5',
  },
  distribution: {
    id: 'distribution',
    title: 'Distribution Layer',
    subtitle: 'Policy, Inter-VLAN Routing & Aggregation',
    devices: 'Dist-1 (MLS) & Dist-2 (MLS)',
    keyTech: 'SVIs on MLS, ACL policies, EtherChannel aggregation',
    caption:
      'Distribution Layer: aggregates access switches, enforces policies (ACLs), and performs inter-VLAN routing using SVIs on Multilayer Switches.',
    accent: '#059669',
  },
  access: {
    id: 'access',
    title: 'Access Layer',
    subtitle: 'End-Device Connectivity',
    devices: 'Acc-1, Acc-2 → PCs & Servers',
    keyTech: 'L2 switching, VLAN access ports, EtherChannel uplinks',
    caption:
      'Access Layer: connects end devices (PCs and servers) using Layer 2 switching and VLAN access ports, with redundant EtherChannel uplinks to Distribution.',
    accent: '#0284c7',
  },
};

export default function CiscoThreeTierArchitectureVisual() {
  const [selectedLayer, setSelectedLayer] = useState<LayerId>('distribution');
  const [flow, setFlow] = useState<TrafficFlow>('wan');
  const [failPrimary, setFailPrimary] = useState<boolean>(false);
  const [step, setStep] = useState<number>(3); // wan: 0..3 (Access->Dist->Core->ISP), inter-vlan: 0..2 (Acc1->Dist->Acc2)
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = flow === 'wan' ? 3 : 2;
  const isWan = flow === 'wan';

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleFlowChange = (next: TrafficFlow) => {
    setFlow(next);
    setStep(next === 'wan' ? 3 : 2);
    setIsPlaying(false);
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
    }, 1300);
    return () => clearInterval(timer);
  }, [isPlaying, maxStep]);

  const activeLayerSpec = LAYER_SPECS[selectedLayer];

  const getCaption = (): string => {
    if (failPrimary) {
      return isWan
        ? 'Failover Active (Dist-1 & Core-1 Down): traffic reroutes automatically over redundant EtherChannel uplinks via Dist-2 → Core-2 → Edge-2 → ISP 2 — no single point of failure.'
        : 'Failover Active (Dist-1 Down): inter-VLAN traffic from Acc-1 automatically fails over to redundant MLS Dist-2 (SVIs) and reaches Servers on Acc-2 without interruption.';
    }

    if (isWan) {
      if (step === 0) {
        return 'Step 0 (Access Layer): PC on Acc-1 (VLAN 10 access port) sends outbound internet traffic up the redundant EtherChannel uplink.';
      }
      if (step === 1) {
        return 'Step 1 (Distribution Layer): Dist-1 (MLS) aggregates Acc-1, applies ACL security policies, and forwards traffic up the EtherChannel to the Core.';
      }
      if (step === 2) {
        return 'Step 2 (Core Layer): Core-1 provides high-speed backbone switching and forwards traffic toward the Edge routers.';
      }
      return 'Step 3 (Edge → ISP): Edge-1 connects the Core backbone to ISP 1, completing the Access → Distribution → Core → Edge/ISP flow.';
    }

    if (step === 0) {
      return 'Step 0 (Access Ingress): PC in VLAN 10 on Acc-1 sends traffic to a Server in VLAN 20 via its Distribution SVI gateway.';
    }
    if (step === 1) {
      return 'Step 1 (Distribution SVI Routing): Dist-1 (MLS) routes between VLAN 10 and VLAN 20 locally and enforces ACL policies — traffic does not need to hit the Core layer.';
    }
    return 'Step 2 (Access Egress): Dist-1 sends the routed VLAN 20 frame down the EtherChannel uplink to Acc-2, delivering it to the Server.';
  };

  // Path highlight booleans
  const useRightPath = failPrimary;

  const acc1ToDist1Active = !useRightPath && step >= 1;
  const acc1ToDist2Active = useRightPath && step >= 1;

  const dist1ToCore1Active = isWan && !useRightPath && step >= 2;
  const dist2ToCore2Active = isWan && useRightPath && step >= 2;

  const core1ToEdge1Active = isWan && !useRightPath && step >= 3;
  const core2ToEdge2Active = isWan && useRightPath && step >= 3;

  const dist1ToAcc2Active = !isWan && !useRightPath && step >= 2;
  const dist2ToAcc2Active = !isWan && useRightPath && step >= 2;

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200">
              Network Design · 3-Tier Model
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Cisco 3-Tier Network Architecture (Core, Distribution &amp; Access)
            </h3>
          </div>

          {/* Traffic Flow Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleFlowChange('wan')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isWan
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Access → Core → ISP
            </button>
            <button
              type="button"
              onClick={() => handleFlowChange('inter-vlan')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isWan
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              Local Inter-VLAN (SVI)
            </button>
          </div>
        </div>

        {/* Sub-Controls: Redundancy Failover + Playback */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFailPrimary((v) => !v)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors ${
                failPrimary
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {failPrimary
                ? 'Restore Dist-1 & Core-1'
                : '⚡ Fail Primary Path (Test Redundancy)'}
            </button>

            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(['edge', 'core', 'distribution', 'access'] as LayerId[]).map((lid) => (
                <button
                  key={lid}
                  type="button"
                  onClick={() => setSelectedLayer(lid)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold capitalize transition-all ${
                    selectedLayer === lid
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-800 hover:text-slate-950'
                  }`}
                >
                  {lid === 'edge' ? 'Edge/ISP' : lid}
                </button>
              ))}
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Trace Flow'}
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

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            failPrimary
              ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              failPrimary ? 'animate-pulse bg-amber-600' : 'bg-emerald-600'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: 3-Tier Hierarchical SVG Topology */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 356" className="h-auto w-full select-none">
              {/* HORIZONTAL LAYER BANDS (Clickable) */}
              {/* Edge / ISP Band */}
              <g onClick={() => setSelectedLayer('edge')} className="cursor-pointer">
                <rect
                  x="12"
                  y="10"
                  width="636"
                  height="64"
                  rx="10"
                  fill={selectedLayer === 'edge' ? '#fffbeb' : '#f8fafc'}
                  stroke={selectedLayer === 'edge' ? '#d97706' : '#cbd5e1'}
                  strokeWidth={selectedLayer === 'edge' ? '2.2' : '1.2'}
                />
                <text x="24" y="34" className="fill-amber-950 font-mono text-[10px] font-bold">
                  WAN / EDGE
                </text>
                <text x="24" y="50" className="fill-slate-800 font-mono text-[8.5px] font-semibold">
                  Edge Routers → ISPs
                </text>
              </g>

              {/* Core Layer Band */}
              <g onClick={() => setSelectedLayer('core')} className="cursor-pointer">
                <rect
                  x="12"
                  y="84"
                  width="636"
                  height="74"
                  rx="10"
                  fill={selectedLayer === 'core' ? '#eef2ff' : '#f8fafc'}
                  stroke={selectedLayer === 'core' ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={selectedLayer === 'core' ? '2.2' : '1.2'}
                />
                <text x="24" y="112" className="fill-indigo-950 font-mono text-[10px] font-bold">
                  1. CORE LAYER
                </text>
                <text x="24" y="128" className="fill-slate-800 font-mono text-[8.5px] font-semibold">
                  High-Speed Backbone
                </text>
              </g>

              {/* Distribution Layer Band */}
              <g onClick={() => setSelectedLayer('distribution')} className="cursor-pointer">
                <rect
                  x="12"
                  y="168"
                  width="636"
                  height="80"
                  rx="10"
                  fill={selectedLayer === 'distribution' ? '#ecfdf5' : '#f8fafc'}
                  stroke={selectedLayer === 'distribution' ? '#059669' : '#cbd5e1'}
                  strokeWidth={selectedLayer === 'distribution' ? '2.2' : '1.2'}
                />
                <text x="24" y="198" className="fill-emerald-950 font-mono text-[10px] font-bold">
                  2. DISTRIBUTION
                </text>
                <text x="24" y="214" className="fill-slate-800 font-mono text-[8.5px] font-semibold">
                  SVIs · ACLs · Aggregation
                </text>
              </g>

              {/* Access Layer Band */}
              <g onClick={() => setSelectedLayer('access')} className="cursor-pointer">
                <rect
                  x="12"
                  y="258"
                  width="636"
                  height="88"
                  rx="10"
                  fill={selectedLayer === 'access' ? '#f0f9ff' : '#f8fafc'}
                  stroke={selectedLayer === 'access' ? '#0284c7' : '#cbd5e1'}
                  strokeWidth={selectedLayer === 'access' ? '2.2' : '1.2'}
                />
                <text x="24" y="290" className="fill-sky-950 font-mono text-[10px] font-bold">
                  3. ACCESS LAYER
                </text>
                <text x="24" y="306" className="fill-slate-800 font-mono text-[8.5px] font-semibold">
                  L2 Switching · VLAN Ports
                </text>
                <text x="24" y="321" className="fill-slate-800 font-mono text-[8px] font-semibold">
                  PCs &amp; Servers
                </text>
              </g>

              {/* REDUNDANT INTER-TIER LINKS */}
              {/* Core <-> Edge Links */}
              <line
                x1="280"
                y1="96"
                x2="280"
                y2="62"
                stroke={failPrimary ? '#e11d48' : core1ToEdge1Active ? '#d97706' : '#94a3b8'}
                strokeWidth={core1ToEdge1Active ? '4' : '2.4'}
                strokeDasharray={failPrimary ? '5 4' : undefined}
              />
              <line
                x1="500"
                y1="96"
                x2="500"
                y2="62"
                stroke={core2ToEdge2Active ? '#d97706' : '#94a3b8'}
                strokeWidth={core2ToEdge2Active ? '4' : '2.4'}
              />

              {/* Core-1 <-> Core-2 Redundant Link */}
              <line
                x1="340"
                y1="120"
                x2="440"
                y2="120"
                stroke={failPrimary ? '#cbd5e1' : '#6366f1'}
                strokeWidth="2.8"
                strokeDasharray="5 3"
              />

              {/* Distribution <-> Core Cross-Mesh Links (EtherChannel Uplinks) */}
              <line
                x1="280"
                y1="184"
                x2="280"
                y2="144"
                stroke={failPrimary ? '#e11d48' : dist1ToCore1Active ? '#4f46e5' : '#94a3b8'}
                strokeWidth={dist1ToCore1Active ? '4.5' : '2.6'}
                strokeDasharray={failPrimary ? '5 4' : undefined}
              />
              <line
                x1="298"
                y1="184"
                x2="482"
                y2="144"
                stroke="#94a3b8"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <line
                x1="482"
                y1="184"
                x2="298"
                y2="144"
                stroke="#94a3b8"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <line
                x1="500"
                y1="184"
                x2="500"
                y2="144"
                stroke={dist2ToCore2Active ? '#4f46e5' : '#94a3b8'}
                strokeWidth={dist2ToCore2Active ? '4.5' : '2.6'}
              />
              {/* EtherChannel Indicator Rings (Dist <-> Core) */}
              <ellipse cx="280" cy="164" rx="14" ry="6" fill="#4f46e5" fillOpacity="0.2" stroke="#4f46e5" strokeWidth="1.5" />
              <ellipse cx="500" cy="164" rx="14" ry="6" fill="#4f46e5" fillOpacity="0.2" stroke="#4f46e5" strokeWidth="1.5" />
              <text x="580" y="167" textAnchor="middle" className="fill-indigo-900 font-mono text-[8px] font-bold">
                EtherChannel Uplinks
              </text>

              {/* Dist-1 <-> Dist-2 Peer Link */}
              <line
                x1="340"
                y1="208"
                x2="440"
                y2="208"
                stroke={failPrimary ? '#cbd5e1' : '#059669'}
                strokeWidth="2.8"
                strokeDasharray="5 3"
              />

              {/* Access <-> Distribution Cross-Mesh Links (EtherChannel Uplinks) */}
              <line
                x1="280"
                y1="272"
                x2="280"
                y2="232"
                stroke={failPrimary ? '#e11d48' : acc1ToDist1Active ? '#059669' : '#94a3b8'}
                strokeWidth={acc1ToDist1Active ? '4.5' : '2.6'}
                strokeDasharray={failPrimary ? '5 4' : undefined}
              />
              <line
                x1="298"
                y1="272"
                x2="482"
                y2="232"
                stroke={acc1ToDist2Active ? '#059669' : '#94a3b8'}
                strokeWidth={acc1ToDist2Active ? '4.5' : '2.2'}
                strokeDasharray={acc1ToDist2Active ? undefined : '4 4'}
              />
              <line
                x1="482"
                y1="272"
                x2="298"
                y2="232"
                stroke={dist1ToAcc2Active ? '#059669' : '#94a3b8'}
                strokeWidth={dist1ToAcc2Active ? '4.5' : '2.2'}
                strokeDasharray={dist1ToAcc2Active ? undefined : '4 4'}
              />
              <line
                x1="500"
                y1="272"
                x2="500"
                y2="232"
                stroke={dist2ToAcc2Active ? '#059669' : '#94a3b8'}
                strokeWidth={dist2ToAcc2Active ? '4.5' : '2.6'}
              />
              {/* EtherChannel Indicator Rings (Acc <-> Dist) */}
              <ellipse cx="280" cy="252" rx="14" ry="6" fill="#059669" fillOpacity="0.2" stroke="#059669" strokeWidth="1.5" />
              <ellipse cx="500" cy="252" rx="14" ry="6" fill="#059669" fillOpacity="0.2" stroke="#059669" strokeWidth="1.5" />
              <text x="580" y="255" textAnchor="middle" className="fill-emerald-900 font-mono text-[8px] font-bold">
                EtherChannel Uplinks
              </text>

              {/* DEVICE NODES */}
              {/* Edge-1 + ISP 1 */}
              <g transform="translate(216, 20)">
                <rect
                  width="128"
                  height="42"
                  rx="8"
                  fill="#0f172a"
                  stroke={core1ToEdge1Active ? '#f59e0b' : '#475569'}
                  strokeWidth={core1ToEdge1Active ? '2.6' : '1.6'}
                />
                <text x="64" y="18" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  Edge-1 → ISP 1
                </text>
                <text x="64" y="33" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-semibold">
                  {core1ToEdge1Active ? 'WAN ACTIVE ✓' : 'Primary WAN Edge'}
                </text>
              </g>

              {/* Edge-2 + ISP 2 */}
              <g transform="translate(436, 20)">
                <rect
                  width="128"
                  height="42"
                  rx="8"
                  fill="#0f172a"
                  stroke={core2ToEdge2Active ? '#f59e0b' : '#475569'}
                  strokeWidth={core2ToEdge2Active ? '2.6' : '1.6'}
                />
                <text x="64" y="18" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                  Edge-2 → ISP 2
                </text>
                <text x="64" y="33" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-semibold">
                  {core2ToEdge2Active ? 'FAILOVER WAN ✓' : 'Redundant WAN'}
                </text>
              </g>

              {/* Core-1 */}
              <g transform="translate(220, 96)">
                <rect
                  width="120"
                  height="48"
                  rx="9"
                  fill={failPrimary ? '#4c0519' : '#0f172a'}
                  stroke={failPrimary ? '#fb7185' : dist1ToCore1Active ? '#818cf8' : '#4f46e5'}
                  strokeWidth="2.2"
                />
                <text x="60" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  Core-1
                </text>
                <text
                  x="60"
                  y="37"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    failPrimary ? 'fill-rose-300' : 'fill-indigo-200'
                  }`}
                >
                  {failPrimary ? 'DEVICE DOWN ✕' : 'Fast Backbone'}
                </text>
              </g>

              {/* Core-2 */}
              <g transform="translate(440, 96)">
                <rect
                  width="120"
                  height="48"
                  rx="9"
                  fill="#0f172a"
                  stroke={dist2ToCore2Active ? '#818cf8' : '#4f46e5'}
                  strokeWidth={dist2ToCore2Active ? '2.8' : '2'}
                />
                <text x="60" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  Core-2
                </text>
                <text x="60" y="37" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  {dist2ToCore2Active ? 'CARRYING WAN ✓' : 'Redundant Core'}
                </text>
              </g>

              {/* Dist-1 (MLS) */}
              <g transform="translate(220, 184)">
                <rect
                  width="120"
                  height="48"
                  rx="9"
                  fill={failPrimary ? '#4c0519' : '#0f172a'}
                  stroke={failPrimary ? '#fb7185' : acc1ToDist1Active ? '#34d399' : '#059669'}
                  strokeWidth="2.2"
                />
                <text x="60" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  Dist-1 (MLS)
                </text>
                <text
                  x="60"
                  y="37"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    failPrimary ? 'fill-rose-300' : 'fill-emerald-300'
                  }`}
                >
                  {failPrimary ? 'DEVICE DOWN ✕' : 'SVIs · ACL Policy'}
                </text>
              </g>

              {/* Dist-2 (MLS) */}
              <g transform="translate(440, 184)">
                <rect
                  width="120"
                  height="48"
                  rx="9"
                  fill="#0f172a"
                  stroke={acc1ToDist2Active ? '#34d399' : '#059669'}
                  strokeWidth={acc1ToDist2Active ? '2.8' : '2'}
                />
                <text x="60" y="21" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  Dist-2 (MLS)
                </text>
                <text x="60" y="37" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  {acc1ToDist2Active ? 'ACTIVE FAILOVER ✓' : 'SVIs · ACL Policy'}
                </text>
              </g>

              {/* Acc-1 + PCs */}
              <g transform="translate(216, 272)">
                <rect
                  width="128"
                  height="62"
                  rx="9"
                  fill="#0f172a"
                  stroke="#0284c7"
                  strokeWidth="2.2"
                />
                <text x="64" y="20" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  Acc-1 (L2 Switch)
                </text>
                <rect x="10" y="28" width="108" height="24" rx="5" fill="#0369a1" />
                <text x="64" y="43.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  PCs · VLAN 10 (Src)
                </text>
              </g>

              {/* Acc-2 + Servers */}
              <g transform="translate(436, 272)">
                <rect
                  width="128"
                  height="62"
                  rx="9"
                  fill="#0f172a"
                  stroke={!isWan && step >= 2 ? '#10b981' : '#0284c7'}
                  strokeWidth={!isWan && step >= 2 ? '2.8' : '2.2'}
                />
                <text x="64" y="20" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  Acc-2 (L2 Switch)
                </text>
                <rect
                  x="10"
                  y="28"
                  width="108"
                  height="24"
                  rx="5"
                  fill={!isWan && step >= 2 ? '#059669' : '#0369a1'}
                />
                <text x="64" y="43.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {!isWan && step >= 2 ? 'Servers · VLAN 20 ✓' : 'Servers · VLAN 20'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Selected Layer Deep-Dive Card */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-100 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <span className="font-bold text-emerald-300">
            Selected Tier: {activeLayerSpec.title} ({activeLayerSpec.subtitle})
          </span>
          <span className="text-amber-300">{activeLayerSpec.devices}</span>
        </div>
        <div className="mt-2 space-y-1 text-[11px]">
          <div className="text-white">{activeLayerSpec.caption}</div>
          <div className="text-sky-300">Key Technologies: {activeLayerSpec.keyTech}</div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Core Layer
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Fast backbone · Links distribution &amp; edge routers
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            Distribution Layer
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Policies, inter-VLAN routing (SVIs) &amp; aggregation
          </div>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-sky-900">
            Access Layer
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            End devices (PCs/servers), L2 switching &amp; VLAN ports
          </div>
        </div>
      </div>
    </div>
  );
}
