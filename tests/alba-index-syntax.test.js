"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync(require("node:path").join(__dirname, "..", "index.html"), "utf8");
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
let checked = 0;
for (const match of scripts) {
  if (/\bsrc\s*=/.test(match[1])) continue;
  const source = match[2].trim();
  if (!source) continue;
  try {
    new vm.Script(source, { filename: "index.html:inline-script-" + (checked + 1) });
    checked++;
  } catch (error) {
    throw new Error("Erreur de syntaxe dans un script intégré de index.html : " + error.message + (error.stack ? " | " + error.stack : ""));
  }
}
assert.ok(checked > 0, "Aucun script intégré n'a été contrôlé.");
process.stdout.write("OK  " + checked + " script(s) intégré(s) de index.html analysé(s).\n");
