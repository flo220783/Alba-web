const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const start = html.indexOf("function albaAnalyserDependancesMultiMetiers(p){");
const end = html.indexOf("function albaRendreCoreOperationnelTest(p){", start);
assert.ok(start >= 0 && end > start, "CORE dependency functions must exist");
const source = html.slice(start, end);
const points = [
 {id:"pv-couv-etat",titre:"Couverture avant implantation",etape:"Préparation",question:"Examiner le support."},
 {id:"pv-elec-architecture",titre:"Architecture électrique",etape:"Études",question:"Confirmer AC/DC."}
];
const context = {albaPointsCoordinationProjet:()=>points,echapper:v=>String(v??"")};
vm.createContext(context);
vm.runInContext(source, context);
const dossier = {
 id:"ALBA-TEST-001",
 coordination:[{id:"pv-couv-etat",statut:"Validé par le responsable"}],
 planningInterventions:[
  {id:"pv-elec-architecture",statut:"Planifiée",responsable:"Équipe électricité",datePrevue:"15/01/2027"}
 ]
};
const result = context.albaAnalyserDependancesMultiMetiers(dossier);
assert.equal(result.length, 2);
assert.equal(result[0].etat, "Validé par le responsable");
assert.equal(result[0].prioritaire, false);
assert.equal(result[1].etat, "Planifiée");
assert.equal(result[1].prioritaire, true);
assert.equal(result[1].intervention.responsable, "Équipe électricité");
assert.equal(dossier.coordination.length, 1, "analysis must not mutate coordination data");
assert.equal(dossier.planningInterventions.length, 1, "analysis must not mutate planning data");
const empty = context.albaAnalyserDependancesMultiMetiers({id:"ALBA-TEST-001"});
assert.equal(empty.every(x=>x.etat==="À examiner"), true);
console.log("ALBA CORE dependency analysis: 8 assertions passed.");
