const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

const homeStart = html.indexOf('<div class="alba-simple-actions"');
const homeEnd = html.indexOf("</div>", homeStart);
assert.ok(homeStart >= 0 && homeEnd > homeStart, "mobile home must expose its primary actions");
const homeActions = html.slice(homeStart, homeEnd + 6);

assert.match(homeActions, /onclick="nouveauProjetmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")"/, "home must provide a direct create-project action");
assert.match(homeActions, /<b>Créer un chantier<metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"/b>/, "create-project action must have a clear French label");
assert.match(homeActions, /href="#chantiers"/, "home must link to the project list");
assert.match(homeActions, /<b>Mes chantiers<metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"/b>/, "project-list action must have a clear French label");
assert.match(homeActions, /href="#alba-visit3d"/, "home must link to the 3D visit area");
assert.match(homeActions, /<b>Faire une visite<metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"/b>/, "visit action must have a clear French label");
assert.match(html, /id="chantiers"/, "project-list destination must exist");
assert.match(html, /id="alba-visit3d"/, "visit destination must exist");

const demoButton = html.match(/<button[^>]*class="alba-simple-test"[^>]*>[metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"smetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"S]*?<metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"/button>/);
assert.ok(demoButton, "home must keep a dedicated TEST NUMÉRO 1 entry");
assert.match(demoButton[0], /onclick="albaAccederChantierTestmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")"/, "demo entry must open the test workflow");
assert.match(demoButton[0], /TEST NUMÉRO 1/, "demo entry must clearly identify the fictitious test site");

const accessStart = html.indexOf("function albaAccederChantierTest()");
const demoStart = html.indexOf("async function albaCreerTestNumero1()", accessStart);
assert.ok(accessStart >= 0 && demoStart > accessStart, "demo access and initialization functions must exist");
const accessFunction = html.slice(accessStart, demoStart);
assert.match(accessFunction, /albaCreerTestNumero1metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")/, "demo access must initialize the permanent test project");

const demoEnd = html.indexOf("metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"n}metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"n", demoStart);
assert.ok(demoEnd > demoStart, "demo initialization function must be complete");
const demoFunction = html.slice(demoStart, demoEnd);
assert.match(demoFunction, /const id="ALBA-TEST-001"/, "demo project must keep a stable identifier");
assert.match(demoFunction, /localStoragemetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser".setItemmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(CLE,JSONmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser".stringifymetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(projetsmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")/, "demo project must be persisted");
assert.match(demoFunction, /albaVisit3DSaveAllmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(allmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")/, "demo 3D survey data must be persisted");
assert.match(demoFunction, /alba-visit3d.*scrollIntoView/s, "opening the demo must guide the user to the visit area");
assert.match(demoFunction, /Donnée fictive|fictif|fictive/, "demo data must remain explicitly identified as fictitious");

assert.match(demoFunction, /scenarioALBA/, "demo project must persist its shared scenario reference");
assert.match(demoFunction, /Villa des Amandiers/, "demo scenario must have a distinct fictional project identity");
assert.match(demoFunction, /Val-des-Pins metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(commune imaginairemetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")/, "demo location must be explicitly imaginary");
assert.match(demoFunction, /surfaceExistanteM2:145/, "demo scenario must define its fictional building programme");
assert.match(demoFunction, /lots:metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"[/, "demo scenario must cover multiple construction trades");
assert.match(demoFunction, /casDeTest:metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"[/, "demo scenario must define explicit interface test cases");
assert.match(demoFunction, /T1-IF-08/, "demo scenario must include reception and reservation testing");
assert.match(demoFunction, /aucune adresse, mesure, photo, validation ou conformité ne représente un chantier réel/i, "demo scenario must explicitly prohibit treating its data as real");

assert.match(html, /function albaRendreScenarioVillametiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(pmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")/, "TEST 1 must render its complete Villa des Amandiers scenario");
assert.match(html, /metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"$metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"{albaRendreScenarioVillametiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(pmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"}/, "the scenario panel must be visible in the TEST 1 dossier");
assert.match(html, /04 · PARCOURS DES 8 CAS DE TEST/, "the dossier must expose the eight scenario test cases");
assert.match(html, /OUVRIR L’ESPACE ALBA ASSOCIÉ/, "each test case must provide a route into the relevant ALBA workspace");
assert.match(html, /HYPOTHÈSE PHOTOVOLTAÏQUE/, "the visible scenario must explain its fictional PV assumptions");
assert.match(html, /PROGRAMME ET ESPACES/, "the visible scenario must expose its fictional rooms and areas");

assert.match(html, /const examines=casmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser".filter/, "scenario must calculate the number of individually examined test cases");
assert.match(html, /suivimetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"["cas:"metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"+xmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser".idmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"]/, "scenario must read each test case's own saved status");
assert.ok(html.includes("albaTestLabExaminer(") && html.includes("cas:"), "each scenario case must call the recorded examination action using its case key");
assert.match(html, /Cas examinés/, "scenario dashboard must expose case progress");
assert.match(html, /jamais une conformité ou une validation technique/, "case examination must not be presented as technical validation");
assert.match(html, /Observation du laboratoire fictif TEST 1/, "ALBA CORE must identify the fictional source of test observations");
assert.match(html, /Reprendre une observation du scénario fictif/, "ALBA CORE must turn a recorded test observation into a follow-up suggestion");
assert.match(html, /aucune réserve n’est créée automatiquement/, "test observations must never create reservations automatically");
assert.match(html, /!StringmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(observationmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser".notemetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"|metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"|""metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser".trimmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")/, "only non-empty recorded observations may feed ALBA CORE");
assert.match(html, /destinationsmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"[cmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser".idmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"]metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"|metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"|"3d"/, "TEST 1 observations must retain their relevant ALBA workspace destination");
assert.ok(html.includes("albaPreparerProjet('+albaInlineId(p.id)"), "CORE follow-up actions from TEST 1 must open the associated ALBA workspace");
assert.match(html, /Observations TEST 1/, "operational tracking must count fictional lab observations separately");
assert.match(html, /Notes fictives séparées · non comptées comme réserves/, "fictional lab notes must remain separate from real reservations");
assert.match(html, /Suivi séparé des réserves et de la coordination/, "lab notes must be explicitly separated from operational records");
assert.match(html, /observationLine/, "operational tracking must display written lab observations");
assert.ok(html.includes("function albaConvertirObservationTestEnReserve(id,casId)"), "TEST 1 observations must have a dedicated human-controlled reservation conversion");
const conversionStart = html.indexOf("function albaConvertirObservationTestEnReserve");
const conversionEnd = html.indexOf("metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"n}metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"n", conversionStart);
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
const coordinationEnd = html.indexOf("metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"n}metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"n", coordinationStart);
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
assert.match(html, /suivismetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser".filtermetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(x=>xmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser".origine==="Observation laboratoire TEST 1"metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")/, "TEST 1-created coordination points must appear separately in the coordination area");
assert.match(html, /Observation fictive conservéemetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"./, "created coordination points must retain their fictional source label");
assert.match(html, /Toute mise au planning reste une décision humaine/, "TEST 1 coordination planning must remain an explicit human decision");




assert.ok(html.includes("function albaQualifierCoordinationTest(id,casId)"), "TEST 1 coordination points must support human qualification");
const qualificationStart = html.indexOf("function albaQualifierCoordinationTest");
const qualificationEnd = html.indexOf("metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"n}metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"n", qualificationStart);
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
const planningCoordEnd = html.indexOf("metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"n}metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"n", planningCoordStart);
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
assert.match(html, /AJOUTER AU PLANNING/, "unplanned TEST 1 coordination points must expose an explicit planning action");
assert.match(html, /function albaAnalyserDependancesMultiMetiersmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(pmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")[metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"smetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"S]*?const personnalises=StringmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"(pmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser".idmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser")==="ALBA-TEST-001"/, "multi-trade dependency analysis must include TEST 1 coordination points");
assert.match(html, /metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"|metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"|metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"/, "custom coordination trade assignments must be carried into dependency analysis");
assert.match(html, /decisionAttendue:pointmetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser".decisionAttenduemetiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"|metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"|decisionAttendue:x.decisionAttendue\|\|"À définir"/, "custom coordination expected decisions must be carried into dependency analysis");
assert.match(html, /<b>Métiers concernés :<metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"/b>/, "dependency view must display trades involved");
assert.match(html, /<b>Décision attendue :<metiersConcernes:x.metiersConcernesdecisionAttendue:x.decisionAttendue\|\|"À définir"|decisionAttendue:x.decisionAttendue\|\|"À définir"|"À préciser"/b>/, "dependency view must display the expected decision");

console.log("ALBA mobile home actions and TEST NUMÉRO 1 access: OK");
