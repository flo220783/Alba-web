const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("function alba3DEquipmentSymbol(THREE,item){");
const end=html.indexOf("\nfunction alba3DConstruire",start);
assert.ok(start>=0&&end>start,"3D symbol builder should be available before renderer");
class Vector {constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}set(x,y,z){this.x=x;this.y=y;this.z=z;}}
class Group {constructor(){this.children=[];this.position=new Vector();this.rotation={x:0,y:0,z:0};this.userData={};}add(child){child.parent=this;this.children.push(child);}}
class Mesh extends Group {constructor(geometry,material){super();this.geometry=geometry;this.material=material;}}
class Material {constructor(options){Object.assign(this,options);}}
const geometry=(name)=>(class {constructor(...args){this.name=name;this.args=args;}});
const THREE={Group,Mesh,MeshStandardMaterial:Material,BoxGeometry:geometry("box"),CylinderGeometry:geometry("cylinder")};
const context={};
vm.runInNewContext(html.slice(start,end)+";globalThis.build=alba3DEquipmentSymbol;",context);
const cases=[
 {type:"tableau",trade:"electricite",color:1,designation:"Tableau électrique"},
 {type:"prise",trade:"electricite",color:2,designation:"Prise"},
 {type:"interrupteur",trade:"electricite",color:3,designation:"Interrupteur"},
 {type:"point_lumineux",trade:"electricite",color:4,designation:"Plafonnier"},
 {type:"radiateur",trade:"chauffage",color:5,designation:"Radiateur"},
 {type:"vmc",trade:"ventilation",color:6,designation:"VMC"},
 {type:"ballon_ecs",trade:"plomberie",color:7,designation:"Ballon ECS"},
 {type:"onduleur",trade:"solaire",color:8,designation:"Onduleur"},
 {type:"borne",trade:"mobilite",color:9,designation:"Borne"},
 {type:"fenetre",trade:"menuiserie",color:10,designation:"Fenêtre"},
 {type:"poteau",trade:"structure",color:11,designation:"Poteau"},
 {type:"autre",trade:"autre",color:12,designation:"Objet"}
];
for(const item of cases){const group=context.build(THREE,item);assert.equal(group.userData.designation,item.designation);assert.ok(group.children.length>0,"symbol should contain geometry for "+item.type);assert.ok(group.children.every(child=>child.userData.albaEquipmentSymbol),"all symbol parts should be pickable");}
assert.ok(context.build(THREE,cases[0]).children.length>1,"electrical board should have multiple details");
assert.ok(context.build(THREE,cases[4]).children.length>1,"radiator should show fins");
assert.ok(context.build(THREE,cases[6]).children.length>1,"hot water tank should show top and base");
console.log("ALBA multi-trade 3D equipment symbols: 15 assertions passed.");
