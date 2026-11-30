"use client";

import { useState, useEffect, type CSSProperties, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * TcpVsUdp
 * 1. CompareTable: all 13 TCP and UDP characteristics, tap a row for a simple explanation.
 * 2. DeliveryLab: send packets, drop one, and see how UDP and TCP react.
 * 3. HandshakeWalk: step through the TCP handshake and acknowledgements versus UDP sending right away.
 * 4. OrderLab: packets arrive jumbled, TCP puts them back in order, UDP does not.
 * 5. FlowLab: slide the sender speed against what the receiver can handle.
 * 6. SpeedAndHeader: speed race, header size and error checking.
 * 7. ProtocolsExplorer: example protocols and where each one is used.
 * Rule to remember: UDP is fast and carefree, TCP is slower but reliable, ordered and connection-oriented.
 */

const SLOW = 1.4; // animation slow-down factor (1 = fast, higher = slower)
const C = { BLUE: "#1971c2", GREEN: "#2f9e44", AMBER: "#f08c00", ORANGE: "#e8590c", PURPLE: "#9c36b5", PINK: "#d6336c", TEAL: "#0c8599", RED: "#c92a2a", LBLUE: "#1c7ed6" };
const mono = "ui-monospace, monospace";
type P = { x: number; y: number };
type Proto = "udp" | "tcp";
const PC: Record<Proto, string> = { udp: C.ORANGE, tcp: C.PURPLE };
const PN: Record<Proto, string> = { udp: "UDP", tcp: "TCP" };
const PROTO_ITEMS: { id: Proto; label: string }[] = [
  { id: "udp", label: "UDP" },
  { id: "tcp", label: "TCP" },
];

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
    <g className="tu-pkt" style={{ "--x0": `${x0}px`, "--y0": `${y0}px`, "--x1": `${x1}px`, "--y1": `${y1}px`, animationDuration: `${dur}s`, animationDelay: `${delay}s` } as CSSProperties}>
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

const Status = ({ ok, k, children }: { ok: boolean; k: string; children: ReactNode }) => (
  <div key={k} className="tu-fade rounded-xl border-2 bg-background p-4 text-xs leading-5" style={{ borderColor: ok ? C.GREEN : C.RED }}>
    <p className="text-sm font-semibold" style={{ color: ok ? C.GREEN : C.RED }}>{ok ? "✓ Works" : "✕ Problem"}</p>
    <p className="mt-1 text-muted-foreground">{children}</p>
  </div>
);

/* ---------- 1. Compare table ---------- */
type Fact = { id: string; label: string; udp: string; tcp: string; simple: string };
const FACTS: Fact[] = [
  { id: "sec", label: "Security", udp: "Not secure", tcp: "Secure", simple: "UDP is not secure. TCP is the secure one of the two." },
  { id: "con", label: "Connection", udp: "Connectionless", tcp: "Connection-oriented", simple: "UDP just sends. TCP sets up a connection first." },
  { id: "spd", label: "Speed", udp: "Fast", tcp: "Slow", simple: "UDP does less work, so it is quicker. TCP does more work, so it is slower." },
  { id: "del", label: "Delivery", udp: "No guarantee of delivery", tcp: "Guaranteed delivery", simple: "With UDP a packet may never arrive. With TCP it is made to arrive." },
  { id: "use", label: "Used by", udp: "Real-time applications", tcp: "Critical applications", simple: "Live things use UDP. Things that must be correct use TCP." },
  { id: "flo", label: "Flow control", udp: "No flow control", tcp: "Flow control mechanism", simple: "TCP can slow the sender down. UDP cannot." },
  { id: "ord", label: "Packet order", udp: "No packet reorder", tcp: "Packet reorder", simple: "TCP puts packets back in the right order. UDP leaves them as they arrive." },
  { id: "hdr", label: "Header size", udp: "8 bytes", tcp: "20 bytes minimum", simple: "The header is extra info on each packet. TCP needs a bigger one." },
  { id: "ack", label: "Acknowledgement", udp: "No acknowledgement", tcp: "Acknowledgement mechanism", simple: "TCP gets a reply saying the data arrived. UDP gets none." },
  { id: "hs", label: "Handshake", udp: "No handshake", tcp: "Handshake mechanism", simple: "TCP says hello before sending data. UDP skips this." },
  { id: "ex", label: "Example protocols", udp: "TFTP, RTP, RTCP, DHCP", tcp: "HTTP, HTTPS, FTP, SMTP", simple: "These are well-known protocols that use each one." },
  { id: "rel", label: "Reliability", udp: "No reliability", tcp: "Provides reliability", simple: "You can count on TCP to deliver. You cannot count on UDP." },
  { id: "err", label: "Error checking", udp: "Basic error checking", tcp: "Advanced error checking", simple: "Both check for errors, but TCP checks in a more advanced way." },
];
type View = "both" | Proto;
const VIEWS: { id: View; label: string }[] = [{ id: "both", label: "Both" }, { id: "udp", label: "UDP only" }, { id: "tcp", label: "TCP only" }];
const SUMMARY: Record<Proto, string> = {
  udp: "Fast and connectionless with no guarantees.",
  tcp: "Slower but reliable, ordered and connection-oriented.",
};

export function CompareTable() {
  const [open, setOpen] = useState<number | null>(null);
  const [view, setView] = useState<View>("both");
  const cols: Proto[] = view === "both" ? ["udp", "tcp"] : [view];
  return (
    <Shell title="TCP vs UDP at a glance" desc="Tap a feature to see it in simple words.">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PROTO_ITEMS.map((x) => (
          <div key={x.id} className="rounded-xl border bg-background p-4" style={{ borderColor: `${PC[x.id]}88` }}>
            <p className="text-sm font-semibold" style={{ color: PC[x.id] }}>{x.label}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{SUMMARY[x.id]}</p>
          </div>
        ))}
      </div>
      <Pills items={VIEWS} sel={view} set={setView} color={C.TEAL} />
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[480px] text-left text-xs leading-5">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-3 py-2">Feature</th>
              {cols.map((p) => <th key={p} className="px-3 py-2" style={{ color: PC[p] }}>{PN[p]}</th>)}
            </tr>
          </thead>
          {FACTS.map((f, i) => (
            <tbody key={f.id}>
              <tr className="border-t" style={open === i ? { background: `${C.AMBER}18` } : undefined}>
                <td className="px-3 py-2">
                  <button onClick={() => setOpen(open === i ? null : i)} className="text-left font-semibold" aria-expanded={open === i}>
                    {open === i ? "▾" : "▸"} {f.label}
                  </button>
                </td>
                {cols.map((p) => (
                  <td key={p} className="px-3 py-2" style={{ color: PC[p], fontWeight: open === i ? 700 : 400 }}>{f[p]}</td>
                ))}
              </tr>
              {open === i && (
                <tr>
                  <td colSpan={cols.length + 1} className="px-3 pb-3 pt-1">
                    <p className="tu-fade text-xs leading-5 text-muted-foreground">💬 {f.simple}</p>
                  </td>
                </tr>
              )}
            </tbody>
          ))}
        </table>
      </div>
      <Tip color={C.AMBER}>Rule to remember: UDP is fast with no guarantees. TCP is slower but reliable and ordered.</Tip>
    </Shell>
  );
}

/* ---------- 2. Delivery lab ---------- */
const DA: P = { x: 80, y: 100 }, DM: P = { x: 300, y: 100 }, DB: P = { x: 520, y: 100 };
const DS: P = { x: 108, y: 82 }, DE: P = { x: 492, y: 82 }, DL: P = { x: 272, y: 82 };
const AS: P = { x: 492, y: 118 }, AE: P = { x: 108, y: 118 };

export function DeliveryLab() {
  const [proto, setProto] = useState<Proto>("udp");
  const [lossy, setLossy] = useState(false);
  const [paused, setPaused] = useState(false);
  const tcp = proto === "tcp";
  const D = 2.4 * SLOW, s = 0.7 * SLOW;
  const k = `${proto}-${lossy}`;
  const pk = [1, 2, 3].map((n) => ({ n, lost: lossy && n === 2 }));
  const arrived = tcp ? 3 : lossy ? 2 : 3;
  const msg = tcp
    ? lossy ? "Packet 2 is lost. No acknowledgement comes back, so TCP sends it again until it is acknowledged." : "Each packet gets an acknowledgement back. The sender knows all three arrived."
    : lossy ? "Packet 2 is lost. UDP sends no acknowledgement, so the sender never knows and never sends it again." : "All three packets arrive this time. UDP gives no guarantee, so this is luck and not a promise.";
  return (
    <Shell title="Delivery lab" desc="Send three packets. Then make the network drop one.">
      <div className="flex flex-wrap items-center gap-3">
        <Pills items={PROTO_ITEMS} sel={proto} set={setProto} color={PC[proto]} />
        <Button size="sm" variant={lossy ? "default" : "outline"} onClick={() => setLossy(!lossy)}>{lossy ? "Network drops packet 2: on" : "Network drops packet 2: off"}</Button>
        <Button size="sm" variant="outline" onClick={() => setPaused(!paused)}>{paused ? "Resume animation" : "Pause animation"}</Button>
      </div>
      <div className={`overflow-x-auto rounded-xl border bg-background p-3 ${paused ? "[&_*]:[animation-play-state:paused]" : ""}`}>
        <svg viewBox="0 0 600 220" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="Sender and receiver with packets crossing a network">
          <line x1={108} y1={100} x2={492} y2={100} stroke={PC[proto]} strokeWidth={2} strokeDasharray="7 6" className="tu-dash" />
          <Node p={DA} e="💻" l="Sender" stroke={PC[proto]} />
          <Node p={DM} e="☁️" l="Network" stroke={lossy ? C.RED : "#868e96"} />
          <Node p={DB} e="🖥️" l="Receiver" stroke={arrived === 3 ? C.GREEN : C.RED} sub={`${arrived} of 3 arrived`} />
          {pk.map((d) => (
            <Chip key={`${k}-d${d.n}`} a={DS} b={d.lost ? DL : DE} r={0} label={`pkt ${d.n}`} color={d.lost ? C.RED : C.BLUE} dur={D} delay={(d.n - 1) * s} />
          ))}
          {tcp && pk.map((d) => (
            <Chip key={`${k}-a${d.n}`} a={AS} b={AE} r={0} label={`ack ${d.n}`} color={C.GREEN} dur={D} delay={(d.lost ? 3 * s : (d.n - 1) * s) + 0.9 * D} />
          ))}
          {tcp && lossy && <Chip key={`${k}-re`} a={DS} b={DE} r={0} label="pkt 2 again" color={C.AMBER} dur={D} delay={3 * s} />}
          {lossy && <text key={`${k}-x`} x={300} y={50} textAnchor="middle" fontSize={12} fontWeight={700} fill={C.RED} className="tu-fade">✕ packet 2 lost</text>}
          {tcp && lossy && <text key={`${k}-r`} x={300} y={200} textAnchor="middle" fontSize={11} fontWeight={600} fill={C.AMBER} className="tu-fade">no ack, so it sends again</text>}
          {!tcp && <text x={300} y={200} textAnchor="middle" fontSize={11} fill="#868e96">no acknowledgements, no replies</text>}
        </svg>
      </div>
      <Status ok={arrived === 3} k={k}>{msg}</Status>
      <Tip color={PC[proto]}>Think of UDP as a postcard in the mail box and TCP as a letter where you need a signature.</Tip>
    </Shell>
  );
}

/* ---------- 3. Handshake walk ---------- */
type Step = { title: string; text: string; pk: { from: "a" | "b"; label: string; color: string }[] };
const WALK: Record<Proto, Step[]> = {
  tcp: [
    { title: "Handshake: hello", text: "Before any data moves, the sender asks the receiver if it is ready to talk.", pk: [{ from: "a", label: "hello?", color: C.AMBER }] },
    { title: "Handshake: hello back", text: "The receiver answers. Now both sides know the other one is there.", pk: [{ from: "b", label: "hello back", color: C.BLUE }] },
    { title: "Handshake: ready", text: "The sender confirms. The connection is now open.", pk: [{ from: "a", label: "ready", color: C.AMBER }] },
    { title: "Data goes out", text: "Now the real data is sent over the open connection.", pk: [{ from: "a", label: "data", color: C.BLUE }] },
    { title: "Acknowledgement", text: "The receiver replies to say the data arrived. This is how TCP knows delivery worked.", pk: [{ from: "b", label: "ack", color: C.GREEN }] },
  ],
  udp: [
    { title: "Data goes out right away", text: "There is no handshake. The sender just sends the data.", pk: [{ from: "a", label: "data", color: C.BLUE }] },
    { title: "No acknowledgement", text: "The receiver sends nothing back. The sender never learns if it arrived.", pk: [] },
  ],
};
const WA: P = { x: 90, y: 90 }, WB: P = { x: 510, y: 90 };

export function HandshakeWalk() {
  const [proto, setProto] = useState<Proto>("tcp");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const steps = WALK[proto];
  const N = steps.length;
  useEffect(() => {
    if (!playing) return undefined;
    if (step >= N) { setPlaying(false); return undefined; }
    const t = setTimeout(() => setStep((x) => x + 1), 4500);
    return () => clearTimeout(t);
  }, [playing, step, N]);
  const pick = (p: Proto) => { setProto(p); setStep(0); setPlaying(false); };
  const cur = step > 0 ? steps[step - 1] : null;
  const open = proto === "tcp" && step >= 3;
  const lineColor = open ? C.GREEN : "#868e96";
  return (
    <Shell title="Handshake and acknowledgement" desc="Step through what happens before and after the data is sent.">
      <Pills items={PROTO_ITEMS} sel={proto} set={pick} color={PC[proto]} />
      <div className="overflow-x-auto rounded-xl border bg-background p-3">
        <svg viewBox="0 0 600 190" className="mx-auto min-w-[520px] max-w-[760px]" role="img" aria-label="Sender and receiver exchanging messages">
          <line x1={118} y1={90} x2={482} y2={90} stroke={lineColor} strokeWidth={2} strokeDasharray="7 6" className="tu-dash" style={{ transition: "stroke .4s" }} />
          <Node p={WA} e="💻" l="Sender" stroke={PC[proto]} />
          <Node p={WB} e="🖥️" l="Receiver" stroke={open ? C.GREEN : PC[proto]} />
          <text x={300} y={50} textAnchor="middle" fontSize={12} fontWeight={700} fill={open ? C.GREEN : "#868e96"}>
            {proto === "tcp" ? (open ? "🔗 connection open" : "no connection yet") : "no connection, no handshake"}
          </text>
          {cur && cur.pk.map((q, i) => (
            <Chip key={`${proto}-${step}-${i}`} a={q.from === "a" ? WA : WB} b={q.from === "a" ? WB : WA} label={q.label} color={q.color} dur={2.2 * SLOW} delay={0} />
          ))}
        </svg>
      </div>
      <div className="flex flex-wrap gap-2">
        {steps.map((x, i) => (
          <span key={x.title} className="rounded-full border px-3 py-1 text-[11px] font-medium"
            style={step === i + 1 ? { background: C.AMBER, borderColor: C.AMBER, color: "#fff" } : step > i + 1 ? { background: `${C.GREEN}18`, borderColor: `${C.GREEN}66`, color: C.GREEN } : { borderColor: "transparent" }}>
            {i + 1}. {x.title}
          </span>
        ))}
      </div>
      <div key={`${proto}-${step}`} className="tu-fade rounded-xl border bg-background p-4" style={{ borderColor: `${C.AMBER}88` }}>
        <p className="text-sm font-semibold" style={{ color: C.AMBER }}>{cur ? `Step ${step} of ${N}: ${cur.title}` : "Not started"}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{cur ? cur.text : "Press start to watch it happen."}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={step === 0} onClick={() => { setPlaying(false); setStep(step - 1); }}>Back</Button>
        <Button size="sm" onClick={() => { setPlaying(false); setStep(step >= N ? 1 : step + 1); }}>{step === 0 ? "Start" : step >= N ? "Replay" : "Next step"}</Button>
        <Button size="sm" variant="outline" onClick={() => { if (!playing && step >= N) setStep(0); setPlaying(!playing); }}>{playing ? "Pause" : "Auto-play"}</Button>
        <Button size="sm" variant="outline" onClick={() => { setPlaying(false); setStep(0); }}>Reset</Button>
      </div>
      <Tip color={PC[proto]}>{proto === "tcp" ? "TCP has a handshake and an acknowledgement. That is why it is connection-oriented." : "UDP has no handshake and no acknowledgement. It is connectionless."}</Tip>
    </Shell>
  );
}

/* ---------- 4. Order lab ---------- */
const SENT = [1, 2, 3, 4];
const ARR = [3, 1, 4, 2];

const Box = ({ n, color, pop }: { n: number | null; color: string; pop?: boolean }) => (
  <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-bold ${pop ? "tu-pop" : ""} ${n === null ? "border-dashed text-muted-foreground" : ""}`}
    style={n === null ? undefined : { background: `${color}18`, borderColor: color, color, fontFamily: mono }}>
    {n === null ? "·" : n}
  </span>
);

export function OrderLab() {
  const [proto, setProto] = useState<Proto>("udp");
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n < 1 || n >= ARR.length) return undefined;
    const t = setTimeout(() => setN((x) => x + 1), 800 * SLOW);
    return () => clearTimeout(t);
  }, [n]);
  const done = n >= ARR.length;
  const got = proto === "tcp" ? [...ARR].sort((a, b) => a - b) : ARR;
  const msg = n === 0 ? "Press send to start." : !done
    ? proto === "tcp" ? "TCP holds early packets until the missing ones arrive." : "UDP passes each packet on as soon as it arrives."
    : proto === "tcp" ? "TCP put the packets back in order before giving them to the app." : "UDP does not reorder. The app gets the packets in the wrong order.";
  const ok = n === 0 || proto === "tcp";
  return (
    <Shell title="Packet order lab" desc="The network delivers packets in a jumbled order. What does the app see?">
      <Pills items={PROTO_ITEMS} sel={proto} set={(p) => { setProto(p); setN(0); }} color={PC[proto]} />
      <div className="flex flex-col gap-3 rounded-xl border bg-background p-4">
        <div>
          <p className="text-[11px] text-muted-foreground">Sent in this order</p>
          <div className="mt-1 flex flex-wrap gap-2">{SENT.map((v) => <Box key={v} n={v} color={C.BLUE} />)}</div>
        </div>
        <div>
          <p className="text-[11px] text-muted-foreground">Arrives in this order</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {ARR.map((v, i) => i < n ? <Box key={`${proto}-${n > i ? "a" : "b"}-${i}`} n={v} color={C.AMBER} pop /> : <Box key={`e${i}`} n={null} color={C.AMBER} />)}
          </div>
        </div>
        <div>
          <p className="text-[11px] text-muted-foreground">The app receives</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {SENT.map((_, i) => done ? <Box key={`${proto}-g${i}`} n={got[i]} color={got[i] === i + 1 ? C.GREEN : C.RED} pop /> : <Box key={`g${i}`} n={null} color={C.GREEN} />)}
          </div>
        </div>
      </div>
      <Status ok={ok} k={`${proto}-${n}`}>{msg}</Status>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setN(1)}>{n === 0 ? "Send 4 packets" : "Replay"}</Button>
        <Button size="sm" variant="outline" onClick={() => setN(0)}>Reset</Button>
      </div>
      <Tip color={PC[proto]}>TCP reorders packets. UDP does not, so each packet must make sense on its own.</Tip>
    </Shell>
  );
}

/* ---------- 5. Flow lab ---------- */
const CAP = 5;
export function FlowLab() {
  const [proto, setProto] = useState<Proto>("udp");
  const [rate, setRate] = useState(3);
  const sent = proto === "tcp" ? Math.min(rate, CAP) : rate;
  const over = Math.max(0, sent - CAP);
  const msg = rate <= CAP ? "The sender is within what the receiver can handle. This is fine for both."
    : proto === "tcp" ? "TCP flow control tells the sender to slow down to what the receiver can handle."
    : `The sender is too fast. UDP has no flow control, so ${over} extra overflow and are lost.`;
  const Bar = ({ label, base, extra }: { label: string; base: number; extra: number }) => (
    <div>
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <div className="relative mt-1 h-3 rounded-full bg-muted">
        <div className="absolute left-0 top-0 h-3 rounded-l-full" style={{ width: `${base * 10}%`, background: C.BLUE, transition: "width .5s" }} />
        <div className="absolute top-0 h-3 rounded-r-full" style={{ left: `${CAP * 10}%`, width: `${extra * 10}%`, background: C.RED, transition: "width .5s" }} />
        <div className="absolute -top-1 h-5 w-0.5" style={{ left: `${CAP * 10}%`, background: C.RED }} />
      </div>
    </div>
  );
  return (
    <Shell title="Flow control lab" desc="Move the slider. The red line is what the receiver can handle (example values).">
      <Pills items={PROTO_ITEMS} sel={proto} set={setProto} color={PC[proto]} />
      <div className="flex flex-col gap-4 rounded-xl border bg-background p-4">
        <label className="text-xs font-medium">Sender speed: <span className="font-mono">{rate}</span> of 10
          <input type="range" min={1} max={10} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-2 w-full" />
        </label>
        <Bar label="What the sender wants to send" base={Math.min(rate, CAP)} extra={Math.max(0, rate - CAP)} />
        <Bar label={proto === "tcp" ? "What TCP lets through" : "What UDP sends"} base={Math.min(sent, CAP)} extra={over} />
        <p className="text-[11px] text-muted-foreground">Receiver limit: <span className="font-mono">{CAP}</span> (example)</p>
      </div>
      <Status ok={over === 0} k={`${proto}-${rate > CAP}-${over}`}>{msg}</Status>
      <Tip color={PC[proto]}>TCP has a flow control mechanism. UDP has no flow control.</Tip>
    </Shell>
  );
}

/* ---------- 6. Speed and header ---------- */
type BarRow = { label: string; udp: number; tcp: number; udpText: string; tcpText: string };
const BARS: BarRow[] = [
  { label: "Header size", udp: 40, tcp: 100, udpText: "8 bytes", tcpText: "20 bytes minimum" },
  { label: "Error checking", udp: 35, tcp: 100, udpText: "Basic", tcpText: "Advanced" },
];
export function SpeedAndHeader() {
  const [run, setRun] = useState(0);
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (run === 0) return undefined;
    const t = setTimeout(() => setGo(true), 60);
    return () => clearTimeout(t);
  }, [run]);
  const dur: Record<Proto, number> = { udp: 1.2 * SLOW, tcp: 2.4 * SLOW };
  return (
    <Shell title="Speed, header and checks" desc="Race the two, then compare header size and error checking.">
      <div className="flex flex-col gap-3 rounded-xl border bg-background p-4">
        {PROTO_ITEMS.map((x) => (
          <div key={x.id}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold" style={{ color: PC[x.id] }}>{x.label}: {x.id === "udp" ? "fast" : "slow"}</span>
              {run > 0 && <span key={`${run}-${x.id}`} className="tu-fade text-[11px] font-medium" style={{ color: C.GREEN, animationDelay: `${dur[x.id]}s` }}>✓ arrived</span>}
            </div>
            <div className="relative mt-1 h-8 rounded-full bg-muted">
              <span className="absolute top-1 text-base leading-6" style={{ left: go ? "calc(100% - 28px)" : "4px", transition: go ? `left ${dur[x.id]}s linear` : "none" }}>📦</span>
            </div>
          </div>
        ))}
        <div className="flex gap-2">
          <Button size="sm" onClick={() => { setGo(false); setRun((r) => r + 1); }}>{run === 0 ? "Start race" : "Race again"}</Button>
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-xl border bg-background p-4">
        {BARS.map((b) => (
          <div key={b.label}>
            <p className="text-sm font-semibold" style={{ color: C.TEAL }}>{b.label}</p>
            {PROTO_ITEMS.map((x) => (
              <div key={x.id} className="mt-2">
                <p className="text-[11px]" style={{ color: PC[x.id] }}>{x.label}: <span className="font-mono">{x.id === "udp" ? b.udpText : b.tcpText}</span></p>
                <div className="mt-1 h-3 rounded-full bg-muted"><div className="h-3 rounded-full" style={{ width: `${x.id === "udp" ? b.udp : b.tcp}%`, background: PC[x.id], transition: "width .5s" }} /></div>
              </div>
            ))}
          </div>
        ))}
        <p className="text-[11px] text-muted-foreground">Bar lengths are only a picture, except header size where 8 is shown against 20.</p>
      </div>
      <Tip color={C.TEAL}>TCP does more work (handshake, acknowledgements, bigger header, advanced checks), so it is slower than UDP.</Tip>
    </Shell>
  );
}

/* ---------- 7. Protocols explorer ---------- */
type Prot = { id: string; proto: Proto; what: string };
const PROTOS: Prot[] = [
  { id: "TFTP", proto: "udp", what: "A simple way to transfer files." },
  { id: "RTP", proto: "udp", what: "Carries live audio and video." },
  { id: "RTCP", proto: "udp", what: "Sends control info that goes along with RTP." },
  { id: "DHCP", proto: "udp", what: "Gives network settings to devices." },
  { id: "HTTP", proto: "tcp", what: "Loads web pages." },
  { id: "HTTPS", proto: "tcp", what: "Loads web pages in a secure way." },
  { id: "FTP", proto: "tcp", what: "Transfers files." },
  { id: "SMTP", proto: "tcp", what: "Sends email." },
];
const USED: Record<Proto, string> = { udp: "Used by real-time applications.", tcp: "Used by critical applications." };

export function ProtocolsExplorer() {
  const [sel, setSel] = useState("TFTP");
  const cur = PROTOS.find((x) => x.id === sel) ?? PROTOS[0];
  const col = PC[cur.proto];
  return (
    <Shell title="Example protocols" desc="Pick a protocol to see which one it uses.">
      <div className="flex flex-wrap gap-2">
        {PROTOS.map((x) => (
          <button key={x.id} onClick={() => setSel(x.id)} className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
            style={sel === x.id ? { background: PC[x.proto], borderColor: PC[x.proto], color: "#fff" } : { borderColor: `${PC[x.proto]}66`, color: PC[x.proto] }}>
            {x.id}
          </button>
        ))}
      </div>
      <div key={sel} className="tu-fade rounded-xl border bg-background p-4" style={{ borderColor: `${col}88` }}>
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-semibold" style={{ color: col }}>{cur.id}</span>
          <Badge style={{ background: `${col}18`, color: col }}>{PN[cur.proto]}</Badge>
        </div>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">💬 {cur.what}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{USED[cur.proto]}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PROTO_ITEMS.map((x) => (
          <div key={x.id} className="rounded-xl border bg-background p-4" style={{ borderColor: `${PC[x.id]}88` }}>
            <p className="text-sm font-semibold" style={{ color: PC[x.id] }}>{x.label} examples</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PROTOS.filter((q) => q.proto === x.id).map((q) => <Badge key={q.id} variant="secondary">{q.id}</Badge>)}
            </div>
          </div>
        ))}
      </div>
      <Tip color={col}>Live things like calls and video lean on UDP. Things that must arrive correctly, like web pages and email, lean on TCP.</Tip>
    </Shell>
  );
}

/* ---------- Main ---------- */
export function TcpVsUdp() {
  return (
    <div>
      <style>{`
@keyframes tu-move { 0% { opacity: 0; transform: translate(var(--x0), var(--y0)); } 10% { opacity: 1; } 90% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x1), var(--y1)); } }
@keyframes tu-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
@keyframes tu-dash { to { stroke-dashoffset: -26; } }
@keyframes tu-pop  { 0% { opacity: 0; transform: scale(.6); } 100% { opacity: 1; transform: scale(1); } }
@keyframes tu-ring { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(1.35); } }
@keyframes tu-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.tu-pkt  { animation: tu-move 2s linear infinite both; }
.tu-fade { animation: tu-fade ${0.5 * SLOW}s ease-out both; }
.tu-dash { animation: tu-dash ${1.2 * SLOW}s linear infinite; }
.tu-pop  { animation: tu-pop ${0.4 * SLOW}s ease-out both; transform-box: fill-box; transform-origin: center; }
.tu-ring { animation: tu-ring ${1.6 * SLOW}s ease-out infinite; }
.tu-shake { animation: tu-shake .4s ease-in-out; }
@media (prefers-reduced-motion: reduce) { .tu-pkt, .tu-fade, .tu-dash, .tu-pop, .tu-ring, .tu-shake { animation: none; opacity: 1; } .tu-pkt { transform: translate(var(--x1), var(--y1)); } }
`}</style>
      <p className="text-xs leading-5 text-muted-foreground">UDP is fast and connectionless with no guarantees. TCP is slower but reliable, ordered, and connection-oriented.</p>
      <CompareTable />
      <DeliveryLab />
      <HandshakeWalk />
      <OrderLab />
      <FlowLab />
      <SpeedAndHeader />
      <ProtocolsExplorer />
    </div>
  );
}

export default TcpVsUdp;