'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabId = 'segment-mtu' | 'error-control' | 'windowing';
type MtuMode = 'standard' | 'jumbo';
type WindowMode = 'single' | 'sliding';

const PDU_ROWS = [
  { layer: 'Transport (L4)', pdu: 'Segment (TCP) / Datagram (UDP)' },
  { layer: 'Network (L3)', pdu: 'Packet' },
  { layer: 'Data-Link (L2)', pdu: 'Frame' },
  { layer: 'Physical (L1)', pdu: 'Bits' },
];

const MEMORY_UNITS = [
  '1 B = 8 bits',
  '1 KB = 1024 B',
  '1 MB = 1024 KB',
  '1 GB = 1024 MB',
  '1 TB = 1024 GB',
  '1 PB = 1024 TB',
  '1 EB = 1024 PB',
];

export default function TransportLayerReliabilityVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('segment-mtu');

  // Tab 1: Segmentation & MTU
  const [mtuMode, setMtuMode] = useState<MtuMode>('standard');
  const [segmented, setSegmented] = useState<boolean>(true);

  // Tab 2: Error Control (Hash Check)
  const [corruptBit, setCorruptBit] = useState<boolean>(false);
  const [hashStep, setHashStep] = useState<number>(0); // 0=idle, 1=sent, 2=checked

  // Tab 3: Flow Control & Windowing
  const [winMode, setWinMode] = useState<WindowMode>('sliding');
  const [winStep, setWinStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxWinStep = 4;

  const resetWindowing = useCallback(() => {
    setWinStep(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (hashStep !== 1) return;
    const timer = setTimeout(() => setHashStep(2), 1300);
    return () => clearTimeout(timer);
  }, [hashStep]);

  useEffect(() => {
    if (!isPlaying || activeTab !== 'windowing') return;
    const timer = setInterval(() => {
      setWinStep((prev) => {
        if (prev >= maxWinStep) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1700);
    return () => clearInterval(timer);
  }, [isPlaying, activeTab]);

  const senderHash = '9F4A2C81';
  const receiverHash = corruptBit ? '3E7B0D19' : '9F4A2C81';
  const hashMatch = senderHash === receiverHash;

  const getCaption = (): string => {
    if (activeTab === 'segment-mtu') {
      if (!segmented) {
        return 'Without segmentation: a 4,500-byte file exceeds the 1500B MTU and gets dropped.';
      }
      return mtuMode === 'standard'
        ? 'Default MTU (1500B): data splits into sequenced segments (Seq 1–3) for reassembly.'
        : 'Jumbo Frame (9216B): larger payload (MSS) fits into fewer segments.';
    }

    if (activeTab === 'error-control') {
      if (hashStep === 0) {
        return 'TCP hashes data before sending; toggle "Flip 1 Bit" to simulate corruption.';
      }
      if (hashStep === 1) {
        return corruptBit
          ? 'Segment travels across the network—1 bit flips in transit!'
          : 'Segment + hash (9F4A2C81) travels cleanly to the receiver...';
      }
      return hashMatch
        ? 'Hashes match (9F4A2C81)! Data is intact—TCP sends ACK back.'
        : 'Hash mismatch (9F4A2C81 ≠ 3E7B0D19)! Even a 1-bit change fails integrity check.';
    }

    // Tab 3: Windowing
    if (winMode === 'single') {
      if (winStep === 0) return 'Single Windowing (Old): sends only 1 segment, then waits for ACK.';
      if (winStep === 1) return 'Sender sends Seq 1 → waits idle until Receiver returns ACK 2.';
      if (winStep === 2) return 'Sender sends Seq 2 → waits idle again for ACK 3.';
      if (winStep === 3) return 'Sender sends Seq 3 → slow, inefficient link utilization.';
      return 'Single Windowing wastes bandwidth waiting for an ACK after every segment.';
    }

    if (winStep === 0) return 'Sliding Windowing (TCP): window starts small and negotiates upward.';
    if (winStep === 1) return 'Window = 1: Sender sends Seq 1 → Receiver replies ACK 2.';
    if (winStep === 2) return 'Window grows to 2: Sender sends Seq 2 & 3 together → ACK 4.';
    if (winStep === 3) return 'Window grows to 3: Seq 4, 5, 6 sent—Seq 5 is lost in transit!';
    return 'Packet lost: TCP shrinks window back to 2 and retransmits Seq 5.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSI Layer 4 · Core
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Transport Layer Reliability
            </h3>
          </div>

          {/* 3 Concept Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'segment-mtu', label: 'Segmentation & MTU' },
                { id: 'error-control', label: 'Error Control' },
                { id: 'windowing', label: 'Flow & Windowing' },
              ] as { id: TabId; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsPlaying(false);
                }}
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

        {/* Tab-Specific Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {activeTab === 'segment-mtu' && (
            <>
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setSegmented(false)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    !segmented
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  No Segmentation
                </button>
                <button
                  type="button"
                  onClick={() => setSegmented(true)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    segmented
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Segmented + Sequenced
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMtuMode('standard')}
                  className={`rounded-md px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    mtuMode === 'standard'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  MTU 1500B
                </button>
                <button
                  type="button"
                  onClick={() => setMtuMode('jumbo')}
                  className={`rounded-md px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                    mtuMode === 'jumbo'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Jumbo 9216B
                </button>
              </div>
            </>
          )}

          {activeTab === 'error-control' && (
            <>
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setCorruptBit(false);
                    setHashStep(0);
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    !corruptBit
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Clean Data
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCorruptBit(true);
                    setHashStep(0);
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    corruptBit
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Flip 1 Bit (Corrupt)
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHashStep(1)}
                  disabled={hashStep === 1}
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  Send &amp; Verify Hash
                </button>
                <button
                  type="button"
                  onClick={() => setHashStep(0)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>
            </>
          )}

          {activeTab === 'windowing' && (
            <>
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setWinMode('single');
                    resetWindowing();
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    winMode === 'single'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Single Window
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWinMode('sliding');
                    resetWindowing();
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                    winMode === 'sliding'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sliding Window
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (winStep >= maxWinStep) setWinStep(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {isPlaying ? 'Pause' : winStep >= maxWinStep ? 'Replay' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setWinStep((s) => (s < maxWinStep ? s + 1 : 0));
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Step ({winStep}/{maxWinStep})
                </button>
                <button
                  type="button"
                  onClick={resetWindowing}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>
            </>
          )}
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            (activeTab === 'segment-mtu' && !segmented) ||
            (activeTab === 'error-control' && hashStep === 2 && !hashMatch) ||
            (activeTab === 'windowing' && winMode === 'sliding' && winStep === 3)
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : (activeTab === 'error-control' && hashStep === 2 && hashMatch) ||
                (activeTab === 'segment-mtu' && segmented)
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              (activeTab === 'segment-mtu' && !segmented) ||
              (activeTab === 'error-control' && hashStep === 2 && !hashMatch)
                ? 'bg-rose-500'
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
            {/* TAB 1: SEGMENTATION & MTU SVG */}
            {activeTab === 'segment-mtu' && (
              <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
                {/* Sender Data Block */}
                <g transform="translate(24, 48)">
                  <rect width="128" height="118" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="64" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    App Data
                  </text>
                  <text x="64" y="54" textAnchor="middle" className="fill-indigo-700 font-mono text-[10px] font-bold">
                    4,500 Bytes
                  </text>
                  <rect x="18" y="70" width="92" height="28" rx="5" fill="#4f46e5" />
                  <text x="64" y="88" textAnchor="middle" className="fill-white text-[9px] font-bold">
                    Sender L4
                  </text>
                </g>

                {/* Link / MTU Gate */}
                <line
                  x1="152"
                  y1="107"
                  x2="508"
                  y2="107"
                  stroke={segmented ? '#10b981' : '#e11d48'}
                  strokeWidth="3"
                  strokeDasharray={segmented ? undefined : '6 5'}
                />

                {/* Segments OR Oversized Drop */}
                {!segmented ? (
                  <g transform="translate(230, 68)">
                    <rect width="200" height="78" rx="10" fill="#fff1f2" stroke="#e11d48" strokeWidth="2.2" />
                    <text x="100" y="32" textAnchor="middle" className="fill-rose-900 text-xs font-bold">
                      4,500B Unsegmented ✕
                    </text>
                    <text x="100" y="54" textAnchor="middle" className="fill-rose-600 font-mono text-[10px]">
                      Exceeds 1500B MTU — Dropped!
                    </text>
                  </g>
                ) : mtuMode === 'standard' ? (
                  /* 3 Sequenced Segments (MTU 1500B) */
                  [1, 2, 3].map((seq, i) => (
                    <g key={seq} transform={`translate(${185 + i * 102}, 68)`}>
                      <rect width="88" height="78" rx="8" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
                      <rect x="0" y="0" width="88" height="22" rx="6" fill="#4f46e5" />
                      <text x="44" y="14" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                        TCP Hdr · Seq {seq}
                      </text>
                      <text x="44" y="45" textAnchor="middle" className="fill-slate-800 font-mono text-[9.5px] font-bold">
                        MSS Payload
                      </text>
                      <text x="44" y="64" textAnchor="middle" className="fill-emerald-700 font-mono text-[8.5px]">
                        ≤ 1500B MTU
                      </text>
                    </g>
                  ))
                ) : (
                  /* 1 Jumbo Frame (9216B) */
                  <g transform="translate(220, 68)">
                    <rect width="220" height="78" rx="8" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.2" />
                    <rect x="0" y="0" width="220" height="22" rx="6" fill="#4f46e5" />
                    <text x="110" y="14" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                      TCP Hdr · Seq 1 (Jumbo Frame)
                    </text>
                    <text x="110" y="46" textAnchor="middle" className="fill-slate-800 font-mono text-[10px] font-bold">
                      MSS Payload: 4,500 Bytes
                    </text>
                    <text x="110" y="64" textAnchor="middle" className="fill-indigo-600 font-mono text-[9px]">
                      Fits in single 9216B Jumbo MTU
                    </text>
                  </g>
                )}

                {/* Receiver Reassembly */}
                <g transform="translate(508, 48)">
                  <rect
                    width="128"
                    height="118"
                    rx="10"
                    fill={segmented ? '#ecfdf5' : '#f8fafc'}
                    stroke={segmented ? '#10b981' : '#cbd5e1'}
                    strokeWidth="2"
                  />
                  <text x="64" y="34" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Receiver L4
                  </text>
                  <text
                    x="64"
                    y="56"
                    textAnchor="middle"
                    className={`font-mono text-[9.5px] font-bold ${
                      segmented ? 'fill-emerald-700' : 'fill-rose-600'
                    }`}
                  >
                    {segmented ? 'Reassembled ✓' : 'No Data ✕'}
                  </text>
                  <text x="64" y="84" textAnchor="middle" className="fill-slate-500 text-[9px]">
                    {segmented ? 'Ordered by Seq #' : 'Packet Too Big'}
                  </text>
                </g>
              </svg>
            )}

            {/* TAB 2: ERROR CONTROL (HASH INTEGRITY) SVG */}
            {activeTab === 'error-control' && (
              <svg viewBox="0 0 660 220" className="h-auto w-full select-none">
                <line
                  x1="205"
                  y1="110"
                  x2="455"
                  y2="110"
                  stroke={
                    hashStep === 2
                      ? hashMatch
                        ? '#10b981'
                        : '#e11d48'
                      : '#94a3b8'
                  }
                  strokeWidth="3.5"
                />

                {/* Sender Box */}
                <g transform="translate(25, 44)">
                  <rect width="180" height="132" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="90" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Sender (TCP)
                  </text>
                  <rect x="16" y="38" width="148" height="34" rx="6" fill="#ffffff" stroke="#c7d2fe" />
                  <text x="90" y="59" textAnchor="middle" className="fill-slate-800 font-mono text-[10px] font-bold">
                    Data: 10110010
                  </text>
                  <rect x="16" y="82" width="148" height="34" rx="6" fill="#4f46e5" />
                  <text x="90" y="103" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                    Hash: {senderHash}
                  </text>
                </g>

                {/* Receiver Box */}
                <g transform="translate(455, 44)">
                  <rect
                    width="180"
                    height="132"
                    rx="12"
                    fill={
                      hashStep === 2
                        ? hashMatch
                          ? '#ecfdf5'
                          : '#fff1f2'
                        : '#f8fafc'
                    }
                    stroke={
                      hashStep === 2
                        ? hashMatch
                          ? '#10b981'
                          : '#e11d48'
                        : '#64748b'
                    }
                    strokeWidth="2"
                  />
                  <text x="90" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Receiver (TCP)
                  </text>
                  <rect x="16" y="38" width="148" height="34" rx="6" fill="#ffffff" stroke="#cbd5e1" />
                  <text
                    x="90"
                    y="59"
                    textAnchor="middle"
                    className={`font-mono text-[10px] font-bold ${
                      corruptBit && hashStep >= 1 ? 'fill-rose-600' : 'fill-slate-800'
                    }`}
                  >
                    Data: {corruptBit && hashStep >= 1 ? '10110011' : '10110010'}
                  </text>
                  <rect
                    x="16"
                    y="82"
                    width="148"
                    height="34"
                    rx="6"
                    fill={
                      hashStep < 2
                        ? '#94a3b8'
                        : hashMatch
                        ? '#10b981'
                        : '#e11d48'
                    }
                  />
                  <text x="90" y="103" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                    {hashStep < 2 ? 'Waiting...' : `Calc: ${receiverHash}`}
                  </text>
                </g>

                {/* Animated Packet */}
                {hashStep >= 1 && (
                  <g
                    style={{
                      transform:
                        hashStep === 1
                          ? 'translate(330px, 78px)'
                          : 'translate(330px, 140px)',
                      transition: 'transform 1200ms ease-in-out',
                    }}
                  >
                    <rect
                      x="-64"
                      y="-13"
                      width="128"
                      height="26"
                      rx="6"
                      fill={
                        hashStep === 2
                          ? hashMatch
                            ? '#10b981'
                            : '#e11d48'
                          : corruptBit
                          ? '#f59e0b'
                          : '#4f46e5'
                      }
                    />
                    <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                      {hashStep === 2
                        ? hashMatch
                          ? 'MATCH → ACK ✓'
                          : 'CORRUPTED ✕'
                        : corruptBit
                        ? '1-Bit Flipped!'
                        : `Hash: ${senderHash}`}
                    </text>
                  </g>
                )}
              </svg>
            )}

            {/* TAB 3: FLOW CONTROL & WINDOWING SVG */}
            {activeTab === 'windowing' && (
              <svg viewBox="0 0 660 225" className="h-auto w-full select-none">
                {/* Sender & Receiver Vertical Lifelines */}
                <rect x="45" y="16" width="110" height="34" rx="8" fill="#4f46e5" />
                <text x="100" y="37" textAnchor="middle" className="fill-white text-xs font-bold">
                  TCP Sender
                </text>
                <line x1="100" y1="50" x2="100" y2="210" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="4 4" />

                <rect x="505" y="16" width="110" height="34" rx="8" fill="#10b981" />
                <text x="560" y="37" textAnchor="middle" className="fill-white text-xs font-bold">
                  TCP Receiver
                </text>
                <line x1="560" y1="50" x2="560" y2="210" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="4 4" />

                {/* Window Size Badge */}
                <g transform="translate(245, 16)">
                  <rect width="170" height="34" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                  <text x="85" y="37" dy="-16" textAnchor="middle" className="fill-slate-800 font-mono text-[10.5px] font-bold">
                    {winMode === 'single'
                      ? 'Window Size: Fixed 1'
                      : `Window Size: ${
                          winStep <= 1 ? 1 : winStep === 2 ? 2 : winStep === 3 ? 3 : 2
                        }`}
                  </text>
                </g>

                {/* Step Rows */}
                {winStep >= 1 && (
                  <g transform="translate(0, 74)">
                    <line x1="108" y1="0" x2="552" y2="0" stroke="#4f46e5" strokeWidth="2.5" />
                    <rect x="260" y="-12" width="140" height="22" rx="5" fill="#eef2ff" stroke="#4f46e5" />
                    <text x="330" y="2" textAnchor="middle" className="fill-indigo-800 font-mono text-[9.5px] font-bold">
                      Seq 1 →  |  ← ACK 2
                    </text>
                  </g>
                )}

                {winStep >= 2 && (
                  <g transform="translate(0, 114)">
                    <line x1="108" y1="0" x2="552" y2="0" stroke="#4f46e5" strokeWidth="2.5" />
                    <rect x="235" y="-12" width="190" height="22" rx="5" fill="#eef2ff" stroke="#4f46e5" />
                    <text x="330" y="2" textAnchor="middle" className="fill-indigo-800 font-mono text-[9.5px] font-bold">
                      {winMode === 'single'
                        ? 'Seq 2 →  |  ← ACK 3'
                        : 'Seq 2, Seq 3 →  |  ← ACK 4'}
                    </text>
                  </g>
                )}

                {winStep >= 3 && (
                  <g transform="translate(0, 154)">
                    <line
                      x1="108"
                      y1="0"
                      x2="552"
                      y2="0"
                      stroke={winMode === 'sliding' ? '#e11d48' : '#4f46e5'}
                      strokeWidth="2.5"
                      strokeDasharray={winMode === 'sliding' ? '6 4' : undefined}
                    />
                    <rect
                      x="225"
                      y="-12"
                      width="210"
                      height="22"
                      rx="5"
                      fill={winMode === 'sliding' ? '#fff1f2' : '#eef2ff'}
                      stroke={winMode === 'sliding' ? '#e11d48' : '#4f46e5'}
                    />
                    <text
                      x="330"
                      y="2"
                      textAnchor="middle"
                      className={`font-mono text-[9.5px] font-bold ${
                        winMode === 'sliding' ? 'fill-rose-700' : 'fill-indigo-800'
                      }`}
                    >
                      {winMode === 'single'
                        ? 'Seq 3 →  |  ← ACK 4'
                        : 'Seq 4, [Seq 5 LOST ✕], Seq 6'}
                    </text>
                  </g>
                )}

                {winStep >= 4 && winMode === 'sliding' && (
                  <g transform="translate(0, 194)">
                    <line x1="108" y1="0" x2="552" y2="0" stroke="#10b981" strokeWidth="2.5" />
                    <rect x="225" y="-12" width="210" height="22" rx="5" fill="#ecfdf5" stroke="#10b981" />
                    <text x="330" y="2" textAnchor="middle" className="fill-emerald-800 font-mono text-[9.5px] font-bold">
                      Win=2: Retransmit Seq 5 → ACK ✓
                    </text>
                  </g>
                )}
              </svg>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Reference Strip: PDU Names & TCP vs UDP */}
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
        {/* PDU Table */}
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 text-xs font-semibold text-slate-900">
            PDU (Protocol Data Unit) Names
          </div>
          <div className="space-y-1.5 text-xs">
            {PDU_ROWS.map((r) => (
              <div
                key={r.layer}
                className="flex items-center justify-between rounded-md bg-slate-50 px-2.5 py-1.5"
              >
                <span className="font-semibold text-slate-700">{r.layer}</span>
                <span className="font-mono text-[11px] font-bold text-indigo-700">
                  {r.pdu}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* TCP vs UDP + Memory Units */}
        <div className="w-full space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <div className="mb-1.5 text-xs font-semibold text-slate-900">
              TCP vs. UDP Quick Check
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-2">
                <div className="font-bold text-emerald-900">TCP</div>
                <div className="text-emerald-700">ACKs · Error &amp; Flow Control</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                <div className="font-bold text-slate-900">UDP</div>
                <div className="text-slate-600">No ACK · No Flow Control</div>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[11px] font-semibold text-slate-500">
              Memory Units
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MEMORY_UNITS.map((u) => (
                <span
                  key={u}
                  className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700"
                >
                  {u}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
