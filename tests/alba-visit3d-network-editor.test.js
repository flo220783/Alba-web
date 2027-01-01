const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("let albaVisit3DNetworkEditingIndex=null;");
const end=html.indexOf("function albaVisit3DSave(){",start);
assert.ok(start>=0&&end>start,"saved route editor functions must exist");
const values={
 visit3dProject:{value:"p1"},albaInteriorZone:{value:"z1"},
 visit3dSavedNetworkSelect:{value:"0"},
 visit3dNetworkEditStatus:{textContent:""},
 visit3dNetworkUpdate:{disabled:false},
 visit3dNetworkType:{value:"electricite"},visit3dNetworkStatus:{value:"projet"},
 visit3dNetX1:{value:"0.5"},visit3dNetZ1:{value:"0.5"},visit3dNetX2:{value:"3"},visit3dNetZ2:{value:"2.5"},visit3dNetHeight:{value:"2.4"},
 visit3dNetWaypoints:{value:"1, 1, 2.2 ; 2, 2, 2.1"},visit3dNetworkNote:{value:"Passage plafond"}
};
const listeners={};
Object.values(values).forEach(node=>{node.addEventListener=(event,fn)=>{listeners[event]=fn;};});
const zone={id:"z1",zone:"Garage",longueur:4,largeur:3,hauteur:2.6,reseaux:[{id:"r1",type:"plomberie",statut:"a_verifier",x1:0,z1:0,x2:3,z2:2,hauteur:1.2,points:[],note:"ancien"}]};
const all={p1:[zone]};
let saves=0,alerts=[];
const context={
 document:{getElementById:id=>values[id]||(values[id]={value:"",textContent:"",addEventListener:(event,fn)=>{listeners[id+":"+event]=fn;}})},
 albaVisit3DLoadAll:()=>all,albaVisit3DSaveAll:data=>{saves++;},albaVisit3DNetworkAdd:()=>{},albaVisit3DNetworkRenderDraft:()=>{},albaVisit3DParseWaypoints:(raw,l,w,h)=>{if(!raw.trim())return[];return raw.split(";").map(s=>{const a=s.split(",").map(Number);return a.length===3&&a.every(Number.isFinite)&&a[0]>=0&&a[0]<=l&&a[1]>=0&&a[1]<=w&&a[2]>=0?{x:a[0],z:a[1],hauteur:a[2]}:null;}).every(Boolean)?raw.split(";").map(s=>{const a=s.split(",").map(Number);return{x:a[0],z:a[1],hauteur:a[2]};}):null;},
 albaVisit3DLinkRefresh:()=>{},alba3DConstruire:()=>{},echapper:v=>String(v??""),
 alert:m=>alerts.push(m),confirm:()=>true,console
};
vm.createContext(context);
vm.runInContext(html.slice(start,end),context);
vm.runInContext("albaVisit3DNetworkEditingIndex=0",context);
context.albaVisit3DNetworkUpdateSaved();
assert.equal(saves,1,"valid edit is saved once");
assert.equal(zone.reseaux[0].type,"electricite");
assert.equal(zone.reseaux[0].statut,"projet");
assert.equal(zone.reseaux[0].points.length,2);
assert.equal(zone.reseaux[0].points[0].hauteur,2.2);
assert.equal(zone.reseaux[0].note,"Passage plafond");
assert.ok(alerts.some(x=>x.includes("Réseau modifié et enregistré")));
const before=JSON.stringify(zone.reseaux),previousSaves=saves;
values.visit3dNetX2.value="4.5";
context.albaVisit3DNetworkEditingIndex=0;
context.albaVisit3DNetworkUpdateSaved();
assert.equal(saves,previousSaves,"out-of-room endpoint must not save");
assert.equal(JSON.stringify(zone.reseaux),before,"invalid edit must not mutate saved route");
console.log("ALBA VISIT 3D saved network editor: 10 assertions passed.");
