const assert = require("node:assert");
const fs = require("node:fs");
const analyze = require("./analyze.js");

const { apps, skipped } = analyze(fs.readFileSync(`${__dirname}/sample.ndjson`, "utf8") + "\nnot json\n{\"type\":\"other\"}\nnull\n");
assert.deepEqual(apps.map((a) => a.app), ["com.example.weather", "com.example.reader"]);
assert.equal(apps[0].flagged, 1);
assert.equal(apps[0].domains[0].domain, "metrics.example.net");
assert.deepEqual(apps[0].access, { location: 1 });
assert.equal(apps[1].domains[0].byApp, false);
assert.equal(skipped, 3);
assert.deepEqual(analyze(""), { apps: [], skipped: 0 });
console.log("ok");
