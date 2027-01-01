const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function albaReservation3DMetadata(reservation,zone){");
const end=html.indexOf("function alba3DConstruire(host,items){",start);
assert.ok(start>=0&&end>start,"3D reservation metadata helper must exist");
const context={Number,String,Date};
vm.createContext(context);
vm.runInContext(html.slice(start,end),context);
const result=context.albaReservation3DMetadata({
 id:"r1",designation:"Passage EU",metier:"Plomberie",type:"percement",reseau:"EU Ø100",
 x:1,y:2,length:.3,width:.4,statut:"À coordonner",source:"measured",responsable:"Entreprise plomberie",note:"Éviter la poutre"
},{zone:"Cuisine"});
assert.equal(result.albaType,"technical-reservation");
assert.equal(result.designation,"Passage EU");
assert.equal(result.trade,"Plomberie");
assert.equal(result.zone,"Cuisine");
assert.equal(result.type,"percement");
assert.equal(result.network,"EU Ø100");
assert.equal(result.dimensions,"0.30 × 0.40 m");
assert.equal(result.status,"À coordonner");
assert.equal(result.source,"measured");
assert.equal(result.responsible,"Entreprise plomberie");
assert.equal(result.note,"Éviter la poutre");
const validated=context.albaReservation3DMetadata({statut:"Validé par le responsable",validePar:"Chef de lot",valideLe:"2027-01-01T10:00:00Z",length:1,width:1},{});
assert.equal(validated.validatedBy,"Chef de lot");
assert.ok(validated.validatedAt.length>0);
console.log("ALBA 3D technical reservation selection metadata: 13 assertions passed.");
