const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
const serviceWorker = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

assert.equal(manifest.name, "ALBA — Intelligence technique");
assert.equal(manifest.display, "standalone");
assert.equal(manifest.start_url, "./");
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0, "PWA must declare at least one icon");

for (const icon of manifest.icons) {
  const iconPath = path.join(root, icon.src.replace(/^\.\//, ""));
  assert.ok(fs.existsSync(iconPath), `PWA icon is missing: ${icon.src}`);
  assert.equal(icon.type, "image/svg+xml");
}

assert.match(html, /rel=["']manifest["']/i, "application must link its PWA manifest");
const leafletStylesheet = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
assert.equal(html.split(leafletStylesheet).length - 1, 1, "Leaflet stylesheet must be loaded only once");

assert.match(html, /serviceWorker\.register\(["']\.\/sw\.js["']\)/, "application must register its service worker");
assert.match(serviceWorker, /const CACHE_NAME = ["']alba-mobile-v\d+["']/);
assert.match(serviceWorker, /\.\/icons\/alba-icon\.svg/, "offline cache must include the app icon");
assert.match(serviceWorker, /cache\.addAll\(FILES_TO_CACHE\)/, "core app files must be cached during installation");

assert.match(serviceWorker, /const EXTERNAL_ASSETS = \[/, "offline mode must declare a strict external asset allowlist");
for (const asset of [
  "https://unpkg.com|/leaflet@1.9.4/dist/leaflet.css",
  "https://unpkg.com|/leaflet@1.9.4/dist/leaflet.js",
  "https://cdn.jsdelivr.net|/npm/three@0.128.0/build/three.min.js",
  "https://cdn.jsdelivr.net|/npm/three@0.128.0/examples/js/controls/OrbitControls.js"
]) {
  const [origin, pathname] = asset.split("|");
  assert.ok(serviceWorker.includes(origin) && serviceWorker.includes(pathname),
    "offline allowlist must include " + asset);
}
assert.match(serviceWorker, /requestUrl\.origin !== self\.location\.origin && !externalAsset/,
  "only same-origin app files and explicitly approved CDN assets may be intercepted");
assert.match(serviceWorker, /cache\.put\(event\.request, response\.clone\(\)\)/,
  "approved CDN assets must be cached after a successful or opaque response");
assert.match(serviceWorker, /response\.type === "opaque"/,
  "classic cross-origin CDN assets must support opaque response caching");


const cacheBlock = serviceWorker.match(/const FILES_TO_CACHE\s*=\s*\[([\s\S]*?)\];/);
assert.ok(cacheBlock, "offline cache must declare a readable core file list");
const cachedPaths = [...cacheBlock[1].matchAll(/["'](\.\/[^"']+)["']/g)].map((match) => match[1]);
assert.ok(cachedPaths.length > 0, "offline cache must contain core files");
assert.equal(new Set(cachedPaths).size, cachedPaths.length, "offline cache must not list duplicate files");
for (const cachedPath of cachedPaths) {
  const localPath = path.join(root, cachedPath.replace(/^\.\//, ""));
    assert.ok(fs.existsSync(localPath), "offline cache references a missing local file: " + cachedPath);
}


assert.match(html, /id="alba3DClient">PRÉSENTATION CLIENT/, "3D building view must expose a dedicated client presentation mode");
assert.match(html, /host\.querySelector\("#alba3DClient"\)\.onclick/, "client presentation mode must have an active handler");
assert.match(html, /grid\.visible=false;scene\.background\.setHex\(0xc8d7e2\)/, "client presentation must hide the technical grid and use a clean background");
assert.match(html, /labelGroup\.visible=false;networkGroup\.visible=false;reservationGroup\.visible=false/, "client presentation must hide technical overlays");
assert.match(html, /wallMat\.opacity=\.94/, "client presentation must show opaque-looking exterior walls");
assert.match(html, /pvGroup\.visible=true/, "client presentation must keep configured PV panels visible");
assert.match(html, /alba3DTradeView\("global"\)/, "leaving client presentation must restore the global technical view");

assert.match(html, /id="albaPVBlueprint"/, "PV workspace must expose a dedicated blueprint sheet");
assert.match(html, /onclick="albaPVBlueprintRender\(\)"/, "PV blueprint sheet must be reachable from the PV workflow");
assert.match(html, /function albaPVBlueprintRender\(\)/, "PV blueprint renderer must exist");
assert.match(html, /function albaPVBlueprintPrint\(\)/, "PV blueprint must support print-to-PDF workflow");
assert.ok(html.includes('window.open("","_blank")'), "PDF export must open a dedicated print document");
assert.match(html, /canvas\.toDataURL\("image\/png"\)/, "blueprint should capture the current 3D view when available");
assert.match(html, /Architecture électrique/i, "blueprint must include an electrical architecture section");
assert.match(html, /Cheminements et équipements/i, "blueprint must include a cable routing and equipment section");
assert.match(html, /validation humaine requise/, "blueprint must state that human validation remains required");
assert.match(html, /Dimensions fabricant à confirmer/, "blueprint must not present default module dimensions as verified manufacturer data");


console.log("ALBA PWA manifest, icon and offline cache: OK");
