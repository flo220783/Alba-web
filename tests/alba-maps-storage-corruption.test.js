const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
assert.match(html, /projectId&&!projets\.some\(p=>String\(p\.id\)===String\(projectId\)\)/, "MAPS must reject stale project associations before saving");
const start = html.indexOf("function albaValiderRepereMaps");
const end = html.indexOf("function albaMapsRafraichirProjets", start);
assert.ok(start >= 0 && end > start, "safe MAPS storage helpers must exist");

function contextWith(raw) {
  const values = new Map(raw === null ? [] : [["alba_maps_v01", raw]]);
  const alerts = [];
  const context = vm.createContext({
    ALBA_MAPS_KEY: "alba_maps_v01",
    localStorage: {
      getItem: key => values.has(key) ? values.get(key) : null,
      setItem: (key, value) => values.set(key, String(value)),
    },
    alert: message => alerts.push(message),
    JSON, Array, Error,
  });
  vm.runInContext(html.slice(start, end), context);
  return { context, values, alerts };
}

const corrupt = contextWith("{bad json");
assert.deepEqual(Array.from(corrupt.context.albaMapsLire()), []);
assert.equal(vm.runInContext('albaMapsStockageCorrompu', corrupt.context), true);
assert.equal(corrupt.context.albaMapsEcrire([{id:1}]), false);
assert.equal(corrupt.values.get("alba_maps_v01"), "{bad json", "corrupt raw bytes must remain untouched");
assert.equal(corrupt.alerts.length, 2, "read warning and blocked-write warning must be visible");

const wrongShape = contextWith('{"id":1}');
assert.equal(wrongShape.context.albaMapsLire().length, 0);
assert.equal(vm.runInContext('albaMapsStockageCorrompu', wrongShape.context), true);
assert.equal(wrongShape.context.albaMapsEcrire([]), false);
assert.equal(wrongShape.values.get("alba_maps_v01"), '{"id":1}');

const duplicateIds = contextWith('[{"id":1,"nom":"A","lat":43.5,"lon":6.2},{"id":1,"nom":"B","lat":43.6,"lon":6.3}]');
assert.equal(duplicateIds.context.albaMapsLire().length, 0);
assert.equal(vm.runInContext("albaMapsStockageCorrompu", duplicateIds.context), true);

const invalidCoordinates = contextWith('[{"id":1,"nom":"A","lat":120,"lon":6.2}]');
assert.equal(invalidCoordinates.context.albaMapsLire().length, 0);
assert.equal(vm.runInContext("albaMapsStockageCorrompu", invalidCoordinates.context), true);

const malformedItem = contextWith('[null]');
assert.equal(malformedItem.context.albaMapsLire().length, 0);
assert.equal(vm.runInContext("albaMapsStockageCorrompu", malformedItem.context), true);
assert.equal(malformedItem.context.albaMapsEcrire([]), false);
assert.equal(malformedItem.values.get("alba_maps_v01"), "[null]");

const healthy = contextWith('[{"id":1,"nom":"Repère","lat":43.5,"lon":6.2}]');
assert.equal(healthy.context.albaMapsLire().length, 1);
assert.equal(healthy.context.albaMapsEcrire([{id:2,nom:"Nouveau",lat:43.6,lon:6.3}]), true);
assert.equal(healthy.values.get("alba_maps_v01"), '[{"id":2,"nom":"Nouveau","lat":43.6,"lon":6.3}]');

const empty = contextWith(null);
assert.deepEqual(Array.from(empty.context.albaMapsLire()), []);
assert.equal(empty.context.albaMapsEcrire([{id:3,nom:"Repère",lat:43.7,lon:6.4}]), true);

console.log("ALBA MAPS storage corruption protection: OK");
