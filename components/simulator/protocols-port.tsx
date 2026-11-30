"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * ProtocolAndPortNumbers
 * 1. ProtocolNumbers: pick a protocol and see its number used to hand the packet to the right protocol.
 * 2. PortRanges: type or slide a port number, see its 16 bits and which range it falls in.
 * 3. PortConversation: a client with a dynamic port talks to a service on a fixed port.
 * 4. NumbersReference: quick reference tables for protocol numbers and port ranges.
 * Rule to remember: a protocol number identifies the transport protocol itself, while a 16-bit port number identifies the application or service on top of it.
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
    <g className="pp-pkt" style={{ "--x0": `${x0}px`, "--y0": `${y0}px`, "--x1": `${x1}px`, "--y1": `${y1}px`, animationDuration: `${dur}s`, animationDelay: `${delay}s` } as CSSProperties}>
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
  <div key={k} className="pp-fade rounded-xl border-2 bg-background p-4 text-xs leading-5" style={{ borderColor: color }}>
    <p className="text-sm font-semibold" style={{ color }}>{title}</p>
    <p className="mt-1 text-muted-foreground">{children}</p>
  </div>
);

/* ---------- Data: protocol numbers ---------- */
type ProtoId = "TCP" | "UDP" | "ICMP" | "IGMP";
type ProtoNum = { id: ProtoId; num: number; color: string; emoji: string; simple: string };
const PROTO_NUMS: ProtoNum[] = [
  { id: "TCP", num: 6, color: C.PURPLE, emoji: "🔗", simple: "Number 6 means the packet belongs to TCP." },
  { id: "UDP", num: 17, color: C.ORANGE, emoji: "⚡", simple: "Number 17 means the packet belongs to UDP." },
  { id: "ICMP", num: 1, color: C.TEAL, emoji: "📡", simple: "Number 1 means the packet belongs to ICMP." },
  { id: "IGMP", num: 2, color: C.PINK, emoji: "👥", simple: "Number 2 means the packet belongs to IGMP." },
];
const PROTO_ITEMS: { id: ProtoId; label: string }[] = PROTO_NUMS.map((p) => ({ id: p.id, label: `${p.id} = ${p.num}` }));
const NUM_NOTES: { fact: string; simple: string }[] = [
  { fact: "The protocol number represents the protocol.", simple: "It is a short number that names the protocol. Think of it as the protocol's ID." },
  { fact: "A protocol number identifies the transport protocol itself.", simple: "The number tells the computer which protocol should take the packet." },
];
const PROTO_BY_ID = (id: ProtoId): ProtoNum => PROTO_NUMS.find((p) => p.id === id) ?? PROTO_NUMS[0];

/* ---------- 1. Protocol numbers ---------- */
const SRC: P = { x: 70, y: 110 }, HOST: P = { x: 260, y: 110 };
const BOX_Y = [20, 70, 120, 170];

export function ProtocolNumbers() {
  const [sel, setSel] = useState<ProtoId>("TCP");
  const [open, setOpen] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const cur = PROTO_BY_ID(sel);
  const idx = PROTO_NUMS.findIndex((p) => p.id === sel);
  const cy = BOX_Y[idx] + 18;
  const dur = 2.4 * SLOW;
  const pick = (id: ProtoId) => { setSel(id); setOpen(null); };
  return (
    <Shell title="Protocol numbers" desc="Pick a protocol. The number on the packet decides where it goes.">
      <Pills items={PROTO_ITEMS} sel={sel} set={pick} color={cur.color} />
      <div className={`overflow-x-auto rounded-xl border bg-background p-3 ${paused ? "[&_*]:[animation-play-state:paused]" : ""}`}>
        <svg viewBox="0 0 600 230" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label={`A packet with protocol number ${cur.num} is handed to ${cur.id}`}>
          <line x1={98} y1={110} x2={232} y2={110} stroke={cur.color} strokeWidth={2} strokeDasharray="7 6" className="pp-dash" />
          <line key={`l-${sel}`} x1={288} y1={110} x2={398} y2={cy} stroke={cur.color} strokeWidth={2} strokeDasharray="7 6" className="pp-dash" />
          <Node p={SRC} e="💻" l="Sender" stroke={cur.color} />
          <Node p={HOST} e="🖥️" l="Receiving host" stroke={cur.color} />
          {PROTO_NUMS.map((p, i) => (
            <g key={p.id} style={{ opacity: sel === p.id ? 1 : 0.45, transition: "opacity .4s" }}>
              <rect x={400} y={BOX_Y[i]} width={170} height={36} rx={10} className="fill-background" stroke={p.color} strokeWidth={sel === p.id ? 3 : 1.5} />
              <text x={414} y={BOX_Y[i] + 23} fontSize={15}>{p.emoji}</text>
              <text x={438} y={BOX_Y[i] + 23} fontSize={12} fontWeight={700} fontFamily={mono} fill={p.color}>{p.num}</text>
              <text x={470} y={BOX_Y[i] + 23} fontSize={12} fontWeight={600} className="fill-foreground">{p.id}</text>
            </g>
          ))}
          <Chip key={`a-${sel}`} a={SRC} b={HOST} label={`protocol ${cur.num}`} color={cur.color} dur={dur} delay={0} />
          <Chip key={`b-${sel}`} a={{ x: 288, y: 110 }} b={{ x: 398, y: cy }} r={0} label={cur.id} color={cur.color} dur={dur} delay={dur * 0.5} />
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => setPaused(!paused)}>{paused ? "Resume animation" : "Pause animation"}</Button>
        <div className="flex flex-wrap gap-2">{PROTO_NUMS.map((p) => <Badge key={p.id} variant="secondary">{p.id} = {p.num}</Badge>)}</div>
      </div>
      <div key={sel} className="pp-fade rounded-xl border bg-background p-4" style={{ borderColor: `${cur.color}88` }}>
        <p className="text-sm font-semibold" style={{ color: cur.color }}>{cur.id} has protocol number {cur.num}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">💬 {cur.simple}</p>
      </div>
      <div className="flex flex-col gap-2">
        {NUM_NOTES.map((n, i) => (
          <div key={n.fact} className="rounded-lg border bg-background" style={open === i ? { borderColor: cur.color, background: `${cur.color}10` } : undefined}>
            <button onClick={() => setOpen(open === i ? null : i)} className="w-full px-3 py-2 text-left text-xs font-medium leading-5" aria-expanded={open === i}>
              {open === i ? "▾" : "▸"} {n.fact}
            </button>
            {open === i && <p className="pp-fade px-3 pb-3 text-xs leading-5 text-muted-foreground">💬 {n.simple}</p>}
          </div>
        ))}
      </div>
      <Tip color={cur.color}>A protocol number is like a mail sorting code. It tells the receiver which department gets the envelope.</Tip>
    </Shell>
  );
}

/* ---------- Data: port ranges ---------- */
type RangeId = "well" | "reg" | "eph";
type PortRange = { id: RangeId; from: number; to: number; cat: string; example: string; color: string; simple: string };
const RANGES: PortRange[] = [
  { id: "well", from: 0, to: 1023, cat: "Well-known port numbers", example: "HTTP = 80", color: C.BLUE, simple: "These low numbers are for well-known services such as HTTP." },
  { id: "reg", from: 1024, to: 49151, cat: "Registered port numbers", example: "MySQL = 3306, RDP = 3389", color: C.AMBER, simple: "These middle numbers are registered for services such as MySQL and RDP." },
  { id: "eph", from: 49152, to: 65535, cat: "Ephemeral port numbers", example: "Unused or dynamically assigned", color: C.GREEN, simple: "These high numbers are not fixed to a service. They are handed out as needed." },
];
const MAX_PORT = 65535;
const rangeOf = (n: number): PortRange => RANGES.find((r) => n >= r.from && n <= r.to) ?? RANGES[2];
const PORT_PRESETS: { id: string; label: string; port: number }[] = [
  { id: "http", label: "HTTP 80", port: 80 },
  { id: "mysql", label: "MySQL 3306", port: 3306 },
  { id: "rdp", label: "RDP 3389", port: 3389 },
  { id: "eph", label: "Example 50000", port: 50000 },
  { id: "max", label: "Highest 65535", port: MAX_PORT },
];
const PORT_NOTES: { fact: string; simple: string }[] = [
  { fact: "The port number represents the application layer protocol or service.", simple: "The port says which app or service the data is for." },
  { fact: "It is a 16-bit number (0 to 65535).", simple: "16 bits can make 65536 different numbers, starting at 0 and ending at 65535." },
];

/* ---------- 2. Port ranges ---------- */
export function PortRanges() {
  const [port, setPort] = useState(80);
  const [open, setOpen] = useState<number | null>(null);
  const r = rangeOf(port);
  const bits = port.toString(2).padStart(16, "0").split("");
  const set = (v: number) => setPort(Math.min(MAX_PORT, Math.max(0, Math.round(v))));
  const activePreset = PORT_PRESETS.find((p) => p.port === port)?.id ?? "";
  return (
    <Shell title="Port number ranges" desc="Type a number or use the slider. See which range it falls in.">
      <Pills items={PORT_PRESETS} sel={activePreset} set={(id) => { const p = PORT_PRESETS.find((x) => x.id === id); if (p) set(p.port); }} color={C.TEAL} />
      <div className="flex flex-col gap-4 rounded-xl border bg-background p-4">
        <label className="text-xs font-medium">Port number: <span className="font-mono">{port}</span>
          <input type="range" min={0} max={MAX_PORT} value={port} onChange={(e) => set(Number(e.target.value))} className="mt-2 w-full" aria-label="Port number" />
        </label>
        <label className="text-xs font-medium">Or type one (0 to 65535)
          <input type="number" min={0} max={MAX_PORT} value={port} onChange={(e) => { const v = Number(e.target.value); if (!Number.isNaN(v)) set(v); }}
            className="mt-1 block w-full max-w-[200px] rounded-lg border bg-background px-3 py-2 font-mono text-xs" />
        </label>
        <div>
          <p className="text-[11px] text-muted-foreground">The same number in 16 bits</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {bits.map((b, i) => (
              <span key={`${i}-${b}`} className={`pp-pop inline-flex h-7 w-6 items-center justify-center rounded border font-mono text-xs font-bold ${i % 4 === 3 ? "mr-2" : ""}`}
                style={b === "1" ? { background: `${r.color}18`, borderColor: r.color, color: r.color } : { borderColor: "transparent", color: "#868e96" }}>{b}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {RANGES.map((x) => (
          <div key={x.id} className="rounded-xl border-2 bg-background p-3 transition-colors" style={{ borderColor: r.id === x.id ? x.color : `${x.color}44`, background: r.id === x.id ? `${x.color}10` : undefined }}>
            <p className="font-mono text-[11px]" style={{ color: x.color }}>{x.from} to {x.to}</p>
            <p className="mt-1 text-sm font-semibold" style={{ color: x.color }}>{x.cat}</p>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{x.example}</p>
          </div>
        ))}
      </div>
      <div>
        <p className="text-[11px] text-muted-foreground">True scale of 0 to 65535. The marker shows your number.</p>
        <div className="relative mt-3 flex h-4 overflow-hidden rounded-full bg-muted">
          {RANGES.map((x) => (
            <div key={x.id} style={{ width: `${((x.to - x.from + 1) / (MAX_PORT + 1)) * 100}%`, background: x.color, minWidth: 4 }} />
          ))}
        </div>
        <div className="relative h-4">
          <span className="absolute -top-1 text-xs" style={{ left: `calc(${(port / MAX_PORT) * 100}% - 6px)`, transition: "left .3s" }}>▲</span>
        </div>
      </div>
      <Status k={r.id} color={r.color} title={`${port} is a ${r.cat.toLowerCase().replace(" numbers", "")} number`}>
        {r.simple} Example: {r.example}.
      </Status>
      <div className="flex flex-col gap-2">
        {PORT_NOTES.map((n, i) => (
          <div key={n.fact} className="rounded-lg border bg-background" style={open === i ? { borderColor: C.TEAL, background: `${C.TEAL}10` } : undefined}>
            <button onClick={() => setOpen(open === i ? null : i)} className="w-full px-3 py-2 text-left text-xs font-medium leading-5" aria-expanded={open === i}>
              {open === i ? "▾" : "▸"} {n.fact}
            </button>
            {open === i && <p className="pp-fade px-3 pb-3 text-xs leading-5 text-muted-foreground">💬 {n.simple}</p>}
          </div>
        ))}
      </div>
      <Tip color={C.TEAL}>A port is like an apartment number. The address gets you to the building, and the port gets you to the right door.</Tip>
    </Shell>
  );
}

/* ---------- 3. Port conversation ---------- */
type Service = { id: string; label: string; port: number; range: RangeId };
const SERVICES: Service[] = [
  { id: "http", label: "HTTP = 80", port: 80, range: "well" },
  { id: "mysql", label: "MySQL = 3306", port: 3306, range: "reg" },
  { id: "rdp", label: "RDP = 3389", port: 3389, range: "reg" },
];
const EPH_EXAMPLES: number[] = [49152, 50000, 61234, 65535];
const CA: P = { x: 110, y: 100 }, CB: P = { x: 490, y: 100 };

export function PortConversation() {
  const [sid, setSid] = useState("http");
  const [ei, setEi] = useState(1);
  const [paused, setPaused] = useState(false);
  const s = SERVICES.find((x) => x.id === sid) ?? SERVICES[0];
  const eph = EPH_EXAMPLES[ei % EPH_EXAMPLES.length];
  const sr = RANGES.find((x) => x.id === s.range) ?? RANGES[0];
  const k = `${sid}-${eph}`;
  const dur = 2.4 * SLOW;
  return (
    <Shell title="Fixed port and dynamic port" desc="A service listens on its own port. The client gets a different port that is assigned for the moment.">
      <Pills items={SERVICES} sel={sid} set={setSid} color={sr.color} />
      <div className={`overflow-x-auto rounded-xl border bg-background p-3 ${paused ? "[&_*]:[animation-play-state:paused]" : ""}`}>
        <svg viewBox="0 0 600 210" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label={`A client using port ${eph} sends data to a server on port ${s.port}`}>
          <line x1={138} y1={100} x2={462} y2={100} stroke={sr.color} strokeWidth={2} strokeDasharray="7 6" className="pp-dash" style={{ transition: "stroke .4s" }} />
          <Node p={CA} e="💻" l="Client" stroke={C.GREEN} sub={`port ${eph} (example)`} />
          <Node p={CB} e="🖥️" l="Server" stroke={sr.color} sub={`port ${s.port}`} />
          <text x={300} y={40} textAnchor="middle" fontSize={11} fontWeight={600} fill={C.GREEN}>client: ephemeral, dynamically assigned</text>
          <text x={300} y={58} textAnchor="middle" fontSize={11} fontWeight={600} fill={sr.color}>server: {s.label}</text>
          <Chip key={`go-${k}`} a={{ x: CA.x, y: 84 }} b={{ x: CB.x, y: 84 }} label={`to port ${s.port}`} color={sr.color} dur={dur} delay={0} />
          <Chip key={`back-${k}`} a={{ x: CB.x, y: 118 }} b={{ x: CA.x, y: 118 }} label={`to port ${eph}`} color={C.BLUE} dur={dur} delay={dur * 0.5} />
        </svg>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setEi(ei + 1)}>Assign a new ephemeral port</Button>
        <Button size="sm" variant="outline" onClick={() => setPaused(!paused)}>{paused ? "Resume animation" : "Pause animation"}</Button>
      </div>
      <Status k={k} color={sr.color} title={`Server port ${s.port}: ${sr.cat.toLowerCase().replace(" numbers", "")}`}>
        {s.label} sits in the range {sr.from} to {sr.to}. The client port {eph} is in the ephemeral range 49152 to 65535. Replies go back to that port. All port values here are examples.
      </Status>
      <Tip color={C.GREEN}>The service keeps the same port. The client port is picked fresh, and it is not tied to any service.</Tip>
    </Shell>
  );
}

/* ---------- 4. Quick reference ---------- */
export function NumbersReference() {
  const [selProto, setSelProto] = useState<ProtoId>("TCP");
  const [selRange, setSelRange] = useState<RangeId>("well");
  const pc = PROTO_BY_ID(selProto).color;
  return (
    <Shell title="Quick reference" desc="Both tables from the notes. Tap a pill to highlight a row." badge="Reference">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold" style={{ color: pc }}>Protocol numbers</p>
        <Pills items={PROTO_ITEMS} sel={selProto} set={setSelProto} color={pc} />
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[320px] text-left text-xs leading-5">
            <thead className="bg-muted/50"><tr><th className="px-3 py-2">Protocol</th><th className="px-3 py-2">Number</th></tr></thead>
            <tbody>
              {PROTO_NUMS.map((p) => (
                <tr key={p.id} className="border-t" style={selProto === p.id ? { background: `${p.color}18` } : undefined}>
                  <td className="px-3 py-2 font-semibold" style={{ color: p.color }}>{p.id}</td>
                  <td className="px-3 py-2 font-mono" style={{ fontWeight: selProto === p.id ? 700 : 400 }}>{p.num}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold" style={{ color: C.TEAL }}>Port number ranges (16-bit, 0 to 65535)</p>
        <Pills items={RANGES.map((x) => ({ id: x.id, label: `${x.from} to ${x.to}` }))} sel={selRange} set={setSelRange} color={C.TEAL} />
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[520px] text-left text-xs leading-5">
            <thead className="bg-muted/50"><tr><th className="px-3 py-2">Range</th><th className="px-3 py-2">Category</th><th className="px-3 py-2">Example</th></tr></thead>
            <tbody>
              {RANGES.map((x) => (
                <tr key={x.id} className="border-t" style={selRange === x.id ? { background: `${x.color}18` } : undefined}>
                  <td className="px-3 py-2 font-mono" style={{ color: x.color }}>{x.from} to {x.to}</td>
                  <td className="px-3 py-2" style={{ fontWeight: selRange === x.id ? 700 : 400 }}>{x.cat}</td>
                  <td className="px-3 py-2 text-muted-foreground">{x.example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Tip color={C.AMBER}>Rule to remember: a protocol number identifies the transport protocol itself, while a 16-bit port number identifies the application or service on top of it.</Tip>
    </Shell>
  );
}

/* ---------- Main ---------- */
export function ProtocolAndPortNumbers() {
  return (
    <div>
      <style>{`
@keyframes pp-move { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 90% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x1), var(--y1)); } }
@keyframes pp-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
@keyframes pp-dash { to { stroke-dashoffset: -26; } }
@keyframes pp-pop  { 0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: scale(1); } }
@keyframes pp-ring { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.35); } }
@keyframes pp-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.pp-pkt  { animation: pp-move 2s linear infinite both; }
.pp-fade { animation: pp-fade ${0.5 * SLOW}s ease-out both; }
.pp-dash { animation: pp-dash ${1.2 * SLOW}s linear infinite; }
.pp-pop  { animation: pp-pop ${0.4 * SLOW}s ease-out both; transform-box: fill-box; transform-origin: center; }
.pp-ring { animation: pp-ring ${1.6 * SLOW}s ease-out infinite; }
.pp-shake { animation: pp-shake .4s ease-in-out; }
@media (prefers-reduced-motion: reduce) { .pp-pkt, .pp-fade, .pp-dash, .pp-pop, .pp-ring, .pp-shake { animation: none; opacity: 1; } .pp-pkt { transform: translate(var(--x1), var(--y1)); } }
`}</style>
      <p className="text-xs leading-5 text-muted-foreground">A protocol number identifies the transport protocol itself, while a 16-bit port number identifies the application or service on top of it.</p>
      <ProtocolNumbers />
      <PortRanges />
      <PortConversation />
      <NumbersReference />
    </div>
  );
}

export default ProtocolAndPortNumbers;