const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function alba3DEquipmentDimensions(item){");
const symbolStart=html.indexOf("function alba3DEquipmentSymbol(THREE,item){");
const end=html.indexOf("\nfunction alba3DConstruire",symbolStart);
assert.ok(start>=0&&symbolStart>start&&end>symbolStart,"equipment dimension, marker and symbol helpers should exist");
class Vector {constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}set(x,y,z){this.x=x;this.y=y;this.z=z;}}
class Group {constructor(){this.children=[];this.position=new Vector();this.rotation={x:0,y:0,z:0};this.scale=new Vector(1,1,1);this.userData={};}add(child){child.parent=this;this.children.push(child);}}
class Mesh extends Group {constructor(geometry,material){super();this.geometry=geometry;this.material=material;}}
class Material {constructor(options){Object.assign(this,options);}}
const geometry=(name)=>(class {constructor(...args){this.name=name;this.args=args;}});
const THREE={Group,Mesh,MeshStandardMaterial:Material,BoxGeometry:geometry("box"),CylinderGeometry:geometry("cylinder")};
const context={};
vm.runInNewContext(html.slice(start,end)+";globalThis.markers=alba3DEquipmentMarkers;globalThis.build=alba3DEquipmentSymbol;",context);
const zones=[{id:"room",zone:"Séjour",longueur:5,largeur:4,hauteur:2.5,elevationNiveau:0,equipementsElectriques:[{id:"e1",type:"tableau",statut:"existant",x:1,y:2,hauteur:1.4,quantite:1,orientationDeg:90,support:"mur"}]}];
const marker=context.markers(zones)[0];
assert.equal(marker.orientation,90);
assert.equal(marker.support,"mur");
const symbol=context.build(THREE,marker);
assert.ok(Math.abs(symbol.rotation.y+Math.PI/2)<1e-10);
assert.equal(symbol.userData.orientation,90);
assert.equal(symbol.userData.support,"mur");
assert.ok(symbol.children.length>1);
const noValues=context.markers([{id:"r",longueur:3,largeur:3,hauteur:2,equipementsTechniques:[{id:"x",type:"autre",x:1,y:1,hauteur:1}]}])[0];
assert.equal(noValues.orientation,0);
assert.equal(noValues.support,"non_precise");
console.log("ALBA equipment orientation and support metadata: 9 assertions passed.");
