"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const sourcePath = path.join(__dirname, "..", "modules", "alba-visit3d-interior.js");
const context = {};
vm.runInNewContext(fs.readFileSync(sourcePath, "utf8"), context, { filename: sourcePath });
const engine = context.ALBA_VISIT3D_INTERIOR;
assert.ok(engine, "Le moteur ALBA VISIT 3D doit être exposé.");

function wall(openings) {
  return engine.createWall({
    id: "test-wall",
    type: "partition",
    name: "Paroi de test",
    length: 5,
    height: 2.5,
    thickness: 0.1,
    openings: openings || []
  });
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

check("mur sans ouverture : surface nette 12,5 m²", () => {
  const result = engine.calculateWall(wall());
  assert.equal(result.valid, true);
  assert.equal(result.grossArea, 12.5);
  assert.equal(result.openingsArea, 0);
  assert.equal(result.netArea, 12.5);
});

check("une porte : ouverture déduite du métré", () => {
  const result = engine.calculateWall(wall([
    { id: "door-1", type: "door", width: 0.9, height: 2.1, sill: 0, position: 1 }
  ]));
  assert.equal(result.valid, true);
  assert.ok(Math.abs(result.openingsArea - 1.89) < 1e-9);
  assert.ok(Math.abs(result.netArea - 10.61) < 1e-9);
});

check("deux fenêtres distinctes : surfaces cumulées", () => {
  const result = engine.calculateWall(wall([
    { id: "window-1", type: "window", width: 1.2, height: 1.1, sill: 0.9, position: 0.5 },
    { id: "window-2", type: "window", width: 1.2, height: 1.1, sill: 0.9, position: 3.1 }
  ]));
  assert.equal(result.valid, true);
  assert.ok(Math.abs(result.openingsArea - 2.64) < 1e-9);
  assert.ok(Math.abs(result.netArea - 9.86) < 1e-9);
});

check("ouvertures qui se chevauchent : métré net bloqué", () => {
  const result = engine.calculateWall(wall([
    { id: "window-1", type: "window", width: 1.5, height: 1.2, sill: 0.8, position: 1 },
    { id: "window-2", type: "window", width: 1.5, height: 1.2, sill: 0.8, position: 2 }
  ]));
  assert.equal(result.valid, false);
  assert.equal(result.netArea, 0);
  assert.ok(result.warnings.some((warning) => warning.includes("chevauchent")));
});

check("ouverture hors paroi : métré net bloqué", () => {
  const result = engine.calculateWall(wall([
    { id: "door-1", type: "door", width: 1, height: 2.1, sill: 0, position: 4.5 }
  ]));
  assert.equal(result.valid, false);
  assert.equal(result.netArea, 0);
  assert.ok(result.warnings.some((warning) => warning.includes("hors des dimensions")));
});

check("position d'ouverture absente : métré net bloqué", () => {
  const result = engine.calculateWall(wall([
    { id: "door-1", type: "door", width: 0.9, height: 2.1, sill: 0 }
  ]));
  assert.equal(result.valid, false);
  assert.equal(result.netArea, 0);
});

check("résumé : les parois invalides ne gonflent pas les surfaces nettes", () => {
  const validWall = wall();
  const invalidWall = engine.createWall({
    id: "invalid-wall",
    type: "partition",
    length: 5,
    height: 2.5,
    thickness: 0.1,
    openings: [{ id: "bad-opening", type: "door", width: 1, height: 2.1, position: 4.5 }]
  });
  const result = engine.summarize([validWall, invalidWall]);
  assert.equal(result.totals.invalidWalls, 1);
  assert.equal(result.totals.grossArea, 25);
  assert.equal(result.totals.netArea, 12.5);
  assert.equal(result.byType.partition.netArea, 12.5);
});

process.stdout.write("\\nFin des tests ALBA VISIT 3D.\n");
