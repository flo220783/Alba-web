const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const start = html.indexOf("function albaAnalyserInterfacesVisite3D(p,zones){");
const end = html.indexOf("function albaRendreInterfacesVisite3DTest(p){", start);
assert.ok(start >= 0 && end > start, "VISIT 3D electrical interface analyzer must exist");
const source = html.slice(start, end);
const context = {albaMetiersProjet:p=>Array.isArray(p.metiers)?p.metiers:[]};
vm.createContext(context);
vm.runInContext(source, context);
const zones = [
 {id:"z1",zone:"Séjour",parois:[
  {id:"w1",name:"Cloison nord",type:"partition",source:"measured"},
  {id:"w2",name:"Doublage extérieur",type:"lining",source:"plan"},
  {id:"w3",name:"Mur porteur",type:"load_bearing",source:"measured"}
 ],equipementsElectriques:[
  {id:"e1",statut:"projet"},{id:"e2",statut:"existant"},{id:"e3",statut:"a_verifier"}
 ],cheminement:"Gaine à confirmer",liaisonsReseaux:[{id:"l1"}]},
 {id:"z2",zone:"Cuisine",parois:[{id:"w4",name:"Mur porteur",type:"load_bearing"}]},
 {id:"z3",zone:"Chambre",parois:[{id:"w5",name:"Contre-cloison",type:"technical"}]}
];
const before=JSON.stringify(zones);
const result=context.albaAnalyserInterfacesVisite3D({metiers:["Électricité"]},zones);
assert.equal(result.length,2);
assert.equal(result[0].zone,"Séjour");
assert.equal(result[0].parois.length,2);
assert.equal(result[0].equipements.existant,1);
assert.equal(result[0].equipements.projet,1);
assert.equal(result[0].equipements.a_verifier,1);
assert.equal(result[0].cheminement,"Gaine à confirmer");
assert.equal(result[0].liaisons,1);
assert.equal(result[1].totalEquipements,0);
assert.equal(context.albaAnalyserInterfacesVisite3D({metiers:["Photovoltaïque"]},zones).length,0);
assert.equal(context.albaAnalyserInterfacesVisite3D({metiers:["Électricité"]},[]).length,0);
assert.equal(JSON.stringify(zones),before,"analysis must not mutate VISIT 3D data");
console.log("ALBA CORE VISIT 3D × electrical interfaces: 12 assertions passed.");
