/* =================== Oblast hledání (města ČR a SR) =================== */
const CITIES = [['Praha',50.0755,14.4378],['Brno',49.1951,16.6068],['Ostrava',49.8209,18.2625],['Plzeň',49.7384,13.3736],['Liberec',50.7671,15.0562],['Olomouc',49.5938,17.2509],['České Budějovice',48.9745,14.4743],['Hradec Králové',50.2104,15.8252],['Ústí nad Labem',50.6607,14.0323],['Pardubice',50.0343,15.7812],['Zlín',49.2265,17.6707],['Havířov',49.7798,18.4369],['Kladno',50.1473,14.1029],['Most',50.503,13.6362],['Opava',49.9387,17.9026],['Frýdek-Místek',49.6881,18.3536],['Karviná',49.854,18.5417],['Jihlava',49.3961,15.5912],['Teplice',50.6404,13.8245],['Děčín',50.7821,14.2148],['Karlovy Vary',50.2319,12.872],['Chomutov',50.4605,13.4178],['Jablonec nad Nisou',50.7243,15.1711],['Mladá Boleslav',50.4113,14.9032],['Prostějov',49.4719,17.1118],['Přerov',49.4551,17.4509],['Česká Lípa',50.6855,14.5376],['Třebíč',49.2149,15.8817],['Třinec',49.6776,18.6708],['Tábor',49.4144,14.6578],['Znojmo',48.8555,16.0488],['Kolín',50.0281,15.2006],['Příbram',49.6899,14.0104],['Cheb',50.0796,12.3739],['Trutnov',50.561,15.9127],['Písek',49.3088,14.1475],['Kroměříž',49.2979,17.3931],['Šumperk',49.9653,16.9706],['Vsetín',49.3387,17.9962],['Valašské Meziříčí',49.4718,17.9711],['Uherské Hradiště',49.0698,17.4597],['Hodonín',48.8489,17.1324],['Český Těšín',49.7461,18.6261],['Litoměřice',50.5335,14.1318],['Nový Jičín',49.5944,18.0103],['Havlíčkův Brod',49.6079,15.5807],['Chrudim',49.9511,15.7956],['Kopřivnice',49.5995,18.1448],['Jindřichův Hradec',49.1441,15.003],['Sokolov',50.1813,12.6402],['Beroun',49.9638,14.072],['Mělník',50.3505,14.4741],['Kutná Hora',49.9484,15.2682],['Nymburk',50.1861,15.0417],['Poděbrady',50.1424,15.1188],['Brandýs nad Labem',50.1871,14.6633],['Říčany',49.9917,14.6543],['Benešov',49.7816,14.687],['Jičín',50.4373,15.3516],['Mnichovo Hradiště',50.5272,14.9711],['Turnov',50.5874,15.1569],['Český Krumlov',48.8127,14.3175],['Strakonice',49.2614,13.9024],['Klatovy',49.3955,13.295],['Domažlice',49.4405,12.9298],['Rakovník',50.1037,13.7334],['Louny',50.357,13.7967],['Žatec',50.3272,13.5458],['Náchod',50.4167,16.1629],['Rychnov nad Kněžnou',50.1629,16.2749],['Svitavy',49.7559,16.4683],['Ústí nad Orlicí',49.9739,16.3936],['Blansko',49.3631,16.6445],['Vyškov',49.2775,16.999],['Břeclav',48.759,16.882],['Mikulov',48.8056,16.6378],['Žďár nad Sázavou',49.5626,15.9393],['Pelhřimov',49.4313,15.2234],['Bruntál',49.9884,17.4647],['Jeseník',50.2294,17.2046],['Špindlerův Mlýn',50.7261,15.6096],['Harrachov',50.7722,15.4274],['Lipno nad Vltavou',48.6402,14.2242],['Mariánské Lázně',49.9646,12.7012],['Františkovy Lázně',50.1205,12.3517],['Luhačovice',49.0998,17.7575],['Kralupy nad Vltavou',50.2411,14.3115],['Neratovice',50.2593,14.5176],['Čelákovice',50.1604,14.7501],['Bratislava',48.1486,17.1077],['Košice',48.7164,21.2611],['Nitra',48.3069,18.0864],['Žilina',49.2231,18.7394],['Banská Bystrica',48.7395,19.1535],['Prešov',48.9985,21.2391],['Trnava',48.3774,17.5872],['Trenčín',48.8945,18.0444],['Poprad',49.0598,20.2975],['Komárno',47.7631,18.129],['Michalovce',48.7543,21.9195],['Martin',49.0636,18.9214]];
const AR_R = [2, 5, 10, 25, 50];
const kmBetween = (a, b) => { const R = 6371, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r, x = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
const cityFind = q => { const n = norm(String(q || '').trim()); if (!n) return null; return CITIES.find(c => norm(c[0]) === n) || CITIES.find(c => norm(c[0]).startsWith(n)) || CITIES.find(c => n.includes(norm(c[0]))) || null; };
const placeLL = p => (typeof GEO !== 'undefined' && (GEO[p.id] || (p.mall ? GEO.oc : null))) || p.ll || null;
const inArea = p => { if (!S.area) return true; const ll = placeLL(p); return !!ll && kmBetween(S.area.ll, ll) <= S.area.r; };
const areaDist = p => { if (!S.area) return null; const ll = placeLL(p); if (!ll) return null; const k = kmBetween(S.area.ll, ll); return k < 1 ? Math.round(k * 1000 / 10) * 10 + ' m' : (Math.round(k * 10) / 10).toString().replace('.', ',') + ' km'; };
function areaSheet(q){
  const me = S.me || {}, cur = S.area, r = cur ? cur.r : (S.arR || 10);
  S.arq = q ?? S.arq ?? ''; const n = norm(S.arq.trim());
  const sug = n ? CITIES.filter(c => norm(c[0]).includes(n)).slice(0, 6) : [];
  const opt = (k, icn, t, d, on) => `<button class="listrow" data-a="arset" data-id="${k}" style="padding:12px">${'<span class="ico" style="background:var(--card2);color:var(--accentT)">' + ic(icn, 19) + '</span>'}<span class="tx"><b>${t}</b><span class="small muted">${d}</span></span>${on ? ic('check', 18) : ''}</button>`;
  const hc = me.homeLL ? [me.home] : cityFind(me.home), wc = me.workLL ? [me.work] : cityFind(me.work);
  openSheet(`${sheetHead('Kde hledat?', 'Akce a podniky jen z vybrané oblasti')}
   ${opt('any', 'globe', 'Kdekoli', 'Bez omezení oblasti', !cur)}
   ${opt('loc', 'nav', 'Moje poloha', 'Podle GPS v telefonu', cur && cur.k === 'loc')}
   ${opt('home', 'home', 'Domov', hc ? hc[0] : (me.home ? esc(me.home) + ' · město nerozpoznáno' : 'Doplňte v profilu'), cur && cur.k === 'home')}
   ${opt('work', 'store', 'Práce', wc ? wc[0] : (me.work ? esc(me.work) + ' · město nerozpoznáno' : 'Doplňte v profilu'), cur && cur.k === 'work')}
   <label class="dsearch">${ic('search', 18)}<input id="arq" placeholder="Jiné město, např. Ostrava" value="${esc(S.arq)}" autocomplete="off"></label>
   <div id="arsug" style="display:flex;flex-direction:column;gap:6px">${sug.map(c => `<button class="listrow" data-a="arcity" data-id="${esc(c[0])}" style="padding:11px 12px">${ic('pin', 17)}<span class="tx"><b>${c[0]}</b></span>${cur && cur.name === c[0] && cur.k === 'city' ? ic('check', 18) : ''}</button>`).join('') || (n ? '<div class="empty">Město jsme nenašli</div>' : '')}</div>
   <div class="small muted" style="font-weight:800">Okruh</div>
   <div class="chips">${AR_R.map(k => `<button class="chip" data-a="arr" data-id="${k}" aria-pressed="${k === r}">${k} km</button>`).join('')}</div>`);
}
function areaSet(k, name){
  const r = S.area ? S.area.r : (S.arR || 10), done = a => { S.area = a; S.arq = ''; closeSheet(); draw(true); if (a) toast(`Oblast: ${a.name} · ${a.r} km`, 'pin'); };
  if (k === 'any') return done(null);
  if (k === 'city'){ const c = cityFind(name); return c ? done({k, name:c[0], ll:[c[1], c[2]], r}) : toast('Město jsme nenašli', 'close'); }
  if (k === 'home' || k === 'work'){ const ll = S.me[k + 'LL'], c = cityFind(S.me[k]); if (ll) return done({k, name:(k === 'home' ? 'Domov' : 'Práce'), ll, r}); return c ? done({k, name:(k === 'home' ? 'Domov · ' : 'Práce · ') + c[0], ll:[c[1], c[2]], r}) : toast('Doplňte v profilu adresu nebo město', 'close'); }
  if (k === 'loc'){ if (!navigator.geolocation) return toast('Poloha není dostupná', 'close');
    navigator.geolocation.getCurrentPosition(p => done({k, name:'Moje poloha', ll:[p.coords.latitude, p.coords.longitude], r}), () => toast('Povolte přístup k poloze v Nastavení → Soukromí → Polohové služby → Safari', 'close'), {enableHighAccuracy:true, timeout:10000}); }
}

/* našeptávač adres (Photon / OpenStreetMap, bez klíče) */
let ADR_T = 0, ADR_Q = '';
function addrLabel(f){ const p = f.properties || {}; const st = p.street ? p.street + (p.housenumber ? ' ' + p.housenumber : '') : (p.housenumber ? (p.name || '') + ' ' + p.housenumber : '');
  const town = p.city || p.town || p.village || p.district || p.county || ''; const first = st || (['city', 'town', 'village', 'district'].includes(p.type) ? '' : p.name || '');
  return [first, [p.postcode, town !== first ? town : ''].filter(Boolean).join(' ')].filter(Boolean).join(', ') || p.name || ''; }
function addrSuggest(inp){
  const q = inp.value.trim(), box = inp.parentNode; let dd = box.querySelector('.addrdd');
  if (S.ob && S.ob.d){ S.ob.d[inp.id === 'obHome' ? 'homeLL' : 'workLL'] = null; }
  if (q.length < 3){ if (dd) dd.remove(); return; }
  clearTimeout(ADR_T); ADR_T = setTimeout(async () => {
    ADR_Q = q;
    try { const r = await fetch('https://photon.komoot.io/api/?limit=6&lang=de&lat=50.08&lon=14.43&bbox=12.0,47.7,22.6,51.1&q=' + encodeURIComponent(q)); const j = await r.json(); if (ADR_Q !== q) return;
      const L = (j.features || []).filter(f => ['CZ', 'SK'].includes((f.properties || {}).countrycode)).map(f => ({t:addrLabel(f), ll:[f.geometry.coordinates[1], f.geometry.coordinates[0]]})).filter((x, i, a) => x.t && a.findIndex(y => y.t === x.t) === i);
      dd = box.querySelector('.addrdd') || box.appendChild(Object.assign(document.createElement('div'), {className:'addrdd'}));
      dd.innerHTML = L.length ? L.map((x, i) => `<button type="button" data-adr="${i}">${ic('pin', 15)}<span>${esc(x.t)}</span></button>`).join('') : '<div class="addrnone">Adresu jsme nenašli, zkuste ji napsat jinak</div>';
      dd.onclick = e => { const b = e.target.closest('[data-adr]'); if (!b) return; const x = L[+b.dataset.adr]; inp.value = x.t; if (S.ob && S.ob.d){ const k = inp.id === 'obHome' ? 'home' : 'work'; S.ob.d[k] = x.t; S.ob.d[k + 'LL'] = x.ll; } dd.remove(); inp.blur(); };
    } catch (e) { /* bez sítě – adresa se uloží jako text */ }
  }, 280);
}
