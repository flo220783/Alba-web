"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const context = {};
for (const file of [
  "modules/alba-visit3d-interior.js",
  "modules/alba-visit3d-interior-adapter.js"
]) {
  const fullPath = path.join(__dirname, "..", file);
  vm.runInNewContext(fs.readFileSync(fullPath, "utf8"), context, { filename: fullPath });
}

const adapter = context.ALBA_VISIT3D_INTERIOR_ADAPTER;
assert.ok(adapter, "L'adaptateur ALBA VISIT 3D doit être exposé.");

function input(overrides = {}) {
  return {
    id: "wall-1",
    type: "partition",
    name: "Cloison test",
    length: 5,
    height: 2.5,
    thickness: 0.1,
    source: "measured",
    placement: { axis: "x", start: 0, offset: 1, baseHeight: 0 },
    openings: [],
    ...overrides
  };
}

function check(name, fn) {
  try {
    fn();
    process.stdout.write("OK  " + name + "\n");
  } catch (error) {
    process.stderr.write("KO  " + name + " — " + error.message + "\n");
    process.exitCode = 1;
  }
}

check("ajout : la paroi est enregistrée dans la zone", () => {
  const zone = { id: "zone-1", zone: "Cuisine", parois: [] };
  const metrics = adapter.addWall(zone, input());
  assert.equal(zone.parois.length, 1);
  assert.equal(zone.parois[0].id, "wall-1");
  assert.equal(metrics.netArea, 12.5);
});

check("ajout en double : aucun doublon n'est créé", () => {
  const zone = { parois: [] };
  adapter.addWall(zone, input());
  assert.throws(() => adapter.addWall(zone, input()), /existe déjà/);
  assert.equal(zone.parois.length, 1);
});

check("modification : identifiant conservé et métrés recalculés", () => {
  const zone = { parois: [] };
  adapter.addWall(zone, input());
  const metrics = adapter.updateWall(zone, "wall-1", input({ id: "autre-id", length: 6 }));
  assert.equal(zone.parois.length, 1);
  assert.equal(zone.parois[0].id, "wall-1");
  assert.equal(zone.parois[0].length, 6);
  assert.equal(metrics.netArea, 15);
});

check("modification d'une paroi absente : refus explicite", () => {
  const zone = { parois: [] };
  assert.throws(() => adapter.updateWall(zone, "missing", input()), /introuvable/);
});

check("suppression : seule la paroi ciblée est retirée", () => {
  const zone = { parois: [] };
  adapter.addWall(zone, input({ id: "wall-1" }));
  adapter.addWall(zone, input({ id: "wall-2", name: "Deuxième cloison" }));
  assert.equal(adapter.removeWall(zone, "wall-1"), true);
  assert.equal(zone.parois.length, 1);
  assert.equal(zone.parois[0].id, "wall-2");
  assert.equal(adapter.removeWall(zone, "wall-1"), false);
});

check("synthèse projet : agrège les zones et conserve leur provenance", () => {
  const zones = [
    { zone: "Cuisine", parois: [input({ id: "kitchen-wall", length: 5 })] },
    { zone: "Chambre", parois: [input({ id: "bedroom-wall", length: 4 })] }
  ];
  const report = adapter.summarizeProject(zones);
  assert.equal(report.totals.count, 2);
  assert.equal(report.totals.netArea, 22.5);
  assert.equal(report.walls[0].zone, "Cuisine");
  assert.equal(report.walls[1].zone, "Chambre");
});

check("zone sans parois : synthèse vide et exploitable", () => {
  const report = adapter.summarizeZone({ zone: "Entrée" });
  assert.equal(report.totals.count, 0);
  assert.equal(report.totals.netArea, 0);
});

process.stdout.write("\nFin des tests adaptateur ALBA VISIT 3D.\n");
