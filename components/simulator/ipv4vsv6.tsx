"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * IPv4VsIPv6Basics
 *
 * Exported components:
 * 1. IpAddressLab: what an IP address is, with a network side and a host side.
 * 2. Ipv4Lab: 32 bits, four octets, flip the bits and watch the decimal change.
 * 3. Ipv6Lab: 128 bits, eight hex fields, and a compare with a MAC address.
 * 4. MemoryUnitsLab: bit, nibble, octet and IPv6 field side by side.
 * 5. CompareLab: IPv4 and IPv6 quick reference with size bars.
 *
 * Rule to remember: IPv4 is 32 bits in decimal octets, IPv6 is 128 bits in hexadecimal fields.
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
    <g className="ip-pkt" style={{ "--x0": `${x0}px`, "--y0": `${y0}px`, "--x1": `${x1}px`, "--y1": `${y1}px`, animationDuration: `${dur}s`, animationDelay: `${delay}s` } as CSSProperties}>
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
          {open === i && <span className="ip-fade mt-1 block text-muted-foreground">💬 {f.simple}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------- Data ---------------------------------- */

// Section 1: IP address
type Part = "all" | "net" | "host";
const PARTS: { id: Part; label: string }[] = [
  { id: "all", label: "Whole address" },
  { id: "net", label: "Network side" },
  { id: "host", label: "Host side" },
];
const PART_INFO: Record<Part, { title: string; text: string }> = {
  all: { title: "One address, two sections", text: "Every IP address has a network side and a host side. Together they point to one device." },
  net: { title: "Network side", text: "This part represents the network. All devices in the same network share it." },
  host: { title: "Host side", text: "This part represents the host device. Each device gets its own value here." },
};
const NET = "192.168.1.";
const DEVICES: { id: string; x: number; y: number; e: string; l: string; host: string }[] = [
  { id: "a", x: 110, y: 110, e: "💻", l: "Laptop", host: "1" },
  { id: "b", x: 300, y: 110, e: "🖥️", l: "Computer", host: "2" },
  { id: "c", x: 490, y: 110, e: "📱", l: "Phone", host: "3" },
];
const IP_FACTS: Fact[] = [
  { text: "An IP address is a logical address given to each device in the network.", simple: "It is like a name tag that tells the network which device is which." },
  { text: "The network administrator or engineer assigns it.", simple: "A person who manages the network chooses the address for each device." },
  { text: "Every IP address has two sections: the network side and the host side.", simple: "The first part says which network. The last part says which device." },
];

// Section 2: IPv4
const OCTET_W: number[] = [128, 64, 32, 16, 8, 4, 2, 1];
const toBits = (n: number): number[] => OCTET_W.map((w) => ((n & w) > 0 ? 1 : 0));
const octetVal = (bits: number[]): number => bits.reduce((s, b, i) => s + b * (OCTET_W[i] ?? 0), 0);
const V4_PRESETS: { id: string; label: string; vals: number[] }[] = [
  { id: "dns", label: "8.8.8.8", vals: [8, 8, 8, 8] },
  { id: "home", label: "192.168.1.1", vals: [192, 168, 1, 1] },
  { id: "zero", label: "All zeros", vals: [0, 0, 0, 0] },
  { id: "max", label: "All ones", vals: [255, 255, 255, 255] },
];
const V4_FACTS: Fact[] = [
  { text: "IPv4 is a 32-bit address. That is 2^32, about 4 billion addresses.", simple: "With 32 on or off switches, you can make about 4 billion different patterns." },
  { text: "It is written in decimal and split into octets, for example 8.8.8.8.", simple: "We write four normal numbers separated by dots." },
  { text: "Each octet is 8 bits. For example 8 = 00001000.", simple: "Each number is really 8 tiny switches. Only the switch worth 8 is on." },
];

// Section 3: IPv6
const V6_FIELDS: string[] = ["AD12", "1306", "1034", "0000", "1111", "2222", "3333", "4444"];
const hexBits = (h: string): string[] => h.split("").map((c) => parseInt(c, 16).toString(2).padStart(4, "0"));
type Cmp6 = "v6" | "mac";
const CMP6: { id: Cmp6; label: string; count: number; color: string; text: string }[] = [
  { id: "v6", label: "IPv6 address", count: 8, color: C.PURPLE, text: "An IPv6 address has 8 fields of 16 bits each. 8 x 16 = 128 bits." },
  { id: "mac", label: "MAC address", count: 6, color: C.TEAL, text: "A MAC address has 6 fields. Compare this with the 8 fields of IPv6." },
];
const V6_FACTS: Fact[] = [
  { text: "IPv6 is a 128-bit address. That is 2^128.", simple: "Four times more bits than IPv4, so the number of addresses is huge." },
  { text: "It is written in hexadecimal, for example AD12:1306:1034:0000:1111:2222:3333:4444.", simple: "We use digits 0 to 9 and letters A to F, with colons between the fields." },
  { text: "Each field is 16 bits. A MAC address has 6 fields.", simple: "Each block between colons holds 16 bits. A MAC address has fewer blocks." },
];

// Section 4: memory units
type Unit = { id: string; label: string; size: number; where: string; ex: string; color: string };
const UNITS: Unit[] = [
  { id: "bit", label: "Bit", size: 1, where: "One single 0 or 1.", ex: "1", color: C.AMBER },
  { id: "nibble", label: "Nibble", size: 4, where: "Four bits. It makes one hex digit.", ex: "F = 1111", color: C.PINK },
  { id: "octet", label: "Octet", size: 8, where: "Eight bits. One part of an IPv4 address.", ex: "8 = 00001000", color: C.BLUE },
  { id: "field", label: "IPv6 field", size: 16, where: "Sixteen bits. One part of an IPv6 address.", ex: "1306", color: C.PURPLE },
];

// Section 5: compare
type Ver = "v4" | "v6";
const VERS: { id: Ver; label: string; bits: number; color: string }[] = [
  { id: "v4", label: "IPv4", bits: 32, color: C.BLUE },
  { id: "v6", label: "IPv6", bits: 128, color: C.PURPLE },
];
const ROWS: { label: string; v4: string; v6: string }[] = [
  { label: "Size", v4: "32-bit", v6: "128-bit" },
  { label: "Addresses", v4: "2^32, about 4 billion", v6: "2^128" },
  { label: "Written in", v4: "Decimal", v6: "Hexadecimal" },
  { label: "Split into", v4: "Octets (8 bits each)", v6: "Fields (16 bits each)" },
  { label: "Example", v4: "8.8.8.8", v6: "AD12:1306:1034:0000:1111:2222:3333:4444" },
];


/* -------------------------------- Section 1 -------------------------------- */

export function IpAddressLab() {
  const [part, setPart] = useState<Part>("all");
  const netOn = part !== "host";
  const hostOn = part !== "net";
  const info = PART_INFO[part];
  return (
    <Shell title="1. What is an IP address?" desc="A logical address with a network side and a host side." badge="Explorer">
      <Pills items={PARTS} sel={part} set={setPart} color={C.TEAL} />
      <div className="rounded-xl border bg-background p-4 text-center">
        <p className="font-mono text-2xl font-bold">
          <span style={{ color: C.TEAL, opacity: netOn ? 1 : 0.25, transition: "opacity .4s" }}>192.168.1</span>
          <span className="text-muted-foreground">.</span>
          <span style={{ color: C.ORANGE, opacity: hostOn ? 1 : 0.25, transition: "opacity .4s" }}>1</span>
        </p>
        <div className="mt-2 flex justify-center gap-6 text-[11px]">
          <span style={{ color: C.TEAL }}>Network side</span>
          <span style={{ color: C.ORANGE }}>Host side</span>
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 230" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="Three devices in one network. They share the network side and each has its own host side.">
          <rect x={30} y={45} width={540} height={170} rx={14} fill="none" strokeWidth={2} strokeDasharray="7 6" className="ip-dash"
            style={{ stroke: part === "net" ? C.AMBER : `${C.TEAL}88`, transition: "stroke .4s" }} />
          <text x={300} y={66} textAnchor="middle" fontSize={11} fontWeight={600} fill={C.TEAL}>Same network side: 192.168.1 (example)</text>
          <line x1={138} y1={110} x2={272} y2={110} stroke={`${C.TEAL}88`} strokeWidth={2} strokeDasharray="7 6" className="ip-dash" />
          <line x1={328} y1={110} x2={462} y2={110} stroke={`${C.TEAL}88`} strokeWidth={2} strokeDasharray="7 6" className="ip-dash" />
          {DEVICES.map((d) => (
            <g key={`${d.id}-${part}`} className="ip-fade">
              <Node p={{ x: d.x, y: d.y }} e={d.e} l={d.l} stroke={part === "host" ? C.AMBER : C.TEAL} />
              <text x={d.x} y={d.y + 62} textAnchor="middle" fontSize={12} fontWeight={700} fontFamily={mono}>
                <tspan fill={C.TEAL} opacity={netOn ? 1 : 0.25}>{NET}</tspan>
                <tspan fill={C.ORANGE} opacity={hostOn ? 1 : 0.25}>{d.host}</tspan>
              </text>
            </g>
          ))}
          <Chip a={{ x: 110, y: 110 }} b={{ x: 300, y: 110 }} label="data" color={C.LBLUE} dur={2 * SLOW} delay={0} />
          <Chip a={{ x: 300, y: 110 }} b={{ x: 490, y: 110 }} label="data" color={C.LBLUE} dur={2 * SLOW} delay={0.8} />
          <Chip a={{ x: 490, y: 110 }} b={{ x: 300, y: 110 }} label="reply" color={C.LBLUE} dur={2 * SLOW} delay={1.4} />
        </svg>
      </div>
      <p className="text-center text-[11px] text-muted-foreground">Host values 2 and 3 are examples.</p>
      <div key={part} className="ip-fade rounded-xl border bg-background p-4" style={{ borderColor: `${C.TEAL}88` }}>
        <p className="text-sm font-semibold" style={{ color: C.TEAL }}>{info.title}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{info.text}</p>
      </div>
      <FactRows facts={IP_FACTS} color={C.TEAL} />
      <Tip color={C.TEAL}>Think of a street address. The street is the network side, and the house number is the host side. Remember: network side says where, host side says who.</Tip>
    </Shell>
  );
}

/* -------------------------------- Section 2 -------------------------------- */

export function Ipv4Lab() {
  const [bits, setBits] = useState<number[][]>(V4_PRESETS[0] ? V4_PRESETS[0].vals.map(toBits) : [[], [], [], []]);
  const [preset, setPreset] = useState<string>("dns");
  const vals = bits.map(octetVal);
  const flip = (o: number, b: number) => {
    setPreset("custom");
    setBits((prev) => prev.map((row, ri) => (ri === o ? row.map((v, bi) => (bi === b ? (v === 1 ? 0 : 1) : v)) : row)));
  };
  const load = (id: string) => {
    const p = V4_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPreset(id);
    setBits(p.vals.map(toBits));
  };
  return (
    <Shell title="2. IPv4" desc="32 bits, written in decimal as four octets." badge="Build it">
      <Pills items={V4_PRESETS} sel={preset} set={load} color={C.BLUE} />
      <p className="text-xs leading-5 text-muted-foreground">Tap any bit to flip it between 0 and 1. The decimal number updates.</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {bits.map((row, o) => (
          <div key={`oct-${o}`} className="rounded-xl border bg-background p-3" style={{ borderColor: `${C.BLUE}66` }}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground">Octet {o + 1} (8 bits)</span>
              <span key={vals[o]} className="ip-pop font-mono text-lg font-bold" style={{ color: C.BLUE }}>{vals[o]}</span>
            </div>
            <div className="mt-2 flex gap-1">
              {row.map((v, b) => (
                <div key={`b-${o}-${b}`} className="flex flex-1 flex-col items-center gap-1">
                  <button onClick={() => flip(o, b)} aria-label={`Octet ${o + 1}, bit worth ${OCTET_W[b]}`}
                    className="h-8 w-full rounded-md border font-mono text-sm font-bold transition-colors"
                    style={v === 1 ? { background: C.BLUE, borderColor: C.BLUE, color: "#fff" } : { borderColor: `${C.BLUE}66`, color: C.BLUE }}>
                    {v}
                  </button>
                  <span className="font-mono text-[11px] text-muted-foreground">{OCTET_W[b]}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-xl border bg-background p-4 text-center" style={{ borderColor: `${C.BLUE}88` }}>
        <p key={vals.join(".")} className="ip-fade font-mono text-2xl font-bold" style={{ color: C.BLUE }}>{vals.join(".")}</p>
        <p className="mt-1 text-[11px] text-muted-foreground">4 octets x 8 bits = 32 bits. That is 2^32, about 4 billion addresses.</p>
      </div>
      <Button variant="outline" size="sm" className="self-start" onClick={() => load("dns")}>Show 8 = 00001000</Button>
      <FactRows facts={V4_FACTS} color={C.BLUE} />
      <Tip color={C.BLUE}>IPv4 means 32 bits, 4 octets, 8 bits each, written in decimal.</Tip>
    </Shell>
  );
}

/* -------------------------------- Section 3 -------------------------------- */

export function Ipv6Lab() {
  const [sel, setSel] = useState<number>(0);
  const [cmp, setCmp] = useState<Cmp6>("v6");
  const field = V6_FIELDS[sel] ?? "0000";
  const nibbles = hexBits(field);
  const cur = CMP6.find((c) => c.id === cmp) ?? CMP6[0];
  return (
    <Shell title="3. IPv6" desc="128 bits, written in hexadecimal fields." badge="Explorer">
      <p className="text-xs leading-5 text-muted-foreground">Tap a field to see its 16 bits.</p>
      <div className="flex flex-wrap items-center gap-1 font-mono text-sm">
        {V6_FIELDS.map((f, i) => (
          <span key={`f-${i}`} className="flex items-center gap-1">
            <button onClick={() => setSel(i)} className="rounded-md border px-2 py-1 font-bold transition-colors"
              style={sel === i ? { background: C.AMBER, borderColor: C.AMBER, color: "#fff" } : { borderColor: `${C.PURPLE}66`, color: C.PURPLE }}>
              {f}
            </button>
            {i < V6_FIELDS.length - 1 && <span className="text-muted-foreground">:</span>}
          </span>
        ))}
      </div>
      <div key={sel} className="ip-fade rounded-xl border bg-background p-4" style={{ borderColor: `${C.AMBER}88` }}>
        <p className="text-sm font-semibold" style={{ color: C.AMBER }}>Field {sel + 1} is {field}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {field.split("").map((h, i) => (
            <div key={`n-${sel}-${i}`} className="flex flex-col items-center gap-1 rounded-lg border px-3 py-2" style={{ borderColor: `${C.PURPLE}66` }}>
              <span className="font-mono text-base font-bold" style={{ color: C.PURPLE }}>{h}</span>
              <span className="font-mono text-xs text-muted-foreground">{nibbles[i]}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">4 hex digits x 4 bits = 16 bits in one field.</p>
      </div>
      <div className="rounded-xl border bg-background p-4">
        <p className="mb-3 text-sm font-semibold" style={{ color: cur?.color }}>Compare with a MAC address</p>
        <Pills items={CMP6} sel={cmp} set={setCmp} color={cur?.color ?? C.PURPLE} />
        <div key={cmp} className="mt-3 flex flex-wrap gap-2">
          {Array.from({ length: cur?.count ?? 0 }, (_, i) => (
            <div key={`box-${cmp}-${i}`} className="ip-pop flex h-9 w-12 items-center justify-center rounded-md font-mono text-xs font-bold text-white"
              style={{ background: cur?.color, animationDelay: `${i * 0.08}s` }}>{i + 1}</div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">{cur?.text}</p>
      </div>
      <FactRows facts={V6_FACTS} color={C.PURPLE} />
      <Tip color={C.PURPLE}>IPv6 means 128 bits, 8 fields, 16 bits each, written in hexadecimal.</Tip>
    </Shell>
  );
}

/* -------------------------------- Section 4 -------------------------------- */

export function MemoryUnitsLab() {
  const [id, setId] = useState<string>("octet");
  const u = UNITS.find((x) => x.id === id) ?? UNITS[2];
  return (
    <Shell title="4. Memory units" desc="Small sizes you meet inside IP addresses." badge="Compare">
      <Pills items={UNITS.map((x) => ({ id: x.id, label: x.label }))} sel={id} set={setId} color={C.PINK} />
      <div key={id} className="ip-fade rounded-xl border bg-background p-4" style={{ borderColor: `${u?.color}88` }}>
        <p className="text-sm font-semibold" style={{ color: u?.color }}>{u?.label}: {u?.size} {u?.size === 1 ? "bit" : "bits"}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{u?.where}</p>
        <div className="mt-3 flex flex-wrap gap-1">
          {Array.from({ length: u?.size ?? 0 }, (_, i) => (
            <span key={`sq-${id}-${i}`} className="ip-pop inline-block h-5 w-5 rounded" style={{ background: u?.color, animationDelay: `${i * 0.05}s`, marginRight: (i + 1) % 4 === 0 ? 6 : 0 }} />
          ))}
        </div>
        <p className="mt-3 font-mono text-xs">Example: {u?.ex}</p>
      </div>
      <div className="flex flex-col gap-2">
        {UNITS.map((x) => (
          <div key={x.id} className="flex items-center gap-3 text-[11px]">
            <span className="w-20 shrink-0" style={{ fontWeight: x.id === id ? 700 : 400 }}>{x.label}</span>
            <div className="h-3 flex-1 rounded-full bg-muted">
              <div className="h-3 rounded-full" style={{ width: `${(x.size / 16) * 100}%`, background: x.color, opacity: x.id === id ? 1 : 0.45, transition: "width .5s, opacity .4s" }} />
            </div>
            <span className="w-14 shrink-0 text-right font-mono">{x.size} {x.size === 1 ? "bit" : "bits"}</span>
          </div>
        ))}
      </div>
      <Tip color={C.PINK}>Octet = 8 bits (IPv4 part). IPv6 field = 16 bits. One hex digit = 4 bits.</Tip>
    </Shell>
  );
}

/* -------------------------------- Section 5 -------------------------------- */

export function CompareLab() {
  const [v, setV] = useState<Ver>("v4");
  const cur = VERS.find((x) => x.id === v) ?? VERS[0];
  return (
    <Shell title="5. Quick reference" desc="IPv4 and IPv6 side by side." badge="Compare">
      <Pills items={VERS.map((x) => ({ id: x.id, label: x.label }))} sel={v} set={setV} color={cur?.color ?? C.BLUE} />
      <div className="flex flex-col gap-2">
        {VERS.map((x) => (
          <div key={x.id} className="flex items-center gap-3 text-[11px]">
            <span className="w-10 shrink-0" style={{ fontWeight: x.id === v ? 700 : 400 }}>{x.label}</span>
            <div className="h-3 flex-1 rounded-full bg-muted">
              <div className="h-3 rounded-full" style={{ width: `${(x.bits / 128) * 100}%`, background: x.color, opacity: x.id === v ? 1 : 0.45, transition: "width .5s, opacity .4s" }} />
            </div>
            <span className="w-16 shrink-0 text-right font-mono">{x.bits} bits</span>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="min-w-[560px] w-full text-left text-xs">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-3 py-2">Feature</th>
              <th className="px-3 py-2" style={{ color: C.BLUE }}>IPv4</th>
              <th className="px-3 py-2" style={{ color: C.PURPLE }}>IPv6</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label} className="border-t">
                <td className="px-3 py-2 font-semibold">{r.label}</td>
                <td className="px-3 py-2 font-mono" style={v === "v4" ? { background: `${C.BLUE}18`, fontWeight: 700 } : undefined}>{r.v4}</td>
                <td className="px-3 py-2 font-mono" style={v === "v6" ? { background: `${C.PURPLE}18`, fontWeight: 700 } : undefined}>{r.v6}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Tip color={C.AMBER}>Rule to remember: IPv4 is 32 bits in decimal octets. IPv6 is 128 bits in hexadecimal fields.</Tip>
    </Shell>
  );
}



/* ---------------------------------- Main ---------------------------------- */

export function IPv4VsIPv6Basics() {
  return (
    <div>
      <style>{`
@keyframes ip-move { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 90% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x1), var(--y1)); } }
@keyframes ip-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
@keyframes ip-dash { to { stroke-dashoffset: -26; } }
@keyframes ip-pop  { 0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: scale(1); } }
@keyframes ip-ring { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.35); } }
@keyframes ip-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.ip-pkt  { animation: ip-move 2s linear infinite both; }
.ip-fade { animation: ip-fade ${0.5 * SLOW}s ease-out both; }
.ip-dash { animation: ip-dash ${1.2 * SLOW}s linear infinite; }
.ip-pop  { animation: ip-pop ${0.4 * SLOW}s ease-out both; transform-box: fill-box; transform-origin: center; }
.ip-ring { animation: ip-ring ${1.6 * SLOW}s ease-out infinite; }
.ip-shake { animation: ip-shake .4s ease-in-out; }
@media (prefers-reduced-motion: reduce) { .ip-pkt, .ip-fade, .ip-dash, .ip-pop, .ip-ring, .ip-shake { animation: none; opacity: 1; } .ip-pkt { transform: translate(var(--x1), var(--y1)); } }
`}</style>
      <h1 className="mt-6 text-xl font-bold">IPv4 vs IPv6 basics and memory units</h1>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        An IP address is a logical address given to each device in the network, with a network side and a host side.
      </p>
      <IpAddressLab />
      <Ipv4Lab />
      <Ipv6Lab />
      <MemoryUnitsLab />
      <CompareLab />
    </div>
  );
}

export default IPv4VsIPv6Basics;