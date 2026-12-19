/* =================== 3D PLÁNEK – OC Olympia Mladá Boleslav =================== */
/* Souřadnice jsou převzaté z 2D plánku centra (px plánku); 1 px ≈ 0,35 m. */
const OLY_PROFILE = {
  name:'OC Olympia Mladá Boleslav', short:'OC Olympia', cat:'Nákupní centrum', kind:'mall', img:'mall', ic:'store',
  addr:'Jičínská 1350/III, 293 01 Mladá Boleslav', dist:'3 km', web:'olympia-mb.cz',
  hours:'Po–Ne 9:00–20:00', open:'otevřeno do 20:00', units:'přes 60 obchodů a služeb',
  desc:'Regionální nákupní centrum na jižním okraji Mladé Boleslavi u D10. Hypermarket Albert, móda, obuv, elektro, sport, drogerie a gastro pod jednou střechou.',
  week:[['Pondělí','9:00–20:00'],['Úterý','9:00–20:00'],['Středa','9:00–20:00'],['Čtvrtek','9:00–20:00'],['Pátek','9:00–20:00'],['Sobota','9:00–20:00'],['Neděle','9:00–20:00']],
  special:[['24. 12.','8:00–12:00'],['25. 12.','zavřeno'],['26. 12.','zavřeno'],['31. 12.','9:00–15:00'],['1. 1.','zavřeno']],
  attrs:[['acc','Bezbariérový přístup'],['wc','WC a bezbariérové WC'],['baby','Přebalovací pult'],['kids','Dětské koutky'],['atm','Bankomat'],['bike','Stojany na kola'],['park','Parkoviště u vchodů']]
};
const M3C = {poi:['Služby centra','#8B95A7'], food:['Potraviny','#2FBF83'], fashion:['Móda','#6F8FF0'], shoes:['Obuv','#9C7BF0'], electro:['Elektro','#E5B53F'], sport:['Sport a outdoor','#F08A4B'], drug:['Drogerie','#EE6A98'], oper:['Operátoři','#3FBFD6'], kids:['Hračky a zvířata','#E9C25A'], gastro:['Restaurace','#EE7458'], other:['Služby a dárky','#8C97B5'], books:['Knihy a papírnictví','#58C1A0'], pharm:['Lékárna a optika','#4FC38A'], jewel:['Šperky a hodinky','#D59BE6'], beauty:['Krása a péče','#F59AC0'], fun:['Zábava a volný čas','#7C8CF0'], vacant:['Nedoplněno','#56617F']};
/* [id, název, kategorie, obdélníky [x1,y1,x2,y2], výška, akce, foto] */
const OLY_T = [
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
const OLY_F = [[599,1455,633,1547],[806,1580,827,1643],[531,1697,557,1716],[505,1636,513,1648]];
/* ---- data center: každé centrum s plánkem má vlastní sadu (Olympia tady, Westfield v mall-wcm.js) ----
   uzly [x, y, patro], hrany [a, b, 'esc'|'lift'] (svislé = eskalátor nebo výtah), chodby a parkoviště [x1, y1, x2, y2, patro],
   místa [druh, x, y, patro], NFC stojany [klíč, název, x, y, patro], patra [číslo, název, co tam je] */
const M3MALL = {};
M3MALL.oc = {prof:OLY_PROFILE, T:OLY_T, F:OLY_F, M:.35, CX:700, CZ:1565,
  WALK:[[503,1546,530,1748],[503,1548,1118,1580],[848,1548,1118,1608],[848,1600,890,1705],[369,1650,503,1661]],
  N:{W:[522,1742], w1:[522,1655], w2:[522,1600], w3:[522,1565], sp:[372,1655], c1:[560,1565], c2:[620,1565], c3:[690,1565], c4:[760,1565], c5:[830,1565], c6:[869,1565], c7:[960,1565], c8:[1040,1565], c9:[1100,1565], E:[1118,1565], pz:[869,1600], H:[869,1702]},
  E:[['W','w1'],['w1','w2'],['w2','w3'],['w1','sp'],['w3','c1'],['c1','c2'],['c2','c3'],['c3','c4'],['c4','c5'],['c5','c6'],['c6','c7'],['c7','c8'],['c8','c9'],['c9','E'],['c6','pz'],['pz','H'],['pz','c7']],
  START:[['H','Hlavní vstup'],['W','Vstup západ'],['E','Vstup východ']],
  /* NFC/QR stojany v centru: [klíč, název, x, y] – odkaz ?p=oc&at=klíč */
  NFC:[['n1','Atrium u Pizzerie Trappola',880,1590],['n2','U Albertu a CCC',520,1578],['n3','U Lindexu a O2',712,1565],['n4','U Reserved a WC',957,1572],['n5','U dětského koutku (Takko)',1098,1572],['n6','U T-Mobile',520,1650]],
  POI:[['wc',497,1400],['wc',957,1468],['atm',955,1600],['kids',943,1584],['kids',1108,1482],['bike',1124,1600],['bike',545,1748]],
  FL:[[1,'Přízemí','Obchody']]};
function m3Prep(m){ if (m.ok) return m; m.ok = true; m.PARK = m.PARK || []; m.OUT = m.OUT || null;
  (m.F || []).forEach((r, i) => m.T.push(['u' + (i + 1), '', 'vacant', [r], 2.3, '', '', m.FL[0][0]]));
  m.T.forEach(t => { t.def = [t[1], t[2], t[5]]; t.f = t[7] != null ? t[7] : m.FL[0][0]; }); return m; }
let M3T, M3WALK, M3N, M3E, M3START, M3NFC, M3POI, M3M, M3CX, M3CZ, M3PARK, M3FL, M3PROF, M3OUT;
const m3Name = t => t[1] || 'Jednotka ' + t[0].slice(1);
const m3NF = k => { const n = M3N[k]; return n && n[2] != null ? n[2] : M3FL[0][0]; };
const m3FlName = f => { const x = M3FL.find(l => l[0] === f); return x ? x[1] : 'patro ' + f; };
const m3Multi = () => M3FL.length > 1;
const m3StartName = k => k === 'map' ? 'Místo vybrané na plánku' : ((M3START.find(s => s[0] === k) || M3NFC.find(s => s[0] === k) || [0, 'Hlavní vstup'])[1]);
const m3StartPt = k => { if (k === 'map' && M3.custom) return [M3.custom[0], M3.custom[1], M3.custom[2] != null ? M3.custom[2] : M3FL[0][0]]; if (M3N[k]) return [M3N[k][0], M3N[k][1], m3NF(k)]; const n = M3NFC.find(s => s[0] === k); return n ? [n[2], n[3], n[4] != null ? n[4] : M3FL[0][0]] : [M3N.H[0], M3N.H[1], m3NF('H')]; };
// vzdálenost pro řazení (jiné patro = daleko)
const m3Far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) + Math.abs((a[2] || 0) - (b[2] || 0)) * 300;
function m3Snap(pt){ const f = pt[2] != null ? pt[2] : (M3.fl != null ? M3.fl : M3FL[0][0]); let b = null; M3E.forEach(([a, c, k]) => { if (k || m3NF(a) !== f || m3NF(c) !== f) return; const A = M3N[a], B = M3N[c], dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy; let u = L ? ((pt[0] - A[0]) * dx + (pt[1] - A[1]) * dy) / L : 0; u = Math.max(0, Math.min(1, u)); const q = [A[0] + dx * u, A[1] + dy * u, f], d = Math.hypot(q[0] - pt[0], q[1] - pt[1]); if (!b || d < b.d) b = {q, d, a, c}; }); return b; }
const M3 = {custom:null, pick:false, start:'H', sel:null, el:null, three:null, ok:null, fs:false, path:null, q:'', mall:null, fl:1};
let M3PC = {};
// přepne plánek na jiné centrum (data, stav i vykreslení)
function m3Use(id){
  const m = M3MALL[id]; if (!m || M3.mall === id) return; m3Prep(m);
  M3T = m.T; M3WALK = m.WALK; M3N = m.N; M3E = m.E; M3START = m.START; M3NFC = m.NFC; M3POI = m.POI; M3M = m.M; M3CX = m.CX; M3CZ = m.CZ; M3PARK = m.PARK; M3FL = m.FL; M3PROF = m.prof; M3OUT = m.OUT;
  const had = !!M3.mall; M3.mall = id; M3PC = {}; Object.assign(M3, {custom:null, pick:false, start:'H', sel:null, path:null, cat:null, fl:m3NF('H')});
  if (had){ if (M3.three){ if (M3.three.raf) cancelAnimationFrame(M3.three.raf); M3.three.r.dispose(); } M3.three = null; M3.ok = null; M3.meshes = []; M3.svg = false;
    if (M3.el){ if (M3.fs){ M3.fs = false; document.body.classList.remove('m3open'); } M3.el.remove(); M3.el = null; } }
}
// místa jako WC nebo bankomat se navigují stejně jako obchody („poi0“ = první bod v M3POI)
function m3Poi(id){ if (!/^poi\d+$/.test(id || '')) return null; if (M3PC[id]) return M3PC[id]; const x = M3POI[+id.slice(3)]; if (!x) return null;
  const t = [id, (typeof MPOI !== 'undefined' && MPOI[x[0]] ? MPOI[x[0]][0] : x[0]), 'poi', [[x[1] - 5, x[2] - 5, x[1] + 5, x[2] + 5]], 1, '', '']; t.f = x[3] != null ? x[3] : M3FL[0][0]; t.c = [m3x(x[1]), m3z(x[2])]; t.h = 1.2; return M3PC[id] = t; }
const m3T = id => M3T.find(t => t[0] === id) || m3Poi(id) || (id === 'car' && typeof m3Car === 'function' ? m3Car() : null);
const m3x = x => (x - M3CX) * 0.1, m3z = y => (y - M3CZ) * 0.1, M3K = .1;

/* ---- trasa ---- */
function m3Rect(t){ const r = t[3]; return [Math.min(...r.map(a => a[0])), Math.min(...r.map(a => a[1])), Math.max(...r.map(a => a[2])), Math.max(...r.map(a => a[3]))]; }
function m3Route(startId, tid){
  const t = m3T(tid); if (!t) return null;
  const tf = t.f != null ? t.f : M3FL[0][0];
  const N = {}, adj = {}, D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), ek = {};
  Object.keys(M3N).forEach(k => N[k] = [M3N[k][0], M3N[k][1], m3NF(k)]);
  const sp = m3StartPt(startId), sn = m3Snap(sp); N.S = sn.q; Object.keys(N).forEach(k => adj[k] = []);
  // svislé přesuny: eskalátor ≈ 70, výtah ≈ 90 + čekání podle počtu pater (v px plánku)
  M3E.forEach(([a, b, k]) => { const d = k ? (k === 'lift' ? 90 : 70) + Math.abs(N[a][2] - N[b][2]) * 12 : D(N[a], N[b]); adj[a].push([b, d]); adj[b].push([a, d]); if (k) ek[a + '|' + b] = ek[b + '|' + a] = k; });
  [sn.a, sn.c].forEach(k => { const d = D(N.S, N[k]); adj.S.push([k, d]); adj[k].push(['S', d]); });
  const dist = {}, prev = {}, Q = new Set(Object.keys(N)); Object.keys(N).forEach(k => dist[k] = Infinity); dist.S = 0;
  while (Q.size){ let u = null; Q.forEach(k => { if (u === null || dist[k] < dist[u]) u = k; }); Q.delete(u); if (dist[u] === Infinity) break; adj[u].forEach(([v, d]) => { if (dist[u] + d < dist[v]){ dist[v] = dist[u] + d; prev[v] = u; } }); }
  // nejbližší bod chodby k jednotce: zkouší všechny obdélníky nájemce (jen chodby v jeho patře)
  let best = null;
  t[3].forEach(r => M3E.forEach(([a, b, k]) => {
    if (k || N[a][2] !== tf || N[b][2] !== tf) return;
    const A = N[a], B = N[b];
    for (let i = 0; i <= 40; i++){ const s = i / 40, p = [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, tf];
      const dp = [Math.max(r[0], Math.min(r[2], p[0])), Math.max(r[1], Math.min(r[3], p[1])), tf], w = D(p, dp);
      const via = Math.min(dist[a] + D(A, p), dist[b] + D(B, p));
      const cost = via + w * 3;
      if (!best || cost < best.cost) best = {cost, p, dp, node:dist[a] + D(A, p) <= dist[b] + D(B, p) ? a : b}; }
  }));
  if (!best) return null;
  const nodes = []; for (let k = best.node; k; k = prev[k]) nodes.unshift(k);
  let pts = nodes.map((k, i) => { const p = N[k].slice(); if (i && ek[nodes[i - 1] + '|' + k]) p[3] = ek[nodes[i - 1] + '|' + k]; return p; });
  pts = pts.filter((p, i) => !(p[3] && pts[i + 1] && pts[i + 1][3])); // výtahem přes víc pater = jeden krok
  if (sn.d > 2) pts.unshift([sp[0], sp[1], sp[2]]); pts.push(best.p, best.dp);
  pts = pts.filter((p, i) => i === 0 || p[2] !== pts[i - 1][2] || D(p, pts[i - 1]) > 1.5);
  // odstraní body v přímce (každé patro zvlášť, přestupy zůstávají)
  const s = []; let run = [];
  const flush = () => { if (!run.length) return; const o = [run[0]]; for (let i = 1; i < run.length - 1; i++){ const a = o[o.length - 1], b = run[i], c = run[i + 1]; const v1 = [b[0] - a[0], b[1] - a[1]], v2 = [c[0] - b[0], c[1] - b[1]]; const ang = Math.abs(Math.atan2(v1[0] * v2[1] - v1[1] * v2[0], v1[0] * v2[0] + v1[1] * v2[1])); if (ang > .45 && D(a, b) > 8) o.push(b); } if (run.length > 1) o.push(run[run.length - 1]); s.push(...o); run = []; };
  pts.forEach((p, i) => { if (i && p[2] !== pts[i - 1][2]) flush(); run.push(p); }); flush();
  let len = 0; for (let i = 1; i < s.length; i++) if (s[i][2] === s[i - 1][2]) len += D(s[i], s[i - 1]);
  return {pts:s, m:Math.round(len * M3M), t, fls:[...new Set(s.map(p => p[2]))]};
}
function m3Steps(R){
  const P = R.pts, out = [], D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const st = m3StartName(M3.start);
  for (let i = 1; i < P.length; i++){
    const b = P[i - 1], c = P[i];
    if (c[2] !== b[2]){ out.push(`Jeďte ${c[3] === 'lift' ? 'výtahem' : 'eskalátorem'} ${c[2] > b[2] ? 'nahoru' : 'dolů'} do patra <b>${String(c[2]).replace('-', '−')}</b>`); continue; }
    const m = Math.max(1, Math.round(D(c, b) * M3M / 5) * 5);
    if (i === 1){ out.push(`Od místa <b>${st}</b> jděte rovně ${m} m`); continue; }
    const a = P[i - 2];
    if (a[2] !== b[2]){ out.push(i === P.length - 1 ? `Po vystoupení dojděte ${m} m k <b>${esc(m3Name(R.t))}</b>` : `Po vystoupení jděte rovně ${m} m`); continue; }
    const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    out.push(i === P.length - 1 ? `<b>${esc(m3Name(R.t))}</b> je po vaší ${cr > 0 ? 'pravé' : 'levé'} ruce` : `Odbočte ${cr > 0 ? 'doprava' : 'doleva'} a pokračujte ${m} m`);
  }
  return out;
}

/* ---- DOM ---- */
function m3StOpts(){ return `<optgroup label="${m3Multi() ? 'Vchody a parkoviště' : 'Vchody'}">${M3START.map(([k, n]) => `<option value="${k}" ${M3.start === k ? 'selected' : ''}>${n}</option>`).join('')}</optgroup>${M3NFC.length ? `<optgroup label="NFC a QR stojany">${M3NFC.map(([k, n]) => `<option value="${k}" ${M3.start === k ? 'selected' : ''}>${n}</option>`).join('')}</optgroup>` : ''}<optgroup label="Jinde">${M3.custom ? `<option value="map" ${M3.start === 'map' ? 'selected' : ''}>Místo vybrané na plánku</option>` : ''}<option value="pick">Vybrat na plánku…</option></optgroup>`; }
// výběr bodu pro jiný účel (např. kde stojí auto) – vrací true, když bod převzal
function m3PickDone(q){ if (!M3.onPick) return false; const f = M3.onPick; M3.onPick = null; M3.pick = false; if (M3.el){ M3.el.querySelector('#m3pick').hidden = true; M3.el.querySelector('#m3pickt').textContent = 'Klepněte na plánek tam, kde stojíte'; } f(q); return true; }
function m3SetStart(k, quiet){
  M3.start = k; M3.pick = false; if (M3.el){ const st = M3.el.querySelector('#m3st'); st.innerHTML = m3StOpts(); st.value = k; M3.el.querySelector('#m3pick').hidden = true; }
  const sf = m3StartPt(k)[2]; if (M3.fl !== sf && !M3.sel) m3Floor(sf, true);
  m3Draw3(); if (M3.sel) m3Select(M3.sel, true); else if (M3.three) m3Fly(m3FitTh([[m3x(m3StartPt(k)[0]), m3z(m3StartPt(k)[1])]].flatMap(p => [[p[0] - 22, p[1] - 14], [p[0] + 22, p[1] + 14]]), 0, .7));
  if (!quiet) toast('Poloha nastavena: ' + m3StartName(k), 'pin');
}
function m3Html(){
  return `<div class="m3" id="m3">
    <div class="m3-stage" id="m3stage">
      <div class="m3-canvas" id="m3cv"><div class="m3-load">Načítám plánek…</div></div><div class="m3lbl" id="m3lbl"></div>
      <div class="m3-top"><div class="m3-search"><span class="m3-si">${ic('search', 17)}</span><input id="m3q" placeholder="Kam chcete jít? Např. Deichmann" autocomplete="off"><button class="m3-x" id="m3clr" aria-label="Smazat" hidden>${ic('close', 15)}</button><div class="m3-ac" id="m3ac" hidden></div></div>
       <div class="m3cat">${m3Cats()}</div></div>
      <div class="m3-tools"><button class="m3-b" id="m3fs" aria-label="Celá obrazovka">${ic('expand', 18)}</button><button class="m3-b" id="m3home" aria-label="Celé centrum">${ic('store', 18)}</button><button class="m3-b" id="m3d3" aria-label="Přepnout 2D a 3D">2D</button><button class="m3-b" id="m3nth" aria-label="Sever nahoru"><svg id="m3cmp" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l4 10h-8z" fill="currentColor"/><path d="M12 22l-4-10h8z" fill="currentColor" opacity=".3"/></svg></button><button class="m3-b" id="m3thm" aria-label="Světlý nebo tmavý režim mapy"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></svg></button></div>
      ${m3Multi() ? `<div class="m3-lvl" id="m3lvl" role="group" aria-label="Patro">${M3FL.map(l => `<button data-fl="${l[0]}" aria-pressed="${l[0] === M3.fl}" aria-label="${esc(l[1])}: ${esc(l[2])}">${esc(String(l[0]).replace('-', '−'))}</button>`).join('')}</div><div class="m3-flr" id="m3flr" aria-live="polite"></div>` : ''}
      <div class="m3-pick" id="m3pick" hidden>${ic('pin', 16)}<span id="m3pickt">Klepněte na plánek tam, kde stojíte</span><button id="m3pickx">Zrušit</button></div>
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
    ac.innerHTML = L.length ? L.map(t => `<button data-m3="${t[0]}"><i style="background:${M3C[t[2]][1]}"></i><b>${esc(m3Name(t))}</b><span>${M3C[t[2]][0]}${m3Multi() ? ' · ' + esc(m3FlName(t.f)) : ''}</span></button>`).join('') : '<div class="m3-none">Nic jsme nenašli</div>'; ac.hidden = false; };
  q.addEventListener('input', list); q.addEventListener('focus', list);
  ac.addEventListener('click', e => { const b = e.target.closest('[data-m3]'); if (!b) return; ac.hidden = true; q.blur(); m3Select(b.dataset.m3); });
  clr.addEventListener('click', () => { q.value = ''; clr.hidden = true; ac.hidden = true; m3Select(null); });
  M3.el.querySelector('#m3st').addEventListener('change', e => { if (e.target.value === 'pick'){ M3.pick = true; M3.el.querySelector('#m3pick').hidden = false; e.target.value = M3.start; if (M3.three) m3Fly(m3Home()); return; } m3SetStart(e.target.value); });
  M3.el.querySelector('#m3pickx').addEventListener('click', () => { M3.pick = false; M3.onPick = null; M3.el.querySelector('#m3pickt').textContent = 'Klepněte na plánek tam, kde stojíte'; M3.el.querySelector('#m3pick').hidden = true; });
  M3.el.querySelector('#m3fs').addEventListener('click', m3Full); m3WireMap();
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
function m3Go(id){ M3.cat = null; const s = document.getElementById('m3slot'); if (s && !M3.fs) s.scrollIntoView({behavior:'smooth', block:'start'}); const q = M3.el && M3.el.querySelector('#m3q'); if (q) { q.value = m3Name(m3T(id)); M3.el.querySelector('#m3clr').hidden = false; } m3Select(id); }
function m3Select(id, again){
  M3.sel = id; const box = M3.el && M3.el.querySelector('#m3route'); if (!box) return;
  if (!id){ M3.path = null; box.innerHTML = ''; m3Draw3(); if (M3.three) m3Fly(m3Home()); return; }
  if (!again && typeof mallLog === 'function') mallLog(M3.mall, 'nav_' + id);
  const R = m3Route(M3.start, id); if (!R){ box.innerHTML = ''; return; } M3.path = R; const t = R.t, min = Math.max(1, Math.round(R.m / 70)) + (R.fls.length - 1);
  if (M3.fl !== R.pts[0][2]) m3Floor(R.pts[0][2], true);
  box.innerHTML = `<div class="m3-card"><div class="m3-h"><div><b>${esc(m3Name(t))}</b><span>${t[1] ? M3C[t[2]][0] : 'Nájemce zatím nedoplněn'}${t[5] ? ' · <em>' + esc(t[5]) + '</em>' : ''}</span></div><div class="m3-dist"><b>${R.m} m</b><span>${min} min chůze</span></div></div>
    ${R.fls.length > 1 ? `<div class="m3-fls">${R.fls.map((f, i) => `${i ? '<span aria-hidden="true">→</span>' : ''}<button data-fl="${f}" class="${f === M3.fl ? 'on' : ''}">${esc(m3FlName(f))}</button>`).join('')}</div>` : m3Multi() ? `<div class="m3-fls"><button data-fl="${t.f}" class="on">${esc(m3FlName(t.f))}</button><span>celá trasa v tomto patře</span></div>` : ''}
    <ol class="m3-steps">${m3Steps(R).map((s, k) => `<li><button data-step="${k}"><span>${s}</span></button></li>`).join('')}</ol><span class="small muted">Klepnutím na krok ho mapa ukáže.</span>
    <div class="row" style="gap:8px"><button class="btn ghost3d sm" data-m3a="again">${ic('repeat', 15)}Přehrát trasu</button>${M3.fs ? '' : `<button class="btn ghost3d sm" data-m3a="full">${ic('expand', 15)}Celá obrazovka</button>`}${t[1] && t[2] !== 'poi' ? `<button class="btn ghost3d sm" data-a="place" data-id="${M3.mall}_${t[0]}">${ic('store', 15)}Profil</button>` : ''}<button class="btn ghost3d sm" data-m3a="end">${ic('close', 15)}Konec</button></div></div>`;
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
/* vzhled a ovládání mapy: m3view.js */
/* ---- 2D záloha, když zařízení neumí 3D ---- */
function m3Svg(){
  M3.ok = false; M3.svg = true; const host = M3.el.querySelector('#m3cv'); const R = M3.path;
  const rr = (r, f, s) => `<rect x="${r[0]}" y="${r[1]}" width="${r[2] - r[0]}" height="${r[3] - r[1]}" rx="2" fill="${f}" stroke="${s}" stroke-width="1"/>`;
  const B = m3Bounds(), fl = M3.fl, onF = t => t.f === fl;
  host.innerHTML = `<svg viewBox="${B[0] - 8} ${B[1] - 8} ${B[2] - B[0] + 16} ${B[3] - B[1] + 16}" class="m3-svg">${rr([B[0] - 4, B[1] - 4, B[2] + 4, B[3] + 4], '#1C1638', '#362B5E')}${M3PARK.filter(w => w[4] === fl).map(w => rr(w, '#2A2350', 'none')).join('')}${M3WALK.filter(w => (w[4] != null ? w[4] : M3FL[0][0]) === fl).map(w => rr(w, '#33295F', 'none')).join('')}
    ${M3T.filter(onF).map(t => `<g data-m3t="${t[0]}" style="cursor:pointer">${t[3].map(r => rr(r, M3C[t[2]][1] + (M3.sel && M3.sel !== t[0] ? '55' : 'cc'), M3C[t[2]][1])).join('')}${t[1] ? `<text x="${(t[3][0][0] + t[3][0][2]) / 2}" y="${(t[3][0][1] + t[3][0][3]) / 2}" fill="#fff" font-size="9" font-weight="800" text-anchor="middle" dominant-baseline="middle">${esc(t[1].split(' ')[0])}</text>` : ''}</g>`).join('')}
    ${R ? `<polyline points="${R.pts.filter(p => p[2] === fl).map(p => p[0] + ',' + p[1]).join(' ')}" fill="none" stroke="#7B5CFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10 7"><animate attributeName="stroke-dashoffset" from="34" to="0" dur=".8s" repeatCount="indefinite"/></polyline>` : ''}
     ${M3NFC.filter(n => (n[4] != null ? n[4] : M3FL[0][0]) === fl).map(n => `<circle cx="${n[2]}" cy="${n[3]}" r="5" fill="#7B5CFF" opacity=".6"/>`).join('')}<circle cx="${m3StartPt(M3.start)[0]}" cy="${m3StartPt(M3.start)[1]}" r="7" fill="#7B5CFF" stroke="#fff" stroke-width="2"/></svg>`;
  host.onclick = e => { const sv = host.querySelector('svg'); if (M3.pick){ const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(sv.getScreenCTM().inverse()); const sq = m3Snap([q.x, q.y, fl]).q; if (m3PickDone(sq)) return; M3.custom = sq; m3SetStart('map'); return; } const g = e.target.closest('[data-m3t]'); if (g) m3Go(g.dataset.m3t); };
}

/* ---- nájemci jako plnohodnotné podniky ---- */
const M3KIND = {gastro:'restaurant'};
const M3IMG = {jewel:'bags', beauty:'beauty', food:'shopfront', fashion:'bags', shoes:'boots', electro:'electro', sport:'boots', drug:'perfume', oper:'electro', kids:'toys', gastro:'lunch', other:'shopfront', books:'books', pharm:'perfume', vacant:'mall'};
const M3MENU = {gastro:[['Pizza Margherita',189],['Polední menu',149],['Tiramisu',89]], food:null, oper:[['Konzultace tarifu zdarma',0]]};
function m3Place(t, mid = M3.mall){
  const m = M3MALL[mid], pr = m.prof, hash = [...t[0]].reduce((a, c) => a + c.charCodeAt(0), 0), short = pr.short || pr.name, fl = m.FL.length > 1 ? ', ' + (m.FL.find(l => l[0] === t.f) || [0, ''])[1] : '';
  return {id:mid + '_' + t[0], mall:mid, unit:t[0], fl:t.f, vacant:!t[1], name:m3Name(t), cat:M3C[t[2]][0], mcat:t[2], kind:M3KIND[t[2]] || 'shop', img:M3IMG[t[2]] || 'shopfront', ic:t[2] === 'gastro' ? 'food' : 'store',
    addr:pr.name + fl, dist:pr.dist, hours:pr.hours, open:pr.open, week:pr.week, special:pr.special,
    rating:t[1] ? +(4.2 + (hash % 7) / 10).toFixed(1) : 0, reviews:t[1] ? 40 + hash * 3 % 900 : 0, of:t[1] ? 8 : 0, reward:'Sleva 200 Kč na nákup',
    desc:t[1] ? `${t[1]} v ${short}${fl}. ${M3C[t[2]][0]}.` : `Jednotka v ${short}, nájemce zatím správa centra nedoplnila.`,
    deal:t[5] || '', menu:t[0] === 'trappola' ? M3MENU.gastro : t[2] === 'gastro' ? null : t[2] in M3MENU ? M3MENU[t[2]] : (t[1] ? [['Dárkový poukaz 500 Kč',500],['Dárkový poukaz 1 000 Kč',1000]] : null)};
}
// nájemci všech center jako plnohodnotné podniky; centra bez vlastního záznamu v databázi doplní z profilu
function m3Apply(){
  Object.keys(M3MALL).forEach(mid => { const m = m3Prep(M3MALL[mid]);
    if (mid !== 'oc') S.places[mid] = {...m.prof, ...(S.places[mid] || {}), id:mid};
    const sig0 = m.T.map(t => t[1] + t[2]).join('|');
    m.T.forEach(t => { const o = S.places[mid + '_' + t[0]] || {}; const own = o.edited ? o : {};
      t[1] = own.name != null ? own.name : t.def[0]; t[2] = own.mcat && M3C[own.mcat] ? own.mcat : t.def[1]; t[5] = own.deal != null ? own.deal : t.def[2];
      const base = m3Place(t, mid); S.places[base.id] = {...base, ...own, name:m3Name(t), cat:M3C[t[2]][0], vacant:!t[1]}; });
    if (mid === M3.mall && m.T.map(t => t[1] + t[2]).join('|') !== sig0 && M3.three) m3Rebuild(); });
}
function m3Rebuild(){ const X = M3.three; if (!X) return; if (X.raf) cancelAnimationFrame(X.raf); X.r.dispose(); M3.three = null; M3.ok = null; M3.meshes = []; if (M3.el && M3.el.isConnected) m3Init(); }
/* otevření z NFC/QR stojanu: ?p=oc&at=n1 */
function m3FromTag(at, mid = 'oc'){
  if (!M3MALL[mid]) return; m3Use(mid);
  if (!(M3N[at] || M3NFC.find(n => n[0] === at))) at = 'H';
  M3.start = at; M3.fl = m3StartPt(at)[2]; S.stack = [mid]; S.mtab = 'mapa'; S.mtabFor = mid; if (typeof mallLog === 'function'){ mallLog(mid, 'nfc_' + at); huntAdd(at); } draw();
  setTimeout(() => { const s = document.getElementById('m3slot'); if (s) s.scrollIntoView({block:'start'}); if (M3.el){ const st = M3.el.querySelector('#m3st'); st.innerHTML = m3StOpts(); st.value = at; } m3Draw3(); if (M3.three) m3Fly(m3Home());
    openSheet(`${sheetHead('Jste v ' + esc(M3PROF.short || M3PROF.name), 'Poloha podle stojanu: ' + esc(m3StartName(at)))}<p class="small muted" style="margin:0">Napište, kam chcete jít, nebo klepněte na obchod v plánku. Navigace povede odsud.</p>${(() => { const D = M3T.filter(t => t[1] && t[5]).slice(0, 3); return D.length ? `<div class="m-nfcdeals"><b class="small" style="color:var(--gold)">${ic('tag', 13)} Právě teď v centru</b>${D.map(t => `<button class="listrow" data-a="m3go" data-id="${t[0]}"><span class="tx"><b>${esc(t[5])}</b><span class="small muted">${esc(t[1])}</span></span>${ic('nav', 16)}</button>`).join('')}</div>` : ''; })()}<button class="btn primary full" data-a="close">${ic('nav', 18)}Kam chci jít</button>`);}, 120);
}

/* ---- správa nájemců (správce centra) ---- */
// id může být „unit“ v otevřeném centru nebo celé id podniku „wcm_kfc“
function m3Unit(id){ const i = (id || '').indexOf('_'); if (i > 0 && M3MALL[id.slice(0, i)]){ m3Use(id.slice(0, i)); return id.slice(i + 1); } return id; }
function m3EditList(){
  const L = M3T.slice().sort((a, b) => !a[1] - !b[1] || m3Name(a).localeCompare(m3Name(b), 'cs', {numeric:true}));
  openSheet(`${sheetHead('Správa nájemců', esc(M3PROF.short || M3PROF.name) + ' · ' + M3T.filter(t => t[1]).length + ' obsazeno z ' + M3T.length)}
   <p class="small muted" style="margin:0">Každý nájemce má vlastní profil jako běžný podnik. Upravit ho může správa centra nebo sám nájemce po převzetí profilu.</p>
   <div style="display:flex;flex-direction:column;gap:6px">${L.map(t => `<button class="listrow" data-a="m3edit" data-id="${t[0]}" style="padding:10px 12px"><span style="width:10px;height:10px;border-radius:50%;background:${M3C[t[2]][1]};flex:none"></span><span class="tx"><b>${esc(m3Name(t))}</b><span class="small muted">${t[1] ? M3C[t[2]][0] : 'Volná nebo nedoplněná jednotka'}</span></span>${ic('edit', 16)}</button>`).join('')}</div>`);
}
function m3Edit(id){
  id = m3Unit(id); const t = m3T(id); if (!t) return; const p = P(M3.mall + '_' + id) || m3Place(t);
  const f = (k, l, v, ph = '', type = 'text') => `<label class="small muted" style="display:flex;flex-direction:column;gap:4px;font-weight:700">${l}<input class="input" id="me_${k}" type="${type}" value="${esc(v || '')}" placeholder="${ph}"></label>`;
  openSheet(`${sheetHead(t[1] ? 'Upravit profil' : 'Doplnit nájemce', esc(M3PROF.short || M3PROF.name) + ' · ' + esc(m3Name(t)) + (m3Multi() ? ' · ' + esc(m3FlName(t.f)) : ''))}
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
   ${t[1] ? `<button class="btn full" data-a="place" data-id="${M3.mall}_${id}">${ic('store', 18)}Zobrazit profil</button>` : ''}`);
}
async function m3Save(id){
  const g = k => { const el = document.getElementById('me_' + k); return el ? el.value.trim() : ''; };
  id = m3Unit(id); const d = {id:M3.mall + '_' + id, mall:M3.mall, unit:id, edited:true, name:g('name'), mcat:g('mcat'), gcat:g('gcat'), desc:g('desc'), hours:g('hours'), tel:g('tel'), web:g('web').replace(/^https?:\/\//, ''), ig:g('ig'), deal:g('deal'), reward:g('reward'), tags:g('tags'), status:g('status')};
  if (!d.name) return toast('Doplňte název podniku', 'close');
  try { await API.set('places', d.id, d); closeSheet(); toast('Profil uložen, plánek se aktualizuje'); } catch (e) { err(e); }
}
m3Use('oc');
