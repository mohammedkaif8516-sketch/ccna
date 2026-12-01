"use client";

import { useEffect, useState } from "react";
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
- SwitchingVlanExplainer  (CCNA Topic 10, ongoing)
 *
- ┌──────────────────────────────────────────────────────────────────────────┐
- │ HOW TO ADD THE NEXT SUBTOPIC (search for the numbered markers below)     │
- │                                                                          │
- │  (1/5) TABS            add { id, label } to the TABS array               │
- │  (2/5) SECTION         write a new <XxxSection /> function. Copy any     │
- │                        existing section as a template. Each section is   │
- │                        a self-contained function with its own state.     │
- │  (3/5) RENDER          render it in the tab switch in the main component │
- │  (4/5) NOTES DATA      add rows to CMD_ROWS, MYTHS and QA, and add the   │
- │                        new subtopic name to GROUPS (the filter pills)    │
- │  (5/5) CSS             new animations go in the <style> block at the end │
- │                                                                          │
- │ Likely next subtopics: VTP, voice VLAN, port security, HSRP/FHRP.        │
- └──────────────────────────────────────────────────────────────────────────┘
 *
- Current sections
-   1 Forwarding         : store and forward, fragment-free, cut-through (animated race)
-   2 MLS and ports      : ip routing, switchport vs routed port, default interface
-   3 VLAN basics        : broadcast domains, ranges, advantages, static vs dynamic (VMPS)
-   4 VLAN config        : create, delete, vlan.dat, show vlan brief (live switch)
-   5 Access ports       : one VLAN per port, the missing-VLAN-on-a-transit-switch case
-   6 Trunks, tagging    : ISL vs 802.1Q, tag anatomy, tagged vs untagged hops
-   7 Trunk config       : allowed VLAN list builder, trunk troubleshooting checklist
-   8 Native VLAN        : default vs native, double tagging attack and fixes
-   9 DTP                : mode combination matrix, timers, disabling negotiation
-  10 EtherChannel       : bundling, LACP vs PAgP, mode compatibility
-  11 EtherChannel cfg   : 2-step config, formation conditions, verification
-  12 Inter-VLAN routing : router-on-a-stick vs SVI on MLS
-  13 3-tier design      : Core, Distribution, Access
-  14 DHCP               : DORA process, lease timeline, APIPA
-  15 DHCP config        : router/MLS pool config, exclusions, relay
-  16 ACL                : standard vs extended, numbered vs named, first-match flow
-  17 NAT                : terminology, static/dynamic/PAT, packet flow
-  18 STP & elections    : switching loops, BPDUs, Bridge ID, 4 elections, costs, Port-ID
-  19 STP types & states : 7 STP flavours, Spine & Leaf, 5 port states, 3 timers
-  20 STP BPDUs & config : Configuration vs TCN BPDU flow, disabling STP globally/per-port
-  21 STP manipulation   : Root Bridge priority/macros, cost, port-priority, STP mode
-  22 STP convergence    : 50s outage, PortFast, UplinkFast, BackboneFast
-  23 MST config         : MST match criteria, instance-to-VLAN mapping, verification
-  24 STP L2 security    : Root Guard, BPDU Guard, BPDU Filter, troubleshooting & loops
-  Commands              : searchable cheat sheet
-  Common mistakes       : wrong belief on the front, the truth on the back
-  Interview prep        : 30-second answer and the usual questions
 */

const RED = "#c92a2a";
const BLUE = "#1971c2";
const GREEN = "#2f9e44";
const AMBER = "#f08c00";
const PURPLE = "#9c36b5";
const GREY = "#868e96";

/* ▼▼▼ (1/5) TABS: add the next subtopic tab here ▼▼▼ */
const TABS = [
  { id: "fwd", label: "1 · Forwarding" },
  { id: "mls", label: "2 · MLS and ports" },
  { id: "vlan", label: "3 · VLAN basics" },
  { id: "cfg", label: "4 · VLAN config" },
  { id: "access", label: "5 · Access ports" },
  { id: "trunk", label: "6 · Trunks and tagging" },
  { id: "tcfg", label: "7 · Trunk config" },
  { id: "native", label: "8 · Native VLAN" },
  { id: "dtp", label: "9 · DTP" },
  { id: "ech", label: "10 · EtherChannel" },
  { id: "echcfg", label: "11 · EtherChannel config" },
  { id: "ivr", label: "12 · Inter-VLAN routing" },
  { id: "tier", label: "13 · 3-tier design" },
  { id: "dhcp", label: "14 · DHCP" },
  { id: "dhcpcfg", label: "15 · DHCP config" },
  { id: "acl", label: "16 · ACL" },
  { id: "nat", label: "17 · NAT" },
  { id: "stp", label: "18 · STP & elections" },
  { id: "stptypes", label: "19 · STP types & states" },
  { id: "stpbpdu", label: "20 · STP BPDUs & config" },
  { id: "stpmanip", label: "21 · STP manipulation" },
  { id: "stpconv", label: "22 · STP convergence" },
  { id: "mst", label: "23 · MST config" },
  { id: "stpl2sec", label: "24 · STP L2 security" },
  // ▲ ADD NEW TABS ABOVE THIS LINE, for example: { id: "vtp", label: "25 · VTP" },
  { id: "cmds", label: "Commands" },
  { id: "myths", label: "Common mistakes" },
  { id: "interview", label: "Interview prep" },
] as const;
type TabId = (typeof TABS)[number]["id"];

/* ───────────────────────── small helpers ───────────────────────── */

function Panel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border bg-background p-4 ${className}`}>
      {children}
    </div>
  );
}

function Tip({
  title = "Remember",
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs leading-5">
      <span className="font-semibold text-primary">{title}: </span>
      <span className="text-muted-foreground">{children}</span>
    </div>
  );
}

function Pick({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-background text-muted-foreground hover:border-primary/50"
      }`}
    >
      {children}
    </button>
  );
}

function SimpleTable({
  head,
  rows,
  hit,
}: {
  head: string[];
  rows: string[][];
  hit?: number;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-xs">
        <thead className="bg-muted/50">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-3 py-2 text-left font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              className="border-t"
              style={hit === i ? { color: GREEN, fontWeight: 600 } : undefined}
            >
              {r.map((c, j) => (
                <td
                  key={j}
                  className={`px-3 py-2 ${j === 0 ? "font-semibold" : ""}`}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-4 text-xs leading-5 text-muted-foreground">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

function Mini({ k, v, color }: { k: string; v: string; color?: string }) {
  return (
    <div className="rounded-lg border bg-muted/30 px-3 py-2">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {k}
      </p>
      <p
        className="break-words text-xs font-medium"
        style={color ? { color } : undefined}
      >
        {v}
      </p>
    </div>
  );
}

function Code({ lines }: { lines: string[] }) {
  return (
    <pre className="whitespace-pre-wrap break-words rounded-lg border bg-black/90 p-3 font-mono text-[11px] leading-5 text-green-300">
      {lines.join("\n")}
    </pre>
  );
}

/* ───────────────────────── 1 · forwarding methods ───────────────────────── */

const FR = 40; // the frame is drawn as 40 cells of roughly 38 bytes each
type Dmg = "none" | "early" | "late";
const FMETH = [
  {
    id: "sf",
    name: "Store and forward",
    thr: FR,
    reads: "The entire frame, then checks the CRC (FCS)",
    speed: "Slowest start, highest latency",
    errs: "Catches every damaged frame",
    use: "Sensitive environments, mixed port speeds",
    c: BLUE,
  },
  {
    id: "ff",
    name: "Fragment-free (modified cut-through)",
    thr: 2,
    reads: "The first 64 bytes",
    speed: "In between",
    errs: "Catches collision fragments and damage in the first 64 bytes",
    use: "A compromise",
    c: PURPLE,
  },
  {
    id: "ct",
    name: "Cut-through",
    thr: 1,
    reads: "Only the destination MAC (the first 6 bytes)",
    speed: "Fastest, lowest latency",
    errs: "None: damaged frames are forwarded too",
    use: "Real-time traffic such as voice and video",
    c: GREEN,
  },
];

function ForwardSection() {
  const [dmg, setDmg] = useState<Dmg>("none");
  const [t, setT] = useState(0);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (!play) return;
    if (t >= FR * 2) {
      setPlay(false);
      return;
    }
    const id = setTimeout(() => setT((v) => v + 1), 60);
    return () => clearTimeout(id);
  }, [play, t]);

  const rec = Math.min(t, FR);
  const dIdx = dmg === "early" ? 1 : dmg === "late" ? FR - 1 : -1;

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          Three ways a switch forwards a frame
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          They trade speed against error checking. The question is how much of
          the frame the switch reads before it starts sending it out.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Race the three methods</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Blue = received. Green = already forwarded. The amber underline is
          where each method decides. Choose a damaged frame to see who catches
          it.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Pick
            active={dmg === "none"}
            onClick={() => {
              setDmg("none");
              setT(0);
              setPlay(false);
            }}
          >
            Healthy frame
          </Pick>
          <Pick
            active={dmg === "early"}
            onClick={() => {
              setDmg("early");
              setT(0);
              setPlay(false);
            }}
          >
            Damaged in the first 64 bytes
          </Pick>
          <Pick
            active={dmg === "late"}
            onClick={() => {
              setDmg("late");
              setT(0);
              setPlay(false);
            }}
          >
            Damaged near the end (bad FCS)
          </Pick>
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            onClick={() => {
              if (t >= FR * 2) setT(0);
              setPlay((p) => !p);
            }}
          >
            {play
              ? "Pause"
              : t >= FR * 2
                ? "Replay"
                : t === 0
                  ? "Send frame"
                  : "Resume"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setPlay(false);
              setT(0);
            }}
          >
            Reset
          </Button>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          {FMETH.map((m) => {
            const dropped =
              m.id === "sf"
                ? dmg !== "none"
                : m.id === "ff"
                  ? dmg === "early"
                  : false;
            const decided = rec >= m.thr;
            const fwd = decided && !dropped ? Math.min(FR, t - m.thr + 1) : 0;
            return (
              <div key={m.id}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold" style={{ color: m.c }}>
                    {m.name}
                  </span>
                  {decided && (
                    <span
                      key={`${dmg}-${dropped}`}
                      className="n10-pop rounded-full border px-2 py-0.5 text-[11px] font-semibold"
                      style={{
                        color: dropped ? RED : dmg !== "none" ? AMBER : GREEN,
                        borderColor: dropped
                          ? RED
                          : dmg !== "none"
                            ? AMBER
                            : GREEN,
                      }}
                    >
                      {dropped
                        ? "Dropped: error caught"
                        : dmg !== "none"
                          ? "Forwarded the damaged frame"
                          : "Forwarded"}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex gap-px">
                  {Array.from({ length: FR }, (_, i) => (
                    <div
                      key={i}
                      className="h-4 flex-1 transition-colors duration-150"
                      style={{
                        background:
                          i < fwd
                            ? GREEN
                            : i < rec
                              ? dropped && decided
                                ? `${RED}80`
                                : BLUE
                              : "rgba(128,128,128,.18)",
                        outline:
                          i === dIdx && rec > i
                            ? `2px solid ${RED}`
                            : undefined,
                        borderBottom:
                          i === Math.min(m.thr, FR) - 1
                            ? `3px solid ${AMBER}`
                            : undefined,
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3">
          <Tip title="Careful">
            Cut-through never looks at the FCS, so a corrupted frame is passed
            on. Fragment-free only catches damage inside the first 64 bytes,
            where collisions leave their mark. Store and forward is the only
            method that checks the whole frame.
          </Tip>
        </div>
      </Panel>

      <SimpleTable
        head={["Method", "Reads", "Speed", "Error checking", "Suits"]}
        rows={FMETH.map((m) => [m.name, m.reads, m.speed, m.errs, m.use])}
      />
      <Tip title="Also good to know">
        Store and forward is the only method that works between ports of
        different speeds, because the whole frame is already buffered. The real
        latency gap between methods is only microseconds.
      </Tip>
    </div>
  );
}

/* ───────────────────────── 2 · MLS and ports ───────────────────────── */

function MlsSection() {
  const [routing, setRouting] = useState(false);
  const [p0, setP0] = useState(false);
  const [p1, setP1] = useState(false);
  const [t, setT] = useState(0);
  const [st, setSt] = useState<"idle" | "run" | "fail" | "ok">("idle");

  const why = !routing
    ? "ip routing is off (the default). The switch only switches and will not route between interfaces."
    : !p0
      ? "f0/0 is still a switchport (Layer 2). It cannot hold an IP address or route."
      : !p1
        ? "f0/1 is still a switchport (Layer 2). It cannot hold an IP address or route."
        : "";

  useEffect(() => {
    if (st !== "run") return;
    const id = setTimeout(() => {
      if (t === 0) setT(1);
      else if (t === 1) {
        if (why) setSt("fail");
        else {
          setT(2);
          setSt("ok");
        }
      }
    }, 800);
    return () => clearTimeout(id);
  }, [st, t, why]);

  const reset = () => {
    setT(0);
    setSt("idle");
  };
  const cfg = [
    ...(routing ? ["Switch(config)# ip routing"] : []),
    ...(p0
      ? [
          "Switch(config)# interface f0/0",
          "Switch(config-if)# no switchport",
          "Switch(config-if)# ip address 192.168.1.1 255.255.255.0",
          "Switch(config-if)# no shutdown",
        ]
      : []),
    ...(p1
      ? [
          "Switch(config)# interface f0/1",
          "Switch(config-if)# no switchport",
          "Switch(config-if)# ip address 192.168.2.1 255.255.255.0",
          "Switch(config-if)# no shutdown",
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          A multilayer switch can route, but routing starts switched off
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          To make a multilayer switch (MLS) route, turn on ip routing and
          convert the ports you want to routed (Layer 3) ports.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          Can PC-A (192.168.1.0/24) reach PC-B (192.168.2.0/24)?
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick
            active={routing}
            onClick={() => {
              setRouting((v) => !v);
              reset();
            }}
          >
            {routing ? "ip routing: ON" : "ip routing: OFF"}
          </Pick>
          <Pick
            active={p0}
            onClick={() => {
              setP0((v) => !v);
              reset();
            }}
          >
            {p0 ? "f0/0: routed (no switchport)" : "f0/0: switchport (L2)"}
          </Pick>
          <Pick
            active={p1}
            onClick={() => {
              setP1((v) => !v);
              reset();
            }}
          >
            {p1 ? "f0/1: routed (no switchport)" : "f0/1: switchport (L2)"}
          </Pick>
        </div>

        <div className="relative mx-6 mt-8 h-16">
          <div className="absolute left-0 right-0 top-5 h-0.5 bg-border" />
          {["PC-A", "Multilayer switch", "PC-B"].map((n, i) => (
            <div
              key={n}
              className="absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-md border bg-background px-2 py-1 text-xs font-bold"
              style={{
                left: `${i * 50}%`,
                borderColor:
                  st === "fail" && t === 1 && i === 1 ? RED : undefined,
              }}
            >
              {n}
            </div>
          ))}
          <div
            className="absolute top-[13px] h-3.5 w-3.5 -translate-x-1/2 rounded-full transition-all duration-700"
            style={{
              left: `${t * 50}%`,
              background: st === "fail" ? RED : BLUE,
            }}
          />
          {st === "fail" && (
            <p
              className="n10-pop absolute top-9 text-xs font-bold"
              style={{ left: "50%", transform: "translateX(-50%)", color: RED }}
            >
              ✕ dropped
            </p>
          )}
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            disabled={st === "run"}
            onClick={() => {
              setT(0);
              setSt("run");
            }}
          >
            Ping A to B
          </Button>
          <Button size="sm" variant="outline" onClick={reset}>
            Reset
          </Button>
        </div>
        <p
          key={st + t}
          className="n10-fade mt-3 min-h-[2.5rem] text-xs leading-5"
          style={{
            color: st === "fail" ? RED : st === "ok" ? GREEN : undefined,
          }}
        >
          {st === "idle" && (
            <span className="text-muted-foreground">
              Set things up, then press Ping.
            </span>
          )}
          {st === "run" && (
            <span className="text-muted-foreground">Packet in flight...</span>
          )}
          {st === "ok" &&
            "Routed. Both ports are Layer 3 and routing is enabled, so the switch forwards between the two networks."}
          {st === "fail" && why}
        </p>
        <div className="mt-3">
          {cfg.length ? (
            <Code lines={cfg} />
          ) : (
            <p className="text-xs text-muted-foreground">
              Your configuration will appear here as you switch things on.
            </p>
          )}
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Switchport vs routed port</p>
        <div className="mt-3">
          <SimpleTable
            head={["", "Layer 2 port (switchport)", "Layer 3 port (routed)"]}
            rows={[
              ["Command", "switchport", "no switchport"],
              ["IP address", "Not allowed", "Allowed"],
              [
                "VLAN membership",
                "Yes (access or trunk)",
                "None. It is not part of any VLAN",
              ],
              ["Forwards by", "MAC address", "IP address (routing)"],
            ]}
          />
        </div>
        <div className="mt-3">
          <Code
            lines={[
              "! back to a Layer 2 port",
              "(conf)# interface f0/0",
              "(conf-if)# switchport",
              "(conf-if)# no shutdown",
              "",
              "! wipe an interface to factory defaults",
              "(conf)# default interface f0/0",
              "(conf)# default interface range f0/0-3, f2/1-2, f3/0",
            ]}
          />
        </div>
      </Panel>

      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here, for example SVIs and inter-VLAN routing on an MLS ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 3 · VLAN basics ───────────────────────── */

const VCOL: Record<number, string> = {
  1: GREY,
  10: BLUE,
  20: GREEN,
  30: AMBER,
};
const VNAMES = ["PC1", "PC2", "PC3", "PC4", "PC5", "PC6"];

const MEMBER_STEPS: Record<
  "static" | "dynamic",
  { t: string; d: string; chip?: "r" | "l" }[]
> = {
  static: [
    {
      t: "Admin configures the port",
      d: "switchport access vlan 10 is typed on the port by hand.",
    },
    {
      t: "Port joins at once",
      d: "The port is immediately a member of VLAN 10. No negotiation, nothing to wait for.",
    },
  ],
  dynamic: [
    {
      t: "A host plugs in",
      d: "The switch does not know yet which VLAN the port belongs to.",
    },
    {
      t: "VMPS request",
      d: "The switch sends a request to the VMPS server with the host MAC address.",
      chip: "r",
    },
    {
      t: "Server looks it up",
      d: "The VMPS server finds that MAC in its VLAN database.",
    },
    {
      t: "VMPS reply",
      d: "The server answers with the VLAN number.",
      chip: "l",
    },
    {
      t: "Port joins the VLAN",
      d: "Only now does the port become a member. Slow, complex and Cisco proprietary, so rarely used.",
    },
  ],
};

function VlanSection() {
  const [vl, setVl] = useState<number[]>([10, 10, 20, 20, 30, 30]);
  const [sender, setSender] = useState(0);
  const [bn, setBn] = useState(1);
  const [mode, setMode] = useState<"static" | "dynamic">("dynamic");
  const [ms, setMs] = useState(0);
  const [ref, setRef] = useState(0);
  const steps = MEMBER_STEPS[mode];

  const hears = (i: number) => i !== sender && vl[i] === vl[sender];
  const count = vl.filter((_, i) => hears(i)).length;

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">A VLAN is a broadcast domain</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          By default every port is in one broadcast domain,{" "}
          <span className="font-semibold text-foreground">VLAN 1</span>, the
          default VLAN, which cannot be deleted. VLANs let you split a switch
          into logical networks. Devices in the same VLAN talk by switching.
          Devices in different VLANs are on different networks and need a Layer
          3 device (inter-VLAN routing).
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Who hears a broadcast?</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Pick a sender, change any PC&apos;s VLAN, then send a broadcast.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {VNAMES.map((n, i) => {
            const on = hears(i);
            const isS = i === sender;
            return (
              <div
                key={`${n}-${bn}-${on}`}
                className={`rounded-lg border-2 p-2 text-center transition-all duration-300 ${on ? "n10-ring" : ""}`}
                style={{
                  borderColor: VCOL[vl[i]],
                  opacity: isS || on || bn === 1 ? 1 : 0.4,
                  background: on ? `${VCOL[vl[i]]}22` : undefined,
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSender(i);
                    setBn(1);
                  }}
                  className="text-sm font-bold"
                >
                  {n} {isS ? "📣" : ""}
                </button>
                <div className="mt-1 flex justify-center gap-1">
                  {[1, 10, 20, 30].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setVl((a) => a.map((x, k) => (k === i ? v : x)));
                        setBn(1);
                      }}
                      className="rounded px-1.5 py-0.5 text-[10px] font-bold text-white transition-opacity"
                      style={{
                        background: VCOL[v],
                        opacity: vl[i] === v ? 1 : 0.3,
                      }}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                {bn > 1 && (
                  <p
                    className="n10-pop mt-1 text-[11px] font-semibold"
                    style={{ color: on ? GREEN : isS ? BLUE : RED }}
                  >
                    {isS ? "sender" : on ? "hears it" : "never sees it"}
                  </p>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Button size="sm" onClick={() => setBn((v) => v + 1)}>
            Send broadcast from {VNAMES[sender]}
          </Button>
        </div>
        {bn > 1 && (
          <p key={bn} className="n10-fade mt-2 text-xs font-medium">
            {count} other PC{count === 1 ? "" : "s"} in VLAN {vl[sender]}{" "}
            received it. Everyone else never saw it: less broadcast traffic,
            better performance.
          </p>
        )}
        <div className="mt-3">
          <Tip>
            Two PCs in different VLANs cannot reach each other through the
            switch alone. Each VLAN is its own network and needs inter-VLAN
            routing.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Static vs dynamic membership</p>
        <div className="mt-3 flex gap-2">
          <Pick
            active={mode === "static"}
            onClick={() => {
              setMode("static");
              setMs(0);
            }}
          >
            Static
          </Pick>
          <Pick
            active={mode === "dynamic"}
            onClick={() => {
              setMode("dynamic");
              setMs(0);
              setRef((v) => v + 1);
            }}
          >
            Dynamic (VMPS)
          </Pick>
        </div>
        <div className="mt-4 grid grid-cols-[100px_1fr_100px] items-center gap-2">
          <div className="rounded-lg border p-2 text-center text-xs font-bold">
            Switch
          </div>
          <div className="relative h-8">
            <div className="absolute left-0 right-0 top-1/2 h-px bg-border" />
            {steps[ms].chip && (
              <span
                key={`${mode}${ms}${ref}`}
                className={`${steps[ms].chip === "r" ? "n10-flyR" : "n10-flyL"} absolute top-1 rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white`}
              >
                {steps[ms].chip === "r" ? "VMPS request" : "VLAN reply"}
              </span>
            )}
          </div>
          <div
            className="rounded-lg border p-2 text-center text-xs font-bold"
            style={{ opacity: mode === "dynamic" ? 1 : 0.3 }}
          >
            VMPS server
          </div>
        </div>
        <div key={`${mode}-${ms}`} className="n10-fade mt-3">
          <p className="text-xs text-muted-foreground">
            Step {ms + 1} of {steps.length}
          </p>
          <p className="text-sm font-semibold">{steps[ms].t}</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {steps[ms].d}
          </p>
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={ms === 0}
            onClick={() => setMs((v) => v - 1)}
          >
            Back
          </Button>
          <Button
            size="sm"
            disabled={ms === steps.length - 1}
            onClick={() => {
              setMs((v) => v + 1);
              setRef((v) => v + 1);
            }}
          >
            Next step
          </Button>
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <p className="text-sm font-semibold">VLAN ranges</p>
          <div className="mt-3">
            <SimpleTable
              head={["Range", "VLANs", "Notes"]}
              rows={[
                [
                  "Normal",
                  "1 to 1005",
                  "1002 to 1005 are reserved defaults. Stored in vlan.dat",
                ],
                [
                  "Extended",
                  "1006 to 4094",
                  "Needs VTP transparent or off mode on many switches",
                ],
              ]}
            />
          </div>
        </Panel>
        <Panel>
          <p className="text-sm font-semibold">Example VLAN plan</p>
          <div className="mt-3">
            <SimpleTable
              head={["VLAN", "Department", "Subnet"]}
              rows={[
                ["10", "HR", "192.168.10.0/24"],
                ["20", "IT", "192.168.20.0/24"],
                ["30", "Mgmt", "192.168.30.0/24"],
                ["40", "R&D", "192.168.40.0/24"],
                ["50", "Sales", "192.168.50.0/24"],
                ["60", "CCTV", "192.168.60.0/24"],
                [
                  "999",
                  "Unused ports",
                  "Park unused ports here (and shut them down)",
                ],
              ]}
            />
          </div>
        </Panel>
      </div>

      <Panel>
        <p className="text-sm font-semibold">Advantages of VLANs</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Mini
            k="Performance"
            v="Less unnecessary broadcast traffic"
            color={BLUE}
          />
          <Mini
            k="Security"
            v="Users and departments are separated, and ACLs can control inter-VLAN traffic"
            color={GREEN}
          />
          <Mini
            k="Flexibility"
            v="No physical boundaries: a user can sit anywhere"
            color={AMBER}
          />
        </div>
      </Panel>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here, for example VTP or voice VLAN ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 4 · VLAN config ───────────────────────── */

const DEF_VLANS: [number, string][] = [
  [1002, "fddi-default"],
  [1003, "token-ring-default"],
  [1004, "fddinet-default"],
  [1005, "trnet-default"],
];

function parseIds(s: string): number[] | null {
  const out: number[] = [];
  for (const part of s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean)) {
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) return null;
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b > 4094 || b < a || b - a > 200) return null;
    for (let i = a; i <= b; i++) out.push(i);
  }
  return out.length ? out : null;
}

function CfgSection() {
  const [vlans, setVlans] = useState<Record<number, string>>({
    1: "default",
    10: "HR",
    20: "IT",
  });
  const [ports, setPorts] = useState<number[]>([10, 10, 20, 20, 1, 1, 1, 1]);
  const [ids, setIds] = useState("30");
  const [name, setName] = useState("Mgmt");
  const [msg, setMsg] = useState<{ t: string; bad?: boolean }>({
    t: "Type a VLAN number (or a list like 10-12,20), then create or delete it.",
  });

  const pad = (n: number) => `VLAN${String(n).padStart(4, "0")}`;
  const create = () => {
    const l = parseIds(ids);
    if (!l)
      return setMsg({
        t: "Enter VLAN numbers from 1 to 4094, like 30 or 10-12,20.",
        bad: true,
      });
    const skip = l.filter((x) => x >= 1002 && x <= 1005);
    const ok = l.filter((x) => !(x >= 1002 && x <= 1005));
    setVlans((v) => {
      const n = { ...v };
      ok.forEach((x) => {
        n[x] =
          x === 1
            ? "default"
            : l.length === 1 && name.trim()
              ? name.trim()
              : (v[x] ?? pad(x));
      });
      return n;
    });
    setMsg({
      t: `vlan ${ids}${l.length === 1 && name.trim() ? ` / name ${name.trim()}` : ""}: created or updated ${ok.length} VLAN${ok.length === 1 ? "" : "s"}.${skip.length ? " (1002 to 1005 already exist.)" : ""}`,
    });
  };
  const del = () => {
    const l = parseIds(ids);
    if (!l)
      return setMsg({
        t: "Enter VLAN numbers from 1 to 4094, like 30 or 10-12,20.",
        bad: true,
      });
    if (l.some((x) => x === 1 || (x >= 1002 && x <= 1005)))
      return setMsg({
        t: "Default VLANs (1 and 1002 to 1005) cannot be deleted.",
        bad: true,
      });
    setVlans((v) => {
      const n = { ...v };
      l.forEach((x) => delete n[x]);
      return n;
    });
    const hit = ports.filter((p) => l.includes(p)).length;
    setMsg({
      t: `no vlan ${ids}: deleted.${hit ? ` ${hit} port${hit > 1 ? "s" : ""} assigned to it ${hit > 1 ? "are" : "is"} now inactive (they are NOT moved to VLAN 1).` : ""}`,
    });
  };
  const cycle = (i: number) => {
    const list = Object.keys(vlans)
      .map(Number)
      .sort((a, b) => a - b);
    const k = list.indexOf(ports[i]);
    const nxt = list[(k + 1) % list.length];
    setPorts((p) => p.map((x, j) => (j === i ? nxt : x)));
    setMsg({ t: `interface Fa0/${i + 1}: switchport access vlan ${nxt}` });
  };

  const sorted = Object.entries(vlans)
    .map(([k, v]) => [Number(k), v] as [number, string])
    .sort((a, b) => a[0] - b[0]);
  const portsIn = (v: number) =>
    ports
      .map((p, i) => (p === v ? `Fa0/${i + 1}` : ""))
      .filter(Boolean)
      .join(", ");

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">Create, delete and check VLANs</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          The VLAN database (normal range) lives in flash as a file called{" "}
          <span className="font-mono font-semibold text-foreground">
            vlan.dat
          </span>
          . Each VLAN also gets its own MAC address table, created with the VLAN
          and deleted with it.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">A live switch</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            value={ids}
            onChange={(e) => setIds(e.target.value)}
            className="w-40 rounded-lg border bg-background px-3 py-1.5 font-mono text-xs"
            aria-label="VLAN ids"
          />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="name"
            className="w-32 rounded-lg border bg-background px-3 py-1.5 text-xs"
            aria-label="VLAN name"
          />
          <Button size="sm" onClick={create}>
            vlan (create)
          </Button>
          <Button size="sm" variant="outline" onClick={del}>
            no vlan (delete)
          </Button>
        </div>
        <p
          key={msg.t}
          className="n10-fade mt-2 text-xs leading-5"
          style={{ color: msg.bad ? RED : undefined }}
        >
          {msg.t}
        </p>

        <p className="mt-4 text-xs font-semibold">
          Ports (tap a port to change its access VLAN)
        </p>
        <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {ports.map((p, i) => {
            const inactive = !(p in vlans);
            return (
              <button
                key={i}
                type="button"
                onClick={() => cycle(i)}
                className="rounded-lg border-2 px-1 py-2 text-center transition-all duration-500"
                style={{
                  borderColor: inactive ? RED : (VCOL[p] ?? PURPLE),
                  opacity: inactive ? 0.5 : 1,
                  background: inactive ? `${RED}10` : undefined,
                }}
              >
                <p className="font-mono text-[11px] font-bold">Fa0/{i + 1}</p>
                <p
                  className="text-[10px]"
                  style={{ color: inactive ? RED : undefined }}
                >
                  {inactive ? `inactive (${p})` : `VLAN ${p}`}
                </p>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-xs font-semibold">Switch# show vlan brief</p>
        <div className="mt-1 overflow-x-auto rounded-lg border bg-black/90 p-3 font-mono text-[11px] leading-5 text-green-300">
          <pre className="m-0 font-mono">
            {"VLAN Name                 Status    Ports"}
          </pre>
          {sorted.map(([v, n]) => (
            <pre
              key={`${v}-${n}-${portsIn(v)}`}
              className="n10-fade m-0 whitespace-pre-wrap font-mono"
            >{`${String(v).padEnd(5)}${n.padEnd(19)}active    ${portsIn(v)}`}</pre>
          ))}
          {DEF_VLANS.map(([v, n]) => (
            <pre
              key={v}
              className="m-0 font-mono text-green-300/70"
            >{`${String(v).padEnd(5)}${n.padEnd(19)}act/unsup`}</pre>
          ))}
        </div>
        <div className="mt-3">
          <Tip title="Careful">
            Deleting a VLAN does not move its ports to VLAN 1. They become
            inactive and pass no traffic until you assign them to a VLAN that
            exists.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Commands</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Code
            lines={[
              "(conf)# vlan 10",
              "(conf-vlan)# name HR",
              "(conf-vlan)# exit",
              "",
              "! several at once (no spaces)",
              "(conf)# vlan 10-20,25-30,36,60-90",
            ]}
          />
          <Code
            lines={[
              "(conf)# no vlan 10",
              "(conf)# no vlan 15-17,20-32,41,45",
              "",
              "# show vlan brief",
              "# show vlan id 10",
              "# show vlan name HR",
              "# show flash        ! find vlan.dat",
            ]}
          />
        </div>
        <div className="mt-3 flex flex-col gap-2">
          <Tip title="Careful">
            Normal-range VLANs are stored in vlan.dat, not in the
            running-config, so show run may not list them (it does in VTP
            transparent or off mode). Use show vlan brief.
          </Tip>
          <Tip title="Reset">
            Deleting flash:vlan.dat and reloading wipes the VLAN database back
            to the defaults.
          </Tip>
        </div>
      </Panel>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here, for example VTP modes and VTP domains ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 5 · access ports ───────────────────────── */

const SW_NODES = ["PC-A", "SW1", "SW2", "SW3", "PC-B"];

function AccessSection() {
  const [c, setC] = useState({ a12: true, e2: true, a23: true, e3: true });
  const [i, setI] = useState(-1);
  const [st, setSt] = useState<"idle" | "run" | "fail" | "ok">("idle");

  const ev = [
    { pos: 1, ok: true, why: "" },
    {
      pos: 2,
      ok: c.a12,
      why: "VLAN 30 is not allowed on the SW1 to SW2 trunk, so SW1 will not send it.",
    },
    {
      pos: 2,
      ok: c.e2,
      why: "SW2 has no VLAN 30 in its database, so it drops the frame.",
    },
    {
      pos: 3,
      ok: c.a23,
      why: "VLAN 30 is not allowed on the SW2 to SW3 trunk, so SW2 will not forward it.",
    },
    {
      pos: 3,
      ok: c.e3,
      why: "SW3 has no VLAN 30 in its database, so it drops the frame.",
    },
    { pos: 4, ok: true, why: "" },
  ];
  const pos =
    i < 0 ? 0 : st === "fail" ? (i > 0 ? ev[i - 1].pos : 0) : ev[i].pos;

  useEffect(() => {
    if (st !== "run") return;
    const id = setTimeout(() => {
      const n = i + 1;
      setI(n);
      if (!ev[n].ok) setSt("fail");
      else if (n === ev.length - 1) setSt("ok");
    }, 800);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st, i]);

  const reset = () => {
    setI(-1);
    setSt("idle");
  };
  const flip = (k: keyof typeof c) => {
    setC((v) => ({ ...v, [k]: !v[k] }));
    reset();
  };

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          An access port belongs to one VLAN
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          It carries only that VLAN&apos;s traffic, untagged. All hosts and
          clients connect to access ports. The other port type is the trunk,
          which carries many VLANs.
        </p>
        <div className="mt-3">
          <Code
            lines={[
              "# interface f0/0",
              "# description CCTV-VLAN30",
              "# switchport mode access        ! step 1: make it an access port",
              "# switchport access vlan 30    ! step 2: pick the VLAN",
              "# no shutdown",
            ]}
          />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Why can PC-A not reach PC-B?</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Both PCs are in VLAN 30, on SW1 and SW3, with SW2 in between. Switch
          conditions on and off, then send a frame.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick active={c.a12} onClick={() => flip("a12")}>
            {c.a12 ? "SW1–SW2 trunk allows 30" : "SW1–SW2 trunk blocks 30"}
          </Pick>
          <Pick active={c.e2} onClick={() => flip("e2")}>
            {c.e2 ? "SW2 has VLAN 30" : "SW2 has NO VLAN 30"}
          </Pick>
          <Pick active={c.a23} onClick={() => flip("a23")}>
            {c.a23 ? "SW2–SW3 trunk allows 30" : "SW2–SW3 trunk blocks 30"}
          </Pick>
          <Pick active={c.e3} onClick={() => flip("e3")}>
            {c.e3 ? "SW3 has VLAN 30" : "SW3 has NO VLAN 30"}
          </Pick>
        </div>

        <div className="relative mx-6 mt-8 h-20">
          <div className="absolute left-0 right-0 top-6 h-0.5 bg-border" />
          {SW_NODES.map((n, k) => (
            <div
              key={n}
              className="absolute top-0 -translate-x-1/2 text-center"
              style={{ left: `${k * 25}%` }}
            >
              <div
                className="rounded-md border bg-background px-2 py-1 text-xs font-bold"
                style={{
                  borderColor: st === "fail" && pos === k ? RED : undefined,
                }}
              >
                {n}
              </div>
            </div>
          ))}
          <div
            className="absolute top-[18px] h-3.5 w-3.5 -translate-x-1/2 rounded-full transition-all duration-700"
            style={{
              left: `${pos * 25}%`,
              background: st === "fail" ? RED : AMBER,
              boxShadow: `0 0 0 4px ${st === "fail" ? RED : AMBER}30`,
            }}
          />
          {st === "fail" && (
            <p
              className="n10-pop absolute top-10 -translate-x-1/2 text-xs font-bold"
              style={{ left: `${pos * 25}%`, color: RED }}
            >
              ✕ dropped
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            disabled={st === "run"}
            onClick={() => {
              setI(-1);
              setSt("run");
            }}
          >
            Send frame (VLAN 30)
          </Button>
          <Button size="sm" variant="outline" onClick={reset}>
            Reset
          </Button>
        </div>
        <p
          key={`${st}-${i}`}
          className="n10-fade mt-3 min-h-[2.5rem] text-xs leading-5"
          style={{
            color: st === "fail" ? RED : st === "ok" ? GREEN : undefined,
          }}
        >
          {st === "idle" && (
            <span className="text-muted-foreground">Press Send frame.</span>
          )}
          {st === "run" && (
            <span className="text-muted-foreground">Frame travelling...</span>
          )}
          {st === "ok" &&
            "Delivered. Every switch on the path has VLAN 30 and every trunk allows it."}
          {st === "fail" && ev[i].why}
        </p>
        <div className="mt-3">
          <Tip title="Rule">
            A switch in the middle still needs the VLAN in its database and on
            its trunks. The VLAN must exist on every switch along the path, not
            only at the ends.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Port types and verification</p>
        <div className="mt-3">
          <SimpleTable
            head={["", "Access port", "Trunk port"]}
            rows={[
              ["VLANs carried", "One", "Many"],
              ["Tagging", "Untagged", "Tagged (except the native VLAN)"],
              ["Connects", "Hosts and clients", "Switch to switch, uplinks"],
              ["Command", "switchport mode access", "switchport mode trunk"],
            ]}
          />
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Code
            lines={[
              "! configure many ports at once",
              "# interface range f0/0-3, f1/2-3, f2/0-2, f4/3",
            ]}
          />
          <Code
            lines={[
              "# show vlan brief",
              "# show ip interface brief",
              "# show interfaces status",
              "# show run interface f0/0",
            ]}
          />
        </div>
        <div className="mt-3">
          <Tip title="Careful">
            show vlan brief lists only access ports. Trunk ports do not appear
            there, use show interfaces trunk.
          </Tip>
        </div>
      </Panel>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here, for example voice VLAN on an access port ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 6 · trunks and tagging ───────────────────────── */

const TAGF = [
  {
    f: "TPID",
    bits: 16,
    v: "0x8100",
    d: "Tag Protocol Identifier. 0x8100 tells the receiver this is an 802.1Q tagged frame.",
    c: PURPLE,
  },
  {
    f: "PCP",
    bits: 3,
    v: "priority",
    d: "Priority Code Point: a 3-bit class of service value used for QoS.",
    c: AMBER,
  },
  {
    f: "DEI",
    bits: 1,
    v: "drop flag",
    d: "Drop Eligible Indicator: marks frames that may be dropped first in congestion.",
    c: GREY,
  },
  {
    f: "VID",
    bits: 12,
    v: "VLAN ID",
    d: "VLAN Identifier. 12 bits give 4096 values. 0 and 4095 are reserved, so VLANs 1 to 4094 are usable.",
    c: BLUE,
  },
];

function TrunkSection() {
  const [hop, setHop] = useState(1);
  const [vid, setVid] = useState(20);
  const [tf, setTf] = useState(3);
  const native = 1;
  const tagged = hop === 1 && vid !== native;
  const cells = [
    { l: "Dst MAC", c: GREY },
    { l: "Src MAC", c: GREY },
    ...(tagged ? [{ l: `802.1Q tag (4 B) VLAN ${vid}`, c: PURPLE }] : []),
    { l: "EtherType", c: GREY },
    { l: "Payload", c: BLUE },
    { l: "FCS", c: RED },
  ];
  const hops = [
    "PC to switch (access port)",
    "Across the trunk",
    "Switch to PC (far access port)",
  ];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          A trunk carries many VLANs over one link
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          It is not a member of a single VLAN. Trunks build the uplinks between
          switches. To keep the VLANs apart, the sending trunk port attaches a
          VLAN tag, and the receiving trunk port reads it to know which VLAN the
          frame belongs to. Frames are tagged only on trunks and untagged on
          access ports.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Follow a frame</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {hops.map((h, i) => (
            <Pick key={h} active={hop === i} onClick={() => setHop(i)}>
              {h}
            </Pick>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {[10, 20, 1].map((v) => (
            <Pick key={v} active={vid === v} onClick={() => setVid(v)}>
              {v === native ? "VLAN 1 (the native VLAN)" : `VLAN ${v}`}
            </Pick>
          ))}
        </div>
        <div className="mt-3 overflow-x-auto rounded-lg border bg-muted/30 p-3">
          <div className="flex min-w-max items-stretch gap-1.5">
            {cells.map((x) => (
              <div
                key={`${x.l}-${hop}-${vid}`}
                className="n10-pop rounded-md border px-2 py-2 text-[11px] font-semibold"
                style={{ borderColor: x.c, background: `${x.c}18`, color: x.c }}
              >
                {x.l}
              </div>
            ))}
          </div>
        </div>
        <p
          key={`${hop}-${vid}`}
          className="n10-fade mt-3 text-xs leading-5 text-muted-foreground"
        >
          {hop !== 1
            ? "On an access port the frame is untagged. The switch adds or removes the VLAN association itself, and the host never sees a tag."
            : tagged
              ? `The trunk port inserts a 4-byte 802.1Q tag for VLAN ${vid} after the source MAC, and recalculates the FCS. The far switch reads it to pick the VLAN.`
              : "VLAN 1 is the native VLAN here, so on a dot1q trunk its frames travel untagged. Only the other VLANs get a tag."}
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          Anatomy of the 802.1Q tag (32 bits)
        </p>
        <div className="mt-3 flex gap-1">
          {TAGF.map((x, i) => (
            <button
              key={x.f}
              type="button"
              onClick={() => setTf(i)}
              className="rounded-md border-2 py-3 text-center text-xs font-bold transition-all"
              style={{
                flex: x.bits,
                borderColor: x.c,
                background: tf === i ? x.c : `${x.c}14`,
                color: tf === i ? "#fff" : x.c,
              }}
            >
              {x.f}
              <br />
              <span className="text-[10px] font-normal">{x.bits} bits</span>
            </button>
          ))}
        </div>
        <div key={tf} className="n10-fade mt-3 grid gap-2 sm:grid-cols-3">
          <Mini
            k="Field"
            v={`${TAGF[tf].f} (${TAGF[tf].bits} bits)`}
            color={TAGF[tf].c}
          />
          <Mini k="Example value" v={TAGF[tf].v} />
          <Mini k="Meaning" v={TAGF[tf].d} />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">ISL vs IEEE 802.1Q</p>
        <div className="mt-3">
          <SimpleTable
            head={["", "ISL", "802.1Q (dot1q)"]}
            rows={[
              [
                "Owner",
                "Cisco proprietary, Cisco devices only",
                "IEEE open standard, every vendor",
              ],
              [
                "How",
                "Encapsulates the whole frame: 26-byte header plus 4-byte trailer",
                "Inserts a 4-byte tag into the frame",
              ],
              ["VLAN range", "1 to 1005", "1 to 4094"],
              [
                "Native VLAN",
                "None: every VLAN is tagged",
                "One untagged VLAN",
              ],
              [
                "Today",
                "Deprecated, missing on newer switches",
                "The default and the standard",
              ],
            ]}
          />
        </div>
        <div className="mt-3">
          <Tip title="Careful">
            Many notes say ISL adds a 26-byte tag. Strictly it adds a 26-byte
            header and a 4-byte trailer, 30 bytes in all. Either way it is
            heavier than dot1q&apos;s 4 bytes.
          </Tip>
        </div>
      </Panel>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 7 · trunk config ───────────────────────── */

const VLIST = [1, 10, 20, 30, 40, 50];
const ISSUES = [
  {
    k: "l1",
    ok: "Layer 1 up (cable, transceiver)",
    bad: "Layer 1 down",
    out: "The link is down: no trunk at all. Check the cable and transceiver.",
    sev: "down",
  },
  {
    k: "sd",
    ok: "Speed and duplex match",
    bad: "Speed or duplex mismatch",
    out: "The link may come up but suffers CRC errors, late collisions and slow throughput.",
    sev: "warn",
  },
  {
    k: "en",
    ok: "Same encapsulation",
    bad: "ISL on one end, dot1q on the other",
    out: "The two ends cannot read each other's tagged frames, so VLAN traffic does not pass properly.",
    sev: "down",
  },
  {
    k: "nv",
    ok: "Same native VLAN",
    bad: "Native VLAN mismatch",
    out: "The trunk stays up, but untagged frames land in a different VLAN on each side (a VLAN leak). CDP and spanning tree log warnings.",
    sev: "warn",
  },
  {
    k: "al",
    ok: "Same allowed VLANs",
    bad: "Allowed VLANs differ",
    out: "The trunk stays up, but any VLAN allowed on only one side cannot pass: its traffic is blocked.",
    sev: "warn",
  },
] as const;

function TcfgSection() {
  const [allowed, setAllowed] = useState<number[]>(VLIST);
  const [last, setLast] = useState("(default) all VLANs are allowed");
  const [note, setNote] = useState("");
  const [ok, setOk] = useState<Record<string, boolean>>({
    l1: true,
    sd: true,
    en: true,
    nv: true,
    al: true,
  });

  const run = (cmd: string, next: number[], warn = "") => {
    setAllowed(next);
    setLast(cmd);
    setNote(warn);
  };
  const list =
    allowed.length === VLIST.length
      ? "1-4094 (all)"
      : allowed.length
        ? allowed.join(",")
        : "none";
  const bad = ISSUES.filter((x) => !ok[x.k]);
  const down = bad.some((x) => x.sev === "down");

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          Configure a trunk in three steps
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Mini
            k="1 · Encapsulation"
            v="switchport trunk encapsulation dot1q (only on switches that also support ISL)"
          />
          <Mini k="2 · Mode" v="switchport mode trunk" />
          <Mini
            k="3 · Allowed VLANs"
            v="Filter which VLANs may cross. All VLANs are allowed by default."
          />
        </div>
        <div className="mt-3">
          <Code
            lines={[
              "# interface f0/0",
              "# switchport trunk encapsulation dot1q",
              "# switchport mode trunk",
              "# switchport trunk allowed vlan 10,20,30",
              "# no shutdown",
            ]}
          />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Allowed VLAN list builder</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Run commands and watch the list. Pay attention to the first two.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              run(
                "switchport trunk allowed vlan 10",
                [10],
                allowed.length > 1
                  ? "That REPLACED the whole list. Every other VLAN is now blocked."
                  : "",
              )
            }
          >
            allowed vlan 10
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              run(
                "switchport trunk allowed vlan 10,20,30",
                [10, 20, 30],
                "Replaced the list with 10, 20 and 30.",
              )
            }
          >
            allowed vlan 10,20,30
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              run(
                "switchport trunk allowed vlan add 50",
                Array.from(new Set([...allowed, 50])).sort((a, b) => a - b),
              )
            }
          >
            allowed vlan add 50
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              run(
                "switchport trunk allowed vlan remove 40",
                allowed.filter((x) => x !== 40),
              )
            }
          >
            allowed vlan remove 40
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => run("switchport trunk allowed vlan none", [])}
          >
            allowed vlan none
          </Button>
          <Button
            size="sm"
            onClick={() => run("switchport trunk allowed vlan all", VLIST)}
          >
            allowed vlan all (reset)
          </Button>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {VLIST.map((v) => {
            const on = allowed.includes(v);
            return (
              <div
                key={v}
                className="rounded-lg border-2 py-3 text-center transition-all duration-500"
                style={{
                  borderColor: on ? GREEN : RED,
                  background: on ? `${GREEN}14` : `${RED}0f`,
                  opacity: on ? 1 : 0.5,
                  transform: on ? "scale(1)" : "scale(.93)",
                }}
              >
                <p
                  className="font-mono text-sm font-bold"
                  style={{ color: on ? GREEN : RED }}
                >
                  VLAN {v}
                </p>
                <p
                  className="text-[10px] font-semibold"
                  style={{ color: on ? GREEN : RED }}
                >
                  {on ? "crosses" : "blocked"}
                </p>
              </div>
            );
          })}
        </div>
        <div
          key={last + list}
          className="n10-fade mt-3 rounded-lg border bg-black/90 p-3 font-mono text-[11px] leading-5 text-green-300"
        >
          <p>Switch(config-if)# {last}</p>
          <p className="text-white">Allowed on trunk: {list}</p>
        </div>
        {note && (
          <p
            className="n10-fade mt-2 text-xs font-semibold"
            style={{ color: AMBER }}
          >
            {note}
          </p>
        )}
        <div className="mt-3">
          <Tip title="Careful">
            Filtering VLANs by hand like this is often called pruning. It is
            separate from VTP pruning, which is an automatic feature of VTP.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Trunk troubleshooting checklist</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Break each condition and read the symptom.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ISSUES.map((x) => (
            <Pick
              key={x.k}
              active={ok[x.k]}
              onClick={() => setOk((o) => ({ ...o, [x.k]: !o[x.k] }))}
            >
              {ok[x.k] ? x.ok : x.bad}
            </Pick>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div
            className="h-1.5 flex-1 rounded-full transition-colors duration-500"
            style={{
              background: bad.length === 0 ? GREEN : down ? RED : AMBER,
            }}
          />
          <span
            key={bad.length + String(down)}
            className="n10-pop text-xs font-bold"
            style={{ color: bad.length === 0 ? GREEN : down ? RED : AMBER }}
          >
            {bad.length === 0
              ? "Healthy trunk"
              : down
                ? "Trunk broken"
                : "Trunk up, but with problems"}
          </span>
        </div>
        <div className="mt-2 flex flex-col gap-1.5">
          {bad.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Everything matches. Both ends agree.
            </p>
          )}
          {bad.map((x) => (
            <p
              key={x.k}
              className="n10-fade rounded-lg border px-3 py-2 text-xs leading-5"
              style={{ borderColor: x.sev === "down" ? RED : AMBER }}
            >
              <span className="font-semibold">{x.bad}: </span>
              <span className="text-muted-foreground">{x.out}</span>
            </p>
          ))}
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Verification</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Code
            lines={[
              "# show interfaces trunk",
              "# show interfaces status",
              "# show ip interface brief",
              "# show vlan brief",
            ]}
          />
          <Code
            lines={[
              "# show run interface f0/0",
              "# show interfaces f0/0",
              "# show log | include f0/0",
            ]}
          />
        </div>
        <div className="mt-3">
          <Tip>
            show interfaces trunk shows the mode, encapsulation, status, native
            VLAN, allowed VLANs, and which VLANs are allowed and active.
          </Tip>
        </div>
      </Panel>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here, for example EtherChannel trunks ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 8 · native VLAN ───────────────────────── */

type Layer = { l: string; c: string };
const T1: Layer = { l: "Outer tag: VLAN 1", c: PURPLE };
const T20: Layer = { l: "Inner tag: VLAN 20", c: AMBER };
const DATA: Layer = { l: "Data", c: BLUE };

const ATTACK: Record<
  "none" | "changed" | "tagged",
  {
    name: string;
    steps: { t: string; d: string; layers: Layer[] }[];
    end: string;
    ok: boolean;
  }
> = {
  none: {
    name: "No protection (native VLAN 1)",
    steps: [
      {
        t: "Attacker crafts a double-tagged frame",
        d: "The attacker sits on an access port in VLAN 1, which is also the trunk's native VLAN. The frame carries two tags: outer VLAN 1, inner VLAN 20.",
        layers: [T1, T20, DATA],
      },
      {
        t: "SW1 strips the outer tag",
        d: "The outer tag matches the native VLAN, and native VLAN frames travel untagged on the trunk. So SW1 removes it and sends the frame across.",
        layers: [T20, DATA],
      },
      {
        t: "SW2 reads the inner tag",
        d: "SW2 sees a tagged frame for VLAN 20 and treats it as normal VLAN 20 traffic.",
        layers: [DATA],
      },
      {
        t: "Delivered to the victim",
        d: "The frame lands in VLAN 20 even though the attacker was never in it.",
        layers: [DATA],
      },
    ],
    end: "Attack succeeded. It is one-way (replies cannot come back), but that is enough for a denial of service.",
    ok: false,
  },
  changed: {
    name: "Native VLAN changed to an unused VLAN",
    steps: [
      {
        t: "Attacker crafts the same frame",
        d: "Outer tag VLAN 1, inner tag VLAN 20. The native VLAN on the trunk is now VLAN 99, which nobody uses.",
        layers: [T1, T20, DATA],
      },
      {
        t: "SW1 keeps the outer tag",
        d: "VLAN 1 is no longer the native VLAN, so its frames are tagged on the trunk. The outer tag stays.",
        layers: [T1, T20, DATA],
      },
      {
        t: "SW2 reads the outer tag",
        d: "SW2 sees VLAN 1 and forwards it in VLAN 1. The inner tag is just payload now.",
        layers: [T20, DATA],
      },
      {
        t: "Stopped",
        d: "The frame never reaches VLAN 20.",
        layers: [T20, DATA],
      },
    ],
    end: "Attack failed. Caution: it would work again for an attacker sitting in the new native VLAN, so keep hosts out of it.",
    ok: true,
  },
  tagged: {
    name: "Native VLAN tagged too",
    steps: [
      {
        t: "Attacker crafts the same frame",
        d: "Outer tag VLAN 1, inner tag VLAN 20. The switches are configured to tag the native VLAN as well.",
        layers: [T1, T20, DATA],
      },
      {
        t: "SW1 never strips a tag",
        d: "With the native VLAN tagged, nothing travels untagged on the trunk, so the outer tag is not removed.",
        layers: [T1, T20, DATA],
      },
      {
        t: "SW2 reads the outer tag",
        d: "SW2 sees VLAN 1 and forwards it there. The inner tag is just payload.",
        layers: [T20, DATA],
      },
      {
        t: "Stopped",
        d: "The frame never reaches VLAN 20.",
        layers: [T20, DATA],
      },
    ],
    end: "Attack failed, and this is the more effective fix because no VLAN is left untagged.",
    ok: true,
  },
};

function NativeSection() {
  const [mode, setMode] = useState<"none" | "changed" | "tagged">("none");
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const a = ATTACK[mode];
  const last = a.steps.length - 1;

  useEffect(() => {
    if (!play) return;
    if (i >= last) {
      setPlay(false);
      return;
    }
    const id = setTimeout(() => setI((v) => v + 1), 1500);
    return () => clearTimeout(id);
  }, [play, i, last]);

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">Default VLAN vs native VLAN</p>
        <div className="mt-3">
          <SimpleTable
            head={["", "Default VLAN", "Native VLAN"]}
            rows={[
              [
                "What it is",
                "VLAN 1: where every port starts",
                "The untagged VLAN on a dot1q trunk",
              ],
              ["Can change?", "No. It cannot be deleted", "Yes, to any VLAN"],
              [
                "On a trunk",
                "Tagged unless it is also the native VLAN",
                "Untagged (all others are tagged)",
              ],
              [
                "Carries",
                "Ordinary user traffic",
                "Control frames such as CDP, DTP and VTP, and spanning tree BPDUs",
              ],
            ]}
          />
        </div>
        <div className="mt-3 flex flex-col gap-2">
          <Tip title="Rule">
            The native VLAN must match on both ends of a trunk. A mismatch does
            not bring the trunk down, it leaks traffic between VLANs.
          </Tip>
          <Tip title="Careful">
            By default the native VLAN is VLAN 1, but it can be any VLAN.
            Changing it is done per trunk port: switchport trunk native vlan 99.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">The double tagging attack</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Untagged native VLAN traffic is the weak spot. An attacker adds two
          tags, the first switch strips the outer one, and the frame lands in a
          victim VLAN. Pick a defense and play.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(ATTACK) as (keyof typeof ATTACK)[]).map((k) => (
            <Pick
              key={k}
              active={mode === k}
              onClick={() => {
                setMode(k);
                setI(0);
                setPlay(false);
              }}
            >
              {ATTACK[k].name}
            </Pick>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={() => {
              if (i >= last) setI(0);
              setPlay((p) => !p);
            }}
          >
            {play ? "Pause" : i >= last ? "Replay" : "Play"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={i === 0}
            onClick={() => {
              setPlay(false);
              setI((v) => v - 1);
            }}
          >
            Back
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={i >= last}
            onClick={() => {
              setPlay(false);
              setI((v) => v + 1);
            }}
          >
            Next step
          </Button>
        </div>

        <div className="mt-4 grid grid-cols-[90px_1fr_90px] items-center gap-2 text-center text-[11px] font-bold">
          <div className="rounded-lg border p-2">
            Attacker
            <br />
            <span className="font-normal text-muted-foreground">VLAN 1</span>
          </div>
          <div className="rounded-lg border border-dashed p-2">
            SW1 ⇄ trunk ⇄ SW2
          </div>
          <div className="rounded-lg border p-2">
            Victim
            <br />
            <span className="font-normal text-muted-foreground">VLAN 20</span>
          </div>
        </div>
        <div key={`${mode}-${i}`} className="n10-fade mt-3">
          <p className="text-xs text-muted-foreground">
            Step {i + 1} of {a.steps.length}
          </p>
          <p className="text-sm font-semibold">{a.steps[i].t}</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {a.steps[i].d}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5 rounded-lg border bg-muted/30 p-3">
            {a.steps[i].layers.map((x, k) => (
              <span
                key={`${x.l}${k}`}
                className="n10-pop rounded-md border px-2 py-1.5 text-[11px] font-semibold"
                style={{ borderColor: x.c, background: `${x.c}18`, color: x.c }}
              >
                {x.l}
              </span>
            ))}
          </div>
        </div>
        {i >= last && (
          <p
            className="n10-pop mt-3 rounded-lg border px-3 py-2 text-xs font-semibold"
            style={{
              borderColor: a.ok ? GREEN : RED,
              color: a.ok ? GREEN : RED,
              background: `${a.ok ? GREEN : RED}10`,
            }}
          >
            {a.end}
          </p>
        )}
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">The fixes</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-semibold">
              1 · Move the native VLAN
            </p>
            <Code
              lines={[
                "# interface f0/0",
                "# switchport trunk native vlan 99",
                "",
                "! use a VLAN with no hosts, and set it on both ends",
              ]}
            />
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold">
              2 · Tag the native VLAN (more effective)
            </p>
            <Code
              lines={[
                "(conf)# vlan dot1q tag native",
                "",
                "! global command, tags every native VLAN",
                "! frame on all dot1q trunks",
              ]}
            />
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-2">
          <Tip title="Careful">
            Do not make a user VLAN (like VLAN 10) the native VLAN. Pick an
            unused one. The tag-native command is global, not a switchport trunk
            setting.
          </Tip>
          <Tip title="Good to know">
            ISL is not affected, because it tags every VLAN. Also keep unused
            ports shut down in an unused VLAN, and keep hosts off the native
            VLAN.
          </Tip>
        </div>
      </Panel>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here, for example VLAN hopping by switch spoofing ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 9 · DTP ───────────────────────── */

type DM = "a" | "d" | "r" | "t" | "n";
const DMODES: { id: DM; name: string; cmd: string }[] = [
  { id: "a", name: "Access", cmd: "switchport mode access" },
  { id: "d", name: "Dynamic auto", cmd: "switchport mode dynamic auto" },
  {
    id: "r",
    name: "Dynamic desirable",
    cmd: "switchport mode dynamic desirable",
  },
  { id: "t", name: "Trunk", cmd: "switchport mode trunk" },
  {
    id: "n",
    name: "Trunk + nonegotiate",
    cmd: "switchport mode trunk  +  switchport nonegotiate",
  },
];
const OUT: Record<string, "trunk" | "access" | "mismatch"> = {
  aa: "access",
  ad: "access",
  ar: "access",
  at: "mismatch",
  an: "mismatch",
  dd: "access",
  dr: "trunk",
  dt: "trunk",
  dn: "mismatch",
  rr: "trunk",
  rt: "trunk",
  rn: "mismatch",
  tt: "trunk",
  tn: "trunk",
  nn: "trunk",
};
const outOf = (x: DM, y: DM) => OUT[x + y] ?? OUT[y + x];
const OTXT = {
  trunk: { t: "Trunk forms", c: GREEN },
  access: { t: "No trunk: both ports end up as access ports", c: BLUE },
  mismatch: {
    t: "Mismatch: one side is a trunk, the other is not. Only native VLAN traffic works",
    c: RED,
  },
};

function DtpSection() {
  const [a, setA] = useState<DM>("r");
  const [b, setB] = useState<DM>("d");
  const [n, setN] = useState(1);
  const res = outOf(a, b);
  const o = OTXT[res];
  const quiet = a === "n" || b === "n" || a === "a" || b === "a";

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          DTP lets two switches negotiate a trunk
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Dynamic Trunking Protocol negotiates two things: whether the link
          becomes a trunk or stays access, and which tagging protocol (ISL or
          dot1q) it uses. It does not negotiate the native VLAN or the allowed
          VLAN list. Those stay manual.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">
          <Mini
            k="Dynamic desirable"
            v="Actively asks the neighbor to trunk, sending DTP frames"
            color={GREEN}
          />
          <Mini
            k="Dynamic auto"
            v="Waits and only answers. Never starts it"
            color={BLUE}
          />
          <Mini k="Hello timer" v="30 s: how often DTP frames are sent" />
          <Mini k="Hold timer" v="300 s: how long DTP info is kept" />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Combine two modes</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-semibold">SW1</p>
            <div className="flex flex-wrap gap-1.5">
              {DMODES.map((m) => (
                <Pick
                  key={m.id}
                  active={a === m.id}
                  onClick={() => {
                    setA(m.id);
                    setN((v) => v + 1);
                  }}
                >
                  {m.name}
                </Pick>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold">SW2</p>
            <div className="flex flex-wrap gap-1.5">
              {DMODES.map((m) => (
                <Pick
                  key={m.id}
                  active={b === m.id}
                  onClick={() => {
                    setB(m.id);
                    setN((v) => v + 1);
                  }}
                >
                  {m.name}
                </Pick>
              ))}
            </div>
          </div>
        </div>

        <div className="relative mt-5 h-16">
          <div
            className="absolute left-14 right-14 top-1/2 h-1 rounded transition-colors duration-500"
            style={{ background: o.c }}
          />
          <div className="absolute left-0 top-1/2 -translate-y-1/2 rounded-lg border px-3 py-2 text-xs font-bold">
            SW1
          </div>
          <div className="absolute right-0 top-1/2 -translate-y-1/2 rounded-lg border px-3 py-2 text-xs font-bold">
            SW2
          </div>
          <div className="absolute left-14 right-14 top-0 h-full">
            {!quiet || a === "r" || a === "d" || a === "t" ? (
              <span
                key={`a${n}`}
                className="n10-flyR absolute top-1 rounded bg-blue-600 px-1.5 text-[10px] font-bold text-white"
              >
                DTP
              </span>
            ) : null}
            {!quiet || b === "r" || b === "d" || b === "t" ? (
              <span
                key={`b${n}`}
                className="n10-flyL absolute bottom-1 rounded bg-purple-600 px-1.5 text-[10px] font-bold text-white"
              >
                DTP
              </span>
            ) : null}
          </div>
        </div>
        <p
          key={`${a}${b}`}
          className="n10-fade mt-2 text-xs font-semibold"
          style={{ color: o.c }}
        >
          {o.t}.
        </p>

        <div className="mt-3 overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[520px] text-center text-[11px]">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-2 py-2 text-left">SW1 \ SW2</th>
                {DMODES.map((m) => (
                  <th key={m.id} className="px-2 py-2 font-medium">
                    {m.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DMODES.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="px-2 py-2 text-left font-semibold">
                    {r.name}
                  </td>
                  {DMODES.map((c) => {
                    const v = outOf(r.id, c.id);
                    const sel = r.id === a && c.id === b;
                    return (
                      <td
                        key={c.id}
                        className="px-2 py-2 font-semibold transition-all"
                        style={{
                          color: OTXT[v].c,
                          background: sel ? `${OTXT[v].c}25` : undefined,
                          outline: sel ? `2px solid ${OTXT[v].c}` : undefined,
                        }}
                      >
                        {v === "trunk"
                          ? "Trunk"
                          : v === "access"
                            ? "Access"
                            : "Mismatch"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-col gap-2">
          <Tip title="Memory hook">
            Only dynamic auto with dynamic auto fails to trunk, because nobody
            starts the conversation. Anything with desirable or trunk on one
            side makes a trunk (unless the other side is access or nonegotiate).
          </Tip>
          <Tip title="Careful">
            Switches in different VTP domains do not negotiate DTP unless one
            has no domain name. The default mode varies by platform (often
            dynamic auto).
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Configuration</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-semibold">
              SW1 (dynamic desirable)
            </p>
            <Code
              lines={[
                "# interface f0/0",
                "# switchport trunk encapsulation dot1q",
                "# switchport trunk native vlan 99",
                "# switchport trunk allowed vlan 10,20,30,40",
                "# switchport mode dynamic desirable",
                "# no shutdown",
              ]}
            />
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold">SW2 (dynamic auto)</p>
            <Code
              lines={[
                "# interface f0/1",
                "# switchport mode dynamic auto",
                "# no shutdown",
                "",
                "# show interfaces trunk",
                "# show run interface f0/0",
              ]}
            />
          </div>
        </div>
        <div className="mt-3">
          <Code
            lines={[
              "! best practice: configure trunks by hand and turn DTP off",
              "# interface f0/0",
              "# switchport mode trunk",
              "# switchport nonegotiate",
            ]}
          />
        </div>
        <div className="mt-3">
          <Tip title="Careful">
            switchport nonegotiate only works when the port is a static trunk or
            access port. It is rejected on dynamic modes. Manual trunks avoid
            negotiation delays and errors.
          </Tip>
        </div>
      </Panel>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here, for example VTP or PAgP/LACP negotiation ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 10 · EtherChannel ───────────────────────── */

type EProto = "lacp" | "pagp" | "on";
const EMODES: Record<EProto, string[]> = {
  lacp: ["Active", "Passive"],
  pagp: ["Desirable", "Auto"],
  on: ["On"],
};

function EtherChannelSection() {
  const [bundled, setBundled] = useState(false);
  const [down, setDown] = useState<number[]>([]);
  const [proto, setProto] = useState<EProto>("lacp");
  const [a, setA] = useState(0);
  const [b, setB] = useState(1);

  const live = [0, 1, 2, 3].filter((i) => !down.includes(i));
  const fwd = bundled ? live : live.slice(0, 1);
  const stpReconv = !bundled && down.includes(0) && live.length > 0;

  const modes = EMODES[proto];
  const ma = Math.min(a, modes.length - 1);
  const mb = Math.min(b, modes.length - 1);
  const formed = proto === "on" ? true : ma === 0 || mb === 0;

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          EtherChannel bundles several links into one logical link
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Also called Port-Channel, LAG or Port-Aggregation (EtherChannel is the
          Cisco term). It gives uplinks more bandwidth and redundancy. STP
          treats the bundle as a single link, so no member port is blocked.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Why do we need it?</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Four parallel links between SW1 and SW2. Tap a link to fail or restore
          it.
        </p>
        <div className="mt-3 flex gap-2">
          <Pick active={!bundled} onClick={() => setBundled(false)}>
            Without EtherChannel
          </Pick>
          <Pick active={bundled} onClick={() => setBundled(true)}>
            With EtherChannel
          </Pick>
        </div>
        <div className="mt-4 flex flex-col gap-2">
          {[0, 1, 2, 3].map((i) => {
            const isDown = down.includes(i);
            const isFwd = fwd.includes(i);
            const c = isDown ? RED : isFwd ? GREEN : AMBER;
            return (
              <button
                key={i}
                type="button"
                onClick={() =>
                  setDown((d) =>
                    d.includes(i) ? d.filter((x) => x !== i) : [...d, i],
                  )
                }
                className="flex items-center gap-2 text-left"
              >
                <span className="w-10 text-xs font-bold">SW1</span>
                <span
                  className="h-1.5 flex-1 rounded transition-colors duration-500"
                  style={{ background: c, opacity: isDown ? 0.4 : 1 }}
                />
                <span className="w-10 text-right text-xs font-bold">SW2</span>
                <span
                  className="w-28 text-[11px] font-semibold"
                  style={{ color: c }}
                >
                  Link {i + 1}:{" "}
                  {isDown ? "down" : isFwd ? "forwarding" : "STP blocked"}
                </span>
              </button>
            );
          })}
        </div>
        <p
          key={`${bundled}-${down.join()}`}
          className="n10-fade mt-3 text-xs leading-5 font-medium"
        >
          Usable bandwidth: {fwd.length} link{fwd.length === 1 ? "" : "s"}.{" "}
          {!bundled &&
            live.length > 1 &&
            "STP blocks every redundant link, so the bandwidth is wasted. "}
          {stpReconv &&
            "The forwarding link failed, so STP has to recalculate and unblock another one (traffic pauses). "}
          {bundled &&
            down.length > 0 &&
            live.length > 0 &&
            "A member failed, traffic continues over the rest with no STP recalculation. "}
          {live.length === 0 && "All links are down."}
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Will the bundle form?</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick
            active={proto === "lacp"}
            onClick={() => {
              setProto("lacp");
              setA(0);
              setB(1);
            }}
          >
            LACP
          </Pick>
          <Pick
            active={proto === "pagp"}
            onClick={() => {
              setProto("pagp");
              setA(0);
              setB(1);
            }}
          >
            PAgP
          </Pick>
          <Pick
            active={proto === "on"}
            onClick={() => {
              setProto("on");
              setA(0);
              setB(0);
            }}
          >
            Manual (on)
          </Pick>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-semibold">SW1</p>
            <div className="flex flex-wrap gap-1.5">
              {modes.map((m, i) => (
                <Pick key={m} active={ma === i} onClick={() => setA(i)}>
                  {m}
                </Pick>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold">SW2</p>
            <div className="flex flex-wrap gap-1.5">
              {modes.map((m, i) => (
                <Pick key={m} active={mb === i} onClick={() => setB(i)}>
                  {m}
                </Pick>
              ))}
            </div>
          </div>
        </div>
        <p
          key={`${proto}${ma}${mb}`}
          className="n10-pop mt-3 text-xs font-bold"
          style={{ color: formed ? GREEN : RED }}
        >
          {proto === "on"
            ? "On + On: EtherChannel forms with no negotiation."
            : formed
              ? `${modes[ma]} + ${modes[mb]}: EtherChannel forms.`
              : `${modes[ma]} + ${modes[mb]}: nobody starts negotiating, so no EtherChannel.`}
        </p>
        <div className="mt-3">
          <Tip title="Careful">
            On does not negotiate with LACP or PAgP. On + Active (or On +
            Desirable) never forms a bundle. Protocols can differ per segment,
            but both ends of one bundle must match.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">LACP vs PAgP</p>
        <div className="mt-3">
          <SimpleTable
            head={["", "LACP", "PAgP"]}
            rows={[
              ["Owner", "Open standard (IEEE 802.3ad)", "Cisco proprietary"],
              ["Max links", "16 (only 8 active, 8 standby)", "8 (all active)"],
              ["Starts negotiation", "Active", "Desirable"],
              ["Only answers", "Passive", "Auto"],
              ["No bundle", "Passive + Passive", "Auto + Auto"],
            ]}
          />
        </div>
        <div className="mt-3">
          <Tip title="Memory hook">
            It is the same pattern as DTP: one side must ask. Active and
            Desirable ask. Passive and Auto only answer.
          </Tip>
        </div>
      </Panel>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 11 · EtherChannel config ───────────────────────── */

const ECONDS = [
  {
    k: "ty",
    ok: "Same interface type",
    bad: "Fast Ethernet mixed with Gigabit",
    out: "Different interface types cannot be bundled.",
  },
  {
    k: "no",
    ok: "Same bundle number",
    bad: "Bundle number differs per side",
    out: "The two sides do not see the same channel, so the bundle does not form.",
  },
  {
    k: "stp",
    ok: "Same STP type",
    bad: "Different STP types",
    out: "Both switches must run the same spanning tree type.",
  },
  {
    k: "sd",
    ok: "Same speed and duplex",
    bad: "Speed or duplex mismatch",
    out: "The mismatched member is suspended from the bundle.",
  },
  {
    k: "pr",
    ok: "Same protocol",
    bad: "LACP on one side, PAgP on the other",
    out: "The ends cannot negotiate, so no bundle forms.",
  },
  {
    k: "en",
    ok: "Same trunk encapsulation",
    bad: "Encapsulation differs",
    out: "The mismatched member is suspended from the bundle.",
  },
  {
    k: "al",
    ok: "Same allowed VLANs",
    bad: "Allowed VLANs differ",
    out: "The mismatched member is suspended from the bundle.",
  },
  {
    k: "nv",
    ok: "Same native VLAN",
    bad: "Native VLAN differs",
    out: "The mismatched member is suspended from the bundle.",
  },
  {
    k: "l1",
    ok: "Layer 1 up",
    bad: "Layer 1 down",
    out: "A down link cannot join. Check the cable and transceiver first.",
  },
] as const;

function EchCfgSection() {
  const [ok, setOk] = useState<Record<string, boolean>>(
    Object.fromEntries(ECONDS.map((x) => [x.k, true])),
  );
  const [proto, setProto] = useState<EProto>("lacp");
  const bad = ECONDS.filter((x) => !ok[x.k]);

  const step1: Record<EProto, string[]> = {
    on: [
      "(conf)# interface range f0/0-3",
      "(conf-if)# description port channel 10",
      "(conf-if)# channel-group 10 mode on",
      "(conf-if)# no sh",
    ],
    lacp: [
      "(conf)# interface range f0/0-3",
      "(conf-if)# description LACP_SW2",
      "(conf-if)# channel-protocol lacp",
      "(conf-if)# channel-group 10 mode active   ! or passive",
      "(conf-if)# no sh",
    ],
    pagp: [
      "(conf)# interface range f0/0-3",
      "(conf-if)# description PAgP_SW2",
      "(conf-if)# channel-protocol pagp",
      "(conf-if)# channel-group 10 mode desirable   ! or auto",
      "(conf-if)# no sh",
    ],
  };

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          Two steps: build the bundle, then configure the logical port
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Mini
            k="Step 1"
            v="channel-group on the physical interfaces. This creates the port-channel interface."
          />
          <Mini
            k="Step 2"
            v="Configure interface port-channel as trunk, access or L3. Step 2 is the same for every method."
          />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Configuration</p>
        <div className="mt-3 flex gap-2">
          <Pick active={proto === "on"} onClick={() => setProto("on")}>
            Manual
          </Pick>
          <Pick active={proto === "lacp"} onClick={() => setProto("lacp")}>
            LACP
          </Pick>
          <Pick active={proto === "pagp"} onClick={() => setProto("pagp")}>
            PAgP
          </Pick>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-semibold">
              Step 1 · bundle (changes per method)
            </p>
            <Code lines={step1[proto]} />
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold">
              Step 2 · logical interface (same always)
            </p>
            <Code
              lines={[
                "(conf)# interface port-channel 10",
                "(conf-if)# description Trunk-switch2",
                "(conf-if)# switchport trunk allowed vlan 1,10,20,30,40",
                "(conf-if)# no sh",
              ]}
            />
          </div>
        </div>
        <div className="mt-3">
          <Tip title="Careful">
            Configure the trunk settings on the port-channel interface, not on
            each member. The channel-group number only has to match the
            port-channel number locally, but keep it identical on both sides to
            avoid confusion.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          Formation conditions: break one and see
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ECONDS.map((x) => (
            <Pick
              key={x.k}
              active={ok[x.k]}
              onClick={() => setOk((o) => ({ ...o, [x.k]: !o[x.k] }))}
            >
              {ok[x.k] ? x.ok : x.bad}
            </Pick>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div
            className="h-1.5 flex-1 rounded-full transition-colors duration-500"
            style={{ background: bad.length ? RED : GREEN }}
          />
          <span
            key={bad.length}
            className="n10-pop text-xs font-bold"
            style={{ color: bad.length ? RED : GREEN }}
          >
            {bad.length
              ? "Member port suspended / bundle problem"
              : "Bundle healthy"}
          </span>
        </div>
        <div className="mt-2 flex flex-col gap-1.5">
          {bad.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Every member matches.
            </p>
          )}
          {bad.map((x) => (
            <p
              key={x.k}
              className="n10-fade rounded-lg border px-3 py-2 text-xs leading-5"
              style={{ borderColor: RED }}
            >
              <span className="font-semibold">{x.bad}: </span>
              <span className="text-muted-foreground">{x.out}</span>
            </p>
          ))}
        </div>
        <div className="mt-3">
          <Tip>
            A non-matching member shows as s or I in show etherchannel summary,
            while the remaining links keep working.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Verification</p>
        <div className="mt-3">
          <Code
            lines={[
              "# show etherchannel summary",
              "# show etherchannel 10 detail",
              "# show run interface",
              "# show ip int br",
              "# show log | include port-channel 10",
            ]}
          />
        </div>
      </Panel>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here, for example L3 EtherChannel (no switchport + ip address on the port-channel) ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 12 · inter-VLAN routing ───────────────────────── */

function IvrSection() {
  const [m, setM] = useState<"roas" | "svi">("roas");
  const [r, setR] = useState({ trunk: true, sub: true });
  const [s, setS] = useState({ route: true, vlan: true });

  const roasWhy = !r.trunk
    ? "The switch port facing the router is not a trunk, so tagged multi-VLAN traffic never reaches the router."
    : !r.sub
      ? "No subinterface with encapsulation dot1q and an IP address exists for the VLAN, so there is no gateway."
      : "";
  const sviWhy = !s.route
    ? "ip routing is off (the default on an MLS), so the switch will not route between SVIs."
    : !s.vlan
      ? "The VLAN does not exist in the VLAN database, so the SVI stays down."
      : "";
  const why = m === "roas" ? roasWhy : sviWhy;

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          Different VLANs need a Layer 3 device
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Two options. A router with subinterfaces (router on a stick) when the
          switches are L2 only, or a multilayer switch with one SVI per VLAN. In
          both cases the interface IP address is the default gateway of that
          VLAN.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Can VLAN 10 reach VLAN 20?</p>
        <div className="mt-3 flex gap-2">
          <Pick active={m === "roas"} onClick={() => setM("roas")}>
            Router on a stick
          </Pick>
          <Pick active={m === "svi"} onClick={() => setM("svi")}>
            MLS and SVI
          </Pick>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {m === "roas" ? (
            <>
              <Pick
                active={r.trunk}
                onClick={() => setR((v) => ({ ...v, trunk: !v.trunk }))}
              >
                {r.trunk
                  ? "Switch port to router: trunk"
                  : "Switch port to router: access"}
              </Pick>
              <Pick
                active={r.sub}
                onClick={() => setR((v) => ({ ...v, sub: !v.sub }))}
              >
                {r.sub ? "Subinterfaces: configured" : "Subinterfaces: missing"}
              </Pick>
            </>
          ) : (
            <>
              <Pick
                active={s.route}
                onClick={() => setS((v) => ({ ...v, route: !v.route }))}
              >
                {s.route ? "ip routing: ON" : "ip routing: OFF"}
              </Pick>
              <Pick
                active={s.vlan}
                onClick={() => setS((v) => ({ ...v, vlan: !v.vlan }))}
              >
                {s.vlan
                  ? "VLAN exists in database"
                  : "VLAN missing from database"}
              </Pick>
            </>
          )}
        </div>
        <p
          key={`${m}${why}`}
          className="n10-pop mt-3 rounded-lg border px-3 py-2 text-xs font-semibold"
          style={{ borderColor: why ? RED : GREEN, color: why ? RED : GREEN }}
        >
          {why
            ? `✕ ${why}`
            : "✓ Routed. Hosts use the interface IP as gateway and inter-VLAN traffic flows."}
        </p>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <p className="text-sm font-semibold">Router on a stick</p>
          <div className="mt-3">
            <Code
              lines={[
                "# int f0/0",
                "# no sh",
                "",
                "(conf)# interface f0/0.10",
                "(conf-if)# description GW - vlan 10",
                "(conf-if)# encapsulation dot1q 10",
                "(conf-if)# ip address 192.168.10.100 255.255.255.0",
                "(conf-if)# no sh",
                "",
                "! repeat for 20, 30, 40",
                "! switch side: switchport mode trunk",
              ]}
            />
          </div>
        </Panel>
        <Panel>
          <p className="text-sm font-semibold">SVI on a multilayer switch</p>
          <div className="mt-3">
            <Code
              lines={[
                "(conf)# ip routing",
                "(conf)# vlan 10",
                "",
                "(conf)# interface vlan 10",
                "(conf-if)# description GW-VLAN10",
                "(conf-if)# ip address 192.168.10.100 255.255.255.0",
                "(conf-if)# no sh",
                "",
                "# show ip interface brief",
                "# show ip route",
              ]}
            />
          </div>
        </Panel>
      </div>

      <SimpleTable
        head={["", "Router on a stick", "SVI"]}
        rows={[
          ["Device", "External router", "Inside the multilayer switch"],
          ["Used with", "L2 switches", "L3 (multilayer) switches"],
          [
            "Link",
            "Single trunk, a possible bottleneck",
            "No physical port used",
          ],
          ["Gateway", "Subinterface IP", "SVI IP"],
          ["Today", "Small or legacy designs", "Preferred in modern networks"],
        ]}
      />
      <Tip title="Careful">
        The SVI will not come up unless the VLAN exists in the VLAN database. A
        variant of router on a stick uses one access port per VLAN to its own
        router interface, which wastes physical ports.
      </Tip>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 13 · 3-tier architecture ───────────────────────── */

const TIERS = [
  {
    id: "core",
    name: "Core",
    c: RED,
    role: "High-speed backbone. Connects the distribution layers and the edge routers to the ISPs.",
    keys: [
      "Speed and availability above all",
      "Edge routers link it to the ISPs",
    ],
  },
  {
    id: "dist",
    name: "Distribution",
    c: AMBER,
    role: "Policy enforcement, inter-VLAN routing and aggregation of access switches.",
    keys: [
      "SVIs on multilayer switches live here",
      "ACLs and policies",
      "EtherChannel uplinks down to access and up to core",
    ],
  },
  {
    id: "acc",
    name: "Access",
    c: GREEN,
    role: "Connects end devices such as PCs and servers. L2 switching and VLAN access ports.",
    keys: [
      "Access ports and VLAN membership",
      "Port security and unused-port shutdown",
    ],
  },
];

function TierSection() {
  const [sel, setSel] = useState("dist");
  const t = TIERS.find((x) => x.id === sel) ?? TIERS[1];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          Cisco 3-tier model: Core, Distribution, Access
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Splitting the network into layers keeps each job simple. Traffic flows
          Access to Distribution to Core, and edge routers connect the core to
          the ISPs. Tap a layer.
        </p>
      </Panel>

      <Panel>
        <div className="flex flex-col items-center gap-2">
          <div className="rounded-lg border border-dashed px-3 py-1.5 text-[11px] font-bold text-muted-foreground">
            ISP 1 · ISP 2 (via edge routers)
          </div>
          {TIERS.map((x) => (
            <button
              key={x.id}
              type="button"
              onClick={() => setSel(x.id)}
              className="w-full rounded-xl border-2 py-4 text-center text-sm font-bold transition-all"
              style={{
                borderColor: x.c,
                background: sel === x.id ? x.c : `${x.c}14`,
                color: sel === x.id ? "#fff" : x.c,
              }}
            >
              {x.name}
            </button>
          ))}
          <div className="rounded-lg border border-dashed px-3 py-1.5 text-[11px] font-bold text-muted-foreground">
            Servers · PCs
          </div>
        </div>
        <div key={sel} className="n10-fade mt-4">
          <p className="text-sm font-semibold" style={{ color: t.c }}>
            {t.name} layer
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {t.role}
          </p>
          <div className="mt-2">
            <Bullets items={t.keys} />
          </div>
        </div>
        <div className="mt-3">
          <Tip title="Good to know">
            Redundant links and devices at every layer avoid a single point of
            failure. EtherChannel stops STP from blocking the extra uplinks.
          </Tip>
        </div>
      </Panel>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 14 · DHCP ───────────────────────── */

const DHCP_STEPS = [
  {
    id: "D",
    name: "Discover",
    from: "Client",
    to: "Server",
    sport: 68,
    dport: 67,
    sip: "0.0.0.0",
    dip: "255.255.255.255",
    smac: "aaa",
    dmac: "FFFF.FFFF.FFFF",
    c: BLUE,
    d: "The client has no IP yet, so it broadcasts a Discover in both L3 and L2, looking for a DHCP server.",
  },
  {
    id: "O",
    name: "Offer",
    from: "Server",
    to: "Client",
    sport: 67,
    dport: 68,
    sip: "192.168.1.100",
    dip: "255.255.255.255",
    smac: "ccc",
    dmac: "aaa",
    c: GREEN,
    d: "The server answers with the first free IP from the pool, the subnet mask, gateway, domain name, DNS server and lease time.",
  },
  {
    id: "R",
    name: "Request",
    from: "Client",
    to: "Server",
    sport: 68,
    dport: 67,
    sip: "0.0.0.0",
    dip: "255.255.255.255",
    smac: "aaa",
    dmac: "ccc",
    c: AMBER,
    d: "The client formally asks to accept the offered information. The client IP is still 0.0.0.0 until the ACK arrives.",
  },
  {
    id: "A",
    name: "Ack",
    from: "Server",
    to: "Client",
    sport: 67,
    dport: 68,
    sip: "192.168.1.100",
    dip: "255.255.255.255",
    smac: "ccc",
    dmac: "aaa",
    c: PURPLE,
    d: "The server confirms the lease. Only now does the client start using the assigned IP address.",
  },
] as const;

const OFFER_FIELDS = [
  "First available IP from the pool",
  "Subnet mask",
  "Gateway (default-router) IP address",
  "Company domain name",
  "DNS server IP address",
  "Lease time",
];

const LEASE_POINTS = [
  {
    pct: "50%",
    t: "First renewal attempt",
    d: "The client sends a unicast DHCP Request to the server that gave the lease. If ACKed, the lease restarts (another 8 days by default).",
    c: GREEN,
  },
  {
    pct: "87.5%",
    t: "Second renewal attempt",
    d: "If the first renewal failed, the client tries again, often broadcasting in case the original server is gone.",
    c: AMBER,
  },
  {
    pct: "100%",
    t: "Lease expires",
    d: "The IP goes back to the pool. The client must drop back to 0.0.0.0 and rerun DORA from the start.",
    c: RED,
  },
];

function DhcpSection() {
  const [step, setStep] = useState(0);
  const [lease, setLease] = useState(0);
  const [play, setPlay] = useState(false);
  const s = DHCP_STEPS[step];

  useEffect(() => {
    if (!play) return;
    if (step >= DHCP_STEPS.length - 1) {
      setPlay(false);
      return;
    }
    const id = setTimeout(() => setStep((v) => v + 1), 1200);
    return () => clearTimeout(id);
  }, [play, step]);

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          DHCP hands out IP information automatically
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          In a large network, statically configuring every device&apos;s IP,
          mask, gateway, DNS and domain is impractical. DHCP is a server-client
          protocol that supplies this information through a four-message
          handshake called the{" "}
          <span className="font-semibold text-foreground">DORA process</span>.
          All messages ride on UDP, with the server on port 67 and the client on
          port 68.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">
          <Mini k="Server port" v="UDP 67" color={BLUE} />
          <Mini k="Client port" v="UDP 68" color={GREEN} />
          <Mini k="Handshake" v="Discover · Offer · Request · Ack" />
          <Mini k="Default lease" v="8 days (most vendors)" />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">The DORA process</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Step through the four messages and watch the fields change. Note how
          Discover and Request still say 0.0.0.0, because the client has no IP
          yet.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DHCP_STEPS.map((x, i) => (
            <Pick
              key={x.id}
              active={step === i}
              onClick={() => {
                setStep(i);
                setPlay(false);
              }}
            >
              {x.id} · {x.name}
            </Pick>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            onClick={() => {
              if (step >= DHCP_STEPS.length - 1) setStep(0);
              setPlay((p) => !p);
            }}
          >
            {play
              ? "Pause"
              : step >= DHCP_STEPS.length - 1
                ? "Replay"
                : step === 0
                  ? "Start DORA"
                  : "Continue"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setPlay(false);
              setStep(0);
            }}
          >
            Reset
          </Button>
        </div>

        <div className="relative mx-6 mt-6 h-20">
          <div className="absolute left-0 right-0 top-6 h-0.5 bg-border" />
          {["Client", "Switch (L2)", "DHCP server"].map((n, k) => (
            <div
              key={n}
              className="absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-md border bg-background px-2 py-1 text-xs font-bold"
              style={{ left: `${k * 50}%` }}
            >
              {n}
            </div>
          ))}
          <div
            className="absolute top-[18px] h-3.5 w-3.5 -translate-x-1/2 rounded-full transition-all duration-1000"
            style={{
              left: s.from === "Client" ? "0%" : "100%",
              background: s.c,
              boxShadow: `0 0 0 4px ${s.c}30`,
            }}
          />
          <span
            key={`${step}`}
            className="n10-pop absolute top-11 -translate-x-1/2 whitespace-nowrap rounded border px-2 py-0.5 text-[11px] font-bold"
            style={{
              left: "50%",
              borderColor: s.c,
              color: s.c,
              background: `${s.c}12`,
            }}
          >
            {s.name} → {s.to}
          </span>
        </div>

        <div key={step} className="n10-fade mt-2 grid gap-2 sm:grid-cols-2">
          <Mini
            k="Message"
            v={`DHCP ${s.name} (${step + 1}) — ${s.from} → ${s.to}`}
            color={s.c}
          />
          <Mini k="UDP ports" v={`Src ${s.sport} → Dst ${s.dport}`} />
          <Mini k="IP source" v={s.sip} />
          <Mini k="IP destination" v={s.dip} />
          <Mini k="MAC source" v={s.smac} />
          <Mini k="MAC destination" v={s.dmac} />
        </div>
        <p
          key={`d${step}`}
          className="n10-fade mt-2 text-xs leading-5 text-muted-foreground"
        >
          {s.d}
        </p>

        {step === 1 && (
          <div className="n10-fade mt-3">
            <p className="text-xs font-semibold">The Offer carries:</p>
            <div className="mt-1">
              <Bullets items={OFFER_FIELDS} />
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-col gap-2">
          <Tip title="Careful">
            The Offer is broadcast by default in the notes&apos; example, even
            though the server knows the client MAC. Many real servers unicast
            the Offer once the MAC is known. Either way, Discover and Request
            are always broadcast.
          </Tip>
          <Tip title="Fallback">
            A Windows machine with no DHCP server autoconfigures an APIPA address
            from 169.254.0.0/16 — that is why two isolated PCs can still ping
            each other on the same link.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Lease period timeline</p>
        <p className="mt-1 text-xs text-muted-foreground">
          The lease is how long the client may keep the IP. Renewal happens at
          50% and again at 87.5% of the lease.
        </p>
        <div className="mt-3 flex gap-2">
          {LEASE_POINTS.map((x, i) => (
            <Pick key={x.pct} active={lease === i} onClick={() => setLease(i)}>
              {x.pct} · {x.t}
            </Pick>
          ))}
        </div>
        <div className="mt-4 flex items-stretch gap-px">
          {LEASE_POINTS.map((x, i) => (
            <div
              key={x.pct}
              className="flex-1 py-3 text-center text-xs font-bold transition-all"
              style={{
                background: lease === i ? x.c : `${x.c}20`,
                color: lease === i ? "#fff" : x.c,
              }}
            >
              {x.pct}
            </div>
          ))}
        </div>
        <div key={lease} className="n10-fade mt-3">
          <p
            className="text-sm font-semibold"
            style={{ color: LEASE_POINTS[lease].c }}
          >
            {LEASE_POINTS[lease].t}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {LEASE_POINTS[lease].d}
          </p>
        </div>
        <div className="mt-3">
          <Tip title="Rule">
            Every renewal resets the clock. A device that stays on the network
            renews at 50% and never reaches 100%, so it keeps the same address
            indefinitely.
          </Tip>
        </div>
      </Panel>
    </div>
  );
}

/* ───────────────────────── 15 · DHCP config ───────────────────────── */

function DhcpCfgSection() {
  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          Configure DHCP on a router or MLS
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          A Layer 3 device — router, multilayer switch or firewall — can act as
          the DHCP server. In larger networks a dedicated Windows, Linux or cloud
          server usually plays this role. The configuration is the same idea
          either way: a pool per subnet, with the network, gateway, DNS, domain
          and lease settings.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Seven-step config</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Mini k="1 · Create the pool" v="ip dhcp pool <name>" />
          <Mini k="2 · Network" v="network <nw> <mask>" />
          <Mini k="3 · Gateway" v="default-router <ip>" />
          <Mini k="4 · DNS" v="dns-server <ip>" />
          <Mini k="5 · Domain" v="domain-name <name>" />
          <Mini k="6 · Lease" v="lease <days> <hours>" />
          <Mini k="7 · Repeat" v="a second pool for every additional network" />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Example: VLAN 10 pool</p>
        <div className="mt-3">
          <Code
            lines={[
              "(conf)# ip dhcp pool VLAN10",
              "(conf-dhcp)# network 192.168.10.0 255.255.255.0",
              "(conf-dhcp)# default-router 192.168.10.100",
              "(conf-dhcp)# dns-server 8.8.8.8",
              "(conf-dhcp)# domain-name www.BSOFT.com",
              "(conf-dhcp)# lease 2 0        ! 2 days 0 hours",
              "(conf-dhcp)# exit",
              "",
              "! verify",
              "# show ip dhcp pool",
              "# show ip dhcp binding",
              "# show ip dhcp binding | include 192.168.10",
              "",
              "! refresh all bindings (lab only)",
              "# clear ip dhcp binding *",
            ]}
          />
        </div>
        <div className="mt-3 flex flex-col gap-2">
          <Tip title="Reading the output">
            show ip dhcp pool lists the pools and their utilization (how many
            addresses are leased out of the pool). show ip dhcp binding lists
            every active lease as MAC ↔ IP ↔ expiry.
          </Tip>
          <Tip title="Careful">
            clear ip dhcp binding * on a production router drops every active
            lease at once and forces every client to rerun DORA. Use it only in
            a lab.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          Common options and where DHCP fits
        </p>
        <div className="mt-3">
          <SimpleTable
            head={["Setting", "Command", "Notes"]}
            rows={[
              ["Pool name", "ip dhcp pool <name>", "Usually the VLAN name"],
              ["Network", "network <nw> <mask>", "One pool per subnet"],
              [
                "Gateway",
                "default-router <ip>",
                "The SVI or router interface IP",
              ],
              ["DNS", "dns-server <ip> [ip2]", "Up to 8 IPs"],
              [
                "Domain",
                "domain-name <name>",
                "Appends to unqualified hostnames",
              ],
              [
                "Lease",
                "lease <d> <h> <m>",
                "Default 1 day on most platforms; 8 days on many vendors",
              ],
              [
                "Exclusion",
                "ip dhcp excluded-address <ip> [end-ip]",
                "Protects static addresses (gateway, printers, servers)",
              ],
            ]}
          />
        </div>
        <div className="mt-3">
          <Tip title="Best practice">
            Always exclude the gateway and any statically assigned addresses
            before creating the pool, or DHCP will hand them out and cause
            conflicts.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Where the DHCP server lives</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Mini
            k="Dedicated server"
            v="Windows/Linux/cloud server for the whole company"
            color={BLUE}
          />
          <Mini
            k="On an L3 device"
            v="MLS, router or firewall — good for small and branch sites"
            color={GREEN}
          />
          <Mini
            k="No DHCP server"
            v="Windows clients fall back to APIPA (169.254.0.0/16)"
            color={AMBER}
          />
        </div>
        <div className="mt-3">
          <Tip>
            A DHCP relay (ip helper-address on the client-facing interface)
            forwards broadcasts to a DHCP server in another subnet. Needed when
            the server is not on the same VLAN as the clients.
          </Tip>
        </div>
      </Panel>
      {/* ▼▼▼ (2/5) ADD NEXT NOTES for this subtopic here, for example DHCP relay or DHCP snooping ▼▼▼ */}
    </div>
  );
}

/* ───────────────────────── 16 · ACL ───────────────────────── */

function AclSection() {
  const [kind, setKind] = useState<"standard" | "extended">("standard");
  const [style, setStyle] = useState<"numbered" | "named">("numbered");
  const [direction, setDirection] = useState<"in" | "out">("in");
  const [scenario, setScenario] = useState<"blocked" | "allowed" | "other">(
    "blocked",
  );

  const aclResult =
    scenario === "blocked"
      ? {
          result: "DENY",
          reason:
            "The source matches the specific deny rule before the broader permit rule.",
          color: RED,
        }
      : scenario === "allowed"
        ? {
            result: "PERMIT",
            reason:
              "The source matches the subnet permit rule. The ACL stops at the first match.",
            color: GREEN,
          }
        : {
            result: "DENY",
            reason:
              "No configured rule matches, so the hidden implicit deny is applied.",
            color: RED,
          };

  const standardRules = [
    ["10", "deny", "host 192.168.10.1"],
    ["20", "deny", "host 192.168.10.10"],
    ["30", "permit", "192.168.10.0 0.0.0.255"],
    ["40", "permit", "host 192.168.20.1"],
    ["50", "permit", "host 192.168.20.2"],
    ["60", "permit", "host 192.168.20.200"],
    ["—", "deny", "any (implicit, hidden)"],
  ];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">ACL = Access Control List</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          An ACL is an ordered list of permit and deny statements. It can filter
          traffic on an interface, or identify traffic for features such as NAT,
          QoS and policy-based routing. The meaning of permit/deny depends on
          the feature using the ACL.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Mini k="Rule order" v="Top to bottom" color={BLUE} />
          <Mini k="Matching" v="First match wins" color={GREEN} />
          <Mini k="End of every ACL" v="Implicit deny any" color={RED} />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">How ACL processing works</p>
        <div className="mt-3">
          <SimpleTable
            head={["Sequence", "Action", "Match"]}
            rows={standardRules}
          />
        </div>
        <div className="mt-3">
          <Tip title="Remember">
            The router checks the lowest sequence number first. Once a statement
            matches, later statements are ignored. If nothing matches, the
            implicit deny blocks the traffic.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Try the first-match rule flow</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Choose a source and see which rule decides its fate.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick
            active={scenario === "blocked"}
            onClick={() => setScenario("blocked")}
          >
            192.168.10.1
          </Pick>
          <Pick
            active={scenario === "allowed"}
            onClick={() => setScenario("allowed")}
          >
            192.168.10.50
          </Pick>
          <Pick
            active={scenario === "other"}
            onClick={() => setScenario("other")}
          >
            192.168.30.5
          </Pick>
        </div>
        <div key={scenario} className="n10-fade mt-3 rounded-lg border p-3">
          <p className="text-sm font-bold" style={{ color: aclResult.color }}>
            {aclResult.result}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {aclResult.reason}
          </p>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">ACL types and what they inspect</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick active={kind === "standard"} onClick={() => setKind("standard")}>
            Standard
          </Pick>
          <Pick active={kind === "extended"} onClick={() => setKind("extended")}>
            Extended
          </Pick>
        </div>
        {kind === "standard" ? (
          <div key="std" className="n10-fade mt-3 flex flex-col gap-2">
            <Mini k="Checks" v="Source IPv4 address only" color={BLUE} />
            <Mini k="Number ranges" v="1–99 and 1300–1999" />
            <Code
              lines={[
                "(config)# access-list 10 deny host 192.168.10.1",
                "(config)# access-list 10 permit 192.168.10.0 0.0.0.255",
                "(config)# access-list 10 permit any",
              ]}
            />
          </div>
        ) : (
          <div key="ext" className="n10-fade mt-3 flex flex-col gap-2">
            <Mini
              k="Checks"
              v="Protocol, source/destination IP, and TCP/UDP ports"
              color={PURPLE}
            />
            <Mini k="Number ranges" v="100–199 and 2000–2699" />
            <Code
              lines={[
                "(config)# access-list 110 permit tcp host 192.168.10.10 host 192.168.20.20 eq 443",
                "(config)# access-list 110 deny tcp host 192.168.10.10 any eq 22",
                "(config)# access-list 110 permit ip any any",
              ]}
            />
          </div>
        )}
        <div className="mt-3">
          <Tip title="Placement">
            Standard ACLs match only the source, so they are commonly placed
            closer to the destination. Extended ACLs can match source and
            destination details, so they are commonly placed closer to the
            source.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Numbered vs named ACL</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick
            active={style === "numbered"}
            onClick={() => setStyle("numbered")}
          >
            Numbered
          </Pick>
          <Pick active={style === "named"} onClick={() => setStyle("named")}>
            Named
          </Pick>
        </div>
        {style === "numbered" ? (
          <div key="numbered" className="n10-fade mt-3">
            <p className="mb-2 text-xs text-muted-foreground">
              Identified by a number that indicates the ACL type.
            </p>
            <Code
              lines={[
                "(config)# access-list 15 permit 192.168.10.0 0.0.0.255",
                "(config)# access-list 115 permit tcp any any eq 443",
              ]}
            />
          </div>
        ) : (
          <div key="named" className="n10-fade mt-3">
            <p className="mb-2 text-xs text-muted-foreground">
              Uses a descriptive name and supports sequence-number editing.
            </p>
            <Code
              lines={[
                "(config)# ip access-list standard USERS",
                "(config-std-nacl)# 10 deny host 192.168.10.1",
                "(config-std-nacl)# 20 permit 192.168.10.0 0.0.0.255",
                "",
                "(config)# ip access-list extended WEB_ONLY",
                "(config-ext-nacl)# 10 permit tcp any any eq 443",
              ]}
            />
          </div>
        )}
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Apply an ACL to an interface</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick
            active={direction === "in"}
            onClick={() => setDirection("in")}
          >
            Inbound
          </Pick>
          <Pick
            active={direction === "out"}
            onClick={() => setDirection("out")}
          >
            Outbound
          </Pick>
        </div>
        <div key={direction} className="n10-fade mt-3">
          <Mini
            k={direction === "in" ? "Inbound" : "Outbound"}
            v={
              direction === "in"
                ? "Packets entering this interface are checked."
                : "Packets leaving this interface are checked."
            }
            color={direction === "in" ? BLUE : AMBER}
          />
          <div className="mt-2">
            <Code
              lines={[
                "(config)# interface g0/0",
                ` (config-if)# ip access-group 110 ${direction}`,
                "(config-if)# no shutdown",
                "",
                "! remove the applied ACL",
                ` (config-if)# no ip access-group 110 ${direction}`,
              ]}
            />
          </div>
        </div>
        <div className="mt-3">
          <Tip title="Important">
            One IPv4 ACL can be applied per interface, per direction. Creating
            an ACL does not activate it; it must be applied to an interface to
            filter interface traffic.
          </Tip>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Verification and useful commands</p>
        <Code
          lines={[
            "# show ip access-lists",
            "# show ip access-lists 110",
            "# show running-config | section access-list",
            "# show running-config interface g0/0",
            "# show ip interface g0/0",
          ]}
        />
      </Panel>
    </div>
  );
}

/* ───────────────────────── 17 · NAT ───────────────────────── */

function NatSection() {
  const [mode, setMode] = useState<"static" | "dynamic" | "pat">("pat");
  const [flow, setFlow] = useState(0);
  const natSteps = [
    {
      title: "Inside host sends a packet",
      src: "192.168.10.10",
      dst: "198.51.100.20",
      note: "The packet leaves the private LAN and reaches the NAT router's inside interface.",
    },
    {
      title: "NAT translates the source",
      src: "203.0.113.5",
      dst: "198.51.100.20",
      note: "The router replaces the inside-local source address with its configured inside-global address. With PAT, it also tracks a transport-layer port.",
    },
    {
      title: "Reply returns to the public address",
      src: "198.51.100.20",
      dst: "203.0.113.10",
      note: "The remote server replies to the translated public address (and translated port, when PAT is used).",
    },
    {
      title: "NAT translates back to the inside host",
      src: "198.51.100.20",
      dst: "192.168.10.10",
      note: "The NAT table identifies the matching translation and forwards the reply to the original inside host.",
    },
  ];
  const step = natSteps[flow];

  const config: Record<typeof mode, string[]> = {
    static: [
      "(config)# interface g0/0",
      "(config-if)# ip nat inside",
      "(config)# interface g0/1",
      "(config-if)# ip nat outside",
      "(config)# ip nat inside source static 192.168.10.10 203.0.113.10",
    ],
    dynamic: [
      "(config)# access-list 1 permit 192.168.10.0 0.0.0.255",
      "(config)# ip nat pool PUBLIC 203.0.113.10 203.0.113.20 netmask 255.255.255.0",
      "(config)# interface g0/0",
      "(config-if)# ip nat inside",
      "(config)# interface g0/1",
      "(config-if)# ip nat outside",
      "(config)# ip nat inside source list 1 pool PUBLIC",
    ],
    pat: [
      "(config)# access-list 1 permit 192.168.10.0 0.0.0.255",
      "(config)# interface g0/0",
      "(config-if)# ip nat inside",
      "(config)# interface g0/1",
      "(config-if)# ip nat outside",
      "(config)# ip nat inside source list 1 interface g0/1 overload",
    ],
  };

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          NAT — Network Address Translation
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          NAT changes IP address information in packet headers as traffic
          crosses a router or firewall. It commonly lets private IPv4 hosts
          communicate with public networks using one or more public addresses.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Mini k="Private IPv4" v="10.0.0.0/8" color={BLUE} />
          <Mini k="Private IPv4" v="172.16.0.0/12" color={BLUE} />
          <Mini k="Private IPv4" v="192.168.0.0/16" color={BLUE} />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">NAT terminology</p>
        <div className="mt-3">
          <SimpleTable
            head={["Term", "Meaning"]}
            rows={[
              [
                "Inside local",
                "Address of an inside host as seen on the inside network (often private).",
              ],
              [
                "Inside global",
                "Address representing the inside host to the outside network (often public).",
              ],
              [
                "Outside global",
                "Real address assigned to the outside destination.",
              ],
              [
                "Outside local",
                "Address of the outside destination as it appears to the inside network; often the same as outside global.",
              ],
            ]}
          />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Follow a packet through NAT</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Step through the outgoing packet, translation, reply and reverse
          translation.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {natSteps.map((x, i) => (
            <Pick key={x.title} active={flow === i} onClick={() => setFlow(i)}>
              {i + 1}. {x.title}
            </Pick>
          ))}
        </div>
        <div key={flow} className="n10-fade mt-3 rounded-lg border p-3">
          <p className="text-sm font-semibold">{step.title}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Mini k="Source IP" v={step.src} color={BLUE} />
            <Mini k="Destination IP" v={step.dst} color={PURPLE} />
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {step.note}
          </p>
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={flow === 0}
            onClick={() => setFlow((v) => v - 1)}
          >
            Previous
          </Button>
          <Button
            size="sm"
            disabled={flow === natSteps.length - 1}
            onClick={() => setFlow((v) => v + 1)}
          >
            Next step
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFlow(0)}>
            Reset
          </Button>
        </div>
        <Tip title="Address example">
          The documentation addresses in this animation are examples only. On a
          real router, use the public address and interface assigned by your
          ISP.
        </Tip>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Three common NAT methods</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick active={mode === "static"} onClick={() => setMode("static")}>
            Static NAT
          </Pick>
          <Pick active={mode === "dynamic"} onClick={() => setMode("dynamic")}>
            Dynamic NAT
          </Pick>
          <Pick active={mode === "pat"} onClick={() => setMode("pat")}>
            PAT / Overload
          </Pick>
        </div>
        {mode === "static" && (
          <div key="static" className="n10-fade mt-3">
            <Mini
              k="Mapping"
              v="One inside-local address ↔ one inside-global address"
              color={BLUE}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              A fixed one-to-one mapping. Common when an internal service must
              be reachable through a consistent public address.
            </p>
          </div>
        )}
        {mode === "dynamic" && (
          <div key="dynamic" className="n10-fade mt-3">
            <Mini
              k="Mapping"
              v="An inside-local address temporarily receives an available address from a public pool"
              color={AMBER}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Mappings are allocated from a configured pool. If the pool has no
              free addresses, additional inside hosts cannot obtain a
              translation.
            </p>
          </div>
        )}
        {mode === "pat" && (
          <div key="pat" className="n10-fade mt-3">
            <Mini
              k="Mapping"
              v="Many inside hosts share one public IP by using different TCP/UDP port numbers"
              color={GREEN}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Port Address Translation (PAT), also called NAT overload, is
              widely used for home and enterprise Internet access.
            </p>
          </div>
        )}
        <div className="mt-3">
          <Code lines={config[mode]} />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          NAT verification and troubleshooting
        </p>
        <Code
          lines={[
            "# show ip nat translations",
            "# show ip nat statistics",
            "# show running-config | include ip nat",
            "# show access-lists",
            "# clear ip nat translation *   ! use carefully in a lab",
          ]}
        />
        <div className="mt-3">
          <Tip title="Troubleshooting checklist">
            Check that the inside and outside interfaces are marked correctly,
            the ACL matches the intended inside source subnet, the NAT pool has
            free addresses (for dynamic NAT), and routing exists in both
            directions. For PAT, verify the overload statement and interface
            address.
          </Tip>
        </div>
      </Panel>
    </div>
  );
}

/* ───────────────────────── 18 · STP & elections ───────────────────────── */

const STP_ELECTIONS = [
  {
    id: 0,
    name: "1 · Root Bridge",
    c: BLUE,
    rule: "Lowest Bridge ID (Priority → MAC)",
    summary:
      "First step in STP. The Root Bridge acts as the reference point / leader for the topology.",
    points: [
      "Switches compare Switch Priority first (default 32768 on every vendor).",
      "If priorities tie, the lowest 48-bit MAC address wins — often the oldest switch, which is a design vulnerability unless you lower the priority on your chosen root.",
      "The lowest Bridge ID BPDU is a Superior BPDU; higher ones are Inferior BPDUs.",
    ],
  },
  {
    id: 1,
    name: "2 · Root Port (RP)",
    c: GREEN,
    rule: "Lowest path cost to the Root Bridge",
    summary:
      "One Root Port is elected on every non-root switch to mark the best path to the Root Bridge.",
    points: [
      "The Root Bridge itself never has a Root Port.",
      "Each switch picks the single port with the lowest cumulative path cost to the Root Bridge.",
      "Tie-breakers: lowest neighbour Bridge ID, then lowest neighbour Port-ID.",
    ],
  },
  {
    id: 2,
    name: "3 · Designated Port (DP)",
    c: PURPLE,
    rule: "One DP per segment — lowest cost from the Root Bridge",
    summary:
      "Each link/segment between switches elects a single Designated Port.",
    points: [
      "Every port on the Root Bridge automatically becomes a Designated Port.",
      "A port cannot be both a Root Port and a Designated Port at the same time.",
      "If both ends of a segment try to be DP (same cost, e.g., SW4–SW5), a loop exists and one end must block.",
    ],
  },
  {
    id: 3,
    name: "4 · Blocking Port (BP)",
    c: RED,
    rule: "Losing end of a DP tie: Cost → Bridge ID → Port-ID",
    summary:
      "Eliminates the loop by stopping data forwarding on one port of the redundant segment.",
    points: [
      "Between two competing DPs, the switch with the lower cost stays DP; if cost ties, the lower Bridge ID stays DP (e.g., SW4 ddd beats SW5 eee, so SW5 blocks).",
      "If Bridge ID also ties (dual links between two switches), Port-ID breaks the tie: Port-Priority (8-bit, 0–255, default 128) then lowest neighbour port number (e.g., e0/0 beats e0/1).",
      "A Blocking Port drops real-time data traffic, but still sends and receives BPDUs.",
    ],
  },
];

function StpSection() {
  const [stpOn, setStpOn] = useState(true);
  const [elec, setElec] = useState(0);
  const [prio1, setPrio1] = useState(32768);
  const [prio2, setPrio2] = useState(32768);
  const [prio3, setPrio3] = useState(32768);

  const switches = [
    { name: "SW1", prio: prio1, mac: "aaaa.1111.1111" },
    { name: "SW2", prio: prio2, mac: "bbbb.2222.2222" },
    { name: "SW3", prio: prio3, mac: "cccc.3333.3333" },
  ];
  const root = [...switches].sort(
    (a, b) => a.prio - b.prio || a.mac.localeCompare(b.mac),
  )[0];
  const cur = STP_ELECTIONS[elec];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          Spanning Tree Protocol (STP — IEEE 802.1D) stops Layer 2 loops
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          A switch broadcasts frames out every port except the incoming port. In
          a closed-circuit triangle of switches, broadcasts loop forever,
          creating a destructive storm that consumes all bandwidth and CPU in
          seconds or minutes. Enabled by default, STP exchanges{" "}
          <span className="font-semibold text-foreground">BPDUs</span> every 2
          seconds to map the topology and block redundant ports.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">
          <Mini k="Standard" v="IEEE 802.1D" color={BLUE} />
          <Mini k="BPDU multicast MAC" v="0180.c200.0000" color={PURPLE} />
          <Mini k="BPDU interval" v="2 seconds" color={GREEN} />
          <Mini k="Default priority" v="32768 (16-bit: 0–65535)" color={AMBER} />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          Closed-circuit triangle: STP ON vs OFF
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Toggle STP to see what happens to a broadcast in a SW1–SW2–SW3
          triangle.
        </p>
        <div className="mt-3 flex gap-2">
          <Pick active={!stpOn} onClick={() => setStpOn(false)}>
            STP disabled (loop!)
          </Pick>
          <Pick active={stpOn} onClick={() => setStpOn(true)}>
            STP enabled (blocking port)
          </Pick>
        </div>
        <div
          key={String(stpOn)}
          className="n10-fade mt-3 rounded-lg border p-3"
          style={{
            borderColor: stpOn ? GREEN : RED,
            background: `${stpOn ? GREEN : RED}10`,
          }}
        >
          <p
            className="text-xs font-bold"
            style={{ color: stpOn ? GREEN : RED }}
          >
            {stpOn
              ? "✓ Loop eliminated: SW3 places one uplink in Blocking state"
              : "✕ Broadcast storm: frames loop infinitely across SW1 → SW2 → SW3 → SW1"}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {stpOn
              ? "Real-time data traffic is neither forwarded nor received on SW3's blocking port, breaking the loop. BPDUs still pass so STP can unblock the link if another path fails."
              : "Every switch floods the broadcast out all other ports repeatedly, choking real-time data traffic and bringing the production network down."}
          </p>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          Bridge ID & live Root Bridge election
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Bridge ID = Switch Priority (16-bit, 0–65535, default 32768) + Switch
          MAC (48-bit). Lowest wins. Change a switch&apos;s priority to steer
          the election.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            { name: "SW1", mac: "aaaa.1111.1111", val: prio1, set: setPrio1 },
            { name: "SW2", mac: "bbbb.2222.2222", val: prio2, set: setPrio2 },
            { name: "SW3", mac: "cccc.3333.3333", val: prio3, set: setPrio3 },
          ].map((sw) => {
            const isRoot = root.name === sw.name;
            return (
              <div
                key={sw.name}
                className="rounded-lg border-2 p-3 transition-all"
                style={{
                  borderColor: isRoot ? GREEN : undefined,
                  background: isRoot ? `${GREEN}12` : undefined,
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{sw.name}</span>
                  {isRoot && (
                    <Badge variant="secondary" style={{ color: GREEN }}>
                      Root Bridge
                    </Badge>
                  )}
                </div>
                <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                  MAC: {sw.mac}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {[4096, 24576, 32768].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sw.set(p)}
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        sw.val === p
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-background text-muted-foreground"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <p key={root.name + root.prio} className="n10-fade mt-3 text-xs font-medium">
          Winner: <span style={{ color: GREEN }}>{root.name}</span> (Priority{" "}
          {root.prio}, MAC {root.mac}) sends the{" "}
          <span className="font-semibold">Superior BPDU</span>.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">The 4 STP elections</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {STP_ELECTIONS.map((e) => (
            <Pick key={e.id} active={elec === e.id} onClick={() => setElec(e.id)}>
              {e.name}
            </Pick>
          ))}
        </div>
        <div key={elec} className="n10-fade mt-3 rounded-lg border p-3">
          <p className="text-sm font-semibold" style={{ color: cur.c }}>
            {cur.name} — {cur.rule}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {cur.summary}
          </p>
          <div className="mt-2">
            <Bullets items={cur.points} />
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <p className="text-sm font-semibold">Default interface costs</p>
          <div className="mt-3">
            <SimpleTable
              head={["Interface speed", "Default STP cost"]}
              rows={[
                ["Ethernet (10 Mbps)", "100"],
                ["Fast Ethernet (100 Mbps)", "19"],
                ["Gigabit Ethernet (1 Gbps)", "4"],
                ["10 Gigabit Ethernet (10 Gbps)", "2"],
              ]}
            />
          </div>
        </Panel>
        <Panel>
          <p className="text-sm font-semibold">Port-ID (final tie-breaker)</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Used when both path cost and Bridge ID tie (for example, dual links
            between SW1 and SW2).
          </p>
          <div className="mt-3 grid gap-2">
            <Mini
              k="1 · Port-Priority"
              v="8-bit value (0–255), default 128 — lowest wins (e.g., 100 beats 128)"
              color={BLUE}
            />
            <Mini
              k="2 · Port Number"
              v="If priority ties, lowest port number of the neighbour switch wins (e.g., e0/0 beats e0/1)"
              color={PURPLE}
            />
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ───────────────────────── 19 · STP types & states ───────────────────────── */

const STP_TYPES = [
  {
    name: "CST",
    full: "Common Spanning Tree",
    owner: "Open Source (IEEE 802.1D)",
    inst: "Single STP instance for all VLANs",
    notes: "Default STP on non-Cisco vendor switches.",
  },
  {
    name: "PVST",
    full: "Per-VLAN Spanning Tree",
    owner: "Cisco Proprietary",
    inst: "One STP instance per VLAN",
    notes: "ISL only, old VLAN range, not compatible with open-source STPs.",
  },
  {
    name: "PVST+",
    full: "Per-VLAN Spanning Tree Plus",
    owner: "Cisco Proprietary",
    inst: "One STP instance per VLAN",
    notes:
      "Default STP in Cisco switches. Supports ISL & dot1q, new VLAN range, compatible with open-source STPs (except MST).",
  },
  {
    name: "RST",
    full: "Rapid Spanning Tree",
    owner: "Open Source (IEEE 802.1w)",
    inst: "Single STP for all VLANs",
    notes:
      "Faster convergence by bypassing Listening & Learning states. Supports dot1q and new VLAN range; widely used in real-time.",
  },
  {
    name: "RPVST",
    full: "Rapid PVST",
    owner: "Cisco Proprietary",
    inst: "One STP instance per VLAN",
    notes: "Same features as PVST with rapid convergence.",
  },
  {
    name: "RPVST+",
    full: "Rapid PVST+",
    owner: "Cisco Proprietary",
    inst: "One STP instance per VLAN",
    notes: "Same features as PVST+ with rapid convergence capability.",
  },
  {
    name: "MST",
    full: "Multiple Spanning Tree",
    owner: "Open Source (IEEE 802.1s)",
    inst: "Custom instances with manual VLAN mapping",
    notes: "Map groups of VLANs into custom STP instances as required.",
  },
];

const STP_STATES = [
  {
    name: "Disabled",
    time: "—",
    led: "Off / Red",
    c: GREY,
    bpdus: "No",
    macs: "No",
    data: "No",
    desc: "Port is administratively shutdown or err-disabled due to a violation/error. No traffic or BPDUs pass.",
  },
  {
    name: "Blocking",
    time: "Initial",
    led: "Orange",
    c: RED,
    bpdus: "Yes",
    macs: "No",
    data: "No",
    desc: "Initial state after no shutdown. Drops data frames and does not learn MACs, but sends/receives BPDUs to track topology changes.",
  },
  {
    name: "Listening",
    time: "15 sec",
    led: "Orange / Amber",
    c: AMBER,
    bpdus: "Yes",
    macs: "No",
    data: "No",
    desc: "Exchanges BPDUs and runs Root Bridge, RP, DP and BP elections. Elected BPs return to Blocking; RPs and DPs move to Learning.",
  },
  {
    name: "Learning",
    time: "15 sec",
    led: "Orange / Amber",
    c: PURPLE,
    bpdus: "Yes",
    macs: "Yes",
    data: "No",
    desc: "Continues exchanging BPDUs and starts populating the MAC address table, but does not forward data frames yet.",
  },
  {
    name: "Forwarding",
    time: "Steady",
    led: "Green",
    c: GREEN,
    bpdus: "Yes",
    macs: "Yes",
    data: "Yes",
    desc: "Fully functional state. Forwards both data frames and BPDUs. All Root Ports and Designated Ports reach this state.",
  },
];

function StpTypesSection() {
  const [filter, setFilter] = useState<"all" | "open" | "cisco">("all");
  const [stateIdx, setStateIdx] = useState(1);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (!play) return;
    if (stateIdx >= STP_STATES.length - 1) {
      setPlay(false);
      return;
    }
    const id = setTimeout(() => setStateIdx((v) => v + 1), 1300);
    return () => clearTimeout(id);
  }, [play, stateIdx]);

  const filteredTypes = STP_TYPES.filter((t) =>
    filter === "all"
      ? true
      : filter === "open"
        ? t.owner.startsWith("Open")
        : t.owner.startsWith("Cisco"),
  );
  const st = STP_STATES[stateIdx];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          7 types of Spanning Tree: Open Source vs Cisco Proprietary
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Classic STP (CST) runs one tree for all VLANs and takes 30 seconds to
          converge. Per-VLAN variants (PVST/PVST+) let you load-balance by
          electing a different Root Bridge per VLAN, and Rapid variants bypass
          Listening &amp; Learning for fast convergence.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick active={filter === "all"} onClick={() => setFilter("all")}>
            All (7)
          </Pick>
          <Pick active={filter === "open"} onClick={() => setFilter("open")}>
            Open Source (CST, RST, MST)
          </Pick>
          <Pick active={filter === "cisco"} onClick={() => setFilter("cisco")}>
            Cisco Proprietary (PVST / RPVST)
          </Pick>
        </div>
        <div className="mt-3">
          <SimpleTable
            head={["Type", "Standard / Owner", "Instances", "Key details"]}
            rows={filteredTypes.map((t) => [
              `${t.name} (${t.full})`,
              t.owner,
              t.inst,
              t.notes,
            ])}
          />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          STP switchport states (5 states · 30s classic convergence)
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Tap a state or play the transition timeline from Blocking to
          Forwarding.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {STP_STATES.map((x, i) => (
            <Pick
              key={x.name}
              active={stateIdx === i}
              onClick={() => {
                setPlay(false);
                setStateIdx(i);
              }}
            >
              {i + 1} · {x.name}
            </Pick>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            onClick={() => {
              if (stateIdx >= STP_STATES.length - 1 || stateIdx === 0)
                setStateIdx(1);
              setPlay((p) => !p);
            }}
          >
            {play ? "Pause" : "Animate Blocking → Forwarding"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setPlay(false);
              setStateIdx(1);
            }}
          >
            Reset
          </Button>
        </div>
        <div className="mt-4 flex items-stretch gap-1">
          {STP_STATES.map((x, i) => (
            <div
              key={x.name}
              className="flex-1 rounded-md py-2 text-center text-[11px] font-bold transition-all"
              style={{
                background: stateIdx === i ? x.c : `${x.c}22`,
                color: stateIdx === i ? "#fff" : x.c,
              }}
            >
              {x.name}
              <br />
              <span className="text-[10px] font-normal">{x.time}</span>
            </div>
          ))}
        </div>
        <div key={stateIdx} className="n10-fade mt-3 grid gap-2 sm:grid-cols-4">
          <Mini k="LED / Duration" v={`${st.led} (${st.time})`} color={st.c} />
          <Mini k="BPDUs" v={st.bpdus} />
          <Mini k="Learns MACs" v={st.macs} />
          <Mini k="Forwards Data" v={st.data} />
        </div>
        <p
          key={`desc-${stateIdx}`}
          className="n10-fade mt-2 text-xs leading-5 text-muted-foreground"
        >
          {st.desc}
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">The 3 Spanning Tree timers</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Mini
            k="Hello Timer"
            v="2 seconds — how often switches exchange BPDUs"
            color={BLUE}
          />
          <Mini
            k="Forward Delay Timer"
            v="15 seconds per state (30s total: Listening 15s + Learning 15s)"
            color={AMBER}
          />
          <Mini
            k="Max-Age Timer"
            v="20 seconds — how long BPDU info is kept before assuming a topology change"
            color={RED}
          />
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <p className="text-sm font-semibold">Spine and Leaf architecture</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Widely used in modern data centres. Spine switches are clustered and
            connected to Leaf switches using link bundling for High Availability
            (HA). Because device clustering and link bundling prevent loops
            natively,{" "}
            <span className="font-semibold text-foreground">
              STP can be disabled
            </span>{" "}
            in Spine &amp; Leaf fabrics.
          </p>
        </Panel>
        <Panel>
          <p className="text-sm font-semibold">Verification commands</p>
          <div className="mt-3">
            <Code
              lines={[
                "# show spanning-tree",
                "# show spanning-tree interface",
                "# show spanning-tree interface f0/0",
              ]}
            />
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ───────────────────────── 20 · STP BPDUs & config ───────────────────────── */

const TCN_STEPS = [
  {
    t: "1 · Topology change occurs on a switch",
    d: "A link fails or comes up. The switch generates a TCN (Topology Change Notification) BPDU — it carries no details of the change, only that a change happened.",
    flag: "TCN Flag = 0",
    dir: "SW (change) → Root Port → Root Bridge",
    c: AMBER,
  },
  {
    t: "2 · Root Bridge receives and acknowledges the TCN",
    d: "When the TCN reaches the Root Bridge, the Root Bridge acknowledges it by setting the TCN flag to 1.",
    flag: "TCN Flag = 1",
    dir: "Root Bridge flips flag 0 → 1",
    c: BLUE,
  },
  {
    t: "3 · Root Bridge floods acknowledged TCN out all DPs",
    d: "The Root Bridge shares the acknowledged TCN (flag = 1) with every other switch through its Designated Ports. Switches receiving it restart the STP process.",
    flag: "TCN Flag = 1 (flooded)",
    dir: "Root Bridge → all Designated Ports → all switches",
    c: GREEN,
  },
];

function StpBpduSection() {
  const [step, setStep] = useState(0);
  const [scope, setScope] = useState<"global" | "port">("global");
  const cur = TCN_STEPS[step];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          Two types of BPDUs: Configuration BPDU &amp; TCN BPDU
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Mini
            k="1 · Configuration BPDU"
            v="Sent every 2 seconds for STP calculations, convergence and maintenance. Splits into Superior BPDU (lowest Bridge ID) and Inferior BPDU (higher Bridge ID)."
            color={BLUE}
          />
          <Mini
            k="2 · TCN BPDU"
            v="Topology Change Notification — triggered when a topology change happens, notifying the Root Bridge so the network reconverges."
            color={AMBER}
          />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">TCN BPDU flag flow (0 → 1)</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Step through how a topology change travels to the Root Bridge and back
          out to the rest of the switches.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {TCN_STEPS.map((x, i) => (
            <Pick key={x.t} active={step === i} onClick={() => setStep(i)}>
              Step {i + 1}
            </Pick>
          ))}
        </div>
        <div key={step} className="n10-fade mt-3 rounded-lg border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold" style={{ color: cur.c }}>
              {cur.t}
            </p>
            <span
              className="rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold"
              style={{ borderColor: cur.c, color: cur.c }}
            >
              {cur.flag}
            </span>
          </div>
          <p className="mt-1 font-mono text-[11px] text-foreground">
            {cur.dir}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {cur.d}
          </p>
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={step === 0}
            onClick={() => setStep((v) => v - 1)}
          >
            Back
          </Button>
          <Button
            size="sm"
            disabled={step === TCN_STEPS.length - 1}
            onClick={() => setStep((v) => v + 1)}
          >
            Next step
          </Button>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          Spanning Tree manipulation: disabling STP
        </p>
        <div className="mt-3 flex gap-2">
          <Pick active={scope === "global"} onClick={() => setScope("global")}>
            Globally (per VLAN)
          </Pick>
          <Pick active={scope === "port"} onClick={() => setScope("port")}>
            Per switchport
          </Pick>
        </div>
        <div key={scope} className="n10-fade mt-3">
          {scope === "global" ? (
            <Code
              lines={[
                "(conf)# no spanning-tree vlan 1-4094          ! All VLANs",
                "(conf)# no spanning-tree vlan 10,20,30-40     ! Range of VLANs",
                "(conf)# no spanning-tree vlan 10              ! A single VLAN",
              ]}
            />
          ) : (
            <Code
              lines={[
                "(conf)# interface f0/0",
                "(conf-if)# no spanning-tree vlan 1-4094       ! All VLANs",
                "(conf-if)# no spanning-tree vlan 10,20,30-40  ! Range of VLANs",
                "(conf-if)# no spanning-tree vlan 10           ! A specific VLAN",
                "(conf-if)# no sh",
                "(conf-if)# exit",
              ]}
            />
          )}
        </div>
        <div className="mt-3">
          <Tip title="Careful">
            Never disable STP on a live looped Layer 2 topology unless loop
            prevention is handled by architecture (such as clustered Spine &amp;
            Leaf with bundled links).
          </Tip>
        </div>
      </Panel>
    </div>
  );
}

/* ───────────────────────── commands cheat sheet ───────────────────────── */

/* ▼▼▼ (4/5) NOTES DATA: add rows as [group, task, command]. Group must be one of GROUPS ▼▼▼ */
const CMD_ROWS: string[][] = [
  [
    "Forwarding",
    "(no commands: switch hardware setting)",
    "store-and-forward is the usual default",
  ],
  ["MLS", "Enable routing on a multilayer switch", "ip routing"],
  ["MLS", "Layer 2 port to Layer 3 port", "no switchport"],
  ["MLS", "Layer 3 port back to Layer 2", "switchport"],
  ["MLS", "Reset an interface", "default interface f0/0"],
  ["VLAN", "Create a VLAN", "vlan 10  then  name HR"],
  ["VLAN", "Create several VLANs", "vlan 10-20,25-30"],
  ["VLAN", "Delete a VLAN", "no vlan 10"],
  ["VLAN", "Verify VLANs", "show vlan brief  |  show vlan id 10"],
  [
    "Access",
    "Configure an access port",
    "switchport mode access  +  switchport access vlan 30",
  ],
  ["Access", "Configure many ports", "interface range f0/0-3, f1/2-3"],
  ["Trunk", "Set the encapsulation", "switchport trunk encapsulation dot1q"],
  ["Trunk", "Make a trunk", "switchport mode trunk"],
  [
    "Trunk",
    "Allowed VLANs",
    "switchport trunk allowed vlan 10,20,30  |  add 50  |  remove 40  |  none",
  ],
  ["Trunk", "Verify trunks", "show interfaces trunk"],
  ["Native", "Change the native VLAN", "switchport trunk native vlan 99"],
  ["Native", "Tag the native VLAN", "vlan dot1q tag native   (global)"],
  ["DTP", "Dynamic modes", "switchport mode dynamic desirable  |  auto"],
  [
    "DTP",
    "Disable DTP",
    "switchport nonegotiate   (static trunk or access only)",
  ],
  [
    "EtherChannel",
    "Manual bundle",
    "interface range f0/0-3  +  channel-group 10 mode on",
  ],
  [
    "EtherChannel",
    "LACP bundle",
    "channel-protocol lacp  +  channel-group 10 mode active | passive",
  ],
  [
    "EtherChannel",
    "PAgP bundle",
    "channel-protocol pagp  +  channel-group 10 mode desirable | auto",
  ],
  [
    "EtherChannel",
    "Configure the logical port",
    "interface port-channel 10  +  switchport trunk allowed vlan ...",
  ],
  [
    "EtherChannel",
    "Verify",
    "show etherchannel summary  |  show etherchannel 10 detail",
  ],
  [
    "Inter-VLAN",
    "Router on a stick subinterface",
    "interface f0/0.10  +  encapsulation dot1q 10  +  ip address ...",
  ],
  ["Inter-VLAN", "Enable routing for SVIs", "ip routing"],
  [
    "Inter-VLAN",
    "Create an SVI",
    "interface vlan 10  +  ip address ...  +  no sh",
  ],
  ["Inter-VLAN", "Verify", "show ip interface brief  |  show ip route"],
  ["DHCP", "Create a pool", "ip dhcp pool VLAN10"],
  ["DHCP", "Network + mask", "network 192.168.10.0 255.255.255.0"],
  ["DHCP", "Gateway", "default-router 192.168.10.100"],
  ["DHCP", "DNS + domain", "dns-server 8.8.8.8  ·  domain-name www.BSOFT.com"],
  ["DHCP", "Lease", "lease 2 0        ! 2 days 0 hours"],
  [
    "DHCP",
    "Reserve addresses",
    "ip dhcp excluded-address 192.168.10.1 192.168.10.99",
  ],
  ["DHCP", "Verify pools", "show ip dhcp pool"],
  [
    "DHCP",
    "Verify leases",
    "show ip dhcp binding  |  show ip dhcp binding | include <IP/MAC>",
  ],
  ["DHCP", "Clear a lease", "clear ip dhcp binding *   (lab only)"],
  [
    "ACL",
    "Create numbered standard ACL",
    "access-list 10 permit 192.168.10.0 0.0.0.255",
  ],
  [
    "ACL",
    "Create numbered extended ACL",
    "access-list 110 permit tcp any any eq 443",
  ],
  ["ACL", "Create named standard ACL", "ip access-list standard USERS"],
  ["ACL", "Create named extended ACL", "ip access-list extended WEB_ONLY"],
  [
    "ACL",
    "Apply ACL inbound/outbound",
    "ip access-group <name|number> <in|out>",
  ],
  ["ACL", "Verify ACLs", "show ip access-lists  |  show ip interface g0/0"],
  ["NAT", "Mark inside interface", "ip nat inside"],
  ["NAT", "Mark outside interface", "ip nat outside"],
  [
    "NAT",
    "Static NAT",
    "ip nat inside source static <inside-local> <inside-global>",
  ],
  [
    "NAT",
    "Create dynamic pool",
    "ip nat pool <name> <start-ip> <end-ip> netmask <mask>",
  ],
  [
    "NAT",
    "Bind ACL to dynamic pool",
    "ip nat inside source list <acl> pool <name>",
  ],
  [
    "NAT",
    "PAT using outside interface",
    "ip nat inside source list <acl> interface g0/1 overload",
  ],
  [
    "NAT",
    "Verify translations",
    "show ip nat translations  |  show ip nat statistics",
  ],
  [
    "STP",
    "Verify STP status",
    "show spanning-tree  |  show spanning-tree interface f0/0",
  ],
  [
    "STP",
    "Disable STP globally (all/range/single VLAN)",
    "no spanning-tree vlan 1-4094  |  10,20,30-40  |  10",
  ],
  [
    "STP",
    "Disable STP on a switchport",
    "interface f0/0  +  no spanning-tree vlan <vlan-list>",
  ],
  [
    "STP",
    "Set Root Bridge priority manually",
    "spanning-tree vlan 10,20,30 priority 0   (multiples of 4096)",
  ],
  [
    "STP",
    "Set Root Bridge using macros",
    "spanning-tree vlan <1-4094> root primary (24576)  |  root secondary (28672)",
  ],
  [
    "STP",
    "Manipulate Root Port via cost",
    "interface <name>  +  spanning-tree vlan <list> cost <value>",
  ],
  [
    "STP",
    "Manipulate dual-link tie via port-priority",
    "interface <name>  +  spanning-tree vlan <list> port-priority <value>",
  ],
  [
    "STP",
    "Change Spanning Tree mode",
    "spanning-tree mode <cst | rst | mst>",
  ],
  [
    "STP",
    "Enable PortFast (global / interface)",
    "spanning-tree portfast default  |  interface f0/0 + spanning-tree portfast",
  ],
  [
    "STP",
    "Enable UplinkFast / BackboneFast",
    "spanning-tree uplinkfast  |  spanning-tree backbonefast",
  ],
  [
    "STP",
    "Configure MST region & mapping",
    "spanning-tree mst configuration  +  name / revision / instance <id> vlan <list>",
  ],
  [
    "STP",
    "Verify MST",
    "show spanning-tree mst  |  show spanning-tree mst configuration  |  show run | section mst",
  ],
  [
    "STP",
    "Enable Root Guard (Root Bridge uplinks)",
    "interface <name>  +  spanning-tree guard root",
  ],
  [
    "STP",
    "Enable BPDU Guard (global / interface)",
    "spanning-tree portfast bpduguard default  |  spanning-tree bpduguard enable",
  ],
  [
    "STP",
    "Enable BPDU Filter (global / interface)",
    "spanning-tree portfast bpdufilter default  |  spanning-tree bpdufilter enable",
  ],
  [
    "STP",
    "Troubleshoot STP & inconsistent ports",
    "show spanning-tree detail  |  show spanning-tree root  |  show spanning-tree inconsistentports",
  ],
  // ▲ ADD NEW ROWS ABOVE THIS LINE
];
/* ▼▼▼ (4/5) NOTES DATA: when you add a subtopic, add its name here so the filter pills show it ▼▼▼ */
const GROUPS = [
  "All",
  "Forwarding",
  "MLS",
  "VLAN",
  "Access",
  "Trunk",
  "Native",
  "DTP",
  "EtherChannel",
  "Inter-VLAN",
  "3-Tier",
  "DHCP",
  "ACL",
  "NAT",
  "STP",
];

function CmdsSection() {
  const [g, setG] = useState("All");
  const [q, setQ] = useState("");
  const rows = CMD_ROWS.filter(
    (r) =>
      (g === "All" || r[0] === g) &&
      (!q || r.join(" ").toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {GROUPS.map((x) => (
          <Pick key={x} active={g === x} onClick={() => setG(x)}>
            {x}
          </Pick>
        ))}
      </div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search commands..."
        className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        aria-label="Search commands"
      />
      <SimpleTable head={["Topic", "Task", "Command"]} rows={rows} />
      {rows.length === 0 && (
        <p className="text-xs text-muted-foreground">Nothing matches.</p>
      )}
      <Tip title="Reading the prompts">
        In notes, # stands for Switch# (privilege EXEC) or a config prompt,
        depending on the mode you are in. The prompt always tells you where you
        are.
      </Tip>
    </div>
  );
}

/* ───────────────────────── common mistakes ───────────────────────── */

type Myth = { g: string; wrong: string; right: string };
/* ▼▼▼ (4/5) NOTES DATA: add new wrong/right cards here. g must be one of GROUPS ▼▼▼ */
const MYTHS: Myth[] = [
  {
    g: "Forwarding",
    wrong: "Cut-through checks the CRC.",
    right:
      "It reads only the destination MAC and starts forwarding. It never checks the FCS, so damaged frames are passed on.",
  },
  {
    g: "Forwarding",
    wrong: "Fragment-free reads only the destination MAC.",
    right:
      "It reads the first 64 bytes, enough to catch collision fragments and early damage.",
  },
  {
    g: "Forwarding",
    wrong: "Store and forward is always the best choice.",
    right:
      "It has the most checking but the most latency. Cut-through is used where the lowest latency matters.",
  },
  {
    g: "MLS",
    wrong: "Routing is on by default on a multilayer switch.",
    right: "It is off. Turn it on with ip routing.",
  },
  {
    g: "MLS",
    wrong: "A port with an IP address is automatically a routed port.",
    right:
      "It stays a switchport (and refuses the address) until you enter no switchport.",
  },
  {
    g: "VLAN",
    wrong: "VLAN 1 can be deleted once you have your own VLANs.",
    right: "VLAN 1, and 1002 to 1005, cannot be deleted.",
  },
  {
    g: "VLAN",
    wrong: "Hosts in different VLANs can talk through the switch.",
    right:
      "Each VLAN is its own network. They need a Layer 3 device for inter-VLAN routing.",
  },
  {
    g: "VLAN",
    wrong: "All VLANs 1 to 4094 are the normal range.",
    right: "Normal is 1 to 1005. Extended is 1006 to 4094.",
  },
  {
    g: "VLAN",
    wrong: "Deleting a VLAN moves its ports to VLAN 1.",
    right: "The ports become inactive and pass no traffic until reassigned.",
  },
  {
    g: "VLAN",
    wrong: "show run lists every VLAN.",
    right: "Normal-range VLANs live in vlan.dat. Use show vlan brief.",
  },
  {
    g: "VLAN",
    wrong: "Dynamic VLAN assignment (VMPS) is the standard approach.",
    right:
      "Static assignment is standard. VMPS is complex, Cisco proprietary and rarely used.",
  },
  {
    g: "Access",
    wrong: "An access port can carry several VLANs.",
    right: "It carries one data VLAN, untagged. Trunks carry many.",
  },
  {
    g: "Access",
    wrong:
      "A switch in the middle does not need the VLAN, only the end switches do.",
    right:
      "Every switch on the path needs the VLAN in its database and on its trunk allowed lists, or it drops the frames.",
  },
  {
    g: "Trunk",
    wrong: "ISL and dot1q both add a 4-byte tag.",
    right:
      "dot1q inserts a 4-byte tag. ISL encapsulates the frame with a 26-byte header and a 4-byte trailer.",
  },
  {
    g: "Trunk",
    wrong: "A dot1q trunk tags every VLAN.",
    right: "The native VLAN travels untagged. All others are tagged.",
  },
  {
    g: "Trunk",
    wrong: "switchport trunk allowed vlan 50 adds VLAN 50.",
    right: "It replaces the whole list with just 50. Use allowed vlan add 50.",
  },
  {
    g: "Trunk",
    wrong: "A PC on a trunk port can use any VLAN.",
    right:
      "A PC does not understand tags, so it only works in the native (untagged) VLAN.",
  },
  {
    g: "Native",
    wrong: "The native VLAN has to be VLAN 1.",
    right:
      "It defaults to VLAN 1 but can be any VLAN, and should be an unused one.",
  },
  {
    g: "Native",
    wrong: "A native VLAN mismatch brings the trunk down.",
    right:
      "The trunk stays up, but untagged traffic leaks between different VLANs, and warnings are logged.",
  },
  {
    g: "Native",
    wrong: "Changing the native VLAN completely stops double tagging.",
    right:
      "It helps, but tagging the native VLAN too (vlan dot1q tag native) is more effective, and hosts must stay out of the native VLAN.",
  },
  {
    g: "DTP",
    wrong: "DTP negotiates the native VLAN and allowed VLANs.",
    right:
      "It negotiates only trunk or access, and ISL or dot1q. Everything else is manual.",
  },
  {
    g: "DTP",
    wrong: "Dynamic auto and dynamic auto form a trunk.",
    right: "Neither side starts negotiation, so no trunk forms.",
  },
  {
    g: "DTP",
    wrong: "switchport nonegotiate works on dynamic modes.",
    right: "It needs a static trunk or access port.",
  },
  {
    g: "EtherChannel",
    wrong: "With parallel links, STP lets all of them forward.",
    right:
      "STP blocks all but one. EtherChannel makes them one logical link, so none is blocked.",
  },
  {
    g: "EtherChannel",
    wrong: "LACP supports 16 active links.",
    right:
      "16 links can join, but only 8 are active. The other 8 stay in standby.",
  },
  {
    g: "EtherChannel",
    wrong: "Passive + Passive forms a bundle (same for Auto + Auto).",
    right: "Nobody starts negotiation, so no bundle forms.",
  },
  {
    g: "EtherChannel",
    wrong: "Mode on works with an LACP neighbor.",
    right: "On does not negotiate. It only bundles with another On.",
  },
  {
    g: "EtherChannel",
    wrong: "One mismatched member breaks the whole bundle.",
    right:
      "That member is suspended (s or I in show etherchannel summary). The others keep working.",
  },
  {
    g: "Inter-VLAN",
    wrong: "An SVI comes up as soon as you create it.",
    right:
      "The VLAN must exist in the VLAN database, ip routing must be on, and it needs no sh.",
  },
  {
    g: "Inter-VLAN",
    wrong: "Router on a stick needs one router port per VLAN.",
    right:
      "One physical port is split into dot1q subinterfaces, and the switch port is a trunk.",
  },
  {
    g: "3-Tier",
    wrong: "Inter-VLAN routing normally happens at the access layer.",
    right: "It typically lives at the distribution layer (SVIs on MLS).",
  },
  {
    g: "ACL",
    wrong: "ACL rules are checked randomly or all rules are evaluated.",
    right:
      "Rules are checked in order. The first matching rule decides the result; the rest are skipped.",
  },
  {
    g: "ACL",
    wrong: "An ACL ends with an implicit permit.",
    right:
      "IPv4 ACLs have an implicit deny any at the end. Add an explicit permit if other traffic should pass.",
  },
  {
    g: "ACL",
    wrong: "A standard ACL checks source and destination IPs and ports.",
    right:
      "A standard IPv4 ACL checks the source IP address only. Extended ACLs can match protocol, source/destination IPs and ports.",
  },
  {
    g: "ACL",
    wrong: "Creating an ACL automatically filters traffic.",
    right:
      "For interface filtering, apply it with ip access-group on the interface in the intended direction.",
  },
  {
    g: "NAT",
    wrong: "NAT and ACLs always have the same purpose.",
    right:
      "An ACL can filter traffic or identify traffic for NAT. In a NAT match ACL, permit means the source is selected for translation; it does not itself grant network access.",
  },
  {
    g: "NAT",
    wrong: "PAT needs one public IP for every inside host.",
    right:
      "PAT lets many inside hosts share one public IPv4 address by tracking transport-layer port numbers.",
  },
  {
    g: "NAT",
    wrong: "ip nat inside and ip nat outside are interchangeable.",
    right:
      "Mark the LAN-facing interface ip nat inside and the Internet-facing interface ip nat outside.",
  },
  {
    g: "STP",
    wrong: "A Blocking Port drops BPDUs along with data frames.",
    right:
      "A Blocking Port drops real-time data traffic and does not learn MACs, but it still sends and receives BPDUs to monitor topology changes.",
  },
  {
    g: "STP",
    wrong: "The highest Bridge ID wins the Root Bridge election.",
    right:
      "The lowest Bridge ID wins (lowest Priority first, default 32768; then lowest MAC address).",
  },
  {
    g: "STP",
    wrong: "The Root Bridge also elects a Root Port.",
    right:
      "The Root Bridge has no Root Port — all of its ports are Designated Ports.",
  },
  {
    g: "STP",
    wrong: "A switchport learns MAC addresses during the Listening state.",
    right:
      "Listening only exchanges BPDUs and runs elections (15s). MAC learning starts in the Learning state (15s).",
  },
  {
    g: "STP",
    wrong: "A TCN BPDU carries the full details of what changed in the topology.",
    right:
      "A TCN only signals that a change occurred (flag=0 toward Root Bridge); the Root Bridge acknowledges it (flag=1) and floods it out its Designated Ports.",
  },
  {
    g: "STP",
    wrong: "You can set any integer as the STP bridge priority.",
    right:
      "Bridge priority must be a multiple of 4096 (e.g. 0, 4096, 8192). Use 0 on the primary Root Bridge to prevent Root Bridge takeover attacks.",
  },
  {
    g: "STP",
    wrong: "UplinkFast should be enabled on the Root Bridge too.",
    right:
      "Enable UplinkFast on all switches except the Root Bridge — the Root Bridge has no blocking ports.",
  },
  {
    g: "STP",
    wrong: "RST eliminates the entire 50-second STP outage on its own.",
    right:
      "RST avoids the 30s Forward Delay, but the 20s Max-Age timer still remains for indirect failures (which BackboneFast skips).",
  },
  {
    g: "STP",
    wrong: "Switches in an MST region only need to share the same MST name.",
    right:
      "Every switch must match all three criteria identically: MST name, MST revision number, and instance-to-VLAN mapping.",
  },
  {
    g: "STP",
    wrong: "BPDU Filter puts a port into err-disabled when it sees a BPDU.",
    right:
      "BPDU Guard err-disables the port. BPDU Filter only blocks incoming and outgoing BPDUs without err-disabling the port.",
  },
  {
    g: "STP",
    wrong: "Root Guard is configured on end-user access ports.",
    right:
      "Root Guard goes on the uplink ports of the Root Bridge (putting a port into root-inconsistent if a Superior BPDU arrives). BPDU Guard goes on access ports.",
  },
  // ▲ ADD NEW CARDS ABOVE THIS LINE
];

function MythsSection() {
  const [g, setG] = useState("All");
  const [open, setOpen] = useState<Set<number>>(new Set());
  const list = MYTHS.map((m, i) => ({ m, i })).filter(
    ({ m }) => g === "All" || m.g === g,
  );
  const toggle = (i: number) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  const allOpen = list.length > 0 && list.every(({ i }) => open.has(i));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {GROUPS.map((x) => (
          <Pick key={x} active={g === x} onClick={() => setG(x)}>
            {x}
          </Pick>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-xs text-muted-foreground">
          Tap a card to flip it from the wrong belief to the truth.
        </p>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setOpen((s) => {
              const n = new Set(s);
              list.forEach(({ i }) => (allOpen ? n.delete(i) : n.add(i)));
              return n;
            })
          }
        >
          {allOpen ? "Hide all" : "Show all"}
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {list.map(({ m, i }) => {
          const shown = open.has(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(i)}
              className="rounded-xl border bg-background p-4 text-left transition-colors hover:border-primary/50"
              style={{ borderColor: shown ? GREEN : undefined }}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold" style={{ color: RED }}>
                  ✕ Wrong
                </p>
                <Badge variant="secondary">{m.g}</Badge>
              </div>
              <p className="mt-1 text-sm font-medium">{m.wrong}</p>
              {shown ? (
                <div className="n10-fade mt-3 border-t pt-3">
                  <p className="text-xs font-semibold" style={{ color: GREEN }}>
                    ✓ Right
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {m.right}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-[11px] text-muted-foreground">
                  Tap to see the truth
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────────────────── interview prep ───────────────────────── */

type QAi = { g: string; q: string; a: string[] };
/* ▼▼▼ (4/5) NOTES DATA: add new interview questions here. g must be one of GROUPS ▼▼▼ */
const QA: QAi[] = [
  {
    g: "Forwarding",
    q: "Compare the three switch forwarding methods.",
    a: [
      "Store and forward: copies the whole frame, checks the CRC, then forwards. Most reliable, highest latency.",
      "Cut-through: reads only the destination MAC (first 6 bytes) and forwards at once. Lowest latency, no error checking.",
      "Fragment-free: reads the first 64 bytes, so it catches collision fragments. A balance of the two.",
    ],
  },
  {
    g: "MLS",
    q: "How do you enable routing on a multilayer switch, and make a routed port?",
    a: [
      "Routing is off by default: ip routing in global config.",
      "On the port: no switchport, then ip address and no shutdown. switchport turns it back into a Layer 2 port.",
      "default interface f0/0 resets a port to factory settings.",
    ],
  },
  {
    g: "VLAN",
    q: "What is a VLAN and why use one?",
    a: [
      "A VLAN is a broadcast domain, a logical network inside the switches.",
      "It improves performance (less broadcast), security (separation, ACLs between VLANs) and flexibility (users anywhere).",
      "Different VLANs need inter-VLAN routing to talk.",
    ],
  },
  {
    g: "VLAN",
    q: "Static vs dynamic VLAN membership?",
    a: [
      "Static: the port is assigned by hand and joins immediately.",
      "Dynamic: a VMPS server maps the host MAC to a VLAN. Complex and Cisco proprietary, so rarely used.",
    ],
  },
  {
    g: "VLAN",
    q: "What are the VLAN ranges and where is the database stored?",
    a: [
      "Normal range 1 to 1005, extended 1006 to 4094. VLAN 1 cannot be deleted.",
      "The normal-range database is the vlan.dat file in flash.",
    ],
  },
  {
    g: "Access",
    q: "User in VLAN 30 on SW1 cannot reach a VLAN 30 user on SW3, through SW2. Why?",
    a: [
      "Most likely SW2 has no VLAN 30 in its database, so it drops the frames.",
      "Also check that VLAN 30 is in the allowed list of both trunks.",
    ],
  },
  {
    g: "Access",
    q: "Access port vs trunk port?",
    a: [
      "An access port carries one VLAN, untagged, and connects hosts.",
      "A trunk carries many VLANs with tags, and connects switches.",
    ],
  },
  {
    g: "Trunk",
    q: "ISL vs 802.1Q?",
    a: [
      "ISL is Cisco proprietary, encapsulates the frame (26-byte header, 4-byte trailer), supports VLANs 1 to 1005 and is rarely used.",
      "802.1Q is the IEEE standard, inserts a 4-byte tag, supports 1 to 4094 and is the default.",
    ],
  },
  {
    g: "Trunk",
    q: "What do you check when a trunk does not work?",
    a: [
      "Layer 1 status and transceiver, speed and duplex.",
      "Same encapsulation, same native VLAN, same allowed VLANs.",
      "Use show interfaces trunk and show interfaces status.",
    ],
  },
  {
    g: "Trunk",
    q: "How do you restrict the VLANs on a trunk?",
    a: [
      "switchport trunk allowed vlan with a list, add, remove, none or all. All VLANs are allowed by default.",
      "Careful: a plain list replaces the existing one.",
    ],
  },
  {
    g: "Native",
    q: "Default VLAN vs native VLAN?",
    a: [
      "Default VLAN is VLAN 1 and cannot be deleted.",
      "The native VLAN is the untagged VLAN on a dot1q trunk and can be changed. It also carries control traffic like CDP, DTP and STP BPDUs.",
    ],
  },
  {
    g: "Native",
    q: "Can a PC communicate through a trunk port?",
    a: [
      "Only in the native VLAN. A PC cannot read tags, so only untagged native VLAN traffic works, and it must be in that subnet.",
    ],
  },
  {
    g: "Native",
    q: "Two switch ports in different VLANs are joined by an untagged link. What happens?",
    a: [
      "The link is an access link, so frames pass between the two VLANs as if they were one segment.",
      "It works at Layer 2 only if the hosts share a subnet, but it merges two VLANs, which is a misconfiguration.",
    ],
  },
  {
    g: "Native",
    q: "Two PCs in the same VLAN over a trunk: 192.168.10.1/24 and 192.168.10.2/25. Can they talk?",
    a: [
      "Yes. Each host ANDs the other's address with its own mask. Both addresses fall in the same network from each point of view.",
      "It would fail if one address were outside the other's mask, for example .130 with a /25.",
    ],
  },
  {
    g: "Native",
    q: "What is the VLAN double tagging attack and how do you stop it?",
    a: [
      "The attacker, sitting in the native VLAN, sends a frame with two tags. The first switch strips the outer one, and the second switch delivers the frame to the victim VLAN. It is one-way, enough for a DoS.",
      "Fix: move the native VLAN to an unused VLAN, and tag the native VLAN too (vlan dot1q tag native). Keep hosts out of the native VLAN.",
    ],
  },
  {
    g: "DTP",
    q: "What is DTP and which mode combinations make a trunk?",
    a: [
      "DTP negotiates trunk or access, and the tagging protocol. Desirable asks, auto only answers.",
      "Desirable with auto, desirable or trunk, and auto with trunk, make a trunk. Auto with auto does not.",
    ],
  },
  {
    g: "DTP",
    q: "How do you turn DTP off?",
    a: [
      "Configure the port as a static trunk (switchport mode trunk) and add switchport nonegotiate.",
      "Best practice is manual trunks with no negotiation.",
    ],
  },
  {
    g: "EtherChannel",
    q: "What is EtherChannel and why use it?",
    a: [
      "It bundles several physical links into one logical link (Port-Channel, LAG). It gives more bandwidth and redundancy.",
      "STP sees one link, so no member is blocked. If a member fails, traffic continues without an STP recalculation.",
    ],
  },
  {
    g: "EtherChannel",
    q: "LACP vs PAgP?",
    a: [
      "LACP: open standard (802.3ad), up to 16 links with 8 active, modes Active and Passive.",
      "PAgP: Cisco proprietary, up to 8 links all active, modes Desirable and Auto.",
      "Passive + Passive and Auto + Auto do not form a bundle.",
    ],
  },
  {
    g: "EtherChannel",
    q: "An EtherChannel will not form. What do you check?",
    a: [
      "Layer 1, same interface type, speed and duplex.",
      "Same channel number, protocol and STP type.",
      "Same trunk encapsulation, allowed VLANs and native VLAN.",
      "A mismatched member is suspended (s or I in show etherchannel summary).",
    ],
  },
  {
    g: "EtherChannel",
    q: "How do you configure an EtherChannel?",
    a: [
      "Step 1: on the physical interfaces, channel-group N mode on | active | passive | desirable | auto (with channel-protocol for LACP or PAgP).",
      "Step 2: configure interface port-channel N as trunk, access or L3.",
      "Verify with show etherchannel summary.",
    ],
  },
  {
    g: "Inter-VLAN",
    q: "How do you route between VLANs?",
    a: [
      "Router on a stick: one trunk to a router, one dot1q subinterface per VLAN. Used with L2 switches.",
      "SVI on a multilayer switch: ip routing, make sure the VLAN exists, then interface vlan N with an IP address. Preferred today.",
    ],
  },
  {
    g: "Inter-VLAN",
    q: "Why is an SVI down?",
    a: [
      "The VLAN is missing from the VLAN database, or the SVI is shut down.",
      "Also check ip routing is enabled for inter-VLAN routing.",
    ],
  },
  {
    g: "3-Tier",
    q: "Describe the Cisco 3-tier architecture.",
    a: [
      "Core: fast backbone linking distribution and edge routers to the ISPs.",
      "Distribution: policies, inter-VLAN routing and aggregation.",
      "Access: end devices, L2 switching and VLAN access ports.",
      "Redundant links, often EtherChannel, at each layer.",
    ],
  },
  {
    g: "DHCP",
    q: "What is DHCP and what does it provide?",
    a: [
      "A server-client protocol that dynamically supplies IP address information to client devices.",
      "It provides the IP address, subnet mask, gateway, DNS server, domain name and lease time — replacing static configuration in large networks.",
    ],
  },
  {
    g: "DHCP",
    q: "Walk me through the DORA process.",
    a: [
      "Discover: client broadcasts from 0.0.0.0 to 255.255.255.255, src UDP 68, dst UDP 67.",
      "Offer: server replies with IP information, src UDP 67, dst UDP 68.",
      "Request: client formally asks to accept, still from 0.0.0.0, UDP 68 to 67.",
      "Ack: server confirms the lease, UDP 67 to 68. Only now does the client use the IP.",
    ],
  },
  {
    g: "DHCP",
    q: "What happens when a lease expires?",
    a: [
      "The client tries to renew at 50% and again at 87.5% of the lease. Each ACK resets the clock to a full lease.",
      "If both fail and the lease reaches 100%, the IP returns to the pool and the client drops to 0.0.0.0 and reruns DORA.",
    ],
  },
  {
    g: "DHCP",
    q: "How do you configure DHCP on a Cisco router?",
    a: [
      "Create the pool: ip dhcp pool <name>.",
      "Fill it in: network, default-router, dns-server, domain-name, lease.",
      "Exclude statically assigned addresses with ip dhcp excluded-address before creating the pool.",
      "Verify with show ip dhcp pool and show ip dhcp binding.",
    ],
  },
  {
    g: "DHCP",
    q: "What is APIPA and when does it appear?",
    a: [
      "Automatic Private IP Addressing: 169.254.0.0/16.",
      "Windows autoconfigures it when no DHCP server is reachable, so the host has no default gateway and cannot reach remote networks.",
    ],
  },
  {
    g: "DHCP",
    q: "The client is in VLAN 10 but the DHCP server is in VLAN 20. What do you need?",
    a: [
      "A DHCP relay: ip helper-address <server-ip> on the VLAN 10 interface (SVI or subinterface).",
      "The router/MLS converts the local broadcast to a unicast toward the DHCP server, and forwards the reply back.",
    ],
  },
  {
    g: "ACL",
    q: "What is an ACL and what are its two main purposes?",
    a: [
      "An ordered set of permit/deny statements.",
      "It can filter traffic on an interface or identify traffic for features such as NAT and QoS.",
    ],
  },
  {
    g: "ACL",
    q: "How does an ACL process traffic?",
    a: [
      "It checks statements from the lowest sequence number to the highest.",
      "The first match wins. If no statement matches, the implicit deny applies.",
    ],
  },
  {
    g: "ACL",
    q: "Standard ACL vs extended ACL?",
    a: [
      "Standard ACLs check the source IP address only.",
      "Extended ACLs can check protocol, source/destination IP addresses and TCP/UDP ports.",
    ],
  },
  {
    g: "ACL",
    q: "What is the difference between inbound and outbound ACLs?",
    a: [
      "Inbound checks packets as they enter the interface.",
      "Outbound checks packets as they leave the interface.",
    ],
  },
  {
    g: "ACL",
    q: "How do you apply and verify an ACL?",
    a: [
      "Apply with ip access-group <ACL> in|out under the interface.",
      "Verify with show ip access-lists and show ip interface <interface>.",
    ],
  },
  {
    g: "NAT",
    q: "What are inside local and inside global addresses?",
    a: [
      "Inside local is the inside host address as used on the inside network.",
      "Inside global is the address representing that inside host to the outside network.",
    ],
  },
  {
    g: "NAT",
    q: "Compare static NAT, dynamic NAT and PAT.",
    a: [
      "Static NAT uses a fixed one-to-one mapping.",
      "Dynamic NAT allocates an address from a configured public pool.",
      "PAT lets multiple inside hosts share an address by tracking transport ports.",
    ],
  },
  {
    g: "NAT",
    q: "What must be configured for basic NAT?",
    a: [
      "Mark the LAN-facing interface ip nat inside and the WAN-facing interface ip nat outside.",
      "Configure the translation rule or pool, and ensure routing works in both directions.",
    ],
  },
  {
    g: "NAT",
    q: "How do you verify NAT?",
    a: [
      "Use show ip nat translations to inspect mappings.",
      "Use show ip nat statistics to inspect hits, misses and interface roles.",
    ],
  },
  {
    g: "STP",
    q: "What problem does STP solve and how do BPDUs work?",
    a: [
      "STP (IEEE 802.1D) prevents Layer 2 switching loops and broadcast storms by placing redundant ports into a Blocking state.",
      "Switches exchange BPDUs every 2 seconds using multicast MAC 0180.c200.0000; each BPDU carries the Bridge ID (16-bit priority, default 32768 + 48-bit MAC).",
    ],
  },
  {
    g: "STP",
    q: "Walk through the four STP elections and tie-breakers.",
    a: [
      "1. Root Bridge: lowest Bridge ID (priority, then MAC).",
      "2. Root Port: one per non-root switch, lowest path cost to Root Bridge (10M=100, 100M=19, 1G=4, 10G=2).",
      "3. Designated Port: one per segment, lowest cost from Root Bridge (all Root Bridge ports are DPs).",
      "4. Blocking Port: on a DP tie, lower cost → lower Bridge ID → lower Port-ID (Port-Priority default 128, then neighbour port number) stays DP; the other blocks.",
    ],
  },
  {
    g: "STP",
    q: "Compare the main types of Spanning Tree.",
    a: [
      "Open source: CST (802.1D, single instance), RST (802.1w, rapid convergence), MST (802.1s, custom VLAN-to-instance mapping).",
      "Cisco proprietary: PVST (ISL only), PVST+ (Cisco default, ISL & dot1q), RPVST and RPVST+ (rapid per-VLAN).",
    ],
  },
  {
    g: "STP",
    q: "What are the five STP port states and three STP timers?",
    a: [
      "States: Disabled, Blocking (BPDUs only), Listening (15s, elections), Learning (15s, MAC learning), Forwarding (data & BPDUs).",
      "Timers: Hello (2s), Forward Delay (15s per state / 30s total), Max-Age (20s).",
    ],
  },
  {
    g: "STP",
    q: "How does a TCN BPDU work?",
    a: [
      "When a topology change occurs, the switch sends a TCN BPDU (flag = 0) out its Root Port toward the Root Bridge.",
      "The Root Bridge acknowledges it by setting flag = 1 and floods it out all Designated Ports so other switches restart STP.",
    ],
  },
  {
    g: "STP",
    q: "Why can STP be disabled in a Spine and Leaf architecture?",
    a: [
      "Data-centre Spine and Leaf fabrics rely on device clustering and link bundling to deliver High Availability without Layer 2 loops.",
    ],
  },
  {
    g: "STP",
    q: "How do you manipulate Root Bridge, Root Port, and dual-link Port-Priority elections?",
    a: [
      "Root Bridge: lower priority in multiples of 4096 (priority 0 prevents takeover), or use root primary (24576) / root secondary (28672).",
      "Root Port: raise the interface cost with spanning-tree vlan <list> cost <value> so another path becomes lower cost.",
      "Dual links: lower port-priority (default 128) on the preferred interface with spanning-tree vlan <list> port-priority <value>.",
    ],
  },
  {
    g: "STP",
    q: "Compare PortFast, UplinkFast, and BackboneFast.",
    a: [
      "PortFast: lets access ports skip Listening and Learning and jump straight to Forwarding (saves 30s).",
      "UplinkFast: handles direct Root Port failures by immediately moving a standby blocking port to Forwarding; enabled on all switches except the Root Bridge.",
      "BackboneFast: handles indirect link failures by skipping the 20s Max-Age timer; enabled globally for all VLANs.",
    ],
  },
  {
    g: "STP",
    q: "What three parameters must match across switches running MST?",
    a: [
      "1. Same MST Name, 2. Same MST Revision Number, and 3. Same Instance-to-VLAN mapping.",
      "Configure them under spanning-tree mst configuration, then switch mode with spanning-tree mode mst.",
    ],
  },
  {
    g: "STP",
    q: "Compare Root Guard, BPDU Guard, and BPDU Filter.",
    a: [
      "Root Guard: placed on Root Bridge uplinks; puts the port in root-inconsistent state if an unauthorised Superior BPDU arrives.",
      "BPDU Guard: placed on PortFast access ports; immediately puts the port in err-disabled if any BPDU is received (still sends BPDUs).",
      "BPDU Filter: blocks incoming and outgoing BPDUs without err-disabling the port. All three are disabled by default.",
    ],
  },
  {
    g: "STP",
    q: "How do you verify whether a Layer 2 loop exists in a topology?",
    a: [
      "Check the MAC address table for duplicate MAC addresses flapping across ports.",
      "Check for TCN flags overflowing, and inspect STP state with show spanning-tree detail and show spanning-tree inconsistentports.",
    ],
  },
  // ▲ ADD NEW QUESTIONS ABOVE THIS LINE
];

function InterviewSection() {
  const [g, setG] = useState("All");
  const [open, setOpen] = useState<number | null>(0);
  const list = QA.filter((x) => g === "All" || x.g === g);

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">Your 30-second answer</p>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          A VLAN is a logical broadcast domain inside a switch. It cuts
          broadcast traffic, separates departments, and removes physical
          boundaries. Hosts connect to access ports, which carry one VLAN
          untagged. Switches connect through trunks, which carry many VLANs
          using 802.1Q tags, except for the native VLAN, which is untagged.
          Trunk ends must agree on encapsulation, native VLAN and allowed VLANs.
          Different VLANs need inter-VLAN routing, for example on a multilayer
          switch with ip routing enabled. For security, move the native VLAN off
          VLAN 1 and tag it to stop double tagging. DTP can negotiate trunks,
          but best practice is manual trunks with nonegotiate. To stop Layer 2
          loops on redundant links, STP elects a Root Bridge, Root Ports,
          Designated Ports and Blocking Ports using BPDUs.
        </p>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Practice it out loud until it flows without notes.
        </p>
      </Panel>

      <div className="flex flex-wrap gap-2">
        {GROUPS.map((x) => (
          <Pick
            key={x}
            active={g === x}
            onClick={() => {
              setG(x);
              setOpen(null);
            }}
          >
            {x}
          </Pick>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {list.map((x, i) => {
          const isOpen = open === i;
          return (
            <div key={x.q} className="rounded-xl border bg-background">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                aria-expanded={isOpen}
              >
                <span className="text-sm font-medium">
                  <span className="mr-2 font-mono text-xs text-muted-foreground">
                    {i + 1}.
                  </span>
                  {x.q}
                </span>
                <span className="text-muted-foreground">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <ul className="n10-fade list-disc space-y-1 border-t px-8 py-3 text-xs leading-5 text-muted-foreground">
                  {x.a.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <Tip title="Rule of thumb">
        Access = one VLAN, untagged. Trunk = many VLANs, tagged (native
        untagged). Match both ends. Avoid DTP. Lowest Bridge ID wins Root
        Bridge.
      </Tip>
    </div>
  );
}

/* ───────────────────────── 21 · STP manipulation ───────────────────────── */

function StpManipSection() {
  const [rootMethod, setRootMethod] = useState<"manual" | "primary" | "secondary">(
    "manual",
  );
  const [costRaised, setCostRaised] = useState(true);
  const [prioLowered, setPrioLowered] = useState(true);

  const rootPrio =
    rootMethod === "manual"
      ? "0 (lowest possible — prevents Root Bridge takeover attacks)"
      : rootMethod === "primary"
        ? "24576 (32768 - 4096 - 4096)"
        : "28672 (32768 - 4096)";

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          Manipulating STP elections &amp; mode
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Default priority is 32768, so STP falls back to the lowest MAC address
          unless you steer it. You can control the Root Bridge (priority or
          macros), Root Port (interface cost), dual-link tie-breakers
          (port-priority), and the spanning-tree mode.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Mini k="Bridge priority" v="Default 32768 · multiples of 4096" color={BLUE} />
          <Mini k="Default port-priority" v="128 (lower wins)" color={PURPLE} />
          <Mini k="Modes" v="PVST+ (Cisco default) · CST · RST · MST" color={GREEN} />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">1 · Root Bridge manipulation</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick
            active={rootMethod === "manual"}
            onClick={() => setRootMethod("manual")}
          >
            Manual priority 0
          </Pick>
          <Pick
            active={rootMethod === "primary"}
            onClick={() => setRootMethod("primary")}
          >
            root primary macro
          </Pick>
          <Pick
            active={rootMethod === "secondary"}
            onClick={() => setRootMethod("secondary")}
          >
            root secondary macro
          </Pick>
        </div>
        <div key={rootMethod} className="n10-fade mt-3 flex flex-col gap-2">
          <Mini k="Resulting priority" v={rootPrio} color={GREEN} />
          <Code
            lines={
              rootMethod === "manual"
                ? [
                    "! Priority must be a multiple of 4096 (0, 4096, 8192...)",
                    "# spanning-tree vlan <1-4094> priority <value>",
                    "# spanning-tree vlan 10,20,30 priority 0",
                  ]
                : rootMethod === "primary"
                  ? [
                      "! Sets priority to 24576 (32768 - 4096 - 4096)",
                      "# spanning-tree vlan <1-4094> root primary",
                    ]
                  : [
                      "! Sets priority to 28672 (32768 - 4096)",
                      "# spanning-tree vlan <1-4094> root secondary",
                    ]
            }
          />
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <p className="text-sm font-semibold">
            2 · Root Port election (cost manipulation)
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            SW1 (Root), SW2, SW3 triangle. Raise the direct SW1–SW3 link cost to
            250 and watch SW3&apos;s Root Port move.
          </p>
          <div className="mt-3 flex gap-2">
            <Pick active={!costRaised} onClick={() => setCostRaised(false)}>
              Default costs
            </Pick>
            <Pick active={costRaised} onClick={() => setCostRaised(true)}>
              Raise SW1–SW3 cost to 250
            </Pick>
          </div>
          <p
            key={String(costRaised)}
            className="n10-fade mt-3 rounded-lg border px-3 py-2 text-xs font-semibold"
            style={{
              borderColor: costRaised ? GREEN : BLUE,
              color: costRaised ? GREEN : BLUE,
            }}
          >
            {costRaised
              ? "SW3 picks SW3 → SW2 → SW1 as its Root Port (total cost 200 < 250)."
              : "SW3 picks the direct SW3 → SW1 link as its Root Port (cost 100 < 200)."}
          </p>
          <div className="mt-3">
            <Code
              lines={[
                "# int <name>",
                "# spanning-tree vlan <1-4094 | 10,20,30 | 10> cost 250",
                "# no sh",
                "# ex",
              ]}
            />
          </div>
        </Panel>

        <Panel>
          <p className="text-sm font-semibold">
            3 · Port-Priority manipulation (dual links)
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            SW1 connects to SW2 over dual links 0/0 and 0/1. Lower the priority
            on 0/1 to override the port-number tie-breaker.
          </p>
          <div className="mt-3 flex gap-2">
            <Pick active={!prioLowered} onClick={() => setPrioLowered(false)}>
              Both default (128)
            </Pick>
            <Pick active={prioLowered} onClick={() => setPrioLowered(true)}>
              Set 0/1 priority to 100
            </Pick>
          </div>
          <p
            key={String(prioLowered)}
            className="n10-fade mt-3 rounded-lg border px-3 py-2 text-xs font-semibold"
            style={{
              borderColor: prioLowered ? PURPLE : BLUE,
              color: prioLowered ? PURPLE : BLUE,
            }}
          >
            {prioLowered
              ? "0/1 (priority 100) becomes Root Port; 0/0 (priority 128) becomes Blocking Port."
              : "Both tie at 128, so lowest port number wins: 0/0 is Root Port and 0/1 blocks."}
          </p>
          <div className="mt-3">
            <Code
              lines={[
                "# interface 0/1",
                "# spanning-tree vlan <1-4094 | 10,20,30 | 10> port-priority 100",
              ]}
            />
          </div>
        </Panel>
      </div>

      <Panel>
        <p className="text-sm font-semibold">4 · Changing Spanning Tree mode</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Non-Cisco switches default to CST while Cisco switches default to
          PVST+. Multivendor networks commonly switch to RST for faster
          convergence.
        </p>
        <div className="mt-3">
          <Code lines={["# spanning-tree mode <cst / rst / mst>"]} />
        </div>
      </Panel>
    </div>
  );
}

/* ───────────────────────── 22 · STP convergence ───────────────────────── */

const CONV_TECH = [
  {
    id: "pf",
    name: "PortFast",
    c: GREEN,
    scope: "Access ports (clients)",
    solves: "Skips Listening (15s) & Learning (15s) → Forwarding immediately",
    notes: [
      "Clients do not have to wait 30 seconds after plugging in.",
      "Can be enabled globally for all access ports or on a single interface.",
    ],
    cmd: [
      "! Globally (all access ports)",
      "(conf)# spanning-tree portfast default",
      "",
      "! Single interface",
      "(conf)# interface f0/0",
      "# spanning-tree portfast",
      "# no sh",
      "# exit",
      "",
      "! Verification",
      "# show interface f0/0",
      "# show spanning-tree interface",
      "# show run interface f0/0",
    ],
  },
  {
    id: "uf",
    name: "UplinkFast",
    c: BLUE,
    scope: "All switches except Root Bridge",
    solves: "Direct Root Port link failure → standby blocking port forwards immediately",
    notes: [
      "Holds a blocking port in a standby state (lowest cost if multiple exist).",
      "Not needed on the Root Bridge because it has no blocking ports.",
      "Disabled by default; applies to all VLANs.",
    ],
    cmd: ["(conf)# spanning-tree uplinkfast   ! Applies to all VLANs"],
  },
  {
    id: "bf",
    name: "BackboneFast",
    c: PURPLE,
    scope: "All switches (global)",
    solves: "Indirect link failure → skips the 20-second Max-Age timer",
    notes: [
      "Speeds up convergence when a link fails elsewhere in the topology.",
      "Skips Max-Age before transitioning a blocking port toward Forwarding.",
      "Disabled by default; enable globally for all VLANs.",
    ],
    cmd: ["(conf)# spanning-tree backbonefast   ! Applies to all VLANs"],
  },
] as const;

function StpConvSection() {
  const [tech, setTech] = useState<"pf" | "uf" | "bf">("pf");
  const cur = CONV_TECH.find((x) => x.id === tech) ?? CONV_TECH[0];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          Why classic STP can take 50 seconds to converge
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          A 50-second outage (30s Forward Delay + 20s Max-Age) is unacceptable
          in most networks. RST removes the 30s Forward Delay, but the 20s
          Max-Age still remains — which is why PortFast, UplinkFast, and
          BackboneFast exist.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Mini k="Classic STP outage" v="50s (30s Forward Delay + 20s Max-Age)" color={RED} />
          <Mini k="RST remaining delay" v="20s Max-Age still applies" color={AMBER} />
          <Mini k="Default state" v="UplinkFast & BackboneFast are disabled" color={GREY} />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          Three convergence technologies
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {CONV_TECH.map((x) => (
            <Pick key={x.id} active={tech === x.id} onClick={() => setTech(x.id)}>
              {x.name}
            </Pick>
          ))}
        </div>
        <div key={tech} className="n10-fade mt-3 flex flex-col gap-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <Mini k="Where enabled" v={cur.scope} color={cur.c} />
            <Mini k="What it solves" v={cur.solves} />
          </div>
          <Bullets items={[...cur.notes]} />
          <Code lines={[...cur.cmd]} />
        </div>
      </Panel>

      <SimpleTable
        head={["Feature", "Failure / Case", "Where enabled", "Default"]}
        rows={[
          ["PortFast", "Host connects to access port (skips 30s)", "Access ports (global or per-port)", "Disabled"],
          ["UplinkFast", "Direct Root Port link failure", "All switches except Root Bridge", "Disabled"],
          ["BackboneFast", "Indirect link failure (skips 20s Max-Age)", "All switches (global)", "Disabled"],
        ]}
      />
    </div>
  );
}

/* ───────────────────────── 23 · MST config ───────────────────────── */

const MST_CRITERIA = [
  { k: "name", ok: "Same MST Name", bad: "MST Name differs" },
  { k: "rev", ok: "Same Revision Number", bad: "Revision Number differs" },
  {
    k: "map",
    ok: "Same Instance-to-VLAN mapping",
    bad: "Instance-to-VLAN mapping differs",
  },
] as const;

function MstSection() {
  const [match, setMatch] = useState<Record<string, boolean>>({
    name: true,
    rev: true,
    map: true,
  });
  const allMatch = MST_CRITERIA.every((x) => match[x.k]);

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          MST (Multiple Spanning Tree — IEEE 802.1s)
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          MST lets you group multiple VLANs into custom STP instances instead of
          running one tree per VLAN. Every switch in the MST region must share
          three identical parameters.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          Region match checker (break one and see)
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {MST_CRITERIA.map((x) => (
            <Pick
              key={x.k}
              active={match[x.k]}
              onClick={() => setMatch((m) => ({ ...m, [x.k]: !m[x.k] }))}
            >
              {match[x.k] ? x.ok : x.bad}
            </Pick>
          ))}
        </div>
        <p
          key={String(allMatch)}
          className="n10-pop mt-3 rounded-lg border px-3 py-2 text-xs font-semibold"
          style={{
            borderColor: allMatch ? GREEN : RED,
            color: allMatch ? GREEN : RED,
          }}
        >
          {allMatch
            ? "✓ All 3 criteria match — switches form the same MST region."
            : "✕ Mismatch — every switch must have the exact same MST Name, Revision Number, and Instance-to-VLAN mapping."}
        </p>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <p className="text-sm font-semibold">
            Step 1 &amp; 2 · Configure and enable MST
          </p>
          <div className="mt-3">
            <Code
              lines={[
                "! Step 1: Identical on all switches",
                "(conf)# spanning-tree mst configuration",
                "(conf-mst)# name <name>",
                "# revision <no>",
                "# instance 1 vlan 10,20,30",
                "# instance 2 vlan 40,50,60",
                "# instance 3 vlan 70,80,90",
                "# exit",
                "",
                "! Step 2: Change STP mode to MST",
                "(conf)# spanning-tree mode mst",
              ]}
            />
          </div>
        </Panel>
        <Panel>
          <p className="text-sm font-semibold">Verification commands</p>
          <div className="mt-3">
            <Code
              lines={[
                "# show spanning-tree mst",
                "# show spanning-tree mst configuration",
                "# show spanning-tree",
                "# show spanning-tree interface",
                "# show run | section mst",
              ]}
            />
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ───────────────────────── 24 · STP L2 security ───────────────────────── */

const L2_GUARDS = [
  {
    id: "rg",
    name: "1 · Root Guard",
    c: AMBER,
    where: "Uplink ports of the Root Bridge",
    trigger: "Unauthorised Superior BPDU received",
    action: "Port moves to root-inconsistent state",
    notes: [
      "Prevents an unauthorised switch from advertising itself as the Root Bridge.",
      "Disabled by default.",
    ],
    cmd: [
      "(conf)# interface <name>",
      "# spanning-tree guard root",
      "# no shutdown",
      "# exit",
    ],
  },
  {
    id: "bg",
    name: "2 · BPDU Guard",
    c: RED,
    where: "Access ports (with PortFast)",
    trigger: "Any BPDU received from an unauthorised switch",
    action: "Port immediately moves to err-disabled state",
    notes: [
      "Access ports connect to clients and should never receive BPDUs.",
      "The port can still send out BPDUs. Works alongside PortFast.",
      "Disabled by default.",
    ],
    cmd: [
      "! Globally (all access ports)",
      "(conf)# spanning-tree portfast bpduguard default",
      "",
      "! Interface basis",
      "(conf)# interface f0/0",
      "# spanning-tree portfast",
      "# spanning-tree bpduguard enable",
      "# no shut",
      "# exit",
    ],
  },
  {
    id: "bf",
    name: "3 · BPDU Filter",
    c: BLUE,
    where: "Global (PortFast) or per interface",
    trigger: "Incoming or outgoing BPDUs",
    action: "Filters/blocks BPDUs in both directions (no err-disable)",
    notes: [
      "Blocks incoming and outgoing BPDUs without err-disabling the port.",
      "Disabled by default.",
    ],
    cmd: [
      "! Globally",
      "(conf)# spanning-tree portfast bpdufilter default",
      "",
      "! Interface basis",
      "(conf)# interface f0/0",
      "# spanning-tree bpdufilter enable",
      "# no shut",
      "# exit",
    ],
  },
] as const;

function StpL2SecSection() {
  const [guard, setGuard] = useState<"rg" | "bg" | "bf">("rg");
  const cur = L2_GUARDS.find((x) => x.id === guard) ?? L2_GUARDS[0];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          L2 security: protecting Spanning Tree
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Because STP trusts BPDUs and elects the lowest Bridge ID as Root
          Bridge, a rogue switch can hijack the topology. Three features protect
          STP — all three are{" "}
          <span className="font-semibold text-foreground">
            disabled by default
          </span>
          .
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Compare the three protections</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {L2_GUARDS.map((x) => (
            <Pick key={x.id} active={guard === x.id} onClick={() => setGuard(x.id)}>
              {x.name}
            </Pick>
          ))}
        </div>
        <div key={guard} className="n10-fade mt-3 flex flex-col gap-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <Mini k="Where configured" v={cur.where} color={cur.c} />
            <Mini k="Trigger" v={cur.trigger} />
            <Mini k="Port result" v={cur.action} color={cur.c} />
          </div>
          <Bullets items={[...cur.notes]} />
          <Code lines={[...cur.cmd]} />
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <p className="text-sm font-semibold">STP troubleshooting commands</p>
          <div className="mt-3">
            <Code
              lines={[
                "# show spanning-tree",
                "# show spanning-tree detail",
                "# show spanning-tree interface",
                "# show spanning-tree interface f0/0",
                "# show spanning-tree root",
                "# show spanning-tree inconsistentports",
              ]}
            />
          </div>
        </Panel>
        <Panel>
          <p className="text-sm font-semibold">
            How to verify if there is a loop
          </p>
          <div className="mt-3">
            <Bullets
              items={[
                "Check the MAC address table for duplicate MAC addresses.",
                "Check for TCN flags overflowing.",
              ]}
            />
          </div>
          <div className="mt-3">
            <Tip title="Quick check">
              Use show spanning-tree inconsistentports to spot ports blocked by
              Root Guard or other STP inconsistencies.
            </Tip>
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ▼▼▼ (2/5) NEW SECTION COMPONENTS GO HERE: function XxxSection() { ... } (copy any section above as a template) ▼▼▼ */

/* ───────────────────────── main component ───────────────────────── */

export function SwitchingVlanExplainer() {
  const [tab, setTab] = useState<TabId>("fwd");

  return (
    <Card className="mt-8 border-primary/20 bg-primary/[0.02]">
      {/* ▼▼▼ (5/5) CSS: add new keyframes and classes for new animations here (prefix n10-) ▼▼▼ */}
      <style>{`
        @keyframes n10-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
        @keyframes n10-pop { from { opacity: 0; transform: scale(.88); } to { opacity: 1; transform: none; } }
        @keyframes n10-flyR { from { left: 0; opacity: 0; } 15% { opacity: 1; } to { left: calc(100% - 2.75rem); opacity: 1; } }
        @keyframes n10-flyL { from { left: calc(100% - 2.75rem); opacity: 0; } 15% { opacity: 1; } to { left: 0; opacity: 1; } }
        @keyframes n10-ring { 0% { box-shadow: 0 0 0 0 rgba(47,158,68,.5); } 100% { box-shadow: 0 0 0 10px rgba(47,158,68,0); } }
        .n10-fade { animation: n10-fade .45s ease-out both; }
        .n10-pop { animation: n10-pop .35s ease-out both; }
        .n10-flyR { animation: n10-flyR 1.1s ease-in-out both; }
        .n10-flyL { animation: n10-flyL 1.1s ease-in-out .3s both; }
        .n10-ring { animation: n10-ring 1s ease-out 2; }
        @media (prefers-reduced-motion: reduce) {
          .n10-fade, .n10-pop, .n10-flyR, .n10-flyL, .n10-ring { animation: none; opacity: 1; }
          .n10-flyR { left: 10%; }
          .n10-flyL { left: 60%; }
        }
      `}</style>

      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">
              CCNA: Switching, VLANs, STP, ACL and NAT
            </CardTitle>
            <CardDescription className="mt-1">
              Switching, VLANs, trunking, DHCP, ACL, NAT and STP. Tap through
              the sections in any order.
            </CardDescription>
          </div>
          <Badge variant="secondary">Interactive</Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2" role="tablist">
          {TABS.map((t) => (
            <Pick key={t.id} active={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label}
            </Pick>
          ))}
        </div>

        <div key={tab}>
          {tab === "fwd" && <ForwardSection />}
          {tab === "mls" && <MlsSection />}
          {tab === "vlan" && <VlanSection />}
          {tab === "cfg" && <CfgSection />}
          {tab === "access" && <AccessSection />}
          {tab === "trunk" && <TrunkSection />}
          {tab === "tcfg" && <TcfgSection />}
          {tab === "native" && <NativeSection />}
          {tab === "dtp" && <DtpSection />}
          {tab === "ech" && <EtherChannelSection />}
          {tab === "echcfg" && <EchCfgSection />}
          {tab === "ivr" && <IvrSection />}
          {tab === "tier" && <TierSection />}
          {tab === "dhcp" && <DhcpSection />}
          {tab === "dhcpcfg" && <DhcpCfgSection />}
          {tab === "acl" && <AclSection />}
          {tab === "nat" && <NatSection />}
          {tab === "stp" && <StpSection />}
          {tab === "stptypes" && <StpTypesSection />}
          {tab === "stpbpdu" && <StpBpduSection />}
          {tab === "stpmanip" && <StpManipSection />}
          {tab === "stpconv" && <StpConvSection />}
          {tab === "mst" && <MstSection />}
          {tab === "stpl2sec" && <StpL2SecSection />}
          {/* ▼▼▼ (3/5) RENDER: add new sections here, for example {tab === "vtp" && <VtpSection />} ▼▼▼ */}
          {tab === "cmds" && <CmdsSection />}
          {tab === "myths" && <MythsSection />}
          {tab === "interview" && <InterviewSection />}
        </div>
      </CardContent>
    </Card>
  );
}