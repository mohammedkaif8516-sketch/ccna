'use client';

import React, { useState } from 'react';

type TabMode = 'config' | 'interview';
type PortScope = 'single' | 'range';
type VerifyCmd = 'show-vlan' | 'sh-ip-int-br' | 'sh-int-status' | 'sh-run-int';

interface VlanOption {
  id: number;
  name: string;
  subnet: string;
  descLabel: string;
}

const VLAN_OPTIONS: VlanOption[] = [
  { id: 10, name: 'HR', subnet: '192.168.10.0/24', descLabel: 'HR-VLAN10' },
  { id: 20, name: 'IT', subnet: '192.168.20.0/24', descLabel: 'IT-VLAN20' },
  { id: 30, name: 'Marketing', subnet: '192.168.30.0/24', descLabel: 'CCTV-VLAN30' },
  { id: 40, name: 'Management', subnet: '192.168.40.0/24', descLabel: 'MGMT-VLAN40' },
];

export default function VlanPortsAccessConfigVisual() {
  const [tab, setTab] = useState<TabMode>('config');
  const [selectedVlanId, setSelectedVlanId] = useState<number>(30);
  const [portScope, setPortScope] = useState<PortScope>('single');
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('show-vlan');
  const [sw2HasVlan30, setSw2HasVlan30] = useState<boolean>(false);

  const activeVlan =
    VLAN_OPTIONS.find((v) => v.id === selectedVlanId) ?? VLAN_OPTIONS[2];

  const getCaption = (): string => {
    if (tab === 'config') {
      if (portScope === 'range') {
        return `Range Config: applies access mode and VLAN ${activeVlan.id} (${activeVlan.name}) across multiple switchports in one command block.`;
      }
      return `Access Port f0/0: member of a single VLAN only (VLAN ${activeVlan.id} · ${activeVlan.name})—carries untagged host traffic exclusively for ${activeVlan.subnet}.`;
    }

    return sw2HasVlan30
      ? 'Fixed! VLAN 30 now exists in SW2’s database—SW2 forwards VLAN 30 frames from SW1 to SW3 so 192.168.30.1 reaches 192.168.30.2.'
      : 'Interview Trap: SW1 forwards VLAN 30 traffic to SW2, but SW2 has NO VLAN 30 in its database—so SW2 drops the packet!';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              VLANs · Access Ports
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VLAN Port Types, Access Port Config &amp; Transit Switch Drop
            </h3>
          </div>

          {/* Primary Tab Switcher */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('config')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'config'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Access Port Config
            </button>
            <button
              type="button"
              onClick={() => setTab('interview')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === 'interview'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Interview Trap (SW2 Drop)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {tab === 'config' ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Assign VLAN:</span>
                {VLAN_OPTIONS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVlanId(v.id)}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      selectedVlanId === v.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    VLAN {v.id} ({v.name})
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setPortScope('single')}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                    portScope === 'single'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Single (f0/0)
                </button>
                <button
                  type="button"
                  onClick={() => setPortScope('range')}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                    portScope === 'range'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Range
                </button>
              </div>
            </>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                Ping: 192.168.30.1 (SW1) → SW2 (Transit) → 192.168.30.2 (SW3)
              </span>

              <button
                type="button"
                onClick={() => setSw2HasVlan30((v) => !v)}
                className={`rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold text-white transition-colors ${
                  sw2HasVlan30
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {sw2HasVlan30
                  ? 'Remove VLAN 30 on SW2 (Break)'
                  : '+ Add vlan 30 on SW2 (Fix)'}
              </button>
            </div>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            tab === 'interview' && !sw2HasVlan30
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              tab === 'interview' && !sw2HasVlan30
                ? 'animate-pulse bg-rose-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            {tab === 'config' ? (
              /* TAB 1: ACCESS PORT VS TRUNK PORT TOPOLOGY */
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                {/* Wire: Host -> SW1 Access Port */}
                <line x1="158" y1="106" x2="246" y2="106" stroke="#10b981" strokeWidth="4" />
                <text x="202" y="92" textAnchor="middle" className="fill-emerald-700 font-mono text-[8.5px] font-bold">
                  Untagged
                </text>
                <text x="202" y="122" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                  {portScope === 'single' ? 'f0/0' : 'f0/0-3...'}
                </text>

                {/* Wire: SW1 Trunk Port -> SW2 */}
                <line x1="414" y1="106" x2="502" y2="106" stroke="#4f46e5" strokeWidth="4" strokeDasharray="6 3" />
                <text x="458" y="92" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px] font-bold">
                  Multi-VLAN
                </text>
                <text x="458" y="122" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                  Trunk Uplink
                </text>

                {/* Host / Client Box (Left) */}
                <g transform="translate(20, 56)">
                  <rect width="138" height="100" rx="12" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <text x="69" y="25" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    Client / Host
                  </text>
                  <text x="69" y="44" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold">
                    {activeVlan.subnet}
                  </text>
                  <rect x="14" y="58" width="110" height="24" rx="6" fill="#10b981" />
                  <text x="69" y="73.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    VLAN {activeVlan.id} ONLY ✓
                  </text>
                </g>

                {/* SW1 Switch Box (Center) */}
                <g transform="translate(246, 34)">
                  <rect width="168" height="144" rx="12" fill="#0f172a" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="84" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SW1 (Access Switch)
                  </text>

                  {/* Access Port Pill */}
                  <rect x="14" y="38" width="140" height="42" rx="7" fill="#064e3b" stroke="#10b981" />
                  <text x="84" y="54" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-bold">
                    Access Port ({portScope === 'single' ? 'f0/0' : 'Range'})
                  </text>
                  <text x="84" y="70" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                    VLAN {activeVlan.id} ({activeVlan.name})
                  </text>

                  {/* Trunk Port Pill */}
                  <rect x="14" y="90" width="140" height="40" rx="7" fill="#1e1b4b" stroke="#818cf8" />
                  <text x="84" y="106" textAnchor="middle" className="fill-indigo-300 font-mono text-[9px] font-bold">
                    Trunk Port (Uplink)
                  </text>
                  <text x="84" y="121" textAnchor="middle" className="fill-slate-200 font-mono text-[8.5px]">
                    VLANs 10, 20, 30, 40
                  </text>
                </g>

                {/* Upstream Switch SW2 (Right) */}
                <g transform="translate(502, 56)">
                  <rect width="138" height="100" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="69" y="26" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    SW2 (Uplink)
                  </text>
                  <text x="69" y="46" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-semibold">
                    Carries All VLANs
                  </text>
                  <rect x="14" y="60" width="110" height="24" rx="6" fill="#4f46e5" />
                  <text x="69" y="75.5" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                    TRUNK LINK
                  </text>
                </g>

                {/* Bottom Step Summary */}
                <g transform="translate(20, 192)">
                  <rect width="620" height="24" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
                  <text x="310" y="15.5" textAnchor="middle" className="fill-slate-600 font-mono text-[9.5px] font-semibold">
                    Step 1: switchport mode access  →  Step 2: switchport access vlan {activeVlan.id}
                  </text>
                </g>
              </svg>
            ) : (
              /* TAB 2: INTERVIEW QUESTION — MISSING VLAN 30 ON TRANSIT SWITCH SW2 */
              <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
                {/* Wire: PC1 -> SW1 */}
                <line x1="112" y1="104" x2="152" y2="104" stroke="#10b981" strokeWidth="3.5" />

                {/* Wire: SW1 -> SW2 (Trunk) */}
                <line x1="252" y1="104" x2="282" y2="104" stroke="#10b981" strokeWidth="3.5" />

                {/* Wire: SW2 -> SW3 (Trunk) */}
                <line
                  x1="382"
                  y1="104"
                  x2="412"
                  y2="104"
                  stroke={sw2HasVlan30 ? '#10b981' : '#e11d48'}
                  strokeWidth="3.5"
                  strokeDasharray={sw2HasVlan30 ? undefined : '5 4'}
                />

                {/* Wire: SW3 -> PC2 */}
                <line
                  x1="512"
                  y1="104"
                  x2="552"
                  y2="104"
                  stroke={sw2HasVlan30 ? '#10b981' : '#cbd5e1'}
                  strokeWidth={sw2HasVlan30 ? '3.5' : '2.5'}
                  strokeDasharray={sw2HasVlan30 ? undefined : '5 4'}
                />

                {/* PC1 (Left) */}
                <g transform="translate(14, 62)">
                  <rect width="98" height="84" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
                  <text x="49" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                    User 1
                  </text>
                  <text x="49" y="42" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px] font-bold">
                    192.168.30.1
                  </text>
                  <rect x="10" y="54" width="78" height="19" rx="5" fill="#10b981" />
                  <text x="49" y="66.5" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                    VLAN 30
                  </text>
                </g>

                {/* SW1 */}
                <g transform="translate(152, 54)">
                  <rect width="100" height="100" rx="11" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="50" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    SW1
                  </text>
                  <text x="50" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                    vlan.dat:
                  </text>
                  <rect x="10" y="50" width="80" height="20" rx="5" fill="#10b981" />
                  <text x="50" y="63" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                    VLAN 30 ✓
                  </text>
                  <text x="50" y="86" textAnchor="middle" className="fill-indigo-700 font-mono text-[8px] font-semibold">
                    Forwards →
                  </text>
                </g>

                {/* SW2 (Transit Switch — The Culprit!) */}
                <g transform="translate(282, 42)">
                  <rect
                    width="100"
                    height="124"
                    rx="11"
                    fill={sw2HasVlan30 ? '#ecfdf5' : '#fff1f2'}
                    stroke={sw2HasVlan30 ? '#10b981' : '#e11d48'}
                    strokeWidth="2.6"
                    className="transition-all duration-500"
                  />
                  <text x="50" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    SW2 (Transit)
                  </text>
                  <text x="50" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                    vlan.dat:
                  </text>
                  <rect
                    x="8"
                    y="50"
                    width="84"
                    height="24"
                    rx="5"
                    fill={sw2HasVlan30 ? '#10b981' : '#e11d48'}
                  />
                  <text x="50" y="65" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                    {sw2HasVlan30 ? 'VLAN 30 ✓' : 'NO VLAN 30 ✕'}
                  </text>
                  <text
                    x="50"
                    y="92"
                    textAnchor="middle"
                    className={`font-mono text-[8.5px] font-bold ${
                      sw2HasVlan30 ? 'fill-emerald-700' : 'fill-rose-700'
                    }`}
                  >
                    {sw2HasVlan30 ? 'Forwards →' : 'DROPS PKT ✕'}
                  </text>
                  <text x="50" y="108" textAnchor="middle" className="fill-slate-500 font-mono text-[7.5px]">
                    VLANs 1, 10, 20{sw2HasVlan30 ? ', 30' : ''}
                  </text>
                </g>

                {/* SW3 */}
                <g transform="translate(412, 54)">
                  <rect width="100" height="100" rx="11" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
                  <text x="50" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-xs font-bold">
                    SW3
                  </text>
                  <text x="50" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
                    vlan.dat:
                  </text>
                  <rect x="10" y="50" width="80" height="20" rx="5" fill="#10b981" />
                  <text x="50" y="63" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                    VLAN 30 ✓
                  </text>
                  <text x="50" y="86" textAnchor="middle" className="fill-slate-500 font-mono text-[8px]">
                    {sw2HasVlan30 ? 'Delivers ✓' : 'Never arrives'}
                  </text>
                </g>

                {/* PC2 (Right) */}
                <g transform="translate(552, 62)">
                  <rect
                    width="94"
                    height="84"
                    rx="10"
                    fill={sw2HasVlan30 ? '#ecfdf5' : '#f8fafc'}
                    stroke={sw2HasVlan30 ? '#10b981' : '#cbd5e1'}
                    strokeWidth="2"
                  />
                  <text x="47" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                    User 2
                  </text>
                  <text x="47" y="42" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] font-bold">
                    192.168.30.2
                  </text>
                  <rect
                    x="8"
                    y="54"
                    width="78"
                    height="19"
                    rx="5"
                    fill={sw2HasVlan30 ? '#10b981' : '#e11d48'}
                  />
                  <text x="47" y="66.5" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                    {sw2HasVlan30 ? 'PING OK ✓' : 'NO REPLY ✕'}
                  </text>
                </g>

                {/* Bottom Interview Takeaway */}
                <g transform="translate(14, 192)">
                  <rect width="632" height="28" rx="7" fill="#0f172a" />
                  <text x="316" y="17.5" textAnchor="middle" className="fill-slate-200 font-mono text-[9.5px] font-semibold">
                    Every transit switch along the path must have VLAN 30 in its database, even if it has zero local VLAN 30 hosts.
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Synced CLI Config & Interactive Verification Panel */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Configuration CLI */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
            <span>Access Port Configuration</span>
            <span>{portScope === 'single' ? 'Single Interface' : 'Interface Range'}</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300">
              {portScope === 'single'
                ? '# interface f0/0'
                : '# interface range f0/0-3, f1/2-3, f2/0-2, f4/3, f5/2'}
            </div>
            <div># description {activeVlan.descLabel}</div>
            <div className="font-bold text-amber-300"># switchport mode access</div>
            <div className="font-bold text-emerald-400">
              # switchport access vlan {activeVlan.id}
            </div>
            <div># no sh</div>
            <div># exit</div>
          </div>
        </div>

        {/* Verification CLI Switcher */}
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-semibold text-slate-900">Verification</span>
            <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'show-vlan', label: 'show vlan' },
                  { id: 'sh-ip-int-br', label: 'sh ip int br' },
                  { id: 'sh-int-status', label: 'sh int status' },
                  { id: 'sh-run-int', label: 'sh run int f0/0' },
                ] as { id: VerifyCmd; label: string }[]
              ).map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => setVerifyCmd(cmd.id)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold transition-all ${
                    verifyCmd === cmd.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cmd.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-slate-200">
            {verifyCmd === 'show-vlan' && (
              <div className="space-y-0.5">
                <div className="text-slate-400">VLAN  Name        Status   Ports</div>
                <div className="font-bold text-emerald-400">
                  {String(activeVlan.id).padEnd(6, ' ')}
                  {activeVlan.name.padEnd(12, ' ')}
                  active   {portScope === 'single' ? 'Fa0/0' : 'Fa0/0-3, Fa1/2-3...'}
                </div>
              </div>
            )}
            {verifyCmd === 'sh-ip-int-br' && (
              <div className="space-y-0.5">
                <div className="text-slate-400">Interface       IP-Address  Status  Protocol</div>
                <div className="text-emerald-400">FastEthernet0/0 unassigned  up      up</div>
              </div>
            )}
            {verifyCmd === 'sh-int-status' && (
              <div className="space-y-0.5">
                <div className="text-slate-400">Port   Name          Status     Vlan  Duplex Speed</div>
                <div className="font-bold text-emerald-400">
                  Fa0/0  {activeVlan.descLabel.padEnd(14, ' ')}connected  {String(activeVlan.id).padEnd(6, ' ')}a-full a-100
                </div>
              </div>
            )}
            {verifyCmd === 'sh-run-int' && (
              <div className="space-y-0.5">
                <div className="text-indigo-300">interface FastEthernet0/0</div>
                <div> description {activeVlan.descLabel}</div>
                <div className="text-amber-300"> switchport mode access</div>
                <div className="font-bold text-emerald-400">
                  {' '}switchport access vlan {activeVlan.id}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Access Port
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            1 VLAN · Untagged · For Hosts
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            Configuration
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            mode access + access vlan &lt;id&gt;
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-700">
            Missing Transit VLAN
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Switch drops that VLAN&apos;s traffic
          </div>
        </div>
      </div>
    </div>
  );
}
