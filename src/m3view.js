/* =================== Plánek OC – decentní mapa (nahrazuje původní 3D vzhled) ===================
   Tlumený podklad, jedna barva akcentu, štítky obchodů s úrovní detailu, procházení kategorií,
   ovládání jako mapa (1 prst posun, 2 prsty zoom/otáčení), 2D/3D, kompas, světlý/tmavý režim,
   trasa s běžícími šipkami a klikací kroky. Veřejné funkce zůstávají: m3Build, m3Draw3, m3Fly, m3Home,
   m3FitTh, m3FrameRoute, m3Resize, m3Loop, m3Tap. */
const M3ACC = {light:'#4F5BD5', dark:'#8C96FF'};
const M3TH = {
  light:{bg:'#ECEDF3', floor:'#E4E5EE', walk:'#FBFBFE', top:'#FFFFFF', side:'#D9DAE5', edge:'#CDCFDC', dim:'#F1F1F6', food:'#F3EFE8', park:'#DCDEE8', line:'#F6F6FA'},
  dark:{bg:'#0F0B22', floor:'#151030', walk:'#211A45', top:'#2B2356', side:'#1C1640', edge:'#3B3170', dim:'#221C47', food:'#251C3C', park:'#1A1538', line:'#2A2352'}
};
const M3ICO = {food:'M4 10h16M6 10l1 9h10l1-9M9 10V7a3 3 0 0 1 6 0v3', fashion:'M8 4l4 2 4-2 4 4-3 3v9H7v-9L4 8z', shoes:'M3 15h11l3-4h3v6H3zM7 15V9', electro:'M13 3L6 13h6l-1 8 7-10h-6z', sport:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3v18', drug:'M9 3h6v4l2 3v10H7V10l2-3z', oper:'M8 3h8v18H8zM11 18h2', kids:'M12 4l2.5 5 5.5.8-4 3.9.9 5.5L12 16.6 7.1 19.2 8 13.7 4 9.8l5.5-.8z', gastro:'M7 3v8a2 2 0 0 0 4 0V3M9 11v10M16 3c-2 2-2 6 0 8v10', jewel:'M6 4h12l3 5-9 11L3 9z', beauty:'M7 21l5-9M12 12l4-9M9 6l7 3', books:'M4 5h7v15H4zM13 5h7v15h-7z', pharm:'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z', other:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'};
const M3PI = {wc:['WC', 'M8 4a2 2 0 1 0 0 .1M16 4a2 2 0 1 0 0 .1M6 8h4l1 6H9v6H7v-6H5zM14 8h4l2 7h-2v5h-2v-5h-2z'], atm:['Bankomat', 'M3 7h18v10H3zM7 12h.01M12 9v6M10 10.5h3a1.5 1.5 0 0 1 0 3h-2'], kids:['Dětský koutek', 'M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8l5.5-.8z'], bike:['Stojan na kola', 'M6 17a3 3 0 1 0 0-.1M18 17a3 3 0 1 0 0-.1M6 17l4-7h5l3 7M10 10l-1-3H7']};
const m3Svg16 = (d, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const m3Area = t => { const r = m3Rect(t); return (r[2] - r[0]) * (r[3] - r[1]); };
const m3Anchors = () => M3T.filter(t => t[1] && m3OnF(t)).sort((a, b) => m3Area(b) - m3Area(a)).slice(0, 12).map(t => t[0]);
M3.th = M3.th || 'light'; M3.cat = null; M3.is3d = true;
const m3OnF = t => (t.f != null ? t.f : M3FL[0][0]) === M3.fl;
const m3RF = r => (r[4] != null ? r[4] : M3FL[0][0]) === M3.fl;
// obrys celého centra (všechna patra), aby se kamera při přepnutí patra neskákala
function m3Bounds(){ const R = [...M3T.flatMap(t => t[3]), ...M3WALK, ...M3PARK, ...(M3OUT ? [M3OUT] : [])]; return [Math.min(...R.map(r => r[0])), Math.min(...R.map(r => r[1])), Math.max(...R.map(r => r[2])), Math.max(...R.map(r => r[3]))]; }

function m3Build(){
  const T = THREE, host = M3.el.querySelector('#m3cv'); host.innerHTML = '';
  const r = new T.WebGLRenderer({antialias:true}); r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; host.appendChild(r.domElement);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .5, 800);
  sc.add(new T.HemisphereLight('#ffffff', '#6b6b8a', .85));
  const sun = new T.DirectionalLight('#ffffff', .55); sun.position.set(-25, 50, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const Bb = m3Bounds(), hw = Math.max(60, (Bb[2] - Bb[0]) * M3K / 2 + 15), hd = Math.max(40, (Bb[3] - Bb[1]) * M3K / 2 + 15); Object.assign(sun.shadow.camera, {left:-hw, right:hw, top:hd, bottom:-hd}); sc.add(sun);
  M3.three = {r, sc, cam, ctl:{tx:0, tz:0, th:1.35, ph:.62, rad:120}, grp:null, units:{}, labels:[], route:null, chev:[], raf:0, fly:null, sun};
  m3Scene(); m3Controls(r.domElement); m3Resize();
  const h = m3Home(); Object.assign(M3.three.ctl, h);
  m3Draw3(); m3Loop();
}
function m3Scene(){
  const X = M3.three, T = THREE, C = M3TH[M3.th], K = M3K;
  if (X.grp) X.sc.remove(X.grp); X.grp = new T.Group(); X.sc.add(X.grp); X.units = {}; X.sc.background = new T.Color(C.bg);
  M3.el.classList.toggle('m3-dark', M3.th === 'dark');
  const plane = (w, d, c, y) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({color:c, roughness:1})); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; return m; };
  const Bb = m3Bounds(), bx = m3x((Bb[0] + Bb[2]) / 2), bz = m3z((Bb[1] + Bb[3]) / 2), FT = M3T.filter(m3OnF);
  const bg = plane(Math.max(260, (Bb[2] - Bb[0]) * K + 160), Math.max(140, (Bb[3] - Bb[1]) * K + 100), C.bg, -.05); bg.position.x = bx; bg.position.z = bz; X.grp.add(bg);
  const at = (p, r) => { p.position.x = m3x((r[0] + r[2]) / 2); p.position.z = m3z((r[1] + r[3]) / 2); X.grp.add(p); return p; };
  // vícepodlažní centrum: obrys budovy je vidět v každém patře, ať je jasné, kde v centru jste
  if (M3OUT) at(plane((M3OUT[2] - M3OUT[0]) * K, (M3OUT[3] - M3OUT[1]) * K, C.floor, -.01), M3OUT);
  const R = [...FT.flatMap(t => t[3]), ...M3WALK.filter(m3RF)];
  R.forEach(r => at(plane((r[2] - r[0] + 12) * K, (r[3] - r[1] + 12) * K, C.floor, 0), r));
  M3PARK.filter(m3RF).forEach(r => { at(plane((r[2] - r[0]) * K, (r[3] - r[1]) * K, C.park, .01), r);
    const lm = new T.MeshBasicMaterial({color:C.line}), long = r[2] - r[0] >= r[3] - r[1];
    for (let v = (long ? r[0] : r[1]) + 14; v < (long ? r[2] : r[3]) - 6; v += 14){ const l = new T.Mesh(new T.PlaneGeometry(long ? .18 : (r[2] - r[0] - 10) * K, long ? (r[3] - r[1] - 10) * K : .18), lm); l.rotation.x = -Math.PI / 2; l.position.set(long ? m3x(v) : m3x((r[0] + r[2]) / 2), .015, long ? m3z((r[1] + r[3]) / 2) : m3z(v)); X.grp.add(l); } });
  M3WALK.filter(m3RF).forEach(r => { const p = plane((r[2] - r[0]) * K, (r[3] - r[1]) * K, C.walk, .02); p.position.x = m3x((r[0] + r[2]) / 2); p.position.z = m3z((r[1] + r[3]) / 2); X.grp.add(p); });
  const A = m3Anchors();
  FT.forEach(t => {
    const named = !!t[1], h = named ? (A.includes(t[0]) ? 1.15 : .8) : .45, rr = m3Rect(t);
    const mTop = new T.MeshStandardMaterial({color:named ? C.top : C.dim, roughness:.8}), mSide = new T.MeshStandardMaterial({color:C.side, roughness:.9});
    const parts = t[3].map(r => { const w = Math.max(.3, (r[2] - r[0]) * K - .35), d = Math.max(.3, (r[3] - r[1]) * K - .35);
      const b = new T.Mesh(new T.BoxGeometry(w, h, d), [mSide, mSide, mTop, mSide, mSide, mSide]); b.position.set(m3x((r[0] + r[2]) / 2), h / 2, m3z((r[1] + r[3]) / 2)); b.castShadow = b.receiveShadow = true; b.userData.tid = t[0];
      b.add(new T.LineSegments(new T.EdgesGeometry(b.geometry), new T.LineBasicMaterial({color:C.edge}))); X.grp.add(b); return b; });
    t.c = [m3x((rr[0] + rr[2]) / 2), m3z((rr[1] + rr[3]) / 2)]; t.h = h;
    X.units[t[0]] = {t, parts, mTop, h};
  });
  M3.meshes = Object.values(X.units).flatMap(u => u.parts);
  m3Paint(); m3Labels(); if (M3.path) m3RouteMesh();
}
function m3Paint(){
  const X = M3.three; if (!X) return; const C = M3TH[M3.th], acc = new THREE.Color(M3ACC[M3.th]);
  Object.values(X.units).forEach(u => { const t = u.t, on = M3.sel === t[0], inCat = M3.cat && t[2] === M3.cat;
    let top = new THREE.Color(t[1] ? C.top : C.dim);
    if (on) top = new THREE.Color(C.top).lerp(acc, M3.th === 'dark' ? .55 : .35); else if (inCat) top = new THREE.Color(C.top).lerp(acc, M3.th === 'dark' ? .35 : .18);
    u.mTop.color.copy(top);
    u.parts.forEach(b => { const k = on ? 1.4 : inCat ? 1.15 : (M3.cat || M3.sel) && t[1] ? .7 : 1; b.scale.y = k; b.position.y = u.h * k / 2; }); });
}
/* ---- štítky (HTML nad scénou) ---- */
function m3Labels(){
  const X = M3.three, box = M3.el.querySelector('#m3lbl'); box.innerHTML = ''; X.labels = []; const A = m3Anchors();
  M3T.filter(t => t[1] && m3OnF(t)).forEach(t => { const d = document.createElement('button'); d.className = 'm3p' + (A.includes(t[0]) ? ' anc' : ''); d.setAttribute('aria-label', m3Name(t));
    d.innerHTML = `<i>${m3Svg16(M3ICO[t[2]] || M3ICO.other, 12)}</i><span>${esc(t[1])}</span>${t[5] ? '<em>%</em>' : ''}`; d.onclick = () => m3Go(t[0]);
    box.appendChild(d); X.labels.push({d, id:t[0], p:t, pr:(A.includes(t[0]) ? 1e6 : 0) + m3Area(t), y:() => { const u = X.units[t[0]]; return u.h * u.parts[0].scale.y + .2; }, c:[(m3Rect(t)[0] + m3Rect(t)[2]) / 2, (m3Rect(t)[1] + m3Rect(t)[3]) / 2]}); });
  M3PARK.filter(m3RF).forEach(r => { const d = document.createElement('div'); d.className = 'm3pk'; d.innerHTML = '<b>P</b>' + (r[5] ? esc(r[5]) : 'Parkoviště'); box.appendChild(d); X.labels.push({d, pr:2e6, y:() => .1, c:[(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]}); });
  M3POI.forEach((p, i) => { if (!M3PI[p[0]] || (p[3] != null ? p[3] : M3FL[0][0]) !== M3.fl) return; const d = document.createElement('button'); d.className = 'm3poi'; d.setAttribute('aria-label', M3PI[p[0]][0]); d.innerHTML = m3Svg16(M3PI[p[0]][1], 14); d.onclick = () => m3Go('poi' + i); box.appendChild(d); X.labels.push({d, pr:5e6, y:() => .3, c:[p[1], p[2]]}); });
  M3START.filter(([k]) => m3NF(k) === M3.fl).forEach(([k, n]) => { const d = document.createElement('div'); d.className = 'm3ent'; d.innerHTML = `${m3Svg16('M12 19V5M6 11l6-6 6 6', 12)}${esc(n)}`; box.appendChild(d); X.labels.push({d, pr:4e6, y:() => .1, c:M3N[k]}); });
  M3NFC.filter(n => (n[4] != null ? n[4] : M3FL[0][0]) === M3.fl).forEach(n => { const d = document.createElement('div'); d.className = 'm3nfc'; d.title = 'NFC stojan: ' + n[1]; box.appendChild(d); X.labels.push({d, pr:3e6, y:() => .1, c:[n[2], n[3]]}); });
  const you = document.createElement('div'); you.className = 'm3me'; you.innerHTML = '<b></b><span>Jste zde</span>'; box.appendChild(you); X.labels.push({d:you, you:1, pr:9e6, y:() => .1});
  const car = typeof m3Car === 'function' && m3Car(); if (car && car.f === M3.fl){ const d = document.createElement('button'); d.className = 'm3car'; d.innerHTML = `${ic('park', 13)}Vaše auto`; d.onclick = () => m3Go('car'); box.appendChild(d); X.labels.push({d, pr:8.5e6, y:() => .1, c:[(car[3][0][0] + car[3][0][2]) / 2, (car[3][0][1] + car[3][0][3]) / 2]}); }
  X.labels.push(...(X.rlab || []).map(l => (box.appendChild(l.d), l)));
  X.labels.sort((a, b) => b.pr - a.pr);
}
function m3LayoutLabels(){
  const X = M3.three, W = X.r.domElement.clientWidth, H = X.r.domElement.clientHeight, placed = [], zoom = 100 / X.ctl.rad, A = m3Anchors();
  X.labels.forEach(l => {
    const c = l.you ? m3StartPt(M3.start) : l.c, v = new THREE.Vector3(m3x(c[0]), l.y(), m3z(c[1])).project(X.cam), x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
    let show = v.z < 1 && (!l.you || m3StartPt(M3.start)[2] === M3.fl) && x > -40 && x < W + 40 && y > -20 && y < H + 20;
    if (l.id){ const u = l.id === M3.sel || (M3.cat && l.p[2] === M3.cat), full = u || (A.includes(l.id) && zoom > .6) || zoom > 1.5;
      l.d.classList.toggle('dot', !full); l.d.classList.toggle('on', l.id === M3.sel); l.d.classList.toggle('mute', !!(M3.cat && l.p[2] !== M3.cat) || !!(M3.sel && l.id !== M3.sel && !M3.cat)); }
    if (show && !l.you){ const isDot = l.d.classList.contains('dot'); if (!isDot && !l.w){ l.w = l.d.offsetWidth; l.h = l.d.offsetHeight; } const ww = isDot ? 12 : (l.w || 60), hh = isDot ? 12 : (l.h || 22);
      const b = [x - ww / 2, y - hh, x + ww / 2, y]; if (placed.some(q => b[0] < q[2] + 3 && b[2] > q[0] - 3 && b[1] < q[3] + 3 && b[3] > q[1] - 3)) show = l.id === M3.sel; if (show) placed.push(b); }
    l.d.style.display = show ? '' : 'none'; if (show) l.d.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  });
}
/* ---- kamera ---- */
function m3Cam(){
  const X = M3.three, c = X.ctl, t = M3.is3d ? c.ph : .001;
  X.cam.position.set(c.tx + c.rad * Math.sin(t) * Math.sin(c.th), c.rad * Math.cos(t), c.tz + c.rad * Math.sin(t) * Math.cos(c.th));
  X.cam.up.set(0, 1, 0); if (!M3.is3d) X.cam.up.set(-Math.sin(c.th), 0, -Math.cos(c.th)); X.cam.lookAt(c.tx, 0, c.tz);
  const cp = M3.el.querySelector('#m3cmp'); if (cp) cp.style.transform = `rotate(${c.th}rad)`;
}
function m3FitTh(pts, th, ph){
  const X = M3.three; const cv = X ? X.r.domElement : null, asp = cv ? cv.clientWidth / Math.max(1, cv.clientHeight) : 1;
  const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cz = (Math.max(...zs) + Math.min(...zs)) / 2;
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)), r = Math.min(200, Math.max(26, span * (asp < 1 ? 1.45 : 1.15) + 14));
  const t = th == null ? (X ? X.ctl.th : 1.35) : th; return {tx:cx, tz:cz, th:t, ph:ph == null ? .62 : ph, rad:r};
}
function m3Home(){ const B = m3Bounds(), pts = [[m3x(B[0]), m3z(B[1])], [m3x(B[2]), m3z(B[3])]];
  const X = M3.three, asp = X ? X.r.domElement.clientWidth / Math.max(1, X.r.domElement.clientHeight) : 1, wide = B[2] - B[0] >= B[3] - B[1];
  return m3FitTh(pts, asp < 1 ? (wide ? 1.35 : 0) : (wide ? .25 : 1.45), .62); }
function m3Fit(pts){ return m3FitTh(pts); }
function m3FrameRoute(){ const pts = M3.path.pts.filter(p => p[2] === M3.fl).map(p => [m3x(p[0]), m3z(p[1])]); return pts.length ? m3FitTh(pts) : m3Home(); }
function m3Fly(to){ const X = M3.three; if (!X) return; const c = X.ctl, tgt = {...c, ...to}; let dy = tgt.th - c.th; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; tgt.th = c.th + dy;
  X.fly = {from:{...c}, to:tgt, t0:performance.now(), d:800}; m3Loop(); }
/* ---- trasa ---- */
function m3RouteMesh(){
  const X = M3.three, T = THREE; if (X.route){ X.grp.remove(X.route); X.route = null; } X.chev.forEach(c => X.grp.remove(c)); X.chev = [];
  (X.rlab || []).forEach(l => { l.d.remove(); const i = X.labels.indexOf(l); if (i >= 0) X.labels.splice(i, 1); }); X.rlab = [];
  if (!M3.path) return;
  const P = M3.path.pts, runs = []; let cur = [];
  P.forEach((p, i) => { if (i && p[2] !== P[i - 1][2]){ runs.push(cur); cur = []; } cur.push(p); }); runs.push(cur);
  X.route = new T.Group(); X.grp.add(X.route);
  runs.filter(r => r[0][2] === M3.fl).forEach(run => {
    const pts = run.map(p => new T.Vector3(m3x(p[0]), .14, m3z(p[1]))), cv = new T.CurvePath(); for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(pts[i - 1]) > .01) cv.add(new T.LineCurve3(pts[i - 1], pts[i]));
    if (!cv.curves.length) return;
    X.route.add(new T.Mesh(new T.TubeGeometry(cv, 300, .34, 8, false), new T.MeshBasicMaterial({color:M3ACC[M3.th]})));
    const n = Math.max(1, Math.floor(cv.getLength() / 3.2)); for (let i = 0; i < n; i++){ const c = new T.Mesh(new T.ConeGeometry(.22, .5, 3), new T.MeshBasicMaterial({color:'#ffffff'})); c.userData.k = i / n; c.userData.cv = cv; X.grp.add(c); X.chev.push(c); }
  });
  // přestup mezi patry: štítek na eskalátoru/výtahu, klepnutím ukáže další patro
  const box = M3.el.querySelector('#m3lbl');
  for (let i = 1; i < P.length; i++){ const a = P[i - 1], b = P[i]; if (a[2] === b[2]) continue;
    [[a, b[2], 1], [b, a[2], 0]].forEach(([pt, to, dep]) => { if (pt[2] !== M3.fl) return;
      const d = document.createElement('button'); d.className = 'm3x' + (dep ? ' dep' : '');
      d.innerHTML = `${m3Svg16(to > pt[2] ? 'M12 19V5M6 11l6-6 6 6' : 'M12 5v14M6 13l6 6 6-6', 13)}${dep ? `${b[3] === 'lift' ? 'Výtahem' : 'Eskalátorem'} do patra ${esc(String(to).replace('-', '−'))}` : `Sem přijedete z patra ${esc(String(to).replace('-', '−'))}`}`;
      d.onclick = () => m3Floor(to); box.appendChild(d); const l = {d, pr:8e6 + (dep ? 1 : 0), y:() => .2, c:[pt[0], pt[1]], rt:1}; X.rlab.push(l); X.labels.push(l); }); }
  X.labels.sort((a, b) => b.pr - a.pr);
}
// přepnutí patra: jedno patro najednou, s jasným oznámením
function m3Floor(f, quiet){
  if (!m3Multi() || f == null) return; const changed = M3.fl !== f; M3.fl = f;
  if (M3.el){ M3.el.querySelectorAll('#m3lvl [data-fl]').forEach(b => { b.setAttribute('aria-pressed', String(+b.dataset.fl === f)); b.classList.toggle('rt', !!(M3.path && M3.path.fls.includes(+b.dataset.fl))); });
    M3.el.querySelectorAll('.m3-fls [data-fl]').forEach(b => b.classList.toggle('on', +b.dataset.fl === f)); }
  if (!changed) return;
  if (M3.three){ m3Scene(); m3Paint(); if (!quiet) m3Fly(M3.path ? m3FrameRoute() : m3Home()); } else if (M3.svg) m3Svg();
  const o = M3.el && M3.el.querySelector('#m3flr'), L = M3FL.find(l => l[0] === f);
  if (o && L && !quiet){ o.innerHTML = `<div><i>${esc(String(f).replace('-', '−'))}</i><b>${esc(L[1])}</b><span>${esc(L[2])}</span></div>`; o.classList.remove('go'); void o.offsetWidth; o.classList.add('go'); }
}
function m3Draw3(){
  const X = M3.three; if (!X){ if (M3.ok === false && M3.svg) m3Svg(); return; }
  m3Paint(); m3RouteMesh(); m3Floor(M3.fl, true); M3.el.querySelectorAll('.m3cat button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === M3.cat)));
  if (M3.path) m3Fly(m3FrameRoute());
}
function m3Resize(){ const X = M3.three; if (!X) return; const el = X.r.domElement.parentNode, w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; X.r.setSize(w, h); X.cam.aspect = w / h; X.cam.updateProjectionMatrix(); X.labels.forEach(l => l.w = 0); }
function m3Loop(){
  const X = M3.three; if (!X || X.raf) return;
  const tick = now => { X.raf = 0; if (!M3.el || !M3.el.isConnected || document.hidden) return;
    if (X.fly){ const k = Math.min(1, (now - X.fly.t0) / X.fly.d), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; ['tx', 'tz', 'th', 'ph', 'rad'].forEach(p => X.ctl[p] = X.fly.from[p] + (X.fly.to[p] - X.fly.from[p]) * e); if (k >= 1) X.fly = null; }
    m3Cam();
    if (X.chev.length){ const t = now / 1000; X.chev.forEach(m => { const cv = m.userData.cv, k = (m.userData.k + t * .05) % 1, p = cv.getPointAt(k), q = cv.getPointAt(Math.min(1, k + .003)); m.position.set(p.x, .5, p.z); m.lookAt(q.x, .5, q.z); m.rotateX(Math.PI / 2); }); }
    X.r.render(X.sc, X.cam); m3LayoutLabels(); X.raf = requestAnimationFrame(tick); };
  X.raf = requestAnimationFrame(tick);
}
/* ---- ovládání jako běžná mapa ---- */
function m3Controls(el){
  const pts = new Map(); let last = null, moved = 0, g0 = null, t0 = 0;
  el.style.touchAction = 'none';
  const gest = () => { const [a, b] = [...pts.values()]; return {d:Math.hypot(a[0] - b[0], a[1] - b[1]), a:Math.atan2(b[1] - a[1], b[0] - a[0]), y:(a[1] + b[1]) / 2}; };
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; moved = 0; t0 = performance.now(); M3.three.fly = null; if (pts.size === 2) g0 = gest(); });
  el.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const p = [e.clientX, e.clientY]; pts.set(e.pointerId, p); const c = M3.three.ctl;
    if (pts.size === 2){ const g = gest(); c.rad = Math.max(14, Math.min(200, c.rad * g0.d / g.d)); c.th -= g.a - g0.a; if (M3.is3d) c.ph = Math.max(.15, Math.min(1.1, c.ph + (g.y - g0.y) * .004)); g0 = g; moved = 99; return; }
    const dx = p[0] - last[0], dy = p[1] - last[1]; last = p; moved += Math.abs(dx) + Math.abs(dy);
    if (e.shiftKey || e.buttons === 2){ c.th -= dx * .006; if (M3.is3d) c.ph = Math.max(.15, Math.min(1.1, c.ph + dy * .004)); return; }
    const s = c.rad / el.clientHeight * 1.05, co = Math.cos(c.th), si = Math.sin(c.th), fz = M3.is3d ? 1 / Math.max(.45, Math.cos(c.ph)) : 1;
    c.tx -= (dx * co + dy * si * fz) * s; c.tz -= (-dx * si + dy * co * fz) * s; });
  const up = e => { const was = pts.has(e.pointerId); pts.delete(e.pointerId); if (pts.size === 1) last = [...pts.values()][0]; if (was && moved < 7 && !pts.size && performance.now() - t0 < 500) m3Tap(e); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', e => pts.delete(e.pointerId));
  el.addEventListener('wheel', e => { e.preventDefault(); const c = M3.three.ctl; M3.three.fly = null; c.rad = Math.max(14, Math.min(200, c.rad * (1 + e.deltaY * .0012))); }, {passive:false});
  el.addEventListener('contextmenu', e => e.preventDefault());
}
function m3Tap(e){
  const X = M3.three, T = THREE, rc = X.r.domElement.getBoundingClientRect(), v = new T.Vector2((e.clientX - rc.left) / rc.width * 2 - 1, -(e.clientY - rc.top) / rc.height * 2 + 1), ray = new T.Raycaster(); ray.setFromCamera(v, X.cam);
  if (M3.pick){ const g = new T.Vector3(); if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), g)){ const sn = m3Snap([g.x / M3K + M3CX, g.z / M3K + M3CZ, M3.fl]); if (!sn) return; if (m3PickDone(M3.onPick ? [g.x / M3K + M3CX, g.z / M3K + M3CZ, M3.fl] : sn.q)) return; M3.custom = sn.q; m3SetStart('map'); } return; }
  const hit = ray.intersectObjects(M3.meshes)[0];
  if (hit && m3T(hit.object.userData.tid)[1]) m3Go(hit.object.userData.tid);
}
/* ---- ovládací prvky v mapě ---- */
function m3Cats(){ const used = [...new Set(M3T.filter(t => t[1]).map(t => t[2]))].sort((a, b) => M3T.filter(t => t[2] === b).length - M3T.filter(t => t[2] === a).length);
  return [...['wc', 'atm'].filter(k => M3POI.some(p => p[0] === k)).map(k => `<button data-poi="${k}">${m3Svg16(M3PI[k][1], 14)}${M3PI[k][0]}</button>`),
    ...used.map(k => `<button data-c="${k}" aria-pressed="false">${m3Svg16(M3ICO[k] || M3ICO.other, 14)}${esc(M3C[k][0])}</button>`)].join(''); }
function m3WireMap(){
  const el = M3.el;
  el.querySelector('.m3cat').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.poi){ const L = M3POI.map((x, i) => ['poi' + i, x]).filter(([, x]) => x[0] === b.dataset.poi), s = m3StartPt(M3.start), f3 = x => [x[1], x[2], x[3] != null ? x[3] : M3FL[0][0]]; L.sort((a, c) => m3Far(f3(a[1]), s) - m3Far(f3(c[1]), s)); if (L.length) m3Go(L[0][0]); return; }
    M3.cat = M3.cat === b.dataset.c ? null : b.dataset.c; if (M3.cat && M3.sel){ M3.sel = null; M3.path = null; el.querySelector('#m3route').innerHTML = ''; } m3Draw3();
    if (M3.cat){ const L = M3T.filter(t => t[2] === M3.cat).map(t => { const r = m3Route(M3.start, t[0]); return {t, m:r ? r.m : 9999, n:r ? r.fls.length - 1 : 0}; }).sort((a, c) => a.m + a.n * 60 - c.m - c.n * 60);
      el.querySelector('#m3route').innerHTML = `<div class="m3-card"><div class="m3-h"><div><b>${esc(M3C[M3.cat][0])}</b><span>${L.length} ${L.length < 5 ? 'obchody' : 'obchodů'} · seřazeno podle vzdálenosti</span></div></div><div class="m3-cl">${L.map(({t, m}) => `<button data-go="${t[0]}"><b>${esc(t[1])}</b><span>${m3Multi() ? esc(m3FlName(t.f)) + ' · ' : ''}${m} m · ${Math.max(1, Math.round(m / 70))} min${t[5] ? ' · ' + esc(t[5]) : ''}</span></button>`).join('')}</div></div>`; }
    else el.querySelector('#m3route').innerHTML = ''; });
  el.querySelector('#m3route').addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g){ M3.cat = null; m3Go(g.dataset.go); return; } const s = e.target.closest('[data-step]'); if (s && M3.path){ const k = +s.dataset.step, P = M3.path.pts, p = P[Math.min(P.length - 1, k + 1)], pr = P[k]; if (p[2] !== M3.fl) m3Floor(p[2], true);
    el.querySelectorAll('[data-step]').forEach(x => x.classList.toggle('on', x === s)); if (!M3.three) return; const yaw = p[2] === pr[2] && Math.hypot(p[0] - pr[0], p[1] - pr[1]) > 1 ? Math.atan2(-(p[0] - pr[0]), -(p[1] - pr[1])) : M3.three.ctl.th; m3Fly({tx:m3x(p[0]), tz:m3z(p[1]), rad:30, th:yaw, ph:.85}); } });
  const lv = el.querySelector('#m3lvl'); if (lv) lv.addEventListener('click', e => { const b = e.target.closest('[data-fl]'); if (b) m3Floor(+b.dataset.fl); });
  el.querySelector('#m3route').addEventListener('click', e => { const b = e.target.closest('.m3-fls [data-fl]'); if (b) m3Floor(+b.dataset.fl); });
  el.querySelector('#m3d3').addEventListener('click', e => { M3.is3d = !M3.is3d; e.currentTarget.textContent = M3.is3d ? '2D' : '3D'; });
  el.querySelector('#m3nth').addEventListener('click', () => m3Fly({th:0}));
  el.querySelector('#m3thm').addEventListener('click', () => { M3.th = M3.th === 'light' ? 'dark' : 'light'; if (M3.three) m3Scene(); });
}
