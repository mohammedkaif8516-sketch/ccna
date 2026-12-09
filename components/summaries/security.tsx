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
 * NetworkSecurityFhrpExplainer  (CCNA Topic 11)
 *
 * ┌──────────────────────────────────────────────────────────────────────────┐
 * │ HOW TO ADD THE NEXT SUBTOPIC (search for the numbered markers below)     │
 * │                                                                          │
 * │  (1/5) TABS            add { id, label } to the TABS array               │
 * │  (2/5) SECTION         write a new <XxxSection /> function. Copy any     │
 * │                        existing section as a template. Each section is   │
 * │                        a self-contained function with its own state.     │
 * │  (3/5) RENDER          render it in the tab switch in the main component │
 * │  (4/5) NOTES DATA      add rows to CMD_ROWS, MYTHS and QA, and add the   │
 * │                        new subtopic name to GROUPS (the filter pills)    │
 * │  (5/5) CSS             new animations go in the <style> block at the end │
 * └──────────────────────────────────────────────────────────────────────────┘
 *
 * Current sections
 *   1 STP security      : Root Guard, BPDU Guard, BPDU Filter, STP troubleshooting & loops
 *   2 CAM & Port Sec    : CAM overflow attack (macof/yersinia), Port Security config, violation modes & recovery
 *   3 DHCP Snooping     : DHCP Starvation & MITM attack, trusted/untrusted ports, binding table
 *   4 ARP & DAI         : ARP spoofing attack, Dynamic ARP Inspection against snooping binding table
 *   5 L3 Auth           : EIGRP & OSPF keychain authentication, MD5/SHA, neighborship troubleshooting
 *   6 Troubleshoot/TTL  : Interface & keychain troubleshooting, interactive Traceroute TTL hop mapper
 *   7 FHRP & HSRP       : HSRP vs VRRP vs GLBP, HSRP roles, election criteria, failover & load balancing
 *   8 HSRP states & cfg : 7 HSRP states animation, preemption, basic & advanced config, verification
 *
 *   Commands            : searchable cheat sheet
 *   Common mistakes     : wrong belief on the front, the truth on the back
 *   Interview prep      : 30-second answer and the usual questions
 */

const RED = "#c92a2a";
const BLUE = "#1971c2";
const GREEN = "#2f9e44";
const AMBER = "#f08c00";
const PURPLE = "#9c36b5";
const GREY = "#868e96";

/* ▼▼▼ (1/5) TABS: add the next subtopic tab here ▼▼▼ */
const TABS = [
  { id: "stpsec", label: "1 · STP security" },
  { id: "cam", label: "2 · CAM & Port Security" },
  { id: "dhcpsnoop", label: "3 · DHCP Snooping" },
  { id: "dai", label: "4 · ARP & DAI" },
  { id: "l3auth", label: "5 · EIGRP & OSPF auth" },
  { id: "tshoot", label: "6 · Troubleshoot & Traceroute" },
  { id: "fhrp", label: "7 · FHRP & HSRP" },
  { id: "hsrpstates", label: "8 · HSRP states & config" },
  // ▲ ADD NEW TABS ABOVE THIS LINE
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

/* ───────────────────────── 1 · STP security ───────────────────────── */

const STP_GUARDS = [
  {
    id: "root",
    name: "Root Guard",
    where: "Uplink ports of the Root Bridge",
    trigger: "Unauthorised Superior BPDU received",
    action: "Port placed in root-inconsistent state",
    c: AMBER,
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
    id: "bpduguard",
    name: "BPDU Guard",
    where: "Access ports (with PortFast)",
    trigger: "Any BPDU received on an access port",
    action: "Port immediately placed into err-disabled state",
    c: RED,
    notes: [
      "Access ports connect to clients and should never receive BPDUs.",
      "The port can still send out BPDUs. Works with PortFast.",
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
    id: "bpdufilter",
    name: "BPDU Filter",
    where: "Access ports (global or per-interface)",
    trigger: "Incoming or outgoing BPDUs on the port",
    action: "Blocks/filters BPDUs in and out — does NOT err-disable the port",
    c: PURPLE,
    notes: [
      "Silently stops BPDUs from entering or leaving the port.",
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

function StpSecSection() {
  const [guard, setGuard] = useState<"root" | "bpduguard" | "bpdufilter">(
    "root",
  );
  const [attack, setAttack] = useState(false);
  const cur = STP_GUARDS.find((x) => x.id === guard) ?? STP_GUARDS[0];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          L2 Security: Protecting Spanning Tree
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          STP is vulnerable because it builds its topology database via BPDUs
          and elects the Root Bridge based on the lowest Bridge ID. Three
          protection technologies defend it — all{" "}
          <span className="font-semibold text-foreground">
            disabled by default
          </span>
          : Root Guard, BPDU Guard, and BPDU Filter.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          Test each STP guard against a rogue switch
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {STP_GUARDS.map((x) => (
            <Pick
              key={x.id}
              active={guard === x.id}
              onClick={() => {
                setGuard(x.id);
                setAttack(false);
              }}
            >
              {x.name}
            </Pick>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-[110px_1fr_110px] items-center gap-2 text-center text-xs">
          <div className="rounded-lg border p-2 font-bold">
            {guard === "root" ? "Root Bridge (SW1)" : "Access Switch (SW2)"}
          </div>
          <div className="relative h-10">
            <div
              className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded transition-colors duration-300"
              style={{ background: attack ? cur.c : GREEN }}
            />
            {attack && (
              <span
                key={`${guard}-atk`}
                className="n11-flyL absolute top-0 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white"
              >
                {guard === "root" ? "Superior BPDU" : "Rogue BPDU"}
              </span>
            )}
          </div>
          <div className="rounded-lg border border-dashed p-2 font-bold">
            Rogue Switch
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={() => setAttack((v) => !v)}>
            {attack ? "Reset port" : "Inject rogue BPDU"}
          </Button>
        </div>

        <div
          key={`${guard}-${attack}`}
          className="n11-fade mt-3 rounded-lg border p-3"
          style={{
            borderColor: attack ? cur.c : undefined,
            background: attack ? `${cur.c}12` : undefined,
          }}
        >
          <p
            className="text-xs font-bold"
            style={{ color: attack ? cur.c : GREEN }}
          >
            {attack
              ? `${cur.name} triggered → ${cur.action}`
              : `Port forwarding normally (${cur.where})`}
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Mini k="Configured on" v={cur.where} color={cur.c} />
            <Mini k="Trigger" v={cur.trigger} />
          </div>
          <div className="mt-2">
            <Bullets items={[...cur.notes]} />
          </div>
        </div>

        <div className="mt-3">
          <Code lines={[...cur.cmd]} />
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <p className="text-sm font-semibold">Troubleshooting Spanning Tree</p>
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
            How to verify if there is a loop?
          </p>
          <div className="mt-3 flex flex-col gap-2">
            <Mini
              k="1 · MAC Address Table"
              v="Check for duplicate MAC addresses flapping across ports"
              color={RED}
            />
            <Mini
              k="2 · TCN Flags"
              v="Check for Topology Change Notification (TCN) flags overflowing"
              color={AMBER}
            />
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ───────────────────────── 2 · CAM & Port Security ───────────────────────── */

const VIOLATIONS = [
  {
    id: "shutdown",
    name: "Shutdown (Default)",
    c: RED,
    port: "err-disabled",
    trusted: "Stopped until recovered",
    untrusted: "Dropped",
    log: "Yes (alert/log)",
    desc: "When traffic from an untrusted MAC arrives, the port enters err-disabled state and stops forwarding all traffic (including trusted MAC traffic) until recovered with shutdown / no shutdown.",
  },
  {
    id: "restrict",
    name: "Restrict",
    c: AMBER,
    port: "Stays up",
    trusted: "Allowed",
    untrusted: "Dropped",
    log: "Yes (log/alert generated)",
    desc: "The port stays online, unauthorised traffic is dropped, authorised traffic continues, and a syslog/SNMP alert is generated.",
  },
  {
    id: "protect",
    name: "Protect",
    c: BLUE,
    port: "Stays up",
    trusted: "Allowed",
    untrusted: "Dropped",
    log: "No logs or alerts",
    desc: "The port stays up, unauthorised traffic is silently dropped, authorised traffic is allowed, and no logs or alerts are generated.",
  },
] as const;

function CamPortSecSection() {
  const [flood, setFlood] = useState(false);
  const [learnMode, setLearnMode] = useState<"sticky" | "manual">("sticky");
  const [viol, setViol] = useState<"shutdown" | "restrict" | "protect">(
    "shutdown",
  );
  const [triggered, setTriggered] = useState(false);
  const v = VIOLATIONS.find((x) => x.id === viol) ?? VIOLATIONS[0];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">CAM Overflow Attack</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          The CAM (Content Addressable Memory) table is the MAC address table. A
          normal Cisco switch holds up to{" "}
          <span className="font-semibold text-foreground">~6,500 entries</span>{" "}
          (MAC, Switchport, VLAN, Type: Static/Dynamic — dynamic by default).
          Tools like{" "}
          <span className="font-mono font-semibold text-foreground">macof</span>{" "}
          and{" "}
          <span className="font-mono font-semibold text-foreground">
            yersinia
          </span>{" "}
          flood random MACs to overflow the table and push out legitimate
          entries. Solution: <span className="font-semibold text-foreground">Port Security</span>.
        </p>
        <div className="mt-3 flex gap-2">
          <Pick active={!flood} onClick={() => setFlood(false)}>
            Normal CAM table
          </Pick>
          <Pick active={flood} onClick={() => setFlood(true)}>
            macof / yersinia flood
          </Pick>
        </div>
        <div
          key={String(flood)}
          className="n11-fade mt-3 rounded-lg border p-3"
          style={{
            borderColor: flood ? RED : GREEN,
            background: `${flood ? RED : GREEN}10`,
          }}
        >
          <div className="flex items-center justify-between text-xs font-bold">
            <span style={{ color: flood ? RED : GREEN }}>
              {flood
                ? "CAM Table FULL (~6,500 / 6,500 entries) — Legitimate MACs evicted!"
                : "CAM Table Healthy (12 / 6,500 entries)"}
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full transition-all duration-700"
              style={{
                width: flood ? "100%" : "6%",
                background: flood ? RED : GREEN,
              }}
            />
          </div>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          Port Security: Violation Modes &amp; Config
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Pick a learning method and violation mode, then simulate an untrusted
          MAC plugging in.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick
            active={learnMode === "sticky"}
            onClick={() => setLearnMode("sticky")}
          >
            Dynamic learning (sticky)
          </Pick>
          <Pick
            active={learnMode === "manual"}
            onClick={() => setLearnMode("manual")}
          >
            Manual MAC
          </Pick>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {VIOLATIONS.map((x) => (
            <Pick
              key={x.id}
              active={viol === x.id}
              onClick={() => {
                setViol(x.id);
                setTriggered(false);
              }}
            >
              {x.name}
            </Pick>
          ))}
        </div>

        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={() => setTriggered(true)}>
            Send frame from untrusted MAC
          </Button>
          {triggered && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setTriggered(false)}
            >
              {viol === "shutdown" ? "Recover (sh / no sh)" : "Reset"}
            </Button>
          )}
        </div>

        <div key={`${viol}-${triggered}`} className="n11-fade mt-3">
          <div className="grid gap-2 sm:grid-cols-4">
            <Mini
              k="Port status"
              v={triggered ? v.port : "up / up"}
              color={triggered ? v.c : GREEN}
            />
            <Mini k="Trusted MAC traffic" v={triggered ? v.trusted : "Allowed"} />
            <Mini k="Untrusted MAC" v={triggered ? v.untrusted : "—"} />
            <Mini k="Logging / Alert" v={v.log} />
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {v.desc}
          </p>
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-semibold">
              Step 1 &amp; 2 · Configure and enable
            </p>
            <Code
              lines={[
                "# int f0/1",
                "# switchport port-security maximum 2",
                learnMode === "sticky"
                  ? "# switchport port-security mac-address sticky"
                  : "# switchport port-security mac-address bbbb.aaaa.0000",
                `# switchport port-security violation ${viol}`,
                "! Step 2: must be typed inside the interface",
                "# switchport port-security",
                "# no sh",
                "# ex",
              ]}
            />
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold">
              Verification &amp; err-disabled recovery
            </p>
            <Code
              lines={[
                "# show port-security",
                "# show port-security interface f0/1",
                "# show log | include port-security",
                "",
                "! Recovering from err-disabled state",
                "# int f0/1",
                "# sh",
                "# no sh",
                "# ex",
              ]}
            />
          </div>
        </div>
      </Panel>
    </div>
  );
}

/* ───────────────────────── 3 · DHCP Snooping ───────────────────────── */

const STARV_STEPS = [
  {
    t: "1 · Forged DHCP Discovers (Starvation)",
    d: "The attacker floods the DHCP server with forged DHCP Discover messages using random MAC addresses.",
    c: AMBER,
  },
  {
    t: "2 · IP Pool Exhausted (DoS)",
    d: "The server hands out offers until the entire IP pool is empty, causing a Denial of Service for legitimate users.",
    c: RED,
  },
  {
    t: "3 · Rogue DHCP Server",
    d: "The attacker starts acting as a rogue DHCP server, sending DHCP offers with its own IP address as the Default Gateway.",
    c: PURPLE,
  },
  {
    t: "4 · Man-in-the-Middle (MITM)",
    d: "Clients send traffic to the attacker, who inspects it and forwards it to the real gateway so users still have Internet access without noticing.",
    c: RED,
  },
];

function DhcpSnoopingSection() {
  const [step, setStep] = useState(0);
  const [snoopOn, setSnoopOn] = useState(true);
  const cur = STARV_STEPS[step];

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          DHCP Starvation &amp; Man-in-the-Middle (MITM) Attack
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Step through how an attacker drains the DHCP pool and hijacks client
          traffic. Solution:{" "}
          <span className="font-semibold text-foreground">DHCP Snooping</span>.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {STARV_STEPS.map((x, i) => (
            <Pick key={x.t} active={step === i} onClick={() => setStep(i)}>
              Step {i + 1}
            </Pick>
          ))}
        </div>
        <div key={step} className="n11-fade mt-3 rounded-lg border bg-background p-3">
          <p className="text-sm font-semibold" style={{ color: cur.c }}>
            {cur.t}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {cur.d}
          </p>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          DHCP Snooping: Trusted vs Untrusted Ports
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Once enabled, all ports become untrusted by default. Only the port
          facing the authorised DHCP server is configured as trusted.
        </p>
        <div className="mt-3 flex gap-2">
          <Pick active={snoopOn} onClick={() => setSnoopOn(true)}>
            DHCP Snooping ON
          </Pick>
          <Pick active={!snoopOn} onClick={() => setSnoopOn(false)}>
            DHCP Snooping OFF
          </Pick>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Mini
            k="f0/0 → Authorised DHCP Server"
            v={snoopOn ? "TRUSTED — DHCP Offers allowed" : "Offers allowed"}
            color={GREEN}
          />
          <Mini
            k="f0/1–f0/3 → Clients"
            v={snoopOn ? "UNTRUSTED — Discovers/Requests ok" : "Normal access"}
            color={BLUE}
          />
          <Mini
            k="f1/0 → Attacker (Rogue DHCP)"
            v={
              snoopOn
                ? "UNTRUSTED — Rogue DHCP Offer BLOCKED"
                : "Rogue DHCP Offer reaches clients!"
            }
            color={snoopOn ? GREEN : RED}
          />
        </div>

        <p className="mt-4 text-xs font-semibold">
          Switch DHCP Snooping Binding Table (Port · MAC · IP · VLAN)
        </p>
        <div className="mt-2">
          <SimpleTable
            head={["Switchport", "MAC Address", "IP Address", "VLAN"]}
            rows={[
              ["f0/1", "aaa", "1.1", "VLAN 10"],
              ["f0/2", "bbb", "1.2", "VLAN 10"],
              ["f0/3", "ccc", "1.3", "VLAN 10"],
              ["f1/0", "ddd", "1.4", "VLAN 10"],
            ]}
          />
        </div>
        <div className="mt-3">
          <Tip>
            This binding table is also used by Dynamic ARP Inspection (DAI) to
            prevent ARP spoofing attacks.
          </Tip>
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <p className="text-sm font-semibold">Configuration (3 steps)</p>
          <div className="mt-3">
            <Code
              lines={[
                "(conf)# ip dhcp snooping",
                "(conf)# ip dhcp snooping vlan 10",
                "(conf)# int f0/0",
                "(conf-if)# ip dhcp snooping trust",
                "(conf-if)# no sh",
                "(conf-if)# exit",
              ]}
            />
          </div>
        </Panel>
        <Panel>
          <p className="text-sm font-semibold">Verification</p>
          <div className="mt-3">
            <Code
              lines={[
                "# show ip dhcp snooping",
                "# show ip dhcp snooping vlan 100",
                "# show run interface f0/0",
                "# show ip dhcp snooping ?",
              ]}
            />
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ───────────────────────── 4 · ARP & DAI ───────────────────────── */

function DaiSection() {
  const [pkt, setPkt] = useState<"legit" | "spoof">("spoof");
  const isSpoof = pkt === "spoof";

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          ARP Spoofing Attack &amp; Dynamic ARP Inspection (DAI)
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          In an ARP spoofing attack, an attacker configures a victim&apos;s MAC
          or IP address on their own machine to impersonate an authorised device
          and access internal resources.{" "}
          <span className="font-semibold text-foreground">DAI</span> works
          alongside DHCP Snooping, checking incoming ARP packets against the
          DHCP Snooping Binding Table and blocking mismatches immediately.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          DAI packet check against the DHCP Snooping Binding Table
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick active={pkt === "legit"} onClick={() => setPkt("legit")}>
            Genuine host on f0/1 (IP 1.1, MAC aaa)
          </Pick>
          <Pick active={pkt === "spoof"} onClick={() => setPkt("spoof")}>
            Attacker on f1/0 spoofing (IP 1.1, MAC aaa)
          </Pick>
        </div>

        <div
          key={pkt}
          className="n11-fade mt-3 rounded-lg border p-3"
          style={{
            borderColor: isSpoof ? RED : GREEN,
            background: `${isSpoof ? RED : GREEN}10`,
          }}
        >
          <p
            className="text-xs font-bold"
            style={{ color: isSpoof ? RED : GREEN }}
          >
            {isSpoof
              ? "✕ BLOCKED by DAI: Binding table maps 1.1/aaa to f0/1, not untrusted port f1/0!"
              : "✓ PERMITTED by DAI: Incoming ARP matches binding table entry (f0/1 => aaa => 1.1 => VLAN 10)."}
          </p>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">DAI Configuration (3 steps)</p>
        <div className="mt-2">
          <Bullets
            items={[
              "Step 1: Enable DHCP snooping and build the snooping database.",
              "Step 2: Enable DAI on the VLAN.",
              "Step 3: Configure DAI-trusted interfaces where authorised devices/uplinks are connected.",
            ]}
          />
        </div>
        <div className="mt-3">
          <Code
            lines={[
              "(conf)# ip arp inspection vlan 10",
              "(conf)# int f0/0",
              "(conf-if)# ip arp inspection trust",
              "(conf-if)# no sh",
              "(conf-if)# exit",
            ]}
          />
        </div>
      </Panel>
    </div>
  );
}

/* ───────────────────────── 5 · EIGRP & OSPF Auth ───────────────────────── */

function L3AuthSection() {
  const [proto, setProto] = useState<"eigrp" | "ospf">("eigrp");
  const [sameName, setSameName] = useState(false);
  const [sameKeyNo, setSameKeyNo] = useState(true);
  const [sameStr, setSameStr] = useState(true);

  const ok = sameKeyNo && sameStr;

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          L3 Security: EIGRP &amp; OSPF Keychain Authentication
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Routers hash the keychain and attach the hash to Hello packets. If the
          neighbour&apos;s hash matches, neighborship forms; otherwise
          authentication fails.{" "}
          <span className="font-semibold text-foreground">
            Key number and key-string must match
          </span>{" "}
          — the keychain name itself can differ.
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Keychain match checker</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pick active={sameName} onClick={() => setSameName((v) => !v)}>
            {sameName
              ? "Keychain name: Same"
              : "Keychain name: R1_KEYCHAIN vs R2_KEYCHAIN"}
          </Pick>
          <Pick active={sameKeyNo} onClick={() => setSameKeyNo((v) => !v)}>
            {sameKeyNo ? "Key no: 10 = 10" : "Key no: 10 vs 20"}
          </Pick>
          <Pick active={sameStr} onClick={() => setSameStr((v) => !v)}>
            {sameStr ? "Key-string: CCNA = CCNA" : "Key-string: CCNA vs CISCO"}
          </Pick>
        </div>
        <p
          key={`${sameName}-${sameKeyNo}-${sameStr}`}
          className="n11-pop mt-3 rounded-lg border px-3 py-2 text-xs font-semibold"
          style={{
            borderColor: ok ? GREEN : RED,
            color: ok ? GREEN : RED,
          }}
        >
          {ok
            ? "✓ Neighborship forms! Key number and key-string match (keychain name is only local)."
            : "✕ Authentication failed! Both routers must have identical key no and key-string."}
        </p>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">Configuration comparison</p>
        <div className="mt-3 flex gap-2">
          <Pick active={proto === "eigrp"} onClick={() => setProto("eigrp")}>
            EIGRP Authentication (SHA / MD5)
          </Pick>
          <Pick active={proto === "ospf"} onClick={() => setProto("ospf")}>
            OSPF Authentication (MD5)
          </Pick>
        </div>
        <div key={proto} className="n11-fade mt-3">
          {proto === "eigrp" ? (
            <Code
              lines={[
                "! Step 1: Keychain (repeat on R2)",
                "(conf)# key chain R1_KEYCHAIN",
                "(conf-keychain)# key 10",
                "# key-string CCNA",
                "# exit",
                "",
                "! Step 2 & 3: Hashing algorithm & keychain on interface",
                "(conf)# interface f0/0",
                "# ip authentication mode eigrp 100 md5    ! or sha",
                "# ip authentication key-chain eigrp 100 R1_KEYCHAIN",
                "# no sh",
                "# exit",
                "",
                "! Step 4: Enable EIGRP",
                "(conf)# router eigrp 100",
                "# network 192.168.1.0 255.255.255.0",
              ]}
            />
          ) : (
            <Code
              lines={[
                "! Step 1: Keychain (algorithm defined INSIDE keychain)",
                "(conf)# key chain R1_KEYCHAIN",
                "# key 10",
                "# key-string CCNA",
                "# cryptographic-algorithm md5",
                "# exit",
                "",
                "! Step 2: Apply keychain on OSPF interface",
                "(conf)# interface f0/0",
                "# ip ospf authentication key-chain R1_KEYCHAIN",
                "# no shutdown",
                "# exit",
                "",
                "! Step 3: Enable OSPF",
                "(conf)# router ospf 100",
                "# network 192.168.1.1 0.0.0.0 area 0",
              ]}
            />
          )}
        </div>
        <div className="mt-3">
          <Code
            lines={[
              "! Verification & Troubleshooting (Neighborship)",
              "# show ip eigrp neighbor",
              "# show ip ospf neighbor",
              "# show ip eigrp neighbor <neighbor ID>",
              "# show ip ospf neighbor <neighbor-ID>",
              "# debug ip eigrp neighbor",
              "# debug ip ospf neighbor",
            ]}
          />
        </div>
      </Panel>
    </div>
  );
}

/* ───────────────────────── 6 · Troubleshoot & Traceroute ───────────────────────── */

const HOPS = [
  { ttl: 1, ip: "1.100", label: "Hop 1 (Gateway)" },
  { ttl: 2, ip: "2.1", label: "Hop 2" },
  { ttl: 3, ip: "3.1", label: "Hop 3" },
  { ttl: 4, ip: "4.1", label: "Hop 4" },
  { ttl: 5, ip: "10.1", label: "Destination" },
];

function TshootSection() {
  const [ttl, setTtl] = useState(1);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <p className="text-sm font-semibold">Troubleshoot Interface</p>
          <div className="mt-3">
            <Code
              lines={[
                "# show ip interface brief",
                "# show ip interface status",
                "# show ip interface f0/0",
                "# show run int f0/0",
                "# show log | include f0/0",
                "# ping & traceroute",
              ]}
            />
          </div>
        </Panel>
        <Panel>
          <p className="text-sm font-semibold">Troubleshoot Keychain</p>
          <div className="mt-3">
            <Code
              lines={[
                "# show key-chain",
                "# show key-chain R1_KEYCHAIN",
                "# show run | include R1_KEYCHAIN",
                "# show log | include R1_KEYCHAIN",
              ]}
            />
          </div>
        </Panel>
      </div>

      <Panel>
        <p className="text-sm font-semibold">
          Interview Question: How Traceroute Works (TTL)
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Host 1.1 sends probes with an increasing TTL (1, 2, 3...) to map each
          hop along the path. Step through the TTL values.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {HOPS.map((h) => (
            <Pick key={h.ttl} active={ttl === h.ttl} onClick={() => setTtl(h.ttl)}>
              TTL = {h.ttl}
            </Pick>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {HOPS.map((h) => {
            const reached = h.ttl <= ttl;
            const active = h.ttl === ttl;
            return (
              <div
                key={h.ttl}
                className="rounded-lg border-2 p-2.5 text-center transition-all duration-300"
                style={{
                  borderColor: active ? BLUE : reached ? GREEN : undefined,
                  background: active
                    ? `${BLUE}18`
                    : reached
                      ? `${GREEN}10`
                      : undefined,
                  opacity: reached ? 1 : 0.45,
                }}
              >
                <p className="font-mono text-[10px] text-muted-foreground">
                  TTL={h.ttl}
                </p>
                <p className="font-mono text-sm font-bold">{h.ip}</p>
                <p className="text-[10px] text-muted-foreground">{h.label}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={ttl === 1}
            onClick={() => setTtl((v) => v - 1)}
          >
            Previous TTL
          </Button>
          <Button
            size="sm"
            disabled={ttl === 5}
            onClick={() => setTtl((v) => v + 1)}
          >
            Next TTL
          </Button>
        </div>
      </Panel>
    </div>
  );
}

/* ───────────────────────── 7 · FHRP & HSRP ───────────────────────── */

function FhrpSection() {
  const [p1, setP1] = useState(110);
  const [p2, setP2] = useState(100);
  const [r1Down, setR1Down] = useState(false);
  const [lb, setLb] = useState(false);

  const activeRouter = r1Down
    ? "R2 (192.168.1.200)"
    : p1 > p2
      ? "R1 (192.168.1.100)"
      : p2 > p1
        ? "R2 (192.168.1.200)"
        : "R2 (192.168.1.200 — higher IP wins tie)";

  return (
    <div className="flex flex-col gap-4">
      <Panel className="border-primary/30 bg-primary/5">
        <p className="text-sm font-semibold">
          FHRP (First Hop Redundancy Protocols)
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Enables gateway redundancy / high availability with a primary and
          secondary gateway. If the active gateway goes down, failover happens
          automatically.
        </p>
        <div className="mt-3">
          <SimpleTable
            head={["Protocol", "Owner", "Notes"]}
            rows={[
              [
                "HSRP (Hot Standby Router Protocol)",
                "Cisco proprietary",
                "1 Active, 1 Standby, rest Listening; UDP 1985, 224.0.0.2",
              ],
              [
                "VRRP (Virtual Router Redundancy Protocol)",
                "Open standard",
                "Vendor-neutral gateway redundancy",
              ],
              [
                "GLBP (Gateway Load Balancing Protocol)",
                "Cisco proprietary",
                "Multiple active routers in one group; common in data centres",
              ],
            ]}
          />
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">
          HSRP Fundamentals &amp; Live Election
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">
          <Mini k="Group range" v="0–255 (8-bit; up to 16 per router)" color={BLUE} />
          <Mini k="Hello / Holddown" v="3 sec / 10 sec" color={AMBER} />
          <Mini k="Transport" v="UDP 1985 · 224.0.0.2" color={PURPLE} />
          <Mini k="Election" v="Highest Priority (def 100) → Highest IP" color={GREEN} />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Pick active={p1 === 110} onClick={() => setP1(110)}>
            R1 Priority: 110
          </Pick>
          <Pick active={p1 === 100} onClick={() => setP1(100)}>
            R1 Priority: 100
          </Pick>
          <Pick active={p2 === 100} onClick={() => setP2(100)}>
            R2 Priority: 100
          </Pick>
          <Pick active={p2 === 120} onClick={() => setP2(120)}>
            R2 Priority: 120
          </Pick>
          <Pick active={r1Down} onClick={() => setR1Down((v) => !v)}>
            {r1Down ? "R1: DOWN (failover!)" : "Simulate R1 failure"}
          </Pick>
        </div>

        <div
          key={`${p1}-${p2}-${r1Down}`}
          className="n11-fade mt-3 rounded-lg border p-3"
          style={{
            borderColor: r1Down ? AMBER : GREEN,
            background: `${r1Down ? AMBER : GREEN}10`,
          }}
        >
          <p className="text-xs font-bold" style={{ color: r1Down ? AMBER : GREEN }}>
            Active Gateway for VIP 192.168.1.150 → {activeRouter}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {r1Down
              ? "R1 stopped sending Hellos. After the 10-second Holddown timer expires, R2 takes over the Active role seamlessly."
              : "Clients (192.168.1.1 & 192.168.1.2) point to Gateway 192.168.1.150. Extra routers beyond Active & Standby become Listening routers."}
          </p>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">HSRP Load Balancing (2 Groups)</p>
        <div className="mt-3 flex gap-2">
          <Pick active={!lb} onClick={() => setLb(false)}>
            Single Group (HSRP 10)
          </Pick>
          <Pick active={lb} onClick={() => setLb(true)}>
            Load Balanced (HSRP 10 + HSRP 20)
          </Pick>
        </div>
        <div key={String(lb)} className="n11-fade mt-3">
          {lb ? (
            <SimpleTable
              head={["Router", "HSRP 10 (VIP 1.150)", "HSRP 20 (VIP 2.150)"]}
              rows={[
                ["R1 (1.100, 2.100)", "Active (Priority 110)", "Standby (Priority 100)"],
                ["R2 (1.200, 2.200)", "Standby (Priority 100)", "Active (Priority 110)"],
              ]}
            />
          ) : (
            <SimpleTable
              head={["Router", "HSRP 10 (VIP 1.150)"]}
              rows={[
                ["R1 (1.100)", "Active (Priority 110)"],
                ["R2 (1.200)", "Standby (Priority 100 — idle until failover)"],
              ]}
            />
          )}
        </div>
      </Panel>
    </div>
  );
}

/* ───────────────────────── 8 · HSRP states & config ───────────────────────── */

const HSRP_STATES = [
  {
    name: "Disabled",
    c: GREY,
    d: "Interface is either not configured for HSRP or administratively down.",
  },
  {
    name: "Initial",
    c: GREY,
    d: "Interface begins its HSRP process in this state.",
  },
  {
    name: "Learned",
    c: BLUE,
    d: "Interface does not know the HSRP Virtual IP yet (configured manually or learned from incoming Hellos).",
  },
  {
    name: "Listen",
    c: PURPLE,
    d: "Interface knows the Virtual IP but was not elected as Active or Standby.",
  },
  {
    name: "Speak",
    c: AMBER,
    d: "Interface actively participates in HSRP election by sending Hellos every 3 seconds.",
  },
  {
    name: "Standby",
    c: BLUE,
    d: "Elected as backup router; exchanges periodic Hellos with Active and takes over if Active fails and holddown expires.",
  },
  {
    name: "Active",
    c: GREEN,
    d: "Live gateway; responds with the virtual MAC address for the Virtual IP and forwards client traffic.",
  },
];

function HsrpStatesSection() {
  const [idx, setIdx] = useState(0);
  const [play, setPlay] = useState(false);
  const [preempt, setPreempt] = useState(true);

  useEffect(() => {
    if (!play) return;
    if (idx >= HSRP_STATES.length - 1) {
      setPlay(false);
      return;
    }
    const id = setTimeout(() => setIdx((v) => v + 1), 1000);
    return () => clearTimeout(id);
  }, [play, idx]);

  const st = HSRP_STATES[idx];

  return (
    <div className="flex flex-col gap-4">
      <Panel>
        <p className="text-sm font-semibold">The 7 HSRP States</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {HSRP_STATES.map((x, i) => (
            <Pick
              key={x.name}
              active={idx === i}
              onClick={() => {
                setPlay(false);
                setIdx(i);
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
              if (idx >= HSRP_STATES.length - 1) setIdx(0);
              setPlay((p) => !p);
            }}
          >
            {play ? "Pause" : "Animate states"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setPlay(false);
              setIdx(0);
            }}
          >
            Reset
          </Button>
        </div>

        <div className="mt-4 flex items-stretch gap-1 overflow-x-auto">
          {HSRP_STATES.map((x, i) => (
            <div
              key={x.name}
              className="min-w-[72px] flex-1 rounded-md py-2 text-center text-[11px] font-bold transition-all"
              style={{
                background: idx === i ? x.c : `${x.c}22`,
                color: idx === i ? "#fff" : x.c,
              }}
            >
              {x.name}
            </div>
          ))}
        </div>
        <div key={idx} className="n11-fade mt-3 rounded-lg border p-3">
          <p className="text-sm font-semibold" style={{ color: st.c }}>
            {idx + 1}. {st.name}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{st.d}</p>
        </div>
      </Panel>

      <Panel>
        <p className="text-sm font-semibold">HSRP Preemption (disabled by default)</p>
        <div className="mt-3 flex gap-2">
          <Pick active={preempt} onClick={() => setPreempt(true)}>
            preempt ENABLED
          </Pick>
          <Pick active={!preempt} onClick={() => setPreempt(false)}>
            preempt DISABLED (default)
          </Pick>
        </div>
        <p
          key={String(preempt)}
          className="n11-fade mt-3 rounded-lg border px-3 py-2 text-xs font-semibold"
          style={{
            borderColor: preempt ? GREEN : AMBER,
            color: preempt ? GREEN : AMBER,
          }}
        >
          {preempt
            ? "R1 (priority 110) comes back online and forcefully reclaims the Active role from R2."
            : "R1 (priority 110) comes back online, but R2 stays Active because preemption is disabled by default."}
        </p>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <p className="text-sm font-semibold">Basic HSRP Configuration</p>
          <div className="mt-3">
            <Code
              lines={[
                "! R1 (Active)",
                "# interface f0/0",
                "# ip add 192.168.1.100 255.255.255.0",
                "# standby 10 priority 110",
                "# standby 10 ip 192.168.1.150",
                "# standby 10 preempt",
                "# no sh",
                "",
                "! R2 (Standby)",
                "# interface f0/0",
                "# ip add 192.168.1.200 255.255.255.0",
                "# standby 10 priority 100",
                "# standby 10 ip 192.168.1.150",
                "# standby 10 preempt",
                "# no sh",
              ]}
            />
          </div>
        </Panel>
        <Panel>
          <p className="text-sm font-semibold">
            Advanced HSRP &amp; Verification
          </p>
          <div className="mt-3">
            <Code
              lines={[
                "! Authentication",
                "# standby 10 authentication CCNA123",
                "",
                "! Faster Timers (hello 1s, holddown 3s)",
                "# standby 10 timers 1 3",
                "",
                "! Preempt Delay (prevents role flapping)",
                "# standby 10 preempt delay minimum 300",
                "",
                "! Verification",
                "# show standby",
                "# show standby brief",
                "# show standby 10",
                "# show log | include hsrp",
                "# debug ip hsrp protocols",
              ]}
            />
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ▼▼▼ (2/5) NEW SECTION COMPONENTS GO HERE ▼▼▼ */

/* ───────────────────────── commands cheat sheet ───────────────────────── */

/* ▼▼▼ (4/5) NOTES DATA: add rows as [group, task, command]. Group must be one of GROUPS ▼▼▼ */
const CMD_ROWS: string[][] = [
  ["STP Security", "Enable Root Guard (uplinks)", "spanning-tree guard root"],
  [
    "STP Security",
    "Enable BPDU Guard (global / int)",
    "spanning-tree portfast bpduguard default  |  spanning-tree bpduguard enable",
  ],
  [
    "STP Security",
    "Enable BPDU Filter (global / int)",
    "spanning-tree portfast bpdufilter default  |  spanning-tree bpdufilter enable",
  ],
  [
    "STP Security",
    "Find blocked/inconsistent ports",
    "show spanning-tree inconsistentports  |  show spanning-tree detail",
  ],
  [
    "Port Security",
    "Set max MACs & learning",
    "switchport port-security maximum 2  +  mac-address sticky | <mac>",
  ],
  [
    "Port Security",
    "Set violation mode & enable",
    "switchport port-security violation shutdown|restrict|protect  +  switchport port-security",
  ],
  [
    "Port Security",
    "Verify & recover err-disabled",
    "show port-security [interface]  |  sh then no sh",
  ],
  [
    "DHCP & DAI",
    "Enable DHCP Snooping",
    "ip dhcp snooping  +  ip dhcp snooping vlan <no>  +  ip dhcp snooping trust",
  ],
  ["DHCP & DAI", "Verify DHCP Snooping", "show ip dhcp snooping [vlan <no>]"],
  [
    "DHCP & DAI",
    "Enable DAI & trust port",
    "ip arp inspection vlan <no>  +  ip arp inspection trust",
  ],
  [
    "L3 Auth",
    "EIGRP keychain auth",
    "key chain <name> (key + key-string)  +  ip authentication mode/key-chain eigrp <AS>",
  ],
  [
    "L3 Auth",
    "OSPF keychain auth",
    "key chain <name> (cryptographic-algorithm md5)  +  ip ospf authentication key-chain <name>",
  ],
  [
    "L3 Auth",
    "Verify / debug neighbours",
    "show ip eigrp|ospf neighbor  |  debug ip eigrp|ospf neighbor",
  ],
  [
    "Troubleshooting",
    "Verify keychains",
    "show key-chain [name]  |  show run | include <keychain>",
  ],
  [
    "Troubleshooting",
    "Verify interfaces",
    "show ip interface brief  |  show ip interface status  |  show log | include <int>",
  ],
  [
    "FHRP / HSRP",
    "Basic HSRP config",
    "standby <grp> priority <n>  +  standby <grp> ip <vip>  +  standby <grp> preempt",
  ],
  [
    "FHRP / HSRP",
    "HSRP auth, timers & delay",
    "standby <grp> authentication <pw>  |  timers <h> <hd>  |  preempt delay minimum <sec>",
  ],
  [
    "FHRP / HSRP",
    "Verify HSRP",
    "show standby  |  show standby brief  |  show log | include hsrp",
  ],
];

const GROUPS = [
  "All",
  "STP Security",
  "Port Security",
  "DHCP & DAI",
  "L3 Auth",
  "Troubleshooting",
  "FHRP / HSRP",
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
    </div>
  );
}

/* ───────────────────────── common mistakes ───────────────────────── */

type Myth = { g: string; wrong: string; right: string };
const MYTHS: Myth[] = [
  {
    g: "STP Security",
    wrong: "Root Guard, BPDU Guard, and BPDU Filter are enabled by default.",
    right: "All three are disabled by default and must be configured manually.",
  },
  {
    g: "STP Security",
    wrong: "BPDU Filter err-disables a port when a BPDU arrives.",
    right:
      "BPDU Guard err-disables the port; BPDU Filter simply blocks/filters incoming and outgoing BPDUs without err-disabling.",
  },
  {
    g: "Port Security",
    wrong: "Configuring max MACs and violation mode automatically turns on Port Security.",
    right:
      "You must also type `switchport port-security` inside the interface (Step 2) to enable it.",
  },
  {
    g: "Port Security",
    wrong: "Protect and Restrict both generate logs when dropping untrusted traffic.",
    right:
      "Restrict generates a log/alert; Protect drops untrusted traffic silently with no logs or alerts.",
  },
  {
    g: "DHCP & DAI",
    wrong: "After enabling DHCP Snooping, all ports remain trusted until marked untrusted.",
    right:
      "All ports become untrusted by default; you explicitly mark the authorised DHCP server port as trusted.",
  },
  {
    g: "DHCP & DAI",
    wrong: "DAI works independently without DHCP Snooping.",
    right:
      "DAI relies on the DHCP Snooping Binding Table to validate IP-to-MAC mappings.",
  },
  {
    g: "L3 Auth",
    wrong: "EIGRP and OSPF keychain names must match on both routers.",
    right:
      "Keychain names are locally significant and can differ; `key no` and `key-string` must be identical.",
  },
  {
    g: "FHRP / HSRP",
    wrong: "HSRP preemption is enabled by default.",
    right:
      "Preemption is disabled by default in HSRP and must be enabled manually with `standby <grp> preempt`.",
  },
  {
    g: "FHRP / HSRP",
    wrong: "Lowest priority wins the HSRP Active router election.",
    right:
      "Highest priority (0–255, default 100) wins; if tied, the highest IP address wins.",
  },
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
                <div className="n11-fade mt-3 border-t pt-3">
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
const QA: QAi[] = [
  {
    g: "STP Security",
    q: "Compare Root Guard, BPDU Guard, and BPDU Filter.",
    a: [
      "Root Guard: placed on Root Bridge uplinks; puts the port in root-inconsistent state if a Superior BPDU arrives.",
      "BPDU Guard: placed on PortFast access ports; immediately err-disables the port if any BPDU arrives.",
      "BPDU Filter: blocks incoming and outgoing BPDUs without err-disabling the port.",
    ],
  },
  {
    g: "Port Security",
    q: "What is a CAM overflow attack and how does Port Security stop it?",
    a: [
      "Attackers flood random MACs (using macof/yersinia) to fill the ~6,500-entry CAM table and evict legitimate entries.",
      "Port Security limits max MACs per port (manual or sticky) and applies Shutdown (default), Restrict, or Protect on violation.",
    ],
  },
  {
    g: "DHCP & DAI",
    q: "How do DHCP Snooping and DAI work together?",
    a: [
      "DHCP Snooping blocks rogue DHCP offers on untrusted ports and builds a binding table (Port, MAC, IP, VLAN).",
      "DAI inspects incoming ARP packets against that binding table and immediately blocks ARP spoofing.",
    ],
  },
  {
    g: "L3 Auth",
    q: "What must match for EIGRP and OSPF keychain authentication?",
    a: [
      "Key number (`key <no>`) and `key-string` must match on both routers; the keychain name can differ.",
      "In EIGRP, hashing mode (SHA/MD5) is set on the interface; in OSPF keychain auth, `cryptographic-algorithm md5` is set inside the keychain.",
    ],
  },
  {
    g: "Troubleshooting",
    q: "How does traceroute map each hop?",
    a: [
      "It sends probes with an incrementing TTL (TTL=1, 2, 3...) so each router along the path expires the packet and reveals its IP.",
    ],
  },
  {
    g: "FHRP / HSRP",
    q: "Compare HSRP, VRRP, and GLBP, and explain HSRP election.",
    a: [
      "HSRP (Cisco) and VRRP (open standard) have one Active/Master gateway; GLBP (Cisco) allows multiple active routers in a group.",
      "HSRP elects Active by highest priority (default 100), then highest IP. Hellos every 3s, Holddown 10s, UDP 1985, multicast 224.0.0.2.",
      "Preemption is disabled by default and must be enabled manually.",
    ],
  },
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
          Layer 2 security locks down switching protocols: Root Guard and BPDU
          Guard protect STP, Port Security stops CAM overflow attacks using
          Shutdown, Restrict, or Protect modes, DHCP Snooping blocks rogue DHCP
          servers on untrusted ports while building a binding table, and DAI
          uses that table to block ARP spoofing. At Layer 3, EIGRP and OSPF
          neighborships are secured with keychains matching key number and
          key-string. For gateway high availability, FHRPs like HSRP share a
          Virtual IP between Active and Standby routers using highest priority,
          3s Hellos, 10s Holddown, and optional preemption.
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
                <ul className="n11-fade list-disc space-y-1 border-t px-8 py-3 text-xs leading-5 text-muted-foreground">
                  {x.a.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────────────────── main component ───────────────────────── */

export function NetworkSecurityFhrpExplainer() {
  const [tab, setTab] = useState<TabId>("stpsec");

  return (
    <Card className="mt-8 border-primary/20 bg-primary/[0.02]">
      {/* ▼▼▼ (5/5) CSS: add new keyframes and classes here (prefix n11-) ▼▼▼ */}
      <style>{`
        @keyframes n11-fade { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
        @keyframes n11-pop { from { opacity: 0; transform: scale(.88); } to { opacity: 1; transform: none; } }
        @keyframes n11-flyL { from { left: calc(100% - 4.5rem); opacity: 0; } 15% { opacity: 1; } to { left: 0; opacity: 1; } }
        .n11-fade { animation: n11-fade .45s ease-out both; }
        .n11-pop { animation: n11-pop .35s ease-out both; }
        .n11-flyL { animation: n11-flyL 1.1s ease-in-out both; }
        @media (prefers-reduced-motion: reduce) {
          .n11-fade, .n11-pop, .n11-flyL { animation: none; opacity: 1; }
          .n11-flyL { left: 25%; }
        }
      `}</style>

      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">
              CCNA: Network Security &amp; FHRP
            </CardTitle>
            <CardDescription className="mt-1">
              L2/L3 security controls (STP guards, Port Security, DHCP Snooping,
              DAI, EIGRP/OSPF auth) and FHRP (HSRP, VRRP, GLBP).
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
          {tab === "stpsec" && <StpSecSection />}
          {tab === "cam" && <CamPortSecSection />}
          {tab === "dhcpsnoop" && <DhcpSnoopingSection />}
          {tab === "dai" && <DaiSection />}
          {tab === "l3auth" && <L3AuthSection />}
          {tab === "tshoot" && <TshootSection />}
          {tab === "fhrp" && <FhrpSection />}
          {tab === "hsrpstates" && <HsrpStatesSection />}
          {/* ▼▼▼ (3/5) RENDER: add new sections here ▼▼▼ */}
          {tab === "cmds" && <CmdsSection />}
          {tab === "myths" && <MythsSection />}
          {tab === "interview" && <InterviewSection />}
        </div>
      </CardContent>
    </Card>
  );
}