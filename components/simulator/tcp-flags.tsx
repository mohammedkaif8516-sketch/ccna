"use client";

import { useState, useEffect, type CSSProperties, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * TcpFlags
 * 1. FlagsExplorer: pick a flag, see what it does, tap simple-word notes, and watch it travel.
 * 2. ConnectionLifecycle: step through open, data, urgent, push, close and reset using the flags.
 * 3. FlagBitsLab: switch flags on and off in a TCP packet and read what the packet means.
 * 4. ResetLab: pick a reason and see TCP end the connection with RST, with no handshake.
 * 5. FlagsReference: quick reference table of all six flags.
 * Rule to remember: TCP flags signal connection state and intent, from SYN to open a connection to RST to reset it.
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
    <g className="tf-pkt" style={{ "--x0": `${x0}px`, "--y0": `${y0}px`, "--x1": `${x1}px`, "--y1": `${y1}px`, animationDuration: `${dur}s`, animationDelay: `${delay}s` } as CSSProperties}>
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

const Pills = <T extends string>({ items, sel, set, color }: { items: { id: T; label: string }[]; sel: T; set: (v: T) => void; color: string }) => (
  <div className="flex flex-wrap gap-2">
    {items.map((x) => (
      <button key={x.id} onClick={() => set(x.id)} className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
        style={sel === x.id ? { background: color, borderColor: color, color: "#fff" } : { borderColor: `${color}66`, color }}>
        {x.label}
      </button>
    ))}
  </div>
);

const Status = ({ ok, k, title, children }: { ok: boolean; k: string; title: string; children: ReactNode }) => (
  <div key={k} className="tf-fade rounded-xl border-2 bg-background p-4 text-xs leading-5" style={{ borderColor: ok ? C.GREEN : C.RED }}>
    <p className="text-sm font-semibold" style={{ color: ok ? C.GREEN : C.RED }}>{title}</p>
    <p className="mt-1 text-muted-foreground">{children}</p>
  </div>
);

/* ---------- Flag data ---------- */
type FlagId = "SYN" | "ACK" | "FIN" | "PSH" | "URG" | "RST";
type Flag = {
  id: FlagId;
  full: string;
  color: string;
  emoji: string;
  short: string;
  notes: { fact: string; simple: string }[];
  analogy: string;
  examples: string[];
  chip: string;
};
const FLAGS: Flag[] = [
  {
    id: "SYN", full: "Synchronization", color: C.BLUE, emoji: "🤝", short: "Starts a connection.", chip: "SYN",
    notes: [
      { fact: "Used to establish a connection between two devices.", simple: "SYN is how two devices start talking to each other." },
      { fact: "The client sends a TCP packet with the SYN flag enabled to the destination.", simple: "The client is the one that knocks on the door first." },
      { fact: "It shows the client wants to establish a TCP connection.", simple: "The SYN flag simply says: I would like to connect." },
    ],
    analogy: "SYN is like ringing a doorbell to say you want to come in.",
    examples: ["Opening a connection"],
  },
  {
    id: "ACK", full: "Acknowledgement", color: C.GREEN, emoji: "✅", short: "Confirms a packet arrived.", chip: "ACK",
    notes: [
      { fact: "Used to acknowledge a TCP packet.", simple: "ACK is a reply that says: I got it." },
      { fact: "When a device receives a packet with ACK enabled, the packet was received successfully.", simple: "If you see ACK, the earlier packet made it through." },
      { fact: "This ensures reliable communication.", simple: "Because packets are confirmed, TCP can be trusted to deliver." },
    ],
    analogy: "ACK is like a delivery receipt you sign when a parcel arrives.",
    examples: ["Confirming data", "Reliable communication"],
  },
  {
    id: "FIN", full: "Finish", color: C.TEAL, emoji: "👋", short: "Closes a connection politely.", chip: "FIN",
    notes: [
      { fact: "Used to terminate a TCP connection.", simple: "FIN is how a connection is closed in a normal way." },
      { fact: "A device sends a packet with FIN enabled to indicate it has no more data to send.", simple: "The device is saying: I am done sending." },
      { fact: "It wants to close the connection.", simple: "After FIN, the device is ready to hang up." },
    ],
    analogy: "FIN is like saying goodbye at the end of a phone call.",
    examples: ["Closing a connection"],
  },
  {
    id: "PSH", full: "Push", color: C.AMBER, emoji: "📤", short: "Sends data to the app right now.", chip: "PSH",
    notes: [
      { fact: "Used to forward a data packet out of the TCP queue to its application immediately.", simple: "PSH says: do not wait, hand this data to the app now." },
      { fact: "This is based on the sequence number.", simple: "The packet still follows the sequence order, but it is not held back." },
    ],
    analogy: "PSH is like a waiter who brings your dish out as soon as it is ready.",
    examples: ["Immediate delivery to the app"],
  },
  {
    id: "URG", full: "Urgent", color: C.ORANGE, emoji: "🚨", short: "Jumps the queue.", chip: "URG",
    notes: [
      { fact: "Indicates the presence of an urgent packet in the TCP queue.", simple: "URG warns that something important is in the queue." },
      { fact: "Such a packet is forwarded to the application immediately, without waiting for its turn based on sequence number.", simple: "An urgent packet skips the line." },
      { fact: "Used to send signals during communication. Example: Ctrl+C.", simple: "When you press Ctrl+C to stop a program, that signal can go out as urgent." },
    ],
    analogy: "URG is like an ambulance that goes past the traffic queue.",
    examples: ["Ctrl+C"],
  },
  {
    id: "RST", full: "Reset", color: C.RED, emoji: "⛔", short: "Cuts a connection at once.", chip: "RST",
    notes: [
      { fact: "Used to forcefully terminate a TCP connection.", simple: "RST ends a connection by force." },
      { fact: "It works without a handshake process.", simple: "There is no polite goodbye. The connection just stops." },
      { fact: "It is used when the connection is unreliable or has serious problems.", simple: "RST is the emergency stop for a bad connection." },
    ],
    analogy: "RST is like pulling the plug instead of shutting down properly.",
    examples: ["Unreliable connection", "Too many retransmissions"],
  },
];
const FLAG_ITEMS: { id: FlagId; label: string }[] = FLAGS.map((f) => ({ id: f.id, label: f.id }));
const FLAG_BY_ID = (id: FlagId): Flag => FLAGS.find((f) => f.id === id) ?? FLAGS[0];

/* ---------- 1. Flags explorer ---------- */
const EA: P = { x: 110, y: 100 }, EB: P = { x: 490, y: 100 };

export function FlagsExplorer() {
  const [sel, setSel] = useState<FlagId>("SYN");
  const [open, setOpen] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const f = FLAG_BY_ID(sel);
  const dur = 2.4 * SLOW;
  const reply = sel === "SYN" ? "ACK" : sel === "FIN" ? "ACK" : null;
  const pick = (id: FlagId) => { setSel(id); setOpen(null); };
  return (
    <Shell title="Meet the six flags" desc="Pick a flag to see what it means and watch it travel.">
      <div className="flex flex-wrap gap-2">
        {FLAGS.map((x) => (
          <button key={x.id} onClick={() => pick(x.id)} className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
            style={sel === x.id ? { background: x.color, borderColor: x.color, color: "#fff" } : { borderColor: `${x.color}66`, color: x.color }}>
            {x.emoji} {x.id}
          </button>
        ))}
      </div>
      <div className={`overflow-x-auto rounded-xl border bg-background p-3 ${paused ? "[&_*]:[animation-play-state:paused]" : ""}`}>
        <svg viewBox="0 0 600 200" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label={`A packet with the ${f.id} flag travelling from a client to a server`}>
          <line x1={138} y1={100} x2={462} y2={100} stroke={f.color} strokeWidth={2} strokeDasharray="7 6" className="tf-dash" style={{ transition: "stroke .4s" }} />
          <Node p={EA} e="💻" l="Client" stroke={f.color} />
          <Node p={EB} e="🖥️" l="Server" stroke={f.color} />
          <text x={300} y={50} textAnchor="middle" fontSize={12} fontWeight={700} fill={f.color}>{f.id} = {f.full}</text>
          <Chip key={`${sel}-go`} a={{ x: EA.x, y: 84 }} b={{ x: EB.x, y: 84 }} label={f.chip} color={f.color} dur={dur} delay={0} />
          {reply && <Chip key={`${sel}-back`} a={{ x: EB.x, y: 118 }} b={{ x: EA.x, y: 118 }} label={reply} color={C.GREEN} dur={dur} delay={dur * 0.5} />}
          {sel === "RST" && <text key="rst-x" x={300} y={178} textAnchor="middle" fontSize={11} fontWeight={600} fill={C.RED} className="tf-fade">connection cut, no reply</text>}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => setPaused(!paused)}>{paused ? "Resume animation" : "Pause animation"}</Button>
        <div className="flex flex-wrap gap-2">{f.examples.map((x) => <Badge key={x} variant="secondary">{x}</Badge>)}</div>
      </div>
      <div key={sel} className="tf-fade rounded-xl border bg-background p-4" style={{ borderColor: `${f.color}88` }}>
        <p className="text-sm font-semibold" style={{ color: f.color }}>{f.id} ({f.full})</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{f.short}</p>
      </div>
      <div className="flex flex-col gap-2">
        {f.notes.map((n, i) => (
          <div key={`${sel}-${i}`} className="rounded-lg border bg-background" style={open === i ? { borderColor: f.color, background: `${f.color}10` } : undefined}>
            <button onClick={() => setOpen(open === i ? null : i)} className="w-full px-3 py-2 text-left text-xs leading-5 font-medium" aria-expanded={open === i}>
              {open === i ? "▾" : "▸"} {n.fact}
            </button>
            {open === i && <p className="tf-fade px-3 pb-3 text-xs leading-5 text-muted-foreground">💬 {n.simple}</p>}
          </div>
        ))}
      </div>
      <Tip color={f.color}>{f.analogy}</Tip>
    </Shell>
  );
}

/* ---------- 2. Connection lifecycle ---------- */
type Dir = "ab" | "ba";
type LStep = { title: string; text: string; flags: FlagId[]; dir: Dir; state: "closed" | "open" | "urgent" | "closing" | "reset" };
const LIFE: LStep[] = [
  { title: "Open: SYN", text: "The client sends a packet with SYN enabled. It wants to establish a connection.", flags: ["SYN"], dir: "ab", state: "closed" },
  { title: "Open: SYN and ACK", text: "The server answers with SYN and ACK. ACK confirms the first packet arrived.", flags: ["SYN", "ACK"], dir: "ba", state: "closed" },
  { title: "Open: ACK", text: "The client acknowledges. The connection is now established.", flags: ["ACK"], dir: "ab", state: "open" },
  { title: "Send data with PSH", text: "PSH pushes the data out of the TCP queue to the application right away.", flags: ["PSH", "ACK"], dir: "ab", state: "open" },
  { title: "Urgent signal with URG", text: "An urgent packet, like Ctrl+C, skips the queue and goes to the application at once.", flags: ["URG"], dir: "ab", state: "urgent" },
  { title: "Close: FIN", text: "The client has no more data to send, so it sends FIN to close the connection.", flags: ["FIN"], dir: "ab", state: "closing" },
  { title: "Close: ACK", text: "The server acknowledges the FIN. The connection ends in a normal way.", flags: ["ACK"], dir: "ba", state: "closed" },
];
const LA: P = { x: 90, y: 90 }, LB: P = { x: 510, y: 90 };
const STATE_TEXT: Record<LStep["state"], string> = { closed: "🔒 not open yet", open: "🔗 connection open", urgent: "🚨 urgent data", closing: "👋 closing", reset: "⛔ reset" };

export function ConnectionLifecycle() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const N = LIFE.length;
  useEffect(() => {
    if (!playing) return undefined;
    if (step >= N) { setPlaying(false); return undefined; }
    const t = setTimeout(() => setStep((x) => x + 1), 4500);
    return () => clearTimeout(t);
  }, [playing, step, N]);
  const cur = step > 0 ? LIFE[step - 1] : null;
  const st: LStep["state"] = cur ? cur.state : "closed";
  const finished = step >= N;
  const lineColor = st === "open" ? C.GREEN : st === "urgent" ? C.ORANGE : st === "closing" ? C.TEAL : "#868e96";
  return (
    <Shell title="Life of a connection" desc="Follow the flags from opening a connection to closing it.">
      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 190" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="Client and server exchanging TCP flags">
          <line x1={118} y1={90} x2={482} y2={90} stroke={lineColor} strokeWidth={2} strokeDasharray="7 6" className="tf-dash" style={{ transition: "stroke .4s" }} />
          <Node p={LA} e="💻" l="Client" stroke={lineColor} />
          <Node p={LB} e="🖥️" l="Server" stroke={lineColor} />
          <text x={300} y={50} textAnchor="middle" fontSize={12} fontWeight={700} fill={lineColor}>{STATE_TEXT[st]}</text>
          {cur && cur.flags.map((fl, i) => (
            <Chip key={`${step}-${fl}`} a={{ x: cur.dir === "ab" ? LA.x : LB.x, y: 90 + (i - (cur.flags.length - 1) / 2) * 24 }} b={{ x: cur.dir === "ab" ? LB.x : LA.x, y: 90 + (i - (cur.flags.length - 1) / 2) * 24 }} label={fl} color={FLAG_BY_ID(fl).color} dur={2.2 * SLOW} delay={i * 0.3} />
          ))}
        </svg>
      </div>
      <div className="flex flex-wrap gap-2">
        {LIFE.map((x, i) => (
          <span key={x.title} className="rounded-full border px-3 py-1 text-[11px] font-medium"
            style={step === i + 1 ? { background: C.AMBER, borderColor: C.AMBER, color: "#fff" } : step > i + 1 ? { background: `${C.GREEN}18`, borderColor: `${C.GREEN}66`, color: C.GREEN } : { borderColor: "transparent" }}>
            {i + 1}. {x.title}
          </span>
        ))}
      </div>
      <div key={step} className="tf-fade rounded-xl border bg-background p-4" style={{ borderColor: `${C.AMBER}88` }}>
        <p className="text-sm font-semibold" style={{ color: C.AMBER }}>{cur ? `Step ${step} of ${N}: ${cur.title}` : "Not started"}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{cur ? cur.text : "Press start to follow the flags through a whole connection."}</p>
        {cur && (
          <div className="mt-2 flex flex-wrap gap-2">
            {cur.flags.map((fl) => <Badge key={fl} style={{ background: `${FLAG_BY_ID(fl).color}18`, color: FLAG_BY_ID(fl).color }}>{fl}</Badge>)}
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={step === 0} onClick={() => { setPlaying(false); setStep(step - 1); }}>Back</Button>
        <Button size="sm" onClick={() => { setPlaying(false); setStep(finished ? 1 : step + 1); }}>{step === 0 ? "Start" : finished ? "Replay" : "Next step"}</Button>
        <Button size="sm" variant="outline" onClick={() => { if (!playing && finished) setStep(0); setPlaying(!playing); }}>{playing ? "Pause" : "Auto-play"}</Button>
        <Button size="sm" variant="outline" onClick={() => { setPlaying(false); setStep(0); }}>Reset</Button>
      </div>
      <Tip color={C.AMBER}>SYN opens, ACK confirms, FIN closes. PSH and URG move data to the app faster.</Tip>
    </Shell>
  );
}

/* ---------- 3. Flag bits lab ---------- */
type Bits = Record<FlagId, boolean>;
const NO_BITS: Bits = { SYN: false, ACK: false, FIN: false, PSH: false, URG: false, RST: false };
const MEANING: Record<FlagId, string> = {
  SYN: "wants to establish a connection",
  ACK: "confirms a packet was received",
  FIN: "has no more data and wants to close",
  PSH: "wants its data pushed to the application now",
  URG: "carries urgent data that skips the queue",
  RST: "forcefully ends the connection",
};
type Preset = { label: string; bits: FlagId[] };
const PRESETS: Preset[] = [
  { label: "Open request", bits: ["SYN"] },
  { label: "Receipt", bits: ["ACK"] },
  { label: "Say goodbye", bits: ["FIN"] },
  { label: "Emergency stop", bits: ["RST"] },
];

export function FlagBitsLab() {
  const [bits, setBits] = useState<Bits>(NO_BITS);
  const on = FLAGS.filter((f) => bits[f.id]);
  const toggle = (id: FlagId) => setBits({ ...bits, [id]: !bits[id] });
  const preset = (ids: FlagId[]) => setBits({ ...NO_BITS, ...Object.fromEntries(ids.map((i) => [i, true])) });
  const hasRst = bits.RST;
  const key = on.map((f) => f.id).join("-") || "none";
  return (
    <Shell title="Flag switches" desc="Switch flags on in a packet and read what it says.">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => <Button key={p.label} size="sm" variant="outline" onClick={() => preset(p.bits)}>{p.label}</Button>)}
        <Button size="sm" variant="outline" onClick={() => setBits(NO_BITS)}>Clear all</Button>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {FLAGS.map((f) => (
          <button key={f.id} onClick={() => toggle(f.id)} aria-pressed={bits[f.id]} className="rounded-xl border-2 px-2 py-3 text-center transition-colors"
            style={bits[f.id] ? { background: f.color, borderColor: f.color, color: "#fff" } : { borderColor: `${f.color}66`, color: f.color }}>
            <span className="block text-lg">{bits[f.id] ? "1" : "0"}</span>
            <span className="block font-mono text-[11px] font-semibold">{f.id}</span>
          </button>
        ))}
      </div>
      <div key={key} className="tf-fade rounded-xl border-2 bg-background p-4 text-xs leading-5" style={{ borderColor: on.length === 0 ? "#868e96" : hasRst ? C.RED : C.GREEN }}>
        <p className="text-sm font-semibold" style={{ color: on.length === 0 ? "#868e96" : hasRst ? C.RED : C.GREEN }}>
          {on.length === 0 ? "No flags enabled" : `Flags enabled: ${on.map((f) => f.id).join(" + ")}`}
        </p>
        {on.length === 0 ? (
          <p className="mt-1 text-muted-foreground">Switch a flag on to see what the packet is saying.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-1 text-muted-foreground">
            {on.map((f) => <li key={f.id}><span className="font-mono font-semibold" style={{ color: f.color }}>{f.id}</span> {MEANING[f.id]}.</li>)}
          </ul>
        )}
        {on.length > 1 && !hasRst && <p className="mt-2 text-muted-foreground">More than one flag can be on in the same packet.</p>}
      </div>
      <Tip color={C.PURPLE}>Each flag is a simple on or off switch inside the TCP packet. Together they tell the other side what you want.</Tip>
    </Shell>
  );
}

/* ---------- 4. Reset lab ---------- */
type Reason = { id: string; label: string; text: string; emoji: string };
const REASONS: Reason[] = [
  { id: "unrel", label: "Unreliable connection", emoji: "📉", text: "The connection cannot be trusted any more, so it is forcefully ended." },
  { id: "retx", label: "Too many retransmissions", emoji: "🔁", text: "Packets keep having to be sent again, so the connection is reset." },
  { id: "ooo", label: "Too many out-of-order packets", emoji: "🔀", text: "Too many packets arrive in the wrong order, so the connection is reset." },
  { id: "bad", label: "Too many corrupted packets", emoji: "💥", text: "Too many packets arrive damaged, so the connection is reset." },
  { id: "drop", label: "Too many packet drops", emoji: "🕳️", text: "Too many packets are lost on the way, so the connection is reset." },
  { id: "delay", label: "Too much delay, intentionally", emoji: "🐢", text: "Data takes far too long to move, and the reset is done on purpose." },
];
const RA: P = { x: 110, y: 100 }, RB: P = { x: 490, y: 100 };

export function ResetLab() {
  const [rid, setRid] = useState<string>(REASONS[0].id);
  const [sent, setSent] = useState(false);
  const [paused, setPaused] = useState(false);
  const r = REASONS.find((x) => x.id === rid) ?? REASONS[0];
  const k = `${rid}-${sent}`;
  return (
    <Shell title="When TCP sends RST" desc="Pick a problem. Then send RST and see the connection end with no handshake.">
      <div className="flex flex-wrap gap-2">
        {REASONS.map((x) => (
          <button key={x.id} onClick={() => { setRid(x.id); setSent(false); }} className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
            style={rid === x.id ? { background: C.RED, borderColor: C.RED, color: "#fff" } : { borderColor: `${C.RED}66`, color: C.RED }}>
            {x.emoji} {x.label}
          </button>
        ))}
      </div>
      <div className={`overflow-x-auto rounded-xl border bg-background p-3 ${paused ? "[&_*]:[animation-play-state:paused]" : ""}`}>
        <svg viewBox="0 0 600 200" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="A connection being cut by an RST packet">
          <line x1={138} y1={100} x2={462} y2={100} stroke={sent ? C.RED : C.GREEN} strokeWidth={2} strokeDasharray={sent ? "2 8" : "7 6"} className={sent ? "" : "tf-dash"} style={{ transition: "stroke .4s" }} />
          <Node p={RA} e="💻" l="Client" stroke={sent ? C.RED : C.GREEN} />
          <Node p={RB} e="🖥️" l="Server" stroke={sent ? C.RED : C.GREEN} />
          <text x={300} y={50} textAnchor="middle" fontSize={12} fontWeight={700} fill={sent ? C.RED : C.GREEN}>{sent ? "⛔ connection reset" : "🔗 connection open, but in trouble"}</text>
          <text x={300} y={72} textAnchor="middle" fontSize={11} fill="#868e96">{r.emoji} {r.label}</text>
          {sent && <Chip key={k} a={{ x: RA.x, y: 100 }} b={{ x: RB.x, y: 100 }} label="RST" color={C.RED} dur={2.2 * SLOW} delay={0} />}
          {sent && <text key={`${k}-t`} x={300} y={178} textAnchor="middle" fontSize={11} fontWeight={600} fill={C.RED} className="tf-fade">no handshake, no goodbye</text>}
        </svg>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setSent(true)} disabled={sent}>Send RST</Button>
        <Button size="sm" variant="outline" onClick={() => setSent(false)}>Reset the lab</Button>
        <Button size="sm" variant="outline" onClick={() => setPaused(!paused)}>{paused ? "Resume animation" : "Pause animation"}</Button>
      </div>
      <Status ok={!sent} k={k} title={sent ? "✕ Connection ended by RST" : "Connection still open"}>
        {sent ? `${r.text} RST ends it with no handshake process.` : r.text}
      </Status>
      <div className="flex flex-wrap gap-2">{REASONS.map((x) => <Badge key={x.id} variant="secondary">{x.label}</Badge>)}</div>
      <Tip color={C.RED}>FIN closes a connection politely. RST cuts it at once, with no handshake.</Tip>
    </Shell>
  );
}

/* ---------- 5. Quick reference ---------- */
type Row = { id: FlagId; job: string; when: string };
const ROWS: Row[] = [
  { id: "SYN", job: "Establish a connection", when: "The client wants to connect" },
  { id: "ACK", job: "Acknowledge a packet", when: "A packet was received successfully" },
  { id: "FIN", job: "Terminate a connection", when: "No more data to send" },
  { id: "PSH", job: "Forward data to the application immediately", when: "Data should not wait in the TCP queue" },
  { id: "URG", job: "Mark an urgent packet that skips its turn", when: "Sending signals, for example Ctrl+C" },
  { id: "RST", job: "Forcefully terminate a connection, no handshake", when: "Unreliable connection or too many errors" },
];

export function FlagsReference() {
  const [sel, setSel] = useState<FlagId>("SYN");
  return (
    <Shell title="Quick reference" desc="All six flags in one table. Tap a flag to highlight its row." badge="Reference">
      <Pills items={FLAG_ITEMS} sel={sel} set={setSel} color={FLAG_BY_ID(sel).color} />
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[520px] text-left text-xs leading-5">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-3 py-2">Flag</th>
              <th className="px-3 py-2">Meaning</th>
              <th className="px-3 py-2">What it does</th>
              <th className="px-3 py-2">Used when</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => {
              const f = FLAG_BY_ID(r.id);
              const on = sel === r.id;
              return (
                <tr key={r.id} className="border-t" style={on ? { background: `${f.color}18` } : undefined}>
                  <td className="px-3 py-2 font-mono font-semibold" style={{ color: f.color }}>{r.id}</td>
                  <td className="px-3 py-2" style={{ fontWeight: on ? 700 : 400 }}>{f.full}</td>
                  <td className="px-3 py-2" style={{ fontWeight: on ? 700 : 400 }}>{r.job}</td>
                  <td className="px-3 py-2 text-muted-foreground">{r.when}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="rounded-xl border bg-background p-4" style={{ borderColor: `${C.RED}88` }}>
        <p className="text-sm font-semibold" style={{ color: C.RED }}>RST is used in these situations</p>
        <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-xs leading-5 text-muted-foreground">
          {REASONS.map((x) => <li key={x.id}>{x.label}</li>)}
        </ul>
      </div>
      <Tip color={C.AMBER}>Rule to remember: TCP flags signal connection state and intent, from SYN to open a connection to RST to reset it.</Tip>
    </Shell>
  );
}

/* ---------- Main ---------- */
export function TcpFlags() {
  return (
    <div>
      <style>{`
@keyframes tf-move { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 90% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x1), var(--y1)); } }
@keyframes tf-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
@keyframes tf-dash { to { stroke-dashoffset: -26; } }
@keyframes tf-pop  { 0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: scale(1); } }
@keyframes tf-ring { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.35); } }
@keyframes tf-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.tf-pkt  { animation: tf-move 2s linear infinite both; }
.tf-fade { animation: tf-fade ${0.5 * SLOW}s ease-out both; }
.tf-dash { animation: tf-dash ${1.2 * SLOW}s linear infinite; }
.tf-pop  { animation: tf-pop ${0.4 * SLOW}s ease-out both; transform-box: fill-box; transform-origin: center; }
.tf-ring { animation: tf-ring ${1.6 * SLOW}s ease-out infinite; }
.tf-shake { animation: tf-shake .4s ease-in-out; }
@media (prefers-reduced-motion: reduce) { .tf-pkt, .tf-fade, .tf-dash, .tf-pop, .tf-ring, .tf-shake { animation: none; opacity: 1; } .tf-pkt { transform: translate(var(--x1), var(--y1)); } }
`}</style>
      <p className="text-xs leading-5 text-muted-foreground">TCP flags signal connection state and intent, from establishing a connection (SYN) to forcefully resetting it (RST).</p>
      <FlagsExplorer />
      <ConnectionLifecycle />
      <FlagBitsLab />
      <ResetLab />
      <FlagsReference />
    </div>
  );
}

export default TcpFlags;