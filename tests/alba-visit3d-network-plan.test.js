const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync("index.html", "utf8");
const start = html.indexOf("function albaVisit3DPlanNetworkLines(zones,scale,minX,minY){");
const end = html.indexOf("function albaVisit3DRefresh(){", start);
assert.ok(start >= 0 && end > start, "VISIT 3D plan route renderer must exist");
const context = {echapper:v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")};
vm.createContext(context);
vm.runInContext(html.slice(start,end),context);
const zones=[
 {id:"a",zone:"Garage",longueur:4,largeur:3,position:{x:0,y:0},
  reseaux:[
   {id:"r1",type:"electricite",statut:"projet",x1:0.5,z1:1,x2:3,z2:1},
   {id:"r2",type:"plomberie",statut:"verifie",x1:1,z1:2,x2:3,z2:2},
   {id:"bad",type:"solaire",statut:"projet",x1:-1,z1:0,x2:2,z2:2}
  ],
  liaisonsReseaux:[{id:"l1",type:"solaire",statut:"projet",parcours:"Garage vers séjour",destinationId:"b",x1:3,z1:1,x2:0,z2:1}]},
 {id:"b",zone:"Séjour",longueur:5,largeur:4,position:{x:4,y:0},reseaux:[],liaisonsReseaux:[]}
];
const before=JSON.stringify(zones);
const svg=context.albaVisit3DPlanNetworkLines(zones,20,0,0);
assert.equal((svg.match(/<line /g)||[]).length,3);
assert.ok(svg.includes("#ff5b61"),"electrical path color");
assert.ok(svg.includes("#35b8e8"),"plumbing path color");
assert.ok(svg.includes("#facc15"),"solar inter-room path color");
assert.ok(svg.includes('stroke-dasharray="5 4"'),"planned paths are dashed");
assert.ok(svg.includes('stroke-width="3.5"'),"verified paths are emphasized");
assert.ok(svg.includes("Garage vers séjour"),"inter-room path label is accessible");
assert.ok(svg.includes("Garage → Séjour"),"inter-room path endpoints are named");
assert.ok(!svg.includes("bad"),"out-of-room path is not drawn");
assert.equal(JSON.stringify(zones),before,"rendering must not mutate source data");
assert.equal(context.albaVisit3DPlanNetworkLines([],20,0,0),"");
assert.equal(context.albaVisit3DPlanNetworkLines([{id:"a",longueur:0,largeur:0,reseaux:[{x1:0,z1:0,x2:1,z2:1}]}],20,0,0),"");
console.log("ALBA VISIT 3D network plan rendering: 12 assertions passed.");
