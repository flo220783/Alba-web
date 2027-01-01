const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function albaReservationCrossTradeConflictIds(items){");
const end=html.indexOf("\nfunction albaVisit3DPlanNetworkLines",start);
assert.ok(start>=0&&end>start,"reservation conflict and plan renderers must exist");
const context={Array,Number,String,Set,echapper:value=>String(value)};
vm.createContext(context);
vm.runInContext(html.slice(start,end),context);
const zones=[{id:"room-a",zone:"Cuisine",longueur:5,largeur:4,position:{x:0,y:0},reservationsTechniques:[
 {id:"r1",metier:"Plomberie",designation:"EU",x:1,y:1,length:1,width:.3},
 {id:"r2",metier:"Électricité",designation:"Gaine",x:1.5,y:1.1,length:1,width:.3},
 {id:"r3",metier:"Plomberie",designation:"EF",x:1.1,y:1.05,length:.3,width:.1}
]},{id:"room-b",zone:"Chambre",longueur:4,largeur:3,reservationsTechniques:[
 {id:"r4",metier:"Électricité",designation:"Gaine",x:1,y:1,length:.5,width:.5},
 {id:"r5",metier:"Plomberie",designation:"EF hors zone",x:3.8,y:1,length:.5,width:.5}
]}];
const before=JSON.stringify(zones);
const conflicts=context.albaReservationCrossTradeConflictIds(zones);
assert.ok(conflicts.has("room-a::r1"));
assert.ok(conflicts.has("room-a::r2"));
assert.ok(!conflicts.has("room-a::r3"),"same-trade overlap is not flagged as cross-trade");
assert.ok(!conflicts.has("room-b::r4"),"a reservation outside the room is excluded from conflict detection");
assert.equal(JSON.stringify(zones),before,"analysis must not mutate saved data");
const svg=context.albaVisit3DPlanReservationShapes(zones,10,0,0);
assert.ok(svg.includes("CHEVAUCHEMENT POTENTIEL ENTRE MÉTIERS"));
assert.ok(svg.includes('stroke="#ef4444"'));
assert.ok(svg.includes("Plomberie"));
assert.ok(svg.includes("Électricité"));
console.log("ALBA cross-trade reservation visualization: 10 assertions passed.");
