'use client';

import React, { useState } from 'react';

type CliMode = 'user' | 'privilege' | 'config';

interface CommandAction {
  id: string;
  cmd: string;
  label: string;
  type: 'nav' | 'test';
}

const MODE_META: Record<
  CliMode,
  {
    name: string;
    alias: string;
    prompt: string;
    allowShow: boolean;
    allowConfig: boolean;
    badgeColor: string;
  }
> = {
  user: {
    name: 'User EXEC Mode',
    alias: 'Idle Mode',
    prompt: 'Router>',
    allowShow: false,
    allowConfig: false,
    badgeColor: 'amber',
  },
  privilege: {
    name: 'Privilege Mode',
    alias: 'Enable Mode',
    prompt: 'Router#',
    allowShow: true,
    allowConfig: false,
    badgeColor: 'indigo',
  },
  config: {
    name: 'Global Configuration Mode',
    alias: 'Config Mode',
    prompt: '(Router-config)#',
    allowShow: false,
    allowConfig: true,
    badgeColor: 'emerald',
  },
};

export default function CiscoCliRouterModesVisual() {
  const [mode, setMode] = useState<CliMode>('user');
  const [lastCmd, setLastCmd] = useState<string>('');
  const [lastResult, setLastResult] = useState<'ok' | 'blocked' | 'idle'>('idle');
  const [terminalLines, setTerminalLines] = useState<string[]>([
    'Router>  ! Idle mode — try running a command or type "enable"',
  ]);
  const [caption, setCaption] = useState<string>(
    'User EXEC (Router>): idle mode blocks show & config commands to prevent accidental changes.'
  );

  const runCommand = (cmd: CommandAction) => {
    const currentPrompt = MODE_META[mode].prompt;
    setLastCmd(cmd.cmd);

    // Navigation commands
    if (cmd.id === 'enable') {
      if (mode === 'user') {
        setMode('privilege');
        setLastResult('ok');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} enable`,
          'Router#',
        ]);
        setCaption(
          'Privilege Mode (Router#): show commands, ping, and traceroute are now unlocked.'
        );
      } else {
        setLastResult('blocked');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} enable`,
          '% Already above User EXEC mode',
        ]);
        setCaption('Already in an elevated mode — use "configure terminal" or "exit".');
      }
      return;
    }

    if (cmd.id === 'conf-t') {
      if (mode === 'privilege') {
        setMode('config');
        setLastResult('ok');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} configure terminal`,
          '(Router-config)#',
        ]);
        setCaption(
          'Global Configuration Mode ((Router-config)#): all device configuration happens here.'
        );
      } else if (mode === 'user') {
        setLastResult('blocked');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} configure terminal`,
          '% Blocked in Idle mode — enter "enable" first!',
        ]);
        setCaption(
          'Blocked in User EXEC (Router>): you must enter Privilege Mode (enable) before configuring.'
        );
      } else {
        setLastResult('ok');
        setCaption('Already inside Global Configuration Mode ((Router-config)#).');
      }
      return;
    }

    if (cmd.id === 'exit') {
      if (mode === 'config') {
        setMode('privilege');
        setLastResult('ok');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} exit`,
          'Router#',
        ]);
        setCaption('exit: stepped back one level to Privilege Mode (Router#).');
      } else if (mode === 'privilege') {
        setMode('user');
        setLastResult('ok');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} exit`,
          'Router>',
        ]);
        setCaption('exit: stepped back one level to User EXEC / Idle Mode (Router>).');
      } else {
        setLastResult('idle');
        setCaption('Already at the lowest level: User EXEC / Idle Mode (Router>).');
      }
      return;
    }

    if (cmd.id === 'end') {
      if (mode === 'config') {
        setMode('privilege');
        setLastResult('ok');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} end`,
          'Router#',
        ]);
        setCaption('end: exited directly back to Privilege Mode (Router#) from config mode.');
      } else {
        setLastResult('idle');
        setCaption('"end" jumps directly out of any configuration mode back to Router#.');
      }
      return;
    }

    // Test commands (show/ping vs config)
    if (cmd.id === 'ping') {
      if (mode === 'privilege') {
        setLastResult('ok');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} ping 192.168.1.1`,
          '!!!!! Success rate is 100 percent (5/5)',
        ]);
        setCaption('Allowed in Privilege Mode (Router#): show, ping, and traceroute run here.');
      } else if (mode === 'user') {
        setLastResult('blocked');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} ping 192.168.1.1`,
          '% Not permitted in Idle mode — type "enable" first',
        ]);
        setCaption('Blocked in User EXEC (Router>): switch to Privilege Mode (Router#) first.');
      } else {
        setLastResult('blocked');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} ping 192.168.1.1`,
          '% Invalid in Config mode — exit to Router# to run ping/show',
        ]);
        setCaption('Config mode is for configuration — return to Router# for show/ping commands.');
      }
      return;
    }

    if (cmd.id === 'hostname') {
      if (mode === 'config') {
        setLastResult('ok');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} hostname R1`,
          '(R1-config)#  ! Configuration accepted',
        ]);
        setCaption('Accepted in Global Config ((Router-config)#): configuration commands work here.');
      } else {
        setLastResult('blocked');
        setTerminalLines((prev) => [
          ...prev.slice(-4),
          `${currentPrompt} hostname R1`,
          '% Config commands NOT allowed here — enter "configure terminal"',
        ]);
        setCaption(
          `Blocked in ${MODE_META[mode].name}: configuration commands only run in Global Config mode.`
        );
      }
    }
  };

  const activeMeta = MODE_META[mode];

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Cisco IOS CLI
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Cisco CLI Router Modes (User EXEC, Privilege, Global Config)
            </h3>
          </div>

          <span
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
              mode === 'user'
                ? 'bg-amber-100 text-amber-900'
                : mode === 'privilege'
                ? 'bg-indigo-100 text-indigo-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            Prompt: {activeMeta.prompt}
          </span>
        </div>

        {/* Interactive CLI Command Buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Navigate:</span>
            <button
              type="button"
              onClick={() => runCommand({ id: 'enable', cmd: 'enable', label: 'enable', type: 'nav' })}
              className="rounded-md bg-indigo-600 px-2.5 py-1 font-mono text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              enable
            </button>
            <button
              type="button"
              onClick={() =>
                runCommand({
                  id: 'conf-t',
                  cmd: 'configure terminal',
                  label: 'configure terminal',
                  type: 'nav',
                })
              }
              className="rounded-md bg-emerald-600 px-2.5 py-1 font-mono text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              configure terminal
            </button>
            <button
              type="button"
              onClick={() => runCommand({ id: 'exit', cmd: 'exit', label: 'exit', type: 'nav' })}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              exit
            </button>
            <button
              type="button"
              onClick={() => runCommand({ id: 'end', cmd: 'end', label: 'end', type: 'nav' })}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              end
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Test Command:</span>
            <button
              type="button"
              onClick={() =>
                runCommand({ id: 'ping', cmd: 'ping 192.168.1.1', label: 'ping / show', type: 'test' })
              }
              className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              ping / show
            </button>
            <button
              type="button"
              onClick={() =>
                runCommand({ id: 'hostname', cmd: 'hostname R1', label: 'hostname R1', type: 'test' })
              }
              className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              hostname R1
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            lastResult === 'blocked'
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : mode === 'config'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : mode === 'privilege'
              ? 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
              : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              lastResult === 'blocked'
                ? 'animate-pulse bg-rose-500'
                : mode === 'config'
                ? 'bg-emerald-500'
                : mode === 'privilege'
                ? 'bg-indigo-500'
                : 'bg-amber-500'
            }`}
          />
          <span>{caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: 3-Mode State Machine SVG */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
              {/* Transition Arrow: User -> Privilege */}
              <line
                x1="196"
                y1="92"
                x2="246"
                y2="92"
                stroke={mode === 'privilege' || mode === 'config' ? '#4f46e5' : '#cbd5e1'}
                strokeWidth="3"
              />
              <polygon
                points="252,92 242,87 242,97"
                fill={mode === 'privilege' || mode === 'config' ? '#4f46e5' : '#cbd5e1'}
              />
              <text x="223" y="80" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] font-bold">
                enable
              </text>

              {/* Return Arrow: Privilege -> User */}
              <line x1="252" y1="126" x2="202" y2="126" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3" />
              <polygon points="196,126 206,121 206,131" fill="#94a3b8" />
              <text x="224" y="142" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px] font-semibold">
                exit
              </text>

              {/* Transition Arrow: Privilege -> Global Config */}
              <line
                x1="418"
                y1="92"
                x2="468"
                y2="92"
                stroke={mode === 'config' ? '#10b981' : '#cbd5e1'}
                strokeWidth="3"
              />
              <polygon
                points="474,92 464,87 464,97"
                fill={mode === 'config' ? '#10b981' : '#cbd5e1'}
              />
              <text x="445" y="80" textAnchor="middle" className="fill-emerald-700 font-mono text-[8.5px] font-bold">
                conf t
              </text>

              {/* Return Arrow: Global Config -> Privilege */}
              <line x1="474" y1="126" x2="424" y2="126" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3" />
              <polygon points="418,126 428,121 428,131" fill="#94a3b8" />
              <text x="446" y="142" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px] font-semibold">
                exit / end
              </text>

              {/* NODE 1: USER EXEC (IDLE) */}
              <g
                transform="translate(20, 42)"
                onClick={() => {
                  setMode('user');
                  setLastResult('idle');
                  setCaption('User EXEC (Router>): idle mode blocks show & config commands.');
                }}
                className="cursor-pointer"
              >
                <rect
                  width="176"
                  height="128"
                  rx="12"
                  fill={mode === 'user' ? '#fffbeb' : '#f8fafc'}
                  stroke={mode === 'user' ? '#d97706' : '#cbd5e1'}
                  strokeWidth={mode === 'user' ? '2.5' : '1.5'}
                  className="transition-all duration-500"
                />
                <text x="88" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  1. User EXEC (Idle)
                </text>
                <rect x="28" y="34" width="120" height="24" rx="5" fill="#0f172a" />
                <text x="88" y="50" textAnchor="middle" className="fill-amber-300 font-mono text-[11px] font-bold">
                  Router&gt;
                </text>
                <text x="88" y="80" textAnchor="middle" className="fill-rose-600 text-[9.5px] font-bold">
                  ✕ No show / ping
                </text>
                <text x="88" y="98" textAnchor="middle" className="fill-rose-600 text-[9.5px] font-bold">
                  ✕ No config changes
                </text>
                <text x="88" y="116" textAnchor="middle" className="fill-slate-400 text-[8.5px]">
                  Safe sleep / idle state
                </text>
              </g>

              {/* NODE 2: PRIVILEGE (ENABLE) */}
              <g
                transform="translate(252, 42)"
                onClick={() => {
                  setMode('privilege');
                  setLastResult('idle');
                  setCaption('Privilege Mode (Router#): run show, ping, and traceroute (no config).');
                }}
                className="cursor-pointer"
              >
                <rect
                  width="166"
                  height="128"
                  rx="12"
                  fill={mode === 'privilege' ? '#eef2ff' : '#f8fafc'}
                  stroke={mode === 'privilege' ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={mode === 'privilege' ? '2.5' : '1.5'}
                  className="transition-all duration-500"
                />
                <text x="83" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  2. Privilege (Enable)
                </text>
                <rect x="23" y="34" width="120" height="24" rx="5" fill="#0f172a" />
                <text x="83" y="50" textAnchor="middle" className="fill-indigo-300 font-mono text-[11px] font-bold">
                  Router#
                </text>
                <text x="83" y="80" textAnchor="middle" className="fill-emerald-700 text-[9.5px] font-bold">
                  ✓ show, ping, traceroute
                </text>
                <text x="83" y="98" textAnchor="middle" className="fill-rose-600 text-[9.5px] font-bold">
                  ✕ No config changes
                </text>
                <text x="83" y="116" textAnchor="middle" className="fill-slate-400 text-[8.5px]">
                  Inspect &amp; troubleshoot
                </text>
              </g>

              {/* NODE 3: GLOBAL CONFIGURATION */}
              <g
                transform="translate(474, 42)"
                onClick={() => {
                  setMode('config');
                  setLastResult('idle');
                  setCaption('Global Config ((Router-config)#): all router configuration happens here.');
                }}
                className="cursor-pointer"
              >
                <rect
                  width="166"
                  height="128"
                  rx="12"
                  fill={mode === 'config' ? '#ecfdf5' : '#f8fafc'}
                  stroke={mode === 'config' ? '#10b981' : '#cbd5e1'}
                  strokeWidth={mode === 'config' ? '2.5' : '1.5'}
                  className="transition-all duration-500"
                />
                <text x="83" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  3. Global Config
                </text>
                <rect x="13" y="34" width="140" height="24" rx="5" fill="#0f172a" />
                <text x="83" y="50" textAnchor="middle" className="fill-emerald-300 font-mono text-[10px] font-bold">
                  (Router-config)#
                </text>
                <text x="83" y="80" textAnchor="middle" className="fill-emerald-700 text-[9.5px] font-bold">
                  ✓ All config commands
                </text>
                <text x="83" y="98" textAnchor="middle" className="fill-slate-600 text-[9px] font-semibold">
                  exit (1 level) · end (to #)
                </text>
                <text x="83" y="116" textAnchor="middle" className="fill-slate-400 text-[8.5px]">
                  Full device editing
                </text>
              </g>

              {/* Active Mode Indicator Bar */}
              <g transform="translate(20, 184)">
                <rect width="620" height="26" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
                <text x="16" y="17" className="fill-slate-600 font-mono text-[10px] font-semibold">
                  Current Mode: {activeMeta.name} ({activeMeta.prompt})
                  {lastCmd ? ` · Last input: "${lastCmd}"` : ''}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Live Mini CLI Terminal Output */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
        <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5 text-[10px] text-slate-400">
          <span>Cisco IOS Console Preview</span>
          <span>Click commands above to test mode rules</span>
        </div>
        <div className="space-y-1 overflow-x-auto">
          {terminalLines.map((line, idx) => (
            <div
              key={idx}
              className={
                line.startsWith('%')
                  ? 'text-rose-400'
                  : line.includes('!!!!!') || line.includes('accepted')
                  ? 'text-emerald-400'
                  : 'text-slate-200'
              }
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
