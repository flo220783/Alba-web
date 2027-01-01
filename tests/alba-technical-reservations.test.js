const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const s=html;
const start=html.indexOf("function albaAnalyserReservationsTechniques(items){");
const end=html.indexOf("function albaTechnicalReservationsRender(items){",start);
assert.ok(start>=0&&end>start,"technical reservation analyzer must exist");
const context={Array,Number,String};
vm.createContext(context);
vm.runInContext(html.slice(start,end),context);
const zones=[
 {id:"r",zone:"Cuisine",niveau:"RDC",longueur:5,largeur:4,reservationsTechniques:[
  {id:"a",metier:"Plomberie",designation:"Passage EU",x:1,y:1,length:.2,width:.2,statut:"À coordonner"},
  {id:"b",metier:"Électricité",designation:"Gaine technique",x:2,y:1,length:.3,width:.4,statut:"Validé par le responsable"}
 ]},
 {id:"e",zone:"Salle d'eau",niveau:"Étage 1",longueur:4,largeur:3,reservationsTechniques:[]}
];
const before=JSON.stringify(zones);
const result=context.albaAnalyserReservationsTechniques(zones);
assert.equal(result.zoneCount,2);
assert.equal(result.reservationCount,2);
assert.equal(result.pending,1);
assert.equal(result.validated,1);
assert.equal(result.issues.length,0);
assert.equal(JSON.stringify(zones),before,"analysis must not mutate saved records");
const invalid=[{id:"bad",zone:"Petite pièce",longueur:2,largeur:2,reservationsTechniques:[
 {id:"dup",metier:"",designation:"",x:1.8,y:1,length:.5,width:.5},
 {id:"dup",metier:"CVC",designation:"Gaine hors zone",x:-1,y:0,length:1,width:1}
]}];
const codes=context.albaAnalyserReservationsTechniques(invalid).issues.map(x=>x.code);
assert.ok(codes.includes("identifiant_absent_ou_duplique"));
assert.ok(codes.includes("geometrie_a_revoir"));
assert.ok(codes.includes("informations_incompletes"));
assert.equal(context.albaAnalyserReservationsTechniques([]).reservationCount,0);
const overlap=context.albaAnalyserReservationsTechniques([{id:"o",zone:"Local technique",longueur:4,largeur:4,reservationsTechniques:[
 {id:"p",metier:"Plomberie",designation:"Collecteur EU",x:1,y:1,length:1,width:.5},
 {id:"e",metier:"Électricité",designation:"Chemin de câble",x:1.5,y:1.2,length:1,width:.3},
 {id:"v",metier:"Ventilation / CVC",designation:"Gaine VMC",x:3,y:3,length:.5,width:.5}
]}]);
const clash=overlap.issues.find(issue=>issue.code==="chevauchement_potentiel");
assert.ok(clash,"overlapping cross-trade reservations must be flagged");
assert.ok(clash.message.includes("pas un conflit confirmé"));
assert.equal(overlap.issues.filter(issue=>issue.code==="chevauchement_potentiel").length,1,"non-overlapping reservation must not be flagged");
const routeCross=context.albaAnalyserReservationsTechniques([{
 id:"r",zone:"Local technique",longueur:5,largeur:4,
 reservationsTechniques:[{id:"pl",metier:"Plomberie",designation:"Passage EU",x:2,y:1,length:.5,width:.5}],
 reseaux:[{id:"elec",type:"electricite",x1:0,z1:1.25,x2:5,z2:1.25,statut:"projet"}]
}]);
assert.equal(routeCross.issues.filter(issue=>issue.code==="croisement_reseau_reservation_a_examiner").length,1,"cross-trade route passing through a reservation must be flagged for review");
assert.ok(routeCross.issues.find(issue=>issue.code==="croisement_reseau_reservation_a_examiner").message.includes("pas un conflit confirmé"));
const sameTrade=context.albaAnalyserReservationsTechniques([{
 id:"r",zone:"Local technique",longueur:5,largeur:4,
 reservationsTechniques:[{id:"el",metier:"Électricité",designation:"Goulotte",x:2,y:1,length:.5,width:.5}],
 reseaux:[{id:"elec",type:"electricite",x1:0,z1:1.25,x2:5,z2:1.25}]
}]);
assert.equal(sameTrade.issues.filter(issue=>issue.code==="croisement_reseau_reservation_a_examiner").length,0,"same-trade route should not be flagged");
const distantCollinear=context.albaAnalyserReservationsTechniques([{
 id:"r",zone:"Local technique",longueur:8,largeur:4,
 reservationsTechniques:[{id:"pl",metier:"Plomberie",designation:"Passage EU",x:4,y:2,length:1,width:.5}],
 reseaux:[{id:"elec",type:"electricite",x1:0,z1:1,x2:3,z2:1}]
}]);
assert.equal(distantCollinear.issues.filter(issue=>issue.code==="croisement_reseau_reservation_a_examiner").length,0,"non-intersecting parallel route must not be flagged");
const invalidRoute=context.albaAnalyserReservationsTechniques([{
 id:"r",zone:"Local technique",longueur:5,largeur:4,
 reservationsTechniques:[{id:"pl",metier:"Plomberie",designation:"Passage EU",x:2,y:1,length:.5,width:.5}],
 reseaux:[{id:"elec",type:"electricite",x1:-1,z1:1.25,x2:5,z2:1.25}]
}]);
assert.equal(invalidRoute.issues.filter(issue=>issue.code==="croisement_reseau_reservation_a_examiner").length,0,"invalid route geometry must not be analyzed");

const drawingStart=html.indexOf("function albaReservationCrossTradeConflictIds(items){");
const drawingEnd=html.indexOf("function albaVisit3DPlanNetworkLines(zones,scale,minX,minY){",drawingStart);
assert.ok(drawingStart>=0&&drawingEnd>drawingStart,"plan reservation renderer and conflict helper must exist");
const drawingContext={Array,Number,String,echapper:value=>String(value)};
vm.createContext(drawingContext);
vm.runInContext(html.slice(drawingStart,drawingEnd),drawingContext);
const mapZones=[{id:"zone-1",zone:"Local technique",longueur:5,largeur:4,position:{x:0,y:0},reservationsTechniques:[
 {id:"water",metier:"Plomberie",designation:"Collecteur EU",x:1,y:1,length:1,width:.6,statut:"À coordonner"},
 {id:"power",metier:"Électricité",designation:"Chemin de câble",x:1.5,y:1.2,length:1,width:.5,statut:"À coordonner"},
 {id:"same-trade",metier:"Électricité",designation:"Autre chemin de câble",x:3,y:1,length:.5,width:.5,statut:"À coordonner"}
]}];
const conflictIds=drawingContext.albaReservationCrossTradeConflictIds(mapZones);
assert.ok(conflictIds.has("zone-1::water"));
assert.ok(conflictIds.has("zone-1::power"));
assert.ok(!conflictIds.has("zone-1::same-trade"),"same-trade overlap is not classified as cross-trade");
const planSvg=drawingContext.albaVisit3DPlanReservationShapes(mapZones,10,0,0);
assert.ok(planSvg.includes("#ef4444"),"cross-trade overlap must be highlighted in red on the 2D plan");
assert.ok(planSvg.includes("CHEVAUCHEMENT POTENTIEL ENTRE MÉTIERS"));
assert.ok(planSvg.includes("Collecteur EU"));
assert.ok(html.includes('potentialCrossTradeOverlap:conflict'),"3D reservation mesh must carry the potential-overlap state");
assert.ok(html.includes("data.potentialCrossTradeOverlap"),"3D selection must expose the potential-overlap warning");
assert.ok(html.includes('id="albaReservationCote"'),"reservation editor must capture a vertical elevation");
assert.ok(html.includes('(Number(reservation.cote)||0)+.055'),"3D reservation marker must use its recorded elevation");
assert.ok(html.includes('" · cote "+Number(item.cote).toFixed(2)+" m"'),"3D selection details must expose the reservation elevation");
assert.ok(html.includes("chevauchement potentiel entre métiers à examiner"),"2D plan legend must explain the red warning");
console.log("ALBA technical reservations and visual coordination: 27 assertions passed.");
