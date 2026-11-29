"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/**
 * RipVersions
 * 1 VersionCompare   – RIPv1 vs RIPv2 side by side
 * 2 ClassLab         – classful addressing: Class A, B, C and their default masks
 * 3 MaskLab          – what is inside an update: RIPv1 sends no mask, RIPv2 does (FLSM and VLSM)
 * 4 UpdateLab        – broadcast 255.255.255.255 (v1) vs multicast 224.0.0.9 (v2)
 * 5 RipV1Walk        – RIPv1 lab (simplified): routing tables fill step by step
 * 6 AutoSummaryLab   – RIPv2 lab (simplified): auto-summary breaks a discontiguous network, "no auto-summary" fixes it
 * 7 SummaryCheck     – which lab networks lose their mask when summarized
 * 8 ConfigBuilder    – RIPv1 and RIPv2 router configuration, line by line
 * 9 RipQuiz          – practice questions
 * Rule to remember: RIPv1 sends networks without masks by broadcast. RIPv2 sends masks by multicast, and needs "no auto-summary" for subnetted labs.
 */

const SLOW = 1.4; // animation slow-down factor (1 = fast, higher = slower)

const C = {
  V1: "#e8590c",
  V2: "#1971c2",
  MC: "#9c36b5",
  TEAL: "#0c8599",
  PINK: "#d6336c",
  GREEN: "#2f9e44",
  RED: "#c92a2a",
  AMBER: "#f08c00",
  LBLUE: "#1c7ed6",
  GREY: "#868e96",
};
const mono = "ui-monospace, monospace";

type P = { x: number; y: number };
type Frame = [string, string][];

/* ───────────────────────── shared helpers ───────────────────────── */

const edge = (A: P, B: P, r = 28): [number, number, number, number] => {
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  return [A.x + ux * r, A.y + uy * r, B.x - ux * r, B.y - uy * r];
};

function lineProps(a: P, b: P) {
  const [x1, y1, x2, y2] = edge(a, b);
  return { x1, y1, x2, y2 };
}

/** loop = repeats forever, once = plays one time and stays at the end */
function Chip({
  a, b, r = 28, label, color, dur, delay, mode = "loop",
}: {
  a: P; b: P; r?: number; label: string; color: string; dur: number; delay: number; mode?: "loop" | "once";
}) {
  const [x0, y0, x1, y1] = edge(a, b, r);
  const w = label.length * 6.2 + 16;
  return (
    <g
      className={mode === "once" ? "rp-pkt rp-once" : "rp-pkt"}
      style={
        {
          "--x0": `${x0}px`,
          "--y0": `${y0}px`,
          "--x1": `${x1}px`,
          "--y1": `${y1}px`,
          animationDuration: `${dur}s`,
          animationDelay: `${delay}s`,
        } as CSSProperties
      }
    >
      <rect x={-w / 2} y={-10} width={w} height={20} rx={6} fill={color} stroke="#fff" strokeWidth={1.5} />
      <text textAnchor="middle" y={4} fontSize={10} fontWeight={600} fill="#fff" fontFamily={mono}>
        {label}
      </text>
    </g>
  );
}

function Node({ p, e, l, stroke, sub, sw = 2.5 }: { p: P; e: string; l: string; stroke: string; sub?: string; sw?: number }) {
  return (
    <g>
      <circle cx={p.x} cy={p.y} r={28} className="fill-background" stroke={stroke} strokeWidth={sw} style={{ transition: "stroke .4s" }} />
      <text x={p.x} y={p.y + 9} textAnchor="middle" fontSize={26}>{e}</text>
      <text x={p.x} y={p.y + 46} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-foreground">{l}</text>
      {sub && <text x={p.x} y={p.y + 60} textAnchor="middle" fontSize={10} fontFamily={mono} fill={C.GREY}>{sub}</text>}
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

const Pills = <T extends string>({ items, sel, set, color }: { items: { id: T; label: string; color?: string }[]; sel: T; set: (v: T) => void; color: string }) => (
  <div className="flex flex-wrap gap-2">
    {items.map((x) => {
      const c = x.color ?? color;
      return (
        <button key={x.id} onClick={() => set(x.id)} className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
          style={sel === x.id ? { background: c, borderColor: c, color: "#fff" } : { borderColor: `${c}66`, color: c }}>
          {x.label}
        </button>
      );
    })}
  </div>
);

type Fact = { t: string; easy: string };

function FactList({ facts, color }: { facts: Fact[]; color: string }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="flex flex-col gap-2">
      {facts.map((f, i) => {
        const on = open === i;
        return (
          <button key={i} onClick={() => setOpen(on ? null : i)}
            className="rounded-lg border px-3 py-2 text-left text-xs leading-5 transition-colors hover:bg-muted/40"
            style={on ? { borderColor: color, background: `${color}10` } : undefined}>
            <span className="font-medium">{on ? "▾" : "▸"} {f.t}</span>
            {on && <span className="rp-fade mt-1 block text-muted-foreground">💬 {f.easy}</span>}
          </button>
        );
      })}
    </div>
  );
}

function Stepper({
  step, N, playing, setStep, setPlaying, startLabel = "Start", ms = 5500,
}: {
  step: number; N: number; playing: boolean; setStep: (f: (s: number) => number) => void; setPlaying: (v: boolean | ((p: boolean) => boolean)) => void; startLabel?: string; ms?: number;
}) {
  const done = step >= N;
  useEffect(() => {
    if (!playing) return;
    if (step >= N) { setPlaying(false); return; }
    const t = setTimeout(() => setStep((s) => Math.min(N, s + 1)), ms);
    return () => clearTimeout(t);
  }, [playing, step, N, ms, setPlaying, setStep]);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" disabled={step <= 1} onClick={() => { setPlaying(false); setStep((s) => Math.max(1, s - 1)); }}>Back</Button>
      {step === 0 || done ? (
        <Button size="sm" onClick={() => { setPlaying(false); setStep(() => 1); }}>{done ? "Replay" : startLabel}</Button>
      ) : (
        <Button size="sm" onClick={() => { setPlaying(false); setStep((s) => Math.min(N, s + 1)); }}>Next step</Button>
      )}
      <Button size="sm" variant="outline" disabled={step === 0 || done} onClick={() => setPlaying((v) => !v)}>{playing ? "Pause" : "Auto-play"}</Button>
      <Button size="sm" variant="ghost" disabled={step === 0} onClick={() => { setPlaying(false); setStep(() => 0); }}>Reset</Button>
    </div>
  );
}

function FrameTable({ frame }: { frame: Frame }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[480px] text-xs">
        <thead className="bg-muted/50">
          <tr>{frame.map(([h]) => <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          <tr className="border-t">
            {frame.map(([h, v]) => <td key={h} className="px-3 py-2 font-mono" style={h.includes("Dest") ? { color: C.LBLUE } : undefined}>{v}</td>)}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/* ───────────────────────── 1. version compare ───────────────────────── */

type VId = "v1" | "v2";

const VROWS: [string, string, string][] = [
  ["Type", "Classful routing protocol", "Classless routing protocol"],
  ["Networks supported", "Only classful networks (Class A, B, C)", "Classful and classless networks"],
  ["FLSM", "Not supported", "Supported"],
  ["VLSM", "Not supported", "Supported"],
  ["Sends updates to", "255.255.255.255 (Layer 3 broadcast)", "224.0.0.9 (multicast)"],
  ["Subnet mask inside updates", "No", "Yes"],
  ["Auto-summary", "Always on, cannot be turned off", "On by default, turn off with no auto-summary"],
];

const V1_FACTS: Fact[] = [
  { t: "RIPv1 is a classful routing protocol. It only supports classful networks (Class A, B, C).", easy: "It only understands networks that match the old fixed classes. Anything cut into custom sizes confuses it." },
  { t: "It does not support classless networks, and does not support FLSM or VLSM.", easy: "FLSM means every subnet has the same size. VLSM means subnets can have different sizes. RIPv1 handles neither." },
  { t: "It uses the Layer 3 broadcast address (255.255.255.255) to share its routing updates.", easy: "Broadcast means 'shout to everyone on the link', whether they care or not." },
];
const V2_FACTS: Fact[] = [
  { t: "RIPv2 is a classless routing protocol. It supports classless networks (both FLSM and VLSM).", easy: "It sends the subnet mask along with every route, so any subnet size works." },
  { t: "It uses multicast (224.0.0.9) to share its updates.", easy: "Multicast means 'talk only to the group that signed up'. Only RIPv2 routers listen on this address." },
];

export function VersionCompare() {
  const [sel, setSel] = useState<VId>("v1");
  const col = sel === "v1" ? C.V1 : C.V2;
  return (
    <Shell title="RIPv1 vs RIPv2" desc="RIPv2 improved on RIPv1 by supporting classless addressing (FLSM and VLSM) and by switching from broadcast to multicast updates. Pick a version to highlight its column." badge="Cheat sheet">
      <Pills items={[{ id: "v1" as VId, label: "RIPv1 (classful)", color: C.V1 }, { id: "v2" as VId, label: "RIPv2 (classless)", color: C.V2 }]} sel={sel} set={setSel} color={col} />
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[560px] text-xs">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-3 py-2 text-left font-medium" />
              <th className="px-3 py-2 text-left font-medium" style={sel === "v1" ? { color: C.V1 } : undefined}>RIPv1</th>
              <th className="px-3 py-2 text-left font-medium" style={sel === "v2" ? { color: C.V2 } : undefined}>RIPv2</th>
            </tr>
          </thead>
          <tbody>
            {VROWS.map((r) => (
              <tr key={r[0]} className="border-t">
                <td className="px-3 py-2 font-semibold">{r[0]}</td>
                <td className="px-3 py-2" style={sel === "v1" ? { background: `${C.V1}10`, color: C.V1, fontWeight: 600 } : undefined}>{r[1]}</td>
                <td className="px-3 py-2" style={sel === "v2" ? { background: `${C.V2}10`, color: C.V2, fontWeight: 600 } : undefined}>{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div key={sel} className="rp-fade">
        <p className="mb-2 text-sm font-semibold" style={{ color: col }}>{sel === "v1" ? "RIPv1" : "RIPv2"}: tap a note</p>
        <FactList facts={sel === "v1" ? V1_FACTS : V2_FACTS} color={col} />
      </div>
      <Tip color={col}>The two big upgrades in RIPv2: masks travel inside the updates (classless), and updates go to a multicast group instead of everyone.</Tip>
    </Shell>
  );
}

/* ───────────────────────── 2. class lab ───────────────────────── */

const CLASSES = [
  { c: "A", range: "1 to 126", mask: "/8", dotted: "255.0.0.0", bits: "0", color: C.V1 },
  { c: "B", range: "128 to 191", mask: "/16", dotted: "255.255.0.0", bits: "10", color: C.PINK },
  { c: "C", range: "192 to 223", mask: "/24", dotted: "255.255.255.0", bits: "110", color: C.V2 },
];
const IPS = ["10.1.1.1", "172.16.5.4", "192.168.10.70"];

const classIndex = (first: number): number => (first <= 126 ? 0 : first <= 191 ? 1 : 2);

export function ClassLab() {
  const [ip, setIp] = useState(IPS[2]);
  const first = Number(ip.split(".")[0]);
  const k = CLASSES[classIndex(first)];
  const bin = first.toString(2).padStart(8, "0");
  const pre = k.bits.length;
  const netOctets = k.mask === "/8" ? 1 : k.mask === "/16" ? 2 : 3;
  const parts = ip.split(".");

  return (
    <Shell title="Classful addressing: the class decides the mask" desc="Before 1993, IPv4 was split into fixed classes, each with a fixed mask. A classful protocol like RIPv1 relies on this. Pick an address.">
      <Pills items={IPS.map((x) => ({ id: x, label: x }))} sel={ip} set={setIp} color={k.color} />
      <div key={ip} className="rp-fade rounded-xl border bg-background p-4" style={{ borderColor: `${k.color}88` }}>
        <p className="text-xs text-muted-foreground">First octet in binary (the first bits give away the class)</p>
        <div className="mt-2 flex gap-1">
          {[...bin].map((b, i) => (
            <span key={i} className="rp-pop flex h-9 w-9 items-center justify-center rounded-md border font-mono text-sm font-bold"
              style={{ animationDelay: `${i * 0.08 * SLOW}s`, background: i < pre ? k.color : undefined, color: i < pre ? "#fff" : undefined, borderColor: i < pre ? k.color : undefined }}>
              {b}
            </span>
          ))}
        </div>
        <p className="mt-3 text-sm font-semibold" style={{ color: k.color }}>{ip} is Class {k.c}, default mask {k.mask} ({k.dotted})</p>
        <div className="mt-3 flex flex-wrap items-center gap-1 font-mono text-xs">
          {parts.map((p, i) => (
            <span key={i} className="rounded-md border px-2 py-1" style={i < netOctets ? { background: `${k.color}18`, borderColor: k.color, color: k.color, fontWeight: 700 } : undefined}>{p}</span>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">Coloured octets = the network part. The rest = the host part.</p>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[420px] text-xs">
          <thead className="bg-muted/50"><tr>{["Class", "First octet", "Default mask"].map((h) => <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {CLASSES.map((x) => (
              <tr key={x.c} className="border-t" style={x.c === k.c ? { background: `${x.color}10`, color: x.color, fontWeight: 600 } : undefined}>
                <td className="px-3 py-2">{x.c}</td><td className="px-3 py-2 font-mono">{x.range}</td><td className="px-3 py-2 font-mono">{x.mask}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border bg-background p-4 text-xs leading-5">
          <p className="text-sm font-semibold" style={{ color: C.V1 }}>Classful</p>
          <p className="text-muted-foreground">Classes and fixed masks only. A classful routing protocol (RIPv1) does not put the mask in its updates. The receiver must guess the mask from the class or from its own interface mask.</p>
        </div>
        <div className="rounded-xl border bg-background p-4 text-xs leading-5">
          <p className="text-sm font-semibold" style={{ color: C.V2 }}>Classless (CIDR)</p>
          <p className="text-muted-foreground">Classes are ignored. The mask can be any length, such as /27 or /30. A classless protocol (RIPv2) sends the mask with every route.</p>
        </div>
      </div>
      <Tip color={k.color}>Classful = the class decides the mask. Classless = the mask travels with the route.</Tip>
    </Shell>
  );
}

/* ───────────────────────── 3. mask lab ───────────────────────── */

const ROUTES = [
  { net: "192.168.10.64", len: 27, mask: "255.255.255.224", where: "a /27 LAN (a subnet)" },
  { net: "192.168.1.0", len: 24, mask: "255.255.255.0", where: "a full /24 network" },
];

export function MaskLab() {
  const [pi, setPi] = useState(0);
  const [proto, setProto] = useState<VId>("v1");
  const r = ROUTES[pi];
  const v1 = proto === "v1";
  const col = v1 ? C.V1 : C.V2;
  const guessed = 24;
  const ok = !v1 || r.len === guessed;
  const A: P = { x: 90, y: 60 };
  const B: P = { x: 510, y: 60 };
  const label = v1 ? r.net : `${r.net}/${r.len}`;

  return (
    <Shell title="What is inside a RIP update? The mask, or not" desc="Send one route from R1 to R2. RIPv1 sends only the network. RIPv2 sends the network and its mask. See what R2 ends up believing.">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Protocol:</span>
        <Pills items={[{ id: "v1" as VId, label: "RIPv1", color: C.V1 }, { id: "v2" as VId, label: "RIPv2", color: C.V2 }]} sel={proto} set={setProto} color={col} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Route R1 advertises:</span>
        <Pills items={ROUTES.map((x, i) => ({ id: String(i), label: `${x.net}/${x.len}` }))} sel={String(pi)} set={(v) => setPi(Number(v))} color={col} />
      </div>

      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 140" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="R1 sends a route update to R2">
          <line {...lineProps(A, B)} stroke={col} strokeOpacity={0.5} strokeWidth={2.5} strokeDasharray="7 6" className="rp-dash" />
          <Node p={A} e="📡" l="R1" stroke={col} sub={`${r.net}/${r.len}`} />
          <Node p={B} e="📡" l="R2" stroke={ok ? C.GREEN : C.RED} sw={4} />
          <Chip key={`${proto}-${pi}`} a={A} b={B} label={label} color={col} dur={2.4 * SLOW} delay={0} />
          <text key={`b-${proto}-${pi}`} x={510} y={18} textAnchor="middle" fontSize={12} fontWeight={700} fill={ok ? C.GREEN : C.RED} className="rp-pop" style={{ animationDelay: `${1.6 * SLOW}s` }}>
            {ok ? "✓ correct mask" : "✕ wrong mask"}
          </text>
        </svg>
      </div>

      <FrameTable frame={v1 ? [["Route", r.net], ["Mask in update", "not included"]] : [["Route", r.net], ["Mask in update", r.mask]]} />

      <div key={`${proto}-${pi}`} className="rp-fade rounded-xl border-2 bg-background p-4 text-xs leading-5" style={{ borderColor: ok ? C.GREEN : C.RED, color: ok ? C.GREEN : C.RED }}>
        {v1
          ? ok
            ? `R2 has no mask to read, so it guesses from the class: ${r.net} is Class C, so /24. The route really is a /24, so the guess happens to be right. This is why RIPv1 only works with full classful networks.`
            : `R2 has no mask to read, so it guesses from the class: ${r.net} is Class C, so /24. But the route is really a /${r.len}. The guess is wrong and R2 now has the wrong picture. RIPv1 cannot handle ${r.where}.`
          : `R2 reads the mask from the update: ${r.net}/${r.len}. No guessing, so any size works, including ${r.where}.`}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border bg-background p-4 text-xs leading-5">
          <p className="text-sm font-semibold" style={{ color: C.V2 }}>FLSM</p>
          <p className="text-muted-foreground">Fixed length subnet mask: every subnet is the same size, for example all /27.</p>
        </div>
        <div className="rounded-xl border bg-background p-4 text-xs leading-5">
          <p className="text-sm font-semibold" style={{ color: C.V2 }}>VLSM</p>
          <p className="text-muted-foreground">Variable length subnet mask: subnets differ in size. The RIPv2 lab uses /27 for LANs and /30 for router links, so it is VLSM and only RIPv2 can run it.</p>
        </div>
      </div>
      <Tip color={col}>No mask in the update means the receiver has to guess. A wrong guess means wrong routes.</Tip>
    </Shell>
  );
}

/* ───────────────────────── 4. update lab ───────────────────────── */

type RxId = "r2" | "r3" | "pc";

export function UpdateLab() {
  const [proto, setProto] = useState<VId>("v1");
  const v1 = proto === "v1";
  const col = v1 ? C.V1 : C.MC;
  const addr = v1 ? "255.255.255.255" : "224.0.0.9";
  const S: P = { x: 70, y: 115 };
  const SW: P = { x: 250, y: 115 };
  const RX: Record<RxId, P> = { r2: { x: 450, y: 40 }, r3: { x: 450, y: 115 }, pc: { x: 450, y: 190 } };
  const targets: RxId[] = v1 ? ["r2", "r3", "pc"] : ["r2", "r3"];
  const d1 = 1.4 * SLOW;

  return (
    <Shell title="Broadcast vs multicast updates" desc="R1 shares its routes with the link. Who gets the message? Switch between RIPv1 and RIPv2 and watch the PC.">
      <Pills items={[{ id: "v1" as VId, label: "RIPv1: broadcast", color: C.V1 }, { id: "v2" as VId, label: "RIPv2: multicast", color: C.MC }]} sel={proto} set={setProto} color={col} />
      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 250" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="R1 sending a routing update to everyone or to a group">
          {([SW] as P[]).map((p, i) => <line key={i} {...lineProps(S, p)} stroke={col} strokeOpacity={0.5} strokeWidth={2.5} strokeDasharray="7 6" className="rp-dash" />)}
          {(Object.keys(RX) as RxId[]).map((k) => (
            <line key={k} {...lineProps(SW, RX[k])} stroke={targets.includes(k) ? col : C.GREY} strokeOpacity={targets.includes(k) ? 0.55 : 0.25} strokeWidth={2.5} strokeDasharray="7 6" className="rp-dash" />
          ))}
          <Node p={S} e="📡" l="R1 (sender)" stroke={col} sw={3.5} sub="RIP running" />
          <Node p={SW} e="🔀" l="Switch" stroke={C.GREY} />
          <Node p={RX.r2} e="📡" l="R2" stroke={C.GREEN} sw={3.5} sub="RIP running" />
          <Node p={RX.r3} e="📡" l="R3" stroke={C.GREEN} sw={3.5} sub="RIP running" />
          <Node p={RX.pc} e="💻" l="PC" stroke={v1 ? C.AMBER : C.GREEN} sw={3.5} sub="no routing" />
          {(["r2", "r3"] as RxId[]).map((k) => (
            <text key={`${proto}-${k}`} x={RX[k].x} y={RX[k].y - 38} textAnchor="middle" fontSize={11} fontWeight={700} fill={C.GREEN} className="rp-pop" style={{ animationDelay: `${2 * d1}s` }}>✓ accepts</text>
          ))}
          <text key={`${proto}-pc`} x={RX.pc.x} y={RX.pc.y - 38} textAnchor="middle" fontSize={11} fontWeight={700} fill={v1 ? C.AMBER : C.GREEN} className="rp-pop" style={{ animationDelay: `${2 * d1}s` }}>
            {v1 ? "⚠ gets it too, discards" : "✓ not disturbed"}
          </text>
          <g key={proto}>
            <Chip a={S} b={SW} label={addr} color={col} dur={d1} delay={0} />
            {targets.map((k) => <Chip key={k} a={SW} b={RX[k]} label={addr} color={col} dur={d1} delay={d1} />)}
          </g>
        </svg>
      </div>

      <div key={proto} className="rp-fade rounded-xl border bg-background p-4 text-xs leading-5" style={{ borderColor: `${col}88` }}>
        <p className="text-sm font-semibold" style={{ color: col }}>{v1 ? "Layer 3 broadcast: 255.255.255.255" : "Multicast: 224.0.0.9"}</p>
        <p className="mt-1 text-muted-foreground">
          {v1
            ? "The update is addressed to everyone on the link. The routers use it, but the PC also receives it and has to look at it before throwing it away."
            : "The update is addressed only to the group that listens on 224.0.0.9, which is the RIPv2 routers. The PC is not part of the group, so it is left alone."}
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[420px] text-xs">
          <thead className="bg-muted/50"><tr>{["", "RIPv1", "RIPv2"].map((h) => <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {[["Destination address", "255.255.255.255", "224.0.0.9"], ["Type of delivery", "Broadcast, to everyone", "Multicast, to a group"], ["Disturbs non-router devices", "Yes", "No"]].map((r) => (
              <tr key={r[0]} className="border-t">
                <td className="px-3 py-2 font-semibold">{r[0]}</td>
                <td className="px-3 py-2 font-mono" style={v1 ? { color: C.V1, fontWeight: 600, background: `${C.V1}10` } : undefined}>{r[1]}</td>
                <td className="px-3 py-2 font-mono" style={!v1 ? { color: C.MC, fontWeight: 600, background: `${C.MC}10` } : undefined}>{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Tip color={col}>Broadcast shouts to everybody. Multicast only talks to the routers that signed up for 224.0.0.9.</Tip>
    </Shell>
  );
}

/* ───────────────────────── 5. RIPv1 walkthrough ───────────────────────── */

type RId = "R1" | "R2" | "R3";
type Route = { m: number; via: string };
type RTables = Record<RId, Record<string, Route>>;
type Learn = { r: RId; net: string; m: number; via: string };
type WChip = { from: RId; to: RId; label: string; delay: number };
type WStep = { phase: number; title: string; text: string; chips: WChip[]; frame?: Frame; accept?: RId[]; learn: Learn[] };

const RPOS: Record<RId, P> = { R1: { x: 110, y: 85 }, R2: { x: 300, y: 85 }, R3: { x: 490, y: 85 } };
const V1PH = ["1 · Start", "2 · R1 and R3 share", "3 · R2 shares", "4 · Converged"];

const W_STEPS: WStep[] = [
  {
    phase: 0, title: "Step 1: each router knows only its own networks",
    text: "Every router starts with only the networks on its own interfaces. R1 knows 192.168.1.0 and 192.168.10.0, R2 knows 192.168.10.0, 192.168.2.0 and 192.168.20.0, and R3 knows 192.168.20.0 and 192.168.3.0.",
    chips: [],
    learn: [
      { r: "R1", net: "192.168.1.0", m: 0, via: "connected" }, { r: "R1", net: "192.168.10.0", m: 0, via: "connected" },
      { r: "R2", net: "192.168.10.0", m: 0, via: "connected" }, { r: "R2", net: "192.168.2.0", m: 0, via: "connected" }, { r: "R2", net: "192.168.20.0", m: 0, via: "connected" },
      { r: "R3", net: "192.168.20.0", m: 0, via: "connected" }, { r: "R3", net: "192.168.3.0", m: 0, via: "connected" },
    ],
  },
  {
    phase: 1, title: "Step 2: R1 broadcasts its networks",
    text: "R1 sends a RIPv1 update to 255.255.255.255. It lists the networks only, with no masks. R2 learns 192.168.1.0 and records R1 as the way to get there, 1 hop away.",
    chips: [{ from: "R1", to: "R2", label: "RIPv1 update", delay: 0 }],
    frame: [["Dest IP", "255.255.255.255"], ["Networks in update", "192.168.1.0, 192.168.10.0"], ["Mask in update", "none"]],
    accept: ["R2"],
    learn: [{ r: "R2", net: "192.168.1.0", m: 1, via: "R1" }],
  },
  {
    phase: 1, title: "Step 2: R3 broadcasts its networks",
    text: "R3 does the same. R2 learns 192.168.3.0 through R3, 1 hop away.",
    chips: [{ from: "R3", to: "R2", label: "RIPv1 update", delay: 0 }],
    frame: [["Dest IP", "255.255.255.255"], ["Networks in update", "192.168.20.0, 192.168.3.0"], ["Mask in update", "none"]],
    accept: ["R2"],
    learn: [{ r: "R2", net: "192.168.3.0", m: 1, via: "R3" }],
  },
  {
    phase: 2, title: "Step 3: R2 shares everything it knows",
    text: "R2 now knows all five networks and broadcasts them to both neighbours. R1 learns 192.168.2.0, 192.168.20.0 (1 hop) and 192.168.3.0 (2 hops). R3 learns 192.168.10.0, 192.168.2.0 (1 hop) and 192.168.1.0 (2 hops).",
    chips: [{ from: "R2", to: "R1", label: "RIPv1 update", delay: 0 }, { from: "R2", to: "R3", label: "RIPv1 update", delay: 0 }],
    frame: [["Dest IP", "255.255.255.255"], ["Networks in update", "all networks R2 knows"], ["Mask in update", "none"]],
    accept: ["R1", "R3"],
    learn: [
      { r: "R1", net: "192.168.2.0", m: 1, via: "R2" }, { r: "R1", net: "192.168.20.0", m: 1, via: "R2" }, { r: "R1", net: "192.168.3.0", m: 2, via: "R2" },
      { r: "R3", net: "192.168.10.0", m: 1, via: "R2" }, { r: "R3", net: "192.168.2.0", m: 1, via: "R2" }, { r: "R3", net: "192.168.1.0", m: 2, via: "R2" },
    ],
  },
  {
    phase: 3, title: "Step 4: every router knows every network",
    text: "The routers have converged. No mask was ever sent, so each receiver guessed /24 from the class (Class C). That works here because every network in this lab is a complete /24: 192.168.1.0, 2.0, 3.0, 10.0 and 20.0. A ping from the 192.168.1.0 LAN to the 192.168.3.0 LAN now succeeds.",
    chips: [], accept: ["R1", "R2", "R3"], learn: [],
  },
];
const W_N = W_STEPS.length;

function tablesAt(n: number): RTables {
  const t: RTables = { R1: {}, R2: {}, R3: {} };
  for (const s of W_STEPS.slice(0, n)) for (const l of s.learn) t[l.r][l.net] = { m: l.m, via: l.via };
  return t;
}

export function RipV1Walk() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const cur = step > 0 ? W_STEPS[step - 1] : null;
  const done = step >= W_N;
  const view = tablesAt(step);
  const prev = tablesAt(Math.max(0, step - 1));
  const curPhase = cur ? cur.phase : -1;
  const maxD = cur ? Math.max(0, ...cur.chips.map((c) => c.delay)) : 0;
  const badgeDelay = (maxD + 1) * 1.2 * SLOW;
  const lanes: [string, string, number][] = [["192.168.1.0/24", "R1", 110], ["192.168.2.0/24", "R2", 300], ["192.168.3.0/24", "R3", 490]];

  return (
    <Shell title="RIPv1 lab (simplified): how the routing tables fill" desc="Three routers from your RIPv1 lab. Every network is a full 192.168.X.0/24, so the classful guess works. Step through the updates.">
      <div className="flex flex-wrap gap-2">
        {V1PH.map((label, i) => (
          <span key={label} className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
            style={i === curPhase ? { background: C.V1, borderColor: C.V1, color: "#fff" } : i < curPhase ? { borderColor: `${C.V1}66`, background: `${C.V1}18`, color: C.V1 } : { color: C.GREY }}>
            {label}
          </span>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 250" className="mx-auto min-w-[560px] max-w-[760px]" role="img" aria-label="Three routers in a line with a LAN each">
          {(["R1", "R2", "R3"] as RId[]).map((id) => <line key={id} {...lineProps(RPOS[id], { x: RPOS[id].x, y: 200 })} stroke={C.GREY} strokeOpacity={0.4} strokeWidth={2} strokeDasharray="7 6" className="rp-dash" />)}
          <line {...lineProps(RPOS.R1, RPOS.R2)} stroke={C.V1} strokeOpacity={0.5} strokeWidth={2.5} strokeDasharray="7 6" className="rp-dash" />
          <line {...lineProps(RPOS.R2, RPOS.R3)} stroke={C.V1} strokeOpacity={0.5} strokeWidth={2.5} strokeDasharray="7 6" className="rp-dash" />
          <text x={205} y={72} textAnchor="middle" fontSize={10} fontFamily={mono} className="fill-foreground">192.168.10.0/24</text>
          <text x={395} y={72} textAnchor="middle" fontSize={10} fontFamily={mono} className="fill-foreground">192.168.20.0/24</text>
          {lanes.map(([net, , x]) => (
            <g key={net}>
              <text x={x} y={222} textAnchor="middle" fontSize={20}>🖥️</text>
              <text x={x} y={242} textAnchor="middle" fontSize={10} fontFamily={mono} className="fill-foreground">{net}</text>
            </g>
          ))}
          {(["R1", "R2", "R3"] as RId[]).map((id) => (
            <g key={id}>
              <Node p={RPOS[id]} e="📡" l={id} stroke={cur?.accept?.includes(id) ? C.GREEN : cur?.chips.some((c) => c.from === id) ? C.AMBER : C.V1} sw={cur?.accept?.includes(id) ? 4 : 2.5} />
              {cur?.accept?.includes(id) && cur.chips.length > 0 && (
                <text key={`${step}-${id}`} x={RPOS[id].x} y={RPOS[id].y - 38} textAnchor="middle" fontSize={11} fontWeight={700} fill={C.GREEN} className="rp-pop" style={{ animationDelay: `${badgeDelay}s` }}>✓ accepts</text>
              )}
            </g>
          ))}
          {cur?.chips.map((c, i) => <Chip key={`${step}-${i}`} a={RPOS[c.from]} b={RPOS[c.to]} label={c.label} color={C.V1} dur={1.2 * SLOW} delay={c.delay * 1.2 * SLOW} mode="once" />)}
        </svg>
      </div>

      <div className="rounded-xl border bg-background p-4">
        {cur ? (
          <div key={step} className="rp-fade flex flex-col gap-3">
            <p className="text-xs text-muted-foreground">Step {step} of {W_N}</p>
            <p className="text-sm font-semibold">{cur.title}</p>
            <p className="text-xs leading-5 text-muted-foreground">{cur.text}</p>
            {cur.frame && <FrameTable frame={cur.frame} />}
            {done && <p className="text-xs font-medium" style={{ color: C.GREEN }}>Converged. The tables below keep what they learned.</p>}
          </div>
        ) : (
          <p className="text-xs leading-5 text-muted-foreground">Press Start. All routing tables begin with only directly connected networks. Hop count is used as the example metric.</p>
        )}
      </div>

      <Stepper step={step} N={W_N} playing={playing} setStep={setStep} setPlaying={setPlaying} startLabel="Start updates" />

      <div>
        <p className="mb-2 text-xs font-medium text-muted-foreground">Routing table of each router (mask is guessed as /24, Class C)</p>
        <div className="grid gap-2 md:grid-cols-3">
          {(["R1", "R2", "R3"] as RId[]).map((id) => {
            const rows = Object.entries(view[id]).sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
            return (
              <div key={id} className="rounded-lg border bg-background p-3">
                <p className="text-xs font-semibold">{id}</p>
                {rows.length === 0 ? <p className="mt-1 text-[11px] text-muted-foreground">empty</p> : rows.map(([net, r]) => {
                  const fresh = prev[id][net]?.via !== r.via || prev[id][net]?.m !== r.m;
                  return (
                    <p key={net} className={`mt-1 font-mono text-[11px] ${fresh ? "rp-fade font-bold" : "text-muted-foreground"}`} style={fresh ? { color: C.GREEN } : undefined}>
                      {net}/24 · {r.via === "connected" ? "connected" : `via ${r.via}, ${r.m} hop${r.m > 1 ? "s" : ""}`}
                    </p>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <Tip color={C.V1}>RIPv1 works in this lab only because every network is already a whole /24. Subnet them and the guess breaks.</Tip>
    </Shell>
  );
}

/* ───────────────────────── 6. auto-summary lab ───────────────────────── */

type AChip = { from: string; to: string; label: string; color: string; delay: number };
type AStep = {
  phase: number; title: string; text: string; chips: AChip[]; frame?: Frame; accept?: string[];
  rows: number; fresh?: number; hit?: number[]; ping?: boolean;
};
const NP: Record<string, P> = {
  R1: { x: 110, y: 85 }, R2: { x: 300, y: 85 }, R3: { x: 490, y: 85 },
  PC1: { x: 110, y: 200 }, PC2: { x: 300, y: 200 }, PC3: { x: 490, y: 200 },
};
const ASPH = ["1 · Addresses", "2 · Advertise", "3 · R2 table", "4 · Ping test"];

function rowsFor(sum: boolean): [string, string, string][] {
  return [
    ["10.10.10.0/30", "connected", "0"],
    ["10.10.10.4/30", "connected", "0"],
    ["192.168.10.32/27", "connected", "0"],
    sum ? ["192.168.10.0/24", "via R1 (10.10.10.1)", "1"] : ["192.168.10.0/27", "via R1 (10.10.10.1)", "1"],
    sum ? ["192.168.10.0/24", "via R3 (10.10.10.6)", "1"] : ["192.168.10.64/27", "via R3 (10.10.10.6)", "1"],
  ];
}

function buildAS(sum: boolean): AStep[] {
  const adv = (real: string) => (sum ? `${real.split("/")[0]}/24 (summarized)` : real);
  return [
    {
      phase: 0, title: "Step 1: the addressing of the RIPv2 lab",
      text: "One block, 192.168.10.0/24, is cut into /27 LANs: R1 has 192.168.10.0/27, R2 has 192.168.10.32/27 and R3 has 192.168.10.64/27. The router links are in a different block, 10.10.10.x/30. The LANs of R1 and R3 are separated by the 10.x links. This is a discontiguous network.",
      chips: [], rows: 3,
    },
    {
      phase: 1, title: "Step 2: R1 advertises its LAN to R2",
      text: sum
        ? "R1 sends the update out of a 10.x interface, but the route belongs to a different major network (192.168.x.x). Auto-summary kicks in and R1 advertises 192.168.10.0/24 instead of /27. The /27 detail is thrown away."
        : "With no auto-summary, R1 advertises exactly what it has: 192.168.10.0/27, mask included.",
      chips: [{ from: "R1", to: "R2", label: adv("192.168.10.0/27").replace(" (summarized)", ""), color: sum ? C.RED : C.V2, delay: 0 }],
      frame: [["Dest IP", "224.0.0.9"], ["Real route", "192.168.10.0/27"], ["Sent out of", "10.10.10.1/30"], ["Advertised as", adv("192.168.10.0/27")]],
      accept: ["R2"], rows: 4, fresh: 3,
    },
    {
      phase: 1, title: "Step 2: R3 advertises its LAN to R2",
      text: sum
        ? "R3 does the same. Its real LAN is 192.168.10.64/27, but it advertises 192.168.10.0/24. Now R2 hears the same /24 from two directions."
        : "R3 advertises 192.168.10.64/27. R2 now has two different routes, one for each LAN.",
      chips: [{ from: "R3", to: "R2", label: adv("192.168.10.64/27").replace(" (summarized)", ""), color: sum ? C.RED : C.V2, delay: 0 }],
      frame: [["Dest IP", "224.0.0.9"], ["Real route", "192.168.10.64/27"], ["Sent out of", "10.10.10.6/30"], ["Advertised as", adv("192.168.10.64/27")]],
      accept: ["R2"], rows: 5, fresh: 4,
    },
    {
      phase: 2, title: "Step 3: R2 builds its routing table",
      text: sum
        ? "R2 has 192.168.10.0/24 via R1 and 192.168.10.0/24 via R3, both at metric 1. It cannot tell which one really leads to 192.168.10.70, so it load-balances between them. Its own LAN is still safe: the connected /27 is more specific than the /24, and routers always pick the longest match."
        : "R2 has one exact route per LAN. For 192.168.10.70 the longest match is 192.168.10.64/27 via R3. There is nothing to guess.",
      chips: [], rows: 5, hit: sum ? [3, 4] : [4],
    },
    {
      phase: 3, title: "Step 4: ping from PC1 (192.168.10.10) to PC3 (192.168.10.70)",
      text: sum
        ? "Pings that R2 sends via R3 arrive. Pings that R2 sends via R1 reach a router that has no idea where 192.168.10.64/27 is, so they bounce back or are dropped. The result: pings that work some of the time."
        : "Every ping follows the exact /27 route through R3 and arrives. All six pings succeed.",
      chips: sum
        ? [
            { from: "R2", to: "R3", label: "ping 1", color: C.GREEN, delay: 0 },
            { from: "R2", to: "R1", label: "ping 2", color: C.RED, delay: 1.2 },
            { from: "R1", to: "R2", label: "bounces back", color: C.RED, delay: 2.4 },
          ]
        : [
            { from: "R2", to: "R3", label: "ping", color: C.GREEN, delay: 0 },
            { from: "R3", to: "PC3", label: "ping", color: C.GREEN, delay: 1.2 },
          ],
      rows: 5, hit: sum ? [3, 4] : [4], ping: true,
    },
  ];
}

export function AutoSummaryLab() {
  const [sum, setSum] = useState(true);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const steps = buildAS(sum);
  const N = steps.length;
  const cur = step > 0 ? steps[step - 1] : null;
  const done = step >= N;
  const curPhase = cur ? cur.phase : -1;
  const rows = rowsFor(sum);
  const shown = cur ? cur.rows : 0;
  const results = [true, !sum ? true : false, true, !sum ? true : false, true, !sum ? true : false].map((_, i) => (sum ? i % 2 === 0 : true));
  const reset = () => { setStep(0); setPlaying(false); };
  const maxD = cur ? Math.max(0, ...cur.chips.map((c) => c.delay)) : 0;
  const badgeDelay = (maxD + 1) * 1.2 * SLOW;

  return (
    <Shell title="RIPv2 lab (simplified): why you need no auto-summary" desc="Your RIPv2 lab subnets one block into /27 LANs. Flip auto-summary on and off, step through the updates, and see why pings fail some of the time.">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => { setSum((v) => !v); reset(); }} style={{ background: sum ? C.RED : C.GREEN, color: "#fff" }}>
          Auto-summary: {sum ? "ON (default)" : "OFF (no auto-summary)"}
        </Button>
        <Badge variant="secondary" style={{ color: sum ? C.RED : C.GREEN }}>{sum ? "Masks get thrown away" : "Masks are kept"}</Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        {ASPH.map((label, i) => (
          <span key={label} className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
            style={i === curPhase ? { background: C.V2, borderColor: C.V2, color: "#fff" } : i < curPhase ? { borderColor: `${C.V2}66`, background: `${C.V2}18`, color: C.V2 } : { color: C.GREY }}>
            {label}
          </span>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 270" className="mx-auto min-w-[560px] max-w-[760px]" role="img" aria-label="Three routers with /27 LANs joined by 10.x links">
          <line {...lineProps(NP.R1, NP.R2)} stroke={C.V2} strokeOpacity={0.5} strokeWidth={2.5} strokeDasharray="7 6" className="rp-dash" />
          <line {...lineProps(NP.R2, NP.R3)} stroke={C.V2} strokeOpacity={0.5} strokeWidth={2.5} strokeDasharray="7 6" className="rp-dash" />
          {(["R1", "R2", "R3"] as const).map((r, i) => <line key={r} {...lineProps(NP[r], NP[`PC${i + 1}`])} stroke={C.GREY} strokeOpacity={0.4} strokeWidth={2} strokeDasharray="7 6" className="rp-dash" />)}
          <text x={205} y={70} textAnchor="middle" fontSize={10} fontFamily={mono} fill={C.TEAL} fontWeight={700}>10.10.10.0/30</text>
          <text x={395} y={70} textAnchor="middle" fontSize={10} fontFamily={mono} fill={C.TEAL} fontWeight={700}>10.10.10.4/30</text>
          <text x={205} y={102} textAnchor="middle" fontSize={9} fontFamily={mono} fill={C.GREY}>.1 | .2</text>
          <text x={395} y={102} textAnchor="middle" fontSize={9} fontFamily={mono} fill={C.GREY}>.5 | .6</text>
          {(["R1", "R2", "R3"] as const).map((r) => (
            <g key={r}>
              <Node p={NP[r]} e="📡" l={r} stroke={cur?.accept?.includes(r) ? C.GREEN : C.V2} sw={cur?.accept?.includes(r) ? 4 : 2.5} />
              {cur?.accept?.includes(r) && !cur.ping && (
                <text key={`${step}-${r}`} x={NP[r].x} y={NP[r].y - 38} textAnchor="middle" fontSize={11} fontWeight={700} fill={C.GREEN} className="rp-pop" style={{ animationDelay: `${badgeDelay}s` }}>✓ hears update</text>
              )}
            </g>
          ))}
          <Node p={NP.PC1} e="💻" l="PC1" stroke={C.GREY} sub="192.168.10.10" />
          <Node p={NP.PC2} e="💻" l="PC2" stroke={C.GREY} sub="192.168.10.40" />
          <Node p={NP.PC3} e="💻" l="PC3" stroke={cur?.ping ? (sum ? C.AMBER : C.GREEN) : C.GREY} sub="192.168.10.70" sw={cur?.ping ? 4 : 2.5} />
          <text x={110} y={262} textAnchor="middle" fontSize={10} fontFamily={mono} fill={C.V2}>192.168.10.0/27</text>
          <text x={300} y={262} textAnchor="middle" fontSize={10} fontFamily={mono} fill={C.V2}>192.168.10.32/27</text>
          <text x={490} y={262} textAnchor="middle" fontSize={10} fontFamily={mono} fill={C.V2}>192.168.10.64/27</text>
          {cur?.chips.map((c, i) => <Chip key={`${step}-${sum}-${i}`} a={NP[c.from]} b={NP[c.to]} label={c.label} color={c.color} dur={1.2 * SLOW} delay={c.delay * SLOW} mode="once" />)}
        </svg>
      </div>

      <div className="rounded-xl border bg-background p-4">
        {cur ? (
          <div key={`${step}-${sum}`} className="rp-fade flex flex-col gap-3">
            <p className="text-xs text-muted-foreground">Step {step} of {N}</p>
            <p className="text-sm font-semibold">{cur.title}</p>
            <p className="text-xs leading-5 text-muted-foreground">{cur.text}</p>
            {cur.frame && <FrameTable frame={cur.frame} />}
          </div>
        ) : (
          <p className="text-xs leading-5 text-muted-foreground">Press Start to follow the updates. Run it once with auto-summary ON and once with it OFF.</p>
        )}
      </div>

      <Stepper step={step} N={N} playing={playing} setStep={setStep} setPlaying={setPlaying} />

      {shown > 0 && (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[460px] text-xs">
            <thead className="bg-muted/50"><tr>{["R2 routing table", "Next hop", "Metric"].map((h) => <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {rows.slice(0, shown).map((r, i) => {
                const hit = cur?.hit?.includes(i);
                const fresh = cur?.fresh === i;
                return (
                  <tr key={`${i}-${sum}-${step}`} className={`border-t ${fresh ? "rp-fade" : ""}`}
                    style={hit ? { color: sum ? C.RED : C.GREEN, fontWeight: 600, background: `${sum ? C.RED : C.GREEN}10` } : fresh ? { color: C.GREEN, fontWeight: 700 } : undefined}>
                    <td className="px-3 py-2 font-mono">{r[0]}</td><td className="px-3 py-2 font-mono">{r[1]}</td><td className="px-3 py-2 font-mono">{r[2]}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {cur?.hit && <p className="border-t bg-muted/30 px-3 py-2 text-[11px] text-muted-foreground">Highlighted: the route(s) that match 192.168.10.70. {sum ? "Two equal routes, so R2 load-balances." : "One exact route."}</p>}
        </div>
      )}

      {cur?.ping && (
        <div key={`ping-${sum}`} className="rounded-xl border bg-background p-4">
          <p className="mb-2 text-xs font-medium">Six pings to 192.168.10.70</p>
          <div className="grid grid-cols-6 gap-2">
            {results.map((ok, i) => (
              <div key={i} className="rp-pop rounded-md border-2 py-2 text-center text-xs font-semibold" style={{ borderColor: ok ? C.GREEN : C.RED, background: `${ok ? C.GREEN : C.RED}14`, color: ok ? C.GREEN : C.RED, animationDelay: `${(i * 0.3 + 1) * SLOW}s` }}>
                {i + 1} {ok ? "✓" : "✕"}
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs font-medium" style={{ color: sum ? C.RED : C.GREEN }}>
            {sum ? "Only half of the pings arrive. This is the discontiguous network problem." : "All pings arrive. No summarizing means no lost detail."}
          </p>
        </div>
      )}
      <Tip color={sum ? C.RED : C.GREEN}>Auto-summary throws away the /27 detail when a route crosses into a different major network. Turn it off with no auto-summary.</Tip>
    </Shell>
  );
}

/* ───────────────────────── 7. summary check ───────────────────────── */

const NETS: { n: string; len: number; lab: string }[] = [
  { n: "192.168.1.0", len: 24, lab: "RIPv1 lab" },
  { n: "192.168.50.0", len: 24, lab: "RIPv1 lab" },
  { n: "192.168.10.0", len: 27, lab: "RIPv2 lab" },
  { n: "192.168.10.64", len: 27, lab: "RIPv2 lab" },
  { n: "192.168.10.128", len: 27, lab: "RIPv2 lab" },
  { n: "10.10.10.0", len: 30, lab: "RIPv2 lab" },
  { n: "10.10.10.16", len: 30, lab: "RIPv2 lab" },
];

const summaryOf = (ip: string, defLen: number) => {
  const o = ip.split(".").map(Number);
  return o.map((v, i) => (i < defLen / 8 ? v : 0)).join(".");
};

export function SummaryCheck() {
  const [i, setI] = useState(2);
  const x = NETS[i];
  const k = CLASSES[classIndex(Number(x.n.split(".")[0]))];
  const defLen = Number(k.mask.slice(1));
  const lost = x.len > defLen;
  const sumNet = `${summaryOf(x.n, defLen)}/${defLen}`;

  return (
    <Shell title="Which networks lose their mask when summarized?" desc="Auto-summary rounds a route to its classful boundary. Pick a network from your two labs and see how many bits of subnet detail disappear.">
      <Pills items={NETS.map((n, idx) => ({ id: String(idx), label: `${n.n}/${n.len}`, color: n.lab === "RIPv1 lab" ? C.V1 : C.V2 }))} sel={String(i)} set={(v) => setI(Number(v))} color={C.V2} />
      <div key={i} className="rp-fade rounded-xl border bg-background p-4" style={{ borderColor: lost ? `${C.RED}88` : `${C.GREEN}88` }}>
        <p className="text-xs text-muted-foreground">{x.lab}</p>
        <p className="text-sm font-semibold">{x.n}/{x.len} is Class {k.c}, so its classful boundary is {k.mask}</p>
        <div className="mt-3 grid grid-cols-8 gap-1 sm:grid-cols-16" style={{ gridTemplateColumns: "repeat(16, minmax(0, 1fr))" }}>
          {Array.from({ length: 32 }, (_, b) => {
            const c = b < defLen ? C.V2 : b < x.len ? C.AMBER : C.GREY;
            return <span key={b} className="rp-pop h-5 rounded-sm" style={{ background: c, opacity: b < defLen || b < x.len ? 1 : 0.3, animationDelay: `${b * 0.02 * SLOW}s` }} />;
          })}
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-[11px]">
          <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: C.V2 }} />classful network bits</span>
          <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: C.AMBER }} />subnet bits (lost in a summary)</span>
          <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: C.GREY, opacity: 0.4 }} />host bits</span>
        </div>
        <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
          <p className="rounded-lg border px-3 py-2"><span className="text-muted-foreground">Real route: </span><span className="font-mono font-semibold">{x.n}/{x.len}</span></p>
          <p className="rounded-lg border px-3 py-2"><span className="text-muted-foreground">Summarized to: </span><span className="font-mono font-semibold">{sumNet}</span></p>
          <p className="rounded-lg border px-3 py-2 font-semibold" style={{ color: lost ? C.RED : C.GREEN }}>{lost ? `✕ ${x.len - defLen} subnet bits lost` : "✓ nothing lost"}</p>
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          {lost
            ? "The summary matches the whole classful network, not just this subnet. Other routers can no longer tell the subnets apart. With a discontiguous network this causes wrong or unequal routing."
            : "The route is already a complete classful network, so summarizing changes nothing. This is why your RIPv1 lab works with no extra command."}
        </p>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[420px] text-xs">
          <thead className="bg-muted/50"><tr>{["Lab", "Addressing", "Summary hurts?"].map((h) => <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody>
            <tr className="border-t"><td className="px-3 py-2 font-semibold" style={{ color: C.V1 }}>RIPv1 lab</td><td className="px-3 py-2">Ten different 192.168.X.0/24 networks</td><td className="px-3 py-2" style={{ color: C.GREEN }}>No</td></tr>
            <tr className="border-t"><td className="px-3 py-2 font-semibold" style={{ color: C.V2 }}>RIPv2 lab</td><td className="px-3 py-2">/27 LANs cut from 192.168.10.0/24, /30 links in 10.10.10.0</td><td className="px-3 py-2" style={{ color: C.RED }}>Yes, unless turned off</td></tr>
          </tbody>
        </table>
      </div>
      <Tip color={lost ? C.RED : C.GREEN}>If a route is already a full classful network, summarizing is harmless. If it is a subnet, summarizing erases detail.</Tip>
    </Shell>
  );
}

/* ───────────────────────── 8. config builder ───────────────────────── */

type CfgLine = { cmd: string; indent: boolean; easy: string };

const CFG: Record<VId, CfgLine[]> = {
  v1: [
    { cmd: "router rip", indent: false, easy: "Starts the RIP routing process. RIPv1 is the default, so no version command is needed." },
    { cmd: "network 192.168.1.0", indent: true, easy: "Run RIP on the interface in 192.168.1.0 (R1's LAN) and advertise that network." },
    { cmd: "network 192.168.10.0", indent: true, easy: "The same for the link to R2." },
    { cmd: "network 192.168.50.0", indent: true, easy: "The same for the link to R5. Network statements are classful, so you write the whole classful network." },
  ],
  v2: [
    { cmd: "router rip", indent: false, easy: "Starts the RIP routing process." },
    { cmd: "version 2", indent: true, easy: "Switches from RIPv1 to RIPv2: masks in updates and multicast to 224.0.0.9." },
    { cmd: "no auto-summary", indent: true, easy: "Stops the router from summarizing routes to the classful boundary. Without it, the /27 and /30 detail is lost in your lab." },
    { cmd: "network 10.0.0.0", indent: true, easy: "Run RIP on every interface in the 10.0.0.0 block, which covers the 10.10.10.x/30 router links." },
    { cmd: "network 192.168.10.0", indent: true, easy: "Run RIP on the LAN interface in the 192.168.10.0 block, which covers the /27 LAN." },
  ],
};

export function ConfigBuilder() {
  const [ver, setVer] = useState<VId>("v2");
  const [nas, setNas] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const col = ver === "v1" ? C.V1 : C.V2;
  const lines = CFG[ver].filter((l) => ver === "v1" || nas || l.cmd !== "no auto-summary");
  const missing = ver === "v2" && !nas;

  return (
    <Shell title="Router configuration, line by line" desc="The commands for R1 in each lab. Tap a line to see what it does, and try leaving out no auto-summary.">
      <Pills items={[{ id: "v1" as VId, label: "RIPv1 lab (R1)", color: C.V1 }, { id: "v2" as VId, label: "RIPv2 lab (R1)", color: C.V2 }]} sel={ver} set={(v) => { setVer(v); setOpen(null); }} color={col} />
      {ver === "v2" && (
        <Button size="sm" variant="outline" className="self-start" onClick={() => { setNas((v) => !v); setOpen(null); }} style={nas ? { background: C.GREEN, color: "#fff" } : { background: C.RED, color: "#fff" }}>
          no auto-summary: {nas ? "included" : "left out"}
        </Button>
      )}
      <div key={`${ver}-${nas}`} className="rp-fade rounded-xl border bg-background p-4" style={{ borderColor: `${col}88` }}>
        <div className="flex flex-col gap-1.5">
          {lines.map((l, i) => {
            const on = open === i;
            return (
              <button key={l.cmd} onClick={() => setOpen(on ? null : i)} className="rounded-md border px-3 py-2 text-left text-xs transition-colors hover:bg-muted/40"
                style={on ? { borderColor: col, background: `${col}10` } : undefined}>
                <span className="font-mono font-semibold" style={{ paddingLeft: l.indent ? 14 : 0, color: l.cmd === "no auto-summary" ? C.GREEN : undefined }}>{l.cmd}</span>
                {on && <span className="rp-fade mt-1 block leading-5 text-muted-foreground" style={{ paddingLeft: l.indent ? 14 : 0 }}>💬 {l.easy}</span>}
              </button>
            );
          })}
        </div>
      </div>
      {missing && (
        <p className="rp-fade rounded-xl border-2 bg-background p-4 text-xs leading-5" style={{ borderColor: C.RED, color: C.RED }}>
          Without no auto-summary, RIPv2 still summarizes by default. Routes from the 192.168.10.x /27 LANs are advertised as 192.168.10.0/24, and the discontiguous network problem returns.
        </p>
      )}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[460px] text-xs">
          <thead className="bg-muted/50"><tr>{["", "RIPv1 lab R1", "RIPv2 lab R1"].map((h) => <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {[["Interfaces", "192.168.1.1, 192.168.10.1, 192.168.50.1", "192.168.10.1/27, 10.10.10.1/30, 10.10.10.18/30"], ["Networks announced", "three 192.168.X.0 networks", "network 10.0.0.0 and 192.168.10.0"], ["Extra commands", "none", "version 2, no auto-summary"]].map((r) => (
              <tr key={r[0]} className="border-t">
                <td className="px-3 py-2 font-semibold">{r[0]}</td>
                <td className="px-3 py-2 font-mono" style={ver === "v1" ? { background: `${C.V1}10`, color: C.V1 } : undefined}>{r[1]}</td>
                <td className="px-3 py-2 font-mono" style={ver === "v2" ? { background: `${C.V2}10`, color: C.V2 } : undefined}>{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Tip color={col}>{ver === "v1" ? "RIPv1 needs only network statements, because every network is a full classful /24." : "For a subnetted lab, RIPv2 needs three things: version 2, no auto-summary and the network statements."}</Tip>
    </Shell>
  );
}

/* ───────────────────────── 9. quiz ───────────────────────── */

const QS: { q: string; o: string[]; a: number; why: string }[] = [
  { q: "Which RIP version is a classful routing protocol?", o: ["RIPv1", "RIPv2", "Both", "Neither"], a: 0, why: "RIPv1 is classful. RIPv2 is classless." },
  { q: "Which address does RIPv1 use for its updates?", o: ["224.0.0.9", "255.255.255.255", "192.168.1.1", "10.0.0.1"], a: 1, why: "The Layer 3 broadcast address 255.255.255.255." },
  { q: "Which address does RIPv2 use for its updates?", o: ["224.0.0.9", "255.255.255.255", "127.0.0.1", "0.0.0.0"], a: 0, why: "The multicast address 224.0.0.9." },
  { q: "Which version supports VLSM?", o: ["RIPv1", "RIPv2", "Both", "Neither"], a: 1, why: "RIPv2 supports both FLSM and VLSM. RIPv1 supports neither." },
  { q: "Which version supports FLSM?", o: ["RIPv1", "RIPv2", "Both", "Neither"], a: 1, why: "Only RIPv2. RIPv1 supports classful networks only." },
  { q: "Does a RIPv1 update contain the subnet mask?", o: ["Yes, always", "No, the receiver guesses", "Only for Class A", "Only on multicast"], a: 1, why: "RIPv1 sends no mask. The receiver guesses from the class or its own interface mask." },
  { q: "What is the default mask of a Class C network?", o: ["/8", "/16", "/24", "/27"], a: 2, why: "Class C (192 to 223) uses /24." },
  { q: "What does auto-summary do to 192.168.10.0/27 when it is advertised out of a 10.x interface?", o: ["Keeps /27", "Advertises 192.168.10.0/24", "Advertises 10.0.0.0/8", "Drops the route"], a: 1, why: "It summarizes to the classful boundary of the route, which is /24 for a 192.168 address." },
  { q: "Why do pings fail some of the time in the RIPv2 lab with auto-summary on?", o: ["The cables are bad", "R2 sees 192.168.10.0/24 from two routers and load-balances, some paths dead-end", "RIPv2 has no routes", "The PCs are off"], a: 1, why: "The /27 detail is lost, so R2 has two equal /24 routes and some packets go the wrong way." },
  { q: "Which command stops RIPv2 from summarizing?", o: ["version 2", "no auto-summary", "network 10.0.0.0", "router rip"], a: 1, why: "no auto-summary." },
  { q: "Why does the RIPv1 lab work with no extra command?", o: ["It uses multicast", "Every network is already a full /24", "RIPv1 has no summarizing", "It uses VLSM"], a: 1, why: "Summarizing a full /24 to /24 changes nothing." },
  { q: "R2 has connected 192.168.10.32/27 and a learned 192.168.10.0/24. For its own LAN, which wins?", o: ["The /24", "The /27, the longest match", "Neither", "Whichever is older"], a: 1, why: "Routers always pick the longest match, so the connected /27 wins." },
  { q: "Who listens to updates sent to 224.0.0.9?", o: ["Every device", "Only RIPv2 routers", "Only PCs", "Only switches"], a: 1, why: "Multicast reaches only the group that listens: RIPv2 routers." },
];

export function RipQuiz() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= QS.length;
  const q = QS[Math.min(i, QS.length - 1)];

  return (
    <Shell title="RIPv1 vs RIPv2 check" desc="Thirteen quick questions." badge="Practice">
      {done ? (
        <div className="rp-fade rounded-xl border bg-background p-4 text-sm">
          <p className="font-semibold">You scored {score} out of {QS.length}.</p>
          <p className="mt-1 text-xs text-muted-foreground">{score === QS.length ? "Perfect score." : "Revisit the labs above for the ones you missed."}</p>
        </div>
      ) : (
        <div key={i} className="rp-fade rounded-xl border bg-background p-4">
          <p className="text-xs text-muted-foreground">Question {i + 1} of {QS.length}</p>
          <p className="mt-1 text-sm font-medium">{q.q}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {q.o.map((o, k) => {
              const right = pick !== null && k === q.a;
              const wrong = pick === k && k !== q.a;
              return (
                <Button key={o} size="sm" variant="outline" disabled={pick !== null}
                  onClick={() => { setPick(k); if (k === q.a) setScore((s) => s + 1); }}
                  style={right ? { background: C.GREEN, color: "#fff", opacity: 1 } : wrong ? { background: C.RED, color: "#fff", opacity: 1 } : undefined}>
                  {o}
                </Button>
              );
            })}
          </div>
          {pick !== null && (
            <p className="rp-fade mt-3 text-xs leading-5" style={{ color: pick === q.a ? C.GREEN : C.RED }}>
              {pick === q.a ? "Correct. " : "Not quite. "}<span className="text-muted-foreground">{q.why}</span>
            </p>
          )}
        </div>
      )}
      <div className="flex gap-2">
        {!done && pick !== null && <Button size="sm" onClick={() => { setPick(null); setI((x) => x + 1); }}>{i === QS.length - 1 ? "See score" : "Next question"}</Button>}
        <Button size="sm" variant="ghost" onClick={() => { setI(0); setPick(null); setScore(0); }}>Restart</Button>
      </div>
    </Shell>
  );
}

/* ───────────────────────── main export ───────────────────────── */

export function RipVersions() {
  return (
    <div>
      <style>{`
        @keyframes rp-move { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 90% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x1), var(--y1)); } }
        @keyframes rp-travel { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 100% { opacity: 1; transform: translate(var(--x1), var(--y1)); } }
        @keyframes rp-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
        @keyframes rp-dash { to { stroke-dashoffset: -26; } }
        @keyframes rp-pop { 0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: scale(1); } }
        .rp-pkt { animation: rp-move 2s linear infinite both; }
        .rp-once { animation-name: rp-travel; animation-iteration-count: 1; animation-timing-function: ease-in-out; animation-fill-mode: both; }
        .rp-fade { animation: rp-fade ${0.5 * SLOW}s ease-out both; }
        .rp-dash { animation: rp-dash ${1.2 * SLOW}s linear infinite; }
        .rp-pop { animation: rp-pop ${0.4 * SLOW}s ease-out both; transform-box: fill-box; transform-origin: center; }
        @media (prefers-reduced-motion: reduce) { .rp-pkt, .rp-fade, .rp-dash, .rp-pop { animation: none; opacity: 1; } .rp-pkt { transform: translate(var(--x1), var(--y1)); } }
      `}</style>
      <p className="text-sm text-muted-foreground">
        RIPv2 improved on RIPv1 by supporting classless addressing (FLSM and VLSM) and by switching from broadcast to multicast (224.0.0.9) updates.
      </p>
      <VersionCompare />
      <ClassLab />
      <MaskLab />
      <UpdateLab />
      <RipV1Walk />
      <AutoSummaryLab />
      <SummaryCheck />
      <ConfigBuilder />
      <RipQuiz />
    </div>
  );
}

export default RipVersions;