'use client';

import React, { useState, useEffect, useCallback } from 'react';

type FileKind = 'video' | 'text' | 'audio' | 'image';

interface FileMeta {
  id: FileKind;
  label: string;
  sample: string;
  protocol: string;
  extensions: string;
}

const FILE_TYPES: FileMeta[] = [
  { id: 'video', label: 'Video', sample: 'clip.mp4', protocol: 'HTTPS', extensions: '.mp4, .mkv, .mpeg' },
  { id: 'text', label: 'Text', sample: 'report.docx', protocol: 'SMTP', extensions: '.doc, .docx, .txt, .csv' },
  { id: 'audio', label: 'Audio', sample: 'voice.mp3', protocol: 'HTTP', extensions: '.mp3, .amr, .wav' },
  { id: 'image', label: 'Image', sample: 'photo.png', protocol: 'FTP', extensions: '.jpg, .jpeg, .png, .gif' },
];

const OSI_MINI = [
  { num: 7, name: 'Application', focus: true },
  { num: 6, name: 'Presentation', focus: true },
  { num: 5, name: 'Session', focus: false },
  { num: 4, name: 'Transport', focus: false },
  { num: 3, name: 'Network', focus: false },
  { num: 2, name: 'Data-Link', focus: false },
  { num: 1, name: 'Physical', focus: false },
];

export default function UpperLayersAppPresentationVisual() {
  const [layer6On, setLayer6On] = useState<boolean>(true);
  const [fileKind, setFileKind] = useState<FileKind>('image');
  const [compressOn, setCompressOn] = useState<boolean>(true);
  const [encryptOn, setEncryptOn] = useState<boolean>(true);
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 4;
  const activeFile = FILE_TYPES.find((f) => f.id === fileKind) ?? FILE_TYPES[3];

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleModeToggle = (enabled: boolean) => {
    setLayer6On(enabled);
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
    }, 1600);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const getPacketPos = (): { x: number; y: number } => {
    if (step === 0) return { x: 135, y: 74 };
    if (step === 1) return { x: 135, y: 146 };
    if (step === 2) return { x: 330, y: 212 };
    if (step === 3) return { x: 525, y: 146 };
    return { x: 525, y: 74 };
  };

  const getPacketLabel = (): string => {
    if (step === 0) return `${activeFile.protocol}: ${activeFile.sample}`;
    if (!layer6On) {
      return step === 4 ? 'Unreadable ✕' : `Raw ${activeFile.sample}`;
    }
    if (step === 1 || step === 2) {
      const tags = [
        '010110',
        compressOn ? 'ZIP' : null,
        encryptOn ? '🔒' : null,
      ]
        .filter(Boolean)
        .join(' ');
      return tags;
    }
    if (step === 3) return `Reattach → ${activeFile.sample}`;
    return `Opened: ${activeFile.sample} ✓`;
  };

  const getCaption = (): string => {
    if (step === 0) {
      return `Sender L7 (${activeFile.protocol}): User hands ${activeFile.sample} to the network interface.`;
    }
    if (step === 1) {
      return layer6On
        ? `Sender L6: Strips syntax, converts to machine data${compressOn ? ' + compresses' : ''}${encryptOn ? ' + encrypts' : ''}.`
        : 'No Layer 6: File syntax stays untranslated and unencrypted into lower layers.';
    }
    if (step === 2) {
      return 'Data travels down Sender L5–L1, across the network, and up Receiver L1–L5.';
    }
    if (step === 3) {
      return layer6On
        ? `Receiver L6: Converts machine data back and reattaches ${activeFile.sample} syntax.`
        : 'No Layer 6: Receiver gets incompatible format without syntax translation.';
    }
    return layer6On
      ? `Receiver L7: Presents ${activeFile.sample} cleanly to the user application.`
      : 'Failed: Receiver application cannot render untranslated data format.';
  };

  const pos = getPacketPos();

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              OSI L7 &amp; L6
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Application &amp; Presentation Layers
            </h3>
          </div>

          {/* Why It Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleModeToggle(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !layer6On
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Skip Layer 6
            </button>
            <button
              type="button"
              onClick={() => handleModeToggle(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                layer6On
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With L7 &amp; L6
            </button>
          </div>
        </div>

        {/* File Type + L6 Options + Playback */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILE_TYPES.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFileKind(f.id);
                  setStep(0);
                  setIsPlaying(false);
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  fileKind === f.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f.sample}
              </button>
            ))}

            {layer6On && (
              <div className="ml-1 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCompressOn((c) => !c)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    compressOn
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-500'
                  }`}
                >
                  Compress {compressOn ? '✓' : ''}
                </button>
                <button
                  type="button"
                  onClick={() => setEncryptOn((e) => !e)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    encryptOn
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-white text-slate-500'
                  }`}
                >
                  Encrypt {encryptOn ? '✓' : ''}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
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
            !layer6On && step >= 3
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : step === 4 && layer6On
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              !layer6On && step >= 3
                ? 'bg-rose-500'
                : step === 4 && layer6On
                ? 'bg-emerald-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main SVG Stage: Sender (Down 7->1) to Receiver (Up 1->7) */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 260" className="h-auto w-full select-none">
              {/* Direction Headers */}
              <text x="135" y="22" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                Sender (Down: L7 → L1)
              </text>
              <text x="525" y="22" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                Receiver (Up: L1 → L7)
              </text>

              {/* Vertical Flow Arrows */}
              <line x1="135" y1="98" x2="135" y2="118" stroke="#6366f1" strokeWidth="2.5" />
              <line x1="135" y1="170" x2="135" y2="190" stroke="#94a3b8" strokeWidth="2.5" />

              {/* Bottom Network Link */}
              <line
                x1="230"
                y1="212"
                x2="430"
                y2="212"
                stroke={step === 2 ? '#4f46e5' : '#94a3b8'}
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <text x="330" y="238" textAnchor="middle" className="fill-slate-400 text-[10px] font-semibold">
                Physical Medium (Bits)
              </text>

              <line x1="525" y1="190" x2="525" y2="170" stroke="#94a3b8" strokeWidth="2.5" />
              <line x1="525" y1="118" x2="525" y2="98" stroke="#10b981" strokeWidth="2.5" />

              {/* SENDER L7: Application */}
              <g transform="translate(40, 36)">
                <rect
                  width="190"
                  height="62"
                  rx="10"
                  fill={step === 0 ? '#eef2ff' : '#ffffff'}
                  stroke={step === 0 ? '#4f46e5' : '#cbd5e1'}
                  strokeWidth={step === 0 ? '2.5' : '1.5'}
                />
                <text x="95" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  L7 · Application
                </text>
                <text x="95" y="42" textAnchor="middle" className="fill-indigo-600 font-mono text-[9.5px] font-semibold">
                  HTTP · HTTPS · FTP · SMTP
                </text>
              </g>

              {/* SENDER L6: Presentation */}
              <g transform="translate(40, 114)">
                <rect
                  width="190"
                  height="58"
                  rx="10"
                  fill={
                    !layer6On
                      ? '#fff1f2'
                      : step === 1
                      ? '#ecfdf5'
                      : '#ffffff'
                  }
                  stroke={
                    !layer6On
                      ? '#e11d48'
                      : step === 1
                      ? '#10b981'
                      : '#cbd5e1'
                  }
                  strokeWidth={step === 1 ? '2.5' : '1.5'}
                  strokeDasharray={!layer6On ? '5 4' : undefined}
                />
                <text x="95" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  L6 · Presentation
                </text>
                <text
                  x="95"
                  y="41"
                  textAnchor="middle"
                  className={`text-[9px] font-semibold ${
                    !layer6On ? 'fill-rose-600' : 'fill-emerald-700'
                  }`}
                >
                  {!layer6On ? 'BYPASSED ✕' : 'User → Machine · Compress · Encrypt'}
                </text>
              </g>

              {/* SENDER L5-L1 */}
              <g transform="translate(40, 188)">
                <rect width="190" height="44" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="95" y="26" textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
                  L5–L1 (Session → Physical)
                </text>
              </g>

              {/* RECEIVER L7: Application */}
              <g transform="translate(430, 36)">
                <rect
                  width="190"
                  height="62"
                  rx="10"
                  fill={
                    step === 4
                      ? layer6On
                        ? '#ecfdf5'
                        : '#fff1f2'
                      : '#ffffff'
                  }
                  stroke={
                    step === 4
                      ? layer6On
                        ? '#10b981'
                        : '#e11d48'
                      : '#cbd5e1'
                  }
                  strokeWidth={step === 4 ? '2.5' : '1.5'}
                />
                <text x="95" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  L7 · Application
                </text>
                <text x="95" y="42" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-semibold">
                  User Interface
                </text>
              </g>

              {/* RECEIVER L6: Presentation */}
              <g transform="translate(430, 114)">
                <rect
                  width="190"
                  height="58"
                  rx="10"
                  fill={
                    !layer6On
                      ? '#fff1f2'
                      : step === 3
                      ? '#ecfdf5'
                      : '#ffffff'
                  }
                  stroke={
                    !layer6On
                      ? '#e11d48'
                      : step === 3
                      ? '#10b981'
                      : '#cbd5e1'
                  }
                  strokeWidth={step === 3 ? '2.5' : '1.5'}
                  strokeDasharray={!layer6On ? '5 4' : undefined}
                />
                <text x="95" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  L6 · Presentation
                </text>
                <text
                  x="95"
                  y="41"
                  textAnchor="middle"
                  className={`text-[9px] font-semibold ${
                    !layer6On ? 'fill-rose-600' : 'fill-emerald-700'
                  }`}
                >
                  {!layer6On ? 'BYPASSED ✕' : 'Machine → User · Reattach Syntax'}
                </text>
              </g>

              {/* RECEIVER L5-L1 */}
              <g transform="translate(430, 188)">
                <rect width="190" height="44" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="95" y="26" textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
                  L1–L5 (Physical → Session)
                </text>
              </g>

              {/* Animated Data Badge */}
              <g
                style={{
                  transform: `translate(${pos.x}px, ${pos.y}px)`,
                  transition: 'transform 1300ms ease-in-out',
                }}
              >
                <rect
                  x="-64"
                  y="-12"
                  width="128"
                  height="24"
                  rx="12"
                  fill={
                    !layer6On && step >= 3
                      ? '#e11d48'
                      : step === 4 && layer6On
                      ? '#10b981'
                      : '#4f46e5'
                  }
                />
                <text x="0" y="3" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  {getPacketLabel()}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Split: 7-Layer OSI Strip & Syntax Extensions */}
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
        {/* OSI 7-Layer Overview Strip */}
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 text-xs font-semibold text-slate-900">
            OSI 7-Layer Stack (ISO Standard)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {OSI_MINI.map((l) => (
              <span
                key={l.num}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                  l.focus
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                L{l.num} {l.name}
              </span>
            ))}
          </div>
        </div>

        {/* Presentation Layer Syntax Table */}
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 text-xs font-semibold text-slate-900">
            Presentation Syntax Examples
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            {FILE_TYPES.map((f) => (
              <div
                key={f.id}
                onClick={() => {
                  setFileKind(f.id);
                  setStep(0);
                }}
                className={`cursor-pointer rounded-md border px-2.5 py-1.5 transition-colors ${
                  fileKind === f.id
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-900'
                    : 'border-slate-100 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="font-bold">{f.label}:</span>{' '}
                <span className="font-mono text-[10px]">{f.extensions}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
