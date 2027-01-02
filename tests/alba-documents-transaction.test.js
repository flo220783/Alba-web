const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const start = html.indexOf("function albaAttendreTransactionDocuments(tx)");
const end = html.indexOf("async function documentsDuChantier", start);
assert.ok(start >= 0 && end > start, "IndexedDB transaction and bulk-read helpers must exist");
const helper = html.slice(start, end);
assert.match(helper, /tx\.oncomplete=\(\)=>resolve\(true\)/, "transaction completion must be handled");
assert.match(helper, /async function albaLireTousDocuments/, "bulk document reads must use a shared helper");
assert.match(html.slice(html.indexOf("async function enregistrerDocument"), html.indexOf("async function afficherDocuments")), /await albaAttendreTransactionDocuments\(tx\)/, "document writes must await transaction completion");
assert.match(html.slice(html.indexOf("async function supprimerDocument"), html.indexOf("ALBA COST v0.1")), /await albaAttendreTransactionDocuments\(tx\)/, "document deletes must await transaction completion");
assert.match(html.slice(html.indexOf("function ouvrirBaseDocuments()"), html.indexOf("async function documentsDuChantier")), /onversionchange/, "database connection must close on version changes");
assert.match(html.slice(html.indexOf("function ouvrirBaseDocuments()"), html.indexOf("async function documentsDuChantier")), /onblocked/, "blocked database upgrades must be surfaced");
assert.match(html.slice(html.indexOf("async function exporterSauvegarde"), html.indexOf("function albaValiderStructureSauvegarde")), /albaLireTousDocuments\(db\)/, "backup export must wait for the full read transaction");
assert.match(html.slice(html.indexOf("async function importerSauvegarde"), html.indexOf("async function abrirBaseDocumentosSeguro")), /albaLireTousDocuments\(db\)/, "restore rollback snapshot must wait for the full read transaction");
const upload = html.slice(html.indexOf("async function enregistrerDocument"), html.indexOf("async function afficherDocuments"));
assert.match(upload, /file\.size<=0/, "empty uploads must be rejected");
assert.match(upload, /if\(!titre\)/, "documents must have a non-empty title");

const context = vm.createContext({ Promise, Error, Array });
vm.runInContext(helper, context);
const getStart = html.indexOf("async function albaLireDocument(db,id)");
const getEnd = html.indexOf("async function recupererDocument", getStart);
assert.ok(getStart >= 0 && getEnd > getStart, "single-document transaction-safe reader must exist");
vm.runInContext(html.slice(getStart, getEnd), context);

function fakeDb(mode, value) {
  return {
    transaction() {
      const tx = { oncomplete: null, onerror: null, onabort: null, error: null };
      tx.objectStore = () => ({
        getAll() { return makeRequest(tx, mode, value); },
        get() { return makeRequest(tx, mode, value); }
      });
      return tx;
    }
  };
}
function makeRequest(tx, mode, value) {
  const req = { onsuccess: null, onerror: null, result: undefined, error: null };
  queueMicrotask(() => {
    if (mode === "request-error") {
      req.error = new Error("request failed");
      req.onerror?.();
      tx.error = req.error;
      tx.onabort?.();
    } else {
      req.result = value;
      req.onsuccess?.();
      queueMicrotask(() => {
        if (mode === "abort") {
          tx.error = new Error("transaction aborted");
          tx.onabort?.();
        } else {
          tx.oncomplete?.();
        }
      });
    }
  });
  return req;
}

async function run() {
  const complete = { oncomplete: null, onerror: null, onabort: null, error: null };
  const p0 = context.albaAttendreTransactionDocuments(complete);
  complete.oncomplete();
  assert.equal(await p0, true);
  const failed = { oncomplete: null, onerror: null, onabort: null, error: new Error("quota") };
  const p1 = context.albaAttendreTransactionDocuments(failed);
  failed.onerror();
  await assert.rejects(p1, /quota/);
  const aborted = { oncomplete: null, onerror: null, onabort: null, error: new Error("aborted") };
  const p2 = context.albaAttendreTransactionDocuments(aborted);
  aborted.onabort();
  await assert.rejects(p2, /aborted/);

  assert.deepEqual(await context.albaLireTousDocuments(fakeDb("complete", [{ id: "doc-1" }])), [{ id: "doc-1" }]);
  await assert.rejects(context.albaLireTousDocuments(fakeDb("abort", [])), /transaction aborted/);
  assert.deepEqual(await context.albaLireDocument(fakeDb("complete", { id: "doc-2" }), "doc-2"), { id: "doc-2" });
  await assert.rejects(context.albaLireDocument(fakeDb("abort", null), "missing"), /transaction aborted/);
  console.log("ALBA IndexedDB document transaction safety: OK");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
