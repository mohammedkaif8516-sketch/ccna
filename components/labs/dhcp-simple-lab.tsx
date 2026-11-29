"use client";

/**
 * BSOFT Office Lab — central DHCP server (with relay) and department ACLs.
 *
 *   SRV (DHCP server, 10.0.0.2) ─ link 10.0.0.0/30 ─ R1 (gateway, router on a stick) ─ trunk ─ SW1 ─ 5 PCs
 *
 *   VLAN 10 HR · 20 IT · 30 Sales · 40 Finance   →   192.168.XX.0/24, gateway .1
 *
 * R1 holds no DHCP pool. Each sub-interface has "ip helper-address 10.0.0.2", which turns the client
 * broadcast into a unicast to SRV. SRV picks the pool by the address of the sub-interface that relayed it.
 *
 * Access policy (extended ACLs, inbound on R1 e0/0.10 and e0/0.20):
 *   1. HR and IT must NOT reach Finance. Sales can.
 *   2. HR staff must NOT reach IT and Sales, except the HR manager PC (192.168.10.10, static).
 *
 * Every device starts in its factory state. Click a device → console. Do the lab for real.
 * Needs NetLab / Cable / Note from netsim.tsx, plus Router, Switch and VPC components.
 * Device ids are unique because the "netlab:run" event is global.
 */
import { NetLab, Cable, Note } from "@/components/simulator/lab_components/netsim";
import Router from "@/components/simulator/lab_components/Router";
import Switch from "@/components/simulator/lab_components/Switch";
import VPC from "@/components/simulator/lab_components/VPC";

import { useState } from "react";
import { Copy, Check, Play } from "lucide-react";

const FONT = "13px/1.5 ui-sans-serif,system-ui,sans-serif";
const MONO = "12px/1.5 ui-monospace,Menlo,Consolas,monospace";
const CELL: React.CSSProperties = { padding: "6px 10px", textAlign: "left", verticalAlign: "top" };

const DNS = "8.8.8.8";
const DOMAIN = "bsoft.com";
const SERVER = "10.0.0.2"; // DHCP server = helper address
const MGR_IP = "192.168.10.10"; // HR manager PC (static)

/* ───────────────────────── data model ───────────────────────── */

type Line = { cmd: string; note?: string };
type KeyDevice = { id: string; kind: "switch" | "router" | "pc"; lines: Line[] };
const L = (cmd: string, note?: string): Line => ({ cmd, note });

const VLANS: { id: number; name: string; pool: string }[] = [
  { id: 10, name: "HR", pool: "VLAN10_HR" },
  { id: 20, name: "IT", pool: "VLAN20_IT" },
  { id: 30, name: "Sales", pool: "VLAN30_SALES" },
  { id: 40, name: "Finance", pool: "VLAN40_FINANCE" },
];

const net = (v: number) => `192.168.${v}`; // "192.168.10"
const gw = (v: number) => `${net(v)}.1`;

const PORTS8 = ["e0/0", "e0/1", "e0/2", "e0/3", "e1/0", "e1/1", "e1/2", "e1/3"];
const fullName = (p: string) => "Ethernet" + p.slice(1);

/** the five PCs: VPC id, label, VLAN, SW1 port, static address (if any) */
const HOSTS: { id: string; label: string; vlan: number; port: string; fixed?: string }[] = [
  { id: "VPC1", label: "HR-Manager", vlan: 10, port: "e0/1", fixed: MGR_IP },
  { id: "VPC2", label: "HR-Staff", vlan: 10, port: "e0/2" },
  { id: "VPC3", label: "IT-Admin", vlan: 20, port: "e0/3" },
  { id: "VPC4", label: "Sales-Rep", vlan: 30, port: "e1/0" },
  { id: "VPC5", label: "Finance-PC", vlan: 40, port: "e1/1" },
];

/* ───────────────────────── answer key builder ───────────────────────── */

/** Extended ACL for HR (10) or IT (20), applied inbound on that VLAN's sub-interface. */
const aclName = (v: number) => (v === 10 ? "HR_IN" : "IT_IN");

function aclLines(v: 10 | 20): Line[] {
  const src = `${net(v)}.0 0.0.0.255`;
  const out: Line[] = [L(`ip access-list extended ${aclName(v)}`, `${v === 10 ? "HR" : "IT"} traffic entering the gateway`)];
  out.push(L(` deny ip ${src} ${net(40)}.0 0.0.0.255`, "req 1: HR and IT must not reach Finance"));
  if (v === 10) {
    out.push(L(` permit ip host ${MGR_IP} any`, "req 2: only the HR manager may reach IT and Sales"));
    out.push(L(` deny ip ${src} ${net(20)}.0 0.0.0.255`, "req 2: all other HR hosts blocked from IT"));
    out.push(L(` deny ip ${src} ${net(30)}.0 0.0.0.255`, "req 2: all other HR hosts blocked from Sales"));
  }
  out.push(L(" permit ip any any", "everything else, including DHCP and Sales → Finance"));
  return out;
}

function gatewayLines(): Line[] {
  const out: Line[] = [
    L("interface e0/0", "trunk to SW1: no IP address"),
    L(" no shutdown"),
    L("interface e0/1", "link to the DHCP server"),
    L(" description to-SRV"),
    L(" ip address 10.0.0.1 255.255.255.252"),
    L(" no shutdown"),
    ...aclLines(10),
    ...aclLines(20),
  ];
  for (const v of VLANS) {
    out.push(L(`interface e0/0.${v.id}`, `${v.name} gateway`));
    out.push(L(` description GW-${v.name.toUpperCase()}`));
    out.push(L(` encapsulation dot1Q ${v.id}`));
    out.push(L(` ip address ${gw(v.id)} 255.255.255.0`));
    out.push(L(` ip helper-address ${SERVER}`, "relay: broadcast → unicast to SRV"));
    if (v.id === 10 || v.id === 20) out.push(L(` ip access-group ${aclName(v.id)} in`, "access policy"));
    out.push(L(" no shutdown"));
  }
  return out;
}

function serverLines(): Line[] {
  const out: Line[] = [
    L("interface e0/0", "link to R1"),
    L(" ip address 10.0.0.2 255.255.255.252"),
    L(" no shutdown"),
    L("ip route 0.0.0.0 0.0.0.0 10.0.0.1", "the way back to every VLAN"),
  ];
  VLANS.forEach((v, i) =>
    out.push(L(`ip dhcp excluded-address ${net(v.id)}.1 ${net(v.id)}.20`, i === 0 ? "keep the gateway and fixed devices out of the pools" : undefined)),
  );
  for (const v of VLANS) {
    out.push(L(`ip dhcp pool ${v.pool}`, `${v.name} · step 1: pool`));
    out.push(L(` network ${net(v.id)}.0 255.255.255.0`, "step 2: network"));
    out.push(L(` default-router ${gw(v.id)}`, "step 3: gateway"));
    out.push(L(` dns-server ${DNS}`, "step 4: DNS"));
    out.push(L(` domain-name ${DOMAIN}`, "step 5: domain"));
    out.push(L(" lease 2 0", "step 6: 2 days 0 hours"));
  }
  return out;
}

function switchLines(): Line[] {
  const lines: Line[] = [];
  for (const v of VLANS) {
    lines.push(L(`vlan ${v.id}`));
    lines.push(L(` name ${v.name}`));
  }
  for (const h of HOSTS) {
    lines.push(L(`interface ${h.port}`, `${h.label} · VLAN ${h.vlan}`));
    lines.push(L(" switchport mode access"));
    lines.push(L(` switchport access vlan ${h.vlan}`));
    lines.push(L(" no shutdown"));
  }
  lines.push(L("interface e0/0", "trunk to R1"));
  lines.push(L(" switchport trunk encapsulation dot1q", "must come first on this switch image"));
  lines.push(L(" switchport mode trunk"));
  lines.push(L(" switchport trunk allowed vlan 10,20,30,40"));
  lines.push(L(" no shutdown"));
  return lines;
}

function buildKey(): KeyDevice[] {
  const key: KeyDevice[] = [
    { id: "R1", kind: "router", lines: gatewayLines() },
    { id: "SRV", kind: "router", lines: serverLines() },
    { id: "SW1", kind: "switch", lines: switchLines() },
  ];
  for (const h of HOSTS)
    key.push({
      id: h.id,
      kind: "pc",
      lines: h.fixed
        ? [L(`ip ${h.fixed}/24 ${gw(h.vlan)}`, "static: HR manager PC, outside the pool")]
        : [L("ip dhcp", "address, mask, gateway and DNS via relay")],
    });
  return key;
}

/* ───────────────────────── helpers ───────────────────────── */

function runOnDevice(device: string, commands: string[], config = false) {
  window.dispatchEvent(new CustomEvent("netlab:run", { detail: { device, commands, config } }));
}

const BLUE = new Set([
  "switchport", "no", "name", "ip", "encapsulation", "network", "default-router",
  "dns-server", "domain-name", "lease", "description", "permit", "deny",
]);

function Colored({ cmd }: { cmd: string }) {
  const indent = cmd.length - cmd.trimStart().length;
  const [first, ...rest] = cmd.trim().split(" ");
  const isPool = first === "ip" && ((rest[0] === "dhcp" && rest[1] === "pool") || rest[0] === "access-list");
  const color = first === "interface" || first === "vlan" || isPool ? "#c084fc" : BLUE.has(first) ? "#38bdf8" : "inherit";
  return (
    <span style={{ whiteSpace: "pre-wrap", flexShrink: 1, minWidth: 0 }}>
      {" ".repeat(indent)}
      <span style={{ color, fontWeight: 600 }}>{first}</span> {rest.join(" ")}
    </span>
  );
}

function KeyLine({ device, index }: { device: KeyDevice; index: number }) {
  const [state, setState] = useState<"idle" | "ran" | "copied">("idle");
  const { lines } = device;
  const { cmd, note } = lines[index];

  // Indented line → include its parent ("interface …" / "vlan …" / "ip dhcp pool …").
  let cmds = [cmd.trim()];
  if (cmd.startsWith(" "))
    for (let i = index - 1; i >= 0; i--)
      if (!lines[i].cmd.startsWith(" ")) {
        cmds = [lines[i].cmd.trim(), cmd.trim()];
        break;
      }

  const flash = (s: "ran" | "copied") => {
    setState(s);
    setTimeout(() => setState("idle"), 1200);
  };

  return (
    <div
      onClick={() => {
        runOnDevice(device.id, cmds, device.kind !== "pc");
        flash("ran");
      }}
      title="Click to run on this device"
      className="group flex items-center rounded-md px-2 py-[3px] cursor-pointer transition-colors hover:bg-sky-500/10"
      style={{ background: state === "ran" ? "rgba(34,197,94,.18)" : undefined }}
    >
      <Colored cmd={cmd} />
      {note && (
        <span
          style={{
            marginLeft: 12,
            font: "11px/1.3 ui-sans-serif,system-ui,sans-serif",
            opacity: 0.55,
            whiteSpace: "normal",
            minWidth: 0,
            flex: "1 1 140px",
          }}
        >
          {note}
        </span>
      )}
      <span className="ml-auto flex shrink-0 items-center gap-2 pl-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          title="Copy only"
          className="text-muted-foreground hover:text-foreground"
          onClick={async (e) => {
            e.stopPropagation();
            await navigator.clipboard.writeText(cmd.trim());
            flash("copied");
          }}
        >
          {state === "copied" ? <Check className="size-3.5 text-green-500" /> : <Copy className="size-3.5" />}
        </button>
        {state === "ran" ? <Check className="size-3.5 text-green-500" /> : <Play className="size-3.5 text-sky-500" />}
      </span>
    </div>
  );
}

function DeviceCard({ device }: { device: KeyDevice }) {
  const [ran, setRan] = useState(false);
  const [open, setOpen] = useState(false); // collapsed by default
  return (
    <div style={{ alignSelf: "start", border: "1px solid rgba(128,128,128,.25)", borderRadius: 10, overflow: "hidden" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
          padding: "6px 10px",
          background: "rgba(128,128,128,.12)",
          font: "600 12px ui-sans-serif,system-ui",
        }}
      >
        <span onClick={() => setOpen((o) => !o)} style={{ flex: 1, cursor: "pointer", userSelect: "none" }}>
          {open ? "▾" : "▸"} {device.id}
        </span>
        <button
          type="button"
          onClick={() => {
            runOnDevice(
              device.id,
              device.lines.map((l) => l.cmd.trim()),
              device.kind !== "pc",
            );
            setRan(true);
            setTimeout(() => setRan(false), 2500);
          }}
          className={`ml-auto inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-white transition-colors ${
            ran ? "bg-green-600 hover:bg-green-500" : "bg-sky-600 hover:bg-sky-500"
          }`}
        >
          {ran ? "Ran ✓" : "Run all"}
        </button>
      </div>
      <div
        style={{
          padding: 6,
          display: open ? "block" : "none",
          font: MONO,
          width: "100%",
          overflowX: "auto",
        }}
      >
        {device.lines.map((_, i) => (
          <KeyLine key={i} device={device} index={i} />
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── the lab ───────────────────────── */

const SW_X = 650;
const PC_X = [150, 400, 650, 900, 1150];
const PC_Y = 580;

// who can ping whom (initiator → target). ACLs are stateless, so the reply must pass too.
const PING_COLS = ["HR-Manager", "HR-Staff", "IT-Admin", "Sales-Rep", "Finance-PC"];
const PING_ROWS: string[][] = [
  ["HR-Manager", "–", "✓", "✓", "✓", "✗"],
  ["HR-Staff", "✓", "–", "✗", "✗", "✗"],
  ["IT-Admin", "✓", "✗", "–", "✓", "✗"],
  ["Sales-Rep", "✓", "✗", "✓", "–", "✓"],
  ["Finance-PC", "✗", "✗", "✗", "✓", "–"],
];

export function DhcpRelayAclLab() {
  const key = buildKey();

  return (
    <div style={{ display: "grid", gap: 14, maxWidth: "100%", gridTemplateColumns: "minmax(0, 1fr)", width: "100%" }}>
      <div style={{ overflowX: "clip" }}>
        <NetLab title="BSOFT Office · DHCP + ACL Lab" width={1400} height={720}>
          <Note x={700} y={25} size={22}>BSOFT Office · 192.168.XX.0/24 · gateway .1</Note>

          {/* ── cables ── */}
          <Cable a="R1:e0/1" b="SRV:e0/0" />
          <Cable a="R1:e0/0" b="SW1:e0/0" />
          {HOSTS.map((h) => (
            <Cable key={`h-${h.id}`} a={`SW1:${h.port}`} b={`${h.id}:eth0`} />
          ))}

          {/* ── labels (beside the cables, never on them) ── */}
          <Note x={400} y={110}>Gateway R1 · router on a stick</Note>
          <Note x={1150} y={45}>DHCP server SRV</Note>
          <Note x={900} y={80}>10.0.0.0/30 · R1 .1 · SRV .2</Note>
          <Note x={850} y={225}>Trunk · VLAN 10,20,30,40</Note>
          <Note x={650} y={395}>Access switch SW1</Note>

          {/* centre-right: what this lab is about */}
          <Note x={1100} y={290} size={18}>DHCP relay</Note>
          <Note x={1100} y={320}>R1 sends every request to SRV (10.0.0.2)</Note>
          <Note x={1100} y={350}>ip helper-address on every sub-interface</Note>
          <Note x={1100} y={400} size={18}>ACL policy (inbound on R1)</Note>
          <Note x={1100} y={430}>HR and IT ✗ Finance · Sales ✓ Finance</Note>
          <Note x={1100} y={460}>HR staff ✗ IT, Sales · HR manager ✓</Note>

          {/* department and address under every PC */}
          {HOSTS.map((h, i) => (
            <Note key={`t-${h.id}`} x={PC_X[i]} y={PC_Y + 70}>
              {`${h.label} · VLAN ${h.vlan}`}
            </Note>
          ))}
          {HOSTS.map((h, i) => (
            <Note key={`a-${h.id}`} x={PC_X[i]} y={PC_Y + 95}>
              {h.fixed ? `static ${h.fixed}` : `DHCP ${net(h.vlan)}.x`}
            </Note>
          ))}

          {/* ── devices ── */}
          <Router id="R1" x={SW_X} y={110} ports={["e0/0", "e0/1"].map(fullName)} />
          <Router id="SRV" x={1150} y={110} ports={["e0/0"].map(fullName)} />
          <Switch id="SW1" x={SW_X} y={340} ports={PORTS8.map(fullName)} />
          {HOSTS.map((h, i) => (
            <VPC key={`v-${h.id}`} id={h.id} x={PC_X[i]} y={PC_Y} />
          ))}
        </NetLab>
      </div>

      <details style={{ font: FONT, minWidth: 0, overflowWrap: "anywhere" }}>
        <summary style={{ cursor: "pointer", fontWeight: 600 }}>Objectives</summary>
        <ol style={{ margin: "8px 0 0 18px", padding: 0 }}>
          <li>
            On <strong>SW1</strong> create VLANs <code>10</code> (HR), <code>20</code> (IT), <code>30</code> (Sales) and{" "}
            <code>40</code> (Finance). Put the five PC ports in their VLANs with <code>switchport mode access</code> and{" "}
            <code>switchport access vlan X</code>, and make <code>e0/0</code> a trunk to R1.
          </li>
          <li>
            On <strong>R1</strong> create the sub-interfaces <code>e0/0.10</code> to <code>e0/0.40</code> with{" "}
            <code>encapsulation dot1Q X</code> and the gateway <code>192.168.X.1</code>. Address <code>e0/1</code> as{" "}
            <code>10.0.0.1/30</code>. On <strong>SRV</strong> address <code>e0/0</code> as <code>10.0.0.2/30</code> and add{" "}
            <code>ip route 0.0.0.0 0.0.0.0 10.0.0.1</code>. Ping <code>10.0.0.2</code> from R1.
          </li>
          <li>
            On <strong>every</strong> R1 sub-interface add <code>ip helper-address 10.0.0.2</code>. R1 holds no DHCP pool.
          </li>
          <li>
            On <strong>SRV</strong> exclude <code>.1</code> to <code>.20</code> of each subnet, then create four pools (
            <code>VLAN10_HR</code> … <code>VLAN40_FINANCE</code>) with <code>network</code>, <code>default-router</code>,{" "}
            <code>dns-server</code>, <code>domain-name</code> and <code>lease 2 0</code>.
          </li>
          <li>
            Give <code>VPC1</code> (HR-Manager) the static address <code>ip 192.168.10.10/24 192.168.10.1</code>. On the other four PCs
            type <code>ip dhcp</code> and check with <code>show ip</code>.
          </li>
          <li>
            On SRV run <code>show ip dhcp binding</code> and <code>show ip dhcp pool</code>: four leases, none of them in .1 to .20.
          </li>
          <li>
            Test <strong>before</strong> any ACL: ping between every pair of departments and from a PC to <code>10.0.0.2</code>.
            Everything must work.
          </li>
          <li>
            Requirement 1, protect Finance. On R1 create <code>HR_IN</code> and <code>IT_IN</code>. Each one denies its own subnet
            towards <code>192.168.40.0 0.0.0.255</code> and ends with <code>permit ip any any</code>. Apply them with{" "}
            <code>ip access-group NAME in</code> on <code>e0/0.10</code> and <code>e0/0.20</code>. Test: <code>VPC3 → VPC5</code>{" "}
            fails, <code>VPC4 → VPC5</code> works.
          </li>
          <li>
            Requirement 2, restrict HR. In <code>HR_IN</code>, after the Finance deny, add <code>permit ip host 192.168.10.10 any</code>,
            then deny HR towards <code>192.168.20.0</code> and <code>192.168.30.0</code>, and keep <code>permit ip any any</code> last.
            The order matters: the first match wins. Test: <code>VPC1 → VPC3</code> works, <code>VPC2 → VPC3</code> fails,{" "}
            <code>VPC1 → VPC5</code> still fails. Check hits with <code>show access-lists</code>.
          </li>
          <li>
            Break something on purpose: <code>no ip helper-address</code> on <code>e0/0.20</code>, then run <code>ip dhcp -r</code> and{" "}
            <code>ip dhcp</code> on IT-Admin and see it fail while the other departments still work. Restore it.
          </li>
          <li>
            Save with <code>copy running-config startup-config</code> on every device.
          </li>
        </ol>
      </details>

      <details style={{ font: FONT, minWidth: 0, overflowWrap: "anywhere" }}>
        <summary style={{ cursor: "pointer", fontWeight: 600 }}>What the network should look like</summary>
        <div style={{ marginTop: 8 }}>
          <p style={{ margin: "0 0 8px", opacity: 0.75 }}>
            A PC sends its DHCP Discover as a broadcast, and a broadcast never leaves its VLAN. SRV is in another network, so the
            gateway has to help. With <code>ip helper-address 10.0.0.2</code> on the sub-interface, R1 becomes a relay agent: it sends
            the request as a <strong>unicast</strong> to SRV with its own interface address (for example 192.168.10.1) as source. SRV
            picks the pool whose network contains that address and answers with an address, the <code>default-router</code>, DNS
            and the lease. The helper address goes on the <strong>gateway of every VLAN</strong>, never on the server.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", font: FONT, minWidth: 420 }}>
              <thead>
                <tr style={{ background: "rgba(128,128,128,.12)" }}>
                  <th style={CELL}>VLAN</th>
                  <th style={CELL}>Subnet</th>
                  <th style={CELL}>Gateway (R1)</th>
                  <th style={CELL}>PCs</th>
                </tr>
              </thead>
              <tbody>
                {VLANS.map((v) => (
                  <tr key={v.id} style={{ borderTop: "1px solid rgba(128,128,128,.25)" }}>
                    <td style={{ ...CELL, fontWeight: 600 }}>{`${v.id} · ${v.name}`}</td>
                    <td style={{ ...CELL, font: MONO }}>{`${net(v.id)}.0/24`}</td>
                    <td style={{ ...CELL, font: MONO }}>{`e0/0.${v.id} · ${gw(v.id)}`}</td>
                    <td style={CELL}>
                      {HOSTS.filter((h) => h.vlan === v.id)
                        .map((h) => `${h.id} ${h.label}`)
                        .join(" · ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ margin: "12px 0 6px", opacity: 0.75 }}>
            After both ACLs, a ping succeeds only if the request <em>and</em> the reply are allowed. ACLs are stateless, so the reply
            is checked against the ACL of the VLAN it comes from. That is why IT-Admin cannot ping HR-Staff, even though IT itself is
            not blocked towards HR.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", font: FONT, minWidth: 420 }}>
              <thead>
                <tr style={{ background: "rgba(128,128,128,.12)" }}>
                  <th style={CELL}>Ping from ↓ · to →</th>
                  {PING_COLS.map((c) => (
                    <th key={c} style={CELL}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PING_ROWS.map((r) => (
                  <tr key={r[0]} style={{ borderTop: "1px solid rgba(128,128,128,.25)" }}>
                    <td style={{ ...CELL, fontWeight: 600 }}>{r[0]}</td>
                    {r.slice(1).map((c, i) => (
                      <td key={i} style={{ ...CELL, color: c === "✓" ? "#22c55e" : c === "✗" ? "#ef4444" : "inherit", fontWeight: 600 }}>
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ margin: "12px 0 0", opacity: 0.75 }}>
            Expected: <code>show ip dhcp binding</code> on SRV lists four leases (192.168.20.21 and up, and so on), none for the HR
            manager. R1 shows no leases, because it only relays. <code>show access-lists</code> on R1 shows counters growing on the
            deny and permit lines you test.
          </p>
        </div>
      </details>

      <details style={{ font: FONT, minWidth: 0, overflowWrap: "anywhere" }}>
        <summary style={{ cursor: "pointer", fontWeight: 600 }}>
          Answer key (click a line to run it, or "Run all" per device)
        </summary>
        <div
          style={{
            marginTop: 8,
            maxHeight: 520,
            overflowY: "auto",
            display: "grid",
            gap: 10,
            gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
            alignItems: "start",
          }}
        >
          {key.map((d) => (
            <DeviceCard key={d.id} device={d} />
          ))}
        </div>
      </details>
    </div>
  );
}

export default DhcpRelayAclLab;