const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const helperStart = html.indexOf("function albaTailleBase64(base64)");
const start = html.indexOf("function albaValiderStructureSauvegarde(data)");
const end = html.indexOf("async function importerSauvegarde()", start);
assert.ok(helperStart >= 0 && start > helperStart && end > start, "backup helpers and structure validator must exist before restore");
const mapsStart = html.indexOf("function albaValiderRepereMaps");
const mapsEnd = html.indexOf("let albaMapsStockageCorrompu", mapsStart);
assert.ok(mapsStart >= 0 && mapsEnd > mapsStart, "MAPS validator must exist");
const source = "function albaTailleBase64(base64){const padding=base64.endsWith(\"==\")?2:base64.endsWith(\"=\")?1:0;return Math.floor(base64.length*3/4)-padding;}\\n" + html.slice(mapsStart, mapsEnd) + html.slice(start, end);
const context = {};
vm.createContext(context);
vm.runInContext(source, context);

const valid = {
  format: "ALBA_BACKUP",
  version: 1,
  projets: [{ id: "ALBA-TEST-001", nom: "Villa fictive" }],
  documents: [{ id: "DOC-1", projetId: "ALBA-TEST-001", nomFichier: "plan.pdf", taille: 5, fichierBase64: "SGVsbG8=" }],
  plans: {},
  releves3D: {},
  reperagesMAPS: []
};
assert.equal(context.albaValiderStructureSauvegarde(valid), true);

function rejects(mutator, message) {
  const data = structuredClone(valid);
  mutator(data);
  assert.throws(() => context.albaValiderStructureSauvegarde(data), message);
}

rejects(data => { data.format = "OTHER"; }, /Format ou version/);
rejects(data => { data.version = 2; }, /Format ou version/);
rejects(data => { data.projets = {}; }, /Listes de chantiers/);
rejects(data => { data.projets.push({ id: "ALBA-TEST-001" }); }, /Identifiant de chantier en double/);
rejects(data => { data.projets[0] = { nom: "Sans identifiant" }; }, /Chantier sans identifiant/);
rejects(data => { data.documents.push({ id: "DOC-1", projetId: "ALBA-TEST-001", nomFichier: "empty.bin", taille: 0, fichierBase64: "" }); }, /Identifiant de document en double/);
rejects(data => { data.documents[0].fichierBase64 = "not base64!"; }, /Base64 invalide/);
rejects(data => { data.documents[0].fichierBase64 = "SGVsbG8"; }, /Base64 invalide/);
rejects(data => { data.plans = []; }, /Structure des plans/);
rejects(data => { data.releves3D = null; }, /Structure des relevés 3D/);
rejects(data => { data.reperagesMAPS = {}; }, /Structure des repérages MAPS/);

rejects(data => { data.documents[0].fichierBase64 = ""; data.documents[0].taille = 0; }, /Fichier vide/);

console.log("ALBA backup integrity runtime tests: OK");
