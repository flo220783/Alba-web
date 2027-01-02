const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync("modules/alba-trade-view.js", "utf8");
const context = {};
vm.createContext(context);
vm.runInContext(source, context);
const api = context.ALBA_TRADE_VIEW;
assert.ok(api, "trade view module must expose its API");
assert.equal(api.version, "0.4.0");
const zones = [
 {id:"z1",zone:"Séjour",longueur:5,largeur:4,hauteur:2.5,elevationNiveau:0,position:{x:0,y:0},source:"measured",equipementsElectriques:[{id:"e1"}],reseaux:[{id:"n1",type:"electricite",statut:"projet",x1:0,z1:1,x2:4,z2:1,hauteur:1.2}]},
 {id:"z2",zone:"Cuisine",longueur:3,largeur:2,position:{x:5,y:0},source:"plan",reseaux:[]},
 {id:"z3",zone:"<script>alert(1)</script>",longueur:2,largeur:2,hauteur:2.4,position:{x:0,y:4},source:"estimated"}
];
const html = api.renderAxonometric(zones,"Électricité");
assert.match(html, /<svg/);
assert.match(html, /Séjour/);
assert.doesNotMatch(html, /Cuisine/, "zones without a recorded height are excluded from 3D");
assert.match(html, /5\.00 × 4\.00 × 2\.50 m/);
assert.doesNotMatch(html, /Cuisine/);
assert.match(html, /&lt;script&gt;/);
assert.match(html, /éléments non positionnés ne sont pas reconstitués/);
assert.match(html, /tracé 3D saisi/);
assert.match(html, /stroke-dasharray="6 4"/);
assert.match(api.renderZonePlan(zones,"Électricité"), /Plan de repérage indicatif des zones du lot Électricité/);
assert.match(api.renderAxonometric([], "Électricité"), /Vue volumétrique indisponible/);
console.log("ALBA trade axonometric view: 10 assertions passed.");
