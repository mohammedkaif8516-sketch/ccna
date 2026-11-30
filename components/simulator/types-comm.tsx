"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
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
 * TypesOfCommunication
 * 1 DeliveryLab     – unicast, multicast, broadcast, anycast: pick receivers, join a group, switch servers off
 * 2 Ipv6Lab         – IPv4 vs IPv6: broadcast removed, multicast replaces it, anycast introduced
 * 3 DeliveryCompare – side-by-side table and quick reference
 * Rule to remember: unicast = one, multicast = a group, broadcast = everyone, anycast = the nearest one.
 */

const SLOW = 1.4; // animation slow-down factor (1 = fast, higher = slower)

const C = {
  UNI: "#1971c2",
  MULTI: "#9c36b5",
  BROAD: "#e8590c",
  ANY: "#2f9e44",
  TEAL: "#0c8599",
  GREEN: "#2f9e44",
  RED: "#c92a2a",
  AMBER: "#f08c00",
  GREY: "#868e96",
};
const mono = "ui-monospace, monospace";

type P = { x: number; y: number };
type TypeId = "uni" | "multi" | "broad" | "any";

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

function Chip({
  a, b, r = 28, label, color, dur, delay, mode = "loop",
}: {
  a: P; b: P; r?: number; label: string; color: string; dur: number; delay: number; mode?: "loop" | "once";
}) {
  const [x0, y0, x1, y1] = edge(a, b, r);
  const w = label.length * 6.2 + 16;
  return (
    <g
      className={mode === "once" ? "dt-pkt dt-once" : "dt-pkt"}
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

function Node({ p, e, l, stroke, sub, sw = 2.5, dim = false }: { p: P; e: string; l: string; stroke: string; sub?: string; sw?: number; dim?: boolean }) {
  return (
    <g opacity={dim ? 0.45 : 1} style={{ transition: "opacity .4s" }}>
      <circle cx={p.x} cy={p.y} r={28} className="fill-background" stroke={stroke} strokeWidth={sw} style={{ transition: "stroke .4s" }} />
      <text x={p.x} y={p.y + 9} textAnchor="middle" fontSize={26}>{e}</text>
      <text x={p.x} y={p.y + 46} textAnchor="middle" fontSize={11} fontWeight={600} className="fill-foreground">{l}</text>
      {sub && <text x={p.x} y={p.y + 60} textAnchor="middle" fontSize={10} fill={C.GREY}>{sub}</text>}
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
            {on && <span className="dt-fade mt-1 block text-muted-foreground">💬 {f.easy}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ───────────────────────── type data ───────────────────────── */

type TypeDef = { id: TypeId; name: string; short: string; emoji: string; color: string; analogy: string; easy: string; dest: string; chip: string };

const TYPES: TypeDef[] = [
  { id: "uni", name: "Unicast", short: "One-to-one", emoji: "📞", color: C.UNI, dest: "one host's own address", chip: "to 1 host",
    easy: "The message goes from one sender to exactly one receiver. Nobody else processes it.", analogy: "A phone call: you dial one person and only they hear you." },
  { id: "multi", name: "Multicast", short: "One-to-group", emoji: "👥", color: C.MULTI, dest: "a group address (example: 224.0.0.9)", chip: "to group",
    easy: "The message goes to a group. Only devices that joined the group process it, everyone else is left alone.", analogy: "A group chat: only the members get the message." },
  { id: "broad", name: "Broadcast", short: "One-to-all", emoji: "📢", color: C.BROAD, dest: "everyone (example: 255.255.255.255)", chip: "to all",
    easy: "The message goes to every device on the network, whether they care about it or not.", analogy: "A loudspeaker announcement: everyone in the building hears it." },
  { id: "any", name: "Anycast", short: "One-to-nearest", emoji: "📍", color: C.ANY, dest: "one address shared by many servers", chip: "to nearest",
    easy: "Several devices share the same address. The message is delivered to whichever one is nearest to the sender.", analogy: "Calling a pizza chain's number: the branch closest to you answers." },
];
const TY = Object.fromEntries(TYPES.map((t) => [t.id, t])) as Record<TypeId, TypeDef>;

const NOTE_FACTS: Fact[] = [
  { t: "Unicast: one-to-one communication.", easy: "One sender, one receiver. This is how most everyday traffic works, such as opening a web page." },
  { t: "Multicast: one-to-group communication.", easy: "One sender, a chosen group of receivers. Devices opt in by joining the group." },
  { t: "Broadcast: one-to-all communication.", easy: "One sender, every device on the network. Useful for finding things, but it disturbs devices that do not need the message." },
  { t: "Anycast: one-to-nearest communication.", easy: "One sender, and the nearest of several devices sharing an address answers. If the nearest is down, the next nearest answers." },
  { t: "In IPv6, broadcasting was completely removed and multicasting is used instead of broadcasting. IPv6 also introduced anycast.", easy: "IPv6 no longer shouts to everyone. It uses multicast groups instead, and it adds anycast as a new delivery type. See the IPv4 vs IPv6 lab." },
];

/* ───────────────────────── 1. delivery lab ───────────────────────── */

const SENDER: P = { x: 60, y: 160 };
const HUB: P = { x: 200, y: 160 };
const HOSTS: P[] = [
  { x: 350, y: 70 }, { x: 440, y: 70 }, { x: 530, y: 70 },
  { x: 350, y: 235 }, { x: 440, y: 235 }, { x: 530, y: 235 },
];
const DIST = [3, 2, 4, 1, 3, 5];

export function DeliveryLab() {
  const [mode, setMode] = useState<TypeId>("uni");
  const [target, setTarget] = useState(2);
  const [group, setGroup] = useState<boolean[]>([true, false, true, false, true, false]);
  const [down, setDown] = useState<boolean[]>([false, false, false, false, false, false]);
  const [n, setN] = useState(0);
  const t = TY[mode];
  const bump = () => setN((v) => v + 1);

  const alive = DIST.map((_, i) => i).filter((i) => !down[i]);
  const nearest = alive.length ? alive.reduce((b, i) => (DIST[i] < DIST[b] ? i : b), alive[0]) : -1;
  const rx: number[] =
    mode === "uni" ? [target]
      : mode === "multi" ? group.map((g, i) => (g ? i : -1)).filter((i) => i >= 0)
        : mode === "broad" ? [0, 1, 2, 3, 4, 5]
          : nearest >= 0 ? [nearest] : [];

  const dur = 1.3 * SLOW;
  const clickHost = (i: number) => {
    if (mode === "uni") setTarget(i);
    else if (mode === "multi") setGroup((g) => g.map((v, k) => (k === i ? !v : v)));
    else if (mode === "any") setDown((d) => d.map((v, k) => (k === i ? !v : v)));
    bump();
  };
  const hint = mode === "uni" ? "Tap a host to choose the one receiver." : mode === "multi" ? "Tap hosts to join or leave the group." : mode === "any" ? "Tap a server to switch it off or on." : "Everyone receives it. Nothing to choose.";

  const status =
    mode === "uni" ? `Only Host ${target + 1} processes the message. The other five never see it.`
      : mode === "multi" ? (rx.length ? `${rx.length} group member${rx.length > 1 ? "s" : ""} (${rx.map((i) => `Host ${i + 1}`).join(", ")}) process the message. Hosts that did not join are not involved.` : "Nobody has joined the group, so nobody processes the message.")
        : mode === "broad" ? "All six hosts receive and process the message, whether they need it or not."
          : nearest >= 0 ? `Server ${nearest + 1} is the nearest (${DIST[nearest]} hop${DIST[nearest] > 1 ? "s" : ""}), so only it answers. The other servers share the address but are farther away.` : "Every server is offline, so nobody can answer.";

  return (
    <Shell title="Four ways to deliver a message" desc="One sender sends one message. Pick a delivery type and see who processes it. Tap hosts to change who is involved.">
      <Pills items={TYPES.map((x) => ({ id: x.id, label: `${x.emoji} ${x.name}`, color: x.color }))} sel={mode} set={(v) => { setMode(v); bump(); }} color={t.color} />

      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 320" className="mx-auto min-w-[560px] max-w-[760px]" role="img" aria-label="A sender and six hosts on one network">
          <line {...lineProps(SENDER, HUB)} stroke={t.color} strokeOpacity={0.6} strokeWidth={2.5} strokeDasharray="7 6" className="dt-dash" />
          {HOSTS.map((h, i) => (
            <line key={i} {...lineProps(HUB, h)} stroke={rx.includes(i) ? t.color : C.GREY} strokeOpacity={rx.includes(i) ? 0.7 : 0.25} strokeWidth={rx.includes(i) ? 3 : 2} strokeDasharray="7 6" className="dt-dash" />
          ))}
          <Node p={SENDER} e="💻" l="Sender" stroke={t.color} sw={3.5} sub={mode === "any" ? "same address as all servers" : undefined} />
          <Node p={HUB} e="🔀" l="Network" stroke={C.GREY} />
          {HOSTS.map((h, i) => {
            const got = rx.includes(i);
            const off = mode === "any" && down[i];
            const label = mode === "any" ? `Server ${i + 1}` : `Host ${i + 1}`;
            const sub = off ? "offline" : mode === "any" ? `${DIST[i]} hop${DIST[i] > 1 ? "s" : ""}` : mode === "multi" ? (group[i] ? "joined" : "not joined") : got ? "processes" : "not involved";
            return (
              <g key={i} className="cursor-pointer" onClick={() => clickHost(i)}>
                <Node p={h} e={off ? "😴" : mode === "any" ? "🗄️" : "🖥️"} l={label} sub={sub} stroke={got ? C.GREEN : C.GREY} sw={got ? 4 : 2.5} dim={off || (!got && rx.length > 0 && mode !== "broad")} />
                {got && (
                  <text key={`${n}-${mode}-${i}`} x={h.x} y={h.y - 38} textAnchor="middle" fontSize={11} fontWeight={700} fill={C.GREEN} className="dt-pop" style={{ animationDelay: `${2 * dur}s` }}>✓ processes</text>
                )}
              </g>
            );
          })}
          <g key={`${n}-${mode}`}>
            <Chip a={SENDER} b={HUB} label={t.chip} color={t.color} dur={dur} delay={0} />
            {rx.map((i) => <Chip key={i} a={HUB} b={HOSTS[i]} label={t.chip} color={t.color} dur={dur} delay={dur} />)}
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary" style={{ color: t.color }}>{t.short}</Badge>
        {mode === "any" && (
          <>
            <Button size="sm" variant="outline" disabled={nearest < 0} onClick={() => { setDown((d) => d.map((v, k) => (k === nearest ? true : v))); bump(); }}>Switch off the nearest server</Button>
            <Button size="sm" variant="ghost" disabled={!down.some(Boolean)} onClick={() => { setDown([false, false, false, false, false, false]); bump(); }}>Bring all back</Button>
          </>
        )}
        {mode === "multi" && (
          <>
            <Button size="sm" variant="outline" onClick={() => { setGroup([true, true, true, true, true, true]); bump(); }}>Everyone joins</Button>
            <Button size="sm" variant="ghost" onClick={() => { setGroup([false, false, false, false, false, false]); bump(); }}>Everyone leaves</Button>
          </>
        )}
        <span className="text-[11px] text-muted-foreground">{hint}</span>
      </div>

      <p key={`${mode}-${n}`} className="dt-fade rounded-xl border bg-background p-4 text-xs leading-5" style={{ borderColor: `${t.color}88` }}>
        <span className="font-semibold" style={{ color: t.color }}>{t.name} · {t.short}.</span> <span className="text-muted-foreground">{status}</span>
      </p>

      <div className="rounded-xl border bg-background p-4">
        <p className="mb-2 text-xs font-medium">Devices that process the message</p>
        <div className="grid grid-cols-[1fr_60px] items-center gap-2 text-xs">
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full" style={{ width: `${(rx.length / 6) * 100}%`, background: t.color, transition: "width .5s" }} />
          </div>
          <span className="font-mono">{rx.length} of 6</span>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">The sender always sends one message. What changes is how many devices should process it. Addresses shown are examples.</p>
      </div>

      <div key={`a-${mode}`} className="dt-fade grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border bg-background p-4 text-xs leading-5">
          <p className="text-sm font-semibold" style={{ color: t.color }}>{t.emoji} {t.name}</p>
          <p className="mt-1 text-muted-foreground">{t.easy}</p>
          <p className="mt-1 text-muted-foreground">Destination: {t.dest}.</p>
        </div>
        <Tip color={t.color}>{t.analogy}</Tip>
      </div>
      <FactList facts={NOTE_FACTS.slice(0, 4)} color={t.color} />
    </Shell>
  );
}

/* ───────────────────────── 2. IPv6 lab ───────────────────────── */

type Ver = "v4" | "v6";
const S2: P = { x: 70, y: 135 };
const H2: P = { x: 240, y: 135 };
const R2: P[] = [{ x: 440, y: 40 }, { x: 440, y: 135 }, { x: 440, y: 230 }];
const AVAIL: Record<Ver, Record<TypeId, boolean>> = {
  v4: { uni: true, multi: true, broad: true, any: false },
  v6: { uni: true, multi: true, broad: false, any: true },
};

export function Ipv6Lab() {
  const [ver, setVer] = useState<Ver>("v4");
  const [sel, setSel] = useState<TypeId>("broad");
  const [n, setN] = useState(0);
  const t = TY[sel];
  const v6 = ver === "v6";
  const removed = v6 && sel === "broad";
  const missing = !v6 && sel === "any";
  const dur = 1.3 * SLOW;
  const rcv: number[] = removed ? [0, 1, 2] : missing ? [] : sel === "uni" ? [1] : sel === "multi" ? [0, 2] : sel === "broad" ? [0, 1, 2] : [0];
  const col = removed ? C.MULTI : t.color;
  const label = removed ? "multicast" : t.chip;

  const text = removed
    ? "Broadcast was completely removed in IPv6. The job of reaching many devices is done with multicast instead, so only devices that joined the group are disturbed."
    : missing
      ? "Anycast was introduced with IPv6, so it is not one of the delivery types in IPv4."
      : sel === "any" ? "IPv6 introduced anycast: the message goes to the nearest device that shares the address."
        : sel === "broad" ? "In IPv4, broadcast still works: the message goes to every device on the network."
          : sel === "multi" ? "Multicast works in both versions: one message to a group. In IPv6 it also takes over the role of broadcast."
            : "Unicast works in both versions: one sender to one receiver.";

  const pick = (k: TypeId) => { setSel(k); setN((v) => v + 1); };

  return (
    <Shell title="IPv4 vs IPv6: what changed?" desc="In IPv6, broadcasting was completely removed and multicasting is used instead. IPv6 also introduced anycast. Switch the version and try to send each type.">
      <Pills items={[{ id: "v4" as Ver, label: "IPv4", color: C.BROAD }, { id: "v6" as Ver, label: "IPv6", color: C.ANY }]} sel={ver} set={(v) => { setVer(v); setN((x) => x + 1); }} color={v6 ? C.ANY : C.BROAD} />

      <div className="grid gap-2 sm:grid-cols-4">
        {TYPES.map((x) => {
          const ok = AVAIL[ver][x.id];
          const on = sel === x.id;
          return (
            <button key={x.id} onClick={() => pick(x.id)} className="rounded-lg border px-3 py-2 text-left text-xs transition-colors hover:bg-muted/40"
              style={on ? { borderColor: x.color, background: `${x.color}10` } : undefined}>
              <span className="font-semibold" style={{ color: ok ? x.color : C.RED, textDecoration: ok ? undefined : "line-through" }}>{x.emoji} {x.name}</span>
              <span className="mt-1 block text-[11px]" style={{ color: ok ? C.GREEN : C.RED }}>
                {ok ? "✓ available" : x.id === "broad" ? "✕ removed" : "✕ not in IPv4"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 280" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="Sending each delivery type in IPv4 or IPv6">
          <line {...lineProps(S2, H2)} stroke={col} strokeOpacity={0.6} strokeWidth={2.5} strokeDasharray="7 6" className="dt-dash" />
          {R2.map((h, i) => (
            <line key={i} {...lineProps(H2, h)} stroke={rcv.includes(i) ? col : C.GREY} strokeOpacity={rcv.includes(i) ? 0.7 : 0.25} strokeWidth={2.5} strokeDasharray="7 6" className="dt-dash" />
          ))}
          <text x={300} y={20} textAnchor="middle" fontSize={12} fontWeight={700} fill={v6 ? C.ANY : C.BROAD}>{v6 ? "IPv6" : "IPv4"}</text>
          <Node p={S2} e="💻" l="Sender" stroke={col} sw={3.5} />
          <Node p={H2} e="🔀" l="Network" stroke={C.GREY} />
          {R2.map((h, i) => (
            <g key={i}>
              <Node p={h} e={sel === "any" ? "🗄️" : "🖥️"} l={sel === "any" ? `Server ${i + 1}` : `Host ${i + 1}`} sub={sel === "any" ? `${i === 0 ? 1 : i === 1 ? 3 : 5} hops` : undefined}
                stroke={rcv.includes(i) ? C.GREEN : C.GREY} sw={rcv.includes(i) ? 4 : 2.5} dim={!rcv.includes(i) && rcv.length > 0} />
              {rcv.includes(i) && (
                <text key={`${n}-${ver}-${i}`} x={h.x} y={h.y - 38} textAnchor="middle" fontSize={11} fontWeight={700} fill={C.GREEN} className="dt-pop" style={{ animationDelay: `${(removed ? 4 : 2) * dur}s` }}>✓ processes</text>
              )}
            </g>
          ))}
          <g key={`${n}-${ver}`}>
            {removed ? (
              <>
                <Chip a={S2} b={H2} label="broadcast" color={C.BROAD} dur={dur} delay={0} mode="once" />
                <text x={H2.x} y={H2.y - 38} textAnchor="middle" fontSize={11} fontWeight={700} fill={C.RED} className="dt-pop" style={{ animationDelay: `${dur}s` }}>✕ removed in IPv6</text>
                <Chip a={S2} b={H2} label="multicast" color={C.MULTI} dur={dur} delay={2 * dur} />
                {rcv.map((i) => <Chip key={i} a={H2} b={R2[i]} label="multicast" color={C.MULTI} dur={dur} delay={3 * dur} />)}
              </>
            ) : !missing ? (
              <>
                <Chip a={S2} b={H2} label={label} color={col} dur={dur} delay={0} />
                {rcv.map((i) => <Chip key={i} a={H2} b={R2[i]} label={label} color={col} dur={dur} delay={dur} />)}
              </>
            ) : (
              <>
                <Chip a={S2} b={H2} label="anycast" color={C.RED} dur={dur} delay={0} mode="once" />
                <text x={H2.x} y={H2.y - 38} textAnchor="middle" fontSize={11} fontWeight={700} fill={C.RED} className="dt-pop" style={{ animationDelay: `${dur}s` }}>✕ not in IPv4</text>
              </>
            )}
          </g>
        </svg>
      </div>

      <p key={`${ver}-${sel}-${n}`} className="dt-fade rounded-xl border bg-background p-4 text-xs leading-5" style={{ borderColor: removed || missing ? C.RED : C.GREEN, color: removed || missing ? C.RED : C.GREEN }}>
        {text}
      </p>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[420px] text-xs">
          <thead className="bg-muted/50"><tr>{["Delivery type", "IPv4", "IPv6"].map((h) => <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {TYPES.map((x) => (
              <tr key={x.id} className="border-t" style={x.id === sel ? { background: `${x.color}10`, fontWeight: 600 } : undefined}>
                <td className="px-3 py-2" style={{ color: x.color }}>{x.name}</td>
                <td className="px-3 py-2" style={{ color: AVAIL.v4[x.id] ? C.GREEN : C.RED }}>{AVAIL.v4[x.id] ? "✓" : "✕ introduced in IPv6"}</td>
                <td className="px-3 py-2" style={{ color: AVAIL.v6[x.id] ? C.GREEN : C.RED }}>{AVAIL.v6[x.id] ? "✓" : "✕ removed, multicast is used instead"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <FactList facts={NOTE_FACTS.slice(4)} color={C.ANY} />
      <Tip color={C.ANY}>IPv6: no broadcast, multicast instead, plus anycast as a new type.</Tip>
    </Shell>
  );
}

/* ───────────────────────── 3. compare ───────────────────────── */

export function DeliveryCompare() {
  const [sel, setSel] = useState<TypeId>("uni");
  const col = TY[sel].color;
  const rows: [string, string, string, string, string][] = [
    ["Pattern", "One-to-one", "One-to-group", "One-to-all", "One-to-nearest"],
    ["Who processes it", "The one receiver", "Group members only", "Every device", "The nearest device"],
    ["Real-life picture", "Phone call", "Group chat", "Loudspeaker", "Nearest pizza branch"],
    ["In IPv6", "Kept", "Kept, replaces broadcast", "Removed", "Introduced"],
  ];
  const ids: TypeId[] = ["uni", "multi", "broad", "any"];
  const quick: [string, string][] = [
    ["Unicast", "One-to-one"], ["Multicast", "One-to-group"], ["Broadcast", "One-to-all"], ["Anycast", "One-to-nearest"], ["IPv6 note", "No broadcast: uses multicast + anycast"],
  ];
  return (
    <Shell title="Quick reference" desc="How many receivers should process a transmission, from one-to-one up to one-to-nearest. Pick a type to highlight its column." badge="Cheat sheet">
      <Pills items={TYPES.map((x) => ({ id: x.id, label: x.name, color: x.color }))} sel={sel} set={setSel} color={col} />
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[640px] text-xs">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-3 py-2 text-left font-medium" />
              {ids.map((id) => <th key={id} className="px-3 py-2 text-left font-medium" style={sel === id ? { color: TY[id].color } : undefined}>{TY[id].name}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-t">
                <td className="px-3 py-2 font-semibold">{r[0]}</td>
                {ids.map((id, i) => <td key={id} className="px-3 py-2" style={sel === id ? { background: `${TY[id].color}10`, color: TY[id].color, fontWeight: 600 } : undefined}>{r[i + 1]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {quick.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2 text-xs">
            <span className="font-semibold">{k}</span><span className="text-right text-muted-foreground">{v}</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ───────────────────────── 4. quiz ───────────────────────── */

const QS: { q: string; o: string[]; a: number; why: string }[] = [
  { q: "Which type is one-to-one communication?", o: ["Unicast", "Multicast", "Broadcast", "Anycast"], a: 0, why: "Unicast." },
  { q: "Which type is one-to-group communication?", o: ["Unicast", "Multicast", "Broadcast", "Anycast"], a: 1, why: "Multicast." },
  { q: "Which type is one-to-all communication?", o: ["Unicast", "Multicast", "Broadcast", "Anycast"], a: 2, why: "Broadcast." },
  { q: "Which type is one-to-nearest communication?", o: ["Unicast", "Multicast", "Broadcast", "Anycast"], a: 3, why: "Anycast." },
  { q: "A message is delivered to every device on the network. Which type is it?", o: ["Unicast", "Multicast", "Broadcast", "Anycast"], a: 2, why: "One-to-all is broadcast." },
  { q: "Only devices that joined a group process the message. Which type is it?", o: ["Unicast", "Multicast", "Broadcast", "Anycast"], a: 1, why: "One-to-group is multicast." },
  { q: "Several servers share one address and the closest one answers. Which type is it?", o: ["Unicast", "Multicast", "Broadcast", "Anycast"], a: 3, why: "One-to-nearest is anycast." },
  { q: "What was completely removed in IPv6?", o: ["Unicast", "Multicast", "Broadcast", "Anycast"], a: 2, why: "Broadcasting was completely removed in IPv6." },
  { q: "What does IPv6 use instead of broadcasting?", o: ["Unicast only", "Multicast", "Anycast only", "Nothing"], a: 1, why: "Multicasting is used instead of broadcasting." },
  { q: "Which delivery type did IPv6 introduce?", o: ["Unicast", "Multicast", "Broadcast", "Anycast"], a: 3, why: "IPv6 introduced anycast." },
];


/* ───────────────────────── main export ───────────────────────── */

export function TypesOfCommunication() {
  return (
    <div>
      <style>{`
        @keyframes dt-move { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 90% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x1), var(--y1)); } }
        @keyframes dt-travel { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 100% { opacity: 1; transform: translate(var(--x1), var(--y1)); } }
        @keyframes dt-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
        @keyframes dt-dash { to { stroke-dashoffset: -26; } }
        @keyframes dt-pop { 0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: scale(1); } }
        .dt-pkt { animation: dt-move 2s linear infinite both; }
        .dt-once { animation-name: dt-travel; animation-iteration-count: 1; animation-timing-function: ease-in-out; animation-fill-mode: both; }
        .dt-fade { animation: dt-fade ${0.5 * SLOW}s ease-out both; }
        .dt-dash { animation: dt-dash ${1.2 * SLOW}s linear infinite; }
        .dt-pop { animation: dt-pop ${0.4 * SLOW}s ease-out both; transform-box: fill-box; transform-origin: center; }
        @media (prefers-reduced-motion: reduce) { .dt-pkt, .dt-fade, .dt-dash, .dt-pop { animation: none; opacity: 1; } .dt-pkt { transform: translate(var(--x1), var(--y1)); } }
      `}</style>
      <p className="text-sm text-muted-foreground">
        Delivery type describes how many receivers should process a transmission, from one-to-one up to one-to-nearest.
      </p>
      <DeliveryLab />
      <Ipv6Lab />
      <DeliveryCompare />
    </div>
  );
}

export default TypesOfCommunication;