'use client';

import React, { useState, useEffect, useCallback } from 'react';

type TabId = 'simulator' | 'verify';
type AnimPhase = 'idle' | 'sending' | 'verifying' | 'result';
type VerifyCmd =
  | 'show ip ospf neighbor'
  | 'show ip ospf neighbor 2.2.2.2'
  | 'debug ip ospf neighbor'
  | 'show ip eigrp neighbor'
  | 'debug ip eigrp neighbor';

const VERIFY_CMDS: VerifyCmd[] = [
  'show ip ospf neighbor',
  'show ip ospf neighbor 2.2.2.2',
  'debug ip ospf neighbor',
  'show ip eigrp neighbor',
  'debug ip eigrp neighbor',
];

function computeMd5Mock(keyNo: number, keyString: string): string {
  const seed = `ospf:md5:${keyNo}:${keyString}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `md5:${(h >>> 0).toString(16).padStart(8, '0')}`;
}

export default function OspfAuthenticationVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('simulator');
  const [authEnabled, setAuthEnabled] = useState<boolean>(true);

  // R1 fixed keychain config
  const r1Name = 'R1_KEYCHAIN';
  const r1KeyNo = 10;
  const r1KeyStr = 'CCNA';

  // R2 interactive keychain config
  const [r2Name, setR2Name] = useState<'R2_KEYCHAIN' | 'R1_KEYCHAIN'>('R2_KEYCHAIN');
  const [r2KeyNo, setR2KeyNo] = useState<10 | 20>(10);
  const [r2KeyStr, setR2KeyStr] = useState<'CCNA' | 'WRONG'>('CCNA');

  const [phase, setPhase] = useState<AnimPhase>('idle');
  const [selectedCmd, setSelectedCmd] = useState<VerifyCmd>('show ip ospf neighbor');

  const r1Hash = computeMd5Mock(r1KeyNo, r1KeyStr);
  const r2Hash = computeMd5Mock(r2KeyNo, r2KeyStr);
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

  const isNeighborFull = phase === 'result' && (!authEnabled || hashMatches);
  const isAuthFailed = phase === 'result' && authEnabled && !hashMatches;

  const getCaption = (): string => {
    if (activeTab === 'verify') {
      return `Live CLI output reflecting current OSPF Area 0 state (${
        isAuthFailed ? 'Auth Failed' : isNeighborFull ? 'FULL' : 'Ready'
      }).`;
    }
    if (!authEnabled) {
      return phase === 'result'
        ? 'Unprotected: Rogue router forms OSPF Area 0 adjacency and injects routes.'
        : 'OSPF Auth OFF: R1 accepts unauthenticated OSPF Hellos in Area 0.';
    }
    if (phase === 'sending') {
      return 'R1 computes MD5 digest inside R1_KEYCHAIN and attaches it to OSPF Hello.';
    }
    if (phase === 'verifying') {
      return 'R2 checks the incoming MD5 hash against its own keychain...';
    }
    if (isNeighborFull) {
      return 'MD5 hashes match! OSPF Area 0 neighborship reaches FULL state.';
    }
    if (isAuthFailed) {
      return r2KeyNo !== r1KeyNo
        ? 'Auth Failed: Key number mismatch (10 vs 20). OSPF Hello dropped.'
        : 'Auth Failed: Key-string mismatch (CCNA vs WRONG). OSPF Hello dropped.';
    }
    return 'Algorithm is set inside the keychain. Test R2’s parameters and send Hello.';
  };

  const getCliOutput = (): string => {
    if (selectedCmd === 'show ip ospf neighbor') {
      return isAuthFailed
        ? `% No OSPF neighbors formed (Authentication mismatch on FastEthernet0/0)`
        : `Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   FULL/DR         00:00:36    192.168.1.2     FastEthernet0/0`;
    }
    if (selectedCmd === 'show ip ospf neighbor 2.2.2.2') {
      return isAuthFailed
        ? `% Neighbor 2.2.2.2 not found in OSPF neighbor table.`
        : `Neighbor 2.2.2.2, interface address 192.168.1.2
  In the area 0 via interface FastEthernet0/0
  Neighbor priority is 1, State is FULL, 6 state changes
  Cryptographic authentication (Keychain: ${r1Name}, MD5)`;
    }
    if (selectedCmd === 'debug ip ospf neighbor') {
      return isAuthFailed
        ? `*Mar 1 00:04:12.110: OSPF-100 ADJ Fa0/0: Rcv pkt from 192.168.1.2 : Mismatched Authentication Key - Message Digest Key ${r2KeyNo}`
        : `*Mar 1 00:04:12.110: OSPF-100 ADJ Fa0/0: 2 Way Communication to 2.2.2.2
*Mar 1 00:04:12.420: OSPF-100 ADJ Fa0/0: Neighbor 2.2.2.2 state FULL`;
    }
    if (selectedCmd === 'show ip eigrp neighbor') {
      return `EIGRP-IPv4 Neighbors for AS(100)
H   Address         Interface     Hold Uptime   SRTT   RTO  Q  Seq
0   192.168.1.2     Fa0/0           12 00:14:08   11   100  0  14`;
    }
    return `*Mar 1 00:04:15.204: EIGRP: Received HELLO on Fa0/0 - nbr 192.168.1.2 (Auth OK)`;
  };

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              L3 Security
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              OSPF Keychain Authentication (Area 0)
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'simulator'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Auth Simulator
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('verify')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'verify'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Verify &amp; Debug
            </button>
          </div>
        </div>

        {/* Why It Exists Toggle + R2 Keychain Controls */}
        {activeTab === 'simulator' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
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
                With OSPF Auth
              </button>
            </div>

            <div
              className={`flex flex-wrap items-center gap-2.5 transition-opacity ${
                authEnabled ? 'opacity-100' : 'pointer-events-none opacity-40'
              }`}
            >
              {/* R2 Keychain Name */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-semibold text-slate-500">R2 Chain:</span>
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

              {/* R2 Key No */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-semibold text-slate-500">Key:</span>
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

              {/* R2 Key-String */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-semibold text-slate-500">String:</span>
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
          </div>
        )}

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            isAuthFailed
              ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : isNeighborFull
              ? authEnabled
                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              : phase === 'verifying'
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                isAuthFailed
                  ? 'bg-rose-500'
                  : isNeighborFull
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

          {activeTab === 'simulator' && (
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={sendHello}
                disabled={phase === 'sending' || phase === 'verifying'}
                className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                Send Hello
              </button>
              <button
                type="button"
                onClick={() => setPhase('idle')}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </div>

      {activeTab === 'simulator' ? (
        <>
          {/* SVG Topology Stage */}
          <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="w-full overflow-x-auto">
              <div className="min-w-[580px]">
                <svg viewBox="0 0 660 235" className="h-auto w-full select-none">
                  {/* Link */}
                  <line
                    x1="215"
                    y1="112"
                    x2="445"
                    y2="112"
                    stroke={
                      isAuthFailed
                        ? '#e11d48'
                        : isNeighborFull
                        ? authEnabled
                          ? '#10b981'
                          : '#e11d48'
                        : '#94a3b8'
                    }
                    strokeWidth="3.5"
                    strokeDasharray={isAuthFailed ? '6 5' : undefined}
                    className="transition-all duration-700"
                  />

                  <text x="225" y="98" className="fill-slate-500 font-mono text-[10px]">
                    f0/0 (.1)
                  </text>
                  <text x="392" y="98" className="fill-slate-500 font-mono text-[10px]">
                    f0/0 (.2)
                  </text>

                  {/* R1 Node */}
                  <g transform="translate(25, 36)">
                    <rect width="190" height="152" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                    <text x="95" y="23" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      R1 · 192.168.1.1
                    </text>
                    <text x="95" y="38" textAnchor="middle" className="fill-indigo-600 text-[10px] font-semibold">
                      OSPF 100 · Area 0
                    </text>

                    {/* Keychain Card inside R1 */}
                    <rect x="14" y="48" width="162" height="88" rx="6" fill="#ffffff" stroke="#c7d2fe" />
                    <text x="22" y="65" className="fill-slate-600 font-mono text-[9px]">
                      Chain: {r1Name}
                    </text>
                    <text x="22" y="81" className="fill-slate-800 font-mono text-[9px] font-bold">
                      key {r1KeyNo} | {r1KeyStr}
                    </text>
                    <rect x="22" y="89" width="144" height="18" rx="4" fill="#eef2ff" />
                    <text x="94" y="101" textAnchor="middle" className="fill-indigo-700 font-mono text-[8px] font-bold">
                      crypto-algorithm: MD5
                    </text>
                    <text x="22" y="124" className="fill-indigo-600 font-mono text-[9px]">
                      {authEnabled ? r1Hash : 'Auth Disabled'}
                    </text>
                  </g>

                  {/* R2 Node */}
                  <g transform="translate(445, 36)">
                    <rect
                      width="190"
                      height="152"
                      rx="12"
                      fill={
                        isAuthFailed
                          ? '#fff1f2'
                          : isNeighborFull && authEnabled
                          ? '#ecfdf5'
                          : '#f8fafc'
                      }
                      stroke={
                        isAuthFailed
                          ? '#e11d48'
                          : isNeighborFull && authEnabled
                          ? '#10b981'
                          : '#475569'
                      }
                      strokeWidth="2"
                      className="transition-all duration-700"
                    />
                    <text x="95" y="23" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                      {authEnabled ? 'R2 · 192.168.1.2' : 'Rogue R2 · .1.2'}
                    </text>
                    <text x="95" y="38" textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
                      OSPF 100 · Area 0
                    </text>

                    <rect x="14" y="48" width="162" height="88" rx="6" fill="#ffffff" stroke="#e2e8f0" />
                    <text x="22" y="65" className="fill-slate-600 font-mono text-[9px]">
                      Chain: {r2Name}
                    </text>
                    <text
                      x="22"
                      y="81"
                      className={`font-mono text-[9px] font-bold ${
                        authEnabled && !hashMatches ? 'fill-rose-600' : 'fill-slate-800'
                      }`}
                    >
                      key {r2KeyNo} | {r2KeyStr}
                    </text>
                    <rect x="22" y="89" width="144" height="18" rx="4" fill="#f1f5f9" />
                    <text x="94" y="101" textAnchor="middle" className="fill-slate-700 font-mono text-[8px] font-bold">
                      crypto-algorithm: MD5
                    </text>
                    <text
                      x="22"
                      y="124"
                      className={`font-mono text-[9px] ${
                        authEnabled && !hashMatches ? 'fill-rose-600' : 'fill-emerald-700'
                      }`}
                    >
                      {authEnabled ? r2Hash : 'No Auth Required'}
                    </text>
                  </g>

                  {/* Result Badge */}
                  {phase === 'result' && (
                    <g transform="translate(262, 138)">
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
                          ? 'OSPF FULL ✓'
                          : 'ROGUE ADJACENCY!'}
                      </text>
                    </g>
                  )}

                  {/* Animated OSPF Hello Packet */}
                  {phase !== 'idle' && (
                    <g
                      style={{
                        transform:
                          phase === 'sending'
                            ? 'translate(330px, 80px)'
                            : phase === 'verifying'
                            ? 'translate(410px, 80px)'
                            : isAuthFailed
                            ? 'translate(385px, 80px)'
                            : 'translate(410px, 80px)',
                        transition: 'transform 1250ms ease-in-out, opacity 600ms',
                        opacity: isAuthFailed ? 0.35 : 1,
                      }}
                    >
                      <rect
                        x="-56"
                        y="0"
                        width="112"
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
                        {authEnabled ? 'OSPF Hello + MD5' : 'Plain OSPF Hello'}
                      </text>
                    </g>
                  )}
                </svg>
              </div>
            </div>
          </div>

          {/* 3-Step Configuration CLI */}
          <div className="w-full overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-100 shadow-sm">
            <div className="min-w-[460px]">
              <div className="mb-2 text-[11px] font-semibold text-slate-400">
                Cisco IOS — 3-Step OSPF Keychain Configuration (R1)
              </div>
              <pre className="leading-relaxed text-emerald-300">
{`! Step 1: Keychain (algorithm defined inside the keychain)
(conf)# key chain ${r1Name}
(conf-keychain)# key ${r1KeyNo}
(conf-keychain-key)# key-string ${r1KeyStr}
(conf-keychain-key)# cryptographic-algorithm md5

! Step 2: Apply keychain on OSPF interface
(conf)# interface f0/0
(conf-if)# ip ospf authentication key-chain ${r1Name}
(conf-if)# no shutdown

! Step 3: Enable OSPF & advertise network
(conf)# router ospf 100
(conf-router)# network 192.168.1.1 0.0.0.0 area 0`}
              </pre>
            </div>
          </div>
        </>
      ) : (
        /* VERIFICATION & TROUBLESHOOTING CLI TAB */
        <div className="w-full space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap gap-1.5">
            {VERIFY_CMDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => setSelectedCmd(cmd)}
                className={`rounded-md px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                  selectedCmd === cmd
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                # {cmd}
              </button>
            ))}
          </div>

          <div className="w-full overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs text-emerald-300">
            <div className="min-w-[520px]">
              <div className="mb-1.5 text-slate-400">R1# {selectedCmd}</div>
              <pre className="leading-relaxed whitespace-pre">{getCliOutput()}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
