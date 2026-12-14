'use client';

import React, { useState } from 'react';

type MethodId = 'manual' | 'lacp' | 'pagp';
type LacpSubMode = 'active' | 'passive';
type PagpSubMode = 'desirable' | 'auto';
type LogicalRole = 'trunk' | 'access' | 'l3';
type ActiveStep = 'step1' | 'step2' | 'verify';
type VerifyCmd =
  | 'ec-summary'
  | 'ec-detail'
  | 'run-int'
  | 'ip-int-br'
  | 'show-int'
  | 'show-log';

const MEMBER_PORTS = ['f0/0', 'f0/1', 'f0/2', 'f0/3'];

export default function EtherchannelConfigurationVisual() {
  const [method, setMethod] = useState<MethodId>('lacp');
  const [lacpMode, setLacpMode] = useState<LacpSubMode>('active');
  const [pagpMode, setPagpMode] = useState<PagpSubMode>('desirable');
  const [logicalRole, setLogicalRole] = useState<LogicalRole>('trunk');
  const [activeStep, setActiveStep] = useState<ActiveStep>('step1');
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('ec-summary');

  const activeModeKeyword =
    method === 'manual' ? 'on' : method === 'lacp' ? lacpMode : pagpMode;

  const step1Desc =
    method === 'manual'
      ? 'port channel 10'
      : method === 'lacp'
      ? 'LACP_SW2'
      : 'PAgP_SW2';

  const protocolLabel =
    method === 'manual' ? 'Manual (Static)' : method === 'lacp' ? 'LACP' : 'PAgP';

  const summaryProtocolCol =
    method === 'manual' ? '-' : method === 'lacp' ? 'LACP' : 'PAgP';

  const poStateFlag = logicalRole === 'l3' ? 'RU' : 'SU';

  const accentHex =
    method === 'manual' ? '#d97706' : method === 'lacp' ? '#059669' : '#4f46e5';

  const getCaption = (): string => {
    if (activeStep === 'step1') {
      if (method === 'manual') {
        return 'Step 1 (Manual Bundle): "channel-group 10 mode on" on f0/0–3 statically bundles the 4 ports and auto-creates logical interface Port-Channel 10.';
      }
      if (method === 'lacp') {
        return `Step 1 (LACP Bundle): "channel-protocol lacp" + "channel-group 10 mode ${lacpMode}" on f0/0–3 creates logical Port-Channel 10 using IEEE 802.3ad.`;
      }
      return `Step 1 (PAgP Bundle): "channel-protocol pagp" + "channel-group 10 mode ${pagpMode}" on f0/0–3 creates logical Port-Channel 10 using Cisco PAgP.`;
    }

    if (activeStep === 'step2') {
      if (logicalRole === 'trunk') {
        return 'Step 2 (Logical Po10 · Trunk): configure trunking and allowed VLANs (1,10,20,30,40) once on "interface port-channel 10" — settings apply across the bundle.';
      }
      if (logicalRole === 'access') {
        return 'Step 2 (Logical Po10 · Access): configure "switchport mode access" and VLAN membership on logical interface Port-Channel 10.';
      }
      return 'Step 2 (Logical Po10 · L3 Routed): convert the bundle with "no switchport" and assign the routed IP address directly on Port-Channel 10.';
    }

    return 'Verification: confirm Po10 is UP (SU for L2 / RU for L3) and all 4 physical members (f0/0–f0/3) show bundled flag (P) via "show etherchannel summary".';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200">
              EtherChannel · Config
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              EtherChannel Configuration: Manual, LACP &amp; PAgP (Po10)
            </h3>
          </div>

          {/* Method Switcher */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'manual', label: 'Manual (on)' },
                { id: 'lacp', label: 'LACP' },
                { id: 'pagp', label: 'PAgP' },
              ] as { id: MethodId; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMethod(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  method === item.id
                    ? item.id === 'manual'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : item.id === 'lacp'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Controls: Protocol Mode + Step 2 Role + Workflow Focus */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {method === 'lacp' && (
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <span className="px-1.5 text-[10.5px] font-bold text-slate-700">Mode:</span>
                {(['active', 'passive'] as LacpSubMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setLacpMode(m)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
                      lacpMode === m
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}

            {method === 'pagp' && (
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <span className="px-1.5 text-[10.5px] font-bold text-slate-700">Mode:</span>
                {(['desirable', 'auto'] as PagpSubMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPagpMode(m)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
                      pagpMode === m
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}

            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <span className="px-1.5 text-[10.5px] font-bold text-slate-700">Po10 Role:</span>
              {(
                [
                  { id: 'trunk', label: 'Trunk' },
                  { id: 'access', label: 'Access' },
                  { id: 'l3', label: 'L3 Routed' },
                ] as { id: LogicalRole; label: string }[]
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setLogicalRole(r.id)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
                    logicalRole === r.id
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'step1', label: '1. Bundle f0/0-3' },
                { id: 'step2', label: '2. Config Po10' },
                { id: 'verify', label: '3. Verify' },
              ] as { id: ActiveStep; label: string }[]
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveStep(s.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                  activeStep === s.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            method === 'manual'
              ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
              : method === 'lacp'
              ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-950 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: accentHex }}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: SW1 (f0/0-3 -> Po10) <-> SW2 Topology */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 240" className="h-auto w-full select-none">
              {/* 4 Physical Member Links: f0/0 - f0/3 */}
              {MEMBER_PORTS.map((port, idx) => {
                const y = 44 + idx * 38;
                return (
                  <g key={port}>
                    <line
                      x1="176"
                      y1={y}
                      x2="484"
                      y2={y}
                      stroke={accentHex}
                      strokeWidth={activeStep === 'step1' ? '4.2' : '3.2'}
                      className="transition-all duration-300"
                    />
                    <text
                      x="194"
                      y={y - 6}
                      className="fill-slate-900 font-mono text-[8.5px] font-bold"
                    >
                      {port}
                    </text>
                    <text
                      x="466"
                      y={y - 6}
                      textAnchor="end"
                      className="fill-slate-900 font-mono text-[8.5px] font-bold"
                    >
                      {port}
                    </text>
                  </g>
                );
              })}

              {/* Center Logical Port-Channel 10 Ring & Badge */}
              <g
                transform="translate(244, 18)"
                onClick={() => setActiveStep('step2')}
                className="cursor-pointer"
              >
                <ellipse
                  cx="86"
                  cy="83"
                  rx="82"
                  ry="76"
                  fill={accentHex}
                  fillOpacity="0.14"
                  stroke={accentHex}
                  strokeWidth={activeStep === 'step2' ? '3.4' : '2.4'}
                />
                <rect
                  x="10"
                  y="48"
                  width="152"
                  height="70"
                  rx="11"
                  fill="#0f172a"
                  stroke={accentHex}
                  strokeWidth="2.2"
                />
                <text x="86" y="68" textAnchor="middle" className="fill-emerald-300 font-mono text-[10px] font-bold">
                  Port-Channel 10 ({poStateFlag})
                </text>
                <text x="86" y="84" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {protocolLabel} · mode {activeModeKeyword}
                </text>
                <text x="86" y="102" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-semibold">
                  {logicalRole === 'trunk'
                    ? 'Trunk: VLAN 1,10,20,30,40'
                    : logicalRole === 'access'
                    ? 'Access: VLAN 10'
                    : 'L3: 10.10.10.1 /30'}
                </text>
              </g>

              {/* SW1 Box (Left) */}
              <g
                transform="translate(18, 22)"
                onClick={() => setActiveStep('step1')}
                className="cursor-pointer"
              >
                <rect
                  width="158"
                  height="158"
                  rx="12"
                  fill="#0f172a"
                  stroke={activeStep === 'step1' ? accentHex : '#334155'}
                  strokeWidth={activeStep === 'step1' ? '2.8' : '2'}
                />
                <text x="79" y="25" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW1
                </text>
                <rect x="12" y="36" width="134" height="44" rx="7" fill="#1e293b" stroke={accentHex} />
                <text x="79" y="53" textAnchor="middle" className="fill-indigo-200 font-mono text-[8px] font-bold">
                  Step 1 · Physical Range
                </text>
                <text x="79" y="69" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-bold">
                  int range f0/0-3
                </text>

                <rect x="12" y="90" width="134" height="54" rx="7" fill="#1e293b" stroke="#64748b" />
                <text x="79" y="107" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Step 2 · Logical Intf
                </text>
                <text x="79" y="122" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  int port-channel 10
                </text>
                <text x="79" y="136" textAnchor="middle" className="fill-slate-200 font-mono text-[7.5px]">
                  Auto-created by Step 1
                </text>
              </g>

              {/* SW2 Box (Right) */}
              <g
                transform="translate(484, 22)"
                onClick={() => setActiveStep('verify')}
                className="cursor-pointer"
              >
                <rect
                  width="158"
                  height="158"
                  rx="12"
                  fill="#0f172a"
                  stroke={activeStep === 'verify' ? '#059669' : '#334155'}
                  strokeWidth={activeStep === 'verify' ? '2.8' : '2'}
                />
                <text x="79" y="25" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW2 (Peer)
                </text>
                <rect x="12" y="36" width="134" height="44" rx="7" fill="#1e293b" />
                <text x="79" y="53" textAnchor="middle" className="fill-slate-200 font-mono text-[8px]">
                  Matching Bundle:
                </text>
                <text x="79" y="69" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-bold">
                  Po10 · {protocolLabel}
                </text>

                <rect x="12" y="90" width="134" height="54" rx="7" fill="#065f46" />
                <text x="79" y="109" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  4/4 Members UP (P) ✓
                </text>
                <text x="79" y="126" textAnchor="middle" className="fill-emerald-100 font-mono text-[8px]">
                  f0/0–f0/3 Bundled
                </text>
                <text x="79" y="139" textAnchor="middle" className="fill-emerald-200 font-mono text-[7.5px]">
                  {logicalRole === 'l3' ? 'Peer IP: 10.10.10.2' : 'Matching Trunk/Access'}
                </text>
              </g>

              {/* Bottom 2-Step Rule Bar */}
              <g transform="translate(18, 196)">
                <rect width="624" height="32" rx="8" fill="#0f172a" />
                <text x="312" y="20" textAnchor="middle" className="fill-slate-100 font-mono text-[9.5px] font-semibold">
                  Workflow: Step 1 bundles f0/0–3 &amp; spawns Port-Channel 10  →  Step 2 applies Trunk / Access / L3 settings on Po10.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Step 1 & Step 2 Cisco IOS Configuration Blocks */}
      <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
        {/* Step 1 CLI */}
        <div
          onClick={() => setActiveStep('step1')}
          className={`cursor-pointer rounded-xl border bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm transition-all ${
            activeStep === 'step1'
              ? 'border-emerald-400 ring-1 ring-emerald-400'
              : 'border-slate-800'
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Step 1: Bundle Physical Ports ({protocolLabel})</span>
            <span className="text-emerald-300">Creates Po10</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300">(conf)# interface range f0/0-3</div>
            <div>(conf-if)# description {step1Desc}</div>
            {method === 'lacp' && (
              <div className="font-bold text-amber-300">(conf-if)# channel-protocol lacp</div>
            )}
            {method === 'pagp' && (
              <div className="font-bold text-amber-300">(conf-if)# channel-protocol pagp</div>
            )}
            {logicalRole === 'l3' && (
              <div className="text-sky-300">(conf-if)# no switchport</div>
            )}
            <div className="font-bold text-emerald-300">
              (conf-if)# channel-group 10 mode {activeModeKeyword}
            </div>
            <div>(conf-if)# no sh</div>
            <div>(conf-if)# exit</div>
          </div>
        </div>

        {/* Step 2 CLI */}
        <div
          onClick={() => setActiveStep('step2')}
          className={`cursor-pointer rounded-xl border bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm transition-all ${
            activeStep === 'step2'
              ? 'border-indigo-400 ring-1 ring-indigo-400'
              : 'border-slate-800'
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-200">
            <span>Step 2: Configure Logical Port-Channel</span>
            <span className="text-indigo-300">Same for Manual / LACP / PAgP</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300">(conf)# interface port-channel 10</div>
            {logicalRole === 'trunk' && (
              <>
                <div>(conf-if)# description Trunk-switch2</div>
                <div className="font-bold text-emerald-300">
                  (conf-if)# switchport trunk allowed vlan 1,10,20,30,40
                </div>
              </>
            )}
            {logicalRole === 'access' && (
              <>
                <div>(conf-if)# description Access-PortChannel10</div>
                <div className="font-bold text-amber-300">(conf-if)# switchport mode access</div>
                <div className="font-bold text-emerald-300">(conf-if)# switchport access vlan 10</div>
              </>
            )}
            {logicalRole === 'l3' && (
              <>
                <div>(conf-if)# description L3-Uplink-Router</div>
                <div className="font-bold text-amber-300">(conf-if)# no switchport</div>
                <div className="font-bold text-emerald-300">
                  (conf-if)# ip address 10.10.10.1 255.255.255.252
                </div>
              </>
            )}
            <div>(conf-if)# no sh</div>
            <div>(conf-if)# exit</div>
          </div>
        </div>
      </div>

      {/* Interactive Verification Command Output Console */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900">
            Verification Commands
          </span>
          <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'ec-summary', label: 'etherchannel summary' },
                { id: 'ec-detail', label: 'etherchannel 10 detail' },
                { id: 'run-int', label: 'run interface' },
                { id: 'ip-int-br', label: 'ip int br' },
                { id: 'show-int', label: 'show int' },
                { id: 'show-log', label: 'log | inc po10' },
              ] as { id: VerifyCmd; label: string }[]
            ).map((cmd) => (
              <button
                key={cmd.id}
                type="button"
                onClick={() => {
                  setVerifyCmd(cmd.id);
                  setActiveStep('verify');
                }}
                className={`rounded-md px-2 py-1 font-mono text-[10.5px] font-semibold transition-all ${
                  verifyCmd === cmd.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {cmd.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-[11px] text-slate-100">
          {verifyCmd === 'ec-summary' && (
            <div className="space-y-1">
              <div className="text-slate-300">SW1# show etherchannel summary</div>
              <div className="text-slate-300">Group  Port-channel  Protocol   Ports</div>
              <div className="text-slate-500">-----+-------------+----------+---------------------------------</div>
              <div className="font-bold text-emerald-300">
                10     Po10({poStateFlag})      {summaryProtocolCol.padEnd(11, ' ')}
                Fa0/0(P) Fa0/1(P) Fa0/2(P) Fa0/3(P)
              </div>
            </div>
          )}

          {verifyCmd === 'ec-detail' && (
            <div className="space-y-1">
              <div className="text-slate-300">SW1# show etherchannel 10 detail</div>
              <div className="font-bold text-emerald-300">
                Group state = {logicalRole === 'l3' ? 'L3' : 'L2'}  ·  Ports: 4  ·  Maxports = {method === 'lacp' ? '16' : '8'}
              </div>
              <div className="text-indigo-200">
                Port-channels: 1  ·  Protocol: {protocolLabel} (mode {activeModeKeyword})
              </div>
              <div className="text-slate-200">
                Active members: Fa0/0, Fa0/1, Fa0/2, Fa0/3 (all bundled in Po10)
              </div>
            </div>
          )}

          {verifyCmd === 'run-int' && (
            <div className="space-y-0.5">
              <div className="text-slate-300">SW1# show run interface</div>
              <div className="text-indigo-300">interface Port-channel10</div>
              {logicalRole === 'trunk' ? (
                <div className="text-emerald-300"> switchport trunk allowed vlan 1,10,20,30,40</div>
              ) : logicalRole === 'access' ? (
                <div className="text-emerald-300"> switchport access vlan 10</div>
              ) : (
                <div className="text-emerald-300"> ip address 10.10.10.1 255.255.255.252</div>
              )}
              <div className="text-indigo-300">interface FastEthernet0/0</div>
              {method !== 'manual' && (
                <div className="text-amber-300"> channel-protocol {method}</div>
              )}
              <div className="text-emerald-300"> channel-group 10 mode {activeModeKeyword}</div>
            </div>
          )}

          {verifyCmd === 'ip-int-br' && (
            <div className="space-y-0.5">
              <div className="text-slate-300">SW1# show ip int br</div>
              <div className="font-bold text-emerald-300">
                Port-channel10   {logicalRole === 'l3' ? '10.10.10.1     ' : 'unassigned     '}
                YES manual up   up
              </div>
              <div className="text-slate-200">FastEthernet0/0  unassigned     YES unset  up   up</div>
              <div className="text-slate-200">FastEthernet0/1  unassigned     YES unset  up   up</div>
            </div>
          )}

          {verifyCmd === 'show-int' && (
            <div className="space-y-0.5">
              <div className="text-slate-300">SW1# show int port-channel 10</div>
              <div className="font-bold text-emerald-300">
                Port-channel10 is up, line protocol is up (connected)
              </div>
              <div className="text-indigo-200">
                BW 400000 Kbit/sec (4 × 100 Mbps), Full-duplex, Members in this channel: Fa0/0–3
              </div>
            </div>
          )}

          {verifyCmd === 'show-log' && (
            <div className="space-y-0.5">
              <div className="text-slate-300">SW1# show log | include port-channel 10</div>
              <div className="text-amber-300">
                %LINEPROTO-5-UPDOWN: Line protocol on Interface Port-channel10, changed state to up
              </div>
              <div className="text-emerald-300">
                %EC-5-BUNDLE: Interface Fa0/0–Fa0/3 joined port-channel Po10 ({protocolLabel})
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-800">
            Manual
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            channel-group &lt;n&gt; mode on
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
            LACP
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            channel-protocol lacp · active/passive
          </div>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-800">
            PAgP
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            channel-protocol pagp · desirable/auto
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-700">
            Verify
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show etherchannel summary
          </div>
        </div>
      </div>
    </div>
  );
}
