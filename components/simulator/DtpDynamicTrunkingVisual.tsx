'use client';

import React, { useState } from 'react';

type DtpMode = 'dd' | 'da' | 'trunk';

interface ModeInfo {
  id: DtpMode;
  short: string;
  label: string;
  behavior: string;
  initiates: boolean;
  cliMode: string; // switchport mode ...
  showMode: string; // "Mode" column in show interfaces trunk
}

interface ComboRow {
  sw1: DtpMode;
  sw2: DtpMode;
  label: string;
  formsTrunk: boolean;
  note: string;
}

const MODES: Record<DtpMode, ModeInfo> = {
  dd: {
    id: 'dd',
    short: 'DD',
    label: 'Dynamic Desirable',
    behavior: 'Actively sends DTP frames',
    initiates: true,
    cliMode: 'switchport mode dynamic desirable',
    showMode: 'desirable',
  },
  da: {
    id: 'da',
    short: 'DA',
    label: 'Dynamic Auto',
    behavior: 'Passively waits & responds',
    initiates: false,
    cliMode: 'switchport mode dynamic auto',
    showMode: 'auto',
  },
  trunk: {
    id: 'trunk',
    short: 'Trunk',
    label: 'Manual Trunk',
    behavior: 'Unconditional trunk + DTP',
    initiates: true,
    cliMode: 'switchport mode trunk',
    showMode: 'on',
  },
};

const COMBINATIONS: ComboRow[] = [
  { sw1: 'dd', sw2: 'da', label: 'DD + DA', formsTrunk: true, note: 'SW1 initiates, SW2 responds' },
  { sw1: 'da', sw2: 'dd', label: 'DA + DD', formsTrunk: true, note: 'SW2 initiates, SW1 responds' },
  { sw1: 'dd', sw2: 'dd', label: 'DD + DD', formsTrunk: true, note: 'Both actively negotiate' },
  { sw1: 'da', sw2: 'da', label: 'DA + DA', formsTrunk: false, note: 'Both wait passively — No trunk' },
  { sw1: 'dd', sw2: 'trunk', label: 'DD + Trunk', formsTrunk: true, note: 'Manual trunk pairs with DD' },
  { sw1: 'trunk', sw2: 'da', label: 'Trunk + DA', formsTrunk: true, note: 'Trunk triggers passive DA' },
  { sw1: 'trunk', sw2: 'trunk', label: 'Trunk + Trunk', formsTrunk: true, note: 'Best practice (manual both ends)' },
];

interface SwitchCliProps {
  name: string; // SW1 / SW2
  port: string; // f0/0
  portLong: string; // Fa0/0
  mode: DtpMode;
  formsTrunk: boolean;
  isManualBestPractice: boolean;
  accent: 'emerald' | 'indigo';
}

const pad = (s: string, n: number) => s.padEnd(n, ' ');

function SwitchCli({
  name,
  port,
  portLong,
  mode,
  formsTrunk,
  isManualBestPractice,
  accent,
}: SwitchCliProps) {
  const m = MODES[mode];
  const encap = mode === 'trunk' ? '802.1q' : 'n-802.1q';
  const status = formsTrunk ? 'trunking' : 'not-trunking';

  const accentText = accent === 'emerald' ? 'text-emerald-300' : 'text-indigo-300';

  // What the engineer should type on this switch
  const needsFix = !formsTrunk;
  const fixCmd = 'switchport mode dynamic desirable'; // or "switchport mode trunk"

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 shadow-sm">
      {/* Card header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 font-mono text-[10.5px]">
        <span className="text-slate-300">{name}# show interfaces trunk</span>
        <span className={`font-bold ${accentText}`}>
          {portLong} · {m.short}
        </span>
      </div>

      {/* show output */}
      <div className="mt-2 overflow-x-auto">
        <pre className="whitespace-pre font-mono text-[10.5px] leading-[1.55] text-slate-300">
          {formsTrunk ? (
            <>
              <span className="text-slate-400">
                {pad('Port', 8)}
                {pad('Mode', 12)}
                {pad('Encapsulation', 15)}
                {pad('Status', 14)}
                Native vlan
              </span>
              {'\n'}
              <span className={`${accentText} font-bold`}>
                {pad(portLong, 8)}
                {pad(m.showMode, 12)}
                {pad(encap, 15)}
                {pad(status, 14)}
                10
              </span>
              {'\n\n'}
              <span className="text-slate-400">
                {pad('Port', 8)}Vlans allowed on trunk
              </span>
              {'\n'}
              <span className={`${accentText} font-bold`}>
                {pad(portLong, 8)}10,20,30
              </span>
            </>
          ) : (
            <>
              <span className="text-rose-300">(no output) — {portLong} is not trunking</span>
              {'\n'}
              <span className="text-slate-400">
                {name}# show interfaces {port} switchport
              </span>
              {'\n'}
              <span className="text-slate-300">Administrative Mode: dynamic auto</span>
              {'\n'}
              <span className="text-rose-300 font-bold">Operational Mode: static access</span>
            </>
          )}
        </pre>
      </div>

      {/* Config block */}
      <div className="mt-3 border-t border-slate-800 pt-2">
        <div className="mb-1 flex items-center justify-between font-mono text-[10.5px]">
          <span className="text-slate-300">
            {needsFix ? 'Troubleshooting Fix' : 'Configuration'}
          </span>
          <span
            className={`font-bold ${
              needsFix ? 'text-rose-300' : isManualBestPractice ? 'text-emerald-300' : 'text-amber-300'
            }`}
          >
            {needsFix ? 'DA + DA' : `${m.short}`}
          </span>
        </div>
        <pre className="overflow-x-auto whitespace-pre font-mono text-[10.5px] leading-[1.6]">
          <span className="text-slate-300">{name}(config)# interface {port}</span>
          {'\n'}
          {mode === 'trunk' || needsFix ? (
            <>
              <span className="text-slate-300">{name}(config-if)# </span>
              <span className="text-emerald-300">switchport trunk encapsulation dot1q</span>
              {'\n'}
            </>
          ) : (
            <>
              <span className="text-slate-300">{name}(config-if)# </span>
              <span className="text-emerald-300">switchport trunk encapsulation negotiate</span>
              {'\n'}
            </>
          )}
          <span className="text-slate-300">{name}(config-if)# </span>
          <span className={needsFix ? 'text-amber-300 font-bold' : 'text-emerald-300'}>
            {needsFix ? fixCmd : m.cliMode}
          </span>
          {'\n'}
          <span className="text-slate-300">{name}(config-if)# </span>
          <span className="text-emerald-300">switchport trunk native vlan 10</span>
          {'\n'}
          <span className="text-slate-300">{name}(config-if)# </span>
          <span className="text-emerald-300">switchport trunk allowed vlan 10,20,30</span>
          {isManualBestPractice && (
            <>
              {'\n'}
              <span className="text-slate-300">{name}(config-if)# </span>
              <span className="text-emerald-300">switchport nonegotiate</span>
              <span className="text-slate-500">   ! disables DTP</span>
            </>
          )}
        </pre>
        {needsFix && (
          <p className="mt-1.5 font-mono text-[10px] text-amber-300">
            ! Change at least one side to desirable or trunk (on {name} or its peer)
          </p>
        )}
      </div>
    </div>
  );
}

export default function DtpDynamicTrunkingVisual() {
  const [sw1Mode, setSw1Mode] = useState<DtpMode>('dd');
  const [sw2Mode, setSw2Mode] = useState<DtpMode>('da');

  const sw1 = MODES[sw1Mode];
  const sw2 = MODES[sw2Mode];

  const formsTrunk = !(sw1Mode === 'da' && sw2Mode === 'da');
  const isManualBestPractice = sw1Mode === 'trunk' && sw2Mode === 'trunk';

  const getFlowLabel = (): string => {
    if (!formsTrunk) return 'BOTH PASSIVE · NO DTP SENT';
    if (isManualBestPractice) return 'MANUAL TRUNK (NO DELAY) ✓';
    if (sw1.initiates && !sw2.initiates) return 'DTP HELLO (30s) → · ← REPLY';
    if (!sw1.initiates && sw2.initiates) return 'REPLY → · ← DTP HELLO (30s)';
    return '← DTP HELLO (30s) ↔ DTP HELLO →';
  };

  const getCaption = (): string => {
    if (!formsTrunk) {
      return 'DA + DA = No Trunk: both switches sit in Dynamic Auto waiting passively for DTP frames, so negotiation never starts.';
    }
    if (isManualBestPractice) {
      return 'Trunk + Trunk = Trunk (Best Practice): configuring trunks manually on both ends avoids DTP negotiation delays and errors.';
    }
    if (sw1Mode === 'dd' && sw2Mode === 'da') {
      return 'DD + DA = Trunk: SW1 (Dynamic Desirable) actively sends DTP frames every 30s; SW2 (Dynamic Auto) responds to form a dot1q trunk.';
    }
    if (sw1Mode === 'da' && sw2Mode === 'dd') {
      return 'DA + DD = Trunk: SW2 (Dynamic Desirable) initiates DTP negotiation and SW1 (Dynamic Auto) responds to establish the trunk.';
    }
    if (sw1Mode === 'dd' && sw2Mode === 'dd') {
      return 'DD + DD = Trunk: both switches actively send DTP frames periodically (30s Hello / 300s Hold) and negotiate trunking + encapsulation.';
    }
    return `${sw1.short} + ${sw2.short} = Trunk: the manual Trunk end pairs with the dynamic side to form a trunk—still ensure Native VLAN and Allowed VLANs match manually.`;
  };

  const linkHex = !formsTrunk
    ? '#e11d48'
    : isManualBestPractice
    ? '#059669'
    : '#4f46e5';

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Trunking · DTP
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              DTP (Dynamic Trunking Protocol) Modes, Timers &amp; Negotiation
            </h3>
          </div>

          <span
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
              !formsTrunk
                ? 'bg-rose-100 text-rose-800'
                : isManualBestPractice
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-indigo-100 text-indigo-800'
            }`}
          >
            Result: {formsTrunk ? 'TRUNK FORMED ✓' : 'NO TRUNK (ACCESS) ✕'}
          </span>
        </div>

        {/* SW1 & SW2 Mode Selectors */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-slate-700">SW1:</span>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {(['dd', 'da', 'trunk'] as DtpMode[]).map((m) => (
                <button
                  key={`sw1-${m}`}
                  type="button"
                  onClick={() => setSw1Mode(m)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                    sw1Mode === m
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {MODES[m].short}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-slate-700">SW2:</span>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {(['dd', 'da', 'trunk'] as DtpMode[]).map((m) => (
                <button
                  key={`sw2-${m}`}
                  type="button"
                  onClick={() => setSw2Mode(m)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                    sw2Mode === m
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {MODES[m].short}
                </button>
              ))}
            </div>
          </div>

          <span className="font-mono text-[11px] font-semibold text-slate-600">
            Timers: Hello 30s · Hold 300s
          </span>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            !formsTrunk
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isManualBestPractice
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !formsTrunk ? 'animate-pulse bg-rose-500' : isManualBestPractice ? 'bg-emerald-500' : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: SW1 <-> SW2 DTP Negotiation + Negotiated vs Manual Split */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* Link Line between SW1 & SW2 */}
              <line
                x1="184"
                y1="86"
                x2="476"
                y2="86"
                stroke={linkHex}
                strokeWidth={formsTrunk ? '4.5' : '3'}
                strokeDasharray={formsTrunk ? undefined : '6 5'}
                className="transition-all duration-500"
              />

              {/* Center Negotiation Pill */}
              <g transform="translate(212, 54)">
                <rect
                  width="236"
                  height="64"
                  rx="12"
                  fill={linkHex}
                  className="transition-colors duration-500"
                />
                <text x="118" y="23" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                  {formsTrunk ? 'TRUNK LINK ESTABLISHED ✓' : 'NO TRUNK FORMED ✕'}
                </text>
                <text x="118" y="40" textAnchor="middle" className="fill-white font-mono text-[8.5px]">
                  {getFlowLabel()}
                </text>
                <text x="118" y="54" textAnchor="middle" className="fill-white font-mono text-[8px]">
                  {sw1.short} + {sw2.short} · Hello 30s / Hold 300s
                </text>
              </g>

              {/* SW1 Card */}
              <g transform="translate(18, 28)">
                <rect width="166" height="116" rx="12" fill="#0f172a" stroke={linkHex} strokeWidth="2.4" />
                <text x="83" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW1 · f0/0
                </text>
                <rect x="14" y="34" width="138" height="24" rx="5" fill="#1e293b" />
                <text x="83" y="49.5" textAnchor="middle" className="fill-emerald-300 font-mono text-[9.5px] font-bold">
                  {sw1.label}
                </text>
                <text x="83" y="76" textAnchor="middle" className="fill-slate-200 font-mono text-[8.5px]">
                  {sw1.behavior}
                </text>
                <text x="83" y="96" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Native: 10 · Allowed: 10,20,30
                </text>
              </g>

              {/* SW2 Card */}
              <g transform="translate(476, 28)">
                <rect width="166" height="116" rx="12" fill="#0f172a" stroke={linkHex} strokeWidth="2.4" />
                <text x="83" y="24" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW2 · f0/1
                </text>
                <rect x="14" y="34" width="138" height="24" rx="5" fill="#1e293b" />
                <text x="83" y="49.5" textAnchor="middle" className="fill-indigo-300 font-mono text-[9.5px] font-bold">
                  {sw2.label}
                </text>
                <text x="83" y="76" textAnchor="middle" className="fill-slate-200 font-mono text-[8.5px]">
                  {sw2.behavior}
                </text>
                <text x="83" y="96" textAnchor="middle" className="fill-amber-300 font-mono text-[8px] font-bold">
                  Native: 10 · Allowed: 10,20,30
                </text>
              </g>

              {/* Bottom Split Panels: Negotiated by DTP vs NOT Negotiated */}
              <g transform="translate(18, 162)">
                <rect width="302" height="74" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.8" />
                <text x="14" y="21" className="fill-emerald-900 font-mono text-[10px] font-bold">
                  NEGOTIATED BY DTP ✓
                </text>
                <text x="14" y="41" className="fill-slate-800 font-mono text-[9.5px]">
                  (i) Port Role: Trunk vs. Access
                </text>
                <text x="14" y="59" className="fill-slate-800 font-mono text-[9.5px]">
                  (ii) Encapsulation: ISL vs. 802.1Q (dot1q)
                </text>
              </g>

              <g transform="translate(340, 162)">
                <rect width="302" height="74" rx="10" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
                <text x="14" y="21" className="fill-amber-900 font-mono text-[10px] font-bold">
                  NOT NEGOTIATED (CONFIGURE MANUALLY) !
                </text>
                <text x="14" y="41" className="fill-slate-800 font-mono text-[9.5px]">
                  • Native VLAN (must match on both ends)
                </text>
                <text x="14" y="59" className="fill-slate-800 font-mono text-[9.5px]">
                  • Allowed VLANs (must match on both ends)
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Per-switch CLI: show output + config for each switch */}
      <div className="grid w-full grid-cols-1 gap-3 lg:grid-cols-2">
        <SwitchCli
          name="SW1"
          port="f0/0"
          portLong="Fa0/0"
          mode={sw1Mode}
          formsTrunk={formsTrunk}
          isManualBestPractice={isManualBestPractice}
          accent="emerald"
        />
        <SwitchCli
          name="SW2"
          port="f0/1"
          portLong="Fa0/1"
          mode={sw2Mode}
          formsTrunk={formsTrunk}
          isManualBestPractice={isManualBestPractice}
          accent="indigo"
        />
      </div>

      {/* Interactive DTP Mode Combinations Table */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900">
            DTP Mode Combinations (Click Any Row to Simulate)
          </span>
          <span className="font-mono text-[10.5px] font-semibold text-emerald-700">
            Best practice: configure trunks manually &amp; avoid DTP
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-600">
                <th className="py-1.5 pr-3 font-semibold">Combination</th>
                <th className="py-1.5 px-3 font-semibold">Result</th>
                <th className="py-1.5 pl-3 font-semibold">Behavior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[11px]">
              {COMBINATIONS.map((row) => {
                const isSelected = sw1Mode === row.sw1 && sw2Mode === row.sw2;
                return (
                  <tr
                    key={row.label}
                    onClick={() => {
                      setSw1Mode(row.sw1);
                      setSw2Mode(row.sw2);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? row.formsTrunk
                          ? 'bg-indigo-50 font-bold text-indigo-950'
                          : 'bg-rose-50 font-bold text-rose-950'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2 pr-3 font-mono font-bold">{row.label}</td>
                    <td className="py-2 px-3 font-mono font-bold">
                      {row.formsTrunk ? (
                        <span className="text-emerald-700">Trunk ✓</span>
                      ) : (
                        <span className="text-rose-700">No trunk ✕</span>
                      )}
                    </td>
                    <td className="py-2 pl-3">{row.note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            Hello / Hold Timers
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            30 s / 300 s (default)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-700">
            No Trunk Formed
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            Dynamic Auto + Dynamic Auto
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Best Practice
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Manual trunk · Disable DTP
          </div>
        </div>
      </div>
    </div>
  );
}