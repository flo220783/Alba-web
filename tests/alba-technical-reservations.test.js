const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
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
console.log("ALBA technical reservations register: 12 assertions passed.");
