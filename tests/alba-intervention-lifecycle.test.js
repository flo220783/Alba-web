const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

function extract(name, nextName) {
  const start = html.indexOf("function " + name + "(");
  const end = html.indexOf("function " + nextName + "(", start + 1);
  assert.ok(start >= 0 && end > start, "Missing function range: " + name);
  return html.slice(start, end);
}

const project = {
  id: "ALBA-TEST-001",
  planningInterventions: [{
    id: "T1-IF-01",
    titre: "Coordination toiture / photovoltaïque",
    etape: "Vérifier les interfaces",
    statut: "À planifier"
  }],
  coordination: [],
  journal: []
};
const prompts = [];
const alerts = [];
const confirmations = [];
const views = [];
let saves = 0;
let failSave = false;
const context = {
  projets: [project],
  prompt: (message) => prompts.shift() ?? null,
  alert: (message) => alerts.push(String(message)),
  confirm: (message) => { confirmations.push(String(message)); return true; },
  sauvegarder: () => { saves++; return !failSave; },
  voir: (id) => views.push(id),
  albaJournaliser: (p, texte, source, auteur) => {
    p.journal.unshift({ texte, source, auteur });
  },
  Date
};
vm.createContext(context);

vm.runInContext(extract("albaFinaliserModificationProjet", "albaPlanifierIntervention"), context);

for (const [name, nextName] of [
  ["albaPlanifierIntervention", "albaMarquerInterventionRealisee"],
  ["albaMarquerInterventionRealisee", "albaValiderIntervention"],
  ["albaValiderIntervention", "albaInterfacesProjet"],
  ["albaAjouterCoordinationTestAuPlanning", "albaQualifierCoordinationTest"]
]) vm.runInContext(extract(name, nextName), context);

const item = project.planningInterventions[0];

// A task cannot be completed before it has been scheduled.
context.albaMarquerInterventionRealisee(project.id, item.id);
assert.equal(item.statut, "À planifier");
assert.equal(prompts.length, 0);
assert.match(alerts.at(-1), /planifiée/);

// Invalid calendar dates must not mutate the intervention.
prompts.push("Équipe solaire", "31/02/2027");
context.albaPlanifierIntervention(project.id, item.id);
assert.equal(item.statut, "À planifier");
assert.equal(item.responsable, undefined);
assert.match(alerts.at(-1), /date n’est pas valide/);
assert.equal(saves, 0);

// Valid planning records a responsible person and a real calendar date.
prompts.push("Équipe solaire", "15/02/2027");
context.albaPlanifierIntervention(project.id, item.id);
assert.equal(item.statut, "Planifiée");
assert.equal(item.responsable, "Équipe solaire");
assert.equal(item.datePrevue, "15/02/2027");
assert.equal(saves, 1);
assert.deepEqual(views, [project.id]);

// A planned task cannot be planned a second time.
context.albaPlanifierIntervention(project.id, item.id);
assert.equal(saves, 1);
assert.match(alerts.at(-1), /À planifier/);

// A task cannot be validated before its completion has been declared.
context.albaValiderIntervention(project.id, item.id);
assert.equal(item.statut, "Planifiée");
assert.match(alerts.at(-1), /après la déclaration de réalisation/);

// Completion requires a named contributor and explicit confirmation.
prompts.push("Technicienne solaire");
context.albaMarquerInterventionRealisee(project.id, item.id);
assert.equal(item.statut, "Réalisée — à valider");
assert.equal(item.realiseePar, "Technicienne solaire");
assert.equal(saves, 2);

// A completed task must not be declared completed again.
context.albaMarquerInterventionRealisee(project.id, item.id);
assert.equal(saves, 2);
assert.match(alerts.at(-1), /planifiée/);

// Final validation requires a named responsible person and sets CORE's canonical status.
prompts.push("Conducteur de travaux");
context.albaValiderIntervention(project.id, item.id);
assert.equal(item.statut, "Validé par le responsable");
assert.equal(item.valideePar, "Conducteur de travaux");
assert.ok(item.dateValidation);
assert.equal(saves, 3);

// A validated task cannot be validated again.
context.albaValiderIntervention(project.id, item.id);
assert.equal(saves, 3);
assert.match(alerts.at(-1), /après la déclaration de réalisation/);

// A TEST 1 coordination handoff is explicit, traceable and duplicate-safe.
const customPoint = {
  id: "COORD-T1-01",
  titre: "Réserver le passage des réseaux",
  etape: "Coordination",
  question: "Confirmer le cheminement",
  statut: "À examiner",
  origine: "Observation laboratoire TEST 1",
  referenceCasTest: "T1-IF-02",
  metiersConcernes: "Électricité, maçonnerie",
  decisionAttendue: "Valider le cheminement"
};
project.coordination.push(customPoint);
context.confirm = () => true;
context.albaAjouterCoordinationTestAuPlanning(project.id, "T1-IF-02");
const linked = project.planningInterventions.find(x => x.id === customPoint.id);
assert.ok(linked, "TEST 1 coordination point must be added to the planning");
assert.equal(linked.statut, "À planifier");
assert.equal(linked.origine, "Observation laboratoire TEST 1");
assert.equal(linked.referenceCasTest, "T1-IF-02");
assert.equal(linked.metiersConcernes, customPoint.metiersConcernes);
assert.equal(linked.decisionAttendue, customPoint.decisionAttendue);
assert.equal(saves, 4);

context.albaAjouterCoordinationTestAuPlanning(project.id, "T1-IF-02");
assert.equal(project.planningInterventions.filter(x => x.id === customPoint.id).length, 1);
assert.equal(saves, 4);

customPoint.statut = "Validé par le responsable";
context.albaAjouterCoordinationTestAuPlanning(project.id, "T1-IF-02");
assert.equal(saves, 4);


 // A failed persistence operation must restore the project and must not refresh the UI.
const beforeFailedSaveViews = views.length;
const failedItem = {
  id: "T1-IF-FAIL",
  titre: "Test de sauvegarde",
  etape: "Contrôle",
  statut: "À planifier"
};
project.planningInterventions.push(failedItem);
failSave = true;
prompts.push("Responsable test", "16/02/2027");
context.albaPlanifierIntervention(project.id, failedItem.id);
failSave = false;
const restoredFailedItem = project.planningInterventions.find(x => x.id === failedItem.id);
assert.equal(restoredFailedItem.statut, "À planifier");
assert.equal(restoredFailedItem.responsable, undefined);
assert.equal(views.length, beforeFailedSaveViews);
assert.match(alerts.at(-1), /sauvegarde a échoué/);

// A failed TEST 1 handoff must also remove the provisional planning entry.
const failedPoint = {
  id: "COORD-T1-FAIL",
  titre: "Test de transfert",
  statut: "À examiner",
  origine: "Observation laboratoire TEST 1",
  referenceCasTest: "T1-IF-FAIL",
  decisionAttendue: "Décision test"
};
project.coordination.push(failedPoint);
const beforeFailedHandoffSaves = saves;
failSave = true;
context.albaAjouterCoordinationTestAuPlanning(project.id, "T1-IF-FAIL");
failSave = false;
assert.equal(project.planningInterventions.some(x => x.id === failedPoint.id), false);
assert.equal(saves, beforeFailedHandoffSaves + 1);
assert.match(alerts.at(-1), /sauvegarde a échoué/);

console.log("ALBA intervention lifecycle runtime tests: OK");
