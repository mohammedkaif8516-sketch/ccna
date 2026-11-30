"use client";

import { useState, useEffect, type CSSProperties, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * RouterMemoryTypes
 * 1. MemoryExplorer: pick ROM, RAM, NVRAM or Flash, see what it holds and watch it inside the device.
 * 2. BootSequence: step through power on, from ROM to Flash to NVRAM to RAM.
 * 3. ConfigLab: change the running config, then reload with or without saving to NVRAM.
 * 4. MemoryMatch: tap-to-place activity that puts each content in the right memory.
 * 5. MemoryReference: quick reference table of the four memory types.
 * Rule to remember: ROM holds the bootstrap, Flash holds the IOS, NVRAM holds the startup-config and RAM holds the running-config.
 */

const SLOW = 1.4; // animation slow-down factor (1 = fast, higher = slower)
const C = { BLUE: "#1971c2", GREEN: "#2f9e44", AMBER: "#f08c00", ORANGE: "#e8590c", PURPLE: "#9c36b5", PINK: "#d6336c", TEAL: "#0c8599", RED: "#c92a2a", LBLUE: "#1c7ed6" };
const mono = "ui-monospace, monospace";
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
    <g className="rm-pkt" style={{ "--x0": `${x0}px`, "--y0": `${y0}px`, "--x1": `${x1}px`, "--y1": `${y1}px`, animationDuration: `${dur}s`, animationDelay: `${delay}s` } as CSSProperties}>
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
      {sub && <text x={p.x} y={p.y + 60} textAnchor="middle" fontSize={10} fill="#868e96">{sub}</text>}
    </g>
  );
}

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

const Pills = <T extends string>({ items, sel, set, color }: { items: { id: T; label: string }[]; sel: string; set: (v: T) => void; color: string }) => (
  <div className="flex flex-wrap gap-2">
    {items.map((x) => (
      <button key={x.id} onClick={() => set(x.id)} className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
        style={sel === x.id ? { background: color, borderColor: color, color: "#fff" } : { borderColor: `${color}66`, color }}>
        {x.label}
      </button>
    ))}
  </div>
);

const Status = ({ k, color, title, children }: { k: string; color: string; title: string; children: ReactNode }) => (
  <div key={k} className="rm-fade rounded-xl border-2 bg-background p-4 text-xs leading-5" style={{ borderColor: color }}>
    <p className="text-sm font-semibold" style={{ color }}>{title}</p>
    <p className="mt-1 text-muted-foreground">{children}</p>
  </div>
);

/* ---------- Memory data ---------- */
type MemId = "ROM" | "RAM" | "NVRAM" | "FLASH";
type Mem = {
  id: MemId;
  full: string;
  color: string;
  emoji: string;
  contents: string;
  short: string;
  keeps: boolean;
  notes: { fact: string; simple: string }[];
  analogy: string;
  examples: string[];
};
const MEMS: Mem[] = [
  {
    id: "ROM", full: "Read Only Memory", color: C.RED, emoji: "🧱", contents: "Bootstrap program / ROM Monitor (ROMMON)", short: "Holds the first program that runs at power on.", keeps: true,
    notes: [
      { fact: "ROM stands for Read Only Memory.", simple: "The device can read it, but it is not meant to be changed day to day." },
      { fact: "It contains the bootstrap program, also called the ROM Monitor (ROMMON).", simple: "This small program wakes the device up when you switch it on." },
    ],
    analogy: "ROM is like the starter motor in a car. It gets everything going, then steps aside.",
    examples: ["Bootstrap program", "ROMMON"],
  },
  {
    id: "RAM", full: "Random Access Memory", color: C.AMBER, emoji: "⚡", contents: "Running-Config, the currently running configuration", short: "Holds the live settings the device is using right now.", keeps: false,
    notes: [
      { fact: "RAM stands for Random Access Memory.", simple: "It is the working memory of the device." },
      { fact: "It contains the Running-Config, which is the currently running configuration.", simple: "Every change you type goes here first and takes effect at once." },
    ],
    analogy: "RAM is like a whiteboard. It shows what is happening now, and it is wiped when the power goes off.",
    examples: ["Running-Config"],
  },
  {
    id: "NVRAM", full: "Non-Volatile RAM", color: C.GREEN, emoji: "💾", contents: "Startup-Config, the saved configuration of the device", short: "Holds the saved settings the device loads at start.", keeps: true,
    notes: [
      { fact: "NVRAM stands for Non-Volatile RAM.", simple: "Non-volatile means it keeps its data even when the power is off." },
      { fact: "It contains the Startup-Config, which is the saved configuration of the device.", simple: "This is the copy of your settings that the device remembers." },
    ],
    analogy: "NVRAM is like a notebook. What you write stays there after you close it.",
    examples: ["Startup-Config"],
  },
  {
    id: "FLASH", full: "Flash", color: C.BLUE, emoji: "🧩", contents: "Cisco IOS (Internetwork Operating System), the operating system", short: "Holds the operating system of the device.", keeps: true,
    notes: [
      { fact: "Flash holds the Cisco IOS.", simple: "IOS is the software that runs the router or switch." },
      { fact: "IOS stands for Internetwork Operating System. It is the operating system.", simple: "It is to a router what Windows is to a PC." },
    ],
    analogy: "Flash is like the hard drive that stores the operating system of a laptop.",
    examples: ["Cisco IOS"],
  },
];
const MEM_ITEMS: { id: MemId; label: string }[] = MEMS.map((m) => ({ id: m.id, label: `${m.emoji} ${m.id === "FLASH" ? "Flash" : m.id}` }));
const MEM_BY_ID = (id: MemId): Mem => MEMS.find((m) => m.id === id) ?? MEMS[0];
const MEM_NAME = (id: MemId): string => (id === "FLASH" ? "Flash" : id);

/* ---------- 1. Memory explorer ---------- */
const DEV_Y: Record<MemId, number> = { ROM: 36, RAM: 86, NVRAM: 136, FLASH: 186 };

export function MemoryExplorer() {
  const [sel, setSel] = useState<MemId>("ROM");
  const [open, setOpen] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const m = MEM_BY_ID(sel);
  const dur = 2.4 * SLOW;
  const pick = (id: MemId) => { setSel(id); setOpen(null); };
  const cpu: P = { x: 110, y: 110 };
  const to: P = { x: 330, y: DEV_Y[sel] + 18 };
  return (
    <Shell title="Meet the four memories" desc="Pick a memory to see what it holds inside the device.">
      <Pills items={MEM_ITEMS} sel={sel} set={pick} color={m.color} />
      <div className={`overflow-x-auto rounded-xl border bg-background p-3 ${paused ? "[&_*]:[animation-play-state:paused]" : ""}`}>
        <svg viewBox="0 0 600 230" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label={`Inside a Cisco device, ${MEM_NAME(sel)} holds ${m.contents}`}>
          <line key={`ln-${sel}`} x1={138} y1={110} x2={330} y2={to.y} stroke={m.color} strokeWidth={2} strokeDasharray="7 6" className="rm-dash" />
          <Node p={cpu} e="🔀" l="Router or switch" stroke={m.color} />
          {MEMS.map((x) => (
            <g key={x.id} style={{ opacity: sel === x.id ? 1 : 0.45, transition: "opacity .4s" }}>
              <rect x={330} y={DEV_Y[x.id]} width={250} height={36} rx={10} className="fill-background" stroke={x.color} strokeWidth={sel === x.id ? 3 : 1.5} />
              <text x={344} y={DEV_Y[x.id] + 23} fontSize={15}>{x.emoji}</text>
              <text x={368} y={DEV_Y[x.id] + 23} fontSize={12} fontWeight={700} fontFamily={mono} fill={x.color}>{MEM_NAME(x.id)}</text>
              <text x={430} y={DEV_Y[x.id] + 23} fontSize={11} className="fill-foreground">{x.id === "ROM" ? "ROMMON" : x.id === "RAM" ? "Running-Config" : x.id === "NVRAM" ? "Startup-Config" : "Cisco IOS"}</text>
            </g>
          ))}
          <Chip key={`c-${sel}`} a={cpu} b={{ x: 330, y: to.y }} r={0} label={sel === "ROM" ? "ROMMON" : sel === "RAM" ? "running" : sel === "NVRAM" ? "startup" : "IOS"} color={m.color} dur={dur} delay={0} />
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => setPaused(!paused)}>{paused ? "Resume animation" : "Pause animation"}</Button>
        <div className="flex flex-wrap gap-2">{m.examples.map((x) => <Badge key={x} variant="secondary">{x}</Badge>)}</div>
      </div>
      <div key={sel} className="rm-fade rounded-xl border bg-background p-4" style={{ borderColor: `${m.color}88` }}>
        <p className="text-sm font-semibold" style={{ color: m.color }}>{MEM_NAME(sel)} ({m.full})</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">Contents: {m.contents}.</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{m.short}</p>
      </div>
      <div className="flex flex-col gap-2">
        {m.notes.map((n, i) => (
          <div key={`${sel}-${i}`} className="rounded-lg border bg-background" style={open === i ? { borderColor: m.color, background: `${m.color}10` } : undefined}>
            <button onClick={() => setOpen(open === i ? null : i)} className="w-full px-3 py-2 text-left text-xs font-medium leading-5" aria-expanded={open === i}>
              {open === i ? "▾" : "▸"} {n.fact}
            </button>
            {open === i && <p className="rm-fade px-3 pb-3 text-xs leading-5 text-muted-foreground">💬 {n.simple}</p>}
          </div>
        ))}
      </div>
      <Tip color={m.color}>{m.analogy}</Tip>
    </Shell>
  );
}

/* ---------- 2. Boot sequence ---------- */
type BStep = { title: string; text: string; from: MemId | null; to: MemId | null; chip: string; color: string };
const BOOT: BStep[] = [
  { title: "Power on", text: "The device is switched on. The bootstrap program in ROM runs first.", from: null, to: "ROM", chip: "bootstrap", color: C.RED },
  { title: "Load the IOS", text: "The bootstrap program finds the Cisco IOS in Flash and loads it into RAM.", from: "FLASH", to: "RAM", chip: "Cisco IOS", color: C.BLUE },
  { title: "Find the saved config", text: "The device looks in NVRAM for the Startup-Config, the saved configuration.", from: "NVRAM", to: null, chip: "startup", color: C.GREEN },
  { title: "Copy it to RAM", text: "The Startup-Config is copied into RAM. There it becomes the Running-Config.", from: "NVRAM", to: "RAM", chip: "config", color: C.AMBER },
];
const BY: Record<MemId, number> = { ROM: 30, RAM: 30, NVRAM: 150, FLASH: 150 };
const BX: Record<MemId, number> = { ROM: 120, RAM: 480, NVRAM: 120, FLASH: 480 };
const BP = (id: MemId): P => ({ x: BX[id], y: BY[id] });

export function BootSequence() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const N = BOOT.length;
  useEffect(() => {
    if (!playing) return undefined;
    if (step >= N) { setPlaying(false); return undefined; }
    const t = setTimeout(() => setStep((x) => x + 1), 4500);
    return () => clearTimeout(t);
  }, [playing, step, N]);
  const cur = step > 0 ? BOOT[step - 1] : null;
  const done = step >= N;
  const lit: Record<MemId, boolean> = {
    ROM: step >= 1,
    FLASH: step >= 2,
    NVRAM: step >= 3,
    RAM: step >= 2,
  };
  const ramNote = step >= 4 ? "Running-Config" : step >= 2 ? "Cisco IOS" : "empty";
  return (
    <Shell title="What happens at power on" desc="Follow the memories in order as the device starts up.">
      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 240" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="Boot order across ROM, Flash, NVRAM and RAM">
          <line x1={148} y1={30} x2={452} y2={30} stroke="#868e96" strokeWidth={1.5} strokeDasharray="7 6" className="rm-dash" />
          <line x1={148} y1={150} x2={452} y2={150} stroke="#868e96" strokeWidth={1.5} strokeDasharray="7 6" className="rm-dash" />
          <line x1={480} y1={62} x2={480} y2={118} stroke="#868e96" strokeWidth={1.5} strokeDasharray="7 6" className="rm-dash" />
          {MEMS.map((x) => (
            <Node key={x.id} p={BP(x.id)} e={x.emoji} l={MEM_NAME(x.id)} stroke={lit[x.id] ? x.color : "#868e96"} sub={x.id === "RAM" ? ramNote : undefined} />
          ))}
          {cur && cur.from && cur.to && (
            <Chip key={`b-${step}`} a={BP(cur.from)} b={BP(cur.to)} label={cur.chip} color={cur.color} dur={2.4 * SLOW} delay={0} />
          )}
          {cur && !cur.from && cur.to && (
            <Chip key={`b-${step}`} a={{ x: 40, y: BY[cur.to] }} b={BP(cur.to)} r={0} label={cur.chip} color={cur.color} dur={2.4 * SLOW} delay={0} />
          )}
          {cur && cur.from && !cur.to && (
            <Chip key={`b-${step}`} a={{ x: BX[cur.from] - 20, y: BY[cur.from] - 40 }} b={{ x: BX[cur.from] + 20, y: BY[cur.from] - 40 }} r={0} label={cur.chip} color={cur.color} dur={2.4 * SLOW} delay={0} />
          )}
          {done && <text key="ok" x={300} y={232} textAnchor="middle" fontSize={12} fontWeight={700} fill={C.GREEN} className="rm-fade">✓ device is up with its saved settings</text>}
        </svg>
      </div>
      <div className="flex flex-wrap gap-2">
        {BOOT.map((x, i) => (
          <span key={x.title} className="rounded-full border px-3 py-1 text-[11px] font-medium"
            style={step === i + 1 ? { background: C.AMBER, borderColor: C.AMBER, color: "#fff" } : step > i + 1 ? { background: `${C.GREEN}18`, borderColor: `${C.GREEN}66`, color: C.GREEN } : { borderColor: "transparent" }}>
            {i + 1}. {x.title}
          </span>
        ))}
      </div>
      <div key={step} className="rm-fade rounded-xl border bg-background p-4" style={{ borderColor: `${C.AMBER}88` }}>
        <p className="text-sm font-semibold" style={{ color: C.AMBER }}>{cur ? `Step ${step} of ${N}: ${cur.title}` : "Not started"}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{cur ? cur.text : "Press start to watch the device boot."}</p>
        <p className="mt-2 text-[11px] text-muted-foreground">Example boot order. The notes list what each memory holds.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={step === 0} onClick={() => { setPlaying(false); setStep(step - 1); }}>Back</Button>
        <Button size="sm" onClick={() => { setPlaying(false); setStep(done ? 1 : step + 1); }}>{step === 0 ? "Start" : done ? "Replay" : "Next step"}</Button>
        <Button size="sm" variant="outline" onClick={() => { if (!playing && done) setStep(0); setPlaying(!playing); }}>{playing ? "Pause" : "Auto-play"}</Button>
        <Button size="sm" variant="outline" onClick={() => { setPlaying(false); setStep(0); }}>Reset</Button>
      </div>
      <Tip color={C.AMBER}>ROM starts the device, Flash supplies the IOS, NVRAM supplies the saved config and RAM runs it all.</Tip>
    </Shell>
  );
}

/* ---------- 3. Config lab ---------- */
type Cfg = { running: string; startup: string };
const START_CFG = "hostname R1";
const NEW_CFG = "hostname Core-R1";

export function ConfigLab() {
  const [cfg, setCfg] = useState<Cfg>({ running: START_CFG, startup: START_CFG });
  const [booted, setBooted] = useState(true);
  const [log, setLog] = useState("The device is running. Running-Config and Startup-Config match (example values).");
  const [bad, setBad] = useState(false);
  const same = cfg.running === cfg.startup;
  const change = () => { setCfg({ ...cfg, running: NEW_CFG }); setBooted(true); setBad(false); setLog("You changed the config. The change lives in RAM only, in the Running-Config."); };
  const save = () => {
    if (!booted) return;
    setCfg({ ...cfg, startup: cfg.running }); setBad(false);
    setLog("You saved. The Running-Config was copied to NVRAM and is now the Startup-Config.");
  };
  const off = () => { setBooted(false); setBad(!same); setLog(same ? "Power is off. RAM is cleared, but NVRAM kept the same config, so nothing is lost." : "Power is off. RAM is cleared, so the unsaved change is gone."); };
  const on = () => {
    if (booted) return;
    setCfg({ running: cfg.startup, startup: cfg.startup }); setBooted(true); setBad(false);
    setLog(`Power is on. The Startup-Config from NVRAM is loaded into RAM as the Running-Config: ${cfg.startup}.`);
  };
  const reset = () => { setCfg({ running: START_CFG, startup: START_CFG }); setBooted(true); setBad(false); setLog("Lab reset. Running-Config and Startup-Config match (example values)."); };
  const k = `${cfg.running}-${cfg.startup}-${booted}-${bad}`;
  const ram = booted ? cfg.running : "empty";
  return (
    <Shell title="Running-Config and Startup-Config lab" desc="Change the config, save it or not, then switch the power off and on (example values).">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border-2 bg-background p-4 transition-colors" style={{ borderColor: booted ? C.AMBER : `${C.AMBER}44` }}>
          <p className="text-sm font-semibold" style={{ color: C.AMBER }}>⚡ RAM: Running-Config</p>
          <p key={`r-${ram}`} className="rm-fade mt-2 rounded-lg border px-3 py-2 font-mono text-xs" style={{ borderColor: `${C.AMBER}66`, background: `${C.AMBER}10` }}>{ram}</p>
          <p className="mt-2 text-[11px] text-muted-foreground">Lost when power is off.</p>
        </div>
        <div className="rounded-xl border-2 bg-background p-4" style={{ borderColor: C.GREEN }}>
          <p className="text-sm font-semibold" style={{ color: C.GREEN }}>💾 NVRAM: Startup-Config</p>
          <p key={`s-${cfg.startup}`} className="rm-fade mt-2 rounded-lg border px-3 py-2 font-mono text-xs" style={{ borderColor: `${C.GREEN}66`, background: `${C.GREEN}10` }}>{cfg.startup}</p>
          <p className="mt-2 text-[11px] text-muted-foreground">Kept when power is off.</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={change} disabled={!booted || cfg.running === NEW_CFG}>Change the config</Button>
        <Button size="sm" variant="outline" onClick={save} disabled={!booted || same}>Save to NVRAM</Button>
        <Button size="sm" variant="outline" onClick={off} disabled={!booted}>Power off</Button>
        <Button size="sm" variant="outline" onClick={on} disabled={booted}>Power on</Button>
        <Button size="sm" variant="outline" onClick={reset}>Reset the lab</Button>
      </div>
      <Status k={k} color={bad ? C.RED : C.GREEN} title={bad ? "✕ Unsaved change lost" : booted && !same ? "Unsaved change in RAM" : "✓ Config is safe"}>{log}</Status>
      <Tip color={C.GREEN}>RAM is the live copy and NVRAM is the saved copy. Save the running config or it will not survive a power off.</Tip>
    </Shell>
  );
}

/* ---------- 4. Memory match ---------- */
type Item = { id: string; label: string; mem: MemId };
const ITEMS: Item[] = [
  { id: "boot", label: "Bootstrap program / ROMMON", mem: "ROM" },
  { id: "run", label: "Running-Config", mem: "RAM" },
  { id: "start", label: "Startup-Config", mem: "NVRAM" },
  { id: "ios", label: "Cisco IOS", mem: "FLASH" },
];

export function MemoryMatch() {
  const [pick, setPick] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Record<string, boolean>>({});
  const [wrong, setWrong] = useState<string | null>(null);
  const [msg, setMsg] = useState("Tap a content item, then tap the memory that holds it.");
  const count = ITEMS.filter((i) => placed[i.id]).length;
  const choose = (id: string) => { if (placed[id]) return; setPick(id); setWrong(null); const it = ITEMS.find((i) => i.id === id); setMsg(it ? `Where is "${it.label}" stored?` : ""); };
  const place = (mem: MemId) => {
    const it = ITEMS.find((i) => i.id === pick);
    if (!it) { setMsg("First tap a content item."); return; }
    if (it.mem === mem) { setPlaced({ ...placed, [it.id]: true }); setPick(null); setWrong(null); setMsg(`Correct. ${it.label} is stored in ${MEM_NAME(mem)}.`); }
    else { setWrong(mem); setMsg(`Not quite. ${it.label} is not stored in ${MEM_NAME(mem)}. Try another memory.`); }
  };
  const showAll = () => { const all: Record<string, boolean> = {}; ITEMS.forEach((i) => { all[i.id] = true; }); setPlaced(all); setPick(null); setWrong(null); setMsg("Here is the full answer."); };
  const reset = () => { setPlaced({}); setPick(null); setWrong(null); setMsg("Tap a content item, then tap the memory that holds it."); };
  const k = `${pick}-${wrong}-${count}`;
  return (
    <Shell title="Match the content" desc="Put each piece of content into the memory that holds it.">
      <div className="flex flex-wrap gap-2">
        {ITEMS.map((i) => (
          <button key={i.id} onClick={() => choose(i.id)} disabled={!!placed[i.id]} className="rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-40"
            style={pick === i.id ? { background: C.AMBER, borderColor: C.AMBER, color: "#fff" } : { borderColor: `${C.AMBER}66`, color: C.AMBER }}>
            {i.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {MEMS.map((m) => {
          const filled = ITEMS.find((i) => i.mem === m.id && placed[i.id]);
          const isWrong = wrong === m.id;
          return (
            <button key={m.id} onClick={() => place(m.id)} className={`rounded-xl border-2 bg-background p-4 text-left transition-colors ${isWrong ? "rm-shake" : ""}`}
              style={{ borderColor: isWrong ? C.RED : filled ? C.GREEN : `${m.color}88`, background: filled ? `${C.GREEN}10` : isWrong ? `${C.RED}10` : undefined }}>
              <p className="text-sm font-semibold" style={{ color: m.color }}>{m.emoji} {MEM_NAME(m.id)}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{m.full}</p>
              {filled ? <p key={`f-${m.id}`} className="rm-pop mt-2 text-xs font-semibold" style={{ color: C.GREEN }}>✓ {filled.label}</p> : <p className="mt-2 text-xs text-muted-foreground">Empty</p>}
            </button>
          );
        })}
      </div>
      <Status k={k} color={wrong ? C.RED : count === ITEMS.length ? C.GREEN : C.AMBER} title={count === ITEMS.length ? "✓ All four placed" : `${count} of ${ITEMS.length} placed`}>{msg}</Status>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={showAll}>Show answer</Button>
        <Button size="sm" variant="outline" onClick={reset}>Reset</Button>
      </div>
      <Tip color={C.AMBER}>ROM: bootstrap. RAM: running-config. NVRAM: startup-config. Flash: IOS.</Tip>
    </Shell>
  );
}

/* ---------- 5. Quick reference ---------- */
export function MemoryReference() {
  const [sel, setSel] = useState<MemId>("ROM");
  const m = MEM_BY_ID(sel);
  return (
    <Shell title="Quick reference" desc="The memory table from the notes. Tap a pill to highlight a row." badge="Reference">
      <Pills items={MEM_ITEMS} sel={sel} set={setSel} color={m.color} />
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[520px] text-left text-xs leading-5">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-3 py-2">Memory</th>
              <th className="px-3 py-2">Contents</th>
              <th className="px-3 py-2">Keeps data when power is off</th>
            </tr>
          </thead>
          <tbody>
            {MEMS.map((x) => (
              <tr key={x.id} className="border-t" style={sel === x.id ? { background: `${x.color}18` } : undefined}>
                <td className="px-3 py-2 font-semibold" style={{ color: x.color }}>{MEM_NAME(x.id)} <span className="font-normal text-muted-foreground">({x.full})</span></td>
                <td className="px-3 py-2" style={{ fontWeight: sel === x.id ? 700 : 400 }}>{x.contents}</td>
                <td className="px-3 py-2" style={{ color: x.keeps ? C.GREEN : C.RED }}>{x.keeps ? "✓ Yes" : "✕ No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-muted-foreground">The last column is added to help you remember. RAM is wiped at power off, and the others keep their data.</p>
      <Tip color={C.AMBER}>Rule to remember: ROM holds the bootstrap, Flash holds the IOS, NVRAM holds the startup-config and RAM holds the running-config.</Tip>
    </Shell>
  );
}

/* ---------- Main ---------- */
export function RouterMemoryTypes() {
  return (
    <div>
      <style>{`
@keyframes rm-move { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 90% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x1), var(--y1)); } }
@keyframes rm-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
@keyframes rm-dash { to { stroke-dashoffset: -26; } }
@keyframes rm-pop  { 0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: scale(1); } }
@keyframes rm-ring { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.35); } }
@keyframes rm-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.rm-pkt  { animation: rm-move 2s linear infinite both; }
.rm-fade { animation: rm-fade ${0.5 * SLOW}s ease-out both; }
.rm-dash { animation: rm-dash ${1.2 * SLOW}s linear infinite; }
.rm-pop  { animation: rm-pop ${0.4 * SLOW}s ease-out both; transform-box: fill-box; transform-origin: center; }
.rm-ring { animation: rm-ring ${1.6 * SLOW}s ease-out infinite; }
.rm-shake { animation: rm-shake .4s ease-in-out; }
@media (prefers-reduced-motion: reduce) { .rm-pkt, .rm-fade, .rm-dash, .rm-pop, .rm-ring, .rm-shake { animation: none; opacity: 1; } .rm-pkt { transform: translate(var(--x1), var(--y1)); } }
`}</style>
      <p className="text-xs leading-5 text-muted-foreground">Cisco switches and routers have four types of memory, each holding a different piece of the device's configuration or software.</p>
      <MemoryExplorer />
      <BootSequence />
      <ConfigLab />
      <MemoryMatch />
      <MemoryReference />
    </div>
  );
}

export default RouterMemoryTypes;