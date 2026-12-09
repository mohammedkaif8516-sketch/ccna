'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ProtoMode = 'udp' | 'tcp';

export default function TcpVsUdpCharacteristicsVisual() {
  const [proto, setProto] = useState<ProtoMode>('udp');
  const [dropPkt2, setDropPkt2] = useState<boolean>(true);
  const [step, setStep] = useState<number>(0); // 0..4
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 4;

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleProtoChange = (next: ProtoMode) => {
    setProto(next);
    setStep(0);
    setIsPlaying(false);
  };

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
    }, 1500);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const getCaption = (): string => {
    if (proto === 'udp') {
      if (step === 0) return 'UDP (Connectionless, 8B header): skips handshake and blasts packets immediately.';
      if (step === 1) return 'Pkt #1 arrives fast—no ACK sent, no flow control overhead.';
      if (step === 2) {
        return dropPkt2
          ? 'Pkt #2 is dropped in transit—UDP does not detect or retransmit it.'
          : 'Pkt #2 arrives immediately with minimal latency.';
      }
      if (step === 3) return 'Pkt #3 arrives right away (no waiting or reordering).';
      return dropPkt2
        ? 'Result: Receiver gets [1, 3] fast—ideal for real-time apps (RTP, RTCP, DHCP, TFTP).'
        : 'Result: Receiver gets [1, 2, 3] at maximum speed with an 8-byte header.';
    }

    // TCP
    if (step === 0) return 'TCP (Connection-Oriented, 20B+ header): establishes a 3-way handshake first.';
    if (step === 1) return 'Pkt #1 delivered → Receiver sends ACK 1 back to Sender.';
    if (step === 2) {
      return dropPkt2
        ? 'Pkt #2 is dropped! Pkt #3 waits in buffer while Receiver requests retransmission.'
        : 'Pkt #2 delivered → Receiver sends ACK 2 (flow control active).';
    }
    if (step === 3) {
      return dropPkt2
        ? 'Sender retransmits Pkt #2 → Receiver reorders [1, 2, 3] cleanly.'
        : 'Pkt #3 delivered and acknowledged in exact order.';
    }
    return 'Result: 100% reliable, ordered delivery [1, 2, 3]—ideal for HTTP, HTTPS, FTP, SMTP.';
  };

  // Receiver buffer display
  const getReceivedPackets = (): string[] => {
    if (proto === 'udp') {
      if (step === 0) return [];
      if (step === 1) return ['#1'];
      if (step === 2) return dropPkt2 ? ['#1'] : ['#1', '#2'];
      return dropPkt2 ? ['#1', '#3'] : ['#1', '#2', '#3'];
    }
    // TCP
    if (step === 0) return [];
    if (step === 1) return ['#1'];
    if (step === 2) return dropPkt2 ? ['#1', '(wait #2)'] : ['#1', '#2'];
    return ['#1', '#2', '#3'];
  };

  const received = getReceivedPackets();

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Layer 4 · Transport
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              TCP vs. UDP Characteristics
            </h3>
          </div>

          {/* Protocol Comparison Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleProtoChange('udp')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                proto === 'udp'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              UDP (Fast · 8B)
            </button>
            <button
              type="button"
              onClick={() => handleProtoChange('tcp')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                proto === 'tcp'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              TCP (Reliable · 20B+)
            </button>
          </div>
        </div>

        {/* Sub-Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => {
              setDropPkt2((d) => !d);
              resetSim();
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              dropPkt2
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-emerald-300 bg-emerald-50 text-emerald-800'
            }`}
          >
            Network Loss (Drop #2): {dropPkt2 ? 'ON ✕' : 'OFF ✓'}
          </button>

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
            proto === 'udp' && dropPkt2 && step >= 2
              ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
              : proto === 'tcp' && dropPkt2 && step === 2
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              proto === 'udp' && dropPkt2 && step >= 2
                ? 'bg-amber-500'
                : proto === 'tcp' && dropPkt2 && step === 2
                ? 'bg-rose-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Delivery Simulation Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
              {/* Data Path (Top) */}
              <line
                x1="158"
                y1="92"
                x2="502"
                y2="92"
                stroke={proto === 'tcp' ? '#10b981' : '#f59e0b'}
                strokeWidth="3.5"
              />

              {/* ACK / Return Path (Bottom, TCP only) */}
              <line
                x1="158"
                y1="142"
                x2="502"
                y2="142"
                stroke={proto === 'tcp' ? '#4f46e5' : '#e2e8f0'}
                strokeWidth={proto === 'tcp' ? '2.5' : '1.5'}
                strokeDasharray="6 4"
              />
              <text
                x="330"
                y="158"
                textAnchor="middle"
                className={`font-mono text-[9px] font-bold ${
                  proto === 'tcp' ? 'fill-indigo-600' : 'fill-slate-400'
                }`}
              >
                {proto === 'tcp'
                  ? '← Handshake, ACKs & Flow Control'
                  : 'No Handshake · No ACKs · No Flow Control'}
              </text>

              {/* Sender Box */}
              <g transform="translate(20, 48)">
                <rect width="138" height="122" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                <text x="69" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Sender
                </text>
                <text x="69" y="45" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] font-bold">
                  {proto === 'tcp' ? 'TCP (20B+ Hdr)' : 'UDP (8B Hdr)'}
                </text>
                <rect x="16" y="60" width="106" height="22" rx="5" fill="#4f46e5" />
                <text x="69" y="74" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  Send: #1, #2, #3
                </text>
                <text x="69" y="102" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {proto === 'tcp' ? 'Critical Apps' : 'Real-Time Apps'}
                </text>
              </g>

              {/* Network Loss Hazard Marker (Center) */}
              {dropPkt2 && (
                <g transform="translate(284, 24)">
                  <rect width="92" height="32" rx="6" fill="#fff1f2" stroke="#e11d48" strokeWidth="1.6" />
                  <text x="46" y="15" textAnchor="middle" className="fill-rose-700 text-[9px] font-bold">
                    DROP ZONE
                  </text>
                  <text x="46" y="26" textAnchor="middle" className="fill-rose-600 font-mono text-[8.5px]">
                    Drops Pkt #2
                  </text>
                </g>
              )}

              {/* Receiver Box */}
              <g transform="translate(502, 48)">
                <rect
                  width="138"
                  height="122"
                  rx="12"
                  fill={step === 4 ? '#ecfdf5' : '#f8fafc'}
                  stroke={step === 4 ? '#10b981' : '#64748b'}
                  strokeWidth="2"
                />
                <text x="69" y="26" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Receiver
                </text>
                <text x="69" y="45" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {proto === 'tcp' ? 'Reorders & ACKs' : 'No Reorder'}
                </text>
                <rect
                  x="12"
                  y="58"
                  width="114"
                  height="26"
                  rx="5"
                  fill={
                    step === 4 && proto === 'udp' && dropPkt2
                      ? '#fef3c7'
                      : step === 4
                      ? '#d1fae5'
                      : '#f1f5f9'
                  }
                  stroke={
                    step === 4 && proto === 'udp' && dropPkt2
                      ? '#d97706'
                      : step === 4
                      ? '#10b981'
                      : '#cbd5e1'
                  }
                />
                <text x="69" y="74" textAnchor="middle" className="fill-slate-900 font-mono text-[9px] font-bold">
                  {received.length === 0 ? 'Waiting...' : received.join(' ')}
                </text>
                <text x="69" y="102" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {proto === 'tcp' ? 'Adv. Error Check' : 'Basic Error Check'}
                </text>
              </g>

              {/* Animated Moving Packet Pill */}
              {step >= 1 && step <= 3 && (
                <g
                  style={{
                    transform:
                      step === 1
                        ? 'translate(430px, 92px)'
                        : step === 2 && dropPkt2
                        ? 'translate(330px, 92px)'
                        : step === 2
                        ? 'translate(430px, 92px)'
                        : 'translate(440px, 92px)',
                    transition: 'transform 1200ms ease-in-out',
                  }}
                >
                  <rect
                    x="-48"
                    y="-12"
                    width="96"
                    height="24"
                    rx="12"
                    fill={
                      step === 2 && dropPkt2
                        ? '#e11d48'
                        : proto === 'tcp'
                        ? '#10b981'
                        : '#f59e0b'
                    }
                  />
                  <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {step === 1
                      ? 'Pkt #1 →'
                      : step === 2 && dropPkt2
                      ? 'Pkt #2 LOST ✕'
                      : step === 2
                      ? 'Pkt #2 →'
                      : proto === 'tcp' && dropPkt2
                      ? 'Resend #2 ✓'
                      : 'Pkt #3 →'}
                  </text>
                </g>
              )}

              {/* Bottom Header Overhead Visual Bar */}
              <g transform="translate(20, 188)">
                <rect width="620" height="36" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
                <text x="14" y="22" className="fill-slate-700 text-[10px] font-bold">
                  Header Size:
                </text>
                <rect
                  x="96"
                  y="9"
                  width={proto === 'udp' ? 88 : 220}
                  height="18"
                  rx="4"
                  fill={proto === 'udp' ? '#f59e0b' : '#10b981'}
                  className="transition-all duration-700"
                />
                <text
                  x={96 + (proto === 'udp' ? 44 : 110)}
                  y="21"
                  textAnchor="middle"
                  className="fill-white font-mono text-[9px] font-bold"
                >
                  {proto === 'udp' ? '8 Bytes' : '20 Bytes Min'}
                </text>
                <text x="336" y="22" className="fill-slate-600 font-mono text-[10px] font-semibold">
                  {proto === 'udp'
                    ? 'Examples: TFTP, RTP, RTCP, DHCP'
                    : 'Examples: HTTP, HTTPS, FTP, SMTP'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Compact Side-by-Side Comparison Grid */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          {
            label: 'Connection',
            val: proto === 'tcp' ? 'Connection-Oriented' : 'Connectionless',
          },
          {
            label: 'Speed & Delivery',
            val: proto === 'tcp' ? 'Slower · Guaranteed' : 'Fast · Best-Effort',
          },
          {
            label: 'Order & Flow',
            val: proto === 'tcp' ? 'Reorder + Flow Ctrl' : 'No Reorder / No Flow',
          },
          {
            label: 'Header Size',
            val: proto === 'tcp' ? '20 Bytes Minimum' : '8 Bytes Fixed',
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm"
          >
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {item.label}
            </div>
            <div
              className={`mt-0.5 text-xs font-bold ${
                proto === 'tcp' ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {item.val}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
