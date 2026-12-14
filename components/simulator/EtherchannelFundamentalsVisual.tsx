'use client';

import React, { useState } from 'react';

type BundleMode = 'without' | 'with';
type MethodId = 'manual' | 'dynamic';
type LayerScope = 'l2' | 'l3';

interface PhysicalLink {
  id: string;
  port: string;
  up: boolean;
}

const INITIAL_LINKS: PhysicalLink[] = [
  { id: 'l1', port: 'Fa0/0', up: true },
  { id: 'l2', port: 'Fa0/1', up: true },
  { id: 'l3', port: 'Fa0/2', up: true },
  { id: 'l4', port: 'Fa0/3', up: true },
];

export default function EtherchannelFundamentalsVisual() {
  const [mode, setMode] = useState<BundleMode>('with');
  const [links, setLinks] = useState<PhysicalLink[]>(INITIAL_LINKS);
  const [method, setMethod] = useState<MethodId>('dynamic');
  const [layerScope, setLayerScope] = useState<LayerScope>('l2');

  const isBundled = mode === 'with';

  const toggleLink = (id: string) => {
    setLinks((prev) =>
      prev.map((lnk) => (lnk.id === id ? { ...lnk, up: !lnk.up } : lnk))
    );
  };

  const resetLinks = () => {
    setLinks(INITIAL_LINKS);
  };

  const upLinks = links.filter((l) => l.up);
  const firstUpId = upLinks[0]?.id ?? null;
  const primaryFailedWithoutBundle = !isBundled && !links[0].up;

  const activeForwardingCount = isBundled
    ? upLinks.length
    : firstUpId
    ? 1
    : 0;
  const blockedCount = isBundled
    ? 0
    : Math.max(0, upLinks.length - 1);
  const activeMbps = activeForwardingCount * 100;

  const getLinkState = (
    lnk: PhysicalLink
  ): 'forwarding' | 'blocked' | 'down' => {
    if (!lnk.up) return 'down';
    if (isBundled) return 'forwarding';
    return lnk.id === firstUpId ? 'forwarding' : 'blocked';
  };

  const getCaption = (): string => {
    if (upLinks.length === 0) {
      return 'All 4 physical links are DOWN — connectivity between SW1 and SW2 is completely lost.';
    }

    if (!isBundled) {
      if (primaryFailedWithoutBundle) {
        return `Primary Link Fa0/0 Failed (No EtherChannel): STP must recalculate before unblocking ${
          upLinks[0].port
        } — still limited to 100 Mbps (${blockedCount} other link${
          blockedCount === 1 ? '' : 's'
        } stay blocked).`;
      }
      return `Without EtherChannel: STP blocks ${blockedCount} of ${upLinks.length} parallel links to prevent Layer 2 loops, wasting 75% of available uplink bandwidth (only 100 Mbps active).`;
    }

    if (upLinks.length < 4) {
      return `Member Link Failure Inside Port-Channel 1: traffic continues smoothly across the remaining ${upLinks.length} links (${activeMbps} Mbps) with ZERO STP recalculation!`;
    }

    return `With EtherChannel (Port-Channel 1 · ${layerScope.toUpperCase()}): all 4 physical links act as 1 logical link (${activeMbps} Mbps aggregate) — STP sees a single link and blocks zero ports.`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200">
              EtherChannel · Fundamentals
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Link Aggregation (Port-Channel / LAG) &amp; STP Behaviour
            </h3>
          </div>

          {/* Primary Mode Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('without')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isBundled
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              Without EtherChannel
            </button>
            <button
              type="button"
              onClick={() => setMode('with')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isBundled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              With EtherChannel (Bundle)
            </button>
          </div>
        </div>

        {/* Sub-Controls: Link Failure Toggles + L2/L3 Scope */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-700">
              Toggle Physical Links:
            </span>
            {links.map((lnk) => (
              <button
                key={lnk.id}
                type="button"
                onClick={() => toggleLink(lnk.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  lnk.up
                    ? 'bg-emerald-100 text-emerald-900 ring-1 ring-inset ring-emerald-300 hover:bg-emerald-200'
                    : 'bg-rose-100 text-rose-900 ring-1 ring-inset ring-rose-300 hover:bg-rose-200'
                }`}
              >
                {lnk.port}: {lnk.up ? 'UP' : 'DOWN ✕'}
              </button>
            ))}
            <button
              type="button"
              onClick={resetLinks}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>

          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setLayerScope('l2')}
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                layerScope === 'l2'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              L2 Switches
            </button>
            <button
              type="button"
              onClick={() => setLayerScope('l3')}
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                layerScope === 'l3'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              L3 Devices
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            upLinks.length === 0
              ? 'bg-rose-50 text-rose-900 ring-1 ring-rose-200'
              : !isBundled
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              upLinks.length === 0
                ? 'animate-pulse bg-rose-600'
                : !isBundled
                ? 'bg-amber-600'
                : 'bg-emerald-600'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: SW1 <-> 4 Parallel Links / Port-Channel Bundle <-> SW2 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
              {/* 4 Physical Links (Clickable inside SVG too) */}
              {links.map((lnk, idx) => {
                const y = 44 + idx * 42;
                const state = getLinkState(lnk);
                const stroke =
                  state === 'forwarding'
                    ? '#059669'
                    : state === 'blocked'
                    ? '#d97706'
                    : '#e11d48';

                return (
                  <g
                    key={lnk.id}
                    onClick={() => toggleLink(lnk.id)}
                    className="cursor-pointer"
                  >
                    <line
                      x1="176"
                      y1={y}
                      x2="484"
                      y2={y}
                      stroke={stroke}
                      strokeWidth={state === 'forwarding' ? '4.5' : '2.8'}
                      strokeDasharray={state === 'forwarding' ? undefined : '6 5'}
                      className="transition-all duration-300"
                    />

                    {/* Port Labels */}
                    <text
                      x="196"
                      y={y - 7}
                      className="fill-slate-800 font-mono text-[8.5px] font-bold"
                    >
                      {lnk.port}
                    </text>
                    <text
                      x="464"
                      y={y - 7}
                      textAnchor="end"
                      className="fill-slate-800 font-mono text-[8.5px] font-bold"
                    >
                      {lnk.port}
                    </text>

                    {/* Status Pill when NOT Bundled or when DOWN */}
                    {(!isBundled || state === 'down') && (
                      <g transform={`translate(256, ${y - 11})`}>
                        <rect
                          width="148"
                          height="22"
                          rx="11"
                          fill={
                            state === 'forwarding'
                              ? '#059669'
                              : state === 'blocked'
                              ? '#d97706'
                              : '#e11d48'
                          }
                        />
                        <text
                          x="74"
                          y="14"
                          textAnchor="middle"
                          className="fill-white font-mono text-[8.5px] font-bold"
                        >
                          {state === 'forwarding'
                            ? 'FORWARDING (100M) ✓'
                            : state === 'blocked'
                            ? 'STP BLOCKED (0M) ✕'
                            : 'LINK FAILED (DOWN)'}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Logical EtherChannel Bundle Ring Overlay (When Bundled) */}
              {isBundled && (
                <g transform="translate(262, 22)">
                  <ellipse
                    cx="68"
                    cy="86"
                    rx="66"
                    ry="78"
                    fill="#4f46e5"
                    fillOpacity="0.14"
                    stroke="#4f46e5"
                    strokeWidth="2.8"
                  />
                  <rect x="4" y="64" width="128" height="44" rx="10" fill="#0f172a" stroke="#6366f1" strokeWidth="2" />
                  <text x="68" y="82" textAnchor="middle" className="fill-emerald-300 font-mono text-[9.5px] font-bold">
                    Port-Channel 1
                  </text>
                  <text x="68" y="98" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    {activeForwardingCount} Active · {activeMbps} Mbps
                  </text>
                </g>
              )}

              {/* SW1 / MLS1 Node (Left) */}
              <g transform="translate(18, 28)">
                <rect
                  width="158"
                  height="160"
                  rx="12"
                  fill="#0f172a"
                  stroke={isBundled ? '#059669' : '#d97706'}
                  strokeWidth="2.4"
                />
                <text x="79" y="28" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  {layerScope === 'l2' ? 'SW1 (L2 Switch)' : 'MLS1 / R1 (L3)'}
                </text>
                <text x="79" y="46" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-semibold">
                  4 × 100 Mbps Uplinks
                </text>
                <rect x="14" y="62" width="130" height="36" rx="7" fill="#1e293b" />
                <text x="79" y="77" textAnchor="middle" className="fill-slate-200 font-mono text-[8px]">
                  STP Topology View:
                </text>
                <text
                  x="79"
                  y="91"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    isBundled ? 'fill-emerald-300' : 'fill-amber-300'
                  }`}
                >
                  {isBundled ? '1 Logical Link ✓' : '4 Parallel Links !'}
                </text>
                <rect
                  x="14"
                  y="110"
                  width="130"
                  height="34"
                  rx="7"
                  fill={isBundled ? '#065f46' : '#78350f'}
                />
                <text x="79" y="125" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  Active Bandwidth
                </text>
                <text x="79" y="138" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  {activeMbps} / 400 Mbps
                </text>
              </g>

              {/* SW2 / MLS2 Node (Right) */}
              <g transform="translate(484, 28)">
                <rect
                  width="158"
                  height="160"
                  rx="12"
                  fill="#0f172a"
                  stroke={isBundled ? '#059669' : '#d97706'}
                  strokeWidth="2.4"
                />
                <text x="79" y="28" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  {layerScope === 'l2' ? 'SW2 (L2 Switch)' : 'MLS2 / R2 (L3)'}
                </text>
                <text x="79" y="46" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px] font-semibold">
                  {layerScope === 'l2' ? 'L2 Port-Channel' : 'L3 EtherChannel'}
                </text>
                <rect x="14" y="62" width="130" height="36" rx="7" fill="#1e293b" />
                <text x="79" y="77" textAnchor="middle" className="fill-slate-200 font-mono text-[8px]">
                  Blocked Ports:
                </text>
                <text
                  x="79"
                  y="91"
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-bold ${
                    blockedCount === 0 ? 'fill-emerald-300' : 'fill-amber-300'
                  }`}
                >
                  {blockedCount} Port{blockedCount === 1 ? '' : 's'} Blocked
                </text>
                <rect x="14" y="110" width="130" height="34" rx="7" fill="#1e293b" />
                <text x="79" y="125" textAnchor="middle" className="fill-slate-200 font-mono text-[8px]">
                  On Single Link Loss:
                </text>
                <text
                  x="79"
                  y="138"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    isBundled ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  {isBundled ? 'Zero STP Recalc ✓' : 'STP Recalculates !'}
                </text>
              </g>

              {/* Bottom Alias Strip */}
              <g transform="translate(18, 204)">
                <rect width="624" height="28" rx="7" fill="#0f172a" />
                <text x="312" y="17.5" textAnchor="middle" className="fill-slate-100 font-mono text-[9.5px] font-semibold">
                  Also called: Port-Channel · Link Aggregation Group (LAG) · Port-Aggregation  |  EtherChannel = Cisco term
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Establishment Methods Selector Cards */}
      <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
        <button
          type="button"
          onClick={() => setMethod('manual')}
          className={`rounded-xl border p-3.5 text-left shadow-sm transition-all ${
            method === 'manual'
              ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-300'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">
              1. Manual Link (Static)
            </span>
            <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              mode on
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-700">
            Configured manually on both ends without any negotiation protocol. Both sides must be set to <span className="font-mono font-bold text-slate-900">on</span>.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMethod('dynamic')}
          className={`rounded-xl border p-3.5 text-left shadow-sm transition-all ${
            method === 'dynamic'
              ? 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-300'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900">
              2. Dynamic Link (Negotiated)
            </span>
            <span className="rounded bg-emerald-700 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              LACP / PAgP
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-700">
            Established dynamically using a link-aggregation negotiation protocol — <span className="font-mono font-bold text-slate-900">LACP</span> (open standard) or <span className="font-mono font-bold text-slate-900">PAgP</span> (Cisco proprietary).
          </p>
        </button>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-800">
            Other Names
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Port-Channel · LAG · Port-Aggregation
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
            STP Behaviour
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Bundle seen as 1 link · No member blocked
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-800">
            Methods &amp; Scope
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Manual (on) · Dynamic (LACP/PAgP) · L2 &amp; L3
          </div>
        </div>
      </div>
    </div>
  );
}
