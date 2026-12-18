// Jednorázové stažení podniků z OpenStreetMap do složky podniky/ (spouští se na počítači, ne v aplikaci).
// Použití:  node tools/stahni-podniky.mjs            → všechny oblasti z OSM_AREAS v src/osm.js
//           node tools/stahni-podniky.mjs mb         → jen jedna oblast (klíč)
// Převod údajů je stejný jako v aplikaci (bere se přímo ze src/osm.js).
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = vm.createContext({console, Date, Math, JSON, location:{protocol:'https:'}});
const km = fs.readFileSync(path.join(ROOT, 'src/areas.js'), 'utf8').match(/^const kmBetween = .*$/m)[0];
vm.runInContext('const now = () => Date.now();\n' + km + '\n' + fs.readFileSync(path.join(ROOT, 'src/osm.js'), 'utf8'), ctx);
const OSM_AREAS = vm.runInContext('OSM_AREAS', ctx), osmPlace = vm.runInContext('osmPlace', ctx);

const TYPES = `nwr(area.a)["name"]["shop"];nwr(area.a)["name"]["amenity"~"^(restaurant|biergarten|fast_food|food_court|pub|bar|cafe|ice_cream|pharmacy|doctors|dentist|clinic|veterinary|fuel|car_wash|driving_school|car_rental|cinema|theatre|nightclub|arts_centre)$"];nwr(area.a)["name"]["healthcare"];nwr(area.a)["name"]["tourism"~"^(hotel|guest_house|motel|hostel|apartment|chalet)$"];nwr(area.a)["name"]["leisure"~"^(fitness_centre|sports_centre|bowling_alley|escape_game|dance)$"];nwr(area.a)["name"]["craft"];nwr(area.a)["name"]["office"~"^(insurance|estate_agent|travel_agent)$"];`;
const URLS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function overpass(name){
  const q = `[out:json][timeout:180];area["name"~"^(Praha-)?${name}$"]["boundary"="administrative"]->.a;(${TYPES});out center tags;`;
  for (let round = 1; round <= 3; round++){
    for (const url of URLS){
      try {
        process.stdout.write(`  ${name}: ${new URL(url).host} … `);
        const r = await fetch(url, {method:'POST', body:'data=' + encodeURIComponent(q), headers:{'Content-Type':'application/x-www-form-urlencoded', 'User-Agent':'Tappni/1.0 (jednorazovy import)'}, signal:AbortSignal.timeout(240000)});
        if (!r.ok){ console.log('chyba ' + r.status); continue; }
        const j = await r.json();
        if (j.remark && /error|timed out|runtime/i.test(j.remark)){ console.log('přetíženo'); continue; }
        if (!(j.elements || []).length){ console.log('prázdné'); continue; }
        console.log(j.elements.length + ' záznamů'); return j.elements;
      } catch (e) { console.log(e.name === 'TimeoutError' ? 'vypršel čas' : 'nedostupné'); }
    }
    console.log(`  zkouším znovu za ${round * 20} s…`); await sleep(round * 20000);
  }
  throw new Error('OpenStreetMap se nepodařilo stáhnout: ' + name);
}

const only = process.argv[2];
fs.mkdirSync(path.join(ROOT, 'podniky'), {recursive:true});
let ok = 0;
for (const [k, name, label] of OSM_AREAS){
  if (only && only !== k) continue;
  try {
    const els = await overpass(name), seen = new Set(), places = [];
    for (const el of els){ const p = osmPlace(el, label); if (p && !seen.has(p.name + p.addr)){ seen.add(p.name + p.addr); places.push(p); } }
    fs.writeFileSync(path.join(ROOT, 'podniky', k + '.json'), JSON.stringify({area:name, label, at:new Date().toISOString(), count:places.length, places}));
    const by = {}; places.forEach(p => by[p.cat] = (by[p.cat] || 0) + 1);
    console.log(`✔ ${name}: ${places.length} podniků → podniky/${k}.json  (${Object.entries(by).map(([c, n]) => c + ' ' + n).join(', ')})`); ok++;
  } catch (e) { console.log('✘ ' + e.message); }
}
process.exit(ok ? 0 : 1);
