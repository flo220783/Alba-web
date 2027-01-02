const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

const exportStart = html.indexOf("async function exporterSauvegarde()");
const importStart = html.indexOf("async function importerSauvegarde()");
const documentsStart = html.indexOf("async function abrirBaseDocumentosSeguro()");
assert.ok(exportStart >= 0 && importStart > exportStart && documentsStart > importStart,
  "backup export and import functions must exist in the expected order");

const exporter = html.slice(exportStart, importStart);
const importer = html.slice(importStart, documentsStart);

assert.match(exporter, /format:\s*"ALBA_BACKUP"/, "backup must declare its format");
assert.match(exporter, /version:\s*1/, "backup must declare its schema version");
assert.match(exporter, /projets\s*,/, "backup must include projects and chantier records");
assert.match(exporter, /documents\s*,/, "backup must include documents");
assert.match(exporter, /fichierBase64/, "backup must preserve document file bytes");
assert.match(exporter, /plans:\s*albaPlanLoadAll\(\)/, "backup must include 2D plans");
assert.match(exporter, /releves3D:\s*albaVisit3DLoadAll\(\)/, "backup must include 3D surveys");
assert.match(exporter, /reperagesMAPS:/, "backup must include map locations");

assert.match(importer, /albaValiderStructureSauvegarde\(data\)/, "restore must validate the backup before writing");
assert.match(html, /data\.format!=="ALBA_BACKUP"/, "backup validator must reject an unknown format");
assert.match(html, /data\.version!==1/, "backup validator must reject an unsupported version");
assert.match(html, /Array\.isArray\(data\.projets\)/, "backup validator must validate project data");
assert.match(html, /Array\.isArray\(data\.documents\)/, "backup validator must validate document data");
assert.match(importer, /store\.clear\(\)/, "restore must replace the local document collection");
assert.match(importer, /stockageAvant/, "restore must snapshot all local storage values before writing");
assert.match(importer, /ALBA_PLAN_KEY/, "restore rollback must cover saved 2D plans");
assert.match(importer, /ALBA_VISIT3D_KEY/, "restore rollback must cover saved 3D surveys");
assert.match(importer, /documentsAvant/, "restore must snapshot existing IndexedDB documents");
assert.match(importer, /Retour arrière IndexedDB impossible/, "restore must attempt to roll back documents after a later failure");
assert.match(importer, /Object\.entries\(stockageAvant\)/, "restore must restore every previous local storage value");
assert.match(importer, /Identifiant de document en double/, "restore must reject duplicate document identifiers");
assert.match(importer, /new File\(\[contenu\],d\.nomFichier/, "restore must preserve the original document filename and file metadata");


assert.match(importer, /albaValiderStructureSauvegarde\(data\)/, "restore must validate the complete backup structure before writing");
assert.match(html, /function albaValiderStructureSauvegarde\(data\)/, "backup structure validation must be independently testable");
assert.match(html, /Identifiant de chantier en double/, "restore must reject duplicate project identifiers");
assert.match(html, /Base64 invalide pour le document/, "restore must reject malformed document payloads");
assert.match(html, /Structure des plans invalide/, "restore must reject malformed plan collections");
assert.match(html, /Structure des relevés 3D invalide/, "restore must reject malformed 3D collections");

console.log("ALBA local backup and restore coverage: OK");
