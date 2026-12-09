'use client';

import React, { useState, useEffect, useCallback } from 'react';

type NegotiationMode = 'negotiated' | 'unnegotiated';

export default function PacketStructureMtuMssVisual() {
  const [mode, setMode] = useState<NegotiationMode>('negotiated');
  const [clientMtu, setClientMtu] = useState<number>(1500);
  const [pathMtu, setPathMtu] = useState<number>(1400);
  const [step, setStep] = useState<number>(0); // 0=idle, 1=SYN, 2=SYN-ACK, 3=Data
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const headerBytes = 40; // 20B IP + 20B TCP
  const clientMss = clientMtu - headerBytes;
  const pathMss = pathMtu - headerBytes;
  const negotiatedMss = Math.min(clientMss, pathMss);
  const effectiveMtu = negotiatedMss + headerBytes;
  const isTooLarge = mode === 'unnegotiated' && clientMtu > pathMtu;

  const maxStep = 3;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setStep((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1550);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const handleModeChange = (next: NegotiationMode) => {
    setMode(next);
    setStep(0);
    setIsPlaying(false);
  };

  const getCaption = (): string => {
    if (mode === 'unnegotiated') {
      if (step === 0) {
        return `No MSS Negotiation: Client sends ${clientMtu}B packets into a ${pathMtu}B internet path.`;
      }
      if (step === 1) {
        return isTooLarge
          ? `Packet (${clientMtu}B) exceeds path MTU (${pathMtu}B) — router must fragment or drop it!`
          : `Packet (${clientMtu}B) fits path MTU (${pathMtu}B) by coincidence.`;
      }
      return isTooLarge
        ? 'Fragmentation overhead and packet drops occur when MSS is not negotiated.'
        : 'Try lowering Path MTU to 1400B to see why MSS negotiation is needed.';
    }

    if (step === 0) {
      return `Client MTU is ${clientMtu}B (MSS ${clientMss}B); Path/Server MTU is ${pathMtu}B (MSS ${pathMss}B).`;
    }
    if (step === 1) {
      return `Step 1 (SYN): Client advertises MSS = ${clientMss}B during the TCP handshake.`;
    }
    if (step === 2) {
      return `Step 2 (SYN-ACK): Server replies with MSS = ${pathMss}B; both settle on the lower MSS (${negotiatedMss}B).`;
    }
    return `Data flows cleanly: ${negotiatedMss}B payload + 40B headers = ${effectiveMtu}B effective MTU (zero fragmentation).`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Layer 4 · TCP
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Packet Structure &amp; MTU / MSS Negotiation
            </h3>
          </div>

          {/* Why MSS Negotiation Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeChange('unnegotiated')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'unnegotiated'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No MSS Negotiation
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('negotiated')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                mode === 'negotiated'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              TCP MSS Negotiation
            </button>
          </div>
        </div>

        {/* MTU Presets & Playback Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Path MTU:</span>
            {[1500, 1400, 1280].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setPathMtu(val);
                  setClientMtu(1500);
                  resetSim();
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  pathMtu === val
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {val}B
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (step >= maxStep) setStep(0);
                setIsPlaying((p) => !p);
              }}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStep((s) => (s < maxStep ? s + 1 : 0));
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Step ({step}/{maxStep})
            </button>
            <button
              type="button"
              onClick={resetSim}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isTooLarge && step >= 1
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : mode === 'negotiated' && step === 3
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isTooLarge && step >= 1
                ? 'animate-pulse bg-rose-500'
                : mode === 'negotiated' && step === 3
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Packet Anatomy + Handshake Negotiation SVG */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 250" className="h-auto w-full select-none">
              {/* TOP: PACKET STRUCTURE BAR (MTU = IP Header + TCP Header + MSS) */}
              <g transform="translate(20, 12)">
                <text x="0" y="14" className="fill-slate-700 text-[10px] font-bold uppercase tracking-wide">
                  Effective Packet Structure (MTU = {mode === 'negotiated' ? effectiveMtu : clientMtu} Bytes)
                </text>

                {/* IP Header (20B) */}
                <rect x="0" y="24" width="96" height="38" rx="6" fill="#4f46e5" />
                <text x="48" y="41" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                  IP Header
                </text>
                <text x="48" y="54" textAnchor="middle" className="fill-indigo-200 font-mono text-[8.5px]">
                  20 Bytes
                </text>

                {/* TCP Header (20B) */}
                <rect x="100" y="24" width="96" height="38" rx="6" fill="#0284c7" />
                <text x="148" y="41" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                  TCP Header
                </text>
                <text x="148" y="54" textAnchor="middle" className="fill-sky-100 font-mono text-[8.5px]">
                  20 Bytes
                </text>

                {/* MSS Payload */}
                <rect
                  x="200"
                  y="24"
                  width={mode === 'negotiated' ? 370 : 420}
                  height="38"
                  rx="6"
                  fill={isTooLarge ? '#fff1f2' : '#ecfdf5'}
                  stroke={isTooLarge ? '#e11d48' : '#10b981'}
                  strokeWidth="2"
                  className="transition-all duration-700"
                />
                <text
                  x={200 + (mode === 'negotiated' ? 185 : 210)}
                  y="41"
                  textAnchor="middle"
                  className={`text-[10px] font-bold ${
                    isTooLarge ? 'fill-rose-800' : 'fill-emerald-900'
                  }`}
                >
                  MSS (Usable Payload): {mode === 'negotiated' ? negotiatedMss : clientMss} Bytes
                </text>
                <text
                  x={200 + (mode === 'negotiated' ? 185 : 210)}
                  y="54"
                  textAnchor="middle"
                  className={`font-mono text-[8.5px] ${
                    isTooLarge ? 'fill-rose-600' : 'fill-emerald-700'
                  }`}
                >
                  MTU ({mode === 'negotiated' ? effectiveMtu : clientMtu}B) − Headers (40B)
                </text>
              </g>

              {/* BOTTOM: CLIENT <-> INTERNET PATH <-> SERVER */}
              {/* Link Lines */}
              <line x1="158" y1="158" x2="262" y2="158" stroke="#4f46e5" strokeWidth="3.5" />
              <line
                x1="398"
                y1="158"
                x2="502"
                y2="158"
                stroke={isTooLarge && step >= 1 ? '#e11d48' : '#10b981'}
                strokeWidth="3.5"
                strokeDasharray={isTooLarge && step >= 1 ? '6 5' : undefined}
              />

              {/* Client Box */}
              <g transform="translate(20, 114)">
                <rect width="138" height="88" rx="11" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                <text x="69" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Client
                </text>
                <text x="69" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[10px] font-bold">
                  MTU: {clientMtu}B
                </text>
                <text x="69" y="63" textAnchor="middle" className="fill-slate-500 font-mono text-[9.5px]">
                  MSS: {clientMss}B
                </text>
              </g>

              {/* Internet / Path Bottleneck Box */}
              <g transform="translate(262, 114)">
                <rect
                  width="136"
                  height="88"
                  rx="11"
                  fill={isTooLarge && step >= 1 ? '#fff1f2' : '#f8fafc'}
                  stroke={isTooLarge && step >= 1 ? '#e11d48' : '#64748b'}
                  strokeWidth="2.2"
                />
                <text x="68" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Internet Path
                </text>
                <text x="68" y="44" textAnchor="middle" className="fill-slate-600 font-mono text-[10px] font-bold">
                  Max MTU: {pathMtu}B
                </text>
                <rect
                  x="14"
                  y="56"
                  width="108"
                  height="20"
                  rx="5"
                  fill={
                    isTooLarge && step >= 1
                      ? '#e11d48'
                      : mode === 'negotiated' && step >= 2
                      ? '#10b981'
                      : '#4f46e5'
                  }
                />
                <text x="68" y="69" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  {isTooLarge && step >= 1
                    ? 'FRAGMENT / DROP ✕'
                    : mode === 'negotiated' && step >= 2
                    ? `USE ${effectiveMtu}B ✓`
                    : `MSS ${pathMss}B`}
                </text>
              </g>

              {/* Server Box */}
              <g transform="translate(502, 114)">
                <rect
                  width="138"
                  height="88"
                  rx="11"
                  fill={mode === 'negotiated' && step === 3 ? '#ecfdf5' : '#f8fafc'}
                  stroke={mode === 'negotiated' && step === 3 ? '#10b981' : '#64748b'}
                  strokeWidth="2"
                />
                <text x="69" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Server
                </text>
                <text x="69" y="45" textAnchor="middle" className="fill-emerald-700 font-mono text-[10px] font-bold">
                  MTU: {pathMtu}B
                </text>
                <text x="69" y="63" textAnchor="middle" className="fill-slate-500 font-mono text-[9.5px]">
                  MSS: {pathMss}B
                </text>
              </g>

              {/* Animated Handshake / Data Badge */}
              {step >= 1 && (
                <g
                  style={{
                    transform:
                      mode === 'unnegotiated'
                        ? 'translate(330px, 224px)'
                        : step === 1
                        ? 'translate(445px, 224px)'
                        : step === 2
                        ? 'translate(215px, 224px)'
                        : 'translate(530px, 224px)',
                    transition: 'transform 1250ms ease-in-out',
                  }}
                >
                  <rect
                    x="-66"
                    y="-12"
                    width="132"
                    height="24"
                    rx="12"
                    fill={
                      isTooLarge
                        ? '#e11d48'
                        : step === 3
                        ? '#10b981'
                        : '#4f46e5'
                    }
                  />
                  <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {mode === 'unnegotiated'
                      ? `${clientMtu}B > ${pathMtu}B ✕`
                      : step === 1
                      ? `SYN · MSS ${clientMss} →`
                      : step === 2
                      ? `← SYN-ACK · MSS ${pathMss}`
                      : `DATA · ${effectiveMtu}B OK ✓`}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Worked Example Summary Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Client Local MTU
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-indigo-700">
            {clientMtu} B (MSS {clientMss} B)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Negotiated MSS
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-emerald-700">
            {negotiatedMss} B (Lower Value Wins)
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Effective MTU Used
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            {effectiveMtu} B ({negotiatedMss} + 40B)
          </div>
        </div>
      </div>
    </div>
  );
}
