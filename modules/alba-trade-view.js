/**
 * ALBA — vue volumétrique de repérage par métier
 * v0.4.0 — cheminements métiers positionnés en plan et en axonométrie, sans hauteur supposée.
 * Schéma de coordination : ne remplace ni la maquette 3D interactive, ni un plan d'exécution.
 */
(function(root){
 "use strict";
 const esc=value=>String(value==null?"":value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const palette={
  "Photovoltaïque":{top:"#276b91",left:"#17415f",right:"#1d5274",accent:"#70d9ff"},
  "Électricité":{top:"#a7444b",left:"#632d39",right:"#843b43",accent:"#ff9a9f"},
  "Couverture":{top:"#6e8292",left:"#3b5365",right:"#526a7c",accent:"#c5d6e3"},
  "Étanchéité":{top:"#328b83",left:"#1e5756",right:"#286e68",accent:"#8ce4cf"},
  "Maçonnerie":{top:"#8a765e",left:"#514638",right:"#6d5b48",accent:"#d7c09c"},
  "Terrassement":{top:"#8a7047",left:"#53452f",right:"#6b5738",accent:"#e2bd78"},
  "Rénovation":{top:"#7866a0",left:"#493c68",right:"#5d4d82",accent:"#c3afff"}
 };
 function rowsOf(zones){
  return (Array.isArray(zones)?zones:[]).filter(z=>
   Number(z.longueur)>0&&Number(z.largeur)>0&&z.position&&
   Number.isFinite(Number(z.position.x))&&Number.isFinite(Number(z.position.y))
  );
 }
 const tradeMatch=(item,trade)=>{
  const raw=[item.metier,item.lot,item.type,item.categorie,item.designation,item.nom].filter(Boolean).join(" ").toLowerCase();
  const patterns={
   "Photovoltaïque":/solaire|photovolta|pv|onduleur|panneau|batterie|dc|ac/,
   "Électricité":/électric|electric|courant|tableau|prise|éclairage|luminaire/,
   "Plomberie":/plomb|sanitaire|eau|évacuation/,
   "Climatisation":/clim|ventil|chauffage|frigorifique|vmc/,
   "Couverture":/couverture|toiture|charpente|tuile|étanch/,
   "Étanchéité":/étanch|membrane|relevé/,
   "Menuiserie":/menuiserie|fenêtre|porte|volet|châssis/,
   "Maçonnerie":/maçon|structure|béton|mur|fondation/,
   "Terrassement":/terrassement|drainage|fouille/,
   "Plaquiste":/placo|plâtr|cloison|doublage|isolation/,
   "Peinture":/peinture|enduit|revêtement mural/,
   "Rénovation":/rénov|placo|peinture|carrelage|menuiserie|isolation/,
   "Paysagisme":/paysage|arrosage|plantation|clôture/
  };
  return !!raw&&!!patterns[trade]&&patterns[trade].test(raw);
 };
 const positionedEquipment=(zone,trade)=>{
  return ["equipementsElectriques","equipementsTechniques","equipements","appareillages"].flatMap(key=>
   (Array.isArray(zone[key])?zone[key]:[]).map((item,index)=>({item,index,key}))
  ).filter(({item})=>{
   const x=Number(item.x),y=Number(item.y),h=Number(item.hauteur);
   return tradeMatch(item,trade)&&[x,y,h].every(Number.isFinite)&&x>=0&&y>=0&&h>=0&&x<=Number(zone.longueur)&&y<=Number(zone.largeur)&&h<=Number(zone.hauteur||Infinity);
  });
 };
 const equipmentColor=(item,trade)=>{
  const status=String(item.statut||"").toLowerCase();
  if(status==="existant")return "#55d6a5";
  if(status==="projet")return "#f5c451";
  const colors={"Photovoltaïque":"#55c8ff","Électricité":"#ff777e","Plomberie":"#36bde8","Climatisation":"#ad91ff","Couverture":"#c4d6e2","Étanchéité":"#78d8c6","Menuiserie":"#e7a5ed","Maçonnerie":"#d8bd98","Terrassement":"#d8b477"};
  return colors[trade]||"#ffffff";
 };
 const networkMatch=(net,trade)=>{
  const raw=[net.type,net.metier,net.lot,net.designation,net.parcours].filter(Boolean).join(" ").toLowerCase();
  const patterns={"Photovoltaïque":/solaire|photovolta|pv|dc|ac|onduleur/,"Électricité":/électric|electric|courant|câble|cable|alimentation/,"Plomberie":/plomb|sanitaire|eau|évacuation|evacuation/,"Climatisation":/clim|ventil|chauffage|frigorifique|vmc/,"Couverture":/couverture|toiture|charpente|tuile/,"Étanchéité":/étanch|membrane/,"Menuiserie":/menuiserie|fenêtre|porte/,"Maçonnerie":/maçon|structure|béton|mur/,"Terrassement":/terrassement|drainage/};
  return !!raw&&!!patterns[trade]&&patterns[trade].test(raw);
 };
 const networkColor=net=>{
  const raw=String(net.type||"").toLowerCase();
  if(/plomb|eau|évacuation/.test(raw))return "#35b8e8";
  if(/ventil|clim|vmc/.test(raw))return "#a78bfa";
  if(/chauffage/.test(raw))return "#f59e0b";
  if(/solaire|photovolta|dc|ac/.test(raw))return "#facc15";
  if(/électric|electric|courant/.test(raw))return "#ff5b61";
  return "#d9e7ef";
 };
 const validNetworkCoordinates=(zone,net)=>{
  const rawBase=net.hauteur,base=rawBase!==null&&rawBase!==undefined&&String(rawBase).trim()!==""&&Number.isFinite(Number(rawBase))&&Number(rawBase)>=0?Number(rawBase):null;
  const heightOf=value=>value!==null&&value!==undefined&&String(value).trim()!==""&&Number.isFinite(Number(value))&&Number(value)>=0?Number(value):base;
  const points=[{x:Number(net.x1),y:Number(net.z1),h:heightOf(rawBase)},...(Array.isArray(net.points)?net.points:[]).map(p=>({x:Number(p.x),y:Number(p.z),h:heightOf(p.hauteur)})),{x:Number(net.x2),y:Number(net.z2),h:heightOf(rawBase)}];
  if(points.length<2||points.some(p=>![p.x,p.y].every(Number.isFinite)||p.x<0||p.y<0||p.x>Number(zone.longueur)||p.y>Number(zone.largeur)||Number.isFinite(p.h)&&p.h<0))return [];
  return points;
 };
 function renderAxonometricPlan(zones,trade){
  const rows=rowsOf(zones);
  if(!rows.length)return '<div class="alba-trade-plan-empty">Aucune zone avec dimensions et position X/Y exploitables. Complète le relevé pour afficher la vue volumétrique.</div>';
  const minX=Math.min(...rows.map(z=>Number(z.position.x))),minY=Math.min(...rows.map(z=>Number(z.position.y)));
  const maxX=Math.max(...rows.map(z=>Number(z.position.x)+Number(z.longueur))),maxY=Math.max(...rows.map(z=>Number(z.position.y)+Number(z.largeur)));
  const width=Math.max(1,maxX-minX),depth=Math.max(1,maxY-minY);
  const knownHeights=rows.map(z=>Number(z.hauteur)).filter(n=>Number.isFinite(n)&&n>0);
  const maxHeight=knownHeights.length?Math.max(...knownHeights):0;
  const scale=Math.min(570/(width+depth),230/(.5*(width+depth)+maxHeight*.8||1));
  const pad=30,svgW=Math.max(320,(width+depth)*scale+pad*2),svgH=Math.max(180,(width+depth)*scale*.5+maxHeight*scale*.8+pad*2);
  const colors=palette[trade]||{top:"#356b88",left:"#21445e",right:"#2a5875",accent:"#7dd8ff"};
  const shapes=rows.map((z,i)=>{
   const x=Number(z.position.x)-minX,y=Number(z.position.y)-minY,l=Number(z.longueur),d=Number(z.largeur);
   const p1={x:pad+x*scale+(maxY-minY-y)*scale,y:pad+(x+y)*scale*.5};
   const p2={x:p1.x+l*scale,y:p1.y+l*scale*.5};
   const p3={x:p2.x-d*scale,y:p2.y+d*scale*.5};
   const p4={x:p1.x-d*scale,y:p1.y+d*scale*.5};
   const rawHeight=Number(z.hauteur),heightKnown=Number.isFinite(rawHeight)&&rawHeight>0;
   const h=(heightKnown?rawHeight:.12)*scale*.8;
   const down=p=>({x:p.x,y:p.y+h});
   const pts=arr=>arr.map(p=>p.x.toFixed(1)+","+p.y.toFixed(1)).join(" ");
   const items=["equipementsElectriques","equipements","appareillages"].flatMap(key=>Array.isArray(z[key])?z[key]:[]);
   const networks=Array.isArray(z.reseaux)?z.reseaux:[];
   const count=trade==="Électricité"||trade==="Photovoltaïque"?items.length+networks.length:networks.length;
   const cx=(p1.x+p2.x+p3.x+p4.x)/4,cy=(p1.y+p2.y+p3.y+p4.y)/4;
   const label=esc(z.zone||("Zone "+(i+1)));
   const source=esc(z.source||"Source à préciser");
   return '<g class="alba-axo-zone">'+
    '<polygon points="'+pts([p4,p3,down(p3),down(p4)])+'" fill="'+colors.left+'" stroke="#8ebbd5" stroke-width="1"/>'+
    '<polygon points="'+pts([p3,p2,down(p2),down(p3)])+'" fill="'+colors.right+'" stroke="#8ebbd5" stroke-width="1"/>'+
    '<polygon points="'+pts([p1,p2,p3,p4])+'" fill="'+colors.top+'" stroke="'+colors.accent+'" stroke-width="1.6"/>'+
    '<text x="'+cx.toFixed(1)+'" y="'+(cy+4).toFixed(1)+'" text-anchor="middle" fill="#f3f9ff" font-size="10" font-weight="700">'+label+'</text>'+
    '<text x="'+cx.toFixed(1)+'" y="'+(cy+17).toFixed(1)+'" text-anchor="middle" fill="#d4e9f5" font-size="8">'+l.toFixed(2)+' × '+d.toFixed(2)+' m</text>'+
    '<text x="'+cx.toFixed(1)+'" y="'+(cy+28).toFixed(1)+'" text-anchor="middle" fill="#d4e9f5" font-size="7">'+(heightKnown?"H "+rawHeight.toFixed(2)+" m":"H non renseignée")+'</text>'+
    (count?'<circle cx="'+(cx+Math.min(35,l*scale*.18)).toFixed(1)+'" cy="'+(cy-9).toFixed(1)+'" r="9" fill="#f0b34e" stroke="#fff" stroke-width="1"/><text x="'+(cx+Math.min(35,l*scale*.18)).toFixed(1)+'" y="'+(cy-6).toFixed(1)+'" text-anchor="middle" fill="#172b3b" font-size="8" font-weight="800">'+count+'</text>':"")+
    '<title>'+label+' · '+l.toFixed(2)+' × '+d.toFixed(2)+' m · '+(heightKnown?rawHeight.toFixed(2)+" m de hauteur":"hauteur non renseignée")+' · '+source+'</title></g>';
  }).join("");
  const detailsHtml='<div class="alba-trade-zone-details"><div class="alba-trade-zone-details-title">REPÈRES ASSOCIÉS AUX ZONES · SANS POSITION EXACTE</div>'+rows.map((z,i)=>{const equipment=["equipementsElectriques","equipements","appareillages"].flatMap(key=>Array.isArray(z[key])?z[key]:[]);const networks=Array.isArray(z.reseaux)?z.reseaux:[];const relevant=trade==="Électricité"||trade==="Photovoltaïque"?equipment.concat(networks):networks;const rowsHtml=relevant.map(item=>{const name=item.type||item.nom||item.designation||"Élément";const meta=[item.statut,item.fabricant,item.reference,item.description].filter(Boolean).map(esc);return '<li><strong>'+esc(name)+'</strong>'+(meta.length?' <span>'+meta.join(' · ')+'</span>':'')+'</li>';}).join("");return '<article class="alba-trade-zone-detail"><strong>'+esc(z.zone||("Zone "+(i+1)))+'</strong><span class="alba-trade-zone-count">'+relevant.length+' repère(s)</span>'+(rowsHtml?'<ul>'+rowsHtml+'</ul>':'<p>Aucun équipement ou réseau de ce lot n’est associé à cette zone dans les données enregistrées.</p>')+'</article>';}).join("")+'</div>';
  const networkLines=rows.flatMap(zone=>(Array.isArray(zone.reseaux)?zone.reseaux:[]).filter(net=>networkMatch(net,trade)).map(net=>{
   const coords=validNetworkCoordinates(zone,net);if(coords.length<2||coords.some(p=>!Number.isFinite(p.h))||zone.elevationNiveau===null||zone.elevationNiveau===undefined||String(zone.elevationNiveau).trim()===""||!Number.isFinite(Number(zone.elevationNiveau)))return "";
   const points=coords.map(p=>point(Number(zone.position.x)+p.x,Number(zone.position.y)+p.y,Number(zone.elevationNiveau)+p.h));
   const color=networkColor(net),planned=/projet|prévu|prevu|à créer|a creer/i.test(String(net.statut||"")),dash=planned?' stroke-dasharray="6 4"':"",path=points.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
   return '<g><title>'+esc((net.type||"Réseau")+" · "+(net.statut||"état non renseigné")+" · "+zone.zone+" · cheminement positionné")+'</title><path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"'+dash+'/>'+points.map(p=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3" fill="'+color+'" stroke="#071827" stroke-width="1"/>').join("")+'</g>';
  })).join("");
  return '<svg class="alba-trade-plan-svg alba-trade-axonometric" viewBox="0 0 '+svgW.toFixed(0)+' '+svgH.toFixed(0)+'" role="img" aria-label="Vue volumétrique schématique des zones du lot '+esc(trade)+'"><defs><pattern id="albaAxoGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#29465c" stroke-width=".55"/></pattern></defs><rect width="100%" height="100%" rx="8" fill="#091a29"/><rect width="100%" height="100%" fill="url(#albaAxoGrid)"/>'+shapes+'<text x="12" y="'+(svgH-10)+'" fill="#91aec2" font-size="8">VUE DE DESSUS DES EMPRISES · AXONOMÉTRIE · HAUTEURS SELON RELEVÉ</text></svg>'+detailsHtml+'<p class="alba-trade-plan-note">Vue volumétrique schématique construite depuis les dimensions et positions enregistrées. Les pastilles indiquent des éléments recensés, pas leur emplacement exact. Une hauteur absente reste signalée ; aucune géométrie n’est complétée automatiquement. Ce visuel ne remplace pas la maquette 3D interactive ni un plan d’exécution.</p>';
 }
 function renderZonePlan(zones,trade){
  const rows=rowsOf(zones);
  if(!rows.length)return '<div class="alba-trade-plan-empty">Aucune zone avec dimensions et position X/Y exploitables. Complète le relevé pour afficher le plan d’implantation.</div>';
  const minX=Math.min(...rows.map(z=>Number(z.position.x))),minY=Math.min(...rows.map(z=>Number(z.position.y)));
  const maxX=Math.max(...rows.map(z=>Number(z.position.x)+Number(z.longueur))),maxY=Math.max(...rows.map(z=>Number(z.position.y)+Number(z.largeur)));
  const width=Math.max(1,maxX-minX),height=Math.max(1,maxY-minY),scale=Math.min(520/width,250/height),pad=26;
  const svgW=Math.max(300,width*scale+pad*2),svgH=Math.max(150,height*scale+pad*2);
  const zoneShapes=rows.map((z,i)=>{
   const x=pad+(Number(z.position.x)-minX)*scale,y=pad+(Number(z.position.y)-minY)*scale,w=Number(z.longueur)*scale,h=Number(z.largeur)*scale;
   const items=positionedEquipment(z,trade);
   const label=esc(z.zone||("Zone "+(i+1)));
   const markers=items.map(({item})=>{
    const mx=x+(Number(item.x)/Number(z.longueur))*w,my=y+(Number(item.y)/Number(z.largeur))*h,color=equipmentColor(item,trade),name=String(item.designation||item.nom||item.type||"Équipement");
    return '<g><title>'+esc(name+' · '+trade+' · '+(item.statut||"à vérifier")+' · position X '+item.x+' m, Y '+item.y+' m, hauteur '+item.hauteur+' m')+'</title><circle cx="'+mx.toFixed(1)+'" cy="'+my.toFixed(1)+'" r="5" fill="'+color+'" stroke="#071827" stroke-width="1.6"/><circle cx="'+mx.toFixed(1)+'" cy="'+my.toFixed(1)+'" r="1.6" fill="#071827"/></g>';
   }).join("");
   return '<g><rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+Math.max(3,w).toFixed(1)+'" height="'+Math.max(3,h).toFixed(1)+'" rx="5" fill="#163a55" stroke="#61b8dc" stroke-width="1.8"/><text x="'+(x+6).toFixed(1)+'" y="'+(y+15).toFixed(1)+'" fill="#eef8ff" font-size="10">'+label+'</text><text x="'+(x+6).toFixed(1)+'" y="'+(y+29).toFixed(1)+'" fill="#a9c8dc" font-size="8">'+Number(z.longueur).toFixed(2)+' × '+Number(z.largeur).toFixed(2)+' m</text>'+markers+'</g>';
  }).join("");
  const byId=new Map((Array.isArray(zones)?zones:[]).map(z=>[String(z.id),z]));
  const networkPaths=(Array.isArray(zones)?zones:[]).flatMap(zone=>(Array.isArray(zone.reseaux)?zone.reseaux:[]).filter(net=>networkMatch(net,trade)).map(net=>{
   const coords=validNetworkCoordinates(zone,net);if(coords.length<2)return "";
   const points=coords.map(p=>({x:pad+(Number(zone.position.x)+p.x-minX)*scale,y:pad+(Number(zone.position.y)+p.y-minY)*scale}));
   const color=networkColor(net),planned=/projet|prévu|prevu|à créer|a creer/i.test(String(net.statut||"")),dash=planned?' stroke-dasharray="6 4"':"";
   const path=points.map((p,i)=>(i?"L":"M")+p.x.toFixed(1)+" "+p.y.toFixed(1)).join(" ");
   return '<g><title>'+esc((net.type||"Réseau")+" · "+(net.statut||"état non renseigné")+" · "+zone.zone+" · tracé saisi")+'</title><path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"'+dash+'/>'+points.map(p=>'<circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="3" fill="'+color+'" stroke="#071827" stroke-width="1"/>').join("")+'</g>';
  })).join("");
  const verticalPaths=(Array.isArray(zones)?zones:[]).flatMap(zone=>(Array.isArray(zone.liaisonsReseaux)?zone.liaisonsReseaux:[]).filter(link=>networkMatch(link,trade)).map(link=>{
   const target=byId.get(String(link.destinationId));if(!target||!target.position)return "";
   const v=[link.x1,link.z1,link.x2,link.z2].map(Number);if(v.some(n=>!Number.isFinite(n))||v[0]<0||v[1]<0||v[0]>Number(zone.longueur)||v[1]>Number(zone.largeur)||v[2]<0||v[3]<0||v[2]>Number(target.longueur)||v[3]>Number(target.largeur))return "";
   const a={x:pad+(Number(zone.position.x)+v[0]-minX)*scale,y:pad+(Number(zone.position.y)+v[1]-minY)*scale},b={x:pad+(Number(target.position.x)+v[2]-minX)*scale,y:pad+(Number(target.position.y)+v[3]-minY)*scale},color=networkColor(link),planned=/projet|prévu|prevu/i.test(String(link.statut||"")),dash=planned?' stroke-dasharray="6 4"':"";
   return '<g><title>'+esc((link.parcours||link.type||"Liaison entre zones")+" · "+zone.zone+" → "+target.zone)+'</title><path d="M'+a.x.toFixed(1)+' '+a.y.toFixed(1)+' L'+b.x.toFixed(1)+' '+b.y.toFixed(1)+'" fill="none" stroke="'+color+'" stroke-width="3.2"'+dash+'/><circle cx="'+a.x.toFixed(1)+'" cy="'+a.y.toFixed(1)+'" r="3.5" fill="'+color+'"/><circle cx="'+b.x.toFixed(1)+'" cy="'+b.y.toFixed(1)+'" r="3.5" fill="'+color+'"/></g>';
  })).join("");
  return '<svg class="alba-trade-plan-svg" viewBox="0 0 '+svgW.toFixed(0)+' '+svgH.toFixed(0)+'" role="img" aria-label="Plan de repérage indicatif des zones du lot '+esc(trade)+'"><defs><pattern id="albaTradeGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#29465c" stroke-width=".6"/></pattern></defs><rect width="100%" height="100%" fill="#0b1c2b"/><rect width="100%" height="100%" fill="url(#albaTradeGrid)"/>'+zoneShapes+networkPaths+verticalPaths+'<text x="'+pad+'" y="'+(svgH-8)+'" fill="#91aec2" font-size="8">ZONES ET CHEMINEMENTS · TRACÉS SAISIS UNIQUEMENT</text></svg><p class="alba-trade-plan-note">Les traits colorés représentent les cheminements dont les points de passage sont enregistrés. Les pointillés signalent un réseau déclaré comme projeté. Les liaisons inter-zones sont affichées seulement si leurs deux extrémités sont renseignées. Ce plan reste indicatif.</p>';
 }

 function renderAxonometric(zones,trade){
  const rows=(Array.isArray(zones)?zones:[]).filter(z=>
   Number(z.longueur)>0&&Number(z.largeur)>0&&Number(z.hauteur??z.height)>0&&z.position&&
   Number.isFinite(Number(z.position.x))&&Number.isFinite(Number(z.position.y))
  );
  if(!rows.length)return '<div class="alba-trade-plan-empty">Vue volumétrique indisponible : chaque zone doit disposer d’une longueur, d’une largeur, d’une hauteur et d’une position X/Y renseignées. Aucune hauteur ni position n’est supposée.</div>';
  const cos=Math.cos(Math.PI/6),sin=Math.sin(Math.PI/6),project=(x,y,z)=>[(x-y)*cos,(x+y)*sin-z];
  const vertices=[];
  rows.forEach(z=>{
   const x=Number(z.position.x),y=Number(z.position.y),l=Number(z.longueur),w=Number(z.largeur),h=Number(z.hauteur??z.height);
   [[x,y,0],[x+l,y,0],[x+l,y+w,0],[x,y+w,0],[x,y,h],[x+l,y,h],[x+l,y+w,h],[x,y+w,h]].forEach(v=>vertices.push(project(...v)));
  });
  const minX=Math.min(...vertices.map(v=>v[0])),maxX=Math.max(...vertices.map(v=>v[0])),minY=Math.min(...vertices.map(v=>v[1])),maxY=Math.max(...vertices.map(v=>v[1]));
  const scale=Math.min(620/Math.max(1,maxX-minX),300/Math.max(1,maxY-minY)),pad=32;
  const svgW=Math.max(300,(maxX-minX)*scale+pad*2),svgH=Math.max(190,(maxY-minY)*scale+pad*2);
  const point=(x,y,z)=>{const q=project(x,y,z);return [(q[0]-minX)*scale+pad,(q[1]-minY)*scale+pad];};
  const poly=(pts,fill)=>'<polygon points="'+pts.map(v=>point(...v).map(n=>n.toFixed(1)).join(',')).join(' ')+'" fill="'+fill+'" stroke="#b9d8e8" stroke-width="1.2"/>';
  const blocks=rows.map((z,i)=>{
   const x=Number(z.position.x),y=Number(z.position.y),l=Number(z.longueur),w=Number(z.largeur),h=Number(z.hauteur??z.height);
   const p000=[x,y,0],p100=[x+l,y,0],p110=[x+l,y+w,0],p010=[x,y+w,0],p001=[x,y,h],p101=[x+l,y,h],p111=[x+l,y+w,h],p011=[x,y+w,h];
   const center=point(x+l/2,y+w/2,h);
   return '<g>'+poly([p001,p101,p111,p011],'#277da5')+poly([p100,p110,p111,p101],'#174d70')+poly([p010,p110,p111,p011],'#123c5a')+'<text x="'+center[0].toFixed(1)+'" y="'+(center[1]-5).toFixed(1)+'" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="700">'+esc(z.zone||('Zone '+(i+1)))+'</text><text x="'+center[0].toFixed(1)+'" y="'+(center[1]+8).toFixed(1)+'" text-anchor="middle" fill="#d9f1ff" font-size="8">'+l.toFixed(2)+' × '+w.toFixed(2)+' × '+h.toFixed(2)+' m</text></g>';
  }).join('');
  const equipmentMarkers=rows.flatMap(z=>positionedEquipment(z,trade).map(({item,index,key})=>{
   const x=Number(z.position.x)+Number(item.x),y=Number(z.position.y)+Number(item.y),height=Number(z.elevationNiveau||0)+Number(item.hauteur),p=point(x,y,height),color=equipmentColor(item,trade),label=String(item.designation||item.nom||item.type||"Équipement").slice(0,24),status=String(item.statut||"à vérifier");
   return '<g><title>'+esc(label+' · '+trade+' · '+status+' · '+z.zone+' · position enregistrée X '+item.x+' m, Y '+item.y+' m, hauteur '+item.hauteur+' m')+'</title><circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="6" fill="'+color+'" stroke="#071827" stroke-width="2"/><circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="2" fill="#071827"/><text x="'+(p[0]+8).toFixed(1)+'" y="'+(p[1]-7).toFixed(1)+'" fill="#fff" font-size="8" stroke="#071827" stroke-width="2" paint-order="stroke">'+esc(label)+'</text></g>';
  })).join('');
  const networkLines=rows.flatMap(zone=>{
   const elevation=zone.elevationNiveau;
   if(elevation===null||elevation===undefined||String(elevation).trim()===""||!Number.isFinite(Number(elevation)))return [];
   return (Array.isArray(zone.reseaux)?zone.reseaux:[]).filter(net=>networkMatch(net,trade)).map(net=>{
    const coords=validNetworkCoordinates(zone,net);
    if(coords.length<2||coords.some(p=>p.h===null||!Number.isFinite(p.h)))return "";
    const points=coords.map(p=>point(Number(zone.position.x)+p.x,Number(zone.position.y)+p.y,Number(elevation)+p.h));
    const path=points.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
    const color=networkColor(net),planned=/projet|prévu|prevu|à créer|a creer/i.test(String(net.statut||"")),dash=planned?' stroke-dasharray="6 4"':"";
    return '<g><title>'+esc((net.type||"Réseau")+" · "+(net.statut||"état non renseigné")+" · "+zone.zone+" · tracé 3D saisi")+'</title><path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"'+dash+'/>'+points.map(p=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3" fill="'+color+'" stroke="#071827" stroke-width="1"/>').join("")+'</g>';
   });
  }).join("");
  return '<svg class="alba-trade-plan-svg alba-trade-axonometric" viewBox="0 0 '+svgW.toFixed(0)+' '+svgH.toFixed(0)+'" role="img" aria-label="Vue volumétrique axonométrique indicative du lot '+esc(trade)+'"><rect width="100%" height="100%" fill="#0b1c2b"/>'+blocks+networkLines+equipmentMarkers+'<text x="'+pad+'" y="'+(svgH-9)+'" fill="#91aec2" font-size="8">VOLUMES, ÉQUIPEMENTS ET CHEMINEMENTS · DONNÉES SAISIES</text></svg><p class="alba-trade-plan-note">Les repères et cheminements sont affichés uniquement lorsque leurs coordonnées sont enregistrées et cohérentes avec les dimensions des zones. Les pointillés signalent un réseau en projet. Les éléments non positionnés ne sont pas reconstitués.</p>';
 }

 const style=root.document&&root.document.getElementById("alba-trade-view-styles");
 if(root.document&&!style){
  const node=root.document.createElement("style");node.id="alba-trade-view-styles";
  node.textContent=".alba-trade-zone-details{display:grid;gap:8px;margin-top:12px}.alba-trade-zone-details-title{font-size:9px;font-weight:850;letter-spacing:.08em;color:var(--muted)}.alba-trade-zone-detail{padding:10px;border:1px solid var(--border,#29465c);border-radius:10px;background:color-mix(in srgb,var(--surface,#0d2032) 88%,var(--accent,#49bfe8) 12%)}.alba-trade-zone-detail>strong{font-size:11px}.alba-trade-zone-count{float:right;color:var(--muted);font-size:9px}.alba-trade-zone-detail ul{margin:8px 0 0;padding-left:17px;font-size:10px;line-height:1.55}.alba-trade-zone-detail li+li{margin-top:4px}.alba-trade-zone-detail li span{color:var(--muted)}.alba-trade-zone-detail p{margin:7px 0 0;color:var(--muted);font-size:10px;line-height:1.45}.alba-trade-installation{margin:14px 0;padding:12px;border:1px solid var(--border,#29465c);border-radius:13px;background:var(--surface,#0d2032)}.alba-trade-installation>b{display:block;margin-bottom:9px;font-size:9px;letter-spacing:.08em;color:var(--muted)}.alba-trade-plan-svg{display:block;width:100%;height:auto;max-height:360px;border-radius:9px}.alba-trade-axonometric{max-height:420px}.alba-trade-plan-empty{padding:18px;border:1px dashed var(--border,#29465c);border-radius:9px;color:var(--muted);font-size:11px;line-height:1.5}.alba-trade-plan-note{margin:8px 0 0;color:var(--muted);font-size:10px;line-height:1.45}";
  root.document.head.appendChild(node);
 }
 root.ALBA_TRADE_VIEW=Object.freeze({version:"0.4.0",renderZonePlan,renderAxonometric,renderAxonometricPlan});
})(typeof window!=="undefined"?window:globalThis);
