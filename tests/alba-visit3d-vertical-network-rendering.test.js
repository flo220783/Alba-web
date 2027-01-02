const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function albaVisit3DVerticalLinkCoordinates(items){");
const end=html.indexOf("function albaVisit3DNetworkRenderDraft(){",start);
assert.ok(start>=0&&end>start,"3D vertical link coordinate helper must exist");
const context={Array,Number,String,Map};
vm.createContext(context);
vm.runInContext(html.slice(start,end),context);
const zones=[
 {id:"rdc",zone:"Local technique",niveau:"RDC",elevationNiveau:0,longueur:5,largeur:4,hauteur:2.5,position:{x:0,y:0},liaisonsReseaux:[
  {id:"elec-riser",parcours:"Électricité RDC → étage",destinationId:"etage",type:"electricite",statut:"projet",x1:2,z1:1,x2:1,z2:2,hauteur:1.2,passage:"gaine",passageNote:"Gaine technique à vérifier sur place."},
  {id:"unknown",destinationId:"absent",type:"plomberie",x1:0,z1:0,x2:0,z2:0}
 ]},
 {id:"etage",zone:"Palier",niveau:"Étage 1",elevationNiveau:2.8,longueur:4,largeur:3,hauteur:2.4,position:{x:0,y:0},liaisonsReseaux:[]},
 {id:"same",zone:"Chambre",niveau:"Étage 1",elevationNiveau:2.8,longueur:4,largeur:3,hauteur:2.4,position:{x:6,y:0},liaisonsReseaux:[]}
];
const before=JSON.stringify(zones);
const links=context.albaVisit3DVerticalLinkCoordinates(zones);
assert.equal(links.length,1,"only valid cross-level links should be returned");
assert.equal(links[0].id,"elec-riser");
assert.equal(links[0].from.x,2);
assert.equal(links[0].from.y,1.2);
assert.equal(links[0].to.x,1);
assert.equal(links[0].to.y,4);
assert.equal(links[0].fromLevel,"RDC");
assert.equal(links[0].toLevel,"Étage 1");
assert.equal(links[0].heightKnown,true);
assert.equal(links[0].passage,"gaine");
assert.ok(links[0].note.includes("vérifier"));
assert.equal(JSON.stringify(zones),before,"3D coordinate preparation must not mutate project data");
const missingHeight=zones.map(z=>({...z,liaisonsReseaux:(z.liaisonsReseaux||[]).map(l=>({...l,hauteur:undefined}))}));
const noHeight=context.albaVisit3DVerticalLinkCoordinates(missingHeight);
assert.equal(noHeight.length,1);
assert.equal(noHeight[0].heightKnown,false,"missing route height must be explicit, not inferred");
assert.equal(noHeight[0].from.y,0);\nconst nullHeight=zones.map(z=>({...z,liaisonsReseaux:(z.liaisonsReseaux||[]).map(l=>({...l,hauteur:null}))}));\nconst noNullHeight=context.albaVisit3DVerticalLinkCoordinates(nullHeight);\nassert.equal(noNullHeight[0].heightKnown,false,"null route height must remain unknown");\nconst emptyHeight=zones.map(z=>({...z,liaisonsReseaux:(z.liaisonsReseaux||[]).map(l=>({...l,hauteur:""}))}));\nconst noEmptyHeight=context.albaVisit3DVerticalLinkCoordinates(emptyHeight);\nassert.equal(noEmptyHeight[0].heightKnown,false,"empty route height must remain unknown");\nconst zeroHeight=zones.map(z=>({...z,liaisonsReseaux:(z.liaisonsReseaux||[]).map(l=>({...l,hauteur:0}))}));\nassert.equal(context.albaVisit3DVerticalLinkCoordinates(zeroHeight)[0].heightKnown,true,"an explicit zero height is still a recorded value");
const missingPosition=zones.map(z=>z.id==="etage"?{...z,position:undefined}:z);
assert.equal(context.albaVisit3DVerticalLinkCoordinates(missingPosition).length,0,"unpositioned zones must not produce invented 3D coordinates");
const missingElevation=zones.map(z=>z.id==="etage"?{...z,elevationNiveau:undefined}:z);
assert.equal(context.albaVisit3DVerticalLinkCoordinates(missingElevation).length,0,"missing elevations must not produce invented 3D coordinates");
const outside=zones.map(z=>z.id==="rdc"?{...z,liaisonsReseaux:z.liaisonsReseaux.map(l=>({...l,x1:99}))}:z);
assert.equal(context.albaVisit3DVerticalLinkCoordinates(outside).length,0,"out-of-zone endpoints must be excluded");
assert.equal(context.albaVisit3DVerticalLinkCoordinates([]).length,0);
console.log("ALBA VISIT 3D vertical network rendering data: 19 assertions passed.");
