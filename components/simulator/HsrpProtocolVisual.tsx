'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

/* ────────────────────────────────────────────────────────────────────────────
 * Types
 * ──────────────────────────────────────────────────────────────────────────── */
type TabId = 'election' | 'load-balance';
type RouterRole = 'Active' | 'Standby' | 'Listening' | 'Down';
type RId = 'R1' | 'R2';
type NetId = 1 | 2; // Network 1 <-> HSRP group 10, Network 2 <-> HSRP group 20
type Via = RId | 'blackhole' | null;
type LinkRole = 'neutral' | 'cfg' | 'active' | 'standby' | 'down';

interface RouterNode {
  id: 'R1' | 'R2' | 'R3';
  ip: string;
  ipNum: number;
  prio: number;
  down: boolean;
}

interface GroupView {
  active: RId | null;
  standby: RId | null;
  state: Record<RId, string>;
}

interface Scene {
  r1Up: boolean;
  configured: boolean;
  g: Record<NetId, GroupView>;
  via: Record<NetId, Via>;
}

interface StepDef {
  title: string;
  tab: string;
  summary: string;
  points: string[];
  watch: string;
  log: string;
  duration: number;
}

/* ────────────────────────────────────────────────────────────────────────────
 * Static topology data for the Load Balancing walkthrough
 * ──────────────────────────────────────────────────────────────────────────── */
const GROUP: Record<NetId, number> = { 1: 10, 2: 20 };
const VIP: Record<NetId, string> = { 1: '192.168.1.150', 2: '192.168.2.150' };
const VIP_SHORT: Record<NetId, string> = { 1: '1.150', 2: '2.150' };
const VMAC: Record<NetId, string> = { 1: '0000.0C07.AC0A', 2: '0000.0C07.AC14' };
const PRIO: Record<RId, Record<NetId, number>> = {
  R1: { 1: 110, 2: 100 },
  R2: { 1: 100, 2: 110 },
};
const IFACE_IP: Record<RId, Record<NetId, string>> = {
  R1: { 1: '192.168.1.100', 2: '192.168.2.100' },
  R2: { 1: '192.168.1.200', 2: '192.168.2.200' },
};
const IFACE_NAME: Record<NetId, string> = { 1: 'Fa0/0', 2: 'Fa0/1' };
const GROUP_COLOR: Record<NetId, string> = { 1: '#6366f1', 2: '#0ea5e9' };
const STATE_COLOR: Record<string, string> = {
  ACTIVE: '#059669',
  STANDBY: '#d97706',
  SPEAK: '#6366f1',
  INIT: '#64748b',
  DOWN: '#e11d48',
  '—': '#94a3b8',
};

const ROUTER_POS: Record<RId, { x: number; y: number }> = {
  R1: { x: 60, y: 50 },
  R2: { x: 650, y: 50 },
};
const PORTS: Record<string, [number, number]> = {
  '1-R1': [140, 150],
  '1-R2': [720, 150],
  '2-R1': [330, 150],
  '2-R2': [910, 150],
};
const SW_LINK_X: Record<string, number> = {
  '1-R1': 230,
  '1-R2': 290,
  '2-R1': 770,
  '2-R2': 830,
};
const SW_CX: Record<NetId, number> = { 1: 265, 2: 795 };
const HOST_X: Record<NetId, number[]> = { 1: [150, 265, 380], 2: [685, 795, 905] };
const EXIT_PATH: Record<string, string> = {
  '1-R1': 'L300,100 L450,100',
  '2-R1': 'L370,100 L450,100',
  '1-R2': 'L660,100 L590,100',
  '2-R2': 'L850,100 L590,100',
};

const LINKS: {
  r: RId;
  n: NetId;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  lx: number;
  ly: number;
  anchor: 'start' | 'end';
}[] = [
  { r: 'R1', n: 1, x1: 140, y1: 150, x2: 230, y2: 380, lx: 172, ly: 268, anchor: 'end' },
  { r: 'R2', n: 1, x1: 720, y1: 150, x2: 290, y2: 380, lx: 372, ly: 318, anchor: 'end' },
  { r: 'R1', n: 2, x1: 330, y1: 150, x2: 770, y2: 380, lx: 688, ly: 318, anchor: 'start' },
  { r: 'R2', n: 2, x1: 910, y1: 150, x2: 830, y2: 380, lx: 888, ly: 272, anchor: 'start' },
];

const HELLO_PATHS: Record<NetId, { R1: string; R2: string }> = {
  1: {
    R1: 'M140,150 L230,380 L290,380 L720,150',
    R2: 'M720,150 L290,380 L230,380 L140,150',
  },
  2: {
    R1: 'M330,150 L770,380 L830,380 L910,150',
    R2: 'M910,150 L830,380 L770,380 L330,150',
  },
};

const toRouterPath = (n: NetId, r: RId, hx: number) => {
  const k = `${n}-${r}`;
  const [px, py] = PORTS[k];
  return `M${hx},540 L${SW_CX[n]},450 L${SW_LINK_X[k]},380 L${px},${py}`;
};
const dataPath = (n: NetId, r: RId, hx: number) =>
  `${toRouterPath(n, r, hx)} ${EXIT_PATH[`${n}-${r}`]}`;
const replyPath = (n: NetId, r: RId, hx: number) => {
  const k = `${n}-${r}`;
  const [px, py] = PORTS[k];
  return `M${px},${py} L${SW_LINK_X[k]},380 L${SW_CX[n]},450 L${hx},540`;
};

/* ────────────────────────────────────────────────────────────────────────────
 * The nine steps of the walkthrough
 * ──────────────────────────────────────────────────────────────────────────── */
const STEPS: StepDef[] = [
  {
    title: 'The network before HSRP',
    tab: 'Before',
    summary: 'Two LANs, two routers — and no logic that lets one router cover for the other.',
    points: [
      'Network 1 (192.168.1.0/24) hangs off SW1 and Network 2 (192.168.2.0/24) off SW2. R1 and R2 each have one interface in both networks: R1 is .100, R2 is .200.',
      'Without a first-hop redundancy protocol, every host is configured with one real router IP as its default gateway.',
      'If that router dies, hosts keep sending frames to a dead MAC address until an administrator re-addresses every host.',
      'The second router is mostly wasted money: it only carries traffic if someone manually changes gateways.',
    ],
    watch: 'All four router links are plain grey. No router is yet "responsible" for any subnet.',
    log: 'Topology up. Hosts use a single real router IP as gateway — no failover possible.',
    duration: 7000,
  },
  {
    title: 'Configure two HSRP groups',
    tab: 'Configure',
    summary: 'Group 10 protects Network 1 (VIP 1.150); Group 20 protects Network 2 (VIP 2.150).',
    points: [
      'Group 10 is enabled on each router’s Network 1 interface (f0/0) with virtual IP 192.168.1.150. Group 20 is enabled on the Network 2 interface (f0/1) with virtual IP 192.168.2.150.',
      'The virtual IP lives on no physical interface. It is a shared, floating address owned by whichever router is Active in that group.',
      'Priority is the lever for load balancing: R1 gets 110 in group 10 and the default 100 in group 20, while R2 is the mirror image (100 / 110).',
      '"preempt" lets a higher-priority router take the Active role back after it recovers. Without it, the first router up keeps the role.',
      'Hosts are now configured with the VIP as gateway: Network 1 → 192.168.1.150, Network 2 → 192.168.2.150. They never learn about R1 or R2 directly.',
    ],
    watch: 'Each interface pulses in its group colour — indigo for group 10, blue for group 20. Open the "Config" tab on the right to see the commands.',
    log: 'HSRP groups 10 and 20 configured. Routers enter the INIT state.',
    duration: 9000,
  },
  {
    title: 'Hello messages: routers find each other',
    tab: 'Hellos',
    summary: 'Every router multicasts Hellos — independently — for each group it belongs to.',
    points: [
      'Hellos go to multicast 224.0.0.2 (UDP 1985, TTL 1) every 3 seconds. They carry the group number, the sender’s priority and state, the timers, the virtual IP and the authentication string.',
      'Group 10 and group 20 are two completely independent conversations: group 10 runs across SW1, group 20 across SW2. The state in one group never affects the other.',
      'A router moves through Init → Learn → Listen → Speak. In Listen it learns the VIP and hears what others say. In Speak it sends its own Hellos and takes part in the election.',
      'The timers are learned from the Active router, so they stay consistent across the group.',
    ],
    watch: 'Indigo packets cross SW1 (group 10); blue packets cross SW2 (group 20). Each router answers the other every 3 s.',
    log: 'Hellos exchanged on both segments. Both routers reach the SPEAK state in each group.',
    duration: 10000,
  },
  {
    title: 'Election: highest priority wins — per group',
    tab: 'Election',
    summary: 'R1 wins group 10 (110 > 100). R2 wins group 20 (110 > 100). The roles criss-cross.',
    points: [
      'Group 10: R1 advertises priority 110, R2 advertises 100. R1 becomes Active and R2 becomes Standby.',
      'Group 20: the numbers are flipped, so R2 becomes Active and R1 becomes Standby.',
      'If priorities tie, the highest interface IP address on that segment breaks the tie (for example .200 beats .100).',
      'The runner-up becomes Standby and sends Hellos too. Any further routers stay in Listen and only take over if both fail.',
      'Result: each router is Active for one subnet and Standby for the other — the exact pattern in your diagram.',
    ],
    watch: 'Solid green = Active forwarding path. Dashed orange (marching) = Standby path, ready but silent.',
    log: 'Election complete. G10: R1 Active / R2 Standby. G20: R2 Active / R1 Standby.',
    duration: 9000,
  },
  {
    title: 'ARP: hosts learn the virtual MAC',
    tab: 'ARP',
    summary: 'Only the Active router answers ARP for the VIP — with a virtual MAC, not its own.',
    points: [
      'A Network 1 host needs its gateway’s MAC, so it broadcasts "who has 192.168.1.150?" on SW1. Both R1 and R2 receive it.',
      'Only the Active router for group 10 (R1) replies. The Standby router (R2) stays silent, even though it is on the same segment.',
      'The reply carries the virtual MAC 0000.0C07.ACxx, where xx is the group number in hex (HSRPv1). Group 10 = 0x0A, group 20 = 0x14.',
      'Because hosts cache a virtual MAC rather than R1’s real one, a failover never leaves a stale ARP entry behind.',
      'Network 2 hosts do the same thing with group 20, and R2 answers with 0000.0C07.AC14.',
    ],
    watch: 'Amber broadcasts reach both routers; the green unicast reply comes only from the Active one.',
    log: 'Hosts ARP for the VIPs. R1 answers with …AC0A (G10), R2 answers with …AC14 (G20).',
    duration: 10000,
  },
  {
    title: 'Normal operation: both routers forward traffic',
    tab: 'Traffic',
    summary: 'Network 1 uses R1, Network 2 uses R2 — so both routers carry traffic and neither idles.',
    points: [
      'Hosts send frames to their virtual MAC. SW1 has learned that MAC on R1’s port and SW2 has learned its MAC on R2’s port, so frames take the green paths.',
      'Standby routers never forward host traffic; they just keep sending Hellos so the Active router knows they are alive.',
      'Compared with a single group (R1 forwards everything, R2 sits idle), usable capacity is up to twice as high when the two subnets generate similar load.',
      'The balancing is per subnet (per group), not per flow. HSRP cannot split one subnet’s hosts across both routers — GLBP does that.',
    ],
    watch: 'Click any host in the diagram to send your own packet and see which router it goes through.',
    log: 'Steady state: R1 forwards Network 1, R2 forwards Network 2. Hellos continue every 3 s.',
    duration: 9000,
  },
  {
    title: 'Failure: R1 loses power',
    tab: 'R1 fails',
    summary: 'R1 goes silent. R2 does not know yet — it must wait out the 10 s holddown timer.',
    points: [
      'R1 stops sending Hellos. Every Hello R2 receives from the Active router resets its holddown timer; now nothing resets it and it counts down from 10 s.',
      'Hello is 3 s, so R2 misses three Hellos before the timer expires. R2 cannot tell a short glitch from a dead router, so it waits.',
      'During the countdown, Network 1 hosts still send to the virtual MAC, which is still tied to R1 — their packets are silently black-holed.',
      'Network 2 is unaffected because R2 is already Active for group 20. But R2 has lost its group 20 Standby, so Network 2 has no backup until R1 returns.',
    ],
    watch: 'Red packets die at R1. The banner above R2 shows the holddown timer and how many Hellos were missed.',
    log: 'R1 down. R2 stops hearing G10 Hellos — holddown timer (10 s) running. Network 1 traffic is lost.',
    duration: 11500,
  },
  {
    title: 'Failover: R2 takes over group 10',
    tab: 'Failover',
    summary: 'Holddown expired. R2 becomes Active for both groups and inherits the VIP and virtual MAC.',
    points: [
      'The holddown timer reaches zero. R2 declares R1 dead and moves Standby → Active for group 10 — now answering for 192.168.1.150 and the virtual MAC 0000.0C07.AC0A.',
      'R2 sends a Hello from the virtual MAC, so SW1 relearns that MAC on R2’s port. No ARP changes are needed on any host.',
      'Hosts are not reconfigured. Their gateway IP and cached MAC are unchanged; the frames simply arrive at a different router.',
      'Outage is about 10 s with defaults. Tuning timers (hello 1 / hold 3) cuts that to about 3 s; BFD can go below a second.',
      'R2 now carries both subnets, so each router must be sized to handle all the traffic (N+1 design).',
    ],
    watch: 'The R2 ↔ SW1 link turns solid green and Network 1 packets flow again, now through R2.',
    log: 'Holddown expired. R2 is Active for G10 and G20. Network 1 traffic recovers via R2.',
    duration: 9500,
  },
  {
    title: 'Recovery and preemption',
    tab: 'Recovery',
    summary: 'R1 returns. With preempt it reclaims group 10; without it, R2 stays Active.',
    points: [
      'R1 boots and sends Hellos with priority 110 for group 10 and 100 for group 20. It first listens and learns that R2 is Active.',
      'Preempt ON: R1 (110) sees that the Active router R2 has the lower priority (100) and takes over group 10. Traffic returns to the balanced layout.',
      'Preempt OFF: R2 keeps the Active role even though R1 has the higher priority. The load stays unbalanced until someone intervenes.',
      'Group 20: R1 comes back as Standby. R2 has the higher priority (110) there, so nothing changes for Network 2.',
      'Best practice: add "standby 10 preempt delay minimum 60" so R1 finishes converging its routing before taking traffic back.',
    ],
    watch: 'Use the "Preempt" switch in the control bar to flip the outcome. The animation restarts instantly.',
    log: 'R1 back online. G20: R1 rejoins as Standby. G10: outcome depends on the preempt setting.',
    duration: 10000,
  },
];

/* ────────────────────────────────────────────────────────────────────────────
 * Scene model – derives every visual from (step, preempt)
 * ──────────────────────────────────────────────────────────────────────────── */
function buildScene(step: number, preempt: boolean): Scene {
  const blank = (): GroupView => ({ active: null, standby: null, state: { R1: '—', R2: '—' } });
  const sc: Scene = {
    r1Up: true,
    configured: step >= 1,
    g: { 1: blank(), 2: blank() },
    via: { 1: null, 2: null },
  };
  if (step === 1) {
    sc.g[1].state = { R1: 'INIT', R2: 'INIT' };
    sc.g[2].state = { R1: 'INIT', R2: 'INIT' };
  }
  if (step === 2) {
    sc.g[1].state = { R1: 'SPEAK', R2: 'SPEAK' };
    sc.g[2].state = { R1: 'SPEAK', R2: 'SPEAK' };
  }
  if (step >= 3) {
    sc.g[1] = { active: 'R1', standby: 'R2', state: { R1: 'ACTIVE', R2: 'STANDBY' } };
    sc.g[2] = { active: 'R2', standby: 'R1', state: { R1: 'STANDBY', R2: 'ACTIVE' } };
    sc.via = { 1: 'R1', 2: 'R2' };
  }
  if (step === 6) {
    sc.r1Up = false;
    sc.g[1] = { active: 'R1', standby: 'R2', state: { R1: 'DOWN', R2: 'STANDBY' } };
    sc.g[2] = { active: 'R2', standby: null, state: { R1: 'DOWN', R2: 'ACTIVE' } };
    sc.via = { 1: 'blackhole', 2: 'R2' };
  }
  if (step === 7) {
    sc.r1Up = false;
    sc.g[1] = { active: 'R2', standby: null, state: { R1: 'DOWN', R2: 'ACTIVE' } };
    sc.g[2] = { active: 'R2', standby: null, state: { R1: 'DOWN', R2: 'ACTIVE' } };
    sc.via = { 1: 'R2', 2: 'R2' };
  }
  if (step === 8 && !preempt) {
    sc.g[1] = { active: 'R2', standby: 'R1', state: { R1: 'STANDBY', R2: 'ACTIVE' } };
    sc.via = { 1: 'R2', 2: 'R2' };
  }
  return sc;
}

const cap = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

function briefText(r: RId, sc: Scene, preempt: boolean): string {
  const head = `${r}#show standby brief`;
  if (r === 'R1' && !sc.r1Up) return `${head}\n% Request timed out — R1 is powered off`;
  if (!sc.configured) return `${head}\n(no HSRP groups configured)`;
  const hdr =
    'Interface'.padEnd(10) +
    'Grp'.padEnd(5) +
    'Pri'.padEnd(5) +
    'P '.padEnd(2) +
    'State'.padEnd(9) +
    'Active'.padEnd(16) +
    'Standby'.padEnd(16) +
    'Virtual IP';
  const rows = ([1, 2] as NetId[]).map((n) => {
    const g = sc.g[n];
    const st = g.state[r];
    const active =
      st === 'ACTIVE' ? 'local' : g.active && g.active !== r ? IFACE_IP[g.active][n] : 'unknown';
    const other: RId = r === 'R1' ? 'R2' : 'R1';
    const standby =
      st === 'STANDBY' ? 'local' : g.standby && g.standby !== r ? IFACE_IP[other][n] : 'unknown';
    return (
      IFACE_NAME[n].padEnd(10) +
      String(GROUP[n]).padEnd(5) +
      String(PRIO[r][n]).padEnd(5) +
      (preempt ? 'P ' : '  ') +
      cap(st).padEnd(9) +
      active.padEnd(16) +
      standby.padEnd(16) +
      VIP[n]
    );
  });
  return `${head}\n${hdr}\n${rows.join('\n')}`;
}

function configText(r: RId, preempt: boolean): string {
  const lines: string[] = [`${r}#show running-config | section interface`];
  ([1, 2] as NetId[]).forEach((n) => {
    lines.push(`interface FastEthernet0/${n - 1}`);
    lines.push(` ip address ${IFACE_IP[r][n]} 255.255.255.0`);
    lines.push(` standby ${GROUP[n]} ip ${VIP[n]}`);
    lines.push(` standby ${GROUP[n]} priority ${PRIO[r][n]}`);
    if (preempt) lines.push(` standby ${GROUP[n]} preempt`);
    lines.push('!');
  });
  return lines.join('\n');
}

/* ────────────────────────────────────────────────────────────────────────────
 * Animated packet (pure SMIL, so it needs no JS timers)
 * ──────────────────────────────────────────────────────────────────────────── */
interface PktProps {
  path: string;
  color: string;
  dur?: number;
  start?: number;
  end?: number;
  r?: number;
  once?: boolean;
}

function Pkt({ path, color, dur = 3, start = 0, end = 1, r = 6, once = false }: PktProps) {
  const s = Math.min(Math.max(start, 0), 0.97);
  const e = Math.min(Math.max(end, s + 0.02), 0.99);
  const e2 = Math.min(e + 0.01, 1);
  const rc = once ? '1' : 'indefinite';
  return (
    <circle r={r} fill={color} stroke="#ffffff" strokeWidth={1.5} opacity={0}>
      <animateMotion
        dur={`${dur}s`}
        repeatCount={rc}
        fill="freeze"
        path={path}
        calcMode="linear"
        keyPoints="0;0;1;1"
        keyTimes={`0;${s};${e};1`}
      />
      <animate
        attributeName="opacity"
        dur={`${dur}s`}
        repeatCount={rc}
        fill="freeze"
        values="0;0;1;1;0;0"
        keyTimes={`0;${s};${s + 0.01};${e};${e2};1`}
      />
    </circle>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * Main component
 * ──────────────────────────────────────────────────────────────────────────── */
export default function HsrpProtocolVisual() {
  const [activeTab, setActiveTab] = useState<TabId>('election');

  // Tab 1: Election & Failover (3 routers in HSRP Group 10)
  const [r1Prio, setR1Prio] = useState<number>(110);
  const [r2Prio, setR2Prio] = useState<number>(100);
  const [r3Prio, setR3Prio] = useState<number>(100);
  const [r1Down, setR1Down] = useState<boolean>(false);
  const [holddown, setHolddown] = useState<number>(0); // 0 = stable, 10..1 = counting down

  // Tab 2: step-by-step load balancing walkthrough
  const [step, setStep] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);
  const [preempt, setPreempt] = useState<boolean>(true);
  const [holdLeft, setHoldLeft] = useState<number>(10);
  const [inspect, setInspect] = useState<RId>('R1');
  const [cliTab, setCliTab] = useState<'brief' | 'config'>('brief');
  const [pings, setPings] = useState<{ id: number; n: NetId; hx: number }[]>([]);
  const [pingMsg, setPingMsg] = useState<string>('');
  const pingId = useRef<number>(0);
  const msgTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scene = buildScene(step, preempt);
  const current = STEPS[step];

  // Holddown countdown when R1 fails (Election tab)
  useEffect(() => {
    if (holddown <= 0) return;
    const timer = setTimeout(() => {
      setHolddown((h) => Math.max(0, h - 2));
    }, 600);
    return () => clearTimeout(timer);
  }, [holddown]);

  // Autoplay through the walkthrough
  useEffect(() => {
    if (!playing || activeTab !== 'load-balance') return;
    const t = setTimeout(() => {
      if (step >= STEPS.length - 1) {
        setPlaying(false);
      } else {
        setStep(step + 1);
      }
    }, STEPS[step].duration / speed);
    return () => clearTimeout(t);
  }, [playing, step, speed, activeTab]);

  // Holddown timer used by the "R1 fails" step
  useEffect(() => {
    setHoldLeft(10);
    if (step !== 6 || activeTab !== 'load-balance') return;
    const id = setInterval(() => {
      setHoldLeft((h) => (h > 0 ? h - 1 : 0));
    }, 800 / speed);
    return () => clearInterval(id);
  }, [step, speed, activeTab]);

  // Pick a helpful CLI view for the current step
  useEffect(() => {
    setCliTab(step === 1 ? 'config' : 'brief');
    setPings([]);
    setPingMsg('');
  }, [step]);

  const goTo = useCallback((n: number) => {
    setStep(Math.min(Math.max(n, 0), STEPS.length - 1));
  }, []);

  const togglePlay = () => {
    if (!playing && step >= STEPS.length - 1) setStep(0);
    setPlaying((p) => !p);
  };

  const flashMsg = (m: string) => {
    setPingMsg(m);
    if (msgTimer.current) clearTimeout(msgTimer.current);
    msgTimer.current = setTimeout(() => setPingMsg(''), 4200);
  };

  const sendPing = (n: NetId, hx: number) => {
    const via = scene.via[n];
    if (!via) {
      flashMsg(
        step === 0
          ? 'No HSRP yet: this host sends to one real router IP and has no backup.'
          : 'HSRP has not elected an Active router yet — continue to step 4 first.'
      );
      return;
    }
    const id = ++pingId.current;
    setPings((p) => [...p, { id, n, hx }]);
    setTimeout(() => setPings((p) => p.filter((x) => x.id !== id)), 3200);
    if (via === 'blackhole') {
      flashMsg(
        'Packet lost: the host still sends to the virtual MAC on R1, which is powered off and the holddown has not yet expired.'
      );
    } else {
      flashMsg(
        `Network ${n} packet → virtual MAC ${VMAC[n]} → ${via} (Active for group ${GROUP[n]}) → Internet.`
      );
    }
  };

  const handleFailR1 = () => {
    if (!r1Down) {
      setR1Down(true);
      setHolddown(10);
    } else {
      setR1Down(false);
      setHolddown(0);
    }
  };

  // Compute live HSRP roles for the Election tab (Highest Priority, then Highest IP)
  const routers: RouterNode[] = [
    { id: 'R1', ip: '192.168.1.100', ipNum: 100, prio: r1Prio, down: r1Down && holddown === 0 },
    { id: 'R2', ip: '192.168.1.200', ipNum: 200, prio: r2Prio, down: false },
    { id: 'R3', ip: '192.168.1.50', ipNum: 50, prio: r3Prio, down: false },
  ];

  const sortedUp = [...routers]
    .filter((r) => !r.down)
    .sort((a, b) => (b.prio !== a.prio ? b.prio - a.prio : b.ipNum - a.ipNum));

  const getRole = (id: 'R1' | 'R2' | 'R3'): RouterRole => {
    if (id === 'R1' && r1Down) return 'Down';
    const idx = sortedUp.findIndex((r) => r.id === id);
    if (idx === 0) return 'Active';
    if (idx === 1) return 'Standby';
    return 'Listening';
  };

  const activeRouterId = sortedUp[0]?.id ?? 'R2';

  const getCaption = (): string => {
    if (activeTab === 'load-balance') {
      return `Step ${step + 1} of ${STEPS.length} · ${current.summary}`;
    }
    if (r1Down && holddown > 0) {
      return `R1 stopped sending 3s Hellos—Holddown timer expiring (${holddown}s left)...`;
    }
    if (r1Down && holddown === 0) {
      return `Holddown expired! ${activeRouterId} takes over Active role for VIP 192.168.1.150.`;
    }
    if (r1Prio === r2Prio && r1Prio >= r3Prio) {
      return 'Priority tie! R2 (1.200) beats R1 (1.100) via Highest IP address.';
    }
    return `${activeRouterId} wins Active role (Highest Priority); 3rd router enters Listening state.`;
  };

  // Live trace of the election algorithm (Election tab)
  const electionTrace = (): string[] => {
    if (r1Down && holddown > 0) {
      return [
        'R1 stopped sending Hellos, but R2 and R3 do not know it is gone yet.',
        `Each one’s holddown timer keeps counting down (${holddown}s left of 10s) and is no longer reset by R1.`,
        'Until it expires, nobody re-elects — hosts still send to R1’s virtual MAC and traffic is lost.',
      ];
    }
    const up = r1Down ? sortedUp.filter((r) => r.id !== 'R1') : sortedUp;
    if (up.length === 0) return ['No routers are up.'];
    const top = up[0];
    const second = up[1];
    const lines: string[] = [
      `1. Every router advertises its priority in Hellos: ${routers
        .filter((r) => !(r.id === 'R1' && r1Down))
        .map((r) => `${r.id}=${r.prio}`)
        .join(', ')}.`,
    ];
    if (second && second.prio === top.prio) {
      const tied = up.filter((r) => r.prio === top.prio);
      lines.push(
        `2. Priorities tie at ${top.prio} between ${tied.map((r) => r.id).join(' and ')} — so the highest interface IP decides.`
      );
      lines.push(
        `3. ${top.id} (${top.ip}) has the highest IP, so it becomes Active and owns VIP 192.168.1.150.`
      );
    } else {
      lines.push(`2. ${top.id} has the highest priority (${top.prio}), so it becomes Active and owns VIP 192.168.1.150.`);
      lines.push('3. No tie-break is needed, so the IP addresses are ignored.');
    }
    if (second) {
      lines.push(`4. ${second.id} is next best and becomes Standby. It sends Hellos but does not forward.`);
    }
    const rest = up.slice(2);
    if (rest.length > 0) {
      lines.push(
        `5. ${rest.map((r) => r.id).join(', ')} stay in Listen: they only monitor Hellos and act if both Active and Standby fail.`
      );
    }
    return lines;
  };

  /* ──────────────────────────────────────────────────────────────────────── */
  /* Load balancing stage helpers                                              */
  /* ──────────────────────────────────────────────────────────────────────── */
  const linkStyle = (role: LinkRole, n: NetId) => {
    switch (role) {
      case 'active':
        return { stroke: '#16a34a', w: 4.5, dash: undefined as string | undefined };
      case 'standby':
        return { stroke: '#f59e0b', w: 2.8, dash: '8 6' };
      case 'down':
        return { stroke: '#e11d48', w: 2.5, dash: '4 5' };
      case 'cfg':
        return { stroke: GROUP_COLOR[n], w: 2.5, dash: undefined };
      default:
        return { stroke: '#cbd5e1', w: 2.5, dash: undefined };
    }
  };

  const roleFromState = (st: string): LinkRole => {
    if (st === 'ACTIVE') return 'active';
    if (st === 'STANDBY') return 'standby';
    if (st === 'DOWN') return 'down';
    if (st === 'INIT' || st === 'SPEAK') return 'cfg';
    return 'neutral';
  };

  const linkLabel = (role: LinkRole, n: NetId) => {
    if (role === 'active') return `HSRP ${GROUP[n]} · Active`;
    if (role === 'standby') return `HSRP ${GROUP[n]} · Standby`;
    if (role === 'down') return 'link down';
    if (role === 'cfg') return `HSRP ${GROUP[n]}`;
    return '';
  };

  const labelColor = (role: LinkRole) =>
    role === 'active' ? '#15803d' : role === 'standby' ? '#c2410c' : role === 'down' ? '#e11d48' : '#475569';

  const missed = Math.min(3, Math.floor((10 - holdLeft) / 3));

  const renderHellos = () => {
    if (step < 2) return null;
    const out: React.ReactNode[] = [];
    ([1, 2] as NetId[]).forEach((n) => {
      const big = step === 2 || (step === 8 && n === 1);
      const rad = big ? 7 : 3.5;
      if (scene.r1Up) {
        out.push(
          <Pkt key={`h-${n}-1`} path={HELLO_PATHS[n].R1} color={GROUP_COLOR[n]} dur={3} start={0} end={0.45} r={rad} />
        );
      }
      out.push(
        <Pkt key={`h-${n}-2`} path={HELLO_PATHS[n].R2} color={GROUP_COLOR[n]} dur={3} start={0.5} end={0.95} r={rad} />
      );
    });
    return out;
  };

  const renderStreams = () => {
    if (step < 5) return null;
    const out: React.ReactNode[] = [];
    ([1, 2] as NetId[]).forEach((n) => {
      const via = scene.via[n];
      const hx = HOST_X[n][1];
      if (via === 'blackhole') {
        out.push(
          <Pkt key={`s-${n}-a`} path={toRouterPath(n, 'R1', hx)} color="#e11d48" dur={3.6} start={0} end={0.9} r={6} />,
          <Pkt key={`s-${n}-b`} path={toRouterPath(n, 'R1', hx)} color="#e11d48" dur={3.6} start={0.45} end={0.99} r={6} />
        );
      } else if (via) {
        out.push(
          <Pkt key={`s-${n}-a`} path={dataPath(n, via, hx)} color={GROUP_COLOR[n]} dur={3.6} start={0} end={0.55} r={6} />,
          <Pkt key={`s-${n}-b`} path={dataPath(n, via, hx)} color={GROUP_COLOR[n]} dur={3.6} start={0.45} end={0.99} r={6} />
        );
      }
    });
    return out;
  };

  const renderArp = () => {
    if (step !== 4) return null;
    const out: React.ReactNode[] = [];
    ([1, 2] as NetId[]).forEach((n) => {
      const hx = HOST_X[n][0];
      const act = scene.g[n].active as RId;
      out.push(
        <Pkt key={`arp-${n}-1`} path={toRouterPath(n, 'R1', hx)} color="#f59e0b" dur={5} start={0.02} end={0.4} r={6} />,
        <Pkt key={`arp-${n}-2`} path={toRouterPath(n, 'R2', hx)} color="#f59e0b" dur={5} start={0.02} end={0.4} r={6} />,
        <Pkt key={`arp-${n}-r`} path={replyPath(n, act, hx)} color="#16a34a" dur={5} start={0.5} end={0.9} r={7} />
      );
    });
    return out;
  };

  const renderBanner = () => {
    if (step < 6) return null;
    let text = '';
    let bg = '#fffbeb';
    let bd = '#f59e0b';
    let fg = '#92400e';
    if (step === 6) {
      text = `G10 holddown: ${holdLeft}s left · Hellos missed ${missed}/3`;
    } else if (step === 7) {
      text = '✔ Holddown expired → R2 owns VIP 1.150 + vMAC AC0A';
      bg = '#ecfdf5';
      bd = '#10b981';
      fg = '#065f46';
    } else {
      text = preempt ? 'Preempt ON: R1 (110) > R2 (100) → R1 retakes G10' : 'Preempt OFF: R2 stays Active, R1 becomes Standby';
      bg = preempt ? '#ecfdf5' : '#fff7ed';
      bd = preempt ? '#10b981' : '#f97316';
      fg = preempt ? '#065f46' : '#9a3412';
    }
    return (
      <g>
        <rect x={650} y={6} width={330} height={36} rx={8} fill={bg} stroke={bd} strokeWidth={1.6} />
        <text x={815} y={29} textAnchor="middle" fontSize={12} fontWeight={700} fill={fg}>
          {text}
        </text>
        {step === 6 && (
          <rect x={654} y={37} width={322 * (holdLeft / 10)} height={3} rx={1.5} fill="#f59e0b" />
        )}
      </g>
    );
  };

  /* ──────────────────────────────────────────────────────────────────────── */
  return (
    <div className="w-full space-y-4 font-sans text-slate-800">
      {/* Header & Controls Card */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              FHRP · Cisco
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              HSRP Election, Roles &amp; Load Balancing
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('election')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'election'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Election &amp; Failover
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('load-balance')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'load-balance'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Load Balancing · Step by Step
            </button>
          </div>
        </div>

        {/* Tab-Specific Controls (election only; load balancing has its own control bar below the stage) */}
        {activeTab === 'election' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500">Presets:</span>
              <button
                type="button"
                onClick={() => {
                  setR1Down(false);
                  setHolddown(0);
                  setR1Prio(110);
                  setR2Prio(100);
                  setR3Prio(100);
                }}
                className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                R1 Priority 110
              </button>
              <button
                type="button"
                onClick={() => {
                  setR1Down(false);
                  setHolddown(0);
                  setR1Prio(100);
                  setR2Prio(100);
                  setR3Prio(100);
                }}
                className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Tie Priority (100)
              </button>
              <button
                type="button"
                onClick={() => {
                  setR1Down(false);
                  setHolddown(0);
                  setR1Prio(100);
                  setR2Prio(100);
                  setR3Prio(120);
                }}
                className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                R3 Priority 120
              </button>
            </div>

            <button
              type="button"
              onClick={handleFailR1}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-colors ${
                r1Down ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {r1Down ? 'Restore R1' : 'Fail R1 (10s Holddown)'}
            </button>
          </div>
        )}

        {/* Dynamic 1-Line Caption */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-500 ${
            (activeTab === 'election' && r1Down && holddown > 0) ||
            (activeTab === 'load-balance' && step === 6)
              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
              : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              (activeTab === 'election' && r1Down && holddown > 0) ||
              (activeTab === 'load-balance' && step === 6)
                ? 'animate-pulse bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          <span>{getCaption()}</span>
        </div>
      </div>

      {/* Main Visual Stage */}
      <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[640px]">
            {activeTab === 'election' ? (
              /* TAB 1: ELECTION, ROLES & HOLDDOWN FAILOVER SVG */
              <svg viewBox="0 0 660 275" className="h-auto w-full select-none">
                {/* HSRP Group 10 Virtual Boundary */}
                <rect
                  x="275"
                  y="14"
                  width="215"
                  height="246"
                  rx="14"
                  fill="#f8fafc"
                  stroke="#6366f1"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />
                <rect x="305" y="4" width="155" height="20" rx="5" fill="#4f46e5" />
                <text x="382" y="17" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                  HSRP 10 · VIP 192.168.1.150
                </text>

                {/* Clients -> Switch */}
                <line x1="120" y1="138" x2="175" y2="138" stroke="#64748b" strokeWidth="2.5" />

                {/* Switch -> R1, R2, R3 */}
                {[
                  { id: 'R1' as const, y: 62 },
                  { id: 'R2' as const, y: 138 },
                  { id: 'R3' as const, y: 214 },
                ].map((r) => {
                  const role = getRole(r.id);
                  const isAct = role === 'Active';
                  const isDown = role === 'Down';
                  return (
                    <g key={r.id}>
                      <line
                        x1="245"
                        y1="138"
                        x2="295"
                        y2={r.y}
                        stroke={isDown ? '#e11d48' : isAct ? '#10b981' : '#cbd5e1'}
                        strokeWidth={isAct ? '3.5' : '2'}
                        strokeDasharray={isDown ? '5 4' : undefined}
                        className="transition-all duration-700"
                      />
                      <line
                        x1="470"
                        y1={r.y}
                        x2="545"
                        y2="138"
                        stroke={isDown ? '#e11d48' : isAct ? '#10b981' : '#cbd5e1'}
                        strokeWidth={isAct ? '3.5' : '2'}
                        strokeDasharray={isDown ? '5 4' : undefined}
                        className="transition-all duration-700"
                      />
                    </g>
                  );
                })}

                {/* Client Node */}
                <g transform="translate(20, 102)">
                  <rect width="100" height="72" rx="10" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
                  <text x="50" y="25" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Clients
                  </text>
                  <text x="50" y="42" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
                    GW: .1.150
                  </text>
                  <text x="50" y="57" textAnchor="middle" className="fill-slate-400 font-mono text-[8px]">
                    DNS: 8.8.8.8
                  </text>
                </g>

                {/* Switch */}
                <g transform="translate(175, 112)">
                  <rect width="70" height="52" rx="8" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="35" y="30" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">
                    Switch
                  </text>
                </g>

                {/* 3 Router Nodes (R1, R2, R3) */}
                {routers.map((r, i) => {
                  const yPos = i === 0 ? 34 : i === 1 ? 110 : 186;
                  const role = getRole(r.id);
                  const badgeColor =
                    role === 'Active'
                      ? '#10b981'
                      : role === 'Standby'
                      ? '#f59e0b'
                      : role === 'Down'
                      ? '#e11d48'
                      : '#64748b';
                  const bgColor =
                    role === 'Active' ? '#ecfdf5' : role === 'Down' ? '#fff1f2' : '#ffffff';

                  return (
                    <g key={r.id} transform={`translate(295, ${yPos})`}>
                      <rect
                        width="175"
                        height="56"
                        rx="9"
                        fill={bgColor}
                        stroke={badgeColor}
                        strokeWidth={role === 'Active' ? '2.5' : '1.8'}
                        className="transition-all duration-700"
                      />
                      <text x="12" y="22" className="fill-slate-900 text-xs font-bold">
                        {r.id}
                      </text>
                      <text x="38" y="22" className="fill-slate-500 font-mono text-[9px]">
                        {r.ip}
                      </text>
                      <text x="12" y="42" className="fill-slate-600 font-mono text-[10px]">
                        Prio: {r.prio}
                      </text>
                      <rect x="88" y="30" width="76" height="18" rx="4" fill={badgeColor} />
                      <text x="126" y="42" textAnchor="middle" className="fill-white text-[9px] font-bold">
                        {role.toUpperCase()}
                      </text>
                    </g>
                  );
                })}

                {/* Internet / ISP */}
                <g transform="translate(545, 104)">
                  <rect width="95" height="68" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
                  <text x="47" y="30" textAnchor="middle" className="fill-slate-900 text-xs font-bold">
                    Internet
                  </text>
                  <text x="47" y="48" textAnchor="middle" className="fill-indigo-600 text-[9px] font-semibold">
                    ISP1 / ISP2
                  </text>
                </g>

                {/* Animated Traffic Dot along Active Router Path */}
                {holddown === 0 && (
                  <circle
                    cx={0}
                    cy={0}
                    r="6"
                    fill="#10b981"
                    transform={`translate(${270}, ${
                      activeRouterId === 'R1' ? 98 : activeRouterId === 'R2' ? 138 : 178
                    })`}
                  >
                    <animateMotion
                      dur="3s"
                      repeatCount="indefinite"
                      path={`M0,0 L238,0`}
                    />
                  </circle>
                )}
              </svg>
            ) : (
              /* TAB 2: HSRP LOAD BALANCING — step-by-step stage */
              <svg viewBox="0 0 1040 630" className="h-auto w-full select-none" role="img" aria-label="HSRP load balancing with two groups">
                {/* Internet cloud + uplinks */}
                <line
                  x1={390}
                  y1={100}
                  x2={450}
                  y2={100}
                  stroke={scene.r1Up ? '#94a3b8' : '#e11d48'}
                  strokeWidth={2.5}
                  strokeDasharray={scene.r1Up ? undefined : '4 5'}
                />
                <line x1={590} y1={100} x2={650} y2={100} stroke="#94a3b8" strokeWidth={2.5} />
                <rect x={450} y={62} width={140} height={76} rx={32} fill="#eef2ff" stroke="#4f46e5" strokeWidth={2} />
                <text x={520} y={106} textAnchor="middle" fontSize={14} fontWeight={700} fill="#0f172a">
                  Internet
                </text>

                {/* Router ↔ switch links */}
                {LINKS.map((l) => {
                  const st = scene.g[l.n].state[l.r];
                  const role = roleFromState(st);
                  const sty = linkStyle(role, l.n);
                  const label = linkLabel(role, l.n);
                  return (
                    <g key={`${l.r}-${l.n}`}>
                      <line
                        x1={l.x1}
                        y1={l.y1}
                        x2={l.x2}
                        y2={l.y2}
                        stroke={sty.stroke}
                        strokeWidth={sty.w}
                        strokeDasharray={sty.dash}
                        strokeLinecap="round"
                        className="transition-all duration-700"
                      >
                        {role === 'standby' && (
                          <animate attributeName="stroke-dashoffset" from="0" to="-28" dur="1.4s" repeatCount="indefinite" />
                        )}
                      </line>
                      {label && (
                        <text
                          x={l.lx}
                          y={l.ly}
                          textAnchor={l.anchor}
                          fontSize={12}
                          fontWeight={600}
                          fill={labelColor(role)}
                          stroke="#ffffff"
                          strokeWidth={4}
                          paintOrder="stroke"
                        >
                          {label}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Router ports (pulsing during configuration) */}
                {(Object.keys(PORTS) as string[]).map((k) => {
                  const [px, py] = PORTS[k];
                  const n = Number(k[0]) as NetId;
                  return (
                    <g key={`port-${k}`}>
                      <circle cx={px} cy={py} r={5} fill={step >= 1 ? GROUP_COLOR[n] : '#94a3b8'} />
                      {step === 1 && (
                        <circle cx={px} cy={py} r={5} fill="none" stroke={GROUP_COLOR[n]} strokeWidth={2}>
                          <animate attributeName="r" values="5;22;5" dur="1.8s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.9;0;0.9" dur="1.8s" repeatCount="indefinite" />
                        </circle>
                      )}
                    </g>
                  );
                })}

                {/* Routers */}
                {(['R1', 'R2'] as RId[]).map((r) => {
                  const { x, y } = ROUTER_POS[r];
                  const down = r === 'R1' && !scene.r1Up;
                  const selected = inspect === r;
                  return (
                    <g
                      key={r}
                      onClick={() => setInspect(r)}
                      className="cursor-pointer"
                      role="button"
                      aria-label={`Inspect ${r}`}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={330}
                        height={100}
                        rx={8}
                        fill={down ? '#fff1f2' : '#e0f2fe'}
                        stroke={down ? '#e11d48' : '#0369a1'}
                        strokeWidth={selected ? 4 : 2.2}
                        className="transition-all duration-500"
                      />
                      <text x={x + 165} y={y + 26} textAnchor="middle" fontSize={14} fontWeight={700} fill="#0f172a">
                        {r}
                        {selected ? '  (inspecting)' : ''}
                      </text>
                      {!scene.configured ? (
                        <>
                          <text x={x + 165} y={y + 56} textAnchor="middle" fontSize={12} fill="#334155">
                            No HSRP configured
                          </text>
                          <text x={x + 165} y={y + 78} textAnchor="middle" fontSize={12} fill="#64748b">
                            Hosts use this router’s real IP
                          </text>
                        </>
                      ) : (
                        ([1, 2] as NetId[]).map((n) => {
                          const st = scene.g[n].state[r];
                          return (
                            <text
                              key={n}
                              x={x + 165}
                              y={y + 56 + (n - 1) * 24}
                              textAnchor="middle"
                              fontSize={12}
                              fill="#0f172a"
                            >
                              {`HSRP ${GROUP[n]}: prio ${PRIO[r][n]} · VIP ${VIP_SHORT[n]} → `}
                              <tspan fontWeight={700} fill={STATE_COLOR[st] ?? '#334155'}>
                                {st}
                              </tspan>
                            </text>
                          );
                        })
                      )}
                      {down && (
                        <g className="animate-pulse">
                          <line x1={x + 20} y1={y + 12} x2={x + 310} y2={y + 88} stroke="#e11d48" strokeWidth={5} strokeLinecap="round" />
                          <line x1={x + 310} y1={y + 12} x2={x + 20} y2={y + 88} stroke="#e11d48" strokeWidth={5} strokeLinecap="round" />
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Interface labels */}
                {(Object.keys(PORTS) as string[]).map((k) => {
                  const [px] = PORTS[k];
                  const n = Number(k[0]) as NetId;
                  const r = k.slice(2) as RId;
                  return (
                    <text key={`if-${k}`} x={px} y={176} textAnchor="middle" fontSize={12} fontWeight={600} fill="#0369a1">
                      {`${n === 1 ? 'f0/0' : 'f0/1'} · ${IFACE_IP[r][n].split('.').slice(2).join('.')}`}
                    </text>
                  );
                })}

                {/* Switches */}
                {([1, 2] as NetId[]).map((n) => {
                  const x = n === 1 ? 160 : 690;
                  return (
                    <g key={`sw-${n}`}>
                      <rect x={x} y={380} width={210} height={70} rx={6} fill="#ddd6fe" stroke="#6d28d9" strokeWidth={2} />
                      <text x={x + 105} y={408} textAnchor="middle" fontSize={14} fontWeight={700} fill="#0f172a">
                        {`SW${n}`}
                      </text>
                      <text x={x + 105} y={430} textAnchor="middle" fontSize={12} fill="#334155">
                        {step >= 1
                          ? `Network ${n} · GW = ${VIP_SHORT[n]}`
                          : `Network ${n} · 192.168.${n}.0/24`}
                      </text>
                    </g>
                  );
                })}

                {/* Switch → hosts fan-out, hosts (click to ping) */}
                {([1, 2] as NetId[]).map((n) => (
                  <g key={`hosts-${n}`}>
                    {HOST_X[n].map((hx, i) => (
                      <g key={hx}>
                        <line x1={SW_CX[n]} y1={450} x2={hx} y2={540} stroke="#1e293b" strokeWidth={1.6} />
                        <g
                          onClick={() => sendPing(n, hx)}
                          className="cursor-pointer"
                          role="button"
                          tabIndex={0}
                          aria-label={`Send a packet from Network ${n} host ${i + 1}`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') sendPing(n, hx);
                          }}
                        >
                          <rect
                            x={hx - 40}
                            y={540}
                            width={80}
                            height={42}
                            rx={4}
                            strokeWidth={2}
                            className="fill-sky-200 stroke-sky-700 transition-colors hover:fill-sky-300"
                          />
                          <text x={hx} y={566} textAnchor="middle" fontSize={13} fill="#0f172a" pointerEvents="none">
                            Host
                          </text>
                        </g>
                      </g>
                    ))}
                    <text x={SW_CX[n]} y={610} textAnchor="middle" fontSize={13} fill="#475569">
                      {step >= 1
                        ? `Clients: GW = ${VIP[n]}`
                        : `Clients: GW = ${IFACE_IP[n === 1 ? 'R1' : 'R2'][n]} (one real router)`}
                    </text>
                  </g>
                ))}

                {/* Step-specific callouts */}
                {step === 2 && (
                  <g>
                    <rect x={398} y={196} width={244} height={28} rx={8} fill="#ffffff" stroke="#94a3b8" />
                    <text x={520} y={215} textAnchor="middle" fontSize={12} fontWeight={600} fill="#334155">
                      Hello → 224.0.0.2 · UDP 1985 · every 3 s
                    </text>
                  </g>
                )}
                {step === 4 &&
                  ([1, 2] as NetId[]).map((n) => (
                    <g key={`arp-note-${n}`}>
                      <rect x={SW_CX[n] - 118} y={472} width={236} height={52} rx={8} fill="#ffffff" fillOpacity={0.96} stroke="#f59e0b" strokeWidth={1.4} />
                      <text x={SW_CX[n]} y={492} textAnchor="middle" fontSize={12} fontWeight={600} fill="#92400e">
                        {`ARP: who-has ${VIP[n]} ?`}
                      </text>
                      <text x={SW_CX[n]} y={512} textAnchor="middle" fontSize={12} fontWeight={600} fill="#15803d">
                        {`${scene.g[n].active} replies: ${VMAC[n]}`}
                      </text>
                    </g>
                  ))}

                {renderBanner()}

                {/* Animated packets (re-mounted per step so every animation restarts) */}
                <g key={`anim-${step}-${preempt}`}>
                  {renderHellos()}
                  {renderArp()}
                  {renderStreams()}
                </g>

                {/* User-triggered packets */}
                {pings.map((p) => {
                  const via = scene.via[p.n];
                  if (!via) return null;
                  return via === 'blackhole' ? (
                    <Pkt key={p.id} once path={toRouterPath(p.n, 'R1', p.hx)} color="#e11d48" dur={2.6} start={0} end={0.95} r={8} />
                  ) : (
                    <Pkt key={p.id} once path={dataPath(p.n, via, p.hx)} color="#d946ef" dur={3} start={0} end={0.97} r={8} />
                  );
                })}
              </svg>
            )}
          </div>
        </div>

        {/* Legend / ping message (load balancing) */}
        {activeTab === 'load-balance' && (
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-1 w-6 rounded bg-green-600" /> Active path
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0 w-6 border-t-2 border-dashed border-amber-500" /> Standby path
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-indigo-500" /> Group 10 / Net 1
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-sky-500" /> Group 20 / Net 2
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-fuchsia-500" /> Your packet
              </span>
              <span className="text-slate-400">Click a host to send a packet · click a router to inspect it</span>
            </div>
            <div
              className={`min-h-[34px] rounded-lg px-3 py-2 text-xs transition-colors ${
                pingMsg ? 'bg-fuchsia-50 text-fuchsia-900 ring-1 ring-fuchsia-200' : 'bg-transparent text-transparent'
              }`}
              aria-live="polite"
            >
              {pingMsg || '.'}
            </div>
          </div>
        )}
      </div>

      {/* ── ELECTION TAB: live election trace ── */}
      {activeTab === 'election' && (
        <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-2 text-xs font-semibold text-slate-900">How the election is being decided right now</div>
          <ol className="space-y-1.5 text-xs leading-relaxed text-slate-600">
            {electionTrace().map((line, i) => (
              <li key={i} className="rounded-md bg-slate-50 px-3 py-1.5">
                {line}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* ── LOAD BALANCING TAB: walkthrough controls + explanation ── */}
      {activeTab === 'load-balance' && (
        <>
          {/* Control bar */}
          <div className="w-full rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goTo(step - 1)}
                  disabled={step === 0}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ◀ Back
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold text-white ${
                    playing ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'
                  }`}
                >
                  {playing ? 'Pause' : step >= STEPS.length - 1 ? 'Replay' : 'Play all'}
                </button>
                <button
                  type="button"
                  onClick={() => goTo(step + 1)}
                  disabled={step === STEPS.length - 1}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next ▶
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    goTo(0);
                  }}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Restart
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                  <span className="px-1.5 text-[11px] font-semibold text-slate-500">Speed</span>
                  {[0.5, 1, 2].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSpeed(s)}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                        speed === s ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {s}×
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={preempt}
                  onClick={() => setPreempt((p) => !p)}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <span
                    className={`relative inline-block h-4 w-7 rounded-full transition-colors ${
                      preempt ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${
                        preempt ? 'left-3.5' : 'left-0.5'
                      }`}
                    />
                  </span>
                  Preempt {preempt ? 'on' : 'off'}
                </button>
              </div>
            </div>

            {/* Step chips */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {STEPS.map((s, i) => (
                <button
                  key={s.tab}
                  type="button"
                  onClick={() => goTo(i)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    i === step
                      ? 'bg-indigo-600 text-white'
                      : i < step
                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {i + 1}. {s.tab}
                </button>
              ))}
            </div>
          </div>

          {/* Explanation + CLI */}
          <div className="grid w-full gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-[11px] font-semibold text-slate-400">
                Step {step + 1} of {STEPS.length}
              </div>
              <h4 className="mt-0.5 text-base font-semibold text-slate-900">{current.title}</h4>
              <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-slate-600">
                {current.points.map((p, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded-lg bg-indigo-50 px-3 py-2 text-xs leading-relaxed text-indigo-900 ring-1 ring-indigo-100">
                <span className="font-semibold">Watch the diagram: </span>
                {current.watch}
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-lg bg-slate-100 p-1">
                    {(['R1', 'R2'] as RId[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setInspect(r)}
                        className={`rounded-md px-3 py-1 text-xs font-semibold ${
                          inspect === r ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <div className="inline-flex rounded-lg bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setCliTab('brief')}
                      className={`rounded-md px-3 py-1 text-xs font-semibold ${
                        cliTab === 'brief' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      show standby brief
                    </button>
                    <button
                      type="button"
                      onClick={() => setCliTab('config')}
                      className={`rounded-md px-3 py-1 text-xs font-semibold ${
                        cliTab === 'config' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Config
                    </button>
                  </div>
                </div>
                <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-emerald-200">
                  {cliTab === 'brief' ? briefText(inspect, scene, preempt) : configText(inspect, preempt)}
                </pre>
                <div className="mt-2 text-[11px] text-slate-400">
                  Live output: it changes as you move through the steps or flip the preempt switch.
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-2 text-xs font-semibold text-slate-900">Event log</div>
                <ol className="max-h-44 space-y-1 overflow-y-auto pr-1 text-xs">
                  {STEPS.slice(0, step + 1).map((s, i) => (
                    <li
                      key={s.tab}
                      className={`flex gap-2 rounded-md px-2 py-1 ${
                        i === step ? 'bg-indigo-50 text-indigo-900' : 'text-slate-500'
                      }`}
                    >
                      <span className="shrink-0 font-mono text-[10px] font-bold">#{i + 1}</span>
                      <span>{s.log}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Compact HSRP Protocol Specs Strip */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Group Range', value: '0–255 (up to 16/router)' },
          { label: 'Hello / Holddown', value: '3 sec / 10 sec' },
          { label: 'Transport', value: 'UDP 1985 · 224.0.0.2' },
          { label: 'Default Priority', value: '100 (Highest wins)' },
        ].map((spec) => (
          <div key={spec.label} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{spec.label}</div>
            <div className="mt-0.5 font-mono text-xs font-bold text-slate-800">{spec.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}