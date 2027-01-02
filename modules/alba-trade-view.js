/**
 * ALBA — vue d'implantation par métier
 * v0.1.0 — représentation 2D de repérage issue uniquement des zones enregistrées.
 * Ne prétend pas être une maquette 3D ni un plan d'exécution.
 */
(function(root){
 "use strict";
 const esc=value=>String(value==null?"":value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function renderZonePlan(zones,trade){
  const rows=(Array.isArray(zones)?zones:[]).filter(z=>
   Number(z.longueur)>0&&Number(z.largeur)>0&&z.position&&
   Number.isFinite(Number(z.position.x))&&Number.isFinite(Number(z.position.y))
  );
  if(!rows.length)return '<div class="alba-trade-plan-empty">Aucune zone avec dimensions et position X/Y exploitables. Complète le relevé pour afficher le plan d’implantation.</div>';
  const minX=Math.min(...rows.map(z=>Number(z.position.x))),minY=Math.min(...rows.map(z=>Number(z.position.y)));
  const maxX=Math.max(...rows.map(z=>Number(z.position.x)+Number(z.longueur))),maxY=Math.max(...rows.map(z=>Number(z.position.y)+Number(z.largeur)));
  const width=Math.max(1,maxX-minX),height=Math.max(1,maxY-minY),scale=Math.min(520/width,250/height);
  const pad=26,svgW=Math.max(300,width*scale+pad*2),svgH=Math.max(150,height*scale+pad*2);
  const equipmentTypes=["equipementsElectriques","equipements","appareillages"];
  const zoneShapes=rows.map((z,i)=>{
   const x=pad+(Number(z.position.x)-minX)*scale,y=pad+(Number(z.position.y)-minY)*scale,w=Number(z.longueur)*scale,h=Number(z.largeur)*scale;
   const items=equipmentTypes.flatMap(key=>Array.isArray(z[key])?z[key]:[]);
   const networks=Array.isArray(z.reseaux)?z.reseaux:[];
   const count=trade==="Électricité"||trade==="Photovoltaïque"?items.length+networks.length:networks.length;
   const label=esc(z.zone||("Zone "+(i+1)));
   return '<g><rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+Math.max(3,w).toFixed(1)+'" height="'+Math.max(3,h).toFixed(1)+'" rx="5" fill="#163a55" stroke="#61b8dc" stroke-width="1.8"/><text x="'+(x+6).toFixed(1)+'" y="'+(y+15).toFixed(1)+'" fill="#eef8ff" font-size="10">'+label+'</text><text x="'+(x+6).toFixed(1)+'" y="'+(y+29).toFixed(1)+'" fill="#a9c8dc" font-size="8">'+Number(z.longueur).toFixed(2)+' × '+Number(z.largeur).toFixed(2)+' m</text>'+(count?'<circle cx="'+(x+w/2).toFixed(1)+'" cy="'+(y+h/2).toFixed(1)+'" r="10" fill="#e6a23c" stroke="#fff" stroke-width="1"/><text x="'+(x+w/2).toFixed(1)+'" y="'+(y+h/2+3).toFixed(1)+'" text-anchor="middle" fill="#142333" font-size="9" font-weight="700">'+count+'</text>':'')+'</g>';
  }).join("");
  return '<svg class="alba-trade-plan-svg" viewBox="0 0 '+svgW.toFixed(0)+' '+svgH.toFixed(0)+'" role="img" aria-label="Plan de repérage indicatif des zones du lot '+esc(trade)+'"><defs><pattern id="albaTradeGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#29465c" stroke-width=".6"/></pattern></defs><rect width="100%" height="100%" fill="#0b1c2b"/><rect width="100%" height="100%" fill="url(#albaTradeGrid)"/>'+zoneShapes+'<text x="'+pad+'" y="'+(svgH-8)+'" fill="#91aec2" font-size="8">VUE DE DESSUS · REPÉRAGE INDICATIF · NON EXÉCUTIF</text></svg><p class="alba-trade-plan-note">Les pastilles indiquent un nombre d’équipements ou de réseaux recensés dans la zone, pas leur position exacte. Les données non renseignées ne sont pas reconstituées.</p>';
 }

 const style=root.document&&root.document.getElementById("alba-trade-view-styles");
 if(root.document&&!style){const node=root.document.createElement("style");node.id="alba-trade-view-styles";node.textContent=".alba-trade-installation{margin:14px 0;padding:12px;border:1px solid var(--border,#29465c);border-radius:13px;background:var(--surface,#0d2032)}.alba-trade-installation>b{display:block;margin-bottom:9px;font-size:9px;letter-spacing:.08em;color:var(--muted)}.alba-trade-plan-svg{display:block;width:100%;height:auto;max-height:300px;border-radius:9px}.alba-trade-plan-empty{padding:18px;border:1px dashed var(--border,#29465c);border-radius:9px;color:var(--muted);font-size:11px;line-height:1.5}.alba-trade-plan-note{margin:8px 0 0;color:var(--muted);font-size:10px;line-height:1.45}";root.document.head.appendChild(node);}
 root.ALBA_TRADE_VIEW=Object.freeze({version:"0.1.0",renderZonePlan});
})(typeof window!=="undefined"?window:globalThis);
