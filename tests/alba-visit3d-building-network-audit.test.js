const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function albaAnalyserReseauxBatiment(zones){");
const end=html.indexOf("function albaVisit3DLinkRefresh(){",start);
assert.ok(start>=0&&end>start,"building network audit function must exist");
const source=html.slice(start,end);
const context={Map,Number,String,Array};
vm.createContext(context);
vm.runInContext(source,context);
const zones=[
 {id:"a",zone:"Garage",longueur:6,largeur:4,liaisonsReseaux:[{id:"l1",parcours:"Électricité bâtiment",destinationId:"b",destinationNom:"Couloir",x1:1,z1:1,x2:0,z2:1,hauteur:2.2,passage:"plafond",passageNote:"À confirmer sur place"}]},
 {id:"b",zone:"Couloir",longueur:5,largeur:2,liaisonsReseaux:[{id:"l2",parcours:"Électricité bâtiment",destinationId:"c",destinationNom:"Combles",x1:0,z1:1,x2:0,z2:0,hauteur:2.2,passage:"gaine",passageNote:"Traversée à étudier"},{id:"l3",parcours:"Réseau test incomplet",destinationId:"absent",destinationNom:"Local absent",x1:9,z1:0,x2:0,z2:0,hauteur:null,passage:"non défini",passageNote:""}]},
 {id:"c",zone:"Combles",longueur:4,largeur:3,liaisonsReseaux:[]}
];
const before=JSON.stringify(zones);
const result=context.albaAnalyserReseauxBatiment(zones);
assert.equal(result.zoneCount,3);
assert.equal(result.linkCount,3);
assert.ok(!result.issues.some(x=>x.code==="continuite_a_verifier"),"continuous route segments should not be flagged");
assert.ok(result.issues.some(x=>x.code==="destination_absente"));
assert.ok(result.issues.some(x=>x.code==="depart_hors_zone"));
assert.ok(result.issues.some(x=>x.code==="hauteur_absente"));
assert.ok(result.issues.some(x=>x.code==="passage_a_definir"));
assert.ok(result.issues.some(x=>x.code==="detail_passage_absent"));
assert.equal(JSON.stringify(zones),before,"analysis must not mutate source data");
const broken=zones.map(z=>({...z,liaisonsReseaux:z.liaisonsReseaux.map(l=>({...l}))}));
broken[1].liaisonsReseaux[0].destinationId="wrong";
const disconnected=context.albaAnalyserReseauxBatiment(broken);
assert.ok(disconnected.issues.some(x=>x.code==="continuite_a_verifier"),"disconnected segments in one route should be flagged");
const empty=context.albaAnalyserReseauxBatiment([]);
assert.equal(empty.zoneCount,0);
assert.equal(empty.linkCount,0);
console.log("ALBA VISIT 3D building network audit: 11 assertions passed.");
