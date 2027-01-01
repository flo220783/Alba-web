const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function albaReservationCrossTradeConflictIds(items){");
const end=html.indexOf("function albaVisit3DPlanNetworkLines",start);
assert.ok(start>=0&&end>start,"reservation conflict and 2D renderer helpers must exist");
const context={Array,Number,String,Set,echapper:value=>String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;")};
vm.createContext(context);
vm.runInContext(html.slice(start,end),context);
const zones=[{zone:"Cuisine",longueur:5,largeur:4,position:{x:2,y:3},reservationsTechniques:[
 {designation:"Passage EU",metier:"Plomberie",x:1,y:1,length:.4,width:.3,statut:"À coordonner"},
 {designation:"Gaine elec",metier:"Électricité",x:2,y:1,length:.2,width:.2,statut:"Validé par le responsable"}
]}];
const svg=context.albaVisit3DPlanReservationShapes(zones,10,0,0);
assert.ok(svg.includes("Passage EU"));
assert.ok(svg.includes("#35b8e8"));
assert.ok(svg.includes("stroke-dasharray"));
assert.ok(svg.includes("#4ade80"));
assert.ok(svg.includes("Gaine elec"));
assert.ok(svg.includes("Cuisine"));
assert.equal((svg.match(/<rect /g)||[]).length,2);
const invalid=[{zone:"Test",longueur:2,largeur:2,reservationsTechniques:[{designation:"hors zone",metier:"Plomberie",x:1.9,y:0,length:1,width:1}]}];
assert.equal(context.albaVisit3DPlanReservationShapes(invalid,10,0,0),"","out-of-zone reservation must not be drawn");
assert.equal(context.albaVisit3DPlanReservationShapes([],10,0,0),"");
console.log("ALBA 2D technical reservations overlay: 9 assertions passed.");
