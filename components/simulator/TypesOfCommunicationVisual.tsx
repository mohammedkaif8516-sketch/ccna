'use client';

import React, { useState, useEffect, useCallback } from 'react';

type CommType = 'unicast' | 'multicast' | 'broadcast' | 'anycast';
type IpVersion = 'ipv4' | 'ipv6';

interface CommMeta {
  id: CommType;
  label: string;
  pattern: string;
  caption: string;
}

const COMM_TYPES: CommMeta[] = [
  {
    id: 'unicast',
    label: 'Unicast',
    pattern: 'One-to-One',
    caption: 'Unicast (One-to-One): Sender transmits directly to a single specific destination host (R1).',
  },
  {
    id: 'multicast',
    label: 'Multicast',
    pattern: 'One-to-Group',
    caption: 'Multicast (One-to-Group): Delivers only to subscribed group members (R1 & R3); others ignore it.',
  },
  {
    id: 'broadcast',
    label: 'Broadcast',
    pattern: 'One-to-All',
    caption: 'Broadcast (One-to-All): Delivers to every single host on the network (R1, R2, R3, R4).',
  },
  {
    id: 'anycast',
    label: 'Anycast',
    pattern: 'One-to-Nearest',
    caption: 'Anycast (One-to-Nearest): Multiple nodes share one IP; network routes to the closest node.',
  },
];

const RECEIVERS = [
  { id: 'r1', name: 'Receiver R1', y: 18, groupMember: true, anycastHops: null },
  { id: 'r2', name: 'Receiver R2', y: 74, groupMember: false, anycastHops: 1 },
  { id: 'r3', name: 'Receiver R3', y: 130, groupMember: true, anycastHops: null },
  { id: 'r4', name: 'Receiver R4', y: 186, groupMember: false, anycastHops: 3 },
];

export default function TypesOfCommunicationVisual() {
  const [ipVersion, setIpVersion] = useState<IpVersion>('ipv4');
  const [commType, setCommType] = useState<CommType>('unicast');
  const [nearestDown, setNearestDown] = useState<boolean>(false);
  const [step, setStep] = useState<number>(0); // 0=idle, 1=at network, 2=delivered
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const isBroadcastBlockedInIpv6 = ipVersion === 'ipv6' && commType === 'broadcast';

  const triggerSend = useCallback(() => {
    setStep(1);
    setIsPlaying(true);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      setStep((prev) => {
        if (prev === 1) return 2;
        setIsPlaying(false);
        return 2;
      });
    }, 1000);
    return () => clearTimeout(timer);
  }, [isPlaying, step]);

  const handleCommChange = (next: CommType) => {
    setCommType(next);
    setStep(0);
    setIsPlaying(false);
  };

  const handleIpChange = (next: IpVersion) => {
    setIpVersion(next);
    setStep(0);
    setIsPlaying(false);
  };

  const isTargetReceiver = (r: (typeof RECEIVERS)[number]): boolean => {
    if (isBroadcastBlockedInIpv6) return false;
    if (commType === 'unicast') return r.id === 'r1';
    if (commType === 'multicast') return r.groupMember;
    if (commType === 'broadcast') return true;
    // Anycast: nearest available among R2 (1 hop) and R4 (3 hops)
    if (!nearestDown) return r.id === 'r2';
    return r.id === 'r4';
  };

  const getCaption = (): string => {
    if (isBroadcastBlockedInIpv6) {
      return 'IPv6 has NO Broadcast — broadcasting was completely removed and replaced by Multicast.';
    }
    if (commType === 'anycast') {
      if (ipVersion === 'ipv6' && step === 0) {
        return 'Anycast (introduced in IPv6): R2 (1 hop) and R4 (3 hops) share the same Anycast address.';
      }
      return nearestDown
        ? 'Anycast Failover: R2 is offline, so traffic automatically routes to next-nearest R4 (3 hops).'
        : 'Anycast (One-to-Nearest): Traffic routes exclusively to nearest node R2 (1 hop away).';
    }
    const found = COMM_TYPES.find((c) => c.id === commType) ?? COMM_TYPES[0];
    return found.caption;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Traffic Delivery
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Unicast, Multicast, Broadcast &amp; Anycast
            </h3>
          </div>

          {/* IPv4 vs IPv6 Comparison Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleIpChange('ipv4')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                ipVersion === 'ipv4'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              IPv4 Mode
            </button>
            <button
              type="button"
              onClick={() => handleIpChange('ipv6')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                ipVersion === 'ipv6'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              IPv6 Mode
            </button>
          </div>
        </div>

        {/* 4 Communication Type Selectors + Action Trigger */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {COMM_TYPES.map((item) => {
              const isSelected = commType === item.id;
              const isRemoved = ipVersion === 'ipv6' && item.id === 'broadcast';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleCommChange(item.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? isRemoved
                        ? 'bg-rose-600 text-white'
                        : 'bg-emerald-600 text-white'
                      : isRemoved
                      ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 hover:bg-rose-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {item.label}
                  {isRemoved ? ' (No IPv6)' : ''}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {commType === 'anycast' && (
              <button
                type="button"
                onClick={() => {
                  setNearestDown((d) => !d);
                  setStep(0);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  nearestDown
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {nearestDown ? 'Restore Nearest (R2)' : 'Fail Nearest (R2)'}
              </button>
            )}

            {isBroadcastBlockedInIpv6 ? (
              <button
                type="button"
                onClick={() => handleCommChange('multicast')}
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Use IPv6 Multicast Instead →
              </button>
            ) : (
              <button
                type="button"
                onClick={triggerSend}
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                Send Packet
              </button>
            )}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isBroadcastBlockedInIpv6
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isBroadcastBlockedInIpv6 ? 'animate-pulse bg-rose-500' : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Delivery Topology Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* Link: Sender -> Network */}
              <line
                x1="155"
                y1="125"
                x2="255"
                y2="125"
                stroke={isBroadcastBlockedInIpv6 ? '#e11d48' : '#4f46e5'}
                strokeWidth="3.5"
                strokeDasharray={isBroadcastBlockedInIpv6 ? '6 5' : undefined}
              />

              {/* Links: Network -> 4 Receivers */}
              {RECEIVERS.map((r) => {
                const target = isTargetReceiver(r);
                const cy = r.y + 22;
                return (
                  <line
                    key={r.id}
                    x1="375"
                    y1="125"
                    x2="475"
                    y2={cy}
                    stroke={
                      isBroadcastBlockedInIpv6
                        ? '#e2e8f0'
                        : target
                        ? '#10b981'
                        : '#cbd5e1'
                    }
                    strokeWidth={target ? '3.5' : '2'}
                    strokeDasharray={!target ? '5 4' : undefined}
                    className="transition-all duration-500"
                  />
                );
              })}

              {/* Sender Node (Left) */}
              <g transform="translate(20, 78)">
                <rect width="135" height="94" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                <text x="67" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Sender Host
                </text>
                <text x="67" y="46" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-semibold">
                  {ipVersion.toUpperCase()} Traffic
                </text>
                <rect
                  x="16"
                  y="58"
                  width="103"
                  height="20"
                  rx="5"
                  fill={isBroadcastBlockedInIpv6 ? '#e11d48' : '#4f46e5'}
                />
                <text x="67" y="71" textAnchor="middle" className="fill-white text-[9px] font-bold">
                  {COMM_TYPES.find((c) => c.id === commType)?.pattern}
                </text>
              </g>

              {/* Network / Router Hub (Center) */}
              <g transform="translate(255, 78)">
                <rect
                  width="120"
                  height="94"
                  rx="12"
                  fill={isBroadcastBlockedInIpv6 ? '#fff1f2' : '#f8fafc'}
                  stroke={isBroadcastBlockedInIpv6 ? '#e11d48' : '#64748b'}
                  strokeWidth="2.2"
                />
                <text x="60" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Network
                </text>
                <text x="60" y="46" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {commType === 'unicast'
                    ? '1 Destination'
                    : commType === 'multicast'
                    ? 'Group Filter'
                    : commType === 'broadcast'
                    ? ipVersion === 'ipv6'
                      ? 'Not Supported'
                      : 'All Hosts'
                    : 'Nearest Path'}
                </text>
                <rect
                  x="12"
                  y="58"
                  width="96"
                  height="20"
                  rx="5"
                  fill={isBroadcastBlockedInIpv6 ? '#e11d48' : '#10b981'}
                />
                <text x="60" y="71" textAnchor="middle" className="fill-white text-[8.5px] font-bold">
                  {isBroadcastBlockedInIpv6 ? 'NO BROADCAST ✕' : 'DELIVERING ✓'}
                </text>
              </g>

              {/* 4 Receiver Nodes (Right) */}
              {RECEIVERS.map((r) => {
                const target = isTargetReceiver(r);
                const isR2Down = commType === 'anycast' && r.id === 'r2' && nearestDown;

                let roleBadge = 'Idle';
                if (isBroadcastBlockedInIpv6) {
                  roleBadge = 'IPv6: No Bcast';
                } else if (commType === 'unicast') {
                  roleBadge = r.id === 'r1' ? 'Target (1:1) ✓' : 'Ignored';
                } else if (commType === 'multicast') {
                  roleBadge = r.groupMember ? 'Group Member ✓' : 'Not Subscribed';
                } else if (commType === 'broadcast') {
                  roleBadge = 'All Receive ✓';
                } else if (commType === 'anycast') {
                  if (r.id === 'r2') {
                    roleBadge = nearestDown ? 'Nearest (DOWN ✕)' : 'Nearest · 1 Hop ✓';
                  } else if (r.id === 'r4') {
                    roleBadge = nearestDown ? 'Next Nearest · 3 Hops ✓' : 'Anycast · 3 Hops';
                  } else {
                    roleBadge = 'Other Host';
                  }
                }

                return (
                  <g key={r.id} transform={`translate(475, ${r.y})`}>
                    <rect
                      width="165"
                      height="44"
                      rx="8"
                      fill={
                        isR2Down
                          ? '#fff1f2'
                          : target
                          ? '#ecfdf5'
                          : '#f8fafc'
                      }
                      stroke={
                        isR2Down
                          ? '#e11d48'
                          : target
                          ? '#10b981'
                          : '#cbd5e1'
                      }
                      strokeWidth={target || isR2Down ? '2' : '1.5'}
                      className="transition-all duration-500"
                    />
                    <text x="12" y="18" className="fill-slate-900 text-[11px] font-bold">
                      {r.name}
                    </text>
                    <text
                      x="12"
                      y="34"
                      className={`font-mono text-[9px] font-semibold ${
                        isR2Down
                          ? 'fill-rose-600'
                          : target
                          ? 'fill-emerald-700'
                          : 'fill-slate-400'
                      }`}
                    >
                      {roleBadge}
                    </text>
                    {target && (
                      <circle
                        cx="148"
                        cy="22"
                        r={step === 2 ? '7' : '5'}
                        fill="#10b981"
                        className="transition-all duration-500"
                      />
                    )}
                  </g>
                );
              })}

              {/* Animated Traveling Pulse from Sender -> Network */}
              {!isBroadcastBlockedInIpv6 && step >= 1 && (
                <circle
                  cx={step === 1 ? 205 : 315}
                  cy="125"
                  r="7"
                  fill="#4f46e5"
                  className="transition-all duration-700"
                />
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Quick Reference Cards */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {COMM_TYPES.map((item) => {
          const isRemoved = ipVersion === 'ipv6' && item.id === 'broadcast';
          return (
            <div
              key={item.id}
              onClick={() => handleCommChange(item.id)}
              className={`cursor-pointer rounded-xl border px-3 py-2.5 shadow-sm transition-colors ${
                commType === item.id
                  ? isRemoved
                    ? 'border-rose-300 bg-rose-50/50'
                    : 'border-indigo-400 bg-indigo-50/60'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="text-xs font-bold text-slate-900">{item.label}</div>
              <div
                className={`mt-0.5 text-[11px] font-semibold ${
                  isRemoved ? 'text-rose-600' : 'text-indigo-700'
                }`}
              >
                {isRemoved ? 'Removed in IPv6' : item.pattern}
              </div>
              <div className="mt-0.5 text-[10px] text-slate-500">
                {item.id === 'anycast'
                  ? 'Introduced in IPv6'
                  : item.id === 'multicast'
                  ? 'Replaces broadcast in IPv6'
                  : item.id === 'broadcast'
                  ? 'IPv4 only'
                  : 'IPv4 & IPv6'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
