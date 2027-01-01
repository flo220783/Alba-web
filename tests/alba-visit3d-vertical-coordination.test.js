const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function albaAnalyserCoordinationVerticale(items){");
const end=html.indexOf("function albaRendreCoordinationVerticale(items){",start);
assert.ok(start>=0&&end>start,"vertical coordination analyzer must exist");
const context={Array,Number,String,Math,albaVisit3DPlanCrossLevelLinks:items=>items.reduce((n,z)=>n+(z.liaisonsReseaux||[]).filter(l=>items.some(t=>String(t.id)===String(l.destinationId)&&String(t.niveau||"RDC")!==String(z.niveau||"RDC"))).length,0)};
vm.createContext(context);
vm.runInContext(html.slice(start,end),context);
const zones=[
 {id:"r",zone:"Séjour",niveau:"RDC",elevationNiveau:0,longueur:6,largeur:5,escaliers:[{id:"s1",name:"Escalier RDC-étage",fromElevation:0,toElevation:2.8,width:.9,run:3.2,openingLength:3.4,openingWidth:1, x:1,y:1}],liaisonsReseaux:[{destinationId:"e"}]},
 {id:"e",zone:"Palier",niveau:"Étage",elevationNiveau:2.8,longueur:5,largeur:4,dalle:{ouvertures:[{id:"o1",stairId:"s1",x:1,y:1,length:3.5,width:1.1}]},liaisonsReseaux:[]}
];
const before=JSON.stringify(zones);
const result=context.albaAnalyserCoordinationVerticale(zones);
assert.equal(result.zoneCount,2);
assert.equal(result.stairCount,1);
assert.equal(result.openingCount,1);
assert.equal(result.crossLevelLinks,1);
assert.equal(result.issues.length,0,"matching stair, levels and opening should pass recorded-data checks");
assert.equal(JSON.stringify(zones),before,"analysis must not mutate saved data");
const missing=zones.map(z=>({...z,escaliers:(z.escaliers||[]).map(s=>({...s,toElevation:4})),dalle:z.dalle?{ouvertures:[]}:undefined}));
const issues=context.albaAnalyserCoordinationVerticale(missing).issues.map(x=>x.code);
assert.ok(issues.includes("niveau_arrivee_absent"));
assert.ok(issues.includes("tremie_non_associee"));
const bad=zones.map(z=>({...z,escaliers:(z.escaliers||[]).map(s=>({...s,openingLength:2})),dalle:z.dalle?{ouvertures:[{id:"o",stairId:"s1",x:9,y:1,length:1,width:1}]}:undefined}));
const badIssues=context.albaAnalyserCoordinationVerticale(bad).issues.map(x=>x.code);
assert.ok(badIssues.includes("dimensions_tremie"));
assert.ok(badIssues.includes("tremie_hors_zone"));
const empty=context.albaAnalyserCoordinationVerticale([]);
assert.equal(empty.stairCount,0);
assert.equal(empty.openingCount,0);
console.log("ALBA vertical coordination audit: 13 assertions passed.");
