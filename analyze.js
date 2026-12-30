// Reads the text of an iPhone App Privacy Report export (.ndjson) and returns one entry per app.
function analyze(text) {
  const apps = new Map();
  const seen = new Set();
  let skipped = 0;
  const entry = (id) => {
    if (!apps.has(id)) apps.set(id, { app: id, domains: new Map(), access: new Map() });
    return apps.get(id);
  };

  for (const line of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (!line.trim()) continue;
    let r;
    try {
      r = JSON.parse(line);
    } catch {
      skipped++;
      continue;
    }
    if (r?.type === "networkActivity" && r.bundleID && r.domain) {
      const domains = entry(r.bundleID).domains;
      const d = domains.get(r.domain) ?? { domain: r.domain, owner: "", hits: 0, flagged: false, byApp: false };
      d.owner ||= r.domainOwner ?? "";
      d.hits += Number(r.hits) || 0;
      d.flagged ||= r.domainType === 1;
      d.byApp ||= r.initiatedType === "AppInitiated";
      domains.set(r.domain, d);
    } else if (r?.type === "access" && r.accessor?.identifier && r.category) {
      const access = entry(r.accessor.identifier).access;
      // One use is two lines (intervalBegin, intervalEnd) with the same identifier: count it once.
      const key = JSON.stringify([r.accessor.identifier, r.category, r.identifier]);
      if (r.identifier ? seen.has(key) : r.kind === "intervalEnd") continue;
      seen.add(key);
      access.set(r.category, (access.get(r.category) ?? 0) + 1);
    } else {
      skipped++;
    }
  }

  const list = [...apps.values()].map((a) => {
    const domains = [...a.domains.values()].sort((x, y) => y.flagged - x.flagged || y.hits - x.hits);
    return { app: a.app, domains, flagged: domains.filter((d) => d.flagged).length, access: Object.fromEntries(a.access) };
  });
  list.sort((x, y) => y.flagged - x.flagged || y.domains.length - x.domains.length || x.app.localeCompare(y.app));
  return { apps: list, skipped };
}

if (typeof module !== "undefined") {
  module.exports = analyze;
  if (require.main === module) {
    const file = process.argv[2];
    if (!file) {
      console.error("Usage: node analyze.js report.ndjson");
      process.exit(1);
    }
    const { apps, skipped } = analyze(require("node:fs").readFileSync(file, "utf8"));
    for (const a of apps) {
      const uses = Object.entries(a.access).map(([k, n]) => `${k} ${n}x`).join(", ");
      console.log(`\n${a.app}: ${a.domains.length} domains, ${a.flagged} flagged by Apple${uses ? `, used ${uses}` : ""}`);
      for (const d of a.domains) {
        console.log(`  ${d.flagged ? "!" : " "} ${String(d.hits).padStart(5)}  ${d.domain}${d.owner ? ` (${d.owner})` : ""}${d.byApp ? "" : "  [opened by you, not by the app]"}`);
      }
    }
    if (skipped) console.log(`\n${skipped} lines were not readable and were skipped.`);
  }
}
