'use client';

import React, { useState } from 'react';

type ShortcutGroup = 'editing' | 'helpers';

const HISTORY = [
  'configure terminal',
  'interface fastethernet 0/0',
  'ip address 192.168.1.1 255.255.255.0',
  'no shutdown',
];

export default function CliShortcutsVisual() {
  const [group, setGroup] = useState<ShortcutGroup>('helpers');
  const [prompt, setPrompt] = useState<string>('R1(config-if)#');
  const [buffer, setBuffer] = useState<string>('ip add 192.168.1.1 255.255.255.0');
  const [cursorPos, setCursorPos] = useState<number>(32);
  const [historyIdx, setHistoryIdx] = useState<number>(2);
  const [outputLines, setOutputLines] = useState<string[]>([
    '! Click any shortcut button below to see the live cursor & CLI effect',
  ]);
  const [caption, setCaption] = useState<string>(
    'CLI shortcuts save keystrokes, prevent typos, and let you edit long commands without retyping.'
  );
  const [activeKey, setActiveKey] = useState<string>('');

  const handleTab = () => {
    setActiveKey('Tab');
    if (buffer.startsWith('conf')) {
      const next = 'configure terminal';
      setBuffer(next);
      setCursorPos(next.length);
      setOutputLines(['Tab → autofilled "conf t" to "configure terminal"']);
      setCaption('Tab: automatically completes unambiguous IOS keywords.');
      return;
    }
    const next = 'ip address 192.168.1.1 255.255.255.0';
    setBuffer(next);
    setCursorPos(next.length);
    setOutputLines(['Tab → autofilled "ip add" to "ip address 192.168.1.1 255.255.255.0"']);
    setCaption('Tab: completes partial keywords instantly—no need to type full command names.');
  };

  const handleShortForm = () => {
    setActiveKey('Short');
    setPrompt('R1#');
    setBuffer('conf t');
    setCursorPos(6);
    setOutputLines([
      'R1# conf t   (accepted as "configure terminal")',
      'R1(config)#',
    ]);
    setCaption('Short keywords: IOS accepts the shortest unique prefix (e.g. "conf t").');
  };

  const handleHelp = () => {
    setActiveKey('?');
    setPrompt('Router>');
    setBuffer('?');
    setCursorPos(1);
    setOutputLines([
      'Router> ?',
      '  enable   Turn on privileged commands',
      '  exit     Exit from the EXEC',
      '  ping     Send echo messages',
      '  show     Show running system information',
    ]);
    setCaption('? (Context Help): lists all available keywords valid at the current prompt.');
  };

  const handleNoKeyword = () => {
    setActiveKey('no');
    setPrompt('R1(config-if)#');
    if (buffer.startsWith('no ')) {
      const next = buffer.slice(3);
      setBuffer(next);
      setCursorPos(next.length);
      setOutputLines([`Removed "no" prefix → ${next}`]);
      setCaption('Re-enabled command by removing the "no" prefix.');
    } else {
      const base = buffer && buffer !== '?' ? buffer : 'shutdown';
      const next = `no ${base}`;
      setBuffer(next);
      setCursorPos(next.length);
      setOutputLines([`R1(config-if)# ${next}   ! Disables or removes the setting`]);
      setCaption('"no" keyword: negates, deletes, or disables a setting (e.g. "no shutdown").');
    }
  };

  const handleHistory = (dir: 'up' | 'down') => {
    setActiveKey(dir === 'up' ? 'Up' : 'Down');
    const nextIdx =
      dir === 'up'
        ? (historyIdx - 1 + HISTORY.length) % HISTORY.length
        : (historyIdx + 1) % HISTORY.length;
    const cmd = HISTORY[nextIdx];
    setHistoryIdx(nextIdx);
    setPrompt('R1(config-if)#');
    setBuffer(cmd);
    setCursorPos(cmd.length);
    setOutputLines([
      `${dir === 'up' ? '↑ Up Arrow' : '↓ Down Arrow'} → recalled history [${nextIdx + 1}/${HISTORY.length}]: ${cmd}`,
    ]);
    setCaption('Up / Down Arrows: cycle through previously entered commands without retyping.');
  };

  const handleCtrlA = () => {
    setActiveKey('Ctrl+A');
    const text = buffer || 'ip address 192.168.1.1 255.255.255.0';
    if (!buffer) setBuffer(text);
    setCursorPos(0);
    setOutputLines(['Ctrl + A → cursor jumped to index 0 (front of the command line)']);
    setCaption('Ctrl + A: jumps the cursor straight to the start of the command line.');
  };

  const handleCtrlE = () => {
    setActiveKey('Ctrl+E');
    const text = buffer || 'ip address 192.168.1.1 255.255.255.0';
    if (!buffer) setBuffer(text);
    setCursorPos(text.length);
    setOutputLines([`Ctrl + E → cursor jumped to index ${text.length} (end of the command line)`]);
    setCaption('Ctrl + E: jumps the cursor straight to the end of the command line.');
  };

  const handleCtrlW = () => {
    setActiveKey('Ctrl+W');
    const trimmed = buffer.trimEnd();
    if (!trimmed) {
      setOutputLines(['Line is already empty — click ↑ Up Arrow to load a command']);
      return;
    }
    const lastSpace = trimmed.lastIndexOf(' ');
    const next = lastSpace === -1 ? '' : trimmed.slice(0, lastSpace);
    setBuffer(next);
    setCursorPos(next.length);
    setOutputLines([`Ctrl + W → deleted last word ("${trimmed.slice(lastSpace + 1)}")`]);
    setCaption('Ctrl + W: deletes a single keyword/word to the left of the cursor.');
  };

  const handleCtrlU = () => {
    setActiveKey('Ctrl+U');
    setBuffer('');
    setCursorPos(0);
    setOutputLines(['Ctrl + U → cleared the entire command line instantly']);
    setCaption('Ctrl + U: erases the entire current command line in one keystroke.');
  };

  const handleCtrlZ = () => {
    setActiveKey('Ctrl+Z');
    setPrompt('R1#');
    setBuffer('');
    setCursorPos(0);
    setOutputLines([
      'Ctrl + Z → exited all configuration modes immediately',
      '%SYS-5-CONFIG_I: Configured from console by console',
      'R1#',
    ]);
    setCaption('Ctrl + Z: exits directly out of any config sub-mode back to Privilege Mode (R1#).');
  };

  const handleCtrlC = () => {
    setActiveKey('Ctrl+C');
    setBuffer('');
    setCursorPos(0);
    setOutputLines([
      'Running traceroute 8.8.8.8 ...',
      '^C  (Process aborted immediately by Ctrl + C)',
    ]);
    setCaption('Ctrl + C: breaks/aborts the currently running CLI process.');
  };

  const beforeCursor = buffer.slice(0, cursorPos);
  const atCursor = buffer[cursorPos] ?? ' ';
  const afterCursor = buffer.slice(cursorPos + 1);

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
              CLI Shortcuts &amp; Keyboard Controls
            </h3>
          </div>

          {/* Group Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setGroup('helpers')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                group === 'helpers'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              CLI Helpers (Tab, ?, no)
            </button>
            <button
              type="button"
              onClick={() => setGroup('editing')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                group === 'editing'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ctrl Shortcuts (A/E/U/W/Z/C)
            </button>
          </div>
        </div>

        {/* Interactive Shortcut Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          {group === 'helpers' ? (
            <>
              <button
                type="button"
                onClick={handleTab}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === 'Tab'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Tab (Autofill)
              </button>
              <button
                type="button"
                onClick={handleShortForm}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === 'Short'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                conf t (Short)
              </button>
              <button
                type="button"
                onClick={handleHelp}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === '?'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                ? (Help)
              </button>
              <button
                type="button"
                onClick={handleNoKeyword}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === 'no'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                no &lt;cmd&gt;
              </button>
              <button
                type="button"
                onClick={() => handleHistory('up')}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === 'Up'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                ↑ Prev
              </button>
              <button
                type="button"
                onClick={() => handleHistory('down')}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === 'Down'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                ↓ Next
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCtrlA}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === 'Ctrl+A'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Ctrl + A (Front)
              </button>
              <button
                type="button"
                onClick={handleCtrlE}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === 'Ctrl+E'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Ctrl + E (End)
              </button>
              <button
                type="button"
                onClick={handleCtrlW}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === 'Ctrl+W'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Ctrl + W (Del Word)
              </button>
              <button
                type="button"
                onClick={handleCtrlU}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === 'Ctrl+U'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Ctrl + U (Del Line)
              </button>
              <button
                type="button"
                onClick={handleCtrlZ}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === 'Ctrl+Z'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Ctrl + Z (Exit All)
              </button>
              <button
                type="button"
                onClick={handleCtrlC}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  activeKey === 'Ctrl+C'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Ctrl + C (Break)
              </button>
            </>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            activeKey === 'Ctrl+U' || activeKey === 'Ctrl+C'
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : activeKey === 'Ctrl+W' || activeKey === 'no'
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              activeKey === 'Ctrl+U' || activeKey === 'Ctrl+C'
                ? 'bg-rose-500'
                : activeKey === 'Ctrl+W' || activeKey === 'no'
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{caption}</span>
        </div>
      </div>

      {/* Main Interactive Terminal Stage */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="ml-2 font-mono text-[11px] font-semibold text-slate-400">
              Cisco IOS Terminal Sandbox
            </span>
          </div>
          <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-indigo-300">
            Cursor Pos: {cursorPos}
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <div className="min-w-[520px] space-y-2.5 font-mono text-xs">
            {/* Live Editable Command Line with Visual Block Cursor */}
            <div className="rounded-lg bg-slate-900 px-3 py-2.5 text-sm ring-1 ring-slate-800">
              <span className="font-bold text-emerald-400">{prompt} </span>
              <span className="text-slate-100">{beforeCursor}</span>
              <span className="inline-block bg-indigo-500 px-0.5 font-bold text-white">
                {atCursor === ' ' ? '\u00A0' : atCursor}
              </span>
              <span className="text-slate-100">{afterCursor}</span>
            </div>

            {/* Terminal Output Lines */}
            <div className="space-y-1 px-1 text-[11.5px]">
              {outputLines.map((line, idx) => (
                <div
                  key={idx}
                  className={
                    line.includes('aborted') || line.includes('cleared')
                      ? 'text-rose-400'
                      : line.includes('autofilled') || line.includes('accepted')
                      ? 'text-emerald-400'
                      : 'text-slate-300'
                  }
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Compact Keyboard Shortcuts Reference Grid */}
      <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
        {[
          { key: 'Ctrl + A', desc: 'Cursor to front of line', fn: handleCtrlA },
          { key: 'Ctrl + E', desc: 'Cursor to end of line', fn: handleCtrlE },
          { key: 'Ctrl + U', desc: 'Delete entire line', fn: handleCtrlU },
          { key: 'Ctrl + W', desc: 'Delete single keyword', fn: handleCtrlW },
          { key: 'Ctrl + Z', desc: 'Exit from all modes', fn: handleCtrlZ },
          { key: 'Ctrl + C', desc: 'Break current process', fn: handleCtrlC },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setGroup('editing');
              item.fn();
            }}
            className={`rounded-xl border px-3 py-2 text-left shadow-sm transition-colors ${
              activeKey === item.key.replace(/\s+/g, '')
                ? 'border-indigo-400 bg-indigo-50/60'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="font-mono text-xs font-bold text-indigo-700">{item.key}</div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-600">{item.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
