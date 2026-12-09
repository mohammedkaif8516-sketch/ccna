'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabId = 'simulator' | 'tables' | 'cli';
type OfferSource = 'server' | 'attacker';
type AnimState = 'idle' | 'sending' | 'allowed' | 'dropped';
type VerifyCmd =
  | 'show ip dhcp snooping'
  | 'show ip dhcp snooping vlan 10'
  | 'show run interface f0/0';

const VERIFY_CMDS: VerifyCmd[] = [
  'show ip dhcp snooping',
  'show ip dhcp snooping vlan 10',
  'show run interface f0/0',
];

const SERVER_BINDINGS = [
  { ip: '1.1', mac: 'aaa' },
  { ip: '1.2', mac: 'bbb' },
  { ip: '1.3', mac: 'ccc' },
  { ip: '1.4', mac: 'ddd' },
];

const SWITCH_BINDINGS = [
  { port: 'f0/1', mac: 'aaa', ip: '1.1', vlan: 'VLAN 10' },
  { port: 'f0/2', mac: 'bbb', ip: '1.2', vlan: 'VLAN 10' },
  { port: 'f0/3', mac: 'ccc', ip: '1.3', vlan: 'VLAN 10' },
  { port: 'f1/0', mac: 'ddd', ip: '1.4', vlan: 'VLAN 10' },
];

export default function DhcpSnoopingVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('simulator');
  const [snoopingEnabled, setSnoopingEnabled] = useState<boolean>(true);
  const [f00Trusted, setF00Trusted] = useState<boolean>(true);
  const [offerSource, setOfferSource] = useState<OfferSource>('attacker');
  const [animState, setAnimState] = useState<AnimState>('idle');
  const [selectedCmd, setSelectedCmd] = useState<VerifyCmd>('show ip dhcp snooping');

  const triggerOffer = useCallback((source: OfferSource) => {
    setOfferSource(source);
    setAnimState('sending');
  }, []);

  const handleToggleSnooping = (next: boolean) => {
    setSnoopingEnabled(next);
    setAnimState('idle');
  };

  useEffect(() => {
    if (animState !== 'sending') return;

    const timer = setTimeout(() => {
      if (!snoopingEnabled) {
        setAnimState('allowed');
        return;
      }

      if (offerSource === 'server' && f00Trusted) {
        setAnimState('allowed');
      } else {
        setAnimState('dropped');
      }
    }, 1300);

    return () => clearTimeout(timer);
  }, [animState, snoopingEnabled, offerSource, f00Trusted]);

  const getCaption = (): string => {
    if (activeTab === 'tables') {
      return 'Switch adds Port & VLAN to the binding table—also used by DAI.';
    }
    if (activeTab === 'cli') {
      return '3 steps: enable globally, enable on VLAN, and trust the server port.';
    }
    if (animState === 'sending') {
      return offerSource === 'server'
        ? 'Authorised DHCP Server sends a DHCP Offer into port f0/0...'
        : 'Attacker sends a Rogue DHCP Offer into untrusted port f1/0...';
    }
    if (animState === 'allowed') {
      return offerSource === 'server'
        ? 'Allowed: f0/0 is Trusted. Offer reaches clients and updates binding table.'
        : 'Unprotected: Rogue DHCP Offer from f1/0 reaches clients freely!';
    }
    if (animState === 'dropped') {
      return offerSource === 'server'
        ? 'Dropped: f0/0 is still Untrusted. Enable trust on the DHCP server port.'
        : 'Blocked: f1/0 is Untrusted—DHCP Snooping drops the Rogue Offer.';
    }
    return snoopingEnabled
      ? 'Snooping ON: all ports default to Untrusted except trusted f0/0.'
      : 'Snooping OFF: switch forwards DHCP Offers from any port.';
  };

  const getCliOutput = (): string => {
    if (selectedCmd === 'show ip dhcp snooping') {
      return `Switch DHCP snooping is ${snoopingEnabled ? 'enabled' : 'disabled'}
DHCP snooping is configured on following VLANs:
10
Interface                  Trusted    Rate limit (pps)
-----------------------    -------    ----------------
FastEthernet0/0            ${f00Trusted ? 'yes' : 'no '}        unlimited
FastEthernet0/1            no         unlimited
FastEthernet1/0            no         unlimited`;
    }
    if (selectedCmd === 'show ip dhcp snooping vlan 10') {
      return `MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface
------------------  ---------------  ----------  -------------  ----  --------------------
aaa                 1.1              86400       dhcp-snooping  10    FastEthernet0/1
bbb                 1.2              86400       dhcp-snooping  10    FastEthernet0/2
ccc                 1.3              86400       dhcp-snooping  10    FastEthernet0/3
ddd                 1.4              86400       dhcp-snooping  10    FastEthernet1/0`;
    }
    return `interface FastEthernet0/0
 switchport mode access
 switchport access vlan 10
 ${f00Trusted ? 'ip dhcp snooping trust' : '! (no ip dhcp snooping trust)'}
 no shutdown`;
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
              DHCP Snooping: Trusted vs. Untrusted Ports
            </h3>
          </div>

          {/* View Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'simulator', label: 'Port Trust Sim' },
                { id: 'tables', label: 'Binding Tables' },
                { id: 'cli', label: 'Config & Verify' },
              ] as { id: TabId; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Why It Exists Toggle + Port Trust Toggle */}
        {activeTab === 'simulator' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleToggleSnooping(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  !snoopingEnabled
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Unprotected
              </button>
              <button
                type="button"
                onClick={() => handleToggleSnooping(true)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  snoopingEnabled
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                With DHCP Snooping
              </button>
            </div>

            {snoopingEnabled && (
              <button
                type="button"
                onClick={() => {
                  setF00Trusted((t) => !t);
                  setAnimState('idle');
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  f00Trusted
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                f0/0: {f00Trusted ? 'Trusted ✓' : 'Untrusted (Default)'}
              </button>
            )}
          </div>
        )}

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            animState === 'dropped'
              ? offerSource === 'attacker'
                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : animState === 'allowed' && offerSource === 'attacker'
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : animState === 'allowed' && offerSource === 'server'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              animState === 'allowed' && offerSource === 'attacker'
                ? 'animate-pulse bg-rose-500'
                : animState === 'dropped' && offerSource === 'attacker'
                ? 'bg-emerald-500'
                : animState === 'allowed' && offerSource === 'server'
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* TAB 1: PORT TRUST SIMULATOR */}
      {activeTab === 'simulator' && (
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {/* Action Triggers */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => triggerOffer('attacker')}
              disabled={animState === 'sending'}
              className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
            >
              Send Rogue Offer (f1/0)
            </button>
            <button
              type="button"
              onClick={() => triggerOffer('server')}
              disabled={animState === 'sending'}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
            >
              Send Legit Offer (f0/0)
            </button>
            <button
              type="button"
              onClick={() => setAnimState('idle')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="min-w-[580px]">
              <svg viewBox="0 0 660 275" className="h-auto w-full select-none">
                {/* Link: DHCP Server -> Switch f0/0 */}
                <line
                  x1="160"
                  y1="72"
                  x2="275"
                  y2="118"
                  stroke={
                    snoopingEnabled && f00Trusted
                      ? '#10b981'
                      : animState === 'dropped' && offerSource === 'server'
                      ? '#d97706'
                      : '#94a3b8'
                  }
                  strokeWidth="3"
                  className="transition-all duration-700"
                />

                {/* Link: Attacker -> Switch f1/0 */}
                <line
                  x1="160"
                  y1="205"
                  x2="275"
                  y2="152"
                  stroke={
                    animState === 'dropped' && offerSource === 'attacker'
                      ? '#e11d48'
                      : animState === 'allowed' && offerSource === 'attacker'
                      ? '#e11d48'
                      : '#94a3b8'
                  }
                  strokeWidth="3"
                  strokeDasharray={
                    animState === 'dropped' && offerSource === 'attacker' ? '5 4' : undefined
                  }
                  className="transition-all duration-700"
                />

                {/* Links: Switch -> 3 Clients (f0/1, f0/2, f0/3) */}
                <line
                  x1="395"
                  y1="114"
                  x2="510"
                  y2="56"
                  stroke={animState === 'allowed' ? (offerSource === 'server' ? '#10b981' : '#e11d48') : '#94a3b8'}
                  strokeWidth="2.5"
                />
                <line
                  x1="395"
                  y1="135"
                  x2="510"
                  y2="135"
                  stroke={animState === 'allowed' ? (offerSource === 'server' ? '#10b981' : '#e11d48') : '#94a3b8'}
                  strokeWidth="2.5"
                />
                <line
                  x1="395"
                  y1="156"
                  x2="510"
                  y2="214"
                  stroke={animState === 'allowed' ? (offerSource === 'server' ? '#10b981' : '#e11d48') : '#94a3b8'}
                  strokeWidth="2.5"
                />

                {/* Port Trust Badges */}
                <g transform="translate(192, 62)">
                  <rect
                    width="74"
                    height="18"
                    rx="4"
                    fill={
                      !snoopingEnabled
                        ? '#f1f5f9'
                        : f00Trusted
                        ? '#ecfdf5'
                        : '#fef3c7'
                    }
                    stroke={
                      !snoopingEnabled
                        ? '#cbd5e1'
                        : f00Trusted
                        ? '#10b981'
                        : '#d97706'
                    }
                  />
                  <text
                    x="37"
                    y="12"
                    textAnchor="middle"
                    className={`text-[8px] font-bold ${
                      !snoopingEnabled
                        ? 'fill-slate-600'
                        : f00Trusted
                        ? 'fill-emerald-700'
                        : 'fill-amber-800'
                    }`}
                  >
                    f0/0 {snoopingEnabled ? (f00Trusted ? 'TRUSTED' : 'UNTRUST') : ''}
                  </text>
                </g>

                <g transform="translate(192, 188)">
                  <rect
                    width="74"
                    height="18"
                    rx="4"
                    fill={snoopingEnabled ? '#ffe4e6' : '#f1f5f9'}
                    stroke={snoopingEnabled ? '#e11d48' : '#cbd5e1'}
                  />
                  <text
                    x="37"
                    y="12"
                    textAnchor="middle"
                    className={`text-[8px] font-bold ${
                      snoopingEnabled ? 'fill-rose-700' : 'fill-slate-600'
                    }`}
                  >
                    f1/0 {snoopingEnabled ? 'UNTRUST' : ''}
                  </text>
                </g>

                {/* Client Port Labels */}
                <text x="415" y="96" className="fill-slate-500 font-mono text-[9px]">
                  f0/1 {snoopingEnabled ? '(U)' : ''}
                </text>
                <text x="415" y="130" className="fill-slate-500 font-mono text-[9px]">
                  f0/2 {snoopingEnabled ? '(U)' : ''}
                </text>
                <text x="415" y="182" className="fill-slate-500 font-mono text-[9px]">
                  f0/3 {snoopingEnabled ? '(U)' : ''}
                </text>

                {/* Authorised DHCP Server (Top Left) */}
                <g transform="translate(25, 38)">
                  <rect width="135" height="68" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="67" y="27" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    DHCP Server
                  </text>
                  <text x="67" y="45" textAnchor="middle" className="fill-indigo-600 text-[10px] font-semibold">
                    Authorised
                  </text>
                </g>

                {/* Attacker (Bottom Left) */}
                <g transform="translate(25, 170)">
                  <rect width="135" height="68" rx="10" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
                  <text x="67" y="25" textAnchor="middle" className="fill-rose-900 text-xs font-bold">
                    Attacker
                  </text>
                  <text x="67" y="43" textAnchor="middle" className="fill-rose-600 font-mono text-[9px]">
                    1.4 / ddd
                  </text>
                  <text x="67" y="57" textAnchor="middle" className="fill-rose-700 text-[8px] font-bold">
                    ROGUE DHCP
                  </text>
                </g>

                {/* Central Switch */}
                <g transform="translate(275, 96)">
                  <rect
                    width="120"
                    height="78"
                    rx="10"
                    fill={snoopingEnabled ? '#ecfdf5' : '#f8fafc'}
                    stroke={snoopingEnabled ? '#10b981' : '#64748b'}
                    strokeWidth="2.5"
                    className="transition-all duration-700"
                  />
                  <text x="60" y="28" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    VLAN 10 Switch
                  </text>
                  <rect
                    x="14"
                    y="42"
                    width="92"
                    height="18"
                    rx="4"
                    fill={snoopingEnabled ? '#10b981' : '#64748b'}
                  />
                  <text x="60" y="54" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    {snoopingEnabled ? 'SNOOPING: ON' : 'SNOOPING: OFF'}
                  </text>
                </g>

                {/* 3 Clients (Right) */}
                {[
                  { y: 26, name: 'Client 1', info: '1.1 / aaa' },
                  { y: 105, name: 'Client 2', info: '1.2 / bbb' },
                  { y: 184, name: 'Client 3', info: '1.3 / ccc' },
                ].map((c) => (
                  <g key={c.name} transform={`translate(510, ${c.y})`}>
                    <rect width="125" height="58" rx="8" fill="#f8fafc" stroke="#64748b" strokeWidth="1.8" />
                    <text x="62" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      {c.name}
                    </text>
                    <text x="62" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                      {c.info}
                    </text>
                  </g>
                ))}

                {/* Animated DHCP Offer Packet */}
                {animState !== 'idle' && (
                  <g
                    style={{
                      transform:
                        animState === 'sending'
                          ? offerSource === 'server'
                            ? 'translate(225px, 95px)'
                            : 'translate(225px, 172px)'
                          : animState === 'dropped'
                          ? offerSource === 'server'
                            ? 'translate(260px, 110px)'
                            : 'translate(260px, 158px)'
                          : 'translate(450px, 135px)',
                      transition: 'transform 1300ms ease-in-out, opacity 600ms',
                      opacity: animState === 'dropped' ? 0.35 : 1,
                    }}
                  >
                    <rect
                      x="-44"
                      y="-11"
                      width="88"
                      height="22"
                      rx="6"
                      fill={
                        animState === 'dropped'
                          ? '#e11d48'
                          : offerSource === 'server'
                          ? '#10b981'
                          : '#e11d48'
                      }
                    />
                    <text x="0" y="3" textAnchor="middle" className="fill-white text-[9px] font-bold">
                      {animState === 'dropped'
                        ? 'OFFER DROP ✕'
                        : offerSource === 'server'
                        ? 'DHCP Offer ✓'
                        : 'Rogue Offer!'}
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SERVER VS SWITCH BINDING TABLES */}
      {activeTab === 'tables' && (
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
          {/* Server DHCP Binding Table */}
          <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900">
                Server DHCP Binding Table
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                2 Fields
              </span>
            </div>
            <div className="mt-3 w-full overflow-x-auto">
              <table className="w-full min-w-[240px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                    <th className="py-2 pr-3 font-semibold">IP</th>
                    <th className="py-2 pl-3 font-semibold">MAC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {SERVER_BINDINGS.map((row) => (
                    <tr key={row.ip}>
                      <td className="py-2 pr-3 font-semibold text-slate-800">{row.ip}</td>
                      <td className="py-2 pl-3 text-slate-600">{row.mac}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Switch DHCP Snooping Binding Table */}
          <div className="w-full rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-indigo-950">
                Switch DHCP Snooping Binding Table
              </span>
              <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                4 Fields · Used by DAI
              </span>
            </div>
            <div className="mt-3 w-full overflow-x-auto">
              <table className="w-full min-w-[300px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-indigo-200 text-[11px] uppercase text-indigo-700">
                    <th className="py-2 pr-2 font-semibold">Port</th>
                    <th className="py-2 px-2 font-semibold">MAC</th>
                    <th className="py-2 px-2 font-semibold">IP</th>
                    <th className="py-2 pl-2 font-semibold">VLAN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100 font-mono">
                  {SWITCH_BINDINGS.map((row) => (
                    <tr key={row.port}>
                      <td className="py-2 pr-2 font-semibold text-indigo-900">{row.port}</td>
                      <td className="py-2 px-2 text-slate-700">{row.mac}</td>
                      <td className="py-2 px-2 text-slate-700">{row.ip}</td>
                      <td className="py-2 pl-2 text-emerald-700">{row.vlan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CONFIGURATION & VERIFICATION CLI */}
      {activeTab === 'cli' && (
        <div className="w-full space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {/* 3-Step Config */}
          <div className="w-full overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs text-slate-100">
            <div className="min-w-[420px]">
              <div className="mb-1.5 text-[11px] font-semibold text-slate-400">
                3-Step Configuration
              </div>
              <pre className="leading-relaxed text-emerald-300">
{`(conf)# ip dhcp snooping             ! Step 1: Enable globally
(conf)# ip dhcp snooping vlan 10     ! Step 2: Enable on VLAN
(conf)# interface f0/0
(conf-if)# ip dhcp snooping trust    ! Step 3: Trust server port
(conf-if)# no shutdown`}
              </pre>
            </div>
          </div>

          {/* Interactive Verification Commands */}
          <div className="flex flex-wrap gap-1.5">
            {VERIFY_CMDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => setSelectedCmd(cmd)}
                className={`rounded-md px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                  selectedCmd === cmd
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                # {cmd}
              </button>
            ))}
          </div>

          <div className="w-full overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs text-sky-300">
            <div className="min-w-[520px]">
              <div className="mb-1.5 text-slate-400">SW1# {selectedCmd}</div>
              <pre className="leading-relaxed whitespace-pre">{getCliOutput()}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
