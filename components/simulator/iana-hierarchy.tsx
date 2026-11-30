"use client";

import { useState, useEffect, type CSSProperties, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * IanaHierarchy
 *
 * Exported components:
 * 1. IanaRoleLab: what IANA coordinates (IP addresses, ASNs, protocol parameters) and delegates.
 * 2. AllocationFlowLab: step-by-step walkthrough of blocks flowing from IANA to RIRs, ISPs and customers.
 * 3. QuickCheckLab: the four levels side by side with block size bars and a quick reference table.
 *
 * Rule to remember: allocation flows top-down. IANA gives big blocks to RIRs, RIRs give smaller chunks to ISPs and organizations, ISPs give even smaller blocks to customers.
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

function Chip({ a, b, r = 28, label, color, dur, delay }: { a: P; b: P; r?: number; label: string; color: string; dur: number; delay: number }) {
  const [x0, y0, x1, y1] = edge(a, b, r);
  const w = label.length * 6.2 + 16;
  return (
    <g className="ia-pkt" style={{ "--x0": `${x0}px`, "--y0": `${y0}px`, "--x1": `${x1}px`, "--y1": `${y1}px`, animationDuration: `${dur}s`, animationDelay: `${delay}s` } as CSSProperties}>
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

type Fact = { text: string; simple: string };

function FactRows({ facts, color }: { facts: Fact[]; color: string }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="flex flex-col gap-2">
      {facts.map((f, i) => (
        <button key={f.text} onClick={() => setOpen(open === i ? null : i)} className="rounded-lg border px-3 py-2 text-left text-xs leading-5 transition-colors"
          style={{ borderColor: open === i ? color : `${color}66`, background: open === i ? `${color}10` : undefined }}>
          <span className="font-semibold" style={{ color }}>{f.text}</span>
          {open === i && <span className="ia-fade mt-1 block text-muted-foreground">💬 {f.simple}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------- Data ---------------------------------- */

// Section 1: what IANA does
type Job = "ip" | "asn" | "proto";
type JobInfo = { id: Job; label: string; e: string; short: string; title: string; text: string; example: string };
const JOBS: JobInfo[] = [
  { id: "ip", label: "IP addresses", e: "📍", short: "IP blocks", title: "Global IP address allocation", text: "IANA coordinates who gets which IP address blocks around the world.", example: "Example: 203.0.113.0 is a documentation address" },
  { id: "asn", label: "ASNs", e: "🆔", short: "ASNs", title: "Global ASN allocation", text: "IANA also coordinates ASN allocations. An ASN is a number that identifies a network run by one organization.", example: "Example: AS64496 is a documentation ASN" },
  { id: "proto", label: "Protocol parameters", e: "📋", short: "Parameters", title: "Protocol parameter allocation", text: "IANA coordinates the shared numbers and values that protocols use, so everyone agrees on them.", example: "Example: a protocol number or a port number" },
];
const JOB_NODES: { id: Job; x: number; y: number }[] = [
  { id: "ip", x: 110, y: 190 },
  { id: "asn", x: 300, y: 190 },
  { id: "proto", x: 490, y: 190 },
];
const IANA_POS: P = { x: 300, y: 60 };
const ROLE_FACTS: Fact[] = [
  { text: "IANA (Internet Assigned Numbers Authority) coordinates global IP address, ASN and protocol parameter allocations.", simple: "IANA keeps the master list of internet numbers so nothing clashes." },
  { text: "It delegates large blocks down through regional and local registries.", simple: "IANA does not hand out every address itself. It passes big blocks down to others who pass them on." },
];

// Section 2: allocation flow
type NodeId = "iana" | "rir" | "isp" | "cust";
type Pk = { from: NodeId; to: NodeId; label: string; delay: number };
type Mut = { node: NodeId; value: string };
type Step = { phase: number; title: string; text: string; packets: Pk[]; focus: NodeId[]; accept: NodeId[]; mutations: Mut[] };
const FNODES: { id: NodeId; x: number; y: number; e: string; l: string; sub: string; color: string }[] = [
  { id: "iana", x: 80, y: 95, e: "🌐", l: "IANA", sub: "Top", color: C.PURPLE },
  { id: "rir", x: 230, y: 95, e: "🏢", l: "RIR", sub: "Regional", color: C.BLUE },
  { id: "isp", x: 380, y: 95, e: "📡", l: "ISP", sub: "Local", color: C.TEAL },
  { id: "cust", x: 530, y: 95, e: "🏠", l: "Customer", sub: "End user", color: C.ORANGE },
];
const NODE_POS: Record<NodeId, P> = { iana: { x: 80, y: 95 }, rir: { x: 230, y: 95 }, isp: { x: 380, y: 95 }, cust: { x: 530, y: 95 } };
const LINKS: [NodeId, NodeId][] = [["iana", "rir"], ["rir", "isp"], ["isp", "cust"]];
const PHASES: { id: number; label: string }[] = [
  { id: 1, label: "1. IANA" },
  { id: 2, label: "2. RIRs" },
  { id: 3, label: "3. ISPs" },
  { id: 4, label: "4. Result" },
];
const STEPS: Step[] = [
  { phase: 1, title: "IANA allocates large blocks to RIRs", text: "IANA sits at the very top. It sends large address blocks to the Regional Internet Registries (RIRs).", packets: [{ from: "iana", to: "rir", label: "large block", delay: 0 }], focus: ["iana", "rir"], accept: ["rir"], mutations: [{ node: "rir", value: "Large block" }] },
  { phase: 2, title: "RIRs allocate to ISPs and organizations", text: "Each RIR splits its large block. It gives address space to ISPs and organizations in its region.", packets: [{ from: "rir", to: "isp", label: "smaller chunk", delay: 0 }], focus: ["rir", "isp"], accept: ["isp"], mutations: [{ node: "isp", value: "Smaller chunk" }] },
  { phase: 3, title: "ISPs hand out even smaller blocks", text: "ISPs give even smaller blocks to their end customers.", packets: [{ from: "isp", to: "cust", label: "small block", delay: 0 }], focus: ["isp", "cust"], accept: ["cust"], mutations: [{ node: "cust", value: "Even smaller block" }] },
  { phase: 4, title: "Everything flows top-down", text: "Allocation always flows from IANA down. This is why address classes and private ranges are the same everywhere.", packets: [{ from: "iana", to: "rir", label: "large", delay: 0 }, { from: "rir", to: "isp", label: "smaller", delay: 0.7 }, { from: "isp", to: "cust", label: "smallest", delay: 1.4 }], focus: ["iana", "rir", "isp", "cust"], accept: ["rir", "isp", "cust"], mutations: [] },
];
type Holdings = Record<NodeId, string | null>;
const START_HOLD: Holdings = { iana: "All the large blocks", rir: null, isp: null, cust: null };
const applySteps = (list: Step[]): Holdings => {
  const h: Holdings = { ...START_HOLD };
  list.forEach((s) => s.mutations.forEach((m) => { h[m.node] = m.value; }));
  return h;
};
const FLOW_FACTS: Fact[] = [
  { text: "IANA allocates large address blocks to Regional Internet Registries (RIRs).", simple: "The top gives big chunks to each region's registry." },
  { text: "RIRs allocate address space to ISPs and organizations within their regions.", simple: "Each region's registry shares its chunk with the ISPs and organizations in that region." },
  { text: "This hierarchy is why address classes and private ranges are globally consistent. Allocation flows top-down from IANA.", simple: "Because everything starts from one top, the same rules apply in every region." },
];

// Section 3: quick check
type Lvl = { id: string; label: string; e: string; color: string; size: number; role: string; from: string; to: string };
const LEVELS: Lvl[] = [
  { id: "iana", label: "IANA", e: "🌐", color: C.PURPLE, size: 100, role: "Sits at the very top. It decides which big blocks go where.", from: "Top of the hierarchy", to: "RIRs" },
  { id: "rir", label: "RIRs", e: "🏢", color: C.BLUE, size: 55, role: "Sit below IANA. They hand out smaller chunks to ISPs and organizations.", from: "IANA", to: "ISPs and organizations" },
  { id: "isp", label: "ISPs", e: "📡", color: C.TEAL, size: 25, role: "Hand out even smaller blocks to end customers.", from: "RIRs", to: "End customers" },
  { id: "cust", label: "End customers", e: "🏠", color: C.ORANGE, size: 8, role: "Receive the smallest blocks at the bottom of the chain.", from: "ISPs", to: "Their own devices" },
];
const CHECK_FACTS: Fact[] = [
  { text: "IANA sits at the very top. It decides which big blocks go where.", simple: "Think of IANA as the head office that owns the master map." },
  { text: "RIRs sit below IANA. They hand out smaller chunks to ISPs and organizations.", simple: "RIRs are regional offices that split the big blocks they receive." },
  { text: "ISPs then hand out even smaller blocks to end customers.", simple: "Your internet provider gives you a tiny piece of the chain." },
];

/* -------------------------------- Section 1 -------------------------------- */

export function IanaRoleLab() {
  const [job, setJob] = useState<Job>("ip");
  const [paused, setPaused] = useState<boolean>(false);
  const cur = JOBS.find((j) => j.id === job) ?? JOBS[0];
  return (
    <Shell title="1. What IANA does" desc="IANA coordinates global allocations and delegates large blocks down." badge="Explorer">
      <Pills items={JOBS.map((j) => ({ id: j.id, label: j.label }))} sel={job} set={setJob} color={C.PURPLE} />
      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 270" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="IANA at the top coordinating IP addresses, ASNs and protocol parameters.">
          {JOB_NODES.map((n) => (
            <line key={`l-${n.id}`} x1={IANA_POS.x} y1={IANA_POS.y + 28} x2={n.x} y2={n.y - 28} strokeWidth={2} strokeDasharray="7 6" className="ia-dash"
              style={{ stroke: n.id === job ? C.AMBER : `${C.PURPLE}88`, transition: "stroke .4s" }} />
          ))}
          <Node p={IANA_POS} e="🌐" l="IANA" stroke={C.PURPLE} sub="Coordinates" />
          {JOB_NODES.map((n) => {
            const j = JOBS.find((x) => x.id === n.id);
            return <Node key={n.id} p={{ x: n.x, y: n.y }} e={j?.e ?? "?"} l={j?.short ?? ""} stroke={n.id === job ? C.AMBER : `${C.PURPLE}88`} />;
          })}
          {!paused && JOB_NODES.map((n, i) => (
            <Chip key={`c-${n.id}-${job}`} a={IANA_POS} b={{ x: n.x, y: n.y }} label={n.id === job ? "allocate" : "..."} color={n.id === job ? C.AMBER : C.PURPLE} dur={2 * SLOW} delay={i * 0.5} />
          ))}
        </svg>
      </div>
      <Button variant="outline" size="sm" className="self-start" onClick={() => setPaused(!paused)}>{paused ? "Play animation" : "Pause animation"}</Button>
      <div key={job} className="ia-fade rounded-xl border bg-background p-4" style={{ borderColor: `${C.PURPLE}88` }}>
        <p className="text-sm font-semibold" style={{ color: C.PURPLE }}>{cur?.title}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{cur?.text}</p>
        <div className="mt-2"><Badge variant="secondary">{cur?.example}</Badge></div>
      </div>
      <FactRows facts={ROLE_FACTS} color={C.PURPLE} />
      <Tip color={C.PURPLE}>Think of a head office that keeps the master list and gives big batches to regional offices. Remember: IANA coordinates, then delegates down.</Tip>
    </Shell>
  );
}

/* -------------------------------- Section 2 -------------------------------- */

export function AllocationFlowLab() {
  const [step, setStep] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const total = STEPS.length;
  const s = step > 0 ? STEPS[step - 1] : undefined;
  const now = applySteps(STEPS.slice(0, step));
  const before = applySteps(STEPS.slice(0, Math.max(step - 1, 0)));

  useEffect(() => {
    if (!playing) return;
    if (step >= total) { setPlaying(false); return; }
    const t = setTimeout(() => setStep((v) => v + 1), 5500);
    return () => clearTimeout(t);
  }, [playing, step, total]);

  const next = () => setStep(step >= total ? 1 : step + 1);
  const reset = () => { setStep(0); setPlaying(false); };
  const phaseNow = s?.phase ?? 0;

  return (
    <Shell title="2. How allocation flows" desc="Follow a block from IANA down to an end customer." badge="Walkthrough">
      <div className="flex flex-wrap gap-2">
        {PHASES.map((p) => {
          const active = phaseNow === p.id;
          const done = phaseNow > p.id;
          return (
            <span key={p.id} className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : done ? "border-primary/40 bg-primary/10" : "bg-muted text-muted-foreground"}`}>{p.label}</span>
          );
        })}
      </div>
      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 200" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="IANA, RIR, ISP and customer in a chain. Address blocks move from left to right and get smaller.">
          {LINKS.map(([a, b]) => {
            const hot = s ? s.packets.some((p) => p.from === a && p.to === b) : false;
            return <line key={`${a}-${b}`} x1={NODE_POS[a].x + 28} y1={95} x2={NODE_POS[b].x - 28} y2={95} strokeWidth={2} strokeDasharray="7 6" className="ia-dash"
              style={{ stroke: hot ? C.AMBER : "#868e9688", transition: "stroke .4s" }} />;
          })}
          {FNODES.map((n) => {
            const focus = s ? s.focus.includes(n.id) : false;
            const reached = step > 0 && (n.id === "iana" || now[n.id] !== null);
            return <Node key={n.id} p={{ x: n.x, y: n.y }} e={n.e} l={n.l} sub={n.sub} stroke={focus ? C.AMBER : reached ? C.GREEN : "#868e96"} />;
          })}
          {s && s.packets.map((p, i) => (
            <Chip key={`${step}-${i}`} a={NODE_POS[p.from]} b={NODE_POS[p.to]} label={p.label} color={C.LBLUE} dur={2 * SLOW} delay={p.delay} />
          ))}
          {s && s.accept.map((id, i) => (
            <g key={`acc-${step}-${id}`} className="ia-fade" style={{ animationDelay: `${(1.2 + i * 0.5) * SLOW}s` }}>
              <rect x={NODE_POS[id].x - 36} y={26} width={72} height={20} rx={6} fill={C.GREEN} />
              <text x={NODE_POS[id].x} y={40} textAnchor="middle" fontSize={10} fontWeight={600} fill="#fff">✓ gets block</text>
            </g>
          ))}
        </svg>
      </div>
      <div key={step} className="ia-fade rounded-xl border bg-background p-4" style={{ borderColor: `${C.AMBER}88` }}>
        {s ? (
          <>
            <p className="text-[11px] text-muted-foreground">Step {step} of {total}</p>
            <p className="text-sm font-semibold" style={{ color: C.AMBER }}>{s.title}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{s.text}</p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold" style={{ color: C.AMBER }}>Ready to start</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Press Start to watch address blocks move down the chain.</p>
          </>
        )}
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="min-w-[420px] w-full text-left text-xs">
          <thead className="bg-muted/50">
            <tr><th className="px-3 py-2">Level</th><th className="px-3 py-2">What it holds</th></tr>
          </thead>
          <tbody>
            {FNODES.map((n) => {
              const val = now[n.id];
              const fresh = step > 0 && val !== null && val !== before[n.id];
              return (
                <tr key={n.id} className="border-t" style={fresh ? { background: `${C.GREEN}18`, fontWeight: 700, color: C.GREEN } : undefined}>
                  <td className="px-3 py-2" style={fresh ? undefined : { color: n.color, fontWeight: 600 }}>{n.e} {n.l}</td>
                  <td className="px-3 py-2">{val ?? "Nothing yet"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
        <Button size="sm" onClick={next}>{step === 0 ? "Start" : step >= total ? "Replay" : "Next step"}</Button>
        <Button size="sm" variant="outline" onClick={() => { if (step >= total) setStep(1); setPlaying(!playing); }}>{playing ? "Pause" : "Auto-play"}</Button>
        <Button size="sm" variant="outline" onClick={reset}>Reset</Button>
      </div>
      <FactRows facts={FLOW_FACTS} color={C.BLUE} />
      <Tip color={C.BLUE}>Allocation flows top-down: IANA, then RIRs, then ISPs, then customers. Blocks get smaller at every level.</Tip>
    </Shell>
  );
}

/* -------------------------------- Section 3 -------------------------------- */

export function QuickCheckLab() {
  const [id, setId] = useState<string>("iana");
  const cur = LEVELS.find((l) => l.id === id) ?? LEVELS[0];
  return (
    <Shell title="3. Quick check" desc="Who sits where, and how big are their blocks?" badge="Compare">
      <Pills items={LEVELS.map((l) => ({ id: l.id, label: l.label }))} sel={id} set={setId} color={C.PURPLE} />
      <div key={id} className="ia-fade rounded-xl border bg-background p-4" style={{ borderColor: `${cur?.color}88` }}>
        <p className="text-sm font-semibold" style={{ color: cur?.color }}>{cur?.e} {cur?.label}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{cur?.role}</p>
      </div>
      <div className="flex flex-col gap-2">
        {LEVELS.map((l) => (
          <div key={l.id} className="flex items-center gap-3 text-[11px]">
            <span className="w-24 shrink-0" style={{ fontWeight: l.id === id ? 700 : 400 }}>{l.label}</span>
            <div className="h-3 flex-1 rounded-full bg-muted">
              <div className="h-3 rounded-full" style={{ width: `${l.size}%`, background: l.color, opacity: l.id === id ? 1 : 0.45, transition: "width .5s, opacity .4s" }} />
            </div>
          </div>
        ))}
        <p className="text-[11px] text-muted-foreground">Bars show relative block size. They are only an illustration.</p>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="min-w-[480px] w-full text-left text-xs">
          <thead className="bg-muted/50">
            <tr><th className="px-3 py-2">Level</th><th className="px-3 py-2">Gets blocks from</th><th className="px-3 py-2">Hands out to</th></tr>
          </thead>
          <tbody>
            {LEVELS.map((l) => (
              <tr key={l.id} className="border-t" style={l.id === id ? { background: `${l.color}18`, fontWeight: 700 } : undefined}>
                <td className="px-3 py-2" style={{ color: l.color }}>{l.label}</td>
                <td className="px-3 py-2">{l.from}</td>
                <td className="px-3 py-2">{l.to}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <FactRows facts={CHECK_FACTS} color={C.TEAL} />
      <Tip color={C.AMBER}>Rule to remember: IANA decides the big blocks, RIRs hand out smaller chunks, ISPs hand out even smaller blocks to customers.</Tip>
    </Shell>
  );
}

/* ---------------------------------- Main ---------------------------------- */

export function IanaHierarchy() {
  return (
    <div>
      <style>{`
@keyframes ia-move { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 90% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x1), var(--y1)); } }
@keyframes ia-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
@keyframes ia-dash { to { stroke-dashoffset: -26; } }
@keyframes ia-pop  { 0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: scale(1); } }
@keyframes ia-ring { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.35); } }
@keyframes ia-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.ia-pkt  { animation: ia-move 2s linear infinite both; }
.ia-fade { animation: ia-fade ${0.5 * SLOW}s ease-out both; }
.ia-dash { animation: ia-dash ${1.2 * SLOW}s linear infinite; }
.ia-pop  { animation: ia-pop ${0.4 * SLOW}s ease-out both; transform-box: fill-box; transform-origin: center; }
.ia-ring { animation: ia-ring ${1.6 * SLOW}s ease-out infinite; }
.ia-shake { animation: ia-shake .4s ease-in-out; }
@media (prefers-reduced-motion: reduce) { .ia-pkt, .ia-fade, .ia-dash, .ia-pop, .ia-ring, .ia-shake { animation: none; opacity: 1; } .ia-pkt { transform: translate(var(--x1), var(--y1)); } }
`}</style>
      <h1 className="mt-6 text-xl font-bold">IANA hierarchy</h1>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        IANA coordinates global IP address, ASN and protocol parameter allocations. It delegates large blocks down through regional and local registries.
      </p>
      <IanaRoleLab />
      <AllocationFlowLab />
      <QuickCheckLab />
    </div>
  );
}

export default IanaHierarchy;