const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const navRule = html.match(/\.main-nav\s*\{[^}]*position:fixed[^}]*bottom:0[^}]*\}/);
assert.ok(navRule, "mobile navigation must stay fixed at the bottom of the screen");
assert.match(navRule[0], /env\(safe-area-inset-bottom\)/,
  "fixed navigation must respect the device safe area");

const mobileClearance = html.match(/@media\s*\(max-width:\s*520px\)\s*\{\s*main\s*\{\s*padding-bottom:\s*calc\(112px\s*\+\s*env\(safe-area-inset-bottom\)\)\s*\}\s*\}/);
assert.ok(mobileClearance,
  "main content must have enough bottom padding to remain clear of the fixed mobile navigation");
assert.ok(html.lastIndexOf(mobileClearance[0]) > html.indexOf("main{padding:16px 13px 36px}"),
  "mobile content clearance must override the earlier compact main padding");

console.log("ALBA mobile navigation clearance: OK");
