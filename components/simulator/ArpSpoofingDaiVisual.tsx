'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ArpSender = 'attacker' | 'genuine';
type AnimPhase = 'idle' | 'sending' | 'checking' | 'result';

interface BindingRow {
  port: string;
  mac: string;
  ip: string;
  vlan: string;
}

const SNOOPING_TABLE: BindingRow[] = [
  { port: 'f0/1', mac: 'aaa', ip: '1.1', vlan: 'VLAN 10' },
  { port: 'f0/2', mac: 'bbb', ip: '1.2', vlan: 'VLAN 10' },
  { port: 'f0/3', mac: 'ccc', ip: '1.3', vlan: 'VLAN 10' },
  { port: 'f1/0', mac: 'ddd', ip: '1.4', vlan: 'VLAN 10' },
];

export default function ArpSpoofingDaiVisual() {
  const [daiEnabled, setDaiEnabled] = useState<boolean>(false);
  const [sender, setSender] = useState<ArpSender>('attacker');
  const [phase, setPhase] = useState<AnimPhase>('idle');

  const triggerArp = useCallback((who: ArpSender) => {
    setSender(who);
    setPhase('sending');
  }, []);

  const handleToggleDai = (next: boolean) => {
    setDaiEnabled(next);
    setPhase('idle');
  };

  useEffect(() => {
    if (phase === 'idle' || phase === 'result') return;

    const timer = setTimeout(() => {
      if (phase === 'sending') {
        setPhase(daiEnabled ? 'checking' : 'result');
      } else if (phase === 'checking') {
        setPhase('result');
      }
    }, 1300);

    return () => clearTimeout(timer);
  }, [phase, daiEnabled]);

  const isSpoofBlocked = daiEnabled && sender === 'attacker' && phase === 'result';
  const isSpoofSucceeded = !daiEnabled && sender === 'attacker' && phase === 'result';
  const isGenuineAllowed = sender === 'genuine' && phase === 'result';

  const getCaption = (): string => {
    if (phase === 'idle') {
      return daiEnabled
        ? 'DAI ON: Switch validates untrusted ARP packets against the DHCP Snooping table.'
        : 'DAI OFF: Switch forwards any ARP packet without checking IP-to-MAC bindings.';
    }
    if (phase === 'sending') {
      return sender === 'attacker'
        ? 'Attacker on f1/0 sends spoofed ARP claiming IP 1.1 / MAC aaa...'
        : 'Genuine Host on f0/1 sends valid ARP for IP 1.1 / MAC aaa...';
    }
    if (phase === 'checking') {
      return sender === 'attacker'
        ? 'DAI checks f1/0 in Snooping Table: expects (1.4 / ddd), got (1.1 / aaa)!'
        : 'DAI checks f0/1 in Snooping Table: matches (1.1 / aaa) on VLAN 10.';
    }
    if (isSpoofBlocked) {
      return 'Blocked: Mismatch detected—DAI immediately drops the spoofed ARP packet.';
    }
    if (isSpoofSucceeded) {
      return 'Attack succeeds: Attacker impersonates 1.1/aaa and accesses internal resources.';
    }
    return 'Verified: Genuine ARP matches the binding table and is forwarded normally.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              L2 Security
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              ARP Spoofing vs. Dynamic ARP Inspection (DAI)
            </h3>
          </div>

          {/* Why It Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleToggleDai(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !daiEnabled
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unprotected
            </button>
            <button
              type="button"
              onClick={() => handleToggleDai(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                daiEnabled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With DAI
            </button>
          </div>
        </div>

        {/* Action Triggers */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => triggerArp('attacker')}
              disabled={phase === 'sending' || phase === 'checking'}
              className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
            >
              Send Spoofed ARP (f1/0)
            </button>
            <button
              type="button"
              onClick={() => triggerArp('genuine')}
              disabled={phase === 'sending' || phase === 'checking'}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
            >
              Send Genuine ARP (f0/1)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPhase('idle')}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isSpoofBlocked || isGenuineAllowed
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : isSpoofSucceeded
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : phase === 'checking'
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isSpoofBlocked || isGenuineAllowed
                ? 'bg-emerald-500'
                : isSpoofSucceeded
                ? 'animate-pulse bg-rose-500'
                : phase === 'checking'
                ? 'bg-amber-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Topology Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 265" className="h-auto w-full select-none">
              {/* Link: Genuine Host (f0/1) -> Switch */}
              <line
                x1="155"
                y1="68"
                x2="275"
                y2="118"
                stroke={isGenuineAllowed ? '#10b981' : '#94a3b8'}
                strokeWidth={sender === 'genuine' && phase !== 'idle' ? '3.5' : '2.5'}
                className="transition-all duration-700"
              />

              {/* Link: Attacker (f1/0) -> Switch */}
              <line
                x1="155"
                y1="198"
                x2="275"
                y2="152"
                stroke={
                  isSpoofBlocked || isSpoofSucceeded
                    ? '#e11d48'
                    : '#94a3b8'
                }
                strokeWidth={sender === 'attacker' && phase !== 'idle' ? '3.5' : '2.5'}
                strokeDasharray={isSpoofBlocked ? '5 4' : undefined}
                className="transition-all duration-700"
              />

              {/* Link: Switch -> Internal Resources / Uplink (f0/0) */}
              <line
                x1="395"
                y1="118"
                x2="505"
                y2="68"
                stroke={
                  isSpoofSucceeded
                    ? '#e11d48'
                    : isGenuineAllowed
                    ? '#10b981'
                    : '#94a3b8'
                }
                strokeWidth={isSpoofSucceeded || isGenuineAllowed ? '3.5' : '2.5'}
                className="transition-all duration-700"
              />

              {/* Link: Switch -> DHCP Server */}
              <line
                x1="395"
                y1="152"
                x2="505"
                y2="198"
                stroke="#94a3b8"
                strokeWidth="2.5"
              />

              {/* Port Labels */}
              <text x="195" y="82" className="fill-slate-600 font-mono text-[9px] font-semibold">
                f0/1 {daiEnabled ? '(Untrusted)' : ''}
              </text>
              <text
                x="195"
                y="196"
                className={`font-mono text-[9px] font-semibold ${
                  daiEnabled ? 'fill-rose-600' : 'fill-slate-600'
                }`}
              >
                f1/0 {daiEnabled ? '(Untrusted)' : ''}
              </text>
              <text
                x="410"
                y="82"
                className={`font-mono text-[9px] font-semibold ${
                  daiEnabled ? 'fill-emerald-700' : 'fill-slate-600'
                }`}
              >
                f0/0 {daiEnabled ? '(DAI Trust)' : ''}
              </text>

              {/* Genuine Host (Top Left) */}
              <g transform="translate(25, 34)">
                <rect width="130" height="68" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                <text x="65" y="25" textAnchor="middle" className="fill-emerald-950 text-xs font-bold">
                  Genuine Host
                </text>
                <text x="65" y="43" textAnchor="middle" className="fill-emerald-700 font-mono text-[10px]">
                  IP: 1.1 | MAC: aaa
                </text>
                <text x="65" y="58" textAnchor="middle" className="fill-emerald-600 text-[8px] font-semibold">
                  AUTHORISED
                </text>
              </g>

              {/* Attacker (Bottom Left) */}
              <g transform="translate(25, 164)">
                <rect width="130" height="68" rx="10" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                <text x="65" y="24" textAnchor="middle" className="fill-rose-900 text-xs font-bold">
                  Attacker
                </text>
                <text x="65" y="40" textAnchor="middle" className="fill-rose-600 font-mono text-[9px]">
                  Real: 1.4 / ddd
                </text>
                <rect x="14" y="46" width="102" height="16" rx="4" fill="#e11d48" />
                <text x="65" y="57" textAnchor="middle" className="fill-white text-[8px] font-bold">
                  SPOOFING 1.1 / aaa
                </text>
              </g>

              {/* Central Switch */}
              <g transform="translate(275, 96)">
                <rect
                  width="120"
                  height="78"
                  rx="10"
                  fill={
                    phase === 'checking'
                      ? '#fffbeb'
                      : daiEnabled
                      ? '#ecfdf5'
                      : '#f8fafc'
                  }
                  stroke={
                    phase === 'checking'
                      ? '#d97706'
                      : daiEnabled
                      ? '#10b981'
                      : '#64748b'
                  }
                  strokeWidth="2.5"
                  className="transition-all duration-500"
                />
                <text x="60" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  VLAN 10 Switch
                </text>
                <rect
                  x="16"
                  y="42"
                  width="88"
                  height="18"
                  rx="4"
                  fill={
                    phase === 'checking'
                      ? '#d97706'
                      : daiEnabled
                      ? '#10b981'
                      : '#64748b'
                  }
                />
                <text x="60" y="54" textAnchor="middle" className="fill-white text-[9px] font-bold">
                  {phase === 'checking'
                    ? 'CHECKING TABLE'
                    : daiEnabled
                    ? 'DAI: ENABLED'
                    : 'DAI: OFF'}
                </text>
              </g>

              {/* Internal Resource / Gateway (Top Right) */}
              <g transform="translate(505, 34)">
                <rect
                  width="130"
                  height="68"
                  rx="10"
                  fill={isSpoofSucceeded ? '#fff1f2' : '#eef2ff'}
                  stroke={isSpoofSucceeded ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2"
                  className="transition-all duration-700"
                />
                <text x="65" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Internal Server
                </text>
                <text x="65" y="44" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {isSpoofSucceeded
                    ? 'Impersonated!'
                    : isGenuineAllowed
                    ? 'Valid ARP Accepted'
                    : 'Protected Resource'}
                </text>
              </g>

              {/* DHCP Server (Bottom Right) */}
              <g transform="translate(505, 164)">
                <rect width="130" height="68" rx="10" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" />
                <text x="65" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  DHCP Server
                </text>
                <text x="65" y="44" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  Builds Snooping DB
                </text>
              </g>

              {/* Animated ARP Packet */}
              {phase !== 'idle' && (
                <g
                  style={{
                    transform:
                      phase === 'sending'
                        ? sender === 'attacker'
                          ? 'translate(220px, 168px)'
                          : 'translate(220px, 94px)'
                        : phase === 'checking'
                        ? 'translate(335px, 135px)'
                        : isSpoofBlocked
                        ? 'translate(255px, 155px)'
                        : 'translate(450px, 94px)',
                    transition: 'transform 1250ms ease-in-out, opacity 600ms',
                    opacity: isSpoofBlocked ? 0.4 : 1,
                  }}
                >
                  <rect
                    x="-48"
                    y="-11"
                    width="96"
                    height="22"
                    rx="6"
                    fill={
                      isSpoofBlocked
                        ? '#e11d48'
                        : isSpoofSucceeded
                        ? '#e11d48'
                        : sender === 'genuine'
                        ? '#10b981'
                        : '#f59e0b'
                    }
                  />
                  <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {isSpoofBlocked
                      ? 'ARP DROPPED ✕'
                      : sender === 'attacker'
                      ? 'ARP: 1.1 / aaa'
                      : 'Valid ARP ✓'}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Split: Synced DHCP Snooping Binding Table & DAI CLI */}
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
        {/* DHCP Snooping Binding Table (Highlighted during DAI lookup) */}
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              DHCP Snooping Binding Table
            </span>
            <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
              DAI Lookup Source
            </span>
          </div>

          <div className="mt-2.5 w-full overflow-x-auto">
            <table className="w-full min-w-[280px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <th className="py-1.5 pr-2 font-semibold">Port</th>
                  <th className="py-1.5 px-2 font-semibold">MAC</th>
                  <th className="py-1.5 px-2 font-semibold">IP</th>
                  <th className="py-1.5 pl-2 font-semibold">VLAN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {SNOOPING_TABLE.map((row) => {
                  const isAttackerRow =
                    daiEnabled &&
                    sender === 'attacker' &&
                    (phase === 'checking' || phase === 'result') &&
                    row.port === 'f1/0';
                  const isGenuineRow =
                    daiEnabled &&
                    sender === 'genuine' &&
                    (phase === 'checking' || phase === 'result') &&
                    row.port === 'f0/1';

                  return (
                    <tr
                      key={row.port}
                      className={`transition-colors duration-500 ${
                        isAttackerRow
                          ? 'bg-rose-50 font-bold text-rose-800'
                          : isGenuineRow
                          ? 'bg-emerald-50 font-bold text-emerald-800'
                          : 'text-slate-700'
                      }`}
                    >
                      <td className="py-1.5 pr-2">{row.port}</td>
                      <td className="py-1.5 px-2">{row.mac}</td>
                      <td className="py-1.5 px-2">{row.ip}</td>
                      <td className="py-1.5 pl-2">{row.vlan}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3-Step DAI Configuration CLI */}
        <div className="w-full overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-100 shadow-sm">
          <div className="min-w-[300px]">
            <div className="mb-2 text-[11px] font-semibold text-slate-400">
              Cisco IOS — DAI Configuration
            </div>
            <pre className="leading-relaxed text-emerald-300">
{`! Step 1: Enable DHCP Snooping first
(conf)# ip dhcp snooping
(conf)# ip dhcp snooping vlan 10

! Step 2: Enable DAI on VLAN
(conf)# ip arp inspection vlan 10

! Step 3: Trust authorised uplink/port
(conf)# int f0/0
(conf-if)# ip arp inspection trust
(conf-if)# no sh`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
