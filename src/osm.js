/* ---------- Podniky z OpenStreetMap (neověřené profily) + jednorázový úklid databáze ---------- */
// [klíč OSM, hodnota (regex), skupina pro filtr, druh, ikona, foto, popisek]
const OSM_MAP = [
 ['amenity', /^(restaurant|biergarten)$/, 'Gastro', 'restaurant', 'food', 'bistro', 'Restaurace'],
 ['amenity', /^fast_food$/, 'Gastro', 'restaurant', 'food', 'lunch', 'Rychlé občerstvení'],
 ['amenity', /^(pub|bar)$/, 'Gastro', 'restaurant', 'food', 'bistro', 'Hospoda · bar'],
 ['amenity', /^(cafe|ice_cream)$/, 'Gastro', 'cafe', 'food', 'coffee', 'Kavárna'],
 ['shop', /^(bakery|pastry|confectionery)$/, 'Gastro', 'shop', 'food', 'cake', 'Pekárna · cukrárna'],
 ['shop', /^(butcher|greengrocer|deli|beverages|wine|alcohol)$/, 'Obchody', 'shop', 'store', 'shopfront', 'Potraviny'],
 ['shop', /^(supermarket|convenience|general|kiosk)$/, 'Obchody', 'shop', 'store', 'shopfront', 'Potraviny'],
 ['shop', /^florist$/, 'Obchody', 'shop', 'store', 'flowers', 'Květinářství'],
 ['shop', /^(clothes|shoes|bag|boutique)$/, 'Obchody', 'shop', 'store', 'bags', 'Móda'],
 ['shop', /^(books|stationery|toys|gift)$/, 'Obchody', 'shop', 'store', 'books', 'Knihy · dárky'],
 ['shop', /^(electronics|mobile_phone|computer)$/, 'Obchody', 'shop', 'store', 'electro', 'Elektro'],
 ['shop', /^(hairdresser)$/, 'Krása', 'service', 'cut', 'barber', 'Kadeřnictví'],
 ['shop', /^(beauty|cosmetics|massage|nail_salon|tattoo)$/, 'Krása', 'service', 'cut', 'beauty', 'Kosmetika'],
 ['amenity', /^(pharmacy)$/, 'Zdraví', 'shop', 'store', 'massage', 'Lékárna'],
 ['amenity', /^(doctors|dentist|clinic)$/, 'Zdraví', 'service', 'cut', 'massage', 'Lékař'],
 ['amenity', /^veterinary$/, 'Zdraví', 'service', 'cut', 'massage', 'Veterina'],
 ['healthcare', /./, 'Zdraví', 'service', 'cut', 'massage', 'Zdravotní péče'],
 ['shop', /^(car_repair|tyres|car|car_parts)$/, 'Auto', 'service', 'cut', 'mechanic', 'Autoservis'],
 ['amenity', /^(fuel|car_wash)$/, 'Auto', 'service', 'cut', 'tyres', 'Čerpací stanice · myčka'],
 ['tourism', /^(hotel|guest_house|motel|hostel)$/, 'Ubytování', 'stay', 'bed', 'hotel', 'Ubytování'],
 ['leisure', /^(fitness_centre|sports_centre)$/, 'Služby', 'service', 'cut', 'massage', 'Sport · fitness'],
 ['shop', /./, 'Obchody', 'shop', 'store', 'shopfront', 'Obchod'],
 ['craft', /./, 'Služby', 'service', 'cut', 'mechanic', 'Řemeslo · služby']
];
const OSM_DAYS = {Mo:'Po', Tu:'Út', We:'St', Th:'Čt', Fr:'Pá', Sa:'So', Su:'Ne', PH:'svátky', off:'zavřeno'};
const osmHours = h => (h || '').replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|off)\b/g, m => OSM_DAYS[m]).replace(/-/g, '–').replace(/;\s*/g, ', ').replace(/24\/7/, 'nonstop');
function osmPlace(el, label){
  const t = el.tags || {}; if (!t.name) return null;
  const m = OSM_MAP.find(([k, re]) => t[k] && re.test(t[k])); if (!m) return null;
  const lat = el.lat ?? el.center?.lat, lng = el.lon ?? el.center?.lon; if (lat == null) return null;
  const street = t['addr:street'] || t['addr:place'] || '', no = t['addr:housenumber'] || [t['addr:conscriptionnumber'], t['addr:streetnumber']].filter(Boolean).join('/');
  const id = 'osm_' + el.type[0] + el.id, h = osmHours(t.opening_hours);
  return {id, name:t.name, cat:m[2], sub:m[6], kind:m[3], ic:m[4], img:m[5], addr:[[street, no].filter(Boolean).join(' '), label].filter(Boolean).join(', '),
    ll:[+lat.toFixed(6), +lng.toFixed(6)], dist:'', hours:h, open:h === 'nonstop' ? 'nonstop' : '', rating:0, reviews:0, of:0, reward:'', desc:'',
    tel:t.phone || t['contact:phone'] || '', web:t.website || t['contact:website'] || '', src:'osm', unv:true, area:label, created:now()};
}
async function osmFetch(name){
  const q = `[out:json][timeout:40];area["name"~"^(Praha-)?${name}$"]["boundary"="administrative"]->.a;(nwr(area.a)["name"]["shop"];nwr(area.a)["name"]["amenity"~"^(restaurant|biergarten|fast_food|pub|bar|cafe|ice_cream|pharmacy|doctors|dentist|clinic|veterinary|fuel|car_wash)$"];nwr(area.a)["name"]["healthcare"];nwr(area.a)["name"]["tourism"~"^(hotel|guest_house|motel|hostel)$"];nwr(area.a)["name"]["leisure"~"^(fitness_centre|sports_centre)$"];nwr(area.a)["name"]["craft"];);out center tags;`;
  for (const url of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']){
    try { const r = await fetch(url, {method:'POST', body:'data=' + encodeURIComponent(q), headers:{'Content-Type':'application/x-www-form-urlencoded'}}); if (r.ok) return (await r.json()).elements || []; } catch (e) {}
  }
  throw new Error('OpenStreetMap neodpovídá');
}
async function osmImport(name, label){
  const els = await osmFetch(name), seen = new Set(), out = [];
  els.forEach(el => { const p = osmPlace(el, label); if (p && !seen.has(p.name + p.addr)){ seen.add(p.name + p.addr); out.push(p); } });
  for (const p of out) await API.set('places', p.id, p, false);
  return out.length;
}
// Olympia (oc + nájemci) a podniky s vlastním účtem zůstávají; ostatní ukázkové podniky a jejich akce pryč
const keepPlace = p => p.id === 'oc' || p.id.startsWith('oc_') || p.mall || p.src === 'osm' || !!p.owner;
let dbFixRun = false;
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
    if (!meta.osm_vinor){
      const n = await osmImport('Vinoř', 'Praha 9 – Vinoř');
      if (n) { await API.set('meta', 'osm_vinor', {at:now(), n}, false); toast(`Z Vinoře načteno podniků: ${n} (neověřené)`, 'check'); }
    }
  } catch (e) { dbFixRun = false; console.warn('dbFix', e); }
}
