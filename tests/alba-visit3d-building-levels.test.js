const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function albaVisit3DPlanLevels(items){");
const end=html.indexOf("function albaVisit3DPlanLevelControls(items){",start);
assert.ok(start>=0&&end>start,"building level helpers must exist");
const context={Map,Array,Number,String};
vm.createContext(context);
vm.runInContext(html.slice(start,end),context);
const zones=[
 {id:"r1",zone:"Entrée",niveau:"Rez-de-chaussée",elevationNiveau:0,longueur:3,largeur:2,liaisonsReseaux:[{destinationId:"e1"}]},
 {id:"r2",zone:"Séjour",niveau:"Rez-de-chaussée",elevationNiveau:0,longueur:5,largeur:4,liaisonsReseaux:[]},
 {id:"e1",zone:"Chambre",niveau:"Étage 1",elevationNiveau:2.8,longueur:4,largeur:3,liaisonsReseaux:[{destinationId:"r1"}]},
 {id:"x",zone:"Zone sans mesure",niveau:"Combles",elevationNiveau:5,longueur:0,largeur:0,liaisonsReseaux:[]}
];
const before=JSON.stringify(zones);
const levels=context.albaVisit3DPlanLevels(zones);
assert.equal(levels.length,3);
assert.equal(Array.from(levels,x=>x.name).join("|"),"Rez-de-chaussée|Étage 1|Combles");
assert.equal(levels[0].count,2);
assert.equal(levels[0].area,26);
assert.equal(context.albaVisit3DPlanFilter(zones,"__all__").length,3);
assert.equal(context.albaVisit3DPlanFilter(zones,"Rez-de-chaussée").length,2);
assert.equal(context.albaVisit3DPlanFilter(zones,"Étage 1")[0].id,"e1");
assert.equal(context.albaVisit3DPlanCrossLevelLinks(zones),2);
assert.equal(context.albaVisit3DPlanCrossLevelLinks([]),0);
assert.equal(JSON.stringify(zones),before,"level views must not mutate saved zone data");
console.log("ALBA VISIT 3D building level overview: 10 assertions passed.");
