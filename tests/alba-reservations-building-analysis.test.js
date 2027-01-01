const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function albaAnalyserReservationsBatiment(items){");
const end=html.indexOf("function albaTechnicalReservationsRender(items){",start);
assert.ok(start>=0&&end>start,"building-wide reservation analyzer must exist");
const context={Array,Number,String,Map};
vm.createContext(context);
vm.runInContext(html.slice(start,end),context);
const base=[
 {id:"a",zone:"Local technique",niveau:"RDC",longueur:2,largeur:2,position:{x:0,y:0},liaisonsReseaux:[{id:"l1",parcours:"Électricité vers atelier",destinationId:"b",type:"electricite",x1:1,z1:1,x2:1,z2:1}]},
 {id:"b",zone:"Atelier",niveau:"RDC",longueur:2,largeur:2,position:{x:6,y:0}},
 {id:"c",zone:"Couloir",niveau:"RDC",longueur:2,largeur:2,position:{x:3,y:0},reservationsTechniques:[
  {id:"pl",metier:"Plomberie",designation:"Passage EU",x:0,y:0,length:1,width:2},
  {id:"el",metier:"Électricité",designation:"Goulotte électrique",x:0,y:0,length:1,width:2},
  {id:"vent",metier:"Ventilation / CVC",designation:"Gaine VMC",x:0,y:0,length:1,width:2}
 ]}
];
const before=JSON.stringify(base);
const result=context.albaAnalyserReservationsBatiment(base);
assert.equal(result.checkedLinks,1,"same-level positioned inter-room link should be analyzed");
assert.equal(result.issues.length,2,"cross-trade reservation intersections should be flagged, same-trade should be ignored");
assert.ok(result.issues.every(issue=>issue.code==="liaison_batiment_croise_reservation"));
assert.ok(result.issues.some(issue=>issue.metier==="Plomberie"));
assert.ok(result.issues.every(issue=>issue.message.includes("pas un conflit confirmé")));
assert.equal(JSON.stringify(base),before,"building-wide analysis must not mutate project data");
const crossLevel=[
 {id:"a",zone:"RDC",niveau:"RDC",longueur:2,largeur:2,position:{x:0,y:0},liaisonsReseaux:[{id:"l",destinationId:"b",type:"electricite",x1:1,z1:1,x2:1,z2:1}]},
 {id:"b",zone:"Étage",niveau:"Étage 1",longueur:2,largeur:2,position:{x:6,y:0}},
 {id:"c",zone:"Couloir",niveau:"RDC",longueur:2,largeur:2,position:{x:3,y:0},reservationsTechniques:[{id:"p",metier:"Plomberie",designation:"EU",x:0,y:0,length:1,width:2}]}
];
const upper=context.albaAnalyserReservationsBatiment(crossLevel);
assert.equal(upper.checkedLinks,0,"cross-level links must not be compared in a flat plan");
assert.equal(upper.skippedCrossLevel,1);
assert.equal(upper.issues.length,0);
const missingPosition=[
 {id:"a",zone:"A",niveau:"RDC",longueur:2,largeur:2,liaisonsReseaux:[{id:"l",destinationId:"b",type:"electricite",x1:1,z1:1,x2:1,z2:1}]},
 {id:"b",zone:"B",niveau:"RDC",longueur:2,largeur:2},
 {id:"c",zone:"C",niveau:"RDC",longueur:2,largeur:2,position:{x:3,y:0},reservationsTechniques:[{id:"p",metier:"Plomberie",designation:"EU",x:0,y:0,length:1,width:2}]}
];
const noPosition=context.albaAnalyserReservationsBatiment(missingPosition);
assert.equal(noPosition.checkedLinks,0);
assert.equal(noPosition.skippedNoPosition,1);
assert.equal(noPosition.issues.length,0);
const distant=[
 {id:"a",niveau:"RDC",longueur:2,largeur:2,position:{x:0,y:0},liaisonsReseaux:[{id:"l",destinationId:"b",type:"electricite",x1:1,z1:1,x2:1,z2:1}]},
 {id:"b",niveau:"RDC",longueur:2,largeur:2,position:{x:6,y:0}},
 {id:"c",niveau:"RDC",longueur:2,largeur:2,position:{x:3,y:4},reservationsTechniques:[{id:"p",metier:"Plomberie",designation:"EU",x:0,y:0,length:1,width:1}]}
];
assert.equal(context.albaAnalyserReservationsBatiment(distant).issues.length,0,"non-intersecting reservation must not be flagged");
assert.equal(context.albaAnalyserReservationsBatiment([]).checkedLinks,0);
console.log("ALBA building-wide technical reservation analysis: 17 assertions passed.");
