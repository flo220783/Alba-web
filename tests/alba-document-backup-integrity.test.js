const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

const validatorStart = html.indexOf("function albaValiderFichierDocument(d)");
const validatorEnd = html.indexOf("async function exporterSauvegarde", validatorStart);
assert.ok(validatorStart >= 0 && validatorEnd > validatorStart, "document backup validator must exist");
const validatorSource = html.slice(validatorStart, validatorEnd);
const context = vm.createContext({ Blob, Number, Error });
vm.runInContext(validatorSource, context);
const file = new Blob(["test"], { type: "image/png" });
assert.equal(context.albaValiderFichierDocument({ id: "d1", projetId: "p1", nomFichier: "photo.png", fichier: file, taille: 4, type: "image/png" }), true);
assert.throws(() => context.albaValiderFichierDocument({ id: "d2", projetId: "p1", nomFichier: "missing.png", taille: 4 }), /absent ou illisible/);
assert.throws(() => context.albaValiderFichierDocument({ id: "d3", projetId: "p1", nomFichier: "empty.png", fichier: new Blob([]), taille: 0 }), /vide/);
assert.throws(() => context.albaValiderFichierDocument({ id: "d4", projetId: "p1", nomFichier: "wrong.png", fichier: file, taille: 5 }), /Taille incohérente/);
assert.throws(() => context.albaValiderFichierDocument({ id: "d5", projetId: "p1", nomFichier: "", fichier: file, taille: 4 }), /Nom de fichier absent/);

const base64Start = html.indexOf("function albaTailleBase64(base64)");
const base64End = html.indexOf("async function exporterSauvegarde", base64Start);
assert.ok(base64Start >= 0 && base64End > base64Start, "base64 size helper must exist");
vm.runInContext(html.slice(base64Start, base64End), context);
assert.equal(context.albaTailleBase64("dGVzdA=="), 4);
assert.equal(context.albaTailleBase64(""), 0);

const exportStart = html.indexOf("async function exporterSauvegarde");
const exportEnd = html.indexOf("function albaValiderStructureSauvegarde", exportStart);
const exporter = html.slice(exportStart, exportEnd);
assert.match(exporter, /albaValiderFichierDocument\(d\)/, "export must validate every stored file");
assert.match(exporter, /buffer\.byteLength!==d\.fichier\.size/, "export must detect incomplete file reads");
assert.match(exporter, /JSON\.parse\(cartes\)/, "export must parse map data strictly");
assert.match(exporter, /albaStockagesObjetsCorrompus\?\.\[ALBA_PLAN_KEY\]/, "export must block corrupt plans");
assert.match(exporter, /albaStockagesObjetsCorrompus\?\.\[ALBA_VISIT3D_KEY\]/, "export must block corrupt 3D records");

const validationStart = html.indexOf("function albaValiderStructureSauvegarde");
const validationEnd = html.indexOf("async function importerSauvegarde", validationStart);
const backupValidation = html.slice(validationStart, validationEnd);
const backupContext = vm.createContext({ Set, Error, Number, String, Array, Object });
const mapsHelperStart = html.indexOf("function albaValiderRepereMaps");
const mapsHelperEnd = html.indexOf("let albaMapsStockageCorrompu", mapsHelperStart);
assert.ok(mapsHelperStart >= 0 && mapsHelperEnd > mapsHelperStart, "MAPS backup validator must exist");
vm.runInContext(html.slice(mapsHelperStart, mapsHelperEnd), backupContext);
vm.runInContext("function albaTailleBase64(s){const p=s.endsWith('==')?2:s.endsWith('=')?1:0;return Math.floor(s.length*3/4)-p;}\n"+backupValidation, backupContext);
const valid = { format: "ALBA_BACKUP", version: 1, projets: [{id:"p1"}], documents: [{id:"d1", projetId:"p1", nomFichier:"photo.png", taille:4, fichierBase64:"dGVzdA=="}] };
assert.equal(backupContext.albaValiderStructureSauvegarde(valid), true);
assert.throws(() => backupContext.albaValiderStructureSauvegarde({...valid, documents:[{...valid.documents[0],taille:5}]}), /Taille incohérente/);
assert.throws(() => backupContext.albaValiderStructureSauvegarde({...valid, documents:[{...valid.documents[0],nomFichier:""}]}), /Nom de fichier absent/);
assert.throws(() => backupContext.albaValiderStructureSauvegarde({...valid, documents:[{...valid.documents[0],projetId:null}]}), /Chantier associé absent/);
assert.throws(() => backupContext.albaValiderStructureSauvegarde({...valid, documents:[{...valid.documents[0],projetId:"missing-project"}]}), /Chantier associé introuvable/);
assert.equal(backupContext.albaValiderStructureSauvegarde({...valid,reperagesMAPS:[{id:1,nom:"Repère",lat:43.5,lon:6.2,projectId:"p1"}]}), true);
assert.throws(() => backupContext.albaValiderStructureSauvegarde({...valid,reperagesMAPS:[{id:1,nom:"Repère",lat:43.5,lon:6.2,projectId:"missing"}]}), /Chantier associé introuvable/);
assert.throws(() => backupContext.albaValiderStructureSauvegarde({...valid,reperagesMAPS:[{id:1,nom:"A",lat:43.5,lon:6.2},{id:1,nom:"B",lat:43.6,lon:6.3}]}), /Identifiant de repérage MAPS absent ou en double/);

console.log("ALBA document backup file integrity: OK");
