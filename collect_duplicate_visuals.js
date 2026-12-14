#!/usr/bin/env node
/**
 * Collects ONLY the visual files for the 20 duplicated components and writes
 * them, with full contents, one after another into a .txt file.
 *
 * Usage (from your project root, ~/Downloads/ccna-study-guide):
 *   node collect_duplicate_visuals.js
 *   node collect_duplicate_visuals.js components -o duplicate_visual_files.txt
 *
 * Matching is STRICT:
 *   1. a file named exactly <Component>.tsx / .jsx / .ts / .js  (anywhere under the search folder)
 *   2. only if no such file exists: a file that EXPORTS the component
 *      (export default function X / export const X / export default X).
 *      Files that merely import or use X are never picked up.
 * If neither is found, it is listed as NOT FOUND (nothing else is dumped).
 */
const fs = require("fs");
const path = require("path");

const DUPES = {
  "dhcp-configuration-on-cisco-router-mls": ["DhcpServerConfig", "DhcpCiscoIosConfigVisual"],
  "arp-spoofing-and-dynamic-arp-inspection": ["ArpSpoofingDaiVisual", "DynamicArpInspectionVisual"],
  "eigrp-configuration-neighbourship-conditions-verification": ["EigrpConfigWildcardAutoSummaryVisual", "EigrpNeighbourshipVisual"],
  "eigrp-load-balancing-equal-cost-vs-unequal-cost-verification": ["EigrpVarianceLoadBalancingVisual", "EigrpLoadBalancingVisual"],
  "ospf-introduction-open-shortest-path-first-link-state-routing-protocol": ["OspfFundamentalsVisual", "OspfIntroductionVisual"],
  "ospf-cost-calculation-reference-bandwidth-adjustment": ["OspfMetricCostVisual", "OspfCostRefBandwidthVisual"],
  "ospf-adjacency-states-down-init-two-way-exstart-exchange-loading-full": ["OspfRouterIdAndStatesVisual", "OspfAdjacencyStatesVisual"],
  "ospf-stub-areas-lsa-filtering": ["OspfSpecialAreaTypesVisual", "OspfStubAreasLsaFilteringVisual"],
  "ospf-basic-configuration-wildcard-masks-neighborship-conditions": ["OspfConfigWildcardPassiveVisual", "OspfBasicConfigWildcardVisual"],
  "port-security-violation-modes-and-recovery": ["PortSecurityViolationRecoveryVisual", "PortSecurityVisual"],
};

const EXTS = [".tsx", ".jsx", ".ts", ".js"];
const SKIP = new Set(["node_modules", ".git", "dist", "build", ".next", "out", "coverage"]);

// ---- args ----
const args = process.argv.slice(2);
let outFile = "duplicate_visual_files.txt";
let root = "components";
for (let i = 0; i < args.length; i++) {
  if (args[i] === "-o") outFile = args[++i];
  else root = args[i];
}
if (!fs.existsSync(root)) {
  // fall back to whole project if "components" doesn't exist here
  root = ".";
}

// ---- index files ----
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP.has(e.name)) walk(path.join(dir, e.name));
    } else if (EXTS.includes(path.extname(e.name))) {
      files.push(path.join(dir, e.name));
    }
  }
})(root);

const cache = new Map();
const read = (p) => {
  if (!cache.has(p)) cache.set(p, fs.readFileSync(p, "utf8"));
  return cache.get(p);
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function findFiles(comp) {
  // 1. exact filename match
  const byName = files.filter((f) => path.basename(f, path.extname(f)) === comp);
  if (byName.length) return { how: "filename", list: byName };
  // 2. file that EXPORTS the component (not merely uses/imports it)
  const re = new RegExp(
    "export\\s+default\\s+(?:async\\s+)?(?:function|class)\\s+" + esc(comp) + "\\b" +
      "|export\\s+(?:const|let|function|class)\\s+" + esc(comp) + "\\b" +
      "|export\\s+default\\s+" + esc(comp) + "\\s*;?\\s*$" +
      "|export\\s*\\{[^}]*\\b" + esc(comp) + "\\b[^}]*\\}",
    "m"
  );
  const byExport = files.filter((f) => re.test(read(f)));
  return { how: "exports it", list: byExport };
}

// ---- write ----
const bar = "=".repeat(100);
const dash = "-".repeat(100);
let out = "";
const missing = [];
let total = 0;

for (const [slug, comps] of Object.entries(DUPES)) {
  out += `\n${bar}\nSLUG: ${slug}   (${comps.length} visuals)\n${bar}\n`;
  comps.forEach((comp, i) => {
    total++;
    out += `\n########## [${i + 1}] ${comp} ##########\n`;
    const { how, list } = findFiles(comp);
    if (!list.length) {
      out += "!! FILE NOT FOUND !!\n";
      missing.push(`${comp}  (${slug})`);
      return;
    }
    for (const f of list) {
      const text = read(f);
      const lines = text.split("\n").length;
      out += `FILE: ${path.relative(".", f)}   [found by ${how}, ${lines} lines]\n${dash}\n${text}\n${dash}\nEND OF FILE: ${path.relative(".", f)}\n`;
    }
  });
}

const header =
  `${Object.keys(DUPES).length} duplicated slugs, ${total} visual components\n` +
  `Searched ${files.length} source files under ${path.resolve(root)}\n`;
const footer = missing.length
  ? `\n\n${bar}\nNOT FOUND (${missing.length})\n${bar}\n${missing.map((m) => "  " + m).join("\n")}\n`
  : "";
fs.writeFileSync(outFile, header + out + footer);

console.log(`Wrote ${outFile}`);
console.log(`Found ${total - missing.length}/${total} components`);
missing.forEach((m) => console.log("  NOT FOUND:", m));