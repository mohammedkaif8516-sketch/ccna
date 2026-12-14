'use client';

import React, { useState, useEffect, useCallback } from 'react';

type DefenseMode = 'vulnerable' | 'fix1-change' | 'fix2-tag';

interface ModeConfig {
  id: DefenseMode;
  label: string;
  badge: string;
  nativeVlan: number;
  nativeTagged: boolean;
  tone: 'rose' | 'amber' | 'emerald';
}

const MODES: ModeConfig[] = [
  {
    id: 'vulnerable',
    label: 'Vulnerable (Default VLAN 1)',
    badge: 'ATTACK SUCCEEDS !',
    nativeVlan: 1,
    nativeTagged: false,
    tone: 'rose',
  },
  {
    id: 'fix1-change',
    label: 'Fix 1: Change Native VLAN',
    badge: 'PARTIAL FIX',
    nativeVlan: 10,
    nativeTagged: false,
    tone: 'amber',
  },
  {
    id: 'fix2-tag',
    label: 'Fix 2: Tag Native VLAN',
    badge: 'SECURED ✓',
    nativeVlan: 10,
    nativeTagged: true,
    tone: 'emerald',
  },
];

export default function NativeVlanDoubleTaggingVisual() {
  const [mode, setMode] = useState<DefenseMode>('vulnerable');
  const [step, setStep] = useState<number>(3); // 0: Craft, 1: SW1 Ingress/Egress, 2: Trunk -> SW2, 3: Victim Outcome
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const maxStep = 3;
  const active = MODES.find((m) => m.id === mode) ?? MODES[0];
  const isVulnerable = mode === 'vulnerable';
  const isFix1 = mode === 'fix1-change';
  const isFix2 = mode === 'fix2-tag';

  const resetSim = useCallback(() => {
    setStep(0);
    setIsPlaying(false);
  }, []);

  const handleModeChange = (next: DefenseMode) => {
    setMode(next);
    setStep(1);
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
    }, 1450);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const hexColor =
    active.tone === 'rose'
      ? '#e11d48'
      : active.tone === 'amber'
      ? '#d97706'
      : '#10b981';

  const bannerClasses =
    active.tone === 'rose'
      ? 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
      : active.tone === 'amber'
      ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
      : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200';

  const getCaption = (): string => {
    if (step === 0) {
      return 'Step 0 (Craft Frame): Attacker on VLAN 1 sends a double-tagged frame with Outer Tag = VLAN 1 and Inner Tag = VLAN 20 (Victim).';
    }

    if (isVulnerable) {
      if (step === 1) {
        return 'Step 1 (SW1 Strips Outer Tag): SW1 sees Outer Tag VLAN 1 matches the untagged Native VLAN 1, so it strips the outer tag before sending onto the trunk!';
      }
      if (step === 2) {
        return 'Step 2 (Trunk → SW2): The inner VLAN 20 tag is now exposed on the trunk—SW2 reads VLAN 20 as a legitimate tagged frame.';
      }
      return 'Step 3 (One-Way DoS Attack!): SW2 delivers the attacker’s frame into Victim VLAN 20—one-way only, yet enough to launch a Denial of Service (DoS) attack.';
    }

    if (isFix1) {
      if (step === 1) {
        return 'Step 1 (Fix 1 · Native VLAN 10): Native VLAN is moved away from obvious VLAN 1 to VLAN 10, so SW1 does NOT strip the attacker’s VLAN 1 outer tag.';
      }
      if (step === 2) {
        return 'Step 2 (Contained on VLAN 1): The outer VLAN 1 tag stays intact across the trunk—SW2 keeps the frame inside VLAN 1 instead of hopping to VLAN 20.';
      }
      return 'Step 3 (Victim Safe · Partial Defense): Victim VLAN 20 is protected from VLAN 1 attackers, though changing the native VLAN alone is less effective than tagging it.';
    }

    if (step === 1) {
      return 'Step 1 (Fix 2 · Native VLAN Tagged): "switchport trunk native vlan tagged" forces SW1 to tag native traffic too—no untagged outer-tag stripping occurs.';
    }
    if (step === 2) {
      return 'Step 2 (Outer Tag Preserved): Every VLAN on the trunk carries an explicit 802.1Q tag (just like ISL), preventing the inner VLAN 20 tag from being exposed.';
    }
    return 'Step 3 (Attack Neutralized ✓): Victim VLAN 20 cannot be reached via VLAN hopping—tagging the native VLAN is the most effective defense.';
  };

  // Frame tag visibility logic for the live header strip
  const outerTagStripped = isVulnerable && step >= 1;
  const innerTagExposed = isVulnerable && step >= 1 && step <= 2;
  const victimHit = isVulnerable && step === 3;
  const blockedAtTrunk = !isVulnerable && step >= 2;

  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
              VLAN Security · Double Tagging
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Native VLAN Double-Tagging Attack &amp; Mitigations
            </h3>
          </div>

          <span
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
              isVulnerable
                ? 'bg-rose-100 text-rose-800'
                : isFix1
                ? 'bg-amber-100 text-amber-900'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {active.badge}
          </span>
        </div>

        {/* Defense Mode Switcher & Playback */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  mode === m.id
                    ? m.tone === 'rose'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : m.tone === 'amber'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.label}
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
              {isPlaying ? 'Pause' : step >= maxStep ? 'Replay' : 'Play Attack'}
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
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${bannerClasses}`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isVulnerable ? 'animate-pulse' : ''
            }`}
            style={{ backgroundColor: hexColor }}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage: Attacker -> SW1 -> Trunk -> SW2 -> Victim + Live Double-Tagged Frame */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[580px]">
            <svg viewBox="0 0 660 260" className="h-auto w-full select-none">
              {/* Link: Attacker -> SW1 */}
              <line
                x1="116"
                y1="78"
                x2="168"
                y2="78"
                stroke={step >= 0 ? '#e11d48' : '#cbd5e1'}
                strokeWidth="3.5"
              />
              <text x="142" y="65" textAnchor="middle" className="fill-rose-700 font-mono text-[8px] font-bold">
                VLAN 1
              </text>

              {/* Link: SW1 <-> SW2 (dot1q Trunk) */}
              <line
                x1="286"
                y1="78"
                x2="374"
                y2="78"
                stroke={step >= 1 ? hexColor : '#cbd5e1'}
                strokeWidth={step >= 1 ? '4.5' : '3'}
                strokeDasharray={active.nativeTagged ? undefined : '6 4'}
                className="transition-all duration-500"
              />
              <text
                x="330"
                y="57"
                textAnchor="middle"
                className="font-mono text-[8.5px] font-bold"
                style={{ fill: hexColor }}
              >
                {active.nativeTagged
                  ? `TRUNK (NAT ${active.nativeVlan} TAGGED)`
                  : `TRUNK (NAT ${active.nativeVlan} UNTAG)`}
              </text>
              <text x="330" y="96" textAnchor="middle" className="fill-slate-500 font-mono text-[8px]">
                {isVulnerable && step >= 1
                  ? 'Inner VLAN 20 Exposed!'
                  : !isVulnerable && step >= 1
                  ? 'Outer VLAN 1 Kept'
                  : '802.1Q Uplink'}
              </text>

              {/* Link: SW2 -> Victim VLAN 20 */}
              <line
                x1="492"
                y1="78"
                x2="544"
                y2="78"
                stroke={
                  victimHit
                    ? '#e11d48'
                    : blockedAtTrunk
                    ? '#10b981'
                    : '#cbd5e1'
                }
                strokeWidth={victimHit ? '4' : '2.5'}
                strokeDasharray={victimHit ? undefined : '5 4'}
              />
              <text x="518" y="65" textAnchor="middle" className="fill-slate-500 font-mono text-[8px] font-bold">
                VLAN 20
              </text>

              {/* Attacker Box */}
              <g transform="translate(16, 36)">
                <rect width="100" height="84" rx="10" fill="#fff1f2" stroke="#e11d48" strokeWidth="2.2" />
                <text x="50" y="24" textAnchor="middle" className="fill-rose-900 font-mono text-[10.5px] font-bold">
                  Attacker
                </text>
                <text x="50" y="42" textAnchor="middle" className="fill-slate-600 font-mono text-[8.5px]">
                  Access VLAN 1
                </text>
                <rect x="8" y="54" width="84" height="20" rx="5" fill="#e11d48" />
                <text x="50" y="67" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                  2× TAGS [1|20]
                </text>
              </g>

              {/* SW1 Box */}
              <g transform="translate(168, 28)">
                <rect
                  width="118"
                  height="100"
                  rx="11"
                  fill="#0f172a"
                  stroke={step === 1 ? hexColor : '#334155'}
                  strokeWidth={step === 1 ? '2.6' : '1.8'}
                />
                <text x="59" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW1
                </text>
                <text x="59" y="40" textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
                  Native: VLAN {active.nativeVlan}
                </text>
                <rect
                  x="10"
                  y="50"
                  width="98"
                  height="36"
                  rx="6"
                  fill={isVulnerable ? '#9f1239' : isFix1 ? '#78350f' : '#065f46'}
                />
                <text x="59" y="65" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  {isVulnerable
                    ? 'STRIPS OUTER 1 !'
                    : isFix1
                    ? 'NAT ≠ 1 (KEEPS 1)'
                    : 'TAGS NATIVE ✓'}
                </text>
                <text x="59" y="79" textAnchor="middle" className="fill-white/80 font-mono text-[7.5px]">
                  {isVulnerable ? 'Matches Native 1' : 'No Tag Stripping'}
                </text>
              </g>

              {/* SW2 Box */}
              <g transform="translate(374, 28)">
                <rect
                  width="118"
                  height="100"
                  rx="11"
                  fill="#0f172a"
                  stroke={step === 2 ? hexColor : '#334155'}
                  strokeWidth={step === 2 ? '2.6' : '1.8'}
                />
                <text x="59" y="23" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                  SW2
                </text>
                <text x="59" y="40" textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
                  Reads Incoming Tag
                </text>
                <rect
                  x="10"
                  y="50"
                  width="98"
                  height="36"
                  rx="6"
                  fill={isVulnerable ? '#9f1239' : '#065f46'}
                />
                <text x="59" y="65" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
                  {isVulnerable ? 'SEES VLAN 20 !' : 'SEES VLAN 1 ✓'}
                </text>
                <text x="59" y="79" textAnchor="middle" className="fill-white/80 font-mono text-[7.5px]">
                  {isVulnerable ? 'Forwards to Victim' : 'Blocks Hop to 20'}
                </text>
              </g>

              {/* Victim Box */}
              <g transform="translate(544, 36)">
                <rect
                  width="100"
                  height="84"
                  rx="10"
                  fill={victimHit ? '#fff1f2' : '#ecfdf5'}
                  stroke={victimHit ? '#e11d48' : '#10b981'}
                  strokeWidth="2.2"
                />
                <text x="50" y="24" textAnchor="middle" className="fill-slate-900 font-mono text-[10.5px] font-bold">
                  Victim
                </text>
                <text x="50" y="42" textAnchor="middle" className="fill-slate-600 font-mono text-[8.5px]">
                  VLAN 20 Host
                </text>
                <rect
                  x="8"
                  y="54"
                  width="84"
                  height="20"
                  rx="5"
                  fill={victimHit ? '#e11d48' : '#10b981'}
                />
                <text x="50" y="67" textAnchor="middle" className="fill-white font-mono text-[7.5px] font-bold">
                  {victimHit ? 'DoS HIT (1-WAY) !' : 'PROTECTED ✓'}
                </text>
              </g>

              {/* LIVE DOUBLE-TAGGED FRAME ANATOMY STRIP */}
              <g transform="translate(16, 146)">
                <rect width="628" height="100" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
                <text x="16" y="22" className="fill-slate-300 font-mono text-[10px] font-bold">
                  LIVE FRAME AT STEP {step}:{' '}
                  {step === 0
                    ? 'ATTACKER INJECTS DOUBLE-TAGGED FRAME'
                    : outerTagStripped
                    ? victimHit
                      ? 'SW2 STRIPS VLAN 20 TAG → DELIVERED TO VICTIM (ONE-WAY DoS)'
                      : 'SW1 STRIPPED OUTER TAG 1 → INNER TAG 20 NOW ACTIVE ON TRUNK!'
                    : 'OUTER TAG 1 PRESERVED → INNER TAG 20 IGNORED (HOP BLOCKED ✓)'}
                </text>

                <g transform="translate(16, 36)">
                  {/* Dst / Src MAC */}
                  <rect x="0" y="0" width="110" height="46" rx="6" fill="#1e293b" stroke="#475569" />
                  <text x="55" y="20" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                    Dst | Src MAC
                  </text>
                  <text x="55" y="35" textAnchor="middle" className="fill-slate-400 font-mono text-[7.5px]">
                    L2 Header
                  </text>

                  {/* Outer Tag (VLAN 1) */}
                  <rect
                    x="116"
                    y="0"
                    width="146"
                    height="46"
                    rx="6"
                    fill={outerTagStripped ? '#0f172a' : '#4f46e5'}
                    stroke={outerTagStripped ? '#e11d48' : '#818cf8'}
                    strokeDasharray={outerTagStripped ? '4 3' : undefined}
                  />
                  <text
                    x="189"
                    y="20"
                    textAnchor="middle"
                    className={`font-mono text-[9.5px] font-bold ${
                      outerTagStripped ? 'fill-rose-400' : 'fill-white'
                    }`}
                  >
                    {outerTagStripped ? 'Outer Tag: STRIPPED' : 'Outer Tag: VLAN 1'}
                  </text>
                  <text
                    x="189"
                    y="35"
                    textAnchor="middle"
                    className={`font-mono text-[7.5px] ${
                      outerTagStripped ? 'fill-rose-300' : 'fill-indigo-200'
                    }`}
                  >
                    {outerTagStripped ? 'Removed by SW1' : 'Intact (Read by SW2)'}
                  </text>

                  {/* Inner Tag (VLAN 20) */}
                  <rect
                    x="268"
                    y="0"
                    width="154"
                    height="46"
                    rx="6"
                    fill={
                      innerTagExposed
                        ? '#e11d48'
                        : victimHit
                        ? '#0f172a'
                        : '#334155'
                    }
                    stroke={innerTagExposed || victimHit ? '#fb7185' : '#64748b'}
                    strokeDasharray={victimHit ? '4 3' : undefined}
                  />
                  <text
                    x="345"
                    y="20"
                    textAnchor="middle"
                    className="fill-white font-mono text-[9.5px] font-bold"
                  >
                    {victimHit ? 'Inner 20: DELIVERED' : 'Inner Tag: VLAN 20'}
                  </text>
                  <text
                    x="345"
                    y="35"
                    textAnchor="middle"
                    className="fill-white/85 font-mono text-[7.5px]"
                  >
                    {innerTagExposed
                      ? 'NOW ACTIVE TAG !'
                      : victimHit
                      ? 'Entered Victim VLAN'
                      : 'Hidden Inside Frame'}
                  </text>

                  {/* Payload */}
                  <rect
                    x="428"
                    y="0"
                    width="168"
                    height="46"
                    rx="6"
                    fill={victimHit ? '#9f1239' : '#1e293b'}
                    stroke={victimHit ? '#fb7185' : '#475569'}
                  />
                  <text x="512" y="20" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                    {victimHit ? 'DoS Traffic Reached!' : 'IP + DoS Payload'}
                  </text>
                  <text x="512" y="35" textAnchor="middle" className="fill-slate-300 font-mono text-[7.5px]">
                    One-way attack vector
                  </text>
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* Synced Cisco IOS Mitigation CLI */}
      <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-2">
        <div
          className={`rounded-xl border p-3.5 font-mono text-xs shadow-sm transition-all ${
            isFix1
              ? 'border-amber-400 bg-slate-950 text-slate-200 ring-1 ring-amber-400'
              : 'border-slate-800 bg-slate-950 text-slate-300'
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
            <span>Solution 1: Change Native VLAN</span>
            <span className="text-amber-300">Less effective alone</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300"># interface f0/0</div>
            <div className="font-bold text-amber-300"># switchport trunk native vlan 10</div>
            <div># no shut</div>
            <div># exit</div>
          </div>
        </div>

        <div
          className={`rounded-xl border p-3.5 font-mono text-xs shadow-sm transition-all ${
            isFix2
              ? 'border-emerald-400 bg-slate-950 text-slate-200 ring-1 ring-emerald-400'
              : 'border-slate-800 bg-slate-950 text-slate-300'
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1 text-[10px] text-slate-400">
            <span>Solution 2: Tag Native VLAN</span>
            <span className="text-emerald-400">More effective ✓</span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-indigo-300"># interface f0/0</div>
            <div className="font-bold text-emerald-400"># switchport trunk native vlan tagged</div>
            <div># no shut</div>
            <div className="text-slate-400">! Note: ISL tags all VLANs, so it lacks this flaw.</div>
          </div>
        </div>
      </div>

      {/* Quick Reference Strip */}
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-700">
            Attack
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            VLAN double tagging · One-way DoS
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Fix 1
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Move native VLAN away from VLAN 1
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 shadow-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            Fix 2 (Best)
          </div>
          <div className="mt-0.5 text-xs font-bold text-slate-900">
            Tag native VLAN traffic as well
          </div>
        </div>
      </div>
    </div>
  );
}
