/* =================== 3D PLÁNEK – OC Olympia Mladá Boleslav =================== */
/* Souřadnice jsou převzaté z 2D plánku centra (px plánku); 1 px ≈ 0,35 m. */
const OLY_PROFILE = {
  name:'OC Olympia Mladá Boleslav', cat:'Nákupní centrum', kind:'mall', img:'mall', ic:'store',
  addr:'Jičínská 1350/III, 293 01 Mladá Boleslav', dist:'3 km', web:'olympia-mb.cz',
  hours:'Po–Ne 9:00–20:00', open:'otevřeno do 20:00', units:'přes 60 obchodů a služeb',
  desc:'Regionální nákupní centrum na jižním okraji Mladé Boleslavi u D10. Hypermarket Albert, móda, obuv, elektro, sport, drogerie a gastro pod jednou střechou.',
  week:[['Pondělí','9:00–20:00'],['Úterý','9:00–20:00'],['Středa','9:00–20:00'],['Čtvrtek','9:00–20:00'],['Pátek','9:00–20:00'],['Sobota','9:00–20:00'],['Neděle','9:00–20:00']],
  special:[['24. 12.','8:00–12:00'],['25. 12.','zavřeno'],['26. 12.','zavřeno'],['31. 12.','9:00–15:00'],['1. 1.','zavřeno']],
  attrs:[['acc','Bezbariérový přístup'],['wc','WC a bezbariérové WC'],['baby','Přebalovací pult'],['kids','Dětské koutky'],['atm','Bankomat'],['bike','Stojany na kola'],['park','Parkoviště u vchodů']]
};
const M3C = {poi:['Služby centra','#8B95A7'], food:['Potraviny','#2FBF83'], fashion:['Móda','#6F8FF0'], shoes:['Obuv','#9C7BF0'], electro:['Elektro','#E5B53F'], sport:['Sport a outdoor','#F08A4B'], drug:['Drogerie','#EE6A98'], oper:['Operátoři','#3FBFD6'], kids:['Hračky a zvířata','#E9C25A'], gastro:['Restaurace','#EE7458'], other:['Služby a dárky','#8C97B5'], books:['Knihy a papírnictví','#58C1A0'], pharm:['Lékárna a optika','#4FC38A'], jewel:['Šperky a hodinky','#D59BE6'], beauty:['Krása a péče','#F59AC0'], vacant:['Nedoplněno','#56617F']};
/* [id, název, kategorie, obdélníky [x1,y1,x2,y2], výška, akce, foto] */
const M3T = [
 ['drmax','Dr.Max lékárna','pharm',[[530,1418,557,1480]],2.8,'',''],
 ['klier','Kadeřnictví Klier','beauty',[[531,1488,557,1497]],2.4,'',''],
 ['novak','Květiny Novák','other',[[531,1501,557,1511]],2.4,'',''],
 ['invia','Invia','other',[[531,1515,557,1530]],2.6,'',''],
 ['pandora','Pandora','jewel',[[540,1533,557,1546]],2.6,'',''],
 ['albert','Albert Hypermarket','food',[[287,1389,507,1546]],4.6,'',''],
 ['sportisimo','Sportisimo','sport',[[287,1567,343,1740],[300,1567,369,1630]],3.6,'Lyže a výbava −20 %','boots'],
 ['prospanek','ProSpánek','other',[[347,1632,369,1740]],3,'',''],
 ['ccc','CCC','shoes',[[378,1552,498,1615],[378,1615,404,1648]],3.4,'',''],
 ['dm','dm drogerie markt','drug',[[407,1618,498,1648]],3,'Dárkové sady −20 %','perfume'],
 ['orion','Orion','food',[[443,1663,498,1673]],2.6,'',''],
 ['datart','Datart','electro',[[377,1676,498,1740]],3.6,'Sluchátka −30 %','electro'],
 ['corial','Corial hodinky a šperky','jewel',[[535,1580,557,1590]],2.4,'',''],
 ['vodafone','Vodafone','oper',[[531,1592,557,1612]],2.6,'',''],
 ['geco','GECO','other',[[531,1617,557,1632]],2.4,'',''],
 ['tmobile','T-Mobile','oper',[[531,1637,557,1660]],2.6,'',''],
 ['tovino','To-víno','food',[[531,1665,557,1677]],2.4,'',''],
 ['cistirna','Čistírna oděvů MB','other',[[531,1683,557,1692]],2.2,'',''],
 ['tourist','Tourist centrum','other',[[531,1730,540,1740]],2.2,'',''],
 ['euronails','Euro Nails','beauty',[[542,1721,557,1740]],2.4,'',''],
 ['humanic','Humanic','shoes',[[562,1425,595,1547]],3.4,'',''],
 ['luxor','Luxor','books',[[637,1455,672,1547]],3.2,'Druhá kniha za polovic','books'],
 ['o2','O2','oper',[[685,1503,703,1547]],2.8,'',''],
 ['lindex','Lindex','fashion',[[706,1425,747,1546],[676,1425,706,1495]],3.4,'',''],
 ['newyorker','New Yorker','fashion',[[751,1389,786,1546]],3.6,'',''],
 ['deichmann','Deichmann','shoes',[[790,1389,825,1546]],3.6,'Kozačky −30 %','boots'],
 ['kamalion','Kamalion','fashion',[[829,1518,843,1546]],2.6,'',''],
 ['reserved','Reserved','fashion',[[829,1389,969,1505],[848,1505,916,1546]],3.8,'',''],
 ['bushman','Bushman','fashion',[[921,1505,941,1546]],2.8,'',''],
 ['steilmann','Steilmann','fashion',[[945,1505,969,1546]],2.8,'',''],
 ['bambule','Bambule','kids',[[983,1438,1017,1546]],3.2,'Stavebnice −20 %','toys'],
 ['takko','Takko Fashion','fashion',[[1021,1445,1057,1546],[1021,1445,1093,1480]],3.4,'',''],
 ['superzoo','Super zoo','kids',[[1061,1484,1093,1546]],3,'',''],
 ['rockpoint','Rock Point','sport',[[562,1580,583,1643]],3,'',''],
 ['klasika','Klasika','fashion',[[585,1580,598,1630]],2.6,'',''],
 ['okooptik','Oko Optik','pharm',[[602,1580,615,1643]],2.6,'',''],
 ['iwant','iWant (Apple Premium Partner)','electro',[[619,1580,636,1643]],2.8,'',''],
 ['mcpen','mc pen papírnictví','books',[[640,1580,655,1643]],2.6,'',''],
 ['nanunana','Nanu-Nana','other',[[658,1580,683,1643]],3,'',''],
 ['feratt','Feratt pánská móda','fashion',[[687,1580,712,1643]],2.8,'',''],
 ['marionnaud','Marionnaud','drug',[[716,1580,734,1643]],2.8,'',''],
 ['soliver','s.Oliver','fashion',[[738,1580,766,1643]],3,'',''],
 ['kara','Kara','fashion',[[770,1580,788,1623]],2.8,'',''],
 ['tanya','Tanya','shoes',[[791,1580,803,1598]],2.4,'',''],
 ['jolleo','Klenotnictví Jolleo','jewel',[[831,1580,847,1603]],2.4,'',''],
 ['manufaktura','Manufaktura','drug',[[831,1606,847,1620]],2.4,'',''],
 ['donpealo','Don Pealo','fashion',[[831,1623,847,1640]],2.4,'',''],
 ['trappola','Pizzerie Trappola','gastro',[[890,1606,942,1665]],3,'Polední menu 149 Kč','lunch'],
 ['doncafe','Don Cafe','gastro',[[945,1612,980,1643]],2.8,'',''],
 ['mianchi','Mianchi','gastro',[[983,1612,1003,1643]],2.6,'',''],
 ['chinaexpress','China Express','gastro',[[1007,1608,1023,1640]],2.6,'',''],
 ['elsabroso','El Sabroso Tex-Mex','gastro',[[1026,1605,1039,1643]],2.6,'',''],
 ['bageterie','Bageterie Boulevard','gastro',[[1043,1590,1074,1643]],2.8,'',''],
 ['kfc','KFC','gastro',[[1078,1582,1093,1643]],2.8,'',''],
 ['tearoom','Tea Room','gastro',[[537,1557,553,1568]],1.3,'',''],
 ['grig','GRIG','food',[[673,1557,693,1568]],1.3,'',''],
 ['kozene','Kožené zboží','fashion',[[706,1557,727,1568]],1.3,'',''],
 ['vape','Vape in Czech','other',[[817,1557,833,1568]],1.3,'',''],
 ['ugova','Ugova čerstvá šťáva','gastro',[[875,1574,885,1590]],1.3,'',''],
 ['minit','Minit','other',[[505,1660,513,1672]],1.3,'',''],
 ['zasilkovna','Zásilkovna','other',[[563,1650,572,1667]],1.6,'',''],
 ['alzabox','AlzaBox','other',[[563,1672,572,1690]],1.6,'',''],
 ['lokalka','Lokálka','food',[[563,1723,572,1737]],1.6,'','']
];
const M3F = [[599,1455,633,1547],[806,1580,827,1643],[531,1697,557,1716],[505,1636,513,1648]];
M3F.forEach((r, i) => M3T.push(['u' + (i + 1), '', 'vacant', [r], 2.3, '', '']));
M3T.forEach(t => t.def = [t[1], t[2], t[5]]);
const m3Name = t => t[1] || 'Jednotka ' + t[0].slice(1);
const M3WALK = [[503,1546,530,1748],[503,1548,1118,1580],[848,1548,1118,1608],[848,1600,890,1705],[369,1650,503,1661]];
const M3N = {W:[522,1742], w1:[522,1655], w2:[522,1600], w3:[522,1565], sp:[372,1655], c1:[560,1565], c2:[620,1565], c3:[690,1565], c4:[760,1565], c5:[830,1565], c6:[869,1565], c7:[960,1565], c8:[1040,1565], c9:[1100,1565], E:[1118,1565], pz:[869,1600], H:[869,1702]};
const M3E = [['W','w1'],['w1','w2'],['w2','w3'],['w1','sp'],['w3','c1'],['c1','c2'],['c2','c3'],['c3','c4'],['c4','c5'],['c5','c6'],['c6','c7'],['c7','c8'],['c8','c9'],['c9','E'],['c6','pz'],['pz','H'],['pz','c7']];
const M3START = [['H','Hlavní vstup'],['W','Vstup západ'],['E','Vstup východ']];
/* NFC/QR stojany v centru: [klíč, název, x, y] – odkaz ?p=oc&at=klíč */
const M3NFC = [['n1','Atrium u Pizzerie Trappola',880,1590],['n2','U Albertu a CCC',520,1578],['n3','U Lindexu a O2',712,1565],['n4','U Reserved a WC',957,1572],['n5','U dětského koutku (Takko)',1098,1572],['n6','U T-Mobile',520,1650]];
const m3StartName = k => k === 'map' ? 'Místo vybrané na plánku' : ((M3START.find(s => s[0] === k) || M3NFC.find(s => s[0] === k) || [0, 'Hlavní vstup'])[1]);
const m3StartPt = k => { if (k === 'map' && M3.custom) return M3.custom; if (M3N[k]) return M3N[k]; const n = M3NFC.find(s => s[0] === k); return n ? [n[2], n[3]] : M3N.H; };
function m3Snap(pt){ let b = null; M3E.forEach(([a, c]) => { const A = M3N[a], B = M3N[c], dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy; let u = L ? ((pt[0] - A[0]) * dx + (pt[1] - A[1]) * dy) / L : 0; u = Math.max(0, Math.min(1, u)); const q = [A[0] + dx * u, A[1] + dy * u], d = Math.hypot(q[0] - pt[0], q[1] - pt[1]); if (!b || d < b.d) b = {q, d, a, c}; }); return b; }
const M3POI = [['wc',497,1400],['wc',957,1468],['atm',955,1600],['kids',943,1584],['kids',1108,1482],['bike',1124,1600],['bike',545,1748]];
const M3M = .35, M3K = .1, M3CX = 700, M3CZ = 1565;
const m3x = x => (x - M3CX) * M3K, m3z = y => (y - M3CZ) * M3K;
const M3 = {custom:null, pick:false, start:'H', sel:null, el:null, three:null, ok:null, fs:false, path:null, q:''};
const M3PC = {};
// místa jako WC nebo bankomat se navigují stejně jako obchody („poi0“ = první bod v M3POI)
function m3Poi(id){ if (!/^poi\d+$/.test(id || '')) return null; if (M3PC[id]) return M3PC[id]; const x = M3POI[+id.slice(3)]; if (!x) return null;
  const t = [id, (typeof MPOI !== 'undefined' && MPOI[x[0]] ? MPOI[x[0]][0] : x[0]), 'poi', [[x[1] - 5, x[2] - 5, x[1] + 5, x[2] + 5]], 1, '', '']; t.c = [m3x(x[1]), m3z(x[2])]; t.h = 1.2; return M3PC[id] = t; }
const m3T = id => M3T.find(t => t[0] === id) || m3Poi(id);

/* ---- trasa ---- */
function m3Rect(t){ const r = t[3]; return [Math.min(...r.map(a => a[0])), Math.min(...r.map(a => a[1])), Math.max(...r.map(a => a[2])), Math.max(...r.map(a => a[3]))]; }
function m3Route(startId, tid){
  const t = m3T(tid); if (!t) return null;
  const N = {...M3N}, adj = {}; const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const sp = m3StartPt(startId), sn = m3Snap(sp); N.S = sn.q; Object.keys(N).forEach(k => adj[k] = []);
  M3E.forEach(([a, b]) => { const d = D(N[a], N[b]); adj[a].push([b, d]); adj[b].push([a, d]); });
  [sn.a, sn.c].forEach(k => { const d = D(N.S, N[k]); adj.S.push([k, d]); adj[k].push(['S', d]); });
  const dist = {}, prev = {}, Q = new Set(Object.keys(N)); Object.keys(N).forEach(k => dist[k] = Infinity); dist.S = 0;
  while (Q.size){ let u = null; Q.forEach(k => { if (u === null || dist[k] < dist[u]) u = k; }); Q.delete(u); adj[u].forEach(([v, d]) => { if (dist[u] + d < dist[v]){ dist[v] = dist[u] + d; prev[v] = u; } }); }
  // nejbližší bod chodby k jednotce: zkouší všechny obdélníky nájemce
  let best = null;
  t[3].forEach(r => M3E.forEach(([a, b]) => {
    const A = N[a], B = N[b];
    for (let i = 0; i <= 40; i++){ const s = i / 40, p = [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s];
      const dp = [Math.max(r[0], Math.min(r[2], p[0])), Math.max(r[1], Math.min(r[3], p[1]))], w = D(p, dp);
      const via = Math.min(dist[a] + D(A, p), dist[b] + D(B, p));
      const cost = via + w * 3;
      if (!best || cost < best.cost) best = {cost, p, dp, node:dist[a] + D(A, p) <= dist[b] + D(B, p) ? a : b}; }
  }));
  const nodes = []; for (let k = best.node; k; k = prev[k]) nodes.unshift(k);
  let pts = nodes.map(k => N[k].slice()); if (sn.d > 2) pts.unshift(sp.slice()); pts.push(best.p, best.dp);
  pts = pts.filter((p, i) => i === 0 || D(p, pts[i - 1]) > 1.5);
  // odstraní body v přímce
  const s = [pts[0]]; for (let i = 1; i < pts.length - 1; i++){ const a = s[s.length - 1], b = pts[i], c = pts[i + 1]; const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); const v1 = [b[0] - a[0], b[1] - a[1]], v2 = [c[0] - b[0], c[1] - b[1]]; const ang = Math.abs(Math.atan2(v1[0] * v2[1] - v1[1] * v2[0], v1[0] * v2[0] + v1[1] * v2[1])); if (ang > .45 && D(a, b) > 8) s.push(b); } s.push(pts[pts.length - 1]);
  let len = 0; for (let i = 1; i < s.length; i++) len += D(s[i], s[i - 1]);
  return {pts:s, m:Math.round(len * M3M), t};
}
function m3Steps(R){
  const P = R.pts, out = [], D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const st = m3StartName(M3.start);
  for (let i = 1; i < P.length; i++){
    const m = Math.max(1, Math.round(D(P[i], P[i - 1]) * M3M / 5) * 5);
    if (i === 1){ out.push(`Od místa <b>${st}</b> jděte rovně ${m} m`); continue; }
    const a = P[i - 2], b = P[i - 1], c = P[i]; const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    out.push(i === P.length - 1 ? `<b>${esc(m3Name(R.t))}</b> je po vaší ${cr > 0 ? 'pravé' : 'levé'} ruce` : `Odbočte ${cr > 0 ? 'doprava' : 'doleva'} a pokračujte ${m} m`);
  }
  return out;
}

/* ---- DOM ---- */
function m3StOpts(){ return `<optgroup label="Vchody">${M3START.map(([k, n]) => `<option value="${k}" ${M3.start === k ? 'selected' : ''}>${n}</option>`).join('')}</optgroup><optgroup label="NFC a QR stojany">${M3NFC.map(([k, n]) => `<option value="${k}" ${M3.start === k ? 'selected' : ''}>${n}</option>`).join('')}</optgroup><optgroup label="Jinde">${M3.custom ? `<option value="map" ${M3.start === 'map' ? 'selected' : ''}>Místo vybrané na plánku</option>` : ''}<option value="pick">Vybrat na plánku…</option></optgroup>`; }
function m3SetStart(k, quiet){
  M3.start = k; M3.pick = false; if (M3.el){ const st = M3.el.querySelector('#m3st'); st.innerHTML = m3StOpts(); st.value = k; M3.el.querySelector('#m3pick').hidden = true; }
  m3Draw3(); if (M3.sel) m3Select(M3.sel, true); else if (M3.three) m3Fly(m3FitTh([m3StartPt(k).map((v, i) => i ? m3z(v) : m3x(v))].flatMap(p => [[p[0] - 22, p[1] - 14], [p[0] + 22, p[1] + 14]]), 0, .7));
  if (!quiet) toast('Poloha nastavena: ' + m3StartName(k), 'pin');
}
function m3Html(){
  return `<div class="m3" id="m3">
    <div class="m3-stage" id="m3stage">
      <div class="m3-search"><span class="m3-si">${ic('search', 17)}</span><input id="m3q" placeholder="Kam chcete jít? Např. Deichmann" autocomplete="off"><button class="m3-x" id="m3clr" aria-label="Smazat" hidden>${ic('close', 15)}</button><div class="m3-ac" id="m3ac" hidden></div></div>
      <div class="m3-canvas" id="m3cv"><div class="m3-load">Načítám 3D plánek…</div></div>
      <div class="m3-tools"><button class="m3-b" id="m3fs" aria-label="Celá obrazovka">${ic('expand', 18)}</button><button class="m3-b" id="m3home" aria-label="Celé centrum">${ic('store', 18)}</button></div>
      <div class="m3-pick" id="m3pick" hidden>${ic('pin', 16)}Klepněte na plánek tam, kde stojíte<button id="m3pickx">Zrušit</button></div>
      <div class="m3-start"><span class="m3-you"></span><span>Jste zde:</span><select id="m3st">${m3StOpts()}</select></div>
    </div>
    <div class="m3-route" id="m3route"></div>
  </div>`;
}
function m3Mount(){
  const slot = document.getElementById('m3slot'); if (!slot) return;
  if (!M3.el){ const w = document.createElement('div'); w.innerHTML = m3Html(); M3.el = w.firstElementChild; m3Wire(); }
  if (M3.el.parentNode !== slot && !M3.fs) slot.appendChild(M3.el);
  if (M3.fs && M3.el.parentNode !== document.body) document.body.appendChild(M3.el);
  if (M3.ok === null) m3Init(); else if (M3.three) { m3Resize(); m3Loop(); }
}
function m3Wire(){
  const q = M3.el.querySelector('#m3q'), ac = M3.el.querySelector('#m3ac'), clr = M3.el.querySelector('#m3clr');
  const list = () => { const n = norm(q.value.trim()); clr.hidden = !q.value; if (!n){ ac.hidden = true; return; }
    const L = M3T.filter(t => norm(m3Name(t)).includes(n) || (t[1] && norm(M3C[t[2]][0]).includes(n))).slice(0, 6);
    ac.innerHTML = L.length ? L.map(t => `<button data-m3="${t[0]}"><i style="background:${M3C[t[2]][1]}"></i><b>${esc(m3Name(t))}</b><span>${M3C[t[2]][0]}</span></button>`).join('') : '<div class="m3-none">Nic jsme nenašli</div>'; ac.hidden = false; };
  q.addEventListener('input', list); q.addEventListener('focus', list);
  ac.addEventListener('click', e => { const b = e.target.closest('[data-m3]'); if (!b) return; ac.hidden = true; q.blur(); m3Select(b.dataset.m3); });
  clr.addEventListener('click', () => { q.value = ''; clr.hidden = true; ac.hidden = true; m3Select(null); });
  M3.el.querySelector('#m3st').addEventListener('change', e => { if (e.target.value === 'pick'){ M3.pick = true; M3.el.querySelector('#m3pick').hidden = false; e.target.value = M3.start; if (M3.three) m3Fly(m3Home()); return; } m3SetStart(e.target.value); });
  M3.el.querySelector('#m3pickx').addEventListener('click', () => { M3.pick = false; M3.el.querySelector('#m3pick').hidden = true; });
  M3.el.querySelector('#m3fs').addEventListener('click', m3Full);
  M3.el.querySelector('#m3home').addEventListener('click', () => m3Fly(m3Home()));
  M3.el.querySelector('#m3route').addEventListener('click', e => { if (e.target.closest('[data-a]') && M3.fs) m3Full(); const b = e.target.closest('[data-m3a]'); if (!b) return;
    if (b.dataset.m3a === 'again') m3Select(M3.sel, true); if (b.dataset.m3a === 'end') { q.value = ''; clr.hidden = true; m3Select(null); } if (b.dataset.m3a === 'full' && !M3.fs) m3Full(); });
}
function m3Full(){
  M3.fs = !M3.fs; M3.el.classList.toggle('fs', M3.fs); document.body.classList.toggle('m3open', M3.fs);
  M3.el.querySelector('#m3fs').innerHTML = ic(M3.fs ? 'close' : 'expand', 18);
  if (M3.fs) document.body.appendChild(M3.el); else { const s = document.getElementById('m3slot'); if (s) s.appendChild(M3.el); }
  setTimeout(() => { m3Resize(); if (M3.path) m3Fly(m3FrameRoute()); }, 30);
}
function m3Go(id){ const s = document.getElementById('m3slot'); if (s && !M3.fs) s.scrollIntoView({behavior:'smooth', block:'start'}); const q = M3.el && M3.el.querySelector('#m3q'); if (q) { q.value = m3Name(m3T(id)); M3.el.querySelector('#m3clr').hidden = false; } m3Select(id); }
function m3Select(id, again){
  M3.sel = id; const box = M3.el && M3.el.querySelector('#m3route'); if (!box) return;
  if (!id){ M3.path = null; box.innerHTML = ''; m3Draw3(); if (M3.three) m3Fly(m3Home()); return; }
  if (!again && typeof mallLog === 'function') mallLog('oc', 'nav_' + id);
  const R = m3Route(M3.start, id); M3.path = R; const t = R.t, min = Math.max(1, Math.round(R.m / 70));
  box.innerHTML = `<div class="m3-card"><div class="m3-h"><i style="background:${M3C[t[2]][1]}"></i><div><b>${esc(m3Name(t))}</b><span>${t[1] ? M3C[t[2]][0] : 'Nájemce zatím nedoplněn'}${t[5] ? ' · <em>' + esc(t[5]) + '</em>' : ''}</span></div><div class="m3-dist"><b>${R.m} m</b><span>${min} min chůze</span></div></div>
    <ol class="m3-steps">${m3Steps(R).map(s => `<li><span>${s}</span></li>`).join('')}</ol>
    <div class="row" style="gap:8px"><button class="btn ghost3d sm" data-m3a="again">${ic('repeat', 15)}Přehrát trasu</button>${M3.fs ? '' : `<button class="btn ghost3d sm" data-m3a="full">${ic('expand', 15)}Celá obrazovka</button>`}${t[1] && t[2] !== 'poi' ? `<button class="btn ghost3d sm" data-a="place" data-id="oc_${t[0]}">${ic('store', 15)}Profil</button>` : ''}<button class="btn ghost3d sm" data-m3a="end">${ic('close', 15)}Konec</button></div></div>`;
  m3Draw3();
}

/* ---- Three.js ---- */
function m3Init(){
  M3.ok = false;
  const go = () => { try { m3Build(); M3.ok = true; } catch (e) { console.warn(e); m3Svg(); } };
  if (window.THREE) return go();
  const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload = go; s.onerror = m3Svg; document.head.appendChild(s);
}
function m3Label(text, color, big){
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = big ? 46 : 36, pad = 22;
  x.font = `800 ${f}px Inter, system-ui, sans-serif`; const w = Math.ceil(x.measureText(text).width) + pad * 2, h = f + 30;
  c.width = w; c.height = h; x.font = `800 ${f}px Inter, system-ui, sans-serif`;
  x.fillStyle = 'rgba(12,18,34,.86)'; x.beginPath(); x.moveTo(h / 2, 0); x.arcTo(w, 0, w, h, h / 2); x.arcTo(w, h, 0, h, h / 2); x.arcTo(0, h, 0, 0, h / 2); x.arcTo(0, 0, w, 0, h / 2); x.fill();
  x.strokeStyle = color; x.lineWidth = 4; x.stroke(); x.fillStyle = '#F4F6FB'; x.textBaseline = 'middle'; x.fillText(text, pad, h / 2 + 2);
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; tx.minFilter = THREE.LinearFilter;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:tx, depthTest:false, transparent:true})); sp.userData.ar = w / h; sp.userData.px = big ? 27 : 23; sp.renderOrder = 10; return sp;
}
function m3Icon(kind){
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
  const col = {wc:'#3DDC97', atm:'#241C44', kids:'#F08A4B', bike:'#3FBFD6', nfc:'#7B5CFF'}[kind];
  x.fillStyle = col; x.beginPath(); x.arc(48, 48, 44, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = 'rgba(255,255,255,.85)'; x.stroke();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (kind === 'wc'){ x.font = '900 34px Inter, sans-serif'; x.fillText('WC', 48, 51); }
  else if (kind === 'nfc'){ x.font = '900 25px Inter, sans-serif'; x.fillText('NFC', 48, 51); }
  else if (kind === 'atm'){ x.font = '900 26px Inter, sans-serif'; x.fillText('ATM', 48, 51); }
  else if (kind === 'kids'){ x.beginPath(); x.arc(48, 34, 11, 0, 7); x.fill(); x.fillRect(38, 47, 20, 24); x.fillRect(30, 50, 36, 6); }
  else { x.lineWidth = 6; x.strokeStyle = '#fff'; [[30, 58], [66, 58]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 13, 0, 7); x.stroke(); }); x.beginPath(); x.moveTo(30, 58); x.lineTo(44, 36); x.lineTo(66, 58); x.moveTo(44, 36); x.lineTo(58, 36); x.stroke(); }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c), depthTest:false, transparent:true})); sp.userData.ar = 1; sp.userData.px = 24; sp.renderOrder = 9; return sp;
}
function m3Build(){
  const T = THREE, host = M3.el.querySelector('#m3cv'); host.innerHTML = '';
  const r = new T.WebGLRenderer({antialias:true}); r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setClearColor(0x0F0B22); host.appendChild(r.domElement);
  const sc = new T.Scene(); sc.fog = new T.Fog(0x0F0B22, 120, 240);
  const cam = new T.PerspectiveCamera(38, 1, .5, 600);
  sc.add(new T.HemisphereLight(0xcfdcff, 0x1a2238, .95)); const dl = new T.DirectionalLight(0xffffff, .75); dl.position.set(-30, 70, 45); sc.add(dl);
  // okolí a parkoviště
  const g0 = new T.Mesh(new T.PlaneGeometry(600, 600), new T.MeshLambertMaterial({color:0x120D26})); g0.rotation.x = -Math.PI / 2; g0.position.y = -.05; sc.add(g0);
  const park = new T.Mesh(new T.PlaneGeometry(84, 16), new T.MeshLambertMaterial({color:0x17122E})); park.rotation.x = -Math.PI / 2; park.position.set(m3x(760), -.02, m3z(1745) + 10); sc.add(park);
  const lm = new T.LineBasicMaterial({color:0x362B5E}); for (let i = 0; i < 30; i++){ const x = m3x(380) + i * 2.8; const gg = new T.BufferGeometry().setFromPoints([new T.Vector3(x, 0, m3z(1745) + 4), new T.Vector3(x, 0, m3z(1745) + 9)]); sc.add(new T.Line(gg, lm)); }
  const pl = m3Label('P  Parkoviště', '#3FBFD6'); pl.position.set(m3x(700), 1.5, m3z(1745) + 12); sc.add(pl); M3.spr = [{sp:pl, pri:1}];
  // podlaha centra a chodby
  const box = (r0, h, mat, y = 0) => { const w = (r0[2] - r0[0]) * M3K, d = (r0[3] - r0[1]) * M3K; const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(m3x(r0[0]) + w / 2, y + h / 2, m3z(r0[1]) + d / 2); return m; };
  sc.add(box([284, 1386, 1119, 1745], .3, new T.MeshLambertMaterial({color:0x1C1638}), -.3));
  const wm = new T.MeshLambertMaterial({color:0x33295F}); M3WALK.forEach(w => sc.add(box(w, .06, wm, 0)));
  // jednotky
  const edgeM = new T.LineBasicMaterial({color:0x56497F, transparent:true, opacity:.75});
  const fm = new T.MeshLambertMaterial({color:0x2A2350});
  M3.meshes = []; M3.labels = {};
  M3T.forEach(t => {
    const col = new T.Color(M3C[t[2]][1]); const mat = new T.MeshStandardMaterial({color:col.clone().multiplyScalar(t[1] ? .62 : .5), roughness:.55, metalness:.05, emissive:col, emissiveIntensity:.08});
    const grp = []; t[3].forEach(r0 => { const m = box([r0[0] + .8, r0[1] + .8, r0[2] - .8, r0[3] - .8], t[4], mat); m.userData.tid = t[0]; sc.add(m); M3.meshes.push(m); grp.push(m);
      const e = new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({color:col, transparent:true, opacity:.9})); e.position.copy(m.position); sc.add(e); });
    const R = m3Rect(t), main = t[3][0]; t.mat = mat; t.col = col; t.h = t[4]; t.c = [m3x((R[0] + R[2]) / 2), m3z((R[1] + R[3]) / 2)]; if (!t[1]) return; const lb = m3Label(t[1], M3C[t[2]][1], t[0] === 'albert');
    lb.position.set(m3x((main[0] + main[2]) / 2), t[4] + 2.2, m3z((main[1] + main[3]) / 2)); sc.add(lb); M3.labels[t[0]] = lb; M3.spr.push({sp:lb, pri:t[0] === 'albert' ? 50 : Math.min(40, (R[2] - R[0]) * (R[3] - R[1]) / 400), tid:t[0], cull:true});
  });
  M3POI.forEach(([k, x, y]) => { const s = m3Icon(k); s.position.set(m3x(x), 3.2, m3z(y)); sc.add(s); M3.spr.push({sp:s, pri:2, cull:true}); });
  M3NFC.forEach(([k, n, x, y]) => { const s = m3Icon('nfc'); s.position.set(m3x(x), 2.4, m3z(y)); s.userData.px = 20; sc.add(s); M3.spr.push({sp:s, pri:3, cull:true}); });
  M3START.forEach(([k, n]) => { const p = M3N[k]; const s = m3Label('↑ ' + n, '#3DDC97'); s.position.set(m3x(p[0]) + (k === 'E' ? 5 : 0), 1.6, m3z(p[1]) + (k === 'E' ? 0 : 3)); s.userData.px = 20; sc.add(s); M3.spr.push({sp:s, pri:60}); });
  // Jste zde
  const you = new T.Group(); const dot = new T.Mesh(new T.SphereGeometry(.9, 24, 16), new T.MeshBasicMaterial({color:0x7B5CFF})); dot.position.y = .9; you.add(dot);
  const ring = new T.Mesh(new T.RingGeometry(1.2, 1.7, 40), new T.MeshBasicMaterial({color:0xB9A6FF, transparent:true, side:T.DoubleSide})); ring.rotation.x = -Math.PI / 2; ring.position.y = .12; you.add(ring);
  sc.add(you);
  // cíl
  const pin = new T.Group(); const pm = new T.MeshBasicMaterial({color:0xFF7EA8}); const cone = new T.Mesh(new T.ConeGeometry(.9, 2.2, 24), pm); cone.rotation.x = Math.PI; cone.position.y = 1.1; pin.add(cone); const ball = new T.Mesh(new T.SphereGeometry(1.1, 24, 16), pm); ball.position.y = 2.6; pin.add(ball);
  const pr = new T.Mesh(new T.RingGeometry(1.4, 2.0, 40), new T.MeshBasicMaterial({color:0xFF7EA8, transparent:true, side:T.DoubleSide})); pr.rotation.x = -Math.PI / 2; sc.add(pr); pr.visible = false; pin.visible = false; sc.add(pin);
  const walker = new T.Mesh(new T.SphereGeometry(.55, 20, 14), new T.MeshBasicMaterial({color:0xffffff})); walker.visible = false; sc.add(walker);
  M3.three = {r, sc, cam, you, ring, pin, pr, walker, route:null, t0:0, ctl:{tx:m3x(700), tz:m3z(1565), th:.0, ph:.92, rad:95}, fly:null};
  m3Controls(r.domElement); m3Resize(); m3Draw3(); M3.three.ctl = Object.assign(M3.three.ctl, m3Home()); m3Loop();
  window.addEventListener('resize', m3Resize);
}
function m3Fit(pts, start){
  const cv = M3.three.r.domElement, asp = cv.clientWidth / Math.max(1, cv.clientHeight), tH = Math.tan(19 * Math.PI / 180), ph = .72;
  const cx = (Math.max(...pts.map(p => p[0])) + Math.min(...pts.map(p => p[0]))) / 2, cz = (Math.max(...pts.map(p => p[1])) + Math.min(...pts.map(p => p[1]))) / 2;
  let best = null;
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(th => {
    const rx = [Math.cos(th), -Math.sin(th)], fz = [Math.sin(th), Math.cos(th)];
    const u = pts.map(p => (p[0] - cx) * rx[0] + (p[1] - cz) * rx[1]), v = pts.map(p => (p[0] - cx) * fz[0] + (p[1] - cz) * fz[1]);
    const w = Math.max(...u) - Math.min(...u) + 8, d = Math.max(...v) - Math.min(...v) + 8;
    const rad = Math.max(w / (2 * tH * asp), d * Math.cos(ph) / (2 * tH) * 1.5) * 1.12 + 8;
    const toward = start ? (start[0] - cx) * fz[0] + (start[1] - cz) * fz[1] : 0;
    const score = rad - toward * 1.4;
    if (!best || score < best.score) best = {score, tx:cx, tz:cz, th, ph, rad:Math.max(30, Math.min(170, rad))};
  });
  return best;
}
function m3Home(){ if (!M3.three) return {tx:0, tz:0, th:0, ph:.82, rad:110}; return m3FitTh([[m3x(286), m3z(1388)], [m3x(1118), m3z(1388)], [m3x(286), m3z(1748)], [m3x(1118), m3z(1748)]], 0, .62); }
function m3FitTh(pts, th, ph){ const cv = M3.three.r.domElement, asp = cv.clientWidth / Math.max(1, cv.clientHeight), tH = Math.tan(19 * Math.PI / 180);
  const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]); const w = Math.max(...xs) - Math.min(...xs), d = Math.max(...zs) - Math.min(...zs);
  return {tx:(Math.max(...xs) + Math.min(...xs)) / 2, tz:(Math.max(...zs) + Math.min(...zs)) / 2, th, ph, rad:Math.min(170, Math.max(w / (2 * tH * asp), d * Math.cos(ph) / (2 * tH) * 1.4) * 1.12 + 4)}; }
function m3FrameRoute(){
  const pts = M3.path.pts.map(p => [m3x(p[0]), m3z(p[1])]); const t = M3.path.t; if (t.c) pts.push(t.c);
  return m3Fit(pts, pts[0]);
}
function m3Fly(to){ if (!M3.three) return; const c = M3.three.ctl; let th = to.th; while (th - c.th > Math.PI) th -= Math.PI * 2; while (th - c.th < -Math.PI) th += Math.PI * 2; M3.three.fly = {from:{...c}, to:{...to, th}, t0:performance.now(), d:1100}; m3Loop(); }
function m3Draw3(){
  const X = M3.three; if (!X) { if (M3.ok === false && M3.svg) m3Svg(); return; }
  const T = THREE, s = m3StartPt(M3.start); X.you.position.set(m3x(s[0]), 0, m3z(s[1]));
  M3T.forEach(t => { if (!t.mat) return; const on = M3.sel === t[0]; t.mat.emissiveIntensity = on ? .75 : (M3.sel ? .03 : .08); t.mat.color.copy(t.col).multiplyScalar(on ? .95 : (M3.sel ? .38 : (t[1] ? .62 : .5))); });
  if (X.route){ X.sc.remove(X.route); X.route.geometry.dispose(); X.route = null; }
  if (!M3.path){ X.pin.visible = false; X.pr.visible = false; X.walker.visible = false; return; }
  const P = M3.path.pts.map(p => new T.Vector3(m3x(p[0]), .45, m3z(p[1])));
  const cp = new T.CurvePath(); for (let i = 1; i < P.length; i++) cp.add(new T.LineCurve3(P[i - 1], P[i]));
  const geo = new T.TubeGeometry(cp, Math.max(40, P.length * 40), .42, 10, false);
  X.route = new T.Mesh(geo, new T.MeshBasicMaterial({color:0x7B5CFF})); X.route.geometry.setDrawRange(0, 0); X.sc.add(X.route); X.curve = cp;
  const t = M3.path.t; X.pin.position.set(t.c[0], t.h + .3, t.c[1]); X.pin.visible = true; X.pr.position.set(t.c[0], t.h + .05, t.c[1]); X.pr.visible = true; X.walker.visible = true; X.t0 = performance.now();
  m3Fly(m3FrameRoute());
}
function m3Resize(){ const X = M3.three; if (!X) return; const el = X.r.domElement.parentNode; const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; X.r.setSize(w, h, false); X.r.domElement.style.width = w + 'px'; X.r.domElement.style.height = h + 'px'; X.cam.aspect = w / h; X.cam.updateProjectionMatrix(); }
function m3Loop(){
  const X = M3.three; if (!X || X.raf) return;
  const tick = now => { X.raf = 0; if (!M3.el || !M3.el.isConnected || document.hidden) return;
    const c = X.ctl;
    if (X.fly){ const k = Math.min(1, (now - X.fly.t0) / X.fly.d), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; ['tx','tz','th','ph','rad'].forEach(p => c[p] = X.fly.from[p] + (X.fly.to[p] - X.fly.from[p]) * e); if (k >= 1) X.fly = null; }
    const sp = Math.sin(c.ph); X.cam.position.set(c.tx + c.rad * sp * Math.sin(c.th), c.rad * Math.cos(c.ph), c.tz + c.rad * sp * Math.cos(c.th)); X.cam.lookAt(c.tx, 0, c.tz);
    const pu = (now / 1100) % 1; X.ring.scale.setScalar(1 + pu * 1.4); X.ring.material.opacity = 1 - pu;
    if (X.route){ const el = now - X.t0, dr = Math.min(1, el / 1600); const tot = X.route.geometry.index ? X.route.geometry.index.count : 0; X.route.geometry.setDrawRange(0, Math.floor(tot * dr / 6) * 6);
      const wk = ((el - 300) / 2600) % 1; if (el > 300){ X.walker.position.copy(X.curve.getPointAt(Math.max(0, wk))); X.walker.position.y = .95; }
      X.pin.position.y = M3.path.t.h + .4 + Math.sin(now / 280) * .35; X.pr.scale.setScalar(1 + pu); X.pr.material.opacity = 1 - pu; }
    m3Sprites(X); X.r.render(X.sc, X.cam); X.raf = requestAnimationFrame(tick); };
  X.raf = requestAnimationFrame(tick);
}
function m3Sprites(X){
  const H = X.r.domElement.clientHeight || 400, W = X.r.domElement.clientWidth || 400, tH = Math.tan(19 * Math.PI / 180), v = new THREE.Vector3(), placed = [];
  const L = M3.spr.slice().sort((a, b) => (b.tid === M3.sel) - (a.tid === M3.sel) || b.pri - a.pri);
  L.forEach(o => { const sp = o.sp, d = X.cam.position.distanceTo(sp.position), hW = sp.userData.px * 2 * tH * d / H; sp.scale.set(hW * sp.userData.ar, hW, 1);
    let vis = true;
    if (o.cull){ v.copy(sp.position).project(X.cam); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, h = sp.userData.px, w = h * sp.userData.ar, r = [x - w / 2 - 2, y - h / 2 - 2, x + w / 2 + 2, y + h / 2 + 2];
      vis = !placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]); if (vis) placed.push(r); }
    else { v.copy(sp.position).project(X.cam); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, h = sp.userData.px, w = h * sp.userData.ar; placed.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2]); }
    const dim = M3.sel && o.tid && o.tid !== M3.sel ? .55 : 1; const tg = vis ? dim : 0; const m = sp.material; m.opacity += (tg - m.opacity) * .25; sp.visible = m.opacity > .03; });
}
function m3Controls(cv){
  const pts = new Map(); let down = null, last = null, pinch = null;
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1){ down = {x:e.clientX, y:e.clientY, t:performance.now(), btn:e.button, sh:e.shiftKey}; last = [e.clientX, e.clientY]; } else down = null; pinch = null; M3.three.fly = null; });
  cv.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const c = M3.three.ctl;
    if (pts.size === 1 && last){ const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY];
      if (down && (down.btn === 2 || down.sh)) m3Pan(dx, dy); else { c.th -= dx * .008; c.ph = Math.max(.12, Math.min(1.3, c.ph - dy * .006)); } }
    if (pts.size === 2){ const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (pinch){ c.rad = Math.max(14, Math.min(170, c.rad * pinch.d / d)); m3Pan(m[0] - pinch.m[0], m[1] - pinch.m[1]); } pinch = {d, m}; } });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (pts.size === 1) last = [...pts.values()][0];
    if (down && pts.size === 0 && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7 && performance.now() - down.t < 450) m3Tap(e); if (!pts.size) down = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); const c = M3.three.ctl; c.rad = Math.max(14, Math.min(170, c.rad * (1 + e.deltaY * .0012))); }, {passive:false});
  cv.addEventListener('contextmenu', e => e.preventDefault());
}
function m3Pan(dx, dy){ const c = M3.three.ctl, k = c.rad * .0021, s = Math.sin(c.th), o = Math.cos(c.th); c.tx += -s * dy * k - o * dx * k; c.tz += -o * dy * k + s * dx * k; }
function m3Tap(e){
  const X = M3.three, T = THREE, rc = X.r.domElement.getBoundingClientRect();
  const v = new T.Vector2((e.clientX - rc.left) / rc.width * 2 - 1, -(e.clientY - rc.top) / rc.height * 2 + 1);
  const ray = new T.Raycaster(); ray.setFromCamera(v, X.cam);
  if (M3.pick){ const g = new T.Vector3(); if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), g)){ const sn = m3Snap([g.x / M3K + M3CX, g.z / M3K + M3CZ]); M3.custom = sn.q; m3SetStart('map'); } return; }
  const hit = ray.intersectObjects(M3.meshes)[0];
  if (hit){ const id = hit.object.userData.tid; const q = M3.el.querySelector('#m3q'); q.value = m3Name(m3T(id)); M3.el.querySelector('#m3clr').hidden = false; m3Select(id); }
}

/* ---- 2D záloha, když zařízení neumí 3D ---- */
function m3Svg(){
  M3.ok = false; M3.svg = true; const host = M3.el.querySelector('#m3cv'); const R = M3.path;
  const rr = (r, f, s) => `<rect x="${r[0]}" y="${r[1]}" width="${r[2] - r[0]}" height="${r[3] - r[1]}" rx="2" fill="${f}" stroke="${s}" stroke-width="1"/>`;
  host.innerHTML = `<svg viewBox="280 1380 845 372" class="m3-svg">${rr([284, 1386, 1119, 1745], '#1C1638', '#362B5E')}${M3WALK.map(w => rr(w, '#33295F', 'none')).join('')}
    ${M3T.map(t => `<g data-m3t="${t[0]}" style="cursor:pointer">${t[3].map(r => rr(r, M3C[t[2]][1] + (M3.sel && M3.sel !== t[0] ? '55' : 'cc'), M3C[t[2]][1])).join('')}${t[1] ? `<text x="${(t[3][0][0] + t[3][0][2]) / 2}" y="${(t[3][0][1] + t[3][0][3]) / 2}" fill="#fff" font-size="9" font-weight="800" text-anchor="middle" dominant-baseline="middle">${esc(t[1].split(' ')[0])}</text>` : ''}</g>`).join('')}
    ${R ? `<polyline points="${R.pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#7B5CFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10 7"><animate attributeName="stroke-dashoffset" from="34" to="0" dur=".8s" repeatCount="indefinite"/></polyline>` : ''}
     ${M3NFC.map(n => `<circle cx="${n[2]}" cy="${n[3]}" r="5" fill="#7B5CFF" opacity=".6"/>`).join('')}<circle cx="${m3StartPt(M3.start)[0]}" cy="${m3StartPt(M3.start)[1]}" r="7" fill="#7B5CFF" stroke="#fff" stroke-width="2"/></svg>`;
  host.onclick = e => { const sv = host.querySelector('svg'); if (M3.pick){ const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(sv.getScreenCTM().inverse()); M3.custom = m3Snap([q.x, q.y]).q; m3SetStart('map'); return; } const g = e.target.closest('[data-m3t]'); if (g) m3Go(g.dataset.m3t); };
}

/* ---- nájemci jako plnohodnotné podniky ---- */
const M3KIND = {gastro:'restaurant'};
const M3IMG = {jewel:'bags', beauty:'beauty', food:'shopfront', fashion:'bags', shoes:'boots', electro:'electro', sport:'boots', drug:'perfume', oper:'electro', kids:'toys', gastro:'lunch', other:'shopfront', books:'books', pharm:'perfume', vacant:'mall'};
const M3MENU = {gastro:[['Pizza Margherita',189],['Polední menu',149],['Tiramisu',89]], food:null, oper:[['Konzultace tarifu zdarma',0]]};
function m3Place(t){
  const hash = [...t[0]].reduce((a, c) => a + c.charCodeAt(0), 0);
  return {id:'oc_' + t[0], mall:'oc', unit:t[0], vacant:!t[1], name:m3Name(t), cat:M3C[t[2]][0], mcat:t[2], kind:M3KIND[t[2]] || 'shop', img:M3IMG[t[2]] || 'shopfront', ic:t[2] === 'gastro' ? 'food' : 'store',
    addr:'OC Olympia Mladá Boleslav', dist:'3 km', hours:OLY_PROFILE.hours, open:OLY_PROFILE.open, week:OLY_PROFILE.week, special:OLY_PROFILE.special,
    rating:t[1] ? +(4.2 + (hash % 7) / 10).toFixed(1) : 0, reviews:t[1] ? 40 + hash * 3 % 900 : 0, of:t[1] ? 8 : 0, reward:'Sleva 200 Kč na nákup',
    desc:t[1] ? `${t[1]} v OC Olympia Mladá Boleslav. ${M3C[t[2]][0]}.` : 'Jednotka v OC Olympia, nájemce zatím správa centra nedoplnila.',
    deal:t[5] || '', menu:t[0] === 'trappola' ? M3MENU.gastro : t[2] === 'gastro' ? null : t[2] in M3MENU ? M3MENU[t[2]] : (t[1] ? [['Dárkový poukaz 500 Kč',500],['Dárkový poukaz 1 000 Kč',1000]] : null)};
}
function m3Apply(){
  const sig0 = M3T.map(t => t[1] + t[2]).join('|');
  M3T.forEach(t => { const o = S.places['oc_' + t[0]] || {}; const own = o.edited ? o : {};
    t[1] = own.name != null ? own.name : t.def[0]; t[2] = own.mcat && M3C[own.mcat] ? own.mcat : t.def[1]; t[5] = own.deal != null ? own.deal : t.def[2];
    const base = m3Place(t); S.places[base.id] = {...base, ...own, name:m3Name(t), cat:M3C[t[2]][0], vacant:!t[1]}; });
  M3.sig = M3T.map(t => t[1] + t[2]).join('|');
  if (M3.sig !== sig0 && M3.three) m3Rebuild();
}
function m3Rebuild(){ const X = M3.three; if (!X) return; if (X.raf) cancelAnimationFrame(X.raf); X.r.dispose(); M3.three = null; M3.ok = null; M3.meshes = []; if (M3.el && M3.el.isConnected) m3Init(); }
/* otevření z NFC/QR stojanu: ?p=oc&at=n1 */
function m3FromTag(at){
  if (!(M3N[at] || M3NFC.find(n => n[0] === at))) return;
  M3.start = at; S.stack = ['oc']; S.mtab = 'mapa'; S.mtabFor = 'oc'; if (typeof mallLog === 'function'){ mallLog('oc', 'nfc_' + at); huntAdd(at); } draw();
  setTimeout(() => { const s = document.getElementById('m3slot'); if (s) s.scrollIntoView({block:'start'}); if (M3.el){ const st = M3.el.querySelector('#m3st'); st.innerHTML = m3StOpts(); st.value = at; } m3Draw3(); if (M3.three) m3Fly(m3Home());
    openSheet(`${sheetHead('Jste v OC Olympia', 'Poloha podle stojanu: ' + esc(m3StartName(at)))}<p class="small muted" style="margin:0">Napište, kam chcete jít, nebo klepněte na obchod v plánku. Navigace povede odsud.</p>${(() => { const D = M3T.filter(t => t[1] && t[5]).slice(0, 3); return D.length ? `<div class="m-nfcdeals"><b class="small" style="color:var(--gold)">${ic('tag', 13)} Právě teď v centru</b>${D.map(t => `<button class="listrow" data-a="m3go" data-id="${t[0]}"><span class="tx"><b>${esc(t[5])}</b><span class="small muted">${esc(t[1])}</span></span>${ic('nav', 16)}</button>`).join('')}</div>` : ''; })()}<button class="btn primary full" data-a="close">${ic('nav', 18)}Kam chci jít</button>`);}, 120);
}

/* ---- správa nájemců (správce centra) ---- */
function m3EditList(){
  const L = M3T.slice().sort((a, b) => !a[1] - !b[1] || m3Name(a).localeCompare(m3Name(b), 'cs', {numeric:true}));
  openSheet(`${sheetHead('Správa nájemců', 'OC Olympia · ' + M3T.filter(t => t[1]).length + ' obsazeno z ' + M3T.length)}
   <p class="small muted" style="margin:0">Každý nájemce má vlastní profil jako běžný podnik. Upravit ho může správa centra nebo sám nájemce po převzetí profilu.</p>
   <div style="display:flex;flex-direction:column;gap:6px">${L.map(t => `<button class="listrow" data-a="m3edit" data-id="${t[0]}" style="padding:10px 12px"><span style="width:10px;height:10px;border-radius:50%;background:${M3C[t[2]][1]};flex:none"></span><span class="tx"><b>${esc(m3Name(t))}</b><span class="small muted">${t[1] ? M3C[t[2]][0] : 'Volná nebo nedoplněná jednotka'}</span></span>${ic('edit', 16)}</button>`).join('')}</div>`);
}
function m3Edit(id){
  const t = m3T(id), p = P('oc_' + id) || m3Place(t);
  const f = (k, l, v, ph = '', type = 'text') => `<label class="small muted" style="display:flex;flex-direction:column;gap:4px;font-weight:700">${l}<input class="input" id="me_${k}" type="${type}" value="${esc(v || '')}" placeholder="${ph}"></label>`;
  openSheet(`${sheetHead(t[1] ? 'Upravit profil' : 'Doplnit nájemce', 'OC Olympia · ' + esc(m3Name(t)))}
   ${f('name', 'Název podniku', t[1], 'Např. Pandora')}
   <label class="small muted" style="display:flex;flex-direction:column;gap:4px;font-weight:700">Druh v plánku<select class="input" id="me_mcat">${Object.keys(M3C).filter(k => k !== 'vacant' && k !== 'poi').map(k => `<option value="${k}" ${t[2] === k ? 'selected' : ''}>${M3C[k][0]}</option>`).join('')}</select></label>
   ${f('gcat', 'Kategorie na Googlu', p.gcat, 'Např. Obchod s obuví')}
   <label class="small muted" style="display:flex;flex-direction:column;gap:4px;font-weight:700">Popis<textarea class="input" id="me_desc" rows="3">${esc(p.desc || '')}</textarea></label>
   ${f('hours', 'Otevírací doba', p.hours)}
   ${f('tel', 'Telefon', p.tel, '+420 …', 'tel')}
   ${f('web', 'Web', p.web, 'www…')}
   ${f('ig', 'Instagram / Facebook', p.ig, '@…')}
   ${f('deal', 'Aktuální akce v plánku', t[5], 'Např. Zimní boty −25 %')}
   ${f('tags', 'Co u vás zákazníci najdou (pro hledání)', p.tags, 'Např. boty, kabelky, nabíječky')}
   <label class="small muted" style="display:flex;flex-direction:column;gap:4px;font-weight:700">Stav obchodu<select class="input" id="me_status">${[['', 'Běžný provoz'], ['new', 'Nově otevřeno'], ['soon', 'Brzy otevíráme'], ['closed', 'Dočasně zavřeno']].map(([k, l]) => `<option value="${k}" ${(p.status || '') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
   ${f('reward', 'Odměna věrnostního klubu', p.reward)}
   <button class="btn primary full" data-a="m3save" data-id="${id}">${ic('check', 18)}Uložit profil</button>
   ${t[1] ? `<button class="btn full" data-a="place" data-id="oc_${id}">${ic('store', 18)}Zobrazit profil</button>` : ''}`);
}
async function m3Save(id){
  const g = k => { const el = document.getElementById('me_' + k); return el ? el.value.trim() : ''; };
  const d = {id:'oc_' + id, mall:'oc', unit:id, edited:true, name:g('name'), mcat:g('mcat'), gcat:g('gcat'), desc:g('desc'), hours:g('hours'), tel:g('tel'), web:g('web').replace(/^https?:\/\//, ''), ig:g('ig'), deal:g('deal'), reward:g('reward'), tags:g('tags'), status:g('status')};
  if (!d.name) return toast('Doplňte název podniku', 'close');
  try { await API.set('places', d.id, d); closeSheet(); toast('Profil uložen, plánek se aktualizuje'); } catch (e) { err(e); }
}
