'use client';

import React, { useState } from 'react';

type VerifyCmd = 'show-vlan' | 'show-vlan-id' | 'show-vlan-name' | 'show-flash' | 'show-run';

interface VlanEntry {
  id: number;
  name: string;
  locked?: boolean;
  macEntries: string[];
}

const DEFAULT_VLANS: VlanEntry[] = [
  { id: 1, name: 'default', locked: true, macEntries: ['0011.2233.4401 (Fa0/1)'] },
];

export default function VlanConfigDatabaseVerificationVisual() {
  const [vlans, setVlans] = useState<VlanEntry[]>([
    ...DEFAULT_VLANS,
    { id: 10, name: 'HR', macEntries: ['aabb.cc00.1001 (Fa0/2)'] },
    { id: 20, name: 'IT', macEntries: ['aabb.cc00.2001 (Fa0/3)'] },
  ]);
  const [selectedId, setSelectedId] = useState<number>(10);
  const [verifyCmd, setVerifyCmd] = useState<VerifyCmd>('show-vlan');
  const [lastCli, setLastCli] = useState<string[]>([
    '(conf)# vlan 10',
    '(conf-vlan)# name HR',
    '(conf-vlan)# exit',
  ]);
  const [statusMsg, setStatusMsg] = useState<string>(
    'Created VLAN 10 (HR): saved to flash:vlan.dat and allocated its own dedicated CAM / MAC address table.'
  );
  const [statusTone, setStatusTone] = useState<'emerald' | 'indigo' | 'amber' | 'rose'>('emerald');

  const upsertVlans = (incoming: VlanEntry[], cli: string[], msg: string) => {
    setVlans((prev) => {
      const map = new Map<number, VlanEntry>();
      prev.forEach((v) => map.set(v.id, v));
      incoming.forEach((v) => map.set(v.id, v));
      return Array.from(map.values()).sort((a, b) => a.id - b.id);
    });
    setSelectedId(incoming[0].id);
    setLastCli(cli);
    setStatusMsg(msg);
    setStatusTone('emerald');
  };

  const deleteVlanIds = (ids: number[], cli: string[], msg: string) => {
    if (ids.includes(1)) {
      setLastCli(['(conf)# no vlan 1', '% Default VLAN 1 may not be deleted.']);
      setStatusMsg('VLAN 1 is the default VLAN and cannot be deleted from vlan.dat.');
      setStatusTone('rose');
      return;
    }
    setVlans((prev) => {
      const next = prev.filter((v) => !ids.includes(v.id));
      if (!next.some((v) => v.id === selectedId)) {
        setSelectedId(next[0]?.id ?? 1);
      }
      return next;
    });
    setLastCli(cli);
    setStatusMsg(msg);
    setStatusTone('amber');
  };

  const handleCreateSingle = () => {
    upsertVlans(
      [{ id: 10, name: 'HR', macEntries: ['aabb.cc00.1001 (Fa0/2)'] }],
      ['(conf)# vlan 10', '(conf-vlan)# name HR', '(conf-vlan)# exit'],
      'Single VLAN Created: VLAN 10 (HR) written to flash:vlan.dat with its own CAM / MAC table.'
    );
  };

  const handleCreateBatch = () => {
    upsertVlans(
      [
        { id: 30, name: 'VLAN0030', macEntries: ['aabb.cc00.3001 (Fa0/4)'] },
        { id: 31, name: 'VLAN0031', macEntries: ['aabb.cc00.3101 (Fa0/5)'] },
        { id: 32, name: 'VLAN0032', macEntries: ['aabb.cc00.3201 (Fa0/6)'] },
      ],
      ['(conf)# vlan 30-32', '(conf-vlan)# exit'],
      'Batch Created (vlan 30-32): VLANs 30, 31, and 32 added to vlan.dat—each spawns its own CAM table.'
    );
  };

  const handleDeleteSingle = () => {
    if (!vlans.some((v) => v.id === 10)) {
      setStatusMsg('VLAN 10 is already deleted. Click "Create VLAN 10" to add it back.');
      setStatusTone('indigo');
      return;
    }
    deleteVlanIds(
      [10],
      ['(conf)# no vlan 10'],
      'Deleted VLAN 10: removed from flash:vlan.dat and its dedicated CAM / MAC address table was destroyed.'
    );
  };

  const handleDeleteBatch = () => {
    const targets = [30, 31, 32].filter((id) => vlans.some((v) => v.id === id));
    if (targets.length === 0) {
      setStatusMsg('VLANs 30-32 are not present. Click "Batch Create (30-32)" first.');
      setStatusTone('indigo');
      return;
    }
    deleteVlanIds(
      [30, 31, 32],
      ['(conf)# no vlan 30-32'],
      'Batch Deleted (no vlan 30-32): removed VLANs 30, 31, and 32 along with their per-VLAN CAM tables.'
    );
  };

  const handleReset = () => {
    setVlans([
      ...DEFAULT_VLANS,
      { id: 10, name: 'HR', macEntries: ['aabb.cc00.1001 (Fa0/2)'] },
      { id: 20, name: 'IT', macEntries: ['aabb.cc00.2001 (Fa0/3)'] },
    ]);
    setSelectedId(10);
    setVerifyCmd('show-vlan');
    setLastCli(['(conf)# vlan 10', '(conf-vlan)# name HR', '(conf-vlan)# exit']);
    setStatusMsg('Reset database to VLAN 1 (default), VLAN 10 (HR), and VLAN 20 (IT).');
    setStatusTone('indigo');
  };

  const activeVlan = vlans.find((v) => v.id === selectedId) ?? vlans[0];

  const bannerClasses =
    statusTone === 'emerald'
      ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
      : statusTone === 'amber'
      ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
      : statusTone === 'rose'
      ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
      : 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200';

  const dotClass =
    statusTone === 'emerald'
      ? 'bg-emerald-500'
      : statusTone === 'amber'
      ? 'bg-amber-500'
      : statusTone === 'rose'
      ? 'bg-rose-500'
      : 'bg-indigo-500';

  const getVerifyPrompt = (): string => {
    if (verifyCmd === 'show-vlan') return '# show vlan';
    if (verifyCmd === 'show-vlan-id') return `# show vlan id ${activeVlan.id}`;
    if (verifyCmd === 'show-vlan-name') return `# show vlan name ${activeVlan.name}`;
    if (verifyCmd === 'show-flash') return '# show flash';
    return '# show run';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              VLANs · Database
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              VLAN Configuration, Flash Database (vlan.dat) &amp; Verification
            </h3>
          </div>

          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-800">
            Active VLANs in vlan.dat: {vlans.length}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleCreateSingle}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              + vlan 10 (HR)
            </button>
            <button
              type="button"
              onClick={handleCreateBatch}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              + Batch vlan 30-32
            </button>
            <button
              type="button"
              onClick={handleDeleteSingle}
              className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 font-mono text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100"
            >
              − no vlan 10
            </button>
            <button
              type="button"
              onClick={handleDeleteBatch}
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-mono text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100"
            >
              − no vlan 30-32
            </button>
            <button
              type="button"
              onClick={() =>
                deleteVlanIds([1], ['(conf)# no vlan 1'], 'Cannot delete VLAN 1.')
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Try no vlan 1
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}>
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`} />
          <span>{statusMsg}</span>
        </div>
      </div>

      {/* Main Visual Stage: CLI -> Flash (vlan.dat) -> Per-VLAN CAM Tables */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 245" className="h-auto w-full select-none">
              {/* Arrow 1: CLI -> Flash */}
              <line x1="194" y1="114" x2="224" y2="114" stroke="#4f46e5" strokeWidth="3" />
              <polygon points="228,114 219,109 219,119" fill="#4f46e5" />

              {/* Arrow 2: Flash -> CAM Tables */}
              <line x1="428" y1="114" x2="458" y2="114" stroke="#10b981" strokeWidth="3" />
              <polygon points="462,114 453,109 453,119" fill="#10b981" />

              {/* Left Panel: Last Executed IOS CLI */}
              <g transform="translate(16, 22)">
                <rect width="178" height="184" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="1.8" />
                <text x="14" y="25" className="fill-indigo-300 font-mono text-[10px] font-bold">
                  LAST IOS COMMAND
                </text>
                {lastCli.map((line, i) => (
                  <text
                    key={`${line}-${i}`}
                    x="14"
                    y={52 + i * 20}
                    className={`font-mono text-[9.5px] font-bold ${
                      line.startsWith('%') ? 'fill-rose-400' : 'fill-emerald-400'
                    }`}
                  >
                    {line.length > 25 ? `${line.slice(0, 24)}…` : line}
                  </text>
                ))}
                <rect x="12" y="128" width="154" height="44" rx="7" fill="#1e293b" />
                <text x="89" y="146" textAnchor="middle" className="fill-slate-300 font-mono text-[8.5px] font-bold">
                  Batch Syntax Supported
                </text>
                <text x="89" y="161" textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
                  vlan 10-20, 25-30, 31
                </text>
              </g>

              {/* Center Panel: Switch Flash Memory (vlan.dat) */}
              <g transform="translate(228, 22)">
                <rect width="200" height="184" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
                <text x="100" y="24" textAnchor="middle" className="fill-indigo-950 font-mono text-[10.5px] font-bold">
                  Flash Memory: vlan.dat
                </text>
                <text x="100" y="38" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px]">
                  Click a VLAN to inspect
                </text>

                {vlans.slice(0, 5).map((v, idx) => {
                  const y = 48 + idx * 25;
                  const isSel = v.id === activeVlan.id;
                  return (
                    <g
                      key={v.id}
                      transform={`translate(12, ${y})`}
                      onClick={() => setSelectedId(v.id)}
                      className="cursor-pointer"
                    >
                      <rect
                        width="176"
                        height="21"
                        rx="5"
                        fill={isSel ? '#4f46e5' : '#ffffff'}
                        stroke={isSel ? '#4f46e5' : '#c7d2fe'}
                      />
                      <text
                        x="10"
                        y="14"
                        className={`font-mono text-[9px] font-bold ${
                          isSel ? 'fill-white' : 'fill-slate-800'
                        }`}
                      >
                        VLAN {v.id} · {v.name}
                      </text>
                      <text
                        x="168"
                        y="14"
                        textAnchor="end"
                        className={`font-mono text-[8px] font-semibold ${
                          isSel ? 'fill-indigo-100' : 'fill-slate-400'
                        }`}
                      >
                        {v.locked ? 'LOCKED' : 'ACTIVE'}
                      </text>
                    </g>
                  );
                })}
                {vlans.length > 5 && (
                  <text x="100" y="178" textAnchor="middle" className="fill-indigo-700 font-mono text-[8.5px] font-bold">
                    +{vlans.length - 5} more in vlan.dat
                  </text>
                )}
              </g>

              {/* Right Panel: Per-VLAN CAM / MAC Address Tables */}
              <g transform="translate(462, 22)">
                <rect width="182" height="184" rx="12" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.4" />
                <text x="91" y="24" textAnchor="middle" className="fill-emerald-950 font-mono text-[10px] font-bold">
                  Per-VLAN CAM Tables
                </text>
                <text x="91" y="38" textAnchor="middle" className="fill-emerald-700 font-mono text-[8.5px]">
                  1 VLAN = 1 Independent MAC Table
                </text>

                {/* Highlighted Selected VLAN CAM Table */}
                <g transform="translate(12, 48)">
                  <rect width="158" height="74" rx="8" fill="#ffffff" stroke="#10b981" strokeWidth="1.8" />
                  <rect width="158" height="22" rx="8" fill="#10b981" />
                  <text x="79" y="14.5" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    CAM Table · VLAN {activeVlan.id} ({activeVlan.name})
                  </text>
                  <text x="10" y="40" className="fill-slate-500 font-mono text-[8px]">
                    MAC Address (Port)
                  </text>
                  <text x="10" y="56" className="fill-slate-900 font-mono text-[9px] font-bold">
                    {activeVlan.macEntries[0]}
                  </text>
                </g>

                {/* Active CAM Table Counter */}
                <g transform="translate(12, 132)">
                  <rect width="158" height="40" rx="7" fill="#d1fae5" />
                  <text x="79" y="17" textAnchor="middle" className="fill-emerald-900 font-mono text-[9.5px] font-bold">
                    {vlans.length} Live CAM Table{vlans.length > 1 ? 's' : ''}
                  </text>
                  <text x="79" y="31" textAnchor="middle" className="fill-emerald-700 font-mono text-[8px]">
                    Auto-created &amp; auto-deleted
                  </text>
                </g>
              </g>

              {/* Bottom Lifecycle Footer */}
              <g transform="translate(16, 214)">
                <rect width="628" height="24" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
                <text x="314" y="15.5" textAnchor="middle" className="fill-slate-600 font-mono text-[9px] font-semibold">
                  VLANs are stored in flash:vlan.dat (not inside startup-config) · Deleting a VLAN deletes its CAM table.
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Interactive Verification Command Console */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-900">
            Verification Command Output
          </span>
          <div className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'show-vlan', label: 'show vlan' },
                { id: 'show-vlan-id', label: `show vlan id ${activeVlan.id}` },
                { id: 'show-vlan-name', label: `show vlan name ${activeVlan.name}` },
                { id: 'show-flash', label: 'show flash' },
                { id: 'show-run', label: 'show run' },
              ] as { id: VerifyCmd; label: string }[]
            ).map((cmd) => (
              <button
                key={cmd.id}
                type="button"
                onClick={() => setVerifyCmd(cmd.id)}
                className={`rounded-md px-2 py-1 font-mono text-[10.5px] font-semibold transition-all ${
                  verifyCmd === cmd.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cmd.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-[11px] text-slate-200">
          <div className="mb-2 border-b border-slate-800 pb-1.5 font-bold text-emerald-400">
            SW1{getVerifyPrompt()}
          </div>

          {verifyCmd === 'show-vlan' && (
            <div className="space-y-1">
              <div className="text-slate-400">VLAN  Name                 Status    Ports</div>
              <div className="text-slate-600">----  -------------------  --------  -----------------------</div>
              {vlans.map((v) => (
                <div
                  key={v.id}
                  className={v.id === activeVlan.id ? 'font-bold text-indigo-300' : 'text-slate-200'}
                >
                  {String(v.id).padEnd(6, ' ')}
                  {v.name.padEnd(21, ' ')}
                  {'active'.padEnd(10, ' ')}
                  {v.id === 1 ? 'Fa0/1, Fa0/7-24' : `Fa0/${v.id === 10 ? '2' : v.id === 20 ? '3' : '4'}`}
                </div>
              ))}
            </div>
          )}

          {(verifyCmd === 'show-vlan-id' || verifyCmd === 'show-vlan-name') && (
            <div className="space-y-1">
              <div className="text-slate-400">VLAN  Name                 Status    CAM Table</div>
              <div className="font-bold text-emerald-300">
                {String(activeVlan.id).padEnd(6, ' ')}
                {activeVlan.name.padEnd(21, ' ')}
                {'active'.padEnd(10, ' ')}
                {activeVlan.macEntries[0]}
              </div>
            </div>
          )}

          {verifyCmd === 'show-flash' && (
            <div className="space-y-1">
              <div className="text-slate-400">Directory of flash:/</div>
              <div className="text-slate-300">  1  -rwx    12945280   c2960-lanbasek9-mz.150-2.SE.bin</div>
              <div className="font-bold text-emerald-400">
                {'  2  -rwx         796   vlan.dat   <-- VLAN Database ('}
                {vlans.length}
                {' VLANs stored)'}
              </div>
              <div className="text-slate-300">  3  -rwx        2048   config.text</div>
            </div>
          )}

          {verifyCmd === 'show-run' && (
            <div className="space-y-1">
              <div className="text-slate-400">! Running-config shows port assignments; VLAN DB lives in flash:vlan.dat</div>
              <div className="text-indigo-300">interface FastEthernet0/2</div>
              <div className="text-slate-200"> switchport mode access</div>
              <div className="text-emerald-400"> switchport access vlan {activeVlan.id}</div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Create / Batch
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            vlan 10 · vlan 10-20, 25-30
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-700">
            Delete / Batch
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            no vlan 10 · no vlan 15-17, 20-32
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
            Database File
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            flash:vlan.dat (show flash)
          </div>
        </div>
      </div>
    </div>
  );
}
