const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const networkStart=html.indexOf("function albaVisit3DVerticalLinkCoordinates(items){");
const networkEnd=html.indexOf("function albaVisit3DNetworkRenderDraft(){",networkStart);
const sectionStart=html.indexOf("function albaVisit3DSectionData(items,cutY){");
const sectionEnd=html.indexOf("function albaVisit3DSectionRender(items){",sectionStart);
assert.ok(networkStart>=0&&networkEnd>networkStart,"vertical network coordinate helper must exist");
assert.ok(sectionStart>=0&&sectionEnd>sectionStart,"building section data helper must exist");
const context={Array,Number,String,Map,Math};
vm.createContext(context);
vm.runInContext(html.slice(networkStart,networkEnd)+html.slice(sectionStart,sectionEnd),context);
const zones=[
 {id:"rdc",zone:"Local technique",niveau:"RDC",elevationNiveau:0,longueur:5,largeur:4,hauteur:2.5,position:{x:0,y:0},dalle:{ouvertures:[]},liaisonsReseaux:[{id:"riser",parcours:"Gaine technique RDC étage",destinationId:"etage",type:"electricite",statut:"projet",x1:2,z1:1,x2:2,z2:1,hauteur:1.2,passage:"gaine",passageNote:"À confirmer"}]},
 {id:"etage",zone:"Palier",niveau:"Étage 1",elevationNiveau:2.8,longueur:5,largeur:4,hauteur:2.4,position:{x:0,y:0},dalle:{ouvertures:[{id:"o1",name:"Trémie escalier",x:1,y:.5,length:1.2,width:1.5,stairId:"s1"}]},liaisonsReseaux:[]},
 {id:"garage",zone:"Garage",niveau:"RDC",elevationNiveau:0,longueur:4,largeur:3,hauteur:2.4,position:{x:8,y:5},liaisonsReseaux:[]}
];
const before=JSON.stringify(zones);
const cut=context.albaVisit3DSectionData(zones,1);
assert.equal(cut.zones.length,2,"only zones intersecting the selected horizontal cut should be shown");
assert.equal(cut.zones[0].name,"Local technique");
assert.equal(cut.zones[1].name,"Palier");
assert.equal(cut.openings.length,1,"slab openings intersecting the cut must be exposed");
assert.equal(cut.openings[0].name,"Trémie escalier");
assert.equal(cut.links.length,1,"vertical link crossing the cut should be located");
assert.equal(cut.links[0].x1,2);
assert.equal(cut.links[0].x2,2);
assert.equal(cut.links[0].y1,1.2);
assert.equal(cut.links[0].y2,4);
assert.equal(cut.cutY,1);
assert.equal(JSON.stringify(zones),before,"section generation must not mutate project data");
const empty=context.albaVisit3DSectionData(zones,99);
assert.equal(empty.zones.length,0);
assert.equal(empty.openings.length,0);
assert.equal(empty.links.length,0);
assert.equal(context.albaVisit3DSectionData(zones,"not-a-number").cutY,null);
const invalid=zones.map(z=>z.id==="etage"?{...z,position:undefined}:z);
assert.equal(context.albaVisit3DSectionData(invalid,1).zones.length,1,"unpositioned zones must not be assigned invented geometry");
const noOpenings=zones.map(z=>({...z,dalle:{ouvertures:[{x:99,y:0,length:1,width:1}]}}));
assert.equal(context.albaVisit3DSectionData(noOpenings,1).openings.length,0,"invalid or out-of-zone openings must not appear");
console.log("ALBA vertical building section data: 16 assertions passed.");
