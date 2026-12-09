'use client';

import React, { useState, useEffect, useCallback } from 'react';

type ModelMode = 'none' | 'osi' | 'tcpip';
type ProtocolId = 'HTTP' | 'HTTPS' | 'FTP' | 'TFTP' | 'SFTP' | 'SMTP';
type AnimState = 'idle' | 'sending' | 'result';

interface ProtocolMeta {
  id: ProtocolId;
  purpose: string;
}

const PROTOCOLS: ProtocolMeta[] = [
  { id: 'HTTP', purpose: 'Web pages' },
  { id: 'HTTPS', purpose: 'Secure web' },
  { id: 'FTP', purpose: 'File transfer' },
  { id: 'TFTP', purpose: 'Trivial file transfer' },
  { id: 'SFTP', purpose: 'Secure file transfer' },
  { id: 'SMTP', purpose: 'Email delivery' },
];

const OSI_LAYERS = [
  '7. Application',
  '6. Presentation',
  '5. Session',
  '4. Transport',
  '3. Network',
  '2. Data Link',
  '1. Physical',
];

const TCPIP_LAYERS = [
  '4. Application',
  '3. Transport',
  '2. Internet',
  '1. Network Access',
];

export default function ProtocolsReferenceModelsVisual() {
  const [modelMode, setModelMode] = useState<ModelMode>('osi');
  const [protocol, setProtocol] = useState<ProtocolId>('HTTP');
  const [animState, setAnimState] = useState<AnimState>('idle');

  const isInteroperable = modelMode !== 'none';
  const activeProto = PROTOCOLS.find((p) => p.id === protocol) ?? PROTOCOLS[0];

  const sendMessage = useCallback(() => {
    setAnimState('sending');
  }, []);

  const handleModeChange = (next: ModelMode) => {
    setModelMode(next);
    setAnimState('idle');
  };

  useEffect(() => {
    if (animState !== 'sending') return;
    const timer = setTimeout(() => {
      setAnimState('result');
    }, 1400);
    return () => clearTimeout(timer);
  }, [animState]);

  const getCaption = (): string => {
    if (modelMode === 'none') {
      return animState === 'result'
        ? 'Failed: Different vendors use incompatible rules without a shared reference model.'
        : 'No Reference Model: Vendor A and Vendor B cannot interoperate.';
    }
    if (animState === 'sending') {
      return `Vendor A sends ${protocol} (${activeProto.purpose}) using the ${
        modelMode === 'osi' ? 'OSI' : 'TCP/IP'
      } blueprint...`;
    }
    if (animState === 'result') {
      return `Success: Both vendors follow the ${
        modelMode === 'osi' ? 'OSI' : 'TCP/IP'
      } blueprint and understand ${protocol}.`;
    }
    return `Pick a protocol rule below and test interoperability across different vendors.`;
  };

  const currentLayers = modelMode === 'osi' ? OSI_LAYERS : TCPIP_LAYERS;

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Fundamentals
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Protocols &amp; Reference Models
            </h3>
          </div>

          {/* Why It Exists + Model Selector */}
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeChange('none')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                modelMode === 'none'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No Standard
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('osi')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                modelMode === 'osi'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              OSI Model
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('tcpip')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                modelMode === 'tcpip'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              TCP/IP Model
            </button>
          </div>
        </div>

        {/* Protocol Rule Chips + Trigger */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold text-slate-500">
              Protocol:
            </span>
            {PROTOCOLS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setProtocol(p.id);
                  setAnimState('idle');
                }}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  protocol === p.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.id}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={sendMessage}
              disabled={animState === 'sending'}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
            >
              Send {protocol}
            </button>
            <button
              type="button"
              onClick={() => setAnimState('idle')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            modelMode === 'none'
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : animState === 'result'
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              modelMode === 'none'
                ? 'bg-rose-500'
                : animState === 'result'
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Multi-Vendor Interoperability SVG */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 255" className="h-auto w-full select-none">
              {/* Shared Blueprint Backdrop when Model is Active */}
              {isInteroperable && (
                <g>
                  <rect
                    x="18"
                    y="14"
                    width="624"
                    height="226"
                    rx="14"
                    fill="#f8fafc"
                    stroke={modelMode === 'osi' ? '#10b981' : '#4f46e5'}
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                  />
                  <rect
                    x="220"
                    y="4"
                    width="220"
                    height="20"
                    rx="5"
                    fill={modelMode === 'osi' ? '#10b981' : '#4f46e5'}
                  />
                  <text
                    x="330"
                    y="17"
                    textAnchor="middle"
                    className="fill-white text-[9px] font-bold uppercase tracking-wide"
                  >
                    {modelMode === 'osi'
                      ? 'Shared Blueprint: OSI Reference Model'
                      : 'Shared Blueprint: TCP/IP Model'}
                  </text>
                </g>
              )}

              {/* Communication Link */}
              <line
                x1="215"
                y1="132"
                x2="445"
                y2="132"
                stroke={
                  !isInteroperable
                    ? '#e11d48'
                    : animState === 'result'
                    ? '#10b981'
                    : '#94a3b8'
                }
                strokeWidth="3.5"
                strokeDasharray={!isInteroperable ? '6 5' : undefined}
                className="transition-all duration-700"
              />

              {/* Vendor A Device (Left) */}
              <g transform="translate(35, 42)">
                <rect
                  width="180"
                  height="182"
                  rx="12"
                  fill="#ffffff"
                  stroke={isInteroperable ? '#4f46e5' : '#e11d48'}
                  strokeWidth="2"
                />
                <text x="90" y="23" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Vendor A Device
                </text>
                <text x="90" y="38" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {isInteroperable ? 'Standard Stack' : 'Proprietary Rules Only'}
                </text>

                {isInteroperable ? (
                  currentLayers.map((layer, idx) => {
                    const h = modelMode === 'osi' ? 16 : 29;
                    const gap = modelMode === 'osi' ? 3 : 5;
                    const y = 48 + idx * (h + gap);
                    return (
                      <g key={layer} transform={`translate(14, ${y})`}>
                        <rect
                          width="152"
                          height={h}
                          rx="4"
                          fill={idx === 0 ? '#eef2ff' : '#f8fafc'}
                          stroke={idx === 0 ? '#6366f1' : '#cbd5e1'}
                        />
                        <text
                          x="76"
                          y={h / 2 + 3.5}
                          textAnchor="middle"
                          className={`font-mono text-[8.5px] font-semibold ${
                            idx === 0 ? 'fill-indigo-700' : 'fill-slate-600'
                          }`}
                        >
                          {layer}
                        </text>
                      </g>
                    );
                  })
                ) : (
                  <g transform="translate(16, 62)">
                    <rect width="148" height="90" rx="8" fill="#fff1f2" stroke="#fda4af" />
                    <text x="74" y="38" textAnchor="middle" className="fill-rose-800 text-[10px] font-bold">
                      Vendor-A Format
                    </text>
                    <text x="74" y="58" textAnchor="middle" className="fill-rose-600 font-mono text-[9px]">
                      [Custom Headers]
                    </text>
                  </g>
                )}
              </g>

              {/* Vendor B Device (Right) */}
              <g transform="translate(445, 42)">
                <rect
                  width="180"
                  height="182"
                  rx="12"
                  fill="#ffffff"
                  stroke={
                    !isInteroperable
                      ? '#e11d48'
                      : animState === 'result'
                      ? '#10b981'
                      : '#475569'
                  }
                  strokeWidth="2"
                  className="transition-all duration-700"
                />
                <text x="90" y="23" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  Vendor B Device
                </text>
                <text x="90" y="38" textAnchor="middle" className="fill-slate-500 text-[9px]">
                  {isInteroperable ? 'Standard Stack' : 'Different Proprietary Rules'}
                </text>

                {isInteroperable ? (
                  currentLayers.map((layer, idx) => {
                    const h = modelMode === 'osi' ? 16 : 29;
                    const gap = modelMode === 'osi' ? 3 : 5;
                    const y = 48 + idx * (h + gap);
                    return (
                      <g key={layer} transform={`translate(14, ${y})`}>
                        <rect
                          width="152"
                          height={h}
                          rx="4"
                          fill={idx === 0 && animState === 'result' ? '#ecfdf5' : idx === 0 ? '#eef2ff' : '#f8fafc'}
                          stroke={idx === 0 && animState === 'result' ? '#10b981' : idx === 0 ? '#6366f1' : '#cbd5e1'}
                        />
                        <text
                          x="76"
                          y={h / 2 + 3.5}
                          textAnchor="middle"
                          className={`font-mono text-[8.5px] font-semibold ${
                            idx === 0 && animState === 'result'
                              ? 'fill-emerald-700'
                              : idx === 0
                              ? 'fill-indigo-700'
                              : 'fill-slate-600'
                          }`}
                        >
                          {layer}
                        </text>
                      </g>
                    );
                  })
                ) : (
                  <g transform="translate(16, 62)">
                    <rect width="148" height="90" rx="8" fill="#fff1f2" stroke="#fda4af" />
                    <text x="74" y="38" textAnchor="middle" className="fill-rose-800 text-[10px] font-bold">
                      Vendor-B Format
                    </text>
                    <text x="74" y="58" textAnchor="middle" className="fill-rose-600 font-mono text-[9px]">
                      [Incompatible!]
                    </text>
                  </g>
                )}
              </g>

              {/* Result Badge in Center */}
              {animState === 'result' && (
                <g transform="translate(260, 154)">
                  <rect
                    width="140"
                    height="26"
                    rx="6"
                    fill={isInteroperable ? '#10b981' : '#e11d48'}
                  />
                  <text x="70" y="16" textAnchor="middle" className="fill-white text-[9.5px] font-bold">
                    {isInteroperable ? 'INTEROPERABLE ✓' : 'UNREADABLE ✕'}
                  </text>
                </g>
              )}

              {/* Animated Protocol Packet */}
              {animState !== 'idle' && (
                <g
                  style={{
                    transform:
                      animState === 'sending'
                        ? 'translate(330px, 102px)'
                        : isInteroperable
                        ? 'translate(415px, 102px)'
                        : 'translate(355px, 102px)',
                    transition: 'transform 1300ms ease-in-out, opacity 600ms',
                    opacity: !isInteroperable && animState === 'result' ? 0.4 : 1,
                  }}
                >
                  <rect
                    x="-46"
                    y="0"
                    width="92"
                    height="24"
                    rx="6"
                    fill={
                      !isInteroperable
                        ? '#e11d48'
                        : animState === 'result'
                        ? '#10b981'
                        : '#4f46e5'
                    }
                  />
                  <text x="0" y="15" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                    {isInteroperable ? `${protocol} Rule` : 'Proprietary ✕'}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Compact Takeaway Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-indigo-600">
            Protocols (Rules)
          </div>
          <div className="mt-0.5 font-mono text-xs font-bold text-slate-800">
            HTTP · HTTPS · FTP · TFTP · SFTP · SMTP
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-600">
            Reference Models (Blueprints)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-800">
            OSI (7 Layers) &amp; TCP/IP (4 Layers)
          </div>
        </div>
      </div>
    </div>
  );
}
