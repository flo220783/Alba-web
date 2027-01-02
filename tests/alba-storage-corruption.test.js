const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const start = html.indexOf('const CLE="alba_projects_v02";');
const end = html.indexOf("function echapper(v)", start);
assert.ok(start >= 0 && end > start, "project storage functions must be present");
const source = `const ALBA_PLAN_KEY="alba_plans_v01"; const ALBA_VISIT3D_KEY="alba_visit3d_v01"; const albaStockagesObjetsCorrompus={};\n` + html.slice(start, end);

function makeContext(raw) {
  const values = new Map(raw === undefined ? [] : [["alba_projects_v02", raw]]);
  const alerts = [];
  let writes = 0;
  const context = {
    localStorage: {
      getItem: key => values.has(key) ? values.get(key) : null,
      setItem: (key, value) => { writes++; values.set(key, String(value)); },
    },
    alert: message => alerts.push(String(message)),
    setTimeout: fn => fn(),
    afficher: () => {},
    JSON,
    Array,
    Error,
    albaStockagesObjetsCorrompus: { alba_plans_v01: false, alba_visit3d_v01: false }
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  return { context, values, alerts, get writes() { return writes; } };
}

const corruptRaw = "{ chantier illisible";
const corrupt = makeContext(corruptRaw);
assert.equal(vm.runInContext("albaStockageProjetsCorrompu", corrupt.context), true);
assert.equal(vm.runInContext("projets.length", corrupt.context), 0);
assert.equal(corrupt.values.get("alba_projects_v02"), corruptRaw, "corrupt raw data must remain untouched");
assert.equal(corrupt.alerts.length, 1, "the user must be warned at startup");
assert.equal(corrupt.context.sauvegarder(), false, "writes must be blocked while project data is corrupt");
assert.equal(corrupt.values.get("alba_projects_v02"), corruptRaw, "a save must never overwrite corrupt data");
assert.equal(corrupt.writes, 0);

const wrongShape = makeContext('{"id":"not-an-array"}');
assert.equal(vm.runInContext("albaStockageProjetsCorrompu", wrongShape.context), true);
assert.equal(wrongShape.context.sauvegarder(), false);
assert.equal(wrongShape.values.get("alba_projects_v02"), '{"id":"not-an-array"}');

const healthy = makeContext('[{"id":"ALBA-TEST-001"}]');
assert.equal(vm.runInContext("albaStockageProjetsCorrompu", healthy.context), false);
assert.equal(vm.runInContext("projets[0].id", healthy.context), "ALBA-TEST-001");
assert.equal(healthy.context.sauvegarder(), true);
assert.equal(healthy.writes, 1);
assert.equal(JSON.parse(healthy.values.get("alba_projects_v02"))[0].id, "ALBA-TEST-001");

const absent = makeContext(undefined);
assert.equal(vm.runInContext("albaStockageProjetsCorrompu", absent.context), false);
assert.deepEqual(Array.from(vm.runInContext("projets", absent.context)), []);

const exporterStart = html.indexOf("async function exporterSauvegarde()");
const importerStart = html.indexOf("async function importerSauvegarde()", exporterStart);
assert.ok(exporterStart >= 0 && importerStart > exporterStart);
const exporter = html.slice(exporterStart, importerStart);
assert.match(exporter, /if\(albaStockageProjetsCorrompu\)/, "export must not create an apparently valid empty backup from corrupt project data");
const importer = html.slice(importerStart, html.indexOf("async function abrirBaseDocumentosSeguro()", importerStart));
assert.match(importer, /albaStockageProjetsCorrompu=false/, "a successful restore must unlock project writes");

console.log("ALBA corrupted local project data protection: OK");
