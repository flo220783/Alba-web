/**
 * ALBA VISIT 3D — adaptateur de persistance des parois
 * Version 0.1.0 — raccordement progressif au relevé existant.
 * Ne modifie pas les anciens relevés tant qu'aucune action explicite ne l'appelle.
 */
(function(root){
 "use strict";
 const engine=root.ALBA_VISIT3D_INTERIOR;
 const VERSION="0.1.0";
 function requireEngine(){
  if(!engine) throw new Error("Le moteur ALBA VISIT 3D intérieur n'est pas chargé.");
  return engine;
 }
 function list(zone){
  if(!zone||typeof zone!=="object") throw new TypeError("Zone de relevé invalide.");
  if(!Array.isArray(zone.parois)) zone.parois=[];
  return zone.parois;
 }
 function addWall(zone,input){
  const api=requireEngine();
  const wall=api.createWall(input);
  const rows=list(zone);
  if(rows.some(item=>String(item.id)===String(wall.id))) throw new Error("Cette paroi existe déjà dans la zone.");
  rows.push(JSON.parse(JSON.stringify(wall)));
  return api.calculateWall(wall);
 }
 function updateWall(zone,id,input){
  const api=requireEngine(),rows=list(zone),index=rows.findIndex(item=>String(item.id)===String(id));
  if(index<0) throw new Error("Paroi introuvable.");
  const wall=api.createWall({...input,id:rows[index].id});
  rows[index]=JSON.parse(JSON.stringify(wall));
  return api.calculateWall(wall);
 }
 function removeWall(zone,id){
  const rows=list(zone),before=rows.length;
  zone.parois=rows.filter(item=>String(item.id)!==String(id));
  return zone.parois.length!==before;
 }
 function summarizeZone(zone){
  const api=requireEngine(),walls=list(zone);
  return api.summarize(walls);
 }
 function summarizeProject(zones){
  const api=requireEngine();
  const all=(Array.isArray(zones)?zones:[]).flatMap(zone=>list(zone).map(wall=>({zone:zone.zone||"Zone sans nom",wall})));
  const report=api.summarize(all.map(row=>row.wall));
  return {...report,walls:report.walls.map((row,index)=>({...row,zone:all[index].zone}))};
 }
 root.ALBA_VISIT3D_INTERIOR_ADAPTER=Object.freeze({
  version:VERSION,addWall,updateWall,removeWall,summarizeZone,summarizeProject
 });
})(typeof window!=="undefined"?window:globalThis);
