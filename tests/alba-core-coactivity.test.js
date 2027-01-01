const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const start = html.indexOf("function albaAnalyserCoactivitePotentielle(p){");
const end = html.indexOf("function albaRendreCoactivitePotentielleTest(p){", start);
assert.ok(start >= 0 && end > start, "coactivity analyzer must exist");
const source = html.slice(start, end);
const context = {};
vm.createContext(context);
vm.runInContext(source, context);
const dossier = {planningInterventions:[
 {id:"a",titre:"Couverture",responsable:"Équipe toiture",datePrevue:"12/01/2027",statut:"Planifiée"},
 {id:"b",titre:"Photovoltaïque",responsable:"Équipe PV",datePrevue:"12/01/2027",statut:"Planifiée"},
 {id:"c",titre:"Électricité",datePrevue:"13/01/2027",statut:"Planifiée"},
 {id:"d",titre:"Peinture",datePrevue:"12/01/2027",statut:"À planifier"},
 {id:"e",titre:"Erreur date",datePrevue:"2027-01-12",statut:"Planifiée"}
]};
const result = context.albaAnalyserCoactivitePotentielle(dossier);
assert.equal(result.length, 1);
assert.equal(result[0].date, "12/01/2027");
assert.equal(result[0].interventions.length, 2);
assert.equal(result[0].informationsManquantes, true);
assert.equal(result[0].interventions[0].zone, "");
assert.equal(dossier.planningInterventions.length, 5, "analysis must not mutate planning");
const complete = context.albaAnalyserCoactivitePotentielle({planningInterventions:[
 {titre:"Lot A",datePrevue:"14/01/2027",statut:"Planifiée",zoneIntervention:"Toiture",plageHoraire:"08:00–12:00"},
 {titre:"Lot B",datePrevue:"14/01/2027",statut:"Planifiée",zoneIntervention:"Local technique",plageHoraire:"13:00–17:00"}
]});
assert.equal(complete[0].informationsManquantes, false);
assert.equal(context.albaAnalyserCoactivitePotentielle({planningInterventions:[]}).length, 0);
console.log("ALBA CORE coactivity review: 8 assertions passed.");
