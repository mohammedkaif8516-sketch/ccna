'use client';

import React, { useState, useEffect, useCallback } from 'react';

type VerifyTab = 'sh-spanning-tree' | 'loop-symptoms' | 'bpdu-basics' | 'stp-states';

export default function StpFundamentalsAndLayer2LoopsVisual() {
  const [stpEnabled, setStpEnabled] = useState<boolean>(true);
  const [loopTick, setLoopTick] = useState<number>(0);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('sh-spanning-tree');

  const resetSim = useCallback(() => {
    setLoopTick(0);
    setIsLooping(false);
  }, []);

  useEffect(() => {
    if (!isLooping) return;
    const timer = setInterval(() => {
      setLoopTick((t) => (t + 1) % 6);
    }, 850);
    return () => clearInterval(timer);
  }, [isLooping]);

  const handleToggleStp = (enabled: boolean) => {
    setStpEnabled(enabled);
    if (!enabled) {
      setIsLooping(true);
      setLoopTick(1);
    } else {
      setIsLooping(false);
      setLoopTick(0);
    }
  };

  const broadcastMultiplier = stpEnabled ? 1 : 12 + loopTick * 18;
  const macFlaps = stpEnabled ? 0 : 4 + loopTick * 9;

  const getCaption = (): string => {
    if (stpEnabled) {
      return 'STP Enabled (Loop-Free Topology): Spanning Tree elects SW1 as Root Bridge, keeps SW2–SW3 in Forwarding, and places SW3’s alternate port in Blocking (BLK) — breaking the Layer 2 loop cleanly.';
    }
    return `STP Disabled (Layer 2 Broadcast Storm!): Without STP, Ethernet frames have no TTL field — PC1’s broadcast circles SW1 → SW2 → SW3 forever, multiplying traffic, saturating links, and causing MAC address table instability.`;
  };

  const bannerClasses = stpEnabled
    ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
    : 'bg-rose-50 text-rose-950 ring-1 ring-rose-200';

  const dotClasses = stpEnabled ? 'bg-emerald-600' : 'animate-pulse bg-rose-600';

  const activeLeg = loopTick % 3;

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200">
              Switching · Spanning Tree (802.1D)
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              STP Fundamentals &amp; Layer 2 Broadcast Loops
            </h3>
          </div>

          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleToggleStp(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                stpEnabled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              STP Enabled (Loop-Free ✓)
            </button>
            <button
              type="button"
              onClick={() => handleToggleStp(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !stpEnabled
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-800 hover:text-slate-950'
              }`}
            >
              STP Disabled (Loop Storm ✕)
            </button>
          </div>
        </div>

        {/* Sub-Controls: Storm Animation & Live Counters */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {!stpEnabled && (
              <>
                <button
                  type="button"
                  onClick={() => setIsLooping((p) => !p)}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 font-mono text-xs font-semibold text-white hover:bg-rose-700"
                >
                  {isLooping ? 'Pause Storm' : 'Resume Storm'}
                </button>
                <button
                  type="button"
                  onClick={resetSim}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-900 hover:bg-slate-50"
                >
                  Reset
                </button>
              </>
            )}
            <span className="font-mono text-[11px] font-bold text-slate-800">
              Ethernet Header: No TTL Field (Loops Forever Without STP)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
            <span
              className={`rounded-md px-2.5 py-1 ${
                stpEnabled
                  ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
                  : 'bg-rose-50 text-rose-950 ring-1 ring-rose-200'
              }`}
            >
              Frames/sec: {broadcastMultiplier}x
            </span>
            <span
              className={`rounded-md px-2.5 py-1 ${
                stpEnabled
                  ? 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
                  : 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
              }`}
            >
              MAC Flaps: {macFlaps}
            </span>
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

      {/* Main Visual Stage: 3-Switch Triangle Loop (SW1, SW2, SW3) + PC1 */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 282" className="h-auto w-full select-none">
              {/* Triangle Edges:
                  SW1 (330, 58) <-> SW2 (165, 178)
                  SW1 (330, 58) <-> SW3 (495, 178)
                  SW2 (165, 178) <-> SW3 (495, 178) */}

              {/* Leg 1: SW1 <-> SW2 */}
              <line
                x1="330"
                y1="58"
                x2="165"
                y2="178"
                stroke={
                  !stpEnabled
                    ? activeLeg === 0
                      ? '#e11d48'
                      : '#fb7185'
                    : '#059669'
                }
                strokeWidth={!stpEnabled && activeLeg === 0 ? '5.5' : '4'}
              />

              {/* Leg 2: SW1 <-> SW3 */}
              <line
                x1="330"
                y1="58"
                x2="495"
                y2="178"
                stroke={
                  !stpEnabled
                    ? activeLeg === 1
                      ? '#e11d48'
                      : '#fb7185'
                    : '#059669'
                }
                strokeWidth={!stpEnabled && activeLeg === 1 ? '5.5' : '4'}
              />

              {/* Leg 3: SW2 <-> SW3 (Blocked by STP when enabled!) */}
              <line
                x1="165"
                y1="178"
                x2="495"
                y2="178"
                stroke={
                  !stpEnabled
                    ? activeLeg === 2
                      ? '#e11d48'
                      : '#fb7185'
                    : '#e11d48'
                }
                strokeWidth={!stpEnabled && activeLeg === 2 ? '5.5' : '3.8'}
                strokeDasharray={stpEnabled ? '7 5' : undefined}
              />

              {/* Link Labels */}
              <text x="218" y="106" className="fill-slate-900 font-mono text-[8px] font-bold">
                {stpEnabled ? 'Gi0/1 (FWD ✓)' : 'LOOP LEG 1 ↻'}
              </text>
              <text x="418" y="106" className="fill-slate-900 font-mono text-[8px] font-bold">
                {stpEnabled ? 'Gi0/1 (FWD ✓)' : 'LOOP LEG 2 ↻'}
              </text>

              {/* Center Badge on Bottom Link */}
              <g transform="translate(254, 162)">
                <rect
                  width="152"
                  height="32"
                  rx="7"
                  fill={stpEnabled ? '#9f1239' : '#e11d48'}
                />
                <text x="76" y="14" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {stpEnabled ? 'STP BLOCKED (BLK) ✕' : 'INFINITE LOOP STORM ↻'}
                </text>
                <text x="76" y="25.5" textAnchor="middle" className="fill-amber-200 font-mono text-[7.5px]">
                  {stpEnabled ? 'Loop Broken Safely' : 'No TTL · Frames Multiply'}
                </text>
              </g>

              {/* SW1 Card (Top Center — Root Bridge) */}
              <g transform="translate(245, 12)">
                <rect width="170" height="54" rx="10" fill="#0f172a" stroke="#10b981" strokeWidth="2.4" />
                <text x="85" y="22" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW1 {stpEnabled ? '(Root Bridge)' : '(No STP)'}
                </text>
                <text x="85" y="39" textAnchor="middle" className="fill-emerald-300 font-mono text-[8px] font-bold">
                  {stpEnabled ? 'All Designated Ports (DP)' : 'Floods Broadcasts'}
                </text>
              </g>

              {/* SW2 Card (Bottom Left) */}
              <g transform="translate(56, 152)">
                <rect
                  width="164"
                  height="54"
                  rx="10"
                  fill="#0f172a"
                  stroke={stpEnabled ? '#059669' : '#e11d48'}
                  strokeWidth="2.2"
                />
                <text x="82" y="22" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW2 (Access)
                </text>
                <text
                  x="82"
                  y="39"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    stpEnabled ? 'fill-sky-300' : 'fill-rose-300'
                  }`}
                >
                  {stpEnabled ? 'Root Port (RP) · FWD' : 'MAC Table Thrashing!'}
                </text>
              </g>

              {/* SW3 Card (Bottom Right) */}
              <g transform="translate(440, 152)">
                <rect
                  width="164"
                  height="54"
                  rx="10"
                  fill="#0f172a"
                  stroke={stpEnabled ? '#d97706' : '#e11d48'}
                  strokeWidth="2.2"
                />
                <text x="82" y="22" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  SW3 (Access)
                </text>
                <text
                  x="82"
                  y="39"
                  textAnchor="middle"
                  className={`font-mono text-[8px] font-bold ${
                    stpEnabled ? 'fill-amber-300' : 'fill-rose-300'
                  }`}
                >
                  {stpEnabled ? 'RP (FWD) + Alt (BLK)' : 'Duplicates Frames!'}
                </text>
              </g>

              {/* Bottom Impact Summary Strip */}
              <g transform="translate(24, 224)">
                <rect
                  width="612"
                  height="46"
                  rx="10"
                  fill="#0f172a"
                  stroke={stpEnabled ? '#059669' : '#e11d48'}
                  strokeWidth="1.8"
                />
                <text x="14" y="19" className="fill-amber-300 font-mono text-[8.5px] font-bold">
                  {stpEnabled
                    ? 'WHY STP MATTERS IN REDUNDANT L2 TOPOLOGIES:'
                    : '3 LAYER 2 LOOP SYMPTOMS:'}
                </text>
                <text x="14" y="36" className="fill-slate-100 font-mono text-[8px]">
                  {stpEnabled
                    ? 'Redundant cables stay physically plugged in for failover while STP logically blocks one path to prevent loops.'
                    : '1) Broadcast Storm saturates bandwidth  2) Multiple frame copies hit hosts  3) MAC address table flaps/corrupts.'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Interactive Verification & Reference Console */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900">
            STP Verification &amp; Core Concepts
          </span>
          <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'sh-spanning-tree', label: 'spanning-tree' },
                { id: 'loop-symptoms', label: '3 Loop Problems' },
                { id: 'bpdu-basics', label: 'BPDUs' },
                { id: 'stp-states', label: 'Port States' },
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
          {verifyTab === 'sh-spanning-tree' && (
            <div className="space-y-0.5">
              <div className="text-slate-100">SW3# show spanning-tree vlan 10</div>
              <div className="text-emerald-300">
                Root ID    Priority 24586 · Address 0011.2233.0001 (This bridge is NOT the root)
              </div>
              <div className="text-sky-300">
                Interface        Role        Sts       Cost      Prio.Nbr Type
              </div>
              <div className="text-emerald-300">
                Gi0/1            Root        FWD       4         128.1    P2p
              </div>
              <div className="font-bold text-rose-300">
                Gi0/2            Altn        BLK       4         128.2    P2p  (Loop prevented!)
              </div>
            </div>
          )}

          {verifyTab === 'loop-symptoms' && (
            <div className="space-y-1">
              <div className="text-rose-300">
                1. Broadcast Storm: Broadcasts multiply around the loop until links/switch CPUs max out.
              </div>
              <div className="text-amber-300">
                2. Duplicate Unicast Frames: Hosts receive multiple copies of the exact same frame.
              </div>
              <div className="text-sky-300">
                3. MAC Database Instability: Switches repeatedly overwrite MAC-to-port entries as looped frames arrive on different ports.
              </div>
            </div>
          )}

          {verifyTab === 'bpdu-basics' && (
            <div className="space-y-1">
              <div className="text-emerald-300">
                • Switches exchange BPDUs (Bridge Protocol Data Units) every 2 seconds (default Hello timer).
              </div>
              <div className="text-sky-300">
                • BPDUs carry Bridge ID (Priority + MAC) and Path Cost so switches build a loop-free tree.
              </div>
            </div>
          )}

          {verifyTab === 'stp-states' && (
            <div className="space-y-1">
              <div className="text-emerald-300">
                • Forwarding (FWD): Sends &amp; receives user data frames and learns MAC addresses.
              </div>
              <div className="text-rose-300">
                • Blocking / Discarding (BLK): Drops user data frames to break loops while still listening to BPDUs.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">
            STP Goal
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Loop-free Layer 2 topology
          </div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-900">
            Without STP
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Broadcast storm &amp; MAC flapping
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-900">
            Control Plane
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            BPDUs (default 2s Hello timer)
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Redundancy
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Links stay ready for failover
          </div>
        </div>
      </div>
    </div>
  );
}
