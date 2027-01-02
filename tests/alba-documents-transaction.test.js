const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const start = html.indexOf("function albaAttendreTransactionDocuments(tx)");
const end = html.indexOf("async function documentsDuChantier", start);
assert.ok(start >= 0 && end > start, "IndexedDB transaction guard must exist");
const helper = html.slice(start, end);
assert.match(helper, /tx\.oncomplete=\(\)=>resolve\(true\)/, "transaction completion must be handled");
assert.match(helper, /async function albaLireTousDocuments\(db\)/, "all document reads must use the shared transaction-safe reader");
assert.match(helper, /attente\.then\(\(\)=>\{if\(erreur\)reject\(erreur\);else if\(resultat===null\)reject\(new Error\("Lecture IndexedDB terminée sans résultat"\)\);else resolve\(resultat\);\},reject\)/, "document reads must wait for transaction completion and surface request errors");
assert.equal((html.match(/\.getAll\(\)/g) || []).length, 1, "all document getAll reads must be centralized in the safe reader");
assert.match(html.slice(html.indexOf("async function documentsDuChantier"), html.indexOf("function formulaireDocument")), /await albaLireTousDocuments\(db\)/, "project document lists must use the shared safe reader");
assert.match(html.slice(html.indexOf("async function exporterSauvegarde"), html.indexOf("function albaValiderStructureSauvegarde")), /await albaLireTousDocuments\(db\)/, "backup export must use the shared safe reader");
assert.match(html.slice(html.indexOf("async function importerSauvegarde"), html.indexOf("async function abrirBaseDocumentosSeguro")), /await albaLireTousDocuments\(db\)/, "restore rollback snapshots must use the shared safe reader");
assert.match(html.slice(html.indexOf("async function enregistrerDocument"), html.indexOf("async function afficherDocuments")), /await albaAttendreTransactionDocuments\(tx\)/, "document writes must await transaction completion");
assert.match(html.slice(html.indexOf("async function supprimerDocument"), html.indexOf("ALBA COST v0.1")), /await albaAttendreTransactionDocuments\(tx\)/, "document deletes must await transaction completion");
assert.match(html.slice(html.indexOf("function ouvrirBaseDocuments()"), html.indexOf("async function documentsDuChantier")), /onversionchange/, "database connection must close on version changes");
assert.match(html.slice(html.indexOf("function ouvrirBaseDocuments()"), html.indexOf("async function documentsDuChantier")), /onblocked/, "blocked database upgrades must be surfaced");

const context = vm.createContext({ Promise, Error });
vm.runInContext(helper, context);
async function run() {
  const complete = { oncomplete: null, onerror: null, onabort: null, error: null };
  const p0 = context.albaAttendreTransactionDocuments(complete);
  complete.oncomplete();
  const success = await p0;
  assert.equal(success, true);
  const failed = { oncomplete: null, onerror: null, onabort: null, error: new Error("quota") };
  const p1 = context.albaAttendreTransactionDocuments(failed);
  failed.onerror();
  await assert.rejects(p1, /quota/);
  const aborted = { oncomplete: null, onerror: null, onabort: null, error: new Error("aborted") };
  const p2 = context.albaAttendreTransactionDocuments(aborted);
  aborted.onabort();
  await assert.rejects(p2, /aborted/);
  console.log("ALBA IndexedDB document transaction safety: OK");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
