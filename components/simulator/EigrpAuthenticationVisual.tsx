'use client';

import React, { useState, useEffect, useCallback } from 'react';

type HashAlgo = 'md5' | 'sha';
type AnimPhase = 'idle' | 'sending' | 'verifying' | 'result';

function computeMockHash(algo: HashAlgo, keyNo: number, keyString: string): string {
  const seed = `${algo}:${keyNo}:${keyString}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const hex = (h >>> 0).toString(16).padStart(8, '0');
  return algo === 'sha' ? `sha:${hex}9a4f` : `md5:${hex}`;
}

export default function EigrpAuthenticationVisual() {
  const [authEnabled, setAuthEnabled] = useState<boolean>(true);
  const [algo, setAlgo] = useState<HashAlgo>('md5');

  // R1 fixed config: R1_KEYCHAIN, key 10, key-string CCNA
  const r1Name = 'R1_KEYCHAIN';
  const r1KeyNo = 10;
  const r1KeyStr = 'CCNA';

  // R2 interactive config so learners can test what must match vs what can differ
  const [r2Name, setR2Name] = useState<'R2_KEYCHAIN' | 'R1_KEYCHAIN'>('R2_KEYCHAIN');
  const [r2KeyNo, setR2KeyNo] = useState<10 | 20>(10);
  const [r2KeyStr, setR2KeyStr] = useState<'CCNA' | 'WRONG'>('CCNA');

  const [phase, setPhase] = useState<AnimPhase>('idle');

  const r1Hash = computeMockHash(algo, r1KeyNo, r1KeyStr);
  const r2Hash = computeMockHash(algo, r2KeyNo, r2KeyStr);
  const hashMatches = r1KeyNo === r2KeyNo && r1KeyStr === r2KeyStr;

  const sendHello = useCallback(() => {
    setPhase('sending');
  }, []);

  const handleToggleAuth = (next: boolean) => {
    setAuthEnabled(next);
    setPhase('idle');
  };

  useEffect(() => {
    if (phase === 'idle' || phase === 'result') return;
    const timer = setTimeout(() => {
      if (phase === 'sending') {
        setPhase(authEnabled ? 'verifying' : 'result');
      } else if (phase === 'verifying') {
        setPhase('result');
      }
    }, 1300);
    return () => clearTimeout(timer);
  }, [phase, authEnabled]);

  const isNeighborUp = phase === 'result' && (!authEnabled || hashMatches);
  const isAuthFailed = phase === 'result' && authEnabled && !hashMatches;

  const getCaption = (): string => {
    if (!authEnabled) {
      return phase === 'result'
        ? 'Unprotected: Any router in AS 100 forms neighborship and injects routes.'
        : 'Authentication OFF: R1 accepts unverified EIGRP Hellos from any device.';
    }
    if (phase === 'sending') {
      return `R1 hashes Key ${r1KeyNo} (${r1KeyStr}) with ${algo.toUpperCase()} and attaches it to Hello.`;
    }
    if (phase === 'verifying') {
      return 'R2 hashes its own keychain and compares it against R1’s incoming hash...';
    }
    if (isNeighborUp) {
      return r2Name !== r1Name
        ? 'Hashes match! Neighborship forms even though keychain names differ.'
        : 'Hashes match! Authenticated EIGRP 100 neighborship is UP.';
    }
    if (isAuthFailed) {
      return r2KeyNo !== r1KeyNo
        ? 'Auth Failed: Key No mismatch (10 vs 20). Hello dropped.'
        : 'Auth Failed: Key-String mismatch (CCNA vs WRONG). Hello dropped.';
    }
    return 'Tweak R2’s keychain below, then send an authenticated EIGRP Hello.';
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Top Controls */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              L3 Security
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              EIGRP Authentication (AS 100)
            </h3>
          </div>

          {/* Why It Exists Toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleToggleAuth(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !authEnabled
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unprotected
            </button>
            <button
              type="button"
              onClick={() => handleToggleAuth(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                authEnabled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With Authentication
            </button>
          </div>
        </div>

        {/* R2 Interactive Keychain & Algorithm Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div
            className={`flex flex-wrap items-center gap-3 transition-opacity ${
              authEnabled ? 'opacity-100' : 'pointer-events-none opacity-40'
            }`}
          >
            {/* Algorithm */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-semibold text-slate-500">Hash:</span>
              {(['md5', 'sha'] as HashAlgo[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => {
                    setAlgo(a);
                    setPhase('idle');
                  }}
                  className={`rounded-md px-2 py-1 text-xs font-semibold uppercase transition-colors ${
                    algo === a
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>

            {/* R2 Keychain Name (Can differ) */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-semibold text-slate-500">R2 Name:</span>
              <button
                type="button"
                onClick={() => {
                  setR2Name((n) => (n === 'R2_KEYCHAIN' ? 'R1_KEYCHAIN' : 'R2_KEYCHAIN'));
                  setPhase('idle');
                }}
                className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
              >
                {r2Name}
              </button>
            </div>

            {/* R2 Key No (Must match) */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-semibold text-slate-500">R2 Key:</span>
              {([10, 20] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setR2KeyNo(k);
                    setPhase('idle');
                  }}
                  className={`rounded-md px-2 py-1 font-mono text-xs font-semibold transition-colors ${
                    r2KeyNo === k
                      ? k === 10
                        ? 'bg-emerald-600 text-white'
                        : 'bg-rose-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            {/* R2 Key-String (Must match) */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-semibold text-slate-500">R2 String:</span>
              {(['CCNA', 'WRONG'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setR2KeyStr(s);
                    setPhase('idle');
                  }}
                  className={`rounded-md px-2 py-1 font-mono text-xs font-semibold transition-colors ${
                    r2KeyStr === s
                      ? s === 'CCNA'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-rose-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Send Hello Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={sendHello}
              disabled={phase === 'sending' || phase === 'verifying'}
              className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50"
            >
              Send EIGRP Hello
            </button>
            <button
              type="button"
              onClick={() => setPhase('idle')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isAuthFailed
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isNeighborUp
              ? authEnabled
                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : phase === 'verifying'
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isAuthFailed
                ? 'bg-rose-500'
                : isNeighborUp
                ? authEnabled
                  ? 'bg-emerald-500'
                  : 'animate-pulse bg-rose-500'
                : phase === 'verifying'
                ? 'bg-amber-500'
                : 'bg-indigo-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main SVG Topology Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 230" className="h-auto w-full select-none">
              {/* Link between R1 and R2 */}
              <line
                x1="210"
                y1="110"
                x2="450"
                y2="110"
                stroke={
                  isAuthFailed
                    ? '#e11d48'
                    : isNeighborUp
                    ? authEnabled
                      ? '#10b981'
                      : '#e11d48'
                    : '#94a3b8'
                }
                strokeWidth="3.5"
                strokeDasharray={isAuthFailed ? '6 5' : undefined}
                className="transition-all duration-700"
              />

              {/* Interface Labels */}
              <text x="220" y="96" className="fill-slate-500 font-mono text-[10px]">
                f0/0 (.1)
              </text>
              <text x="395" y="96" className="fill-slate-500 font-mono text-[10px]">
                f0/0 (.2)
              </text>

              {/* R1 Box */}
              <g transform="translate(30, 42)">
                <rect
                  width="180"
                  height="136"
                  rx="12"
                  fill="#eef2ff"
                  stroke="#4f46e5"
                  strokeWidth="2"
                />
                <text x="90" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  R1 · 192.168.1.1
                </text>
                <text x="90" y="40" textAnchor="middle" className="fill-indigo-600 text-[10px] font-semibold">
                  EIGRP AS 100
                </text>

                <rect x="14" y="50" width="152" height="74" rx="6" fill="#ffffff" stroke="#c7d2fe" />
                <text x="24" y="67" className="fill-slate-600 font-mono text-[9px]">
                  Chain: {r1Name}
                </text>
                <text x="24" y="83" className="fill-slate-800 font-mono text-[9px] font-bold">
                  Key: {r1KeyNo} | Str: {r1KeyStr}
                </text>
                <text x="24" y="100" className="fill-indigo-700 font-mono text-[9px]">
                  {authEnabled ? r1Hash : 'No Auth Hash'}
                </text>
                <text x="24" y="116" className="fill-slate-400 text-[8px]">
                  Mode: {authEnabled ? algo.toUpperCase() : 'None'}
                </text>
              </g>

              {/* R2 Box */}
              <g transform="translate(450, 42)">
                <rect
                  width="180"
                  height="136"
                  rx="12"
                  fill={
                    isAuthFailed
                      ? '#fff1f2'
                      : isNeighborUp && authEnabled
                      ? '#ecfdf5'
                      : '#f8fafc'
                  }
                  stroke={
                    isAuthFailed
                      ? '#e11d48'
                      : isNeighborUp && authEnabled
                      ? '#10b981'
                      : '#475569'
                  }
                  strokeWidth="2"
                  className="transition-all duration-700"
                />
                <text x="90" y="24" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                  {authEnabled ? 'R2 · 192.168.1.2' : 'Rogue R2 · .1.2'}
                </text>
                <text x="90" y="40" textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
                  EIGRP AS 100
                </text>

                <rect x="14" y="50" width="152" height="74" rx="6" fill="#ffffff" stroke="#e2e8f0" />
                <text x="24" y="67" className="fill-slate-600 font-mono text-[9px]">
                  Chain: {r2Name}
                </text>
                <text
                  x="24"
                  y="83"
                  className={`font-mono text-[9px] font-bold ${
                    authEnabled && !hashMatches ? 'fill-rose-600' : 'fill-slate-800'
                  }`}
                >
                  Key: {r2KeyNo} | Str: {r2KeyStr}
                </text>
                <text
                  x="24"
                  y="100"
                  className={`font-mono text-[9px] ${
                    authEnabled && !hashMatches ? 'fill-rose-600' : 'fill-emerald-700'
                  }`}
                >
                  {authEnabled ? r2Hash : 'No Auth Required'}
                </text>
                <text x="24" y="116" className="fill-slate-400 text-[8px]">
                  Mode: {authEnabled ? algo.toUpperCase() : 'None'}
                </text>
              </g>

              {/* Center Status Badge */}
              {phase === 'result' && (
                <g transform="translate(262, 134)">
                  <rect
                    width="136"
                    height="26"
                    rx="6"
                    fill={
                      isAuthFailed
                        ? '#e11d48'
                        : authEnabled
                        ? '#10b981'
                        : '#e11d48'
                    }
                  />
                  <text x="68" y="16" textAnchor="middle" className="fill-white text-[10px] font-bold">
                    {isAuthFailed
                      ? 'AUTH FAILED ✕'
                      : authEnabled
                      ? 'NEIGHBOR UP ✓'
                      : 'ROGUE ADJACENCY!'}
                  </text>
                </g>
              )}

              {/* Animated Hello + Hash Packet */}
              {phase !== 'idle' && (
                <g
                  style={{
                    transform:
                      phase === 'sending'
                        ? 'translate(330px, 78px)'
                        : phase === 'verifying'
                        ? 'translate(415px, 78px)'
                        : isAuthFailed
                        ? 'translate(390px, 78px)'
                        : 'translate(415px, 78px)',
                    transition: 'transform 1250ms ease-in-out, opacity 600ms',
                    opacity: isAuthFailed ? 0.35 : 1,
                  }}
                >
                  <rect
                    x="-54"
                    y="0"
                    width="108"
                    height="24"
                    rx="6"
                    fill={
                      isAuthFailed
                        ? '#e11d48'
                        : authEnabled
                        ? '#4f46e5'
                        : '#f59e0b'
                    }
                  />
                  <text x="0" y="15" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    {authEnabled ? `Hello + ${algo.toUpperCase()}` : 'Plain Hello'}
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Live 4-Step Cisco IOS CLI */}
      <div className="w-full overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-100 shadow-sm">
        <div className="min-w-[460px]">
          <div className="mb-2 text-[11px] font-semibold text-slate-400">
            Cisco IOS — R1 4-Step EIGRP Authentication
          </div>
          <pre className="leading-relaxed text-emerald-300">
{`! Step 1: Keychain (name can differ; key no & key-string must match)
(conf)# key chain ${r1Name}
(conf-keychain)# key ${r1KeyNo}
(conf-keychain-key)# key-string ${r1KeyStr}

! Step 2 & 3: Interface Hashing Mode & Keychain
(conf)# interface f0/0
(conf-if)# ip authentication mode eigrp 100 ${algo}
(conf-if)# ip authentication key-chain eigrp 100 ${r1Name}

! Step 4: Enable EIGRP
(conf)# router eigrp 100
(conf-router)# network 192.168.1.0 255.255.255.0`}
          </pre>
        </div>
      </div>
    </div>
  );
}
