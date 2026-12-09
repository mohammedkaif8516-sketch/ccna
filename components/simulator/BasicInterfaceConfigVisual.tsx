'use client';

import React, { useState } from 'react';

interface RouterConfig {
  hostname: string;
  ip: string | null;
  mask: string | null;
  adminUp: boolean;
}

const DEFAULT_CONFIG: RouterConfig = {
  hostname: 'Router',
  ip: null,
  mask: null,
  adminUp: false,
};

export default function BasicInterfaceConfigVisual() {
  const [running, setRunning] = useState<RouterConfig>({ ...DEFAULT_CONFIG });
  const [startup, setStartup] = useState<RouterConfig>({ ...DEFAULT_CONFIG });
  const [isRebooting, setIsRebooting] = useState<boolean>(false);
  const [cliLines, setCliLines] = useState<string[]>([
    'Router#  ! Default hostname, Fa0/0 is administratively down',
  ]);
  const [caption, setCaption] = useState<string>(
    'Default state: hostname is "Router" and Fa0/0 is down—apply config steps below.'
  );

  const isSynced =
    running.hostname === startup.hostname &&
    running.ip === startup.ip &&
    running.adminUp === startup.adminUp;

  const isLinkPassingTraffic = Boolean(running.ip) && running.adminUp && !isRebooting;

  const appendCli = (lines: string[]) => {
    setCliLines((prev) => [...prev, ...lines].slice(-6));
  };

  const handleSetHostname = () => {
    const nextName = running.hostname === 'Router' ? 'R1_BLR' : 'Router';
    setRunning((prev) => ({ ...prev, hostname: nextName }));
    appendCli([
      `${running.hostname}# conf t`,
      `(${running.hostname}-config)# hostname ${nextName}`,
      `(${nextName}-config)#`,
    ]);
    setCaption(
      nextName === 'R1_BLR'
        ? 'Hostname changed to R1_BLR in RAM—now uniquely identifiable on the network.'
        : 'Hostname reverted to default "Router" in RAM.'
    );
  };

  const handleAssignIp = () => {
    const hasIp = Boolean(running.ip);
    setRunning((prev) => ({
      ...prev,
      ip: hasIp ? null : '192.168.1.1',
      mask: hasIp ? null : '255.255.255.0',
    }));
    if (!hasIp) {
      appendCli([
        `(${running.hostname}-config)# interface fastethernet 0/0`,
        `(${running.hostname}-config-if)# ip address 192.168.1.1 255.255.255.0`,
      ]);
      setCaption(
        running.adminUp
          ? 'IP 192.168.1.1/24 assigned to Fa0/0—interface is UP and forwarding traffic.'
          : 'IP 192.168.1.1/24 assigned to Fa0/0—run "no shutdown" to bring the port up!'
      );
    } else {
      appendCli([
        `(${running.hostname}-config-if)# no ip address`,
      ]);
      setCaption('IP address removed from Fa0/0 in RAM.');
    }
  };

  const handleToggleShutdown = () => {
    const nextUp = !running.adminUp;
    setRunning((prev) => ({ ...prev, adminUp: nextUp }));
    appendCli([
      `(${running.hostname}-config)# interface fastethernet 0/0`,
      `(${running.hostname}-config-if)# ${nextUp ? 'no shutdown' : 'shutdown'}`,
      `%LINK-5-CHANGED: Interface FastEthernet0/0, changed state to ${
        nextUp ? 'up' : 'administratively down'
      }`,
    ]);
    setCaption(
      nextUp
        ? running.ip
          ? 'no shutdown: Fa0/0 is UP/UP—traffic now flows to the LAN!'
          : 'no shutdown: Fa0/0 is UP, but still needs an IP address.'
        : 'shutdown: Fa0/0 is administratively down—traffic stopped.'
    );
  };

  const handleSaveToNvram = () => {
    setStartup({ ...running });
    appendCli([
      `${running.hostname}# copy running-config startup-config`,
      'Building configuration... [OK]',
    ]);
    setCaption('Saved to NVRAM (copy run start / write): config will now survive a reboot.');
  };

  const handleRestoreFromNvram = () => {
    setRunning({ ...startup });
    appendCli([
      `${running.hostname}# copy startup-config running-config`,
      `Restored NVRAM startup-config (${startup.hostname}) into RAM.`,
    ]);
    setCaption('Restored NVRAM startup-config back into RAM running-config.');
  };

  const handleReboot = () => {
    if (isRebooting) return;
    setIsRebooting(true);
    appendCli([`${running.hostname}# reload`, 'System rebooting... RAM cleared!']);
    setCaption('Rebooting: volatile RAM is cleared—loading saved Startup-Config from NVRAM...');

    setTimeout(() => {
      const lostUnsaved = !isSynced;
      setRunning({ ...startup });
      setIsRebooting(false);
      appendCli([
        `Loaded startup-config from NVRAM → ${startup.hostname}#`,
      ]);
      setCaption(
        lostUnsaved
          ? `Reboot done: unsaved RAM changes were LOST! Restored NVRAM (${startup.hostname}).`
          : `Reboot done: saved NVRAM config (${startup.hostname}) restored cleanly.`
      );
    }, 1400);
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Router Config
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Basic Interface Config &amp; Saving to NVRAM
            </h3>
          </div>

          <span
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-bold ${
              isRebooting
                ? 'bg-rose-100 text-rose-800'
                : !isSynced
                ? 'bg-amber-100 text-amber-900'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {isRebooting
              ? 'REBOOTING...'
              : !isSynced
              ? 'UNSAVED IN RAM'
              : 'SAVED IN NVRAM ✓'}
          </span>
        </div>

        {/* Step-by-Step Config Action Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={isRebooting}
              onClick={handleSetHostname}
              className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors disabled:opacity-40 ${
                running.hostname !== 'Router'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              1. hostname R1_BLR
            </button>
            <button
              type="button"
              disabled={isRebooting}
              onClick={handleAssignIp}
              className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors disabled:opacity-40 ${
                running.ip
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              2. ip address .1.1
            </button>
            <button
              type="button"
              disabled={isRebooting}
              onClick={handleToggleShutdown}
              className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors disabled:opacity-40 ${
                running.adminUp
                  ? 'bg-emerald-600 text-white'
                  : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
              }`}
            >
              3. {running.adminUp ? 'shutdown' : 'no shutdown'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={isRebooting || isSynced}
              onClick={handleSaveToNvram}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 font-mono text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-40"
            >
              4. copy run start
            </button>
            <button
              type="button"
              disabled={isRebooting || isSynced}
              onClick={handleRestoreFromNvram}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              copy start run
            </button>
            <button
              type="button"
              disabled={isRebooting}
              onClick={handleReboot}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-40"
            >
              ⚡ Reboot
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isRebooting
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isLinkPassingTraffic && isSynced
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : !isSynced
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isRebooting
                ? 'animate-pulse bg-rose-500'
                : isLinkPassingTraffic && isSynced
                ? 'bg-emerald-500'
                : !isSynced
                ? 'bg-amber-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{caption}</span>
        </div>
      </div>

      {/* Main Visual Stage: Router Interface Link + RAM vs NVRAM Persistence */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* Link from Router Fa0/0 to LAN Switch */}
              <line
                x1="286"
                y1="72"
                x2="478"
                y2="72"
                stroke={isLinkPassingTraffic ? '#10b981' : '#e11d48'}
                strokeWidth={isLinkPassingTraffic ? '4' : '3'}
                strokeDasharray={isLinkPassingTraffic ? undefined : '6 5'}
                className="transition-all duration-500"
              />

              {/* Link Status Pill */}
              <g transform="translate(324, 58)">
                <rect
                  width="116"
                  height="26"
                  rx="13"
                  fill={isLinkPassingTraffic ? '#10b981' : '#e11d48'}
                  className="transition-colors duration-500"
                />
                <text x="58" y="16" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {isRebooting
                    ? 'OFFLINE ✕'
                    : isLinkPassingTraffic
                    ? 'UP / UP ✓'
                    : running.adminUp
                    ? 'NO IP SET !'
                    : 'ADMIN DOWN ✕'}
                </text>
              </g>

              {/* Cisco Router Box (Top Left) */}
              <g transform="translate(24, 22)">
                <rect
                  width="262"
                  height="100"
                  rx="12"
                  fill={isRebooting ? '#fff1f2' : '#eef2ff'}
                  stroke={isRebooting ? '#e11d48' : '#4f46e5'}
                  strokeWidth="2.2"
                  className="transition-all duration-500"
                />
                <text x="16" y="26" className="fill-slate-900 font-mono text-xs font-bold">
                  Hostname: {isRebooting ? '---' : running.hostname}
                </text>
                <text x="16" y="45" className="fill-indigo-700 font-mono text-[10px] font-semibold">
                  Interface: FastEthernet 0/0
                </text>
                <text x="16" y="63" className="fill-slate-600 font-mono text-[10px]">
                  IP: {isRebooting ? '---' : running.ip ? `${running.ip}/24` : 'Unassigned'}
                </text>

                {/* Port LED Indicator */}
                <circle
                  cx="236"
                  cy="24"
                  r="7"
                  fill={isLinkPassingTraffic ? '#10b981' : '#e11d48'}
                  className="transition-colors duration-500"
                />
                <rect
                  x="16"
                  y="73"
                  width="124"
                  height="18"
                  rx="4"
                  fill={running.adminUp && !isRebooting ? '#d1fae5' : '#ffe4e6'}
                />
                <text
                  x="78"
                  y="85"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] font-bold ${
                    running.adminUp && !isRebooting ? 'fill-emerald-800' : 'fill-rose-800'
                  }`}
                >
                  {running.adminUp && !isRebooting ? 'no shutdown ✓' : 'shutdown (default)'}
                </text>
              </g>

              {/* Connected LAN Switch (Top Right) */}
              <g transform="translate(478, 28)">
                <rect
                  width="158"
                  height="88"
                  rx="12"
                  fill={isLinkPassingTraffic ? '#ecfdf5' : '#f8fafc'}
                  stroke={isLinkPassingTraffic ? '#10b981' : '#cbd5e1'}
                  strokeWidth="2"
                  className="transition-all duration-500"
                />
                <text x="79" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Office LAN
                </text>
                <text x="79" y="49" textAnchor="middle" className="fill-slate-500 font-mono text-[9.5px]">
                  192.168.1.0/24
                </text>
                <text
                  x="79"
                  y="70"
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${
                    isLinkPassingTraffic ? 'fill-emerald-700' : 'fill-slate-400'
                  }`}
                >
                  {isLinkPassingTraffic ? 'Gateway Reachable ✓' : 'No Gateway Link'}
                </text>
              </g>

              {/* BOTTOM: RAM (running-config) <-> NVRAM (startup-config) */}
              <line
                x1="310"
                y1="190"
                x2="350"
                y2="190"
                stroke={isSynced ? '#10b981' : '#d97706'}
                strokeWidth="3"
                strokeDasharray={isSynced ? undefined : '4 3'}
              />

              {/* RAM Box */}
              <g transform="translate(24, 146)">
                <rect
                  width="286"
                  height="88"
                  rx="11"
                  fill={isRebooting ? '#fff1f2' : !isSynced ? '#fffbeb' : '#f8fafc'}
                  stroke={isRebooting ? '#e11d48' : !isSynced ? '#d97706' : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="16" y="24" className="fill-slate-900 text-xs font-bold">
                  RAM · running-config (Volatile)
                </text>
                <text x="16" y="46" className="fill-slate-700 font-mono text-[10px]">
                  hostname: <tspan className="font-bold">{isRebooting ? 'WIPED' : running.hostname}</tspan>
                </text>
                <text x="16" y="64" className="fill-slate-700 font-mono text-[10px]">
                  Fa0/0: <tspan className="font-bold">{isRebooting ? 'WIPED' : running.ip ?? 'none'}</tspan> ·{' '}
                  {isRebooting ? '---' : running.adminUp ? 'no shut' : 'shut'}
                </text>
              </g>

              {/* NVRAM Box */}
              <g transform="translate(350, 146)">
                <rect
                  width="286"
                  height="88"
                  rx="11"
                  fill={isSynced ? '#ecfdf5' : '#f8fafc'}
                  stroke={isSynced ? '#10b981' : '#94a3b8'}
                  strokeWidth="2"
                />
                <text x="16" y="24" className="fill-slate-900 text-xs font-bold">
                  NVRAM · startup-config (Saved)
                </text>
                <text x="16" y="46" className="fill-emerald-800 font-mono text-[10px]">
                  hostname: <tspan className="font-bold">{startup.hostname}</tspan>
                </text>
                <text x="16" y="64" className="fill-emerald-800 font-mono text-[10px]">
                  Fa0/0: <tspan className="font-bold">{startup.ip ?? 'none'}</tspan> ·{' '}
                  {startup.adminUp ? 'no shut' : 'shut'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Live CLI Command Log */}
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
          <span>Cisco IOS CLI Session</span>
          <span>Save: copy run start · write</span>
        </div>
        <div className="space-y-1 overflow-x-auto">
          {cliLines.map((line, i) => (
            <div
              key={i}
              className={
                line.includes('[OK]') || line.includes('state to up')
                  ? 'text-emerald-400'
                  : line.includes('down') || line.includes('cleared')
                  ? 'text-rose-400'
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
