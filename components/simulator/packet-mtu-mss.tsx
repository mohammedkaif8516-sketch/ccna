"use client";

import { useState, useEffect, type CSSProperties, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * PacketMtuMss
 *
 * Exported components:
 * 1. PacketStructureLab: a packet split into headers and payload, showing how MTU and MSS relate.
 * 2. HandshakeLab: step-by-step TCP handshake where both sides settle on the MSS and the effective MTU.
 * 3. WorkedExampleLab: the 1500 MTU client question, with a before and after negotiation lab.
 * 4. QuickReferenceLab: MTU, MSS and headers side by side with size bars and a table.
 *
 * Rule to remember: MSS is the usable payload once headers are subtracted from the MTU, and it is negotiated during the TCP handshake.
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
    <g className="mt-pkt" style={{ "--x0": `${x0}px`, "--y0": `${y0}px`, "--x1": `${x1}px`, "--y1": `${y1}px`, animationDuration: `${dur}s`, animationDelay: `${delay}s` } as CSSProperties}>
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
          {open === i && <span className="mt-1 block text-muted-foreground mt-fade">💬 {f.simple}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------- Data ---------------------------------- */

// Section 1: packet structure
type Part = "mtu" | "hdr" | "mss";
type PartInfo = { id: Part; label: string; title: string; text: string; value: string; color: string };
const PARTS: PartInfo[] = [
  { id: "mtu", label: "MTU (whole packet)", title: "MTU: the size used for the whole packet", text: "The MTU covers the headers and the payload together. In the worked example the MTU used is 1400.", value: "1400", color: C.AMBER },
  { id: "hdr", label: "Headers", title: "Headers", text: "Headers sit at the front of the packet. Their size is subtracted from the MTU to find the MSS.", value: "40", color: C.ORANGE },
  { id: "mss", label: "Payload (MSS)", title: "MSS (Maximum Segment Size)", text: "The MSS is the usable payload size once the headers are subtracted from the MTU. In the example it is 1360.", value: "1360", color: C.BLUE },
];
const PACKET_FACTS: Fact[] = [
  { text: "MSS is the usable payload size once headers are subtracted from the MTU.", simple: "Some of the packet is used by headers. The space left for your data is the MSS." },
  { text: "The MSS gets negotiated during the TCP handshake.", simple: "The two devices agree on it before the real data starts to flow." },
];

// Section 2: handshake walkthrough
type NodeId = "client" | "server";
type RowId = "cmtu" | "mss" | "eff";
type Pk = { from: NodeId; to: NodeId; label: string; delay: number };
type Mut = { row: RowId; value: string };
type Step = { phase: number; title: string; text: string; packets: Pk[]; focus: NodeId[]; accept: NodeId[]; mutations: Mut[] };
const NODE_POS: Record<NodeId, P> = { client: { x: 120, y: 110 }, server: { x: 480, y: 110 } };
const HNODES: { id: NodeId; e: string; l: string; sub: string }[] = [
  { id: "client", e: "💻", l: "Client", sub: "Starts the handshake" },
  { id: "server", e: "🖥️", l: "Server", sub: "Other device" },
];
const PHASES: { id: number; label: string }[] = [
  { id: 1, label: "1. Start" },
  { id: 2, label: "2. Reply" },
  { id: 3, label: "3. Settle" },
  { id: 4, label: "4. Result" },
];
const STEPS: Step[] = [
  { phase: 1, title: "The client starts the TCP handshake", text: "The client sends the first message. The client has a 1500 MTU.", packets: [{ from: "client", to: "server", label: "SYN", delay: 0 }], focus: ["client"], accept: [], mutations: [{ row: "cmtu", value: "1500" }] },
  { phase: 2, title: "The server replies", text: "The server answers. Now both devices compare what each one supports.", packets: [{ from: "server", to: "client", label: "SYN-ACK", delay: 0 }], focus: ["server", "client"], accept: [], mutations: [] },
  { phase: 3, title: "Both settle on the MSS", text: "Both devices settle on the MSS supported by both. Here that is 1360.", packets: [{ from: "client", to: "server", label: "ACK", delay: 0 }], focus: ["client", "server"], accept: ["client", "server"], mutations: [{ row: "mss", value: "1360" }] },
  { phase: 4, title: "The MTU used is 1400, not 1500", text: "With an MSS of 1360, the effective MTU used for this communication is 1400.", packets: [{ from: "client", to: "server", label: "data 1400", delay: 0 }, { from: "server", to: "client", label: "data 1400", delay: 1 }], focus: ["client", "server"], accept: ["client", "server"], mutations: [{ row: "eff", value: "1400" }] },
];
const HROWS: { id: RowId; label: string; color: string }[] = [
  { id: "cmtu", label: "Client MTU", color: C.LBLUE },
  { id: "mss", label: "MSS both sides support", color: C.BLUE },
  { id: "eff", label: "Effective MTU used", color: C.GREEN },
];
type Settings = Record<RowId, string | null>;
const applySteps = (list: Step[]): Settings => {
  const s: Settings = { cmtu: null, mss: null, eff: null };
  list.forEach((st) => st.mutations.forEach((m) => { s[m.row] = m.value; }));
  return s;
};
const HAND_FACTS: Fact[] = [
  { text: "During the TCP handshake, both devices negotiate the MTU.", simple: "Before sending data, the two devices talk and agree on a packet size." },
  { text: "They settle on the MSS (Maximum Segment Size) supported by both.", simple: "The size must work for both devices, so they pick one that both can handle." },
];

// Section 3: worked example
type Mode = "before" | "after";
const MODES: { id: Mode; label: string }[] = [
  { id: "before", label: "Client alone" },
  { id: "after", label: "After the handshake" },
];
const MODE_INFO: Record<Mode, { title: string; text: string; chip: string; color: string; bar: number }> = {
  before: { title: "The client alone", text: "On its own, the client has a 1500 MTU. But the other side has not agreed to this yet.", chip: "1500", color: C.LBLUE, bar: 100 },
  after: { title: "After the TCP handshake", text: "Both sides settled on an MSS of 1360. So the effective MTU used is 1400.", chip: "1400", color: C.GREEN, bar: 93 },
};
const QUESTION = "A client has a 1500 MTU and is communicating over the internet. What MTU is actually used for this communication?";
const ANSWER_TITLE = "Answer: 1400";
const ANSWER_TEXT = "During the TCP handshake, both sides negotiate the MTU and settle on the MSS supported by both devices. Here, 1360 is the supported MSS, so the effective MTU used is 1400.";
const EX_FACTS: Fact[] = [
  { text: "A client has a 1500 MTU and is communicating over the internet.", simple: "The client starts with a limit of 1500, but that is not the final number." },
  { text: "The MTU actually used is 1400.", simple: "1400 is what both sides end up using for this communication." },
  { text: "1360 is the supported MSS, so the effective MTU used is 1400.", simple: "The MSS of 1360 plus 40 for headers makes 1400." },
];

// Section 4: quick reference
type Term = "client" | "eff" | "mss";
const TERMS: { id: Term; label: string; size: number; color: string; meaning: string; when: string }[] = [
  { id: "client", label: "Client MTU", size: 1500, color: C.LBLUE, meaning: "The MTU the client starts with.", when: "Before the handshake" },
  { id: "eff", label: "Effective MTU", size: 1400, color: C.GREEN, meaning: "The MTU actually used for this communication.", when: "Settled during the TCP handshake" },
  { id: "mss", label: "MSS", size: 1360, color: C.BLUE, meaning: "The usable payload once headers are subtracted from the MTU.", when: "Settled during the TCP handshake" },
];

/* -------------------------------- Section 1 -------------------------------- */

export function PacketStructureLab() {
  const [part, setPart] = useState<Part>("mtu");
  const info = PARTS.find((x) => x.id === part) ?? PARTS[0];
  const hdrOn = part === "mtu" || part === "hdr";
  const mssOn = part === "mtu" || part === "mss";
  return (
    <Shell title="1. Packet structure: MTU and MSS" desc="MSS is the payload left after headers are taken out of the MTU." badge="Explorer">
      <Pills items={PARTS.map((x) => ({ id: x.id, label: x.label }))} sel={part} set={setPart} color={C.AMBER} />
      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 170" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="A packet made of headers and payload. Together they make the MTU. The payload is the MSS.">
          <line x1={40} y1={44} x2={560} y2={44} strokeWidth={2.5} strokeDasharray="7 6" className="mt-dash"
            style={{ stroke: part === "mtu" ? C.AMBER : `${C.AMBER}88`, transition: "stroke .4s" }} />
          <text x={300} y={32} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-foreground">MTU = 1400 (example, the size used)</text>
          <rect x={40} y={62} width={90} height={60} rx={8} fill={C.ORANGE} stroke={part === "hdr" ? C.AMBER : "none"} strokeWidth={3}
            style={{ opacity: hdrOn ? 1 : 0.3, transition: "opacity .4s" }} />
          <text x={85} y={90} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">Headers</text>
          <text x={85} y={108} textAnchor="middle" fontSize={11} fontFamily={mono} fill="#fff">40</text>
          <rect x={130} y={62} width={430} height={60} rx={8} fill={C.BLUE} stroke={part === "mss" ? C.AMBER : "none"} strokeWidth={3}
            style={{ opacity: mssOn ? 1 : 0.3, transition: "opacity .4s" }} />
          <text x={345} y={90} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">Payload = MSS</text>
          <text x={345} y={108} textAnchor="middle" fontSize={11} fontFamily={mono} fill="#fff">1360</text>
          <text x={300} y={150} textAnchor="middle" fontSize={10} fill="#868e96">Not drawn to scale. 1360 + 40 = 1400.</text>
        </svg>
      </div>
      <div key={part} className="mt-fade rounded-xl border bg-background p-4" style={{ borderColor: `${info?.color}88` }}>
        <p className="text-sm font-semibold" style={{ color: info?.color }}>{info?.title}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{info?.text}</p>
        <p className="mt-2 font-mono text-xs">Example value: {info?.value}</p>
      </div>
      <FactRows facts={PACKET_FACTS} color={C.AMBER} />
      <Tip color={C.AMBER}>Think of a parcel box. The box is the MTU, the label and wrapping are the headers, and the space left for your item is the MSS.</Tip>
    </Shell>
  );
}

/* -------------------------------- Section 2 -------------------------------- */

export function HandshakeLab() {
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
    <Shell title="2. MTU and MSS negotiation" desc="Watch two devices settle on a size during the TCP handshake." badge="Walkthrough">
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
        <svg viewBox="0 0 600 200" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="A client and a server connected over the internet. Handshake messages travel between them.">
          <text x={300} y={52} textAnchor="middle" fontSize={30}>☁️</text>
          <text x={300} y={72} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-foreground">Internet</text>
          <line x1={NODE_POS.client.x + 28} y1={110} x2={NODE_POS.server.x - 28} y2={110} strokeWidth={2} strokeDasharray="7 6" className="mt-dash"
            style={{ stroke: s ? C.AMBER : "#868e9688", transition: "stroke .4s" }} />
          {HNODES.map((n) => {
            const focus = s ? s.focus.includes(n.id) : false;
            const settled = step >= 3;
            return <Node key={n.id} p={NODE_POS[n.id]} e={n.e} l={n.l} sub={n.sub} stroke={focus ? C.AMBER : settled ? C.GREEN : "#868e96"} />;
          })}
          {s && s.packets.map((p, i) => (
            <Chip key={`${step}-${i}`} a={NODE_POS[p.from]} b={NODE_POS[p.to]} r={28} label={p.label} color={C.LBLUE} dur={2 * SLOW} delay={p.delay} />
          ))}
          {s && s.accept.map((id, i) => (
            <g key={`acc-${step}-${id}`} className="mt-fade" style={{ animationDelay: `${(1.2 + i * 0.4) * SLOW}s` }}>
              <rect x={NODE_POS[id].x - 36} y={26} width={72} height={20} rx={6} fill={C.GREEN} />
              <text x={NODE_POS[id].x} y={40} textAnchor="middle" fontSize={10} fontWeight={600} fill="#fff">✓ agrees</text>
            </g>
          ))}
        </svg>
      </div>
      <div key={step} className="mt-fade rounded-xl border bg-background p-4" style={{ borderColor: `${C.AMBER}88` }}>
        {s ? (
          <>
            <p className="text-[11px] text-muted-foreground">Step {step} of {total}</p>
            <p className="text-sm font-semibold" style={{ color: C.AMBER }}>{s.title}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{s.text}</p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold" style={{ color: C.AMBER }}>Ready to start</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Press Start to watch the handshake settle on a size.</p>
          </>
        )}
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="min-w-[420px] w-full text-left text-xs">
          <thead className="bg-muted/50">
            <tr><th className="px-3 py-2">Setting</th><th className="px-3 py-2">Value</th></tr>
          </thead>
          <tbody>
            {HROWS.map((r) => {
              const val = now[r.id];
              const fresh = step > 0 && val !== null && val !== before[r.id];
              return (
                <tr key={r.id} className="border-t" style={fresh ? { background: `${C.GREEN}18`, fontWeight: 700, color: C.GREEN } : undefined}>
                  <td className="px-3 py-2" style={fresh ? undefined : { color: r.color, fontWeight: 600 }}>{r.label}</td>
                  <td className="px-3 py-2 font-mono">{val ?? "Not known yet"}</td>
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
      <FactRows facts={HAND_FACTS} color={C.BLUE} />
      <Tip color={C.BLUE}>Both devices negotiate during the TCP handshake and settle on the MSS supported by both.</Tip>
    </Shell>
  );
}

/* -------------------------------- Section 3 -------------------------------- */

export function WorkedExampleLab() {
  const [mode, setMode] = useState<Mode>("before");
  const [show, setShow] = useState<boolean>(false);
  const m = MODE_INFO[mode];
  const left: P = { x: 110, y: 100 };
  const mid: P = { x: 300, y: 100 };
  const right: P = { x: 490, y: 100 };
  return (
    <Shell title="3. Worked example" desc="A client with a 1500 MTU talks over the internet." badge="Lab">
      <div className="rounded-xl border bg-background p-4" style={{ borderColor: `${C.PURPLE}88` }}>
        <p className="text-[11px] text-muted-foreground">Question</p>
        <p className="mt-1 text-sm font-semibold" style={{ color: C.PURPLE }}>{QUESTION}</p>
        <Button size="sm" variant="outline" className="mt-3" onClick={() => setShow(!show)}>{show ? "Hide answer" : "Show answer"}</Button>
        {show && (
          <div className="mt-3 rounded-lg border px-3 py-2 mt-fade" style={{ borderColor: C.GREEN, background: `${C.GREEN}10` }}>
            <p className="text-sm font-semibold" style={{ color: C.GREEN }}>{ANSWER_TITLE}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{ANSWER_TEXT}</p>
          </div>
        )}
      </div>
      <Pills items={MODES} sel={mode} set={setMode} color={C.TEAL} />
      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 200" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="A client sends data over the internet to a server. The packet size label changes from 1500 to 1400 after the handshake.">
          <line x1={left.x + 28} y1={100} x2={mid.x - 28} y2={100} strokeWidth={2} strokeDasharray="7 6" className="mt-dash" style={{ stroke: `${m.color}88`, transition: "stroke .4s" }} />
          <line x1={mid.x + 28} y1={100} x2={right.x - 28} y2={100} strokeWidth={2} strokeDasharray="7 6" className="mt-dash" style={{ stroke: `${m.color}88`, transition: "stroke .4s" }} />
          <Node p={left} e="💻" l="Client" sub="MTU 1500" stroke={m.color} />
          <Node p={mid} e="☁️" l="Internet" stroke="#868e96" />
          <Node p={right} e="🖥️" l="Server" stroke={m.color} />
          <Chip key={`a-${mode}`} a={left} b={mid} label={m.chip} color={m.color} dur={2 * SLOW} delay={0} />
          <Chip key={`b-${mode}`} a={mid} b={right} label={m.chip} color={m.color} dur={2 * SLOW} delay={0.9} />
        </svg>
      </div>
      <div className="flex flex-col gap-2">
        {[{ label: "Client MTU", v: 1500, bar: 100, color: C.LBLUE }, { label: "MTU used", v: mode === "after" ? 1400 : 1500, bar: m.bar, color: m.color }].map((b) => (
          <div key={b.label} className="flex items-center gap-3 text-[11px]">
            <span className="w-20 shrink-0 font-semibold">{b.label}</span>
            <div className="h-3 flex-1 rounded-full bg-muted">
              <div className="h-3 rounded-full" style={{ width: `${b.bar}%`, background: b.color, transition: "width .5s, background .4s" }} />
            </div>
            <span className="w-10 shrink-0 text-right font-mono">{b.v}</span>
          </div>
        ))}
      </div>
      <div key={mode} className="mt-fade rounded-xl border bg-background p-4" style={{ borderColor: mode === "after" ? C.GREEN : `${C.AMBER}88` }}>
        <p className="text-sm font-semibold" style={{ color: mode === "after" ? C.GREEN : C.AMBER }}>{m.title}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{m.text}</p>
      </div>
      <FactRows facts={EX_FACTS} color={C.PURPLE} />
      <Tip color={C.PURPLE}>The client may start with 1500, but the MTU actually used is what both sides settle on: 1400.</Tip>
    </Shell>
  );
}

/* -------------------------------- Section 4 -------------------------------- */

export function QuickReferenceLab() {
  const [t, setT] = useState<Term>("eff");
  const cur = TERMS.find((x) => x.id === t) ?? TERMS[1];
  return (
    <Shell title="4. Quick reference" desc="The three numbers from the example side by side." badge="Compare">
      <Pills items={TERMS.map((x) => ({ id: x.id, label: x.label }))} sel={t} set={setT} color={cur?.color ?? C.GREEN} />
      <div className="flex flex-col gap-2">
        {TERMS.map((x) => (
          <div key={x.id} className="flex items-center gap-3 text-[11px]">
            <span className="w-24 shrink-0" style={{ fontWeight: x.id === t ? 700 : 400 }}>{x.label}</span>
            <div className="h-3 flex-1 rounded-full bg-muted">
              <div className="h-3 rounded-full" style={{ width: `${(x.size / 1500) * 100}%`, background: x.color, opacity: x.id === t ? 1 : 0.45, transition: "width .5s, opacity .4s" }} />
            </div>
            <span className="w-10 shrink-0 text-right font-mono">{x.size}</span>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="min-w-[560px] w-full text-left text-xs">
          <thead className="bg-muted/50">
            <tr><th className="px-3 py-2">Term</th><th className="px-3 py-2">Meaning</th><th className="px-3 py-2">Value in example</th><th className="px-3 py-2">When</th></tr>
          </thead>
          <tbody>
            {TERMS.map((x) => (
              <tr key={x.id} className="border-t" style={x.id === t ? { background: `${x.color}18`, fontWeight: 700 } : undefined}>
                <td className="px-3 py-2" style={{ color: x.color }}>{x.label}</td>
                <td className="px-3 py-2">{x.meaning}</td>
                <td className="px-3 py-2 font-mono">{x.size}</td>
                <td className="px-3 py-2">{x.when}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Tip color={C.AMBER}>Rule to remember: MSS is the usable payload once headers are subtracted from the MTU, and it is negotiated during the TCP handshake.</Tip>
    </Shell>
  );
}

/* ---------------------------------- Main ---------------------------------- */

export function PacketMtuMss() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-12">
      <style>{`
@keyframes mt-move { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 90% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x1), var(--y1)); } }
@keyframes mt-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
@keyframes mt-dash { to { stroke-dashoffset: -26; } }
@keyframes mt-pop  { 0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: scale(1); } }
@keyframes mt-ring { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.35); } }
@keyframes mt-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.mt-pkt  { animation: mt-move 2s linear infinite both; }
.mt-fade { animation: mt-fade ${0.5 * SLOW}s ease-out both; }
.mt-dash { animation: mt-dash ${1.2 * SLOW}s linear infinite; }
.mt-pop  { animation: mt-pop ${0.4 * SLOW}s ease-out both; transform-box: fill-box; transform-origin: center; }
.mt-ring { animation: mt-ring ${1.6 * SLOW}s ease-out infinite; }
.mt-shake { animation: mt-shake .4s ease-in-out; }
@media (prefers-reduced-motion: reduce) { .mt-pkt, .mt-fade, .mt-dash, .mt-pop, .mt-ring, .mt-shake { animation: none; opacity: 1; } .mt-pkt { transform: translate(var(--x1), var(--y1)); } }
`}</style>
      <h1 className="mt-6 text-xl font-bold">Packet structure and MTU/MSS negotiation</h1>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        MSS is the usable payload size once headers are subtracted from the MTU, and it gets negotiated during the TCP handshake.
      </p>
      <PacketStructureLab />
      <HandshakeLab />
      <WorkedExampleLab />
      <QuickReferenceLab />
    </div>
  );
}

export default PacketMtuMss;