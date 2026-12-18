/* ---------- Podniky z OpenStreetMap (neověřené profily) + jednorázový úklid databáze ---------- */
// Oblasti k načtení: [klíč, název v OSM, text do adresy]
const OSM_AREAS = [['vinor', 'Vinoř', 'Praha 9 – Vinoř'], ['mb', 'Mladá Boleslav', 'Mladá Boleslav']];
// [klíč OSM, hodnoty (regex), skupina pro filtr, druh, ikona, foto]
const OSM_MAP = [
 ['amenity', /^(restaurant|biergarten|fast_food|pub|bar|food_court)$/, 'Gastro', 'restaurant', 'food', 'bistro'],
 ['amenity', /^(cafe|ice_cream)$/, 'Gastro', 'cafe', 'food', 'coffee'],
 ['shop', /^(bakery|pastry|confectionery|coffee|tea|deli|chocolate)$/, 'Gastro', 'shop', 'food', 'cake'],
 ['shop', /^(hairdresser|beauty|cosmetics|massage|tattoo|perfumery|chemist|hairdresser_supply)$/, 'Krása', 'service', 'cut', 'beauty'],
 ['amenity', /^(pharmacy|doctors|dentist|clinic|veterinary)$/, 'Zdraví', 'service', 'med', 'massage'],
 ['healthcare', /./, 'Zdraví', 'service', 'med', 'massage'],
 ['shop', /^(optician|medical_supply|hearing_aids|herbalist)$/, 'Zdraví', 'shop', 'med', 'massage'],
 ['shop', /^(car_repair|tyres|car|car_parts|motorcycle)$/, 'Auto', 'service', 'car', 'mechanic'],
 ['amenity', /^(fuel|car_wash|driving_school|car_rental)$/, 'Auto', 'service', 'car', 'tyres'],
 ['tourism', /^(hotel|guest_house|motel|hostel|apartment|chalet)$/, 'Ubytování', 'stay', 'bed', 'hotel'],
 ['leisure', /^(fitness_centre|sports_centre|bowling_alley|escape_game|dance)$/, 'Služby', 'service', 'cut', 'massage'],
 ['amenity', /^(cinema|theatre|nightclub|arts_centre)$/, 'Služby', 'service', 'cut', 'museum'],
 ['shop', /^(laundry|dry_cleaning|travel_agency|copyshop|funeral_directors|photo|tailor)$/, 'Služby', 'service', 'cut', 'shopfront'],
 ['shop', /^florist$/, 'Obchody', 'shop', 'store', 'flowers'],
 ['shop', /^(clothes|shoes|bag|boutique|fashion_accessories|jewelry)$/, 'Obchody', 'shop', 'store', 'bags'],
 ['shop', /^(books|stationery|toys|gift)$/, 'Obchody', 'shop', 'store', 'books'],
 ['shop', /^(electronics|mobile_phone|computer|appliance)$/, 'Obchody', 'shop', 'store', 'electro'],
 ['shop', /^(?!vacant$|mall$)./, 'Obchody', 'shop', 'store', 'shopfront'],
 ['craft', /./, 'Služby', 'service', 'cut', 'mechanic'],
 ['office', /^(insurance|estate_agent|travel_agent)$/, 'Služby', 'service', 'cut', 'shopfront']
];
const OSM_LBL = {restaurant:'Restaurace', biergarten:'Pivní zahrádka', fast_food:'Rychlé občerstvení', food_court:'Food court', pub:'Hospoda', bar:'Bar', cafe:'Kavárna', ice_cream:'Zmrzlinárna',
 bakery:'Pekárna', pastry:'Cukrárna', confectionery:'Cukrovinky', coffee:'Káva', tea:'Čaj', deli:'Lahůdky', chocolate:'Čokoláda',
 hairdresser:'Kadeřnictví', beauty:'Kosmetický salon', cosmetics:'Kosmetika', massage:'Masáže', tattoo:'Tetování', perfumery:'Parfumerie', chemist:'Drogerie',
 pharmacy:'Lékárna', doctors:'Lékař', dentist:'Zubař', clinic:'Poliklinika', veterinary:'Veterina', optician:'Optika', medical_supply:'Zdravotní potřeby', hearing_aids:'Naslouchadla', herbalist:'Bylinky',
 physiotherapist:'Fyzioterapie', psychotherapist:'Psychoterapie', laboratory:'Laboratoř', rehabilitation:'Rehabilitace',
 car_repair:'Autoservis', tyres:'Pneuservis', car:'Autosalon', car_parts:'Autodíly', motorcycle:'Motocykly', fuel:'Čerpací stanice', car_wash:'Myčka', driving_school:'Autoškola', car_rental:'Půjčovna aut',
 hotel:'Hotel', guest_house:'Penzion', motel:'Motel', hostel:'Hostel', apartment:'Apartmán', chalet:'Chata',
 fitness_centre:'Fitness', sports_centre:'Sportovní centrum', bowling_alley:'Bowling', escape_game:'Úniková hra', dance:'Taneční studio', cinema:'Kino', theatre:'Divadlo', nightclub:'Klub', arts_centre:'Kulturní centrum',
 laundry:'Prádelna', dry_cleaning:'Čistírna', travel_agency:'Cestovní kancelář', travel_agent:'Cestovní kancelář', copyshop:'Copy centrum', funeral_directors:'Pohřební služba', photo:'Foto', tailor:'Krejčovství',
 florist:'Květinářství', clothes:'Oblečení', shoes:'Obuv', bag:'Kabelky', boutique:'Butik', fashion_accessories:'Módní doplňky', jewelry:'Klenoty', books:'Knihkupectví', stationery:'Papírnictví', toys:'Hračky', gift:'Dárky',
 electronics:'Elektro', mobile_phone:'Mobilní telefony', computer:'Počítače', appliance:'Spotřebiče', supermarket:'Supermarket', convenience:'Potraviny', butcher:'Řeznictví', greengrocer:'Ovoce a zelenina',
 alcohol:'Alkohol', wine:'Vinotéka', beverages:'Nápoje', hardware:'Železářství', doityourself:'Hobby market', furniture:'Nábytek', garden_centre:'Zahradnictví', pet:'Chovatelské potřeby', sports:'Sport',
 bicycle:'Cykloservis', tobacco:'Trafika', newsagent:'Trafika', kiosk:'Stánek', variety_store:'Smíšené zboží', second_hand:'Second hand', outdoor:'Outdoor', interior_decoration:'Bytové doplňky', houseware:'Domácí potřeby',
 lottery:'Loterie', pawnbroker:'Zastavárna', e_cigarette:'E-cigarety', fabric:'Látky', craft:'Výtvarné potřeby', music:'Hudba', musical_instrument:'Hudební nástroje', paint:'Barvy', bed:'Postele', kitchen:'Kuchyně', curtain:'Záclony',
 electrician:'Elektrikář', plumber:'Instalatér', carpenter:'Truhlářství', shoemaker:'Opravna obuvi', key_cutter:'Klíče', locksmith:'Zámečnictví', photographer:'Fotograf', glaziery:'Sklenářství', upholsterer:'Čalounictví',
 insurance:'Pojišťovna', estate_agent:'Reality'};
const OSM_CUIS = {czech:'česká', regional:'regionální', pizza:'pizza', italian:'italská', burger:'burgery', asian:'asijská', chinese:'čínská', vietnamese:'vietnamská', kebab:'kebab', sushi:'sushi', indian:'indická',
 japanese:'japonská', thai:'thajská', mexican:'mexická', greek:'řecká', french:'francouzská', american:'americká', international:'mezinárodní', steak_house:'steaky', sandwich:'sendviče', chicken:'kuřecí', fish:'ryby',
 coffee_shop:'káva', cake:'dorty', ice_cream:'zmrzlina', vegetarian:'vegetariánská', vegan:'veganská', breakfast:'snídaně', crepe:'palačinky', bagel:'bagely', donut:'donuty', ukrainian:'ukrajinská', turkish:'turecká',
 georgian:'gruzínská', slovak:'slovenská', hungarian:'maďarská', balkan:'balkánská', korean:'korejská', spanish:'španělská', grill:'gril', wings:'křidélka', fried_chicken:'smažené kuře', hot_dog:'hot dogy', bubble_tea:'bubble tea', tea:'čaj', beer:'pivo'};
const OSM_D = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], CZ_D = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
const OSM_DAYS = {Mo:'Po', Tu:'Út', We:'St', Th:'Čt', Fr:'Pá', Sa:'So', Su:'Ne', PH:'svátky', off:'zavřeno', closed:'zavřeno'};
const osmHours = h => (h || '').replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|off|closed)\b/g, m => OSM_DAYS[m]).replace(/-/g, '–').replace(/;\s*/g, ', ').replace(/24\/7/, 'nonstop');
const hm0 = s => s.replace(/^0(\d)/, '$1');
// "Mo-Fr 08:00-18:00; Sa 08:00-12:00" → ['Po|8:00–18:00', …] (null, když formát nepoznáme)
function osmWeek(h){
  if (!h) return null; h = h.trim();
  if (h === '24/7') return CZ_D.map(d => d + '|Nonstop');
  const W = Array(7).fill(null);
  for (let r of h.split(';')){
    r = r.trim(); if (!r || /^PH\b/.test(r)) continue;
    const m = r.match(/^((?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:\s*[-,]\s*(?:Mo|Tu|We|Th|Fr|Sa|Su|PH))*)\s+(.+)$/), times = (m ? m[2] : r).trim();
    let days = [0, 1, 2, 3, 4, 5, 6];
    if (m){ days = []; for (const part of m[1].split(',')){ const [a, b] = part.trim().split(/\s*-\s*/); if (a === 'PH') continue; const i = OSM_D.indexOf(a), j = b ? OSM_D.indexOf(b) : i; if (i < 0 || j < 0) return null; for (let k = i; ; k = (k + 1) % 7){ days.push(k); if (k === j) break; } } }
    let val;
    if (/^(off|closed)$/i.test(times)) val = 'Zavřeno';
    else { const iv = times.split(',').map(x => x.trim()); if (!iv.every(x => /^\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}\+?$/.test(x))) return null; val = iv.map(x => x.replace('+', '').split(/\s*-\s*/).map(hm0).join('–')).join(', '); }
    days.forEach(d => W[d] = val);
  }
  if (W.every(x => x == null)) return null;
  return W.map((v, i) => CZ_D[i] + '|' + (v || 'Zavřeno'));
}
// stav "otevřeno do …" podle dnešního dne a času
function weekOpen(week, d = new Date()){
  const day = (d.getDay() + 6) % 7, min = d.getHours() * 60 + d.getMinutes(), v = week[day][1];
  if (v === 'Nonstop') return 'nonstop';
  for (const iv of v.split(', ')){ const m = iv.match(/^(\d+):(\d+)–(\d+):(\d+)$/); if (!m) continue; const a = +m[1] * 60 + +m[2]; let b = +m[3] * 60 + +m[4]; if (b <= a) b += 1440; if (min >= a && min < b) return 'otevřeno do ' + m[3] + ':' + m[4]; }
  return 'teď zavřeno';
}
const OSM_ATTR = [
 [t => t.wheelchair === 'yes', 'acc', 'Bezbariérový přístup'], [t => t.wheelchair === 'limited', 'acc', 'Částečně bezbariérové'],
 [t => /^(yes|customers)$/.test(t.toilets || ''), 'wc', 'Toalety'], [t => t['toilets:wheelchair'] === 'yes', 'wc', 'Bezbariérové WC'],
 [t => t.changing_table === 'yes', 'baby', 'Přebalovací pult'], [t => t.highchair === 'yes', 'kids', 'Dětská židlička'], [t => t.kids_area === 'yes' || t.playground === 'yes', 'kids', 'Dětský koutek'],
 [t => t.outdoor_seating === 'yes', 'check', 'Venkovní posezení'], [t => /^(wlan|yes)$/.test(t.internet_access || '') || t.wifi === 'yes', 'check', 'Wi-Fi'],
 [t => t.takeaway === 'yes' || t.takeaway === 'only', 'check', 'S sebou'], [t => t.delivery === 'yes', 'check', 'Rozvoz'], [t => t.drive_through === 'yes', 'check', 'Drive-in'],
 [t => t.reservation === 'yes' || t.reservation === 'recommended', 'check', 'Rezervace'], [t => t.air_conditioning === 'yes', 'check', 'Klimatizace'],
 [t => t.smoking === 'no', 'check', 'Nekuřácké'], [t => t.smoking === 'yes' || t.smoking === 'separated', 'check', 'Kuřácké prostory'],
 [t => t['diet:vegetarian'] === 'yes' || t['diet:vegetarian'] === 'only', 'check', 'Vegetariánská jídla'], [t => t['diet:vegan'] === 'yes' || t['diet:vegan'] === 'only', 'check', 'Veganská jídla'], [t => t['diet:gluten_free'] === 'yes', 'check', 'Bezlepková jídla'],
 [t => t.dog === 'yes', 'heart', 'Psi vítáni'], [t => t.dog === 'no', 'check', 'Psi nemají vstup'],
 [t => ['cards', 'debit_cards', 'credit_cards', 'visa', 'mastercard'].some(k => t['payment:' + k] === 'yes'), 'card', 'Platba kartou'],
 [t => t['payment:contactless'] === 'yes', 'card', 'Bezkontaktní platba'], [t => t['payment:cash'] === 'no', 'card', 'Jen bezhotovostně'], [t => t['payment:meal_voucher'] === 'yes' || t['payment:meal_vouchers'] === 'yes', 'card', 'Stravenky'],
 [t => t.atm === 'yes', 'atm', 'Bankomat'], [t => /^(yes|customers|surface|underground)$/.test(t.parking || ''), 'park', 'Parkování'], [t => t['bicycle_parking'] || t['bicycle:parking'] === 'yes', 'bike', 'Stojan na kola'],
 [t => t.stars, 'star', t => 'Hvězdiček: ' + t.stars], [t => t.rooms, 'check', t => 'Pokojů: ' + t.rooms], [t => t.beds, 'check', t => 'Lůžek: ' + t.beds], [t => t.capacity, 'check', t => 'Kapacita: ' + t.capacity],
 [t => t.level, 'check', t => 'Patro: ' + t.level], [t => t.self_service === 'yes', 'check', 'Samoobsluha'], [t => t.second_hand === 'only', 'check', 'Second hand']
];
const OC_LL = [50.4072, 14.9330];
const osmUrl = u => !u ? '' : /^https?:\/\//.test(u) ? u : 'https://' + u;
function osmPlace(el, label){
  const t = el.tags || {}; if (!t.name) return null;
  const m = OSM_MAP.find(([k, re]) => t[k] && re.test(t[k])); if (!m) return null;
  const lat = el.lat ?? el.center?.lat, lng = el.lon ?? el.center?.lon; if (lat == null) return null;
  if (kmBetween(OC_LL, [lat, lng]) < 0.18) return null; // obchody v OC Olympia už máme z plánku
  const val = t[m[0]], street = t['addr:street'] || t['addr:place'] || '', no = t['addr:housenumber'] || [t['addr:conscriptionnumber'], t['addr:streetnumber']].filter(Boolean).join('/');
  const line1 = [street, no].filter(Boolean).join(' '), line2 = [t['addr:postcode'], label].filter(Boolean).join(' ');
  const week = osmWeek(t.opening_hours), cuis = (t.cuisine || '').split(';').map(c => OSM_CUIS[c.trim()] || '').filter(Boolean);
  const desc = [t['description:cs'] || t.description || '', cuis.length ? 'Kuchyně: ' + cuis.join(', ') + '.' : '', t.brand && t.brand !== t.name ? 'Značka: ' + t.brand + '.' : '', t.operator && t.operator !== t.name && t.operator !== t.brand ? 'Provozovatel: ' + t.operator + '.' : ''].filter(Boolean).join(' ');
  const attrs = OSM_ATTR.filter(([f]) => f(t)).map(([, k, l]) => k + '|' + (typeof l === 'function' ? l(t) : l));
  const soc = [t['contact:instagram'] || t.instagram, t['contact:facebook'] || t.facebook].filter(Boolean);
  const p = {id:'osm_' + el.type[0] + el.id, name:t.name, cat:m[2], sub:OSM_LBL[val] || OSM_LBL[t.healthcare] || (m[2] === 'Obchody' ? 'Obchod' : m[2]), kind:m[3], ic:m[4], img:m[5],
    addr:[line1, line2].filter(Boolean).join(', '), ll:[+lat.toFixed(6), +lng.toFixed(6)], dist:'', hours:osmHours(t.opening_hours), open:'', rating:0, reviews:0, of:0, reward:'', desc,
    tel:t.phone || t['contact:phone'] || t['contact:mobile'] || '', web:osmUrl(t.website || t['contact:website'] || t.url || ''), email:t.email || t['contact:email'] || '', ig:soc.join(' · '),
    brand:t.brand || '', src:'osm', osm:el.type + '/' + el.id, unv:true, area:label, created:now()};
  if (week) p.weekS = week;
  if (attrs.length) p.attrsS = attrs;
  return p;
}
async function osmFetch(name){
  const A = '^(Praha-)?' + name + '$';
  const q = `[out:json][timeout:90];area["name"~"${A}"]["boundary"="administrative"]->.a;(nwr(area.a)["name"]["shop"];nwr(area.a)["name"]["amenity"~"^(restaurant|biergarten|fast_food|food_court|pub|bar|cafe|ice_cream|pharmacy|doctors|dentist|clinic|veterinary|fuel|car_wash|driving_school|car_rental|cinema|theatre|nightclub|arts_centre)$"];nwr(area.a)["name"]["healthcare"];nwr(area.a)["name"]["tourism"~"^(hotel|guest_house|motel|hostel|apartment|chalet)$"];nwr(area.a)["name"]["leisure"~"^(fitness_centre|sports_centre|bowling_alley|escape_game|dance)$"];nwr(area.a)["name"]["craft"];nwr(area.a)["name"]["office"~"^(insurance|estate_agent|travel_agent)$"];);out center tags;`;
  const URLS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
  let why = '';
  for (let round = 0; round < 2; round++){
    for (const url of URLS){
      try {
        const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 100000);
        const r = await fetch(url, {method:'POST', body:'data=' + encodeURIComponent(q), headers:{'Content-Type':'application/x-www-form-urlencoded'}, signal:ac.signal}); clearTimeout(tm);
        if (!r.ok){ why = 'server ' + r.status; continue; }
        const j = await r.json();
        if (j.remark && /error|timed out|runtime/i.test(j.remark)){ why = 'přetížený server'; continue; } // přetížený server vrací prázdno s poznámkou
        if (!(j.elements || []).length){ why = 'prázdná odpověď'; continue; }
        return j.elements;
      } catch (e) { why = e.name === 'AbortError' ? 'vypršel čas' : 'nedostupné'; }
    }
    await new Promise(r => setTimeout(r, 8000));
  }
  throw new Error('OpenStreetMap: ' + (why || 'neodpovídá'));
}
async function osmImport(name, label){
  const els = await osmFetch(name), seen = new Set(), out = [];
  els.forEach(el => { const p = osmPlace(el, label); if (p && !seen.has(p.name + p.addr)){ seen.add(p.name + p.addr); out.push(p); } });
  for (let i = 0; i < out.length; i += 150) await API.batchSet('places', out.slice(i, i + 150));
  return out.length;
}
// Olympia (oc + nájemci) a podniky s vlastním účtem zůstávají; ostatní ukázkové podniky a jejich akce pryč
const keepPlace = p => p.id === 'oc' || p.id.startsWith('oc_') || p.mall || p.src === 'osm' || !!p.owner;
let dbFixRun = false, dbFixRetry = 0;
async function dbFix(list){
  if (dbFixRun || !API.del) return; dbFixRun = true;
  try {
    const meta = Object.fromEntries((await API.getCol('meta')).map(d => [d.id, d]));
    if (!meta.cleanup1){
      const gone = list.filter(p => !keepPlace(p)).map(p => p.id), keep = new Set(list.filter(keepPlace).map(p => p.id));
      for (const id of gone) await API.del('places', id);
      for (const o of await API.getCol('offers')) if (!keep.has(o.place)) await API.del('offers', o.id);
      await API.set('meta', 'cleanup1', {at:now(), removed:gone.length}, false);
    }
    let fail = false;
    for (const [k, name, label] of OSM_AREAS){
      if (meta['osm2_' + k]) continue;
      toast('Načítám podniky z OpenStreetMap: ' + name + '…', 'clock');
      try {
        const n = await osmImport(name, label);
        await API.set('meta', 'osm2_' + k, {at:now(), n}, false); toast(name + ': načteno ' + n + ' podniků', 'check');
      } catch (e) { fail = true; toast(name + ' se nenačetla (' + (e.message || e.code || 'chyba') + '), zkusím to znovu za minutu', 'close'); console.warn('osm', name, e); }
    }
    if (fail){ dbFixRetry = (dbFixRetry || 0) + 1; if (dbFixRetry <= 5) setTimeout(() => { dbFixRun = false; dbFix(PL()); }, 60000); else dbFixRun = false; }
  } catch (e) { dbFixRun = false; console.warn('dbFix', e); }
}
// při načtení z databáze: týden, vybavení a stav otevření
function osmPrep(p){
  if (p.weekS){ p.week = p.weekS.map(s => s.split('|')); p.open = weekOpen(p.week); }
  if (p.attrsS) p.attrs = p.attrsS.map(s => s.split('|'));
  return p;
}
