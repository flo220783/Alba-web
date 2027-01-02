const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const start = html.indexOf("const ALBA_PLAN_KEY=");
const end = html.indexOf("function albaPlanCanvas()", start);
assert.ok(start >= 0 && end > start, "shared object storage helpers must precede plan storage");
const source = html.slice(start, end);
assert.match(source, /function albaLireStockageObjet/);
assert.match(source, /function albaEcrireStockageObjet/);
assert.match(source, /function albaPlanLoadAll\(\)\{return albaLireStockageObjet\(ALBA_PLAN_KEY\);\}/);
assert.match(source, /function albaPlanSaveAll\(data\)\{return albaEcrireStockageObjet\(ALBA_PLAN_KEY,data\);\}/);

const visitStart = html.indexOf("function albaVisit3DLoadAll()");
const visitEnd = html.indexOf("function alba3DMaterialToCost", visitStart);
assert.ok(visitStart >= 0 && visitEnd > visitStart);
const visitSource = html.slice(visitStart, visitEnd);
assert.match(visitSource, /function albaVisit3DLoadAll\(\)\{return albaLireStockageObjet\(ALBA_VISIT3D_KEY\);\}/);
assert.match(visitSource, /function albaVisit3DSaveAll\(data\)\{return albaEcrireStockageObjet\(ALBA_VISIT3D_KEY,data\|\|\{\}\);\}/);

function setup(entries) {
  const values = new Map(Object.entries(entries));
  const alerts = [];
  let writes = 0;
  const context = {
    localStorage: {
      getItem: key => values.has(key) ? values.get(key) : null,
      setItem: (key, value) => { writes++; values.set(key, String(value)); }
    },
    alert: message => alerts.push(String(message)),
    setTimeout: fn => fn(),
    JSON, Object, Array, Error
  };
  vm.createContext(context);
  vm.runInContext('const ALBA_VISIT3D_KEY="alba_visit3d_v01";\n' + source + "\n" + visitSource, context);
  return { context, values, alerts, get writes() { return writes; } };
}

const planRaw = "{bad plan json";
const plan = setup({ alba_plans_v01: planRaw });
assert.equal(vm.runInContext("albaPlanLoadAll() && Object.keys(albaPlanLoadAll()).length", plan.context), 0);
assert.equal(vm.runInContext("albaPlanSaveAll({p:1})", plan.context), false);
assert.equal(plan.values.get("alba_plans_v01"), planRaw);
assert.equal(plan.writes, 0);
assert.equal(plan.alerts.length, 2, "warn once on detection and again when a write is blocked");

const visitRaw = "[]";
const visit = setup({ alba_visit3d_v01: visitRaw });
assert.equal(vm.runInContext("albaVisit3DLoadAll() && Object.keys(albaVisit3DLoadAll()).length", visit.context), 0);
assert.equal(vm.runInContext("albaVisit3DSaveAll({chantier:{}})", visit.context), false);
assert.equal(visit.values.get("alba_visit3d_v01"), visitRaw);
assert.equal(visit.writes, 0);

const healthy = setup({ alba_plans_v01: '{"plan-1":{"elements":[]}}', alba_visit3d_v01: '{"chantier-1":{}}' });
assert.equal(vm.runInContext("albaPlanLoadAll()['plan-1'].elements.length", healthy.context), 0);
assert.equal(vm.runInContext("albaVisit3DLoadAll()['chantier-1'] !== undefined", healthy.context), true);
assert.equal(vm.runInContext("albaPlanSaveAll({'plan-2':{elements:[1]}})", healthy.context), true);
assert.equal(vm.runInContext("albaVisit3DSaveAll({'chantier-2':{zones:[]}})", healthy.context), true);
assert.equal(healthy.writes, 2);

const absent = setup({});
assert.equal(vm.runInContext("albaPlanSaveAll({})", absent.context), true);
assert.equal(vm.runInContext("albaVisit3DSaveAll({})", absent.context), true);
assert.equal(absent.writes, 2);

// Un quota plein ne doit jamais remplacer les données précédentes.
const quota = setup({ alba_plans_v01: '{"keep":"plan"}', alba_visit3d_v01: '{"keep":"releve"}' });
quota.context.localStorage.setItem = () => { throw new Error("quota exceeded"); };
assert.equal(vm.runInContext("albaPlanSaveAll({replacement:true})", quota.context), false);
assert.equal(vm.runInContext("albaVisit3DSaveAll({replacement:true})", quota.context), false);
assert.equal(quota.values.get("alba_plans_v01"), '{"keep":"plan"}');
assert.equal(quota.values.get("alba_visit3d_v01"), '{"keep":"releve"}');
assert.equal(quota.alerts.length, 2, "each failed secondary-storage write must be reported");

console.log("ALBA plans and 3D local storage protection: OK");
