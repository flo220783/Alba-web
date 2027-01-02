const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const start = html.indexOf("function albaPreparerSuppressionProjet(");
const end = html.indexOf("async function supprimer(id)", start);
assert.ok(start >= 0 && end > start, "project deletion data helper must exist");
const context = vm.createContext({ String, Object, Array });
vm.runInContext(html.slice(start, end), context);

const projets = [{id:"p1"}, {id:"p2"}];
const plans = {p1:[{id:"plan1"}], p2:[{id:"plan2"}]};
const releves = {p1:[{id:"zone1"}], p2:[{id:"zone2"}]};
const reperages = [{id:1,projectId:"p1"}, {id:2,projectId:"p2"}, {id:3,projectId:null}];
const result = context.albaPreparerSuppressionProjet("p1", projets, plans, releves, reperages);
assert.deepEqual(JSON.parse(JSON.stringify(result.projets)), [{id:"p2"}]);
assert.deepEqual(JSON.parse(JSON.stringify(result.plans)), {p2:[{id:"plan2"}]});
assert.deepEqual(JSON.parse(JSON.stringify(result.releves3D)), {p2:[{id:"zone2"}]});
assert.deepEqual(JSON.parse(JSON.stringify(result.reperages)), [{id:2,projectId:"p2"},{id:3,projectId:null}]);

const deletionStart = html.indexOf("async function supprimer(id)");
const deletionEnd = html.indexOf("function nouvelleVisite", deletionStart);
const deletion = html.slice(deletionStart, deletionEnd);
assert.match(deletion, /await albaLireTousDocuments\(db\)/, "deletion must inspect IndexedDB documents before mutation");
assert.match(deletion, /albaAttendreTransactionDocuments\(tx\)/, "document deletion must await transaction completion");
assert.match(deletion, /attente\.then\(resolve,reject\)/, "transaction completion must settle the deletion promise");
assert.match(deletion, /localStorage\.setItem\(CLE,JSON\.stringify\(filtres\.projets\)\)/, "project changes must be persisted");
assert.match(deletion, /localStorage\.setItem\(ALBA_MAPS_KEY,JSON\.stringify\(filtres\.reperages\)\)/, "project-linked map pins must be removed");
assert.match(deletion, /Object\.entries\(avant\)/, "local storage snapshot must be restorable on failure");
assert.match(deletion, /suppressionConfirmee/, "committed deletion must not be rolled back by a later UI refresh error");

console.log("ALBA project deletion cascade and rollback safeguards: OK");
