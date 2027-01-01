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
const renderStart=html.indexOf("function albaVisit3DSectionRender(items){");
const renderEnd=html.indexOf("function albaVisit3DRefresh(){",renderStart);
assert.ok(renderStart>=0&&renderEnd>renderStart,"section renderer must exist");
const renderSource=html.slice(renderStart,renderEnd);
assert.ok(renderSource.includes('data-section-kind="zone"'),"zone shapes must be directly selectable");
assert.ok(renderSource.includes('data-section-kind="opening"'),"opening markers must be directly selectable");
assert.ok(renderSource.includes('data-section-kind="link"'),"network paths must be directly selectable");
assert.ok(renderSource.includes("querySelectorAll('svg [data-section-kind]')"),"SVG hit targets must receive handlers");
assert.ok(renderSource.includes("addEventListener('click'"),"direct selection must work by touch/click");
assert.ok(renderSource.includes("addEventListener('keydown'"),"direct selection must support keyboard access");
assert.ok(renderSource.includes('stroke-width="18"'),"network paths must have a phone-friendly hit target");
const inputValues={};
let savedData=null;
const context={Array,Number,String,Map,Math,Date,JSON,
 document:{getElementById:id=>({value:id==="visit3dProject"?"p1":(inputValues[id]??"")})},
 confirm:()=>true,alert:()=>{},echapper:value=>String(value),
 albaVisit3DLoadAll:()=>savedData,
 albaVisit3DSaveAll:data=>{savedData=JSON.parse(JSON.stringify(data));},
 albaVisit3DRefresh:()=>{}
};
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
const selectedZone=context.albaVisit3DSectionSelection(zones,1,"zone",0);
assert.equal(selectedZone.title,"Local technique");
assert.equal(selectedZone.level,"RDC");
assert.equal(selectedZone.dimensions,"5 × 4 × 2.5 m");
assert.equal(selectedZone.altitude,"0 m");
const selectedOpening=context.albaVisit3DSectionSelection(zones,1,"opening",0);
assert.equal(selectedOpening.title,"Trémie escalier");
assert.equal(selectedOpening.zone,"Palier");
assert.equal(selectedOpening.dimensions,"1.2 × 1.5 m");
assert.equal(selectedOpening.stairId,"s1");
const selectedLink=context.albaVisit3DSectionSelection(zones,1,"link",0);
assert.equal(selectedLink.title,"Gaine technique RDC étage");
assert.equal(selectedLink.type,"electricite");
assert.equal(selectedLink.status,"projet");
assert.equal(selectedLink.from,"RDC");
assert.equal(selectedLink.to,"Étage 1");
assert.equal(selectedLink.heightKnown,"Hauteur enregistrée");
assert.equal(selectedLink.sourceZoneId,"rdc");
assert.equal(selectedLink.sourceLinkId,"riser");

assert.equal(context.albaVisit3DSectionSelection(zones,1,"zone",99),null);
assert.equal(context.albaVisit3DSectionSelection(zones,1,"other",0),null);
assert.equal(selectedZone.sourceZoneIndex,0);
assert.equal(selectedOpening.zoneId,"etage");
assert.equal(selectedOpening.sourceOpeningIndex,0);
const editStart=html.indexOf("function albaVisit3DSectionEditSave(selected){");
const editEnd=html.indexOf("function albaVisit3DSectionEditUndo(selected){",editStart);
assert.ok(editStart>=0&&editEnd>editStart,"section edit save handler must exist");
const undoEnd=html.indexOf("function albaVisit3DSectionRender(items){",editEnd);
assert.ok(undoEnd>editEnd,"section undo handler must exist");
assert.ok(html.slice(editStart,editEnd).includes("albaSectionHistory"),"every edit must be versioned");
assert.ok(html.slice(editStart,editEnd).includes("confirm("),"editing must require human confirmation");
savedData={p1:JSON.parse(JSON.stringify(zones))};
Object.assign(inputValues,{albaSectionEditLength:"5.5",albaSectionEditWidth:"4",albaSectionEditHeight:"2.5",albaSectionEditAltitude:"0",albaSectionEditSource:"Mesuré sur site"});
context.albaVisit3DSectionEditSave(selectedZone);
assert.equal(savedData.p1[0].longueur,5.5,"zone dimensions should update after confirmation");
assert.equal(savedData.p1[0].albaSectionHistory.length,1,"zone edit should be journalled");
assert.equal(savedData.p1[0].albaSectionHistory[0].before.longueur,5,"old zone value should be retained");
context.albaVisit3DSectionEditUndo(selectedZone);
assert.equal(savedData.p1[0].longueur,5,"undo should restore the previous zone value");
assert.equal(savedData.p1[0].albaSectionHistory[0].undone,true,"undo must preserve and mark history");
const reservationSelected=context.albaVisit3DSectionSelection(zones,1,"opening",0);
savedData={p1:JSON.parse(JSON.stringify(zones))};
Object.assign(inputValues,{albaSectionEditName:"Trémie ajustée",albaSectionEditX:"1.1",albaSectionEditY:"0.6",albaSectionEditLength:"1.1",albaSectionEditWidth:"1.4"});
context.albaVisit3DSectionEditSave(reservationSelected);
assert.equal(savedData.p1[1].dalle.ouvertures[0].name,"Trémie ajustée");
assert.equal(savedData.p1[1].albaSectionHistory.length,1,"reservation edit should be journalled");
context.albaVisit3DSectionEditUndo(reservationSelected);
assert.equal(savedData.p1[1].dalle.ouvertures[0].x,1,"undo should restore opening coordinates");
savedData={p1:JSON.parse(JSON.stringify(zones))};
Object.assign(inputValues,{albaSectionEditX:"99",albaSectionEditY:"0.5",albaSectionEditLength:"1",albaSectionEditWidth:"1"});
context.albaVisit3DSectionEditSave(reservationSelected);
assert.equal(savedData.p1[1].dalle.ouvertures[0].x,1,"out-of-zone opening edits must be rejected");
assert.equal(savedData.p1[1].albaSectionHistory,undefined,"rejected edits must not create history");

// Network edits are versioned and undo targets the exact link, not merely its trade.
zones[0].liaisonsReseaux.push({id:"riser-2",destinationId:"etage",parcours:"Gaine plomberie",type:"plomberie",statut:"projet",x1:3,z1:1,x2:3,z2:1,hauteur:1,passage:"réservation",passageNote:"À confirmer"});
const selectedLinkOne=context.albaVisit3DSectionSelection(zones,1,"link",0);
const selectedLinkTwo=context.albaVisit3DSectionSelection(zones,1,"link",1);
assert.equal(selectedLinkOne.sourceLinkId,"riser");
assert.equal(selectedLinkTwo.sourceLinkId,"riser-2");
savedData={p1:JSON.parse(JSON.stringify(zones))};
Object.assign(inputValues,{albaSectionEditName:"Gaine électrique modifiée",albaSectionEditType:"electricite",albaSectionEditStatus:"existant",albaSectionEditPassage:"chemin de câble",albaSectionEditNote:"Passage confirmé sur plan",albaSectionEditHeight:"1.5"});
context.albaVisit3DSectionEditSave(selectedLinkOne);
assert.equal(savedData.p1[0].liaisonsReseaux[0].parcours,"Gaine électrique modifiée");
assert.equal(savedData.p1[0].liaisonsReseaux[0].hauteur,1.5);
assert.equal(savedData.p1[0].albaSectionHistory[0].entityId,"riser");
Object.assign(inputValues,{albaSectionEditName:"Gaine plomberie modifiée",albaSectionEditType:"plomberie",albaSectionEditStatus:"projet",albaSectionEditPassage:"gaine",albaSectionEditNote:"Note modifiée",albaSectionEditHeight:"1.3"});
context.albaVisit3DSectionEditSave(selectedLinkTwo);
assert.equal(savedData.p1[0].liaisonsReseaux[1].parcours,"Gaine plomberie modifiée");
assert.equal(savedData.p1[0].albaSectionHistory.length,2);
context.albaVisit3DSectionEditUndo(selectedLinkOne);
assert.equal(savedData.p1[0].liaisonsReseaux[0].parcours,"Gaine technique RDC étage","undo must restore the selected network");
assert.equal(savedData.p1[0].liaisonsReseaux[1].parcours,"Gaine plomberie modifiée","undo must not change another network");
assert.equal(savedData.p1[0].albaSectionHistory[0].undone,true);
assert.equal(savedData.p1[0].albaSectionHistory[1].undone,false);
context.albaVisit3DSectionEditUndo(selectedLinkTwo);
assert.equal(savedData.p1[0].liaisonsReseaux[1].parcours,"Gaine plomberie","second network undo should restore its own previous value");
assert.equal(savedData.p1[0].albaSectionHistory[1].undone,true);
savedData={p1:JSON.parse(JSON.stringify(zones))};
Object.assign(inputValues,{albaSectionEditName:"Gaine modifiée",albaSectionEditType:"electricite",albaSectionEditStatus:"projet",albaSectionEditPassage:"gaine technique",albaSectionEditNote:"Passage à confirmer",albaSectionEditHeight:"1.4"});
context.albaVisit3DSectionEditSave(selectedLink);
assert.equal(savedData.p1[0].liaisonsReseaux[0].parcours,"Gaine modifiée");
assert.equal(savedData.p1[0].liaisonsReseaux[0].hauteur,1.4);
assert.equal(savedData.p1[0].albaSectionHistory.length,1,"network edit should be journalled");
context.albaVisit3DSectionEditUndo(selectedLink);
assert.equal(savedData.p1[0].liaisonsReseaux[0].parcours,"Gaine technique RDC étage","network undo should restore previous label");
assert.equal(savedData.p1[0].liaisonsReseaux[0].hauteur,1.2,"network undo should restore previous height");
savedData={p1:JSON.parse(JSON.stringify(zones))};
Object.assign(inputValues,{albaSectionEditLength:"2",albaSectionEditWidth:"4",albaSectionEditHeight:"2.5",albaSectionEditAltitude:"0",albaSectionEditSource:"Réduction"});
context.albaVisit3DSectionEditSave(selectedZone);
assert.equal(savedData.p1[0].longueur,5,"zone resize must be rejected when it would exclude a saved opening");
assert.equal(savedData.p1[0].albaSectionHistory,undefined,"rejected zone resize must not create history");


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
console.log("ALBA vertical building section, selection, editing and undo: 63 assertions passed.");
