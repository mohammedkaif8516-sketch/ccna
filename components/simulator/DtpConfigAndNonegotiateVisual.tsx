'use client';

import React, { useState } from 'react';

type LabPreset = 'dd-da' | 'noneg-trap' | 'noneg-both';
type VerifyCmd = 'show-int-trunk' | 'show-run-int';

interface PresetSpec {
  id: LabPreset;
  label: string;
  badge: string;
  trunkUp: boolean;
  dtpActive: boolean;
  tone: 'indigo' | 'rose' | 'emerald';
  sw1ModeLabel: string;
  sw2ModeLabel: string;
  sw1TrunkModeCol: string;
  sw1EncapCol: string;
  caption: string;
}

const PRESETS: PresetSpec[] = [
  {
    id: 'dd-da',
    label: 'Lab: DD ↔ DA (DTP On)',
    badge: 'TRUNK NEGOTIATED ✓',
    trunkUp: true,
    dtpActive: true,
    tone: 'indigo',
    sw1ModeLabel: 'dynamic desirable',
    sw2ModeLabel: 'dynamic auto',
    sw1TrunkModeCol: 'desirable',
    sw1EncapCol: 'n-802.1q',
    caption:
      'SW1 (f0/0) in Dynamic Desirable sends DTP frames to SW2 (f0/1) in Dynamic Auto—both negotiate a dot1q trunk carrying VLANs 10, 20, 30, 40 (Native VLAN 10).',
  },
  {
    id: 'noneg-trap',
    label: 'nonegotiate + DA (Mismatch)',
    badge: 'TRUNK FAILS ✕',
    trunkUp: false,
    dtpActive: false,
    tone: 'rose',
    sw1ModeLabel: 'trunk + nonegotiate',
    sw2ModeLabel: 'dynamic auto',
    sw1TrunkModeCol: 'on',
    sw1EncapCol: '802.1q',
    caption:
      'Mismatch Trap: SW1 disables DTP with "switchport nonegotiate", so SW2 (still Dynamic Auto) never receives a DTP frame and stays an access port!',
  },
  {
    id: 'noneg-both',
    label: 'nonegotiate Both Ends (Best)',
    badge: 'STATIC TRUNK · NO DTP ✓',
    trunkUp: true,
    dtpActive: false,
    tone: 'emerald',
    sw1ModeLabel: 'trunk + nonegotiate',
    sw2ModeLabel: 'trunk + nonegotiate',
    sw1TrunkModeCol: 'on',
    sw1EncapCol: '802.1q',
    caption:
      'Best Practice: both SW1 and SW2 run static "switchport mode trunk" with "switchport nonegotiate"—trunk comes up immediately with zero DTP traffic.',
  },
];

export default function DtpConfigAndNonegotiateVisual() {
  const [presetId, setPresetId] = useState<LabPreset>('dd-da');
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('show-int-trunk');

  const active = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  const hexColor =
    active.tone === 'emerald'
      ? '#10b981'
      : active.tone === 'rose'
      ? '#e11d48'
      : '#4f46e5';

  const bannerClasses =
    active.tone === 'emerald'
      ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
      : active.tone === 'rose'
      ? 'bg-rose-50 text-rose-900 ring-1 ring-rose-200'
      : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200';

  return (
    <div className="w-full space-y-4 font-sans text-slate-900">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200">
              Trunking · DTP Config
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DTP Configuration (DD / DA) &amp; Disabling Negotiation
            </h3>
          </div>

          <span
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
              active.tone === 'emerald'
                ? 'bg-emerald-100 text-emerald-900'
                : active.tone === 'rose'
                ? 'bg-rose-100 text-rose-900'
                : 'bg-indigo-100 text-indigo-900'
            }`}
          >
            {active.badge}
          </span>
        </div>

        {/* Preset Selector */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPresetId(p.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  presetId === p.id
                    ? p.tone === 'emerald'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : p.tone === 'rose'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-[11px] font-semibold text-slate-700">
            Native: 10 · Allowed: 10,20,30,40
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              active.tone === 'rose' ? 'animate-pulse' : ''
            }`}
            style={{ backgroundColor: hexColor }}
          />
          <span>{active.caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: SW1 (f0/0) <-> SW2 (f0/1) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
              {/* Trunk Link Wire */}
              <line
                x1="196"
                y1="96"
                x2="464"
                y2="96"
                stroke={hexColor}
                strokeWidth={active.trunkUp ? '4.5' : '3'}
                strokeDasharray={active.trunkUp ? undefined : '6 5'}
                className="transition-all duration-500"
              />

              {/* Center Status Pill */}
              <g transform="translate(222, 64)">
                <rect
                  width="216"
                  height="64"
                  rx="12"
                  fill={hexColor}
                  className="transition-colors duration-500"
                />
                <text x="108" y="23" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  {active.dtpActive
                    ? 'DTP FRAMES SENT →'
                    : 'DTP SILENCED (nonegotiate)'}
                </text>
                <text x="108" y="40" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-semibold">
                  {active.trunkUp
                    ? 'dot1q · Native 10 · 10,20,30,40'
                    : 'SW2 Still Access (Mismatch!)'}
                </text>
                <text x="108" y="54" textAnchor="middle" className="fill-white font-mono text-[8px]">
                  {active.dtpActive
                    ? 'SW1 initiates · SW2 responds'
                    : active.trunkUp
                    ? 'Static Trunk on Both Ends ✓'
                    : 'Set SW2 to mode trunk too'}
                </text>
              </g>

              {/* SW1 Box (Left) */}
              <g transform="translate(18, 28)">
                <rect width="178" height="136" rx="12" fill="#0f172a" stroke={hexColor} strokeWidth="2.4" />
                <text x="89" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW1 · int f0/0
                </text>
                <rect x="12" y="34" width="154" height="24" rx="5" fill="#1e293b" />
                <text x="89" y="49.5" textAnchor="middle" className="fill-emerald-300 font-mono text-[9px] font-bold">
                  {active.sw1ModeLabel}
                </text>
                <text x="89" y="76" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px]">
                  Encap: dot1q · Native: 10
                </text>
                <text x="89" y="94" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px]">
                  Allowed: 10,20,30,40
                </text>
                <rect
                  x="20"
                  y="106"
                  width="138"
                  height="20"
                  rx="5"
                  fill={active.dtpActive ? '#4f46e5' : '#059669'}
                />
                <text x="89" y="119" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  {active.dtpActive ? 'SENDS DTP FRAMES' : 'DTP OFF (nonegotiate)'}
                </text>
              </g>

              {/* SW2 Box (Right) */}
              <g transform="translate(464, 28)">
                <rect width="178" height="136" rx="12" fill="#0f172a" stroke={hexColor} strokeWidth="2.4" />
                <text x="89" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW2 · int f0/1
                </text>
                <rect x="12" y="34" width="154" height="24" rx="5" fill="#1e293b" />
                <text x="89" y="49.5" textAnchor="middle" className="fill-indigo-300 font-mono text-[9px] font-bold">
                  {active.sw2ModeLabel}
                </text>
                <text x="89" y="76" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px]">
                  {presetId === 'noneg-both'
                    ? 'Encap: dot1q · Native: 10'
                    : 'Waits for DTP from SW1'}
                </text>
                <text x="89" y="94" textAnchor="middle" className="fill-slate-100 font-mono text-[8.5px]">
                  {active.trunkUp ? 'Operational: TRUNKING ✓' : 'Operational: ACCESS ✕'}
                </text>
                <rect
                  x="20"
                  y="106"
                  width="138"
                  height="20"
                  rx="5"
                  fill={
                    presetId === 'noneg-trap'
                      ? '#e11d48'
                      : presetId === 'noneg-both'
                      ? '#059669'
                      : '#4f46e5'
                  }
                />
                <text x="89" y="119" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  {presetId === 'noneg-trap'
                    ? 'NO DTP HEARD ✕'
                    : presetId === 'noneg-both'
                    ? 'DTP OFF (nonegotiate)'
                    : 'ACCEPTS DTP OFFER ✓'}
                </text>
              </g>

              {/* Bottom Rule Strip */}
              <g transform="translate(18, 182)">
                <rect width="624" height="28" rx="7" fill="#0f172a" />
                <text x="312" y="17.5" textAnchor="middle" className="fill-slate-100 font-mono text-[9.5px] font-semibold">
                  Remember: &quot;switchport nonegotiate&quot; stops DTP frames—use it with static &quot;switchport mode trunk&quot; on both sides.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced SW1 & SW2 Configuration CLI Blocks */}
      <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
        {/* SW1 CLI */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-300">
            <span>SW1 Configuration ({active.sw1ModeLabel})</span>
            <span>interface f0/0</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300"># interface f0/0</div>
            <div># switchport trunk encapsulation dot1q</div>
            <div># switchport trunk native vlan 10</div>
            <div># switchport trunk allowed vlan 10,20,30,40</div>
            {presetId === 'dd-da' ? (
              <div className="font-bold text-emerald-400">
                # switchport mode dynamic desirable
              </div>
            ) : (
              <>
                <div className="font-bold text-emerald-400"># switchport mode trunk</div>
                <div className="font-bold text-amber-300"># switchport nonegotiate</div>
              </>
            )}
            <div># no sh</div>
            <div># exit</div>
          </div>
        </div>

        {/* SW2 CLI */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-100 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-300">
            <span>SW2 Configuration ({active.sw2ModeLabel})</span>
            <span>interface f0/1</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300"># interface f0/1</div>
            {presetId === 'noneg-both' ? (
              <>
                <div># switchport trunk encapsulation dot1q</div>
                <div># switchport trunk native vlan 10</div>
                <div># switchport trunk allowed vlan 10,20,30,40</div>
                <div className="font-bold text-emerald-400"># switchport mode trunk</div>
                <div className="font-bold text-amber-300"># switchport nonegotiate</div>
              </>
            ) : (
              <div className="font-bold text-indigo-300"># switchport mode dynamic auto</div>
            )}
            <div># no sh</div>
            <div># exit</div>
          </div>
        </div>
      </div>

      {/* Interactive Verification Output Console */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900">
            Verification Output on SW1
          </span>
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setVerifyCmd('show-int-trunk')}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                verifyCmd === 'show-int-trunk'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              # show interface trunk
            </button>
            <button
              type="button"
              onClick={() => setVerifyCmd('show-run-int')}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all ${
                verifyCmd === 'show-run-int'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              # show run interface f0/0
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-[11px] text-slate-100">
          {verifyCmd === 'show-int-trunk' ? (
            <div className="space-y-1">
              <div className="text-slate-300">SW1# show interface trunk</div>
              <div className="text-slate-300">
                Port   Mode       Encapsulation  Status    Native vlan
              </div>
              <div className="font-bold text-emerald-400">
                Fa0/0  {active.sw1TrunkModeCol.padEnd(11, ' ')}
                {active.sw1EncapCol.padEnd(15, ' ')}
                trunking  10
              </div>
              <div className="text-sky-300">
                Vlans allowed on trunk: 10,20,30,40
              </div>
              {presetId === 'noneg-trap' && (
                <div className="font-bold text-rose-400">
                  ! On SW2: show interface trunk is EMPTY (f0/1 stayed access)
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-0.5">
              <div className="text-slate-300">SW1# show run interface f0/0</div>
              <div className="text-indigo-300">interface FastEthernet0/0</div>
              <div> switchport trunk encapsulation dot1q</div>
              <div> switchport trunk native vlan 10</div>
              <div> switchport trunk allowed vlan 10,20,30,40</div>
              {presetId === 'dd-da' ? (
                <div className="font-bold text-emerald-400">
                  {' '}switchport mode dynamic desirable
                </div>
              ) : (
                <>
                  <div className="font-bold text-emerald-400"> switchport mode trunk</div>
                  <div className="font-bold text-amber-300"> switchport nonegotiate</div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-800">
            DD / DA
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            switchport mode dynamic desirable / auto
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-800">
            Disable DTP
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            switchport nonegotiate
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
            Verify
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            show interface trunk
          </div>
        </div>
      </div>
    </div>
  );
}
