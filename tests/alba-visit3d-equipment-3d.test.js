const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function alba3DEquipmentMarkers(items){");
const end=html.indexOf("\nfunction alba3DConstruire",start);
assert.ok(start>=0&&end>start,"multi-trade equipment helper should exist before the 3D renderer");
const context={};
vm.runInNewContext(html.slice(start,end)+";globalThis.result=alba3DEquipmentMarkers;",context);
const result=context.result([
 {id:"r1",zone:"Séjour",longueur:5,largeur:4,hauteur:2.5,elevationNiveau:0,position:{x:10,y:20},equipementsElectriques:[{id:"e1",type:"tableau",statut:"existant",x:1,y:2,hauteur:1.4,quantite:1}]},
 {id:"r2",zone:"Local technique",longueur:3,largeur:2,hauteur:2.4,elevationNiveau:2.8,position:{x:15,y:20},equipementsTechniques:[{id:"p1",designation:"Ballon ECS",metier:"plomberie",type:"ballon",statut:"projet",x:1,y:1,hauteur:1.6,quantite:1,source:"Plan"},{id:"bad",designation:"Hors pièce",metier:"solaire",type:"onduleur",x:9,y:1,hauteur:1,quantite:1}]},
 {id:"r3",zone:"Pièce sans position",longueur:4,largeur:3,hauteur:2.4,equipementsTechniques:[{id:"missing",designation:"Non positionné",metier:"chauffage",type:"radiateur"}]}
]);
assert.equal(result.length,2,"only valid positioned electrical and technical equipment should be included");
assert.equal(result[0].designation,"Tableau électrique");
assert.equal(result[0].trade,"electricite");
assert.equal(result[0].x,11);
assert.equal(result[0].y,1.4);
assert.equal(result[0].z,22);
assert.equal(result[1].designation,"Ballon ECS");
assert.equal(result[1].trade,"plomberie");
assert.equal(result[1].y,4.4);
assert.equal(result[1].status,"projet");
assert.equal(result[1].source,"Plan");
assert.ok(result[0].color!==result[1].color,"trades should have distinct colors");
assert.equal(result[1].quantity,1);
console.log("ALBA multi-trade 3D equipment markers: 12 assertions passed.");
