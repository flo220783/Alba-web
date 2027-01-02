const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

const homeStart = html.indexOf('<div class="alba-simple-actions"');
const homeEnd = html.indexOf("</div>", homeStart);
assert.ok(homeStart >= 0 && homeEnd > homeStart, "mobile home must expose its primary actions");
const homeActions = html.slice(homeStart, homeEnd + 6);

assert.match(homeActions, /onclick="nouveauProjet\(\)"/, "home must provide a direct create-project action");
assert.match(homeActions, /<b>Créer un chantier<\/b>/, "create-project action must have a clear French label");
assert.match(homeActions, /href="#chantiers"/, "home must link to the project list");
assert.match(homeActions, /<b>Mes chantiers<\/b>/, "project-list action must have a clear French label");
assert.match(homeActions, /href="#alba-visit3d"/, "home must link to the 3D visit area");
assert.match(homeActions, /<b>Préparer un relevé 3D<\/b>/, "3D workspace action must be clearly distinguished from a field visit");
assert.match(html, /id="chantiers"/, "project-list destination must exist");
assert.match(html, /id="alba-visit3d"/, "visit destination must exist");
assert.ok(html.includes('id="albaOpenFieldTestButton"'), "home must expose a separate field-test project");
assert.ok(html.includes("albaOuvrirTestTerrainPV()"), "field-test action must open its dedicated project");
assert.ok(html.includes('const id="ALBA-TEST-TERRAIN-PV-001"'), "field-test project must use a dedicated stable ID");
assert.ok(html.includes('nom:"TEST TERRAIN PV — TOITURE"'), "field-test project must be clearly named");
assert.ok(html.includes("albaTestFictif:true"), "field-test project must be explicitly marked fictitious");
assert.ok(html.includes("DOSSIER D’ESSAI ENTIÈREMENT FICTIF"), "field-test project must carry a clear fictitious-data warning");
assert.ok(html.includes("if(!sauvegarder()){\n   projets=avant;\n   return;"), "field-test project must roll back if persistence fails");


assert.ok(html.includes('onclick="voirVisite(\'+albaInlineId(p.id)+\',\'+v.id+\')"'), "visit library must safely open visits for text-based project IDs");
const visitSaveStart = html.indexOf("async function enregistrerVisite(e){");
const visitSaveEnd = html.indexOf("\nfunction voirVisite", visitSaveStart);
assert.ok(visitSaveStart >= 0 && visitSaveEnd > visitSaveStart, "field visit save handler must exist");
const visitSave = html.slice(visitSaveStart, visitSaveEnd);
assert.ok(visitSave.includes("const visitesAvant=Array.isArray(p.visites)?p.visites.slice():[];"), "visit save must preserve the previous visit list");
assert.ok(visitSave.includes("v.photos=[...(ancienne?.photos||[])];"), "editing a visit must not mutate the previous photo array");
assert.ok(visitSave.includes("p.visites=visitesAvant;"), "failed visit save must restore the previous visits");
assert.ok(visitSave.includes('bouton.textContent="ENREGISTRER LA VISITE";'), "failed visit save must re-enable the form action");

const projectSubmitStart = html.indexOf('document.getElementById("projectForm").addEventListener("submit",e=>{');
const projectSubmitEnd = html.indexOf("\n});", projectSubmitStart);
assert.ok(projectSubmitStart >= 0 && projectSubmitEnd > projectSubmitStart, "project form submit handler must exist");
const projectSubmit = html.slice(projectSubmitStart, projectSubmitEnd);
assert.ok(projectSubmit.includes("const projetsAvant=projets.slice();"), "project save must snapshot the previous in-memory list");
assert.ok(projectSubmit.includes("projets=projetsAvant;"), "failed project save must restore the previous in-memory list");
assert.ok(projectSubmit.indexOf("fermerForm();") > projectSubmit.indexOf("if(sauvegarder()){"), "project form must close only after a successful save");
assert.ok(projectSubmit.indexOf("voir(p.id);") > projectSubmit.indexOf("if(sauvegarder()){"), "project dossier must open only after a successful save");


const demoButton = html.match(/<button[^>]*class="alba-simple-test"[^>]*>[\s\S]*?<\/button>/);
assert.ok(demoButton, "home must keep a dedicated TEST NUMÉRO 1 entry");
assert.match(demoButton[0], /onclick="albaOuvrirLaboratoireTest\(\)"/, "demo entry must invoke the resilient direct-opening action");
assert.match(demoButton[0], /id="albaOpenTestButton"/, "demo entry must have a stable button id");
assert.match(demoButton[0], /TEST NUMÉRO 1/, "demo entry must clearly identify the fictitious test site");

const accessStart = html.indexOf("function albaOuvrirLaboratoireTest()");
const demoStart = html.indexOf("async function albaCreerTestNumero1()", accessStart);
assert.ok(accessStart >= 0 && demoStart > accessStart, "direct demo access and initialization functions must exist");
const accessFunction = html.slice(accessStart, demoStart);
assert.match(accessFunction, /projets\.find\(x=>x&&/, "demo access must find the existing permanent test project first");
assert.match(accessFunction, /voir\(existant\.id\)/, "demo access must first attempt to open the existing TEST 1 dossier");
assert.match(accessFunction, /MODE ACCÈS DIRECT/, "demo access must provide a fallback dossier when advanced rendering fails");
assert.match(accessFunction, /albaPreparerProjet/, "fallback dossier must provide direct access to project workspaces");
assert.match(accessFunction, /window\.albaOuvrirLaboratoireTest=albaOuvrirLaboratoireTest/, "direct entry action must be explicitly exposed to the home button");

const demoEnd = html.indexOf("\n}\n", demoStart);
assert.ok(demoEnd > demoStart, "demo initialization function must be complete");
const demoFunction = html.slice(demoStart, demoEnd);
assert.match(demoFunction, /const id="ALBA-TEST-001"/, "demo project must keep a stable identifier");
assert.match(demoFunction, /if\(!sauvegarder\(\)\)return;/, "demo project must use the protected project save helper");
assert.doesNotMatch(demoFunction, /localStorage\.setItem\(CLE,JSON\.stringify\(projets\)\)/, "demo project must not bypass protected project persistence");
assert.match(demoFunction, /albaVisit3DSaveAll\(all\)/, "demo 3D survey data must be persisted");
assert.match(demoFunction, /voir\(id\)/, "opening the demo must open the actual project dossier after initialization");
assert.match(demoFunction, /albaAjouterDocumentDemo\(id\)\.then/, "demo document creation must run without blocking the project opening");
assert.doesNotMatch(demoFunction, /await albaAjouterDocumentDemo\(id\)/, "TEST 1 opening must not wait for the optional demo document database operation");
assert.doesNotMatch(demoFunction, /alba-visit3d.*scrollIntoView/s, "opening the demo must not divert users to the 3D form instead of the dossier");
assert.match(demoFunction, /Donnée fictive|fictif|fictive/, "demo data must remain explicitly identified as fictitious");

assert.match(demoFunction, /scenarioALBA/, "demo project must persist its shared scenario reference");
assert.match(demoFunction, /Villa des Amandiers/, "demo scenario must have a distinct fictional project identity");
assert.match(demoFunction, /Val-des-Pins \(commune imaginaire\)/, "demo location must be explicitly imaginary");
assert.match(demoFunction, /surfaceExistanteM2:145/, "demo scenario must define its fictional building programme");
assert.match(demoFunction, /lots:\[/, "demo scenario must cover multiple construction trades");
assert.match(demoFunction, /casDeTest:\[/, "demo scenario must define explicit interface test cases");
assert.match(demoFunction, /T1-IF-08/, "demo scenario must include reception and reservation testing");
assert.match(demoFunction, /aucune adresse, mesure, photo, validation ou conformité ne représente un chantier réel/i, "demo scenario must explicitly prohibit treating its data as real");

assert.match(html, /function albaRendreScenarioVilla\(p\)/, "TEST 1 must render its complete Villa des Amandiers scenario");
assert.match(html, /\$\{albaRendreScenarioVilla\(p\)\}/, "the scenario panel must be visible in the TEST 1 dossier");
assert.match(html, /04 · PARCOURS DES 8 CAS DE TEST/, "the dossier must expose the eight scenario test cases");
assert.match(html, /OUVRIR L’ESPACE ALBA ASSOCIÉ/, "each test case must provide a route into the relevant ALBA workspace");
assert.match(html, /HYPOTHÈSE PHOTOVOLTAÏQUE/, "the visible scenario must explain its fictional PV assumptions");
assert.match(html, /PROGRAMME ET ESPACES/, "the visible scenario must expose its fictional rooms and areas");

assert.match(html, /const examines=cas\.filter/, "scenario must calculate the number of individually examined test cases");
assert.match(html, /suivi\["cas:"\+x\.id\]/, "scenario must read each test case's own saved status");
assert.ok(html.includes("albaTestLabExaminer(") && html.includes("cas:"), "each scenario case must call the recorded examination action using its case key");
assert.match(html, /Cas examinés/, "scenario dashboard must expose case progress");
assert.match(html, /jamais une conformité ou une validation technique/, "case examination must not be presented as technical validation");
assert.match(html, /Observation du laboratoire fictif TEST 1/, "ALBA CORE must identify the fictional source of test observations");
assert.match(html, /Reprendre une observation du scénario fictif/, "ALBA CORE must turn a recorded test observation into a follow-up suggestion");
assert.match(html, /aucune réserve n’est créée automatiquement/, "test observations must never create reservations automatically");
assert.match(html, /!String\(observation\.note\|\|""\)\.trim\(\)/, "only non-empty recorded observations may feed ALBA CORE");
assert.match(html, /destinations\[c\.id\]\|\|"3d"/, "TEST 1 observations must retain their relevant ALBA workspace destination");
assert.ok(html.includes("albaPreparerProjet('+albaInlineId(p.id)"), "CORE follow-up actions from TEST 1 must open the associated ALBA workspace");
assert.match(html, /Observations TEST 1/, "operational tracking must count fictional lab observations separately");
assert.match(html, /Notes fictives séparées · non comptées comme réserves/, "fictional lab notes must remain separate from real reservations");
assert.match(html, /Suivi séparé des réserves et de la coordination/, "lab notes must be explicitly separated from operational records");
assert.match(html, /observationLine/, "operational tracking must display written lab observations");
assert.ok(html.includes("function albaConvertirObservationTestEnReserve(id,casId)"), "TEST 1 observations must have a dedicated human-controlled reservation conversion");
const conversionStart = html.indexOf("function albaConvertirObservationTestEnReserve");
const conversionEnd = html.indexOf("\n}\n", conversionStart);
assert.ok(conversionStart >= 0 && conversionEnd > conversionStart, "reservation conversion function must be complete");
const conversionFunction = html.slice(conversionStart, conversionEnd);
for (const required of [
  'String(id)!=="ALBA-TEST-001"',
  'trace.statut!=="Examiné"',
  'Nom du responsable qui décide de créer cette réserve :',
  'if(!confirm(',
  'referenceCasTest:String(casId)',
  'origine:"Observation laboratoire TEST 1"',
  'trace.convertieEnAnomalieId=reserve.id',
  'statut:"À traiter"'
]) assert.ok(conversionFunction.includes(required), "conversion must preserve safeguard: " + required);
assert.ok(html.includes("CRÉER UNE RÉSERVE"), "each unconverted lab observation must expose an explicit conversion action");
assert.ok(html.includes("function albaConvertirObservationTestEnCoordination(id,casId)"), "TEST 1 observations must support explicit coordination creation");
const coordinationStart = html.indexOf("function albaConvertirObservationTestEnCoordination");
const coordinationEnd = html.indexOf("\n}\n", coordinationStart);
assert.ok(coordinationStart >= 0 && coordinationEnd > coordinationStart, "coordination conversion function must be complete");
const coordinationFunction = html.slice(coordinationStart, coordinationEnd);
for (const required of [
  'String(id)!=="ALBA-TEST-001"',
  'trace.statut!=="Examiné"',
  'Nom du responsable qui décide de créer ce point de coordination :',
  'if(!confirm(',
  'id:"test1-coord-"+String(casId)',
  'statut:"À examiner"',
  'origine:"Observation laboratoire TEST 1"',
  'trace.convertieEnCoordinationId=point.id'
]) assert.ok(coordinationFunction.includes(required), "coordination conversion must preserve safeguard: " + required);
assert.ok(html.includes("CRÉER UN POINT DE COORDINATION"), "each unconverted lab observation must expose explicit coordination creation");
assert.match(html, /suivis\.filter\(x=>x\.origine==="Observation laboratoire TEST 1"\)/, "TEST 1-created coordination points must appear separately in the coordination area");
assert.match(html, /Observation fictive conservée\./, "created coordination points must retain their fictional source label");
assert.match(html, /Toute mise au planning reste une décision humaine/, "TEST 1 coordination planning must remain an explicit human decision");




assert.ok(html.includes("function albaQualifierCoordinationTest(id,casId)"), "TEST 1 coordination points must support human qualification");
const qualificationStart = html.indexOf("function albaQualifierCoordinationTest");
const qualificationEnd = html.indexOf("\n}\n", qualificationStart);
assert.ok(qualificationStart >= 0 && qualificationEnd > qualificationStart, "coordination qualification function must be complete");
const qualificationFunction = html.slice(qualificationStart, qualificationEnd);
for (const required of [
  'String(id)!=="ALBA-TEST-001"',
  'x.origine==="Observation laboratoire TEST 1"',
  'Métiers à associer à ce point',
  'Quelle décision ou quel arbitrage est attendu',
  'Nom du responsable qui qualifie ce point',
  'point.metiersConcernes=metiers.trim()',
  'point.decisionAttendue=decision.trim()',
  'point.statut="À examiner"'
]) assert.ok(qualificationFunction.includes(required), "coordination qualification must preserve safeguard: " + required);
assert.match(html, /Métiers concernés :/, "coordination renderer must display the trades concerned");
assert.match(html, /Décision attendue :/, "coordination renderer must display the expected decision");
assert.match(html, /COMPLÉTER LES MÉTIERS ET LA DÉCISION/, "unqualified coordination points must expose a qualification action");
assert.match(html, /Qualifier un point de coordination du laboratoire/, "ALBA CORE must surface custom TEST 1 coordination points for follow-up");
assert.match(html, /Coordination issue du laboratoire fictif TEST 1/, "ALBA CORE must identify the fictional coordination source");


assert.ok(html.includes("function albaAjouterCoordinationTestAuPlanning(id,casId)"), "TEST 1 coordination points must support an explicit planning handoff");
const planningCoordStart = html.indexOf("function albaAjouterCoordinationTestAuPlanning");
const planningCoordEnd = html.indexOf("\n}\n", planningCoordStart);
assert.ok(planningCoordStart >= 0 && planningCoordEnd > planningCoordStart, "coordination planning function must be complete");
const planningCoordFunction = html.slice(planningCoordStart, planningCoordEnd);
for (const required of [
  'String(id)!=="ALBA-TEST-001"',
  'x.origine==="Observation laboratoire TEST 1"',
  'point.statut==="Validé par le responsable"',
  'p.planningInterventions.some',
  'if(!confirm(',
  'statut:"À planifier"',
  'origine:"Observation laboratoire TEST 1"',
  'referenceCasTest:String(casId)'
]) assert.ok(planningCoordFunction.includes(required), "planning handoff must preserve safeguard: " + required);
assert.ok(html.includes('metiersConcernes:x.metiersConcernes||"À préciser"'), "custom coordination trade assignments must be carried into dependency analysis");
assert.ok(html.includes('decisionAttendue:x.decisionAttendue||"À définir"'), "custom coordination expected decisions must be carried into dependency analysis");
assert.ok(html.includes('<b>Métiers concernés :</b>'), "dependency view must display trades involved");
assert.ok(html.includes('<b>Décision attendue :</b>'), "dependency view must display the expected decision");
assert.ok(html.includes("AJOUTER AU PLANNING"), "unplanned TEST 1 coordination points must expose an explicit planning action");
assert.ok(html.includes("Toute mise au planning reste une décision humaine"), "TEST 1 coordination planning must remain an explicit human decision");


assert.ok(html.includes('function albaRendrePlanningInterventions(p)'), "intervention planning must have a dedicated renderer");
const planningRenderStart = html.indexOf("function albaRendrePlanningInterventions(p)");
const planningRenderEnd = html.indexOf("\n}\n", planningRenderStart);
const planningRender = html.slice(planningRenderStart, planningRenderEnd);
assert.ok(planningRender.includes('x.metiersConcernes'), "planning entries must display associated trades when present");
assert.ok(planningRender.includes('Métiers associés :'), "planning entries must label associated trades");
assert.ok(planningRender.includes('x.origine==="Observation laboratoire TEST 1"'), "planning entries must preserve the TEST 1 source marker");
assert.ok(planningRender.includes('x.referenceCasTest'), "planning entries must preserve the originating test case reference");


function extractFunction(name,nextName){
 const start=html.indexOf("function "+name+"(");
 const end=html.indexOf("function "+nextName+"(",start+1);
 assert.ok(start>=0&&end>start,"function "+name+" must exist");
 return html.slice(start,end);
}
const planifier=extractFunction("albaPlanifierIntervention","albaMarquerInterventionRealisee");
assert.ok(planifier.includes('!=="À planifier"'), "only unplanned interventions may be scheduled");
assert.ok(planifier.includes('controle.getFullYear()!==annee'), "planned dates must be calendar-valid");
assert.ok(planifier.includes('x.statut="Planifiée"'), "planning must set the Planifiée state");
assert.ok(planifier.includes('albaFinaliserModificationProjet(p,avant)'), "planning must finalize through rollback-aware persistence");
assert.ok(html.includes('function albaFinaliserModificationProjet(p,avant)'), "project changes must have a shared rollback-aware save handler");
assert.ok(html.includes('if(index>=0){') && html.includes('Object.assign(p,avant)'), "failed saves must restore the prior project snapshot");
const realiser=extractFunction("albaMarquerInterventionRealisee","albaValiderIntervention");
assert.ok(realiser.includes('x.statut!=="Planifiée"'), "completion must require a planned intervention");
assert.ok(realiser.includes('x.statut="Réalisée — à valider"'), "completion must await human validation");
const valider=extractFunction("albaValiderIntervention","albaInterfacesProjet");
assert.ok(valider.includes('x.statut!=="Réalisée — à valider"'), "validation must require declared completion");
assert.ok(valider.includes('x.statut="Validé par le responsable"'), "final validation must use the canonical CORE status");
assert.ok(valider.includes('x.valideePar=nom.trim()'), "final validation must record the responsible person");
assert.ok(html.includes('suivi&&suivi.statut==="Validé par le responsable"'), "CORE dependency analysis must recognise the canonical validated status");

assert.ok(html.includes('intervention&&intervention.statut==="Validé par le responsable"'), "CORE must recognise a coordination point validated through its planning intervention");

console.log("ALBA mobile home actions and TEST NUMÉRO 1 access: OK");
