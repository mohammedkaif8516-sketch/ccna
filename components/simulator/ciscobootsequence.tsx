"use client";

import { useState, useEffect, type CSSProperties, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * CiscoBootSequence
 * 1. BootExplorer: pick a boot phase (power and bootstrap, POST, IOS, config) and see its steps, nodes and moving data.
 * 2. BootWalk: set what passes or fails (POST, IOS, startup config, TFTP) and walk the exact path the device takes.
 * 3. BuildPath: tap-to-place activity that builds the normal boot order.
 * 4. BootReference: all 11 steps and the four failure cases in quick reference tables.
 * Rule to remember: POST first, then the IOS from Flash into RAM, then the configuration. Failures end in ROMmon, a TFTP request or no configuration.
 */

const SLOW = 1.4; // animation slow-down factor (1 = fast, higher = slower)
const C = { BLUE: "#1971c2", GREEN: "#2f9e44", AMBER: "#f08c00", ORANGE: "#e8590c", PURPLE: "#9c36b5", PINK: "#d6336c", TEAL: "#0c8599", RED: "#c92a2a", LBLUE: "#1c7ed6" };
const mono = "ui-monospace, monospace";
const GRAY = "#868e96";
type P = { x: number; y: number };

// Start and end of a chip travelling a -> b, trimmed to node edges
const edge = (A: P, B: P, r = 28): [number, number, number, number] => {
  const dx = B.x - A.x, dy = B.y - A.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  return [A.x + ux * r, A.y + uy * r, B.x - ux * r, B.y - uy * r];
};

// A coloured label that travels along a link (loops forever)
function Chip({ a, b, r = 28, label, color, dur, delay }: { a: P; b: P; r?: number; label: string; color: string; dur: number; delay: number }) {
  const [x0, y0, x1, y1] = edge(a, b, r);
  const w = label.length * 6.2 + 16;
  return (
    <g className="cb-pkt" style={{ "--x0": `${x0}px`, "--y0": `${y0}px`, "--x1": `${x1}px`, "--y1": `${y1}px`, animationDuration: `${dur}s`, animationDelay: `${delay}s` } as CSSProperties}>
      <rect x={-w / 2} y={-10} width={w} height={20} rx={6} fill={color} stroke="#fff" strokeWidth={1.5} />
      <text textAnchor="middle" y={4} fontSize={10} fontWeight={600} fill="#fff" fontFamily={mono}>{label}</text>
    </g>
  );
}

function Node({ p, e, l, stroke, sub }: { p: P; e: string; l: string; stroke: string; sub?: string }) {
  return (
    <g>
      <circle cx={p.x} cy={p.y} r={28} className="fill-background" stroke={stroke} strokeWidth={2.5} style={{ transition: "stroke .4s" }} />
      <text x={p.x} y={p.y + 9} textAnchor="middle" fontSize={26}>{e}</text>
      <text x={p.x} y={p.y + 46} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-foreground">{l}</text>
      {sub && <text x={p.x} y={p.y + 60} textAnchor="middle" fontSize={10} fill={GRAY}>{sub}</text>}
    </g>
  );
}

const Ring = ({ p, color }: { p: P; color: string }) => (
  <circle cx={p.x} cy={p.y} r={30} fill="none" stroke={color} strokeWidth={3} className="cb-ring" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
);

function Shell({ title, desc, badge = "Interactive", children }: { title: string; desc: string; badge?: string; children: ReactNode }) {
  return (
    <Card className="mt-8 border-primary/20 bg-primary/[0.02]">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription className="mt-1">{desc}</CardDescription>
          </div>
          <Badge variant="secondary">{badge}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">{children}</CardContent>
    </Card>
  );
}

const Tip = ({ color, children }: { color: string; children: ReactNode }) => (
  <p className="rounded-lg px-3 py-2 text-xs leading-5" style={{ background: `${color}18`, color }}>💡 {children}</p>
);

// Pass a changing key at the call site to replay the fade
const Status = ({ color, title, children }: { color: string; title: string; children: ReactNode }) => (
  <div className="cb-fade rounded-xl border-2 bg-background p-4 text-xs leading-5" style={{ borderColor: color }}>
    <p className="text-sm font-semibold" style={{ color }}>{title}</p>
    <p className="mt-1 text-muted-foreground">{children}</p>
  </div>
);

/* ---------- Data: nodes and links ---------- */
type NodeId = "power" | "rom" | "flash" | "ram" | "nvram" | "tftp";
const NODES: Record<NodeId, { p: P; e: string; l: string }> = {
  power: { p: { x: 60, y: 70 }, e: "🔌", l: "Power" },
  rom: { p: { x: 190, y: 70 }, e: "🧱", l: "ROM" },
  flash: { p: { x: 330, y: 70 }, e: "🧩", l: "Flash" },
  ram: { p: { x: 480, y: 70 }, e: "⚡", l: "RAM" },
  nvram: { p: { x: 330, y: 210 }, e: "💾", l: "NVRAM" },
  tftp: { p: { x: 550, y: 210 }, e: "🗄️", l: "TFTP server" },
};
const NODE_IDS: NodeId[] = ["power", "rom", "flash", "ram", "nvram", "tftp"];
const LINKS: [NodeId, NodeId][] = [["power", "rom"], ["rom", "flash"], ["flash", "ram"], ["nvram", "ram"], ["ram", "tftp"]];

/* ---------- Data: phases and steps ---------- */
type Phase = "power" | "post" | "ios" | "cfg";
type PhaseMeta = { id: Phase; label: string; emoji: string; color: string; blurb: string; analogy: string };
const PHASES: PhaseMeta[] = [
  { id: "power", label: "Power and bootstrap", emoji: "🔌", color: C.PURPLE, blurb: "The device is powered on and the bootstrap program (ROM Monitor) is loaded.", analogy: "Turning the key in a car. The starter motor runs first and gets everything going." },
  { id: "post", label: "POST", emoji: "🩺", color: C.TEAL, blurb: "The bootstrap program runs a hardware test called POST (Power On Self Test) to find any hardware issues.", analogy: "A pilot's pre-flight checklist. If something is wrong, the plane stays on the ground." },
  { id: "ios", label: "IOS loading", emoji: "🧩", color: C.BLUE, blurb: "If POST succeeds, the bootstrap program tries to load the IOS from Flash into RAM.", analogy: "Loading a laptop's operating system from its drive into memory." },
  { id: "cfg", label: "Config loading", emoji: "📄", color: C.PINK, blurb: "Once the IOS is booted, it looks for the startup configuration. If it cannot find one, it asks a TFTP server.", analogy: "Looking for your saved notes: first the notebook, then asking around, then starting with a blank page." },
];
const PH_BY = (id: Phase): PhaseMeta => PHASES.find((p) => p.id === id) ?? PHASES[0];

type Kind = "ok" | "fail" | "warn" | "info";
type Move = { a: NodeId; b: NodeId; label: string; color: string };
type BootStep = { n: number; phase: Phase; title: string; text: string; simple: string; kind: Kind; chips: Move[]; ring?: NodeId; bad?: NodeId[] };
const STEPS: BootStep[] = [
  { n: 1, phase: "power", title: "Power on", text: "The device is powered on.", simple: "Everything starts when you switch the router or switch on.", kind: "info", chips: [], ring: "power" },
  { n: 2, phase: "power", title: "Load the bootstrap", text: "The bootstrap program (ROM Monitor) is loaded.", simple: "A small program in ROM wakes the device up. It is also called ROMmon.", kind: "info", chips: [{ a: "power", b: "rom", label: "bootstrap", color: C.PURPLE }], ring: "rom" },
  { n: 3, phase: "post", title: "Run POST", text: "The bootstrap program runs a hardware diagnostic test called POST (Power On Self Test) to identify any hardware issues.", simple: "The device checks its own hardware before it does anything else.", kind: "info", chips: [], ring: "rom" },
  { n: 4, phase: "post", title: "POST fails", text: "If POST fails, the device gets stuck in ROMmon mode.", simple: "A hardware problem means the device cannot go on. It stays in ROMmon.", kind: "fail", chips: [], ring: "rom", bad: ["rom"] },
  { n: 5, phase: "ios", title: "Load IOS from Flash", text: "If POST succeeds, the bootstrap program tries to load the IOS from Flash into RAM.", simple: "The hardware is fine, so the device goes looking for its operating system in Flash.", kind: "info", chips: [{ a: "flash", b: "ram", label: "load IOS", color: C.BLUE }], ring: "flash" },
  { n: 6, phase: "ios", title: "IOS missing or corrupted", text: "If the IOS is not found or is corrupted, the device gets stuck in ROMmon mode.", simple: "Without a good operating system, the device cannot go on. It stays in ROMmon.", kind: "fail", chips: [], ring: "rom", bad: ["rom", "flash"] },
  { n: 7, phase: "ios", title: "IOS booted into RAM", text: "If the IOS is found in Flash, it is loaded and booted into RAM.", simple: "The operating system is now running from RAM.", kind: "ok", chips: [{ a: "flash", b: "ram", label: "IOS", color: C.BLUE }], ring: "ram" },
  { n: 8, phase: "cfg", title: "Load startup config", text: "Once the IOS is booted, it attempts to locate and load the startup configuration from NVRAM into RAM.", simple: "The IOS looks for the saved settings in NVRAM and copies them into RAM.", kind: "info", chips: [{ a: "nvram", b: "ram", label: "startup-config", color: C.PINK }], ring: "nvram" },
  { n: 9, phase: "cfg", title: "Ask a TFTP server", text: "If the startup configuration cannot be found, the device tries to load a configuration from a TFTP server by sending a TFTP request as a broadcast using 255.255.255.255.", simple: "No saved settings, so the device shouts to the whole network: is there a TFTP server with a config?", kind: "warn", chips: [{ a: "ram", b: "tftp", label: "TFTP request", color: C.ORANGE }], ring: "tftp", bad: ["nvram"] },
  { n: 10, phase: "cfg", title: "TFTP config loaded", text: "If a TFTP server responds with a configuration, it is loaded into RAM and becomes the running configuration.", simple: "A server answered, so its config is used as the running configuration.", kind: "ok", chips: [{ a: "tftp", b: "ram", label: "config", color: C.PINK }], ring: "ram" },
  { n: 11, phase: "cfg", title: "Initial configuration mode", text: "If no TFTP server responds, the router enters initial configuration mode (no configuration).", simple: "Nobody answered, so the router starts with no configuration at all.", kind: "warn", chips: [], ring: "ram", bad: ["tftp"] },
];
const STEP_BY = (n: number): BootStep => STEPS.find((s) => s.n === n) ?? STEPS[0];
const kc = (k: Kind): string => (k === "fail" ? C.RED : k === "warn" ? C.ORANGE : C.GREEN);
const ringColor = (k: Kind): string => (k === "fail" ? C.RED : k === "warn" ? C.ORANGE : C.AMBER);
const RESULT: Record<Kind, string> = { info: "Continues", ok: "✓ Success", fail: "✕ Stuck", warn: "Fallback" };

const PhasePills = ({ sel, set }: { sel: Phase; set: (p: Phase) => void }) => (
  <div className="flex flex-wrap gap-2">
    {PHASES.map((x) => (
      <button key={x.id} onClick={() => set(x.id)} className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
        style={sel === x.id ? { background: x.color, borderColor: x.color, color: "#fff" } : { borderColor: `${x.color}66`, color: x.color }}>
        {x.emoji} {x.label}
      </button>
    ))}
  </div>
);

const Links = ({ on, color }: { on: (a: NodeId, b: NodeId) => boolean; color: string }) => (
  <>
    {LINKS.map(([a, b]) => (
      <line key={`${a}-${b}`} x1={NODES[a].p.x} y1={NODES[a].p.y} x2={NODES[b].p.x} y2={NODES[b].p.y}
        stroke={on(a, b) ? color : GRAY} strokeOpacity={on(a, b) ? 1 : 0.4} strokeWidth={2} strokeDasharray="7 6" className="cb-dash" style={{ transition: "stroke .4s" }} />
    ))}
  </>
);

/* ---------- 1. Boot explorer ---------- */
export function BootExplorer() {
  const [ph, setPh] = useState<Phase>("power");
  const [open, setOpen] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const meta = PH_BY(ph);
  const list = STEPS.filter((s) => s.phase === ph);
  const sel: BootStep | undefined = open !== null ? list[open] : undefined;
  const used = new Set<NodeId>();
  list.forEach((s) => {
    s.chips.forEach((m) => { used.add(m.a); used.add(m.b); });
    if (s.ring) used.add(s.ring);
  });
  const bad = new Set<NodeId>(sel?.bad ?? []);
  const strokeOf = (id: NodeId): string => (bad.has(id) ? C.RED : used.has(id) ? meta.color : GRAY);
  const moves = list.flatMap((s) => s.chips.map((m) => ({ n: s.n, m })));
  const pick = (p: Phase) => { setPh(p); setOpen(null); };
  return (
    <Shell title="The four boot phases" desc="Pick a phase. Tap a step to see it in simple words.">
      <PhasePills sel={ph} set={pick} />
      <div className={`overflow-x-auto rounded-xl border bg-background p-3 ${paused ? "[&_*]:[animation-play-state:paused]" : ""}`}>
        <svg viewBox="0 0 600 290" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label={`Inside the device during the ${meta.label} phase`}>
          <Links on={(a, b) => used.has(a) && used.has(b)} color={meta.color} />
          {NODE_IDS.map((id) => (
            <Node key={id} p={NODES[id].p} e={NODES[id].e} l={NODES[id].l} stroke={strokeOf(id)} sub={id === "tftp" && ph === "cfg" ? "255.255.255.255" : undefined} />
          ))}
          {sel && sel.ring && <Ring key={`${ph}-${open}`} p={NODES[sel.ring].p} color={ringColor(sel.kind)} />}
          {moves.map(({ n, m }, i) => (
            <Chip key={`${ph}-${n}-${i}`} a={NODES[m.a].p} b={NODES[m.b].p} label={m.label} color={m.color} dur={2.4 * SLOW} delay={i * 0.9 * SLOW} />
          ))}
          {moves.length === 0 && <text x={300} y={150} textAnchor="middle" fontSize={11} fill={GRAY}>nothing travels here, tap a step to see where it happens</text>}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => setPaused(!paused)}>{paused ? "Resume animation" : "Pause animation"}</Button>
        <div className="flex flex-wrap gap-2">{NODE_IDS.filter((id) => used.has(id)).map((id) => <Badge key={id} variant="secondary">{NODES[id].l}</Badge>)}</div>
      </div>
      <div key={ph} className="cb-fade rounded-xl border bg-background p-4" style={{ borderColor: `${meta.color}88` }}>
        <p className="text-sm font-semibold" style={{ color: meta.color }}>{meta.emoji} {meta.label}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{meta.blurb}</p>
      </div>
      <div className="flex flex-col gap-2">
        {list.map((s, i) => (
          <div key={`${ph}-${s.n}`} className="rounded-lg border bg-background" style={open === i ? { borderColor: meta.color, background: `${meta.color}10` } : undefined}>
            <button onClick={() => setOpen(open === i ? null : i)} className="w-full px-3 py-2 text-left text-xs font-medium leading-5" aria-expanded={open === i}>
              {open === i ? "▾" : "▸"} Step {s.n}: {s.text}
            </button>
            {open === i && <p className="cb-fade px-3 pb-3 text-xs leading-5 text-muted-foreground">💬 {s.simple}</p>}
          </div>
        ))}
      </div>
      <Tip color={meta.color}>{meta.analogy}</Tip>
    </Shell>
  );
}

/* ---------- 2. Boot walk ---------- */
type Scn = { post: boolean; ios: boolean; cfg: boolean; tftp: boolean };
type Outcome = "post" | "ios" | "nvram" | "tftp" | "none";
const pathOf = (s: Scn): { steps: number[]; out: Outcome } => {
  if (!s.post) return { steps: [1, 2, 3, 4], out: "post" };
  if (!s.ios) return { steps: [1, 2, 3, 5, 6], out: "ios" };
  if (s.cfg) return { steps: [1, 2, 3, 5, 7, 8], out: "nvram" };
  if (s.tftp) return { steps: [1, 2, 3, 5, 7, 8, 9, 10], out: "tftp" };
  return { steps: [1, 2, 3, 5, 7, 8, 9, 11], out: "none" };
};
const OUT: Record<Outcome, { color: string; title: string; text: string }> = {
  post: { color: C.RED, title: "✕ Stuck in ROMmon mode", text: "POST failed, so the device gets stuck in ROMmon mode." },
  ios: { color: C.RED, title: "✕ Stuck in ROMmon mode", text: "The IOS was not found in Flash or is corrupted, so the device gets stuck in ROMmon mode." },
  nvram: { color: C.GREEN, title: "✓ Booted with the startup configuration", text: "The startup configuration was found in NVRAM and loaded into RAM." },
  tftp: { color: C.GREEN, title: "✓ Booted with a configuration from TFTP", text: "A TFTP server responded with a configuration. It was loaded into RAM and became the running configuration." },
  none: { color: C.ORANGE, title: "Initial configuration mode", text: "No TFTP server responded, so the router enters initial configuration mode with no configuration." },
};
const SCN_PRESETS: { label: string; s: Scn }[] = [
  { label: "Normal boot", s: { post: true, ios: true, cfg: true, tftp: true } },
  { label: "POST fails", s: { post: false, ios: true, cfg: true, tftp: true } },
  { label: "IOS missing", s: { post: true, ios: false, cfg: true, tftp: true } },
  { label: "TFTP saves the day", s: { post: true, ios: true, cfg: false, tftp: true } },
  { label: "Nothing found", s: { post: true, ios: true, cfg: false, tftp: false } },
];
const ramText = (ids: number[], out: Outcome): string => {
  const has = (n: number): boolean => ids.includes(n);
  if (has(11)) return "IOS, no config";
  if (has(10) || (out === "nvram" && has(8))) return "IOS + running-config";
  if (has(7)) return "IOS";
  return "empty";
};

const Choice = ({ label, okText, badText, ok, set, reached }: { label: string; okText: string; badText: string; ok: boolean; set: (v: boolean) => void; reached: boolean }) => (
  <div className="rounded-lg border bg-background p-3" style={{ opacity: reached ? 1 : 0.5 }}>
    <p className="text-[11px] text-muted-foreground">{label}{reached ? "" : " (not reached)"}</p>
    <div className="mt-2 flex flex-wrap gap-2">
      {[true, false].map((v) => {
        const col = v ? C.GREEN : C.RED;
        const on = ok === v;
        return (
          <button key={String(v)} disabled={!reached} onClick={() => set(v)} className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
            style={on ? { background: col, borderColor: col, color: "#fff" } : { borderColor: `${col}66`, color: col }}>
            {v ? okText : badText}
          </button>
        );
      })}
    </div>
  </div>
);

export function BootWalk() {
  const [scn, setScn] = useState<Scn>({ post: true, ios: true, cfg: false, tftp: true });
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const path = pathOf(scn);
  const N = path.steps.length;
  useEffect(() => {
    if (!playing) return undefined;
    if (step >= N) { setPlaying(false); return undefined; }
    const t = setTimeout(() => setStep((x) => x + 1), 4500);
    return () => clearTimeout(t);
  }, [playing, step, N]);
  const change = (patch: Partial<Scn>) => { setScn({ ...scn, ...patch }); setStep(0); setPlaying(false); };
  const ids = path.steps.slice(0, step);
  const has = (n: number): boolean => ids.includes(n);
  const cur: BootStep | null = step > 0 ? STEP_BY(path.steps[step - 1]) : null;
  const done = step >= N;
  const lit = new Set<NodeId>(), bad = new Set<NodeId>(), act = new Set<NodeId>();
  ids.map(STEP_BY).forEach((s) => {
    s.chips.forEach((m) => { lit.add(m.a); lit.add(m.b); });
    if (s.ring) lit.add(s.ring);
    (s.bad ?? []).forEach((b) => bad.add(b));
  });
  if (cur) {
    cur.chips.forEach((m) => { act.add(m.a); act.add(m.b); });
    if (cur.ring) act.add(cur.ring);
  }
  const strokeOf = (id: NodeId): string => (bad.has(id) ? C.RED : act.has(id) ? C.AMBER : lit.has(id) ? C.GREEN : GRAY);
  const romT = has(4) || has(6) ? { t: "stuck in ROMmon", c: C.RED } : has(5) ? { t: "POST passed", c: C.GREEN } : has(3) ? { t: "POST running", c: C.AMBER } : has(2) ? { t: "bootstrap loaded", c: C.PURPLE } : null;
  const sub = (id: NodeId): string | undefined => {
    if (id === "flash" && has(6)) return "IOS missing or corrupt";
    if (id === "nvram" && has(9)) return "no startup-config";
    if (id === "tftp" && has(9)) return "255.255.255.255";
    return undefined;
  };
  const reachedIos = scn.post, reachedCfg = scn.post && scn.ios, reachedTftp = scn.post && scn.ios && !scn.cfg;
  const out = OUT[path.out];
  return (
    <Shell title="Walk the boot path" desc="Decide what passes or fails. Then step through exactly what the device does (example scenarios).">
      <div className="flex flex-wrap gap-2">
        {SCN_PRESETS.map((p) => <Button key={p.label} size="sm" variant="outline" onClick={() => change(p.s)}>{p.label}</Button>)}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Choice label="Step 3: POST" okText="POST succeeds" badText="POST fails" ok={scn.post} set={(v) => change({ post: v })} reached />
        <Choice label="Step 5: IOS in Flash" okText="IOS found" badText="Missing or corrupted" ok={scn.ios} set={(v) => change({ ios: v })} reached={reachedIos} />
        <Choice label="Step 8: startup config in NVRAM" okText="Config found" badText="Not found" ok={scn.cfg} set={(v) => change({ cfg: v })} reached={reachedCfg} />
        <Choice label="Step 9: TFTP server" okText="Server responds" badText="No response" ok={scn.tftp} set={(v) => change({ tftp: v })} reached={reachedTftp} />
      </div>
      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 290" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="Boot path across power, ROM, Flash, RAM, NVRAM and a TFTP server">
          <Links on={(a, b) => lit.has(a) && lit.has(b) && !bad.has(a) && !bad.has(b)} color={C.GREEN} />
          {NODE_IDS.map((id) => <Node key={id} p={NODES[id].p} e={NODES[id].e} l={NODES[id].l} stroke={strokeOf(id)} sub={sub(id)} />)}
          {romT && <text key={`rt-${romT.t}`} x={190} y={22} textAnchor="middle" fontSize={10} fontWeight={700} fontFamily={mono} fill={romT.c} className="cb-fade">{romT.t}</text>}
          <text x={480} y={22} textAnchor="middle" fontSize={10} fontFamily={mono} className="fill-foreground">RAM: {ramText(ids, path.out)}</text>
          {cur && cur.ring && <Ring key={`ring-${step}-${path.out}`} p={NODES[cur.ring].p} color={ringColor(cur.kind)} />}
          {cur && cur.chips.map((m, i) => (
            <Chip key={`${path.out}-${step}-${i}`} a={NODES[m.a].p} b={NODES[m.b].p} label={m.label} color={m.color} dur={2.2 * SLOW} delay={0} />
          ))}
        </svg>
      </div>
      <p className="text-[11px] text-muted-foreground">Steps on this path: <span className="font-mono">{path.steps.join(" → ")}</span></p>
      <div className="flex flex-wrap gap-2">
        {path.steps.map((n, i) => (
          <span key={`${path.out}-${n}`} className="rounded-full border px-3 py-1 text-[11px] font-medium"
            style={step === i + 1 ? { background: C.AMBER, borderColor: C.AMBER, color: "#fff" } : step > i + 1 ? { background: `${kc(STEP_BY(n).kind)}18`, borderColor: `${kc(STEP_BY(n).kind)}66`, color: kc(STEP_BY(n).kind) } : { borderColor: "transparent" }}>
            {n}. {STEP_BY(n).title}
          </span>
        ))}
      </div>
      <div key={`${step}-${path.out}`} className="cb-fade rounded-xl border bg-background p-4" style={{ borderColor: `${cur ? ringColor(cur.kind) : C.AMBER}88` }}>
        <p className="text-sm font-semibold" style={{ color: cur ? ringColor(cur.kind) : C.AMBER }}>{cur ? `Step ${cur.n}: ${cur.title}` : "Not started"}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{cur ? cur.text : "Press start to watch the device boot on this path."}</p>
        {cur && <p className="mt-1 text-xs leading-5 text-muted-foreground">💬 {cur.simple}</p>}
        {cur && <p className="mt-2 text-[11px] text-muted-foreground">Move {step} of {N} on this path.</p>}
      </div>
      {done && <Status key={`out-${path.out}`} color={out.color} title={out.title}>{out.text}</Status>}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={step === 0} onClick={() => { setPlaying(false); setStep(step - 1); }}>Back</Button>
        <Button size="sm" onClick={() => { setPlaying(false); setStep(done ? 1 : step + 1); }}>{step === 0 ? "Start" : done ? "Replay" : "Next step"}</Button>
        <Button size="sm" variant="outline" onClick={() => { if (!playing && done) setStep(0); setPlaying(!playing); }}>{playing ? "Pause" : "Auto-play"}</Button>
        <Button size="sm" variant="outline" onClick={() => { setPlaying(false); setStep(0); }}>Reset</Button>
      </div>
      <Tip color={C.AMBER}>Each problem has its own result: POST or IOS trouble ends in ROMmon, a missing startup config leads to a TFTP request, and no TFTP reply means no configuration.</Tip>
    </Shell>
  );
}

/* ---------- 3. Build the normal path ---------- */
const HAPPY: number[] = [1, 2, 3, 5, 7, 8];
const MIXED: number[] = [7, 2, 8, 1, 5, 3];

export function BuildPath() {
  const [placed, setPlaced] = useState<number[]>([]);
  const [bad, setBad] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const next: number | undefined = HAPPY[placed.length];
  const done = placed.length === HAPPY.length;
  const choose = (n: number) => {
    if (n === next) { setPlaced([...placed, n]); setBad(null); }
    else { setBad(n); setTries(tries + 1); }
  };
  const msg = done
    ? "✓ That is the normal boot order. Steps 4, 6, 9, 10 and 11 only happen when something fails or is missing."
    : bad !== null
      ? `Not yet. "${STEP_BY(bad).title}" does not come next. Try another one.`
      : placed.length === 0 ? "Tap what the device does first when it is switched on." : "Good. Now tap what comes next.";
  const color = done ? C.GREEN : bad !== null ? C.RED : C.AMBER;
  return (
    <Shell title="Build the normal boot order" desc="Put the steps of a boot where nothing fails in the right order.">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {HAPPY.map((_, i) => {
          const n: number | undefined = placed[i];
          const isNext = i === placed.length;
          return (
            <div key={`slot-${i}-${n ?? "x"}`} className={`rounded-lg border-2 px-3 py-2 text-xs font-medium ${n !== undefined ? "cb-pop" : ""}`}
              style={{ borderColor: n !== undefined ? C.GREEN : isNext && !done ? C.AMBER : `${GRAY}66`, background: n !== undefined ? `${C.GREEN}10` : undefined, color: n !== undefined ? C.GREEN : undefined }}>
              {i + 1}. {n !== undefined ? `✓ ${STEP_BY(n).title}` : isNext && !done ? "Next step goes here" : "·"}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        {MIXED.filter((n) => !placed.includes(n)).map((n) => (
          <button key={`${n}-${bad === n ? tries : 0}`} onClick={() => choose(n)} className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${bad === n ? "cb-shake" : ""}`}
            style={bad === n ? { background: `${C.RED}18`, borderColor: C.RED, color: C.RED } : { borderColor: `${C.AMBER}66`, color: C.AMBER }}>
            {STEP_BY(n).title}
          </button>
        ))}
        {done && <span className="text-xs text-muted-foreground">All placed.</span>}
      </div>
      <Status key={`${placed.length}-${bad}-${tries}`} color={color} title={done ? "✓ Complete" : `${placed.length} of ${HAPPY.length} placed`}>{msg}</Status>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={placed.length === 0} onClick={() => { setPlaced(placed.slice(0, -1)); setBad(null); }}>Undo</Button>
        <Button size="sm" variant="outline" onClick={() => { setPlaced(HAPPY); setBad(null); }}>Show answer</Button>
        <Button size="sm" variant="outline" onClick={() => { setPlaced([]); setBad(null); }}>Reset</Button>
      </div>
      <Tip color={C.AMBER}>Normal order: power on, bootstrap, POST, IOS from Flash, IOS into RAM, then the startup configuration.</Tip>
    </Shell>
  );
}

/* ---------- 4. Quick reference ---------- */
type Fail = { id: string; problem: string; step: number; result: string; color: string };
const FAILS: Fail[] = [
  { id: "post", problem: "POST fails", step: 4, result: "The device gets stuck in ROMmon mode", color: C.RED },
  { id: "ios", problem: "IOS not found or corrupted", step: 6, result: "The device gets stuck in ROMmon mode", color: C.RED },
  { id: "cfg", problem: "Startup configuration cannot be found", step: 9, result: "TFTP request sent as a broadcast to 255.255.255.255", color: C.ORANGE },
  { id: "tftp", problem: "No TFTP server responds", step: 11, result: "Initial configuration mode (no configuration)", color: C.ORANGE },
];

export function BootReference() {
  const [ph, setPh] = useState<Phase>("power");
  const meta = PH_BY(ph);
  return (
    <Shell title="Quick reference" desc="All 11 steps and the four failure cases. Tap a phase to highlight its rows." badge="Reference">
      <PhasePills sel={ph} set={setPh} />
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[560px] text-left text-xs leading-5">
          <thead className="bg-muted/50">
            <tr><th className="px-3 py-2">Step</th><th className="px-3 py-2">Phase</th><th className="px-3 py-2">What happens</th><th className="px-3 py-2">Result</th></tr>
          </thead>
          <tbody>
            {STEPS.map((s) => {
              const on = s.phase === ph;
              const pm = PH_BY(s.phase);
              return (
                <tr key={s.n} className="border-t" style={on ? { background: `${meta.color}18` } : undefined}>
                  <td className="px-3 py-2 font-mono font-semibold" style={{ color: pm.color }}>{s.n}</td>
                  <td className="px-3 py-2" style={{ color: pm.color }}>{pm.label}</td>
                  <td className="px-3 py-2" style={{ fontWeight: on ? 700 : 400 }}>{s.text}</td>
                  <td className="px-3 py-2 font-medium" style={{ color: kc(s.kind) }}>{RESULT[s.kind]}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm font-semibold" style={{ color: C.RED }}>When things go wrong</p>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[520px] text-left text-xs leading-5">
          <thead className="bg-muted/50">
            <tr><th className="px-3 py-2">Problem</th><th className="px-3 py-2">Step</th><th className="px-3 py-2">What the device does</th></tr>
          </thead>
          <tbody>
            {FAILS.map((f) => (
              <tr key={f.id} className="border-t">
                <td className="px-3 py-2 font-semibold" style={{ color: f.color }}>{f.problem}</td>
                <td className="px-3 py-2 font-mono">{f.step}</td>
                <td className="px-3 py-2">{f.result}</td>
              </tr>
            ))}
            <tr className="border-t">
              <td className="px-3 py-2 font-semibold" style={{ color: C.GREEN }}>A TFTP server responds with a configuration</td>
              <td className="px-3 py-2 font-mono">10</td>
              <td className="px-3 py-2">It is loaded into RAM and becomes the running configuration</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Tip color={C.AMBER}>Rule to remember: POST first, then the IOS from Flash into RAM, then the configuration. Failures end in ROMmon, a TFTP request or no configuration.</Tip>
    </Shell>
  );
}

/* ---------- Main ---------- */
export function CiscoBootSequence() {
  return (
    <div>
      <style>{`
@keyframes cb-move { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 90% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x1), var(--y1)); } }
@keyframes cb-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
@keyframes cb-dash { to { stroke-dashoffset: -26; } }
@keyframes cb-pop  { 0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: scale(1); } }
@keyframes cb-ring { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.35); } }
@keyframes cb-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.cb-pkt  { animation: cb-move 2s linear infinite both; }
.cb-fade { animation: cb-fade ${0.5 * SLOW}s ease-out both; }
.cb-dash { animation: cb-dash ${1.2 * SLOW}s linear infinite; }
.cb-pop  { animation: cb-pop ${0.4 * SLOW}s ease-out both; transform-box: fill-box; transform-origin: center; }
.cb-ring { animation: cb-ring ${1.6 * SLOW}s ease-out infinite; }
.cb-shake { animation: cb-shake .4s ease-in-out; }
@media (prefers-reduced-motion: reduce) { .cb-pkt, .cb-fade, .cb-dash, .cb-pop, .cb-ring, .cb-shake { animation: none; opacity: 1; } .cb-pkt { transform: translate(var(--x1), var(--y1)); } }
`}</style>
      <p className="text-xs leading-5 text-muted-foreground">On power-up, a Cisco device runs a hardware self-test, loads the IOS from Flash, then loads its configuration. If the configuration is missing, it falls back to a TFTP request or an unconfigured state.</p>
      <BootExplorer />
      <BootWalk />
      <BuildPath />
      <BootReference />
    </div>
  );
}

export default CiscoBootSequence;