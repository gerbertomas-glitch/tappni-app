/* =================== Plánek OC – decentní mapa (nahrazuje původní 3D vzhled) ===================
   Tlumený podklad, jedna barva akcentu, štítky obchodů s úrovní detailu, procházení kategorií,
   ovládání jako mapa (1 prst posun, 2 prsty zoom/otáčení), 2D/3D, kompas, světlý/tmavý režim,
   trasa s běžícími šipkami a klikací kroky. Veřejné funkce zůstávají: m3Build, m3Draw3, m3Fly, m3Home,
   m3FitTh, m3FrameRoute, m3Resize, m3Loop, m3Tap. */
const M3ACC = {light:'#4F5BD5', dark:'#8C96FF'};
const M3TH = {
  light:{bg:'#ECEDF3', floor:'#E4E5EE', walk:'#FBFBFE', top:'#FFFFFF', side:'#D9DAE5', edge:'#CDCFDC', dim:'#F1F1F6', food:'#F3EFE8'},
  dark:{bg:'#0F0B22', floor:'#151030', walk:'#211A45', top:'#2B2356', side:'#1C1640', edge:'#3B3170', dim:'#221C47', food:'#251C3C'}
};
const M3ICO = {food:'M4 10h16M6 10l1 9h10l1-9M9 10V7a3 3 0 0 1 6 0v3', fashion:'M8 4l4 2 4-2 4 4-3 3v9H7v-9L4 8z', shoes:'M3 15h11l3-4h3v6H3zM7 15V9', electro:'M13 3L6 13h6l-1 8 7-10h-6z', sport:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3v18', drug:'M9 3h6v4l2 3v10H7V10l2-3z', oper:'M8 3h8v18H8zM11 18h2', kids:'M12 4l2.5 5 5.5.8-4 3.9.9 5.5L12 16.6 7.1 19.2 8 13.7 4 9.8l5.5-.8z', gastro:'M7 3v8a2 2 0 0 0 4 0V3M9 11v10M16 3c-2 2-2 6 0 8v10', jewel:'M6 4h12l3 5-9 11L3 9z', beauty:'M7 21l5-9M12 12l4-9M9 6l7 3', books:'M4 5h7v15H4zM13 5h7v15h-7z', pharm:'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z', other:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'};
const M3PI = {wc:['WC', 'M8 4a2 2 0 1 0 0 .1M16 4a2 2 0 1 0 0 .1M6 8h4l1 6H9v6H7v-6H5zM14 8h4l2 7h-2v5h-2v-5h-2z'], atm:['Bankomat', 'M3 7h18v10H3zM7 12h.01M12 9v6M10 10.5h3a1.5 1.5 0 0 1 0 3h-2'], kids:['Dětský koutek', 'M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8l5.5-.8z'], bike:['Stojan na kola', 'M6 17a3 3 0 1 0 0-.1M18 17a3 3 0 1 0 0-.1M6 17l4-7h5l3 7M10 10l-1-3H7']};
const m3Svg16 = (d, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const m3Area = t => { const r = m3Rect(t); return (r[2] - r[0]) * (r[3] - r[1]); };
const m3Anchors = () => M3T.filter(t => t[1]).sort((a, b) => m3Area(b) - m3Area(a)).slice(0, 12).map(t => t[0]);
M3.th = M3.th || 'light'; M3.cat = null; M3.is3d = true;

function m3Build(){
  const T = THREE, host = M3.el.querySelector('#m3cv'); host.innerHTML = '';
  const r = new T.WebGLRenderer({antialias:true}); r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; host.appendChild(r.domElement);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .5, 800);
  sc.add(new T.HemisphereLight('#ffffff', '#6b6b8a', .85));
  const sun = new T.DirectionalLight('#ffffff', .55); sun.position.set(-25, 50, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left:-60, right:60, top:40, bottom:-40}); sc.add(sun);
  M3.three = {r, sc, cam, ctl:{tx:0, tz:0, th:1.35, ph:.62, rad:120}, grp:null, units:{}, labels:[], route:null, chev:[], raf:0, fly:null};
  m3Scene(); m3Controls(r.domElement); m3Resize();
  const h = m3Home(); Object.assign(M3.three.ctl, h);
  m3Draw3(); m3Loop();
}
function m3Scene(){
  const X = M3.three, T = THREE, C = M3TH[M3.th], K = M3K;
  if (X.grp) X.sc.remove(X.grp); X.grp = new T.Group(); X.sc.add(X.grp); X.units = {}; X.sc.background = new T.Color(C.bg);
  M3.el.classList.toggle('m3-dark', M3.th === 'dark');
  const plane = (w, d, c, y) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({color:c, roughness:1})); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; return m; };
  X.grp.add(plane(260, 140, C.bg, -.05));
  const R = [...M3T.flatMap(t => t[3]), ...M3WALK];
  R.forEach(r => { const p = plane((r[2] - r[0] + 12) * K, (r[3] - r[1] + 12) * K, C.floor, 0); p.position.x = m3x((r[0] + r[2]) / 2); p.position.z = m3z((r[1] + r[3]) / 2); X.grp.add(p); });
  M3WALK.forEach(r => { const p = plane((r[2] - r[0]) * K, (r[3] - r[1]) * K, C.walk, .02); p.position.x = m3x((r[0] + r[2]) / 2); p.position.z = m3z((r[1] + r[3]) / 2); X.grp.add(p); });
  const A = m3Anchors();
  M3T.forEach(t => {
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
  M3T.filter(t => t[1]).forEach(t => { const d = document.createElement('button'); d.className = 'm3p' + (A.includes(t[0]) ? ' anc' : ''); d.setAttribute('aria-label', m3Name(t));
    d.innerHTML = `<i>${m3Svg16(M3ICO[t[2]] || M3ICO.other, 12)}</i><span>${esc(t[1])}</span>${t[5] ? '<em>%</em>' : ''}`; d.onclick = () => m3Go(t[0]);
    box.appendChild(d); X.labels.push({d, id:t[0], p:t, pr:(A.includes(t[0]) ? 1e6 : 0) + m3Area(t), y:() => { const u = X.units[t[0]]; return u.h * u.parts[0].scale.y + .2; }, c:[(m3Rect(t)[0] + m3Rect(t)[2]) / 2, (m3Rect(t)[1] + m3Rect(t)[3]) / 2]}); });
  M3POI.forEach((p, i) => { if (!M3PI[p[0]]) return; const d = document.createElement('button'); d.className = 'm3poi'; d.setAttribute('aria-label', M3PI[p[0]][0]); d.innerHTML = m3Svg16(M3PI[p[0]][1], 14); d.onclick = () => m3Go('poi' + i); box.appendChild(d); X.labels.push({d, pr:5e6, y:() => .3, c:[p[1], p[2]]}); });
  M3START.forEach(([k, n]) => { const d = document.createElement('div'); d.className = 'm3ent'; d.innerHTML = `${m3Svg16('M12 19V5M6 11l6-6 6 6', 12)}${esc(n)}`; box.appendChild(d); X.labels.push({d, pr:4e6, y:() => .1, c:M3N[k]}); });
  M3NFC.forEach(n => { const d = document.createElement('div'); d.className = 'm3nfc'; d.title = 'NFC stojan: ' + n[1]; box.appendChild(d); X.labels.push({d, pr:3e6, y:() => .1, c:[n[2], n[3]]}); });
  const you = document.createElement('div'); you.className = 'm3me'; you.innerHTML = '<b></b><span>Jste zde</span>'; box.appendChild(you); X.labels.push({d:you, you:1, pr:9e6, y:() => .1});
  X.labels.sort((a, b) => b.pr - a.pr);
}
function m3LayoutLabels(){
  const X = M3.three, W = X.r.domElement.clientWidth, H = X.r.domElement.clientHeight, placed = [], zoom = 100 / X.ctl.rad, A = m3Anchors();
  X.labels.forEach(l => {
    const c = l.you ? m3StartPt(M3.start) : l.c, v = new THREE.Vector3(m3x(c[0]), l.y(), m3z(c[1])).project(X.cam), x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
    let show = v.z < 1 && x > -40 && x < W + 40 && y > -20 && y < H + 20;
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
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)), r = Math.min(170, Math.max(26, span * (asp < 1 ? 1.45 : 1.15) + 14));
  const t = th == null ? (X ? X.ctl.th : 1.35) : th; return {tx:cx, tz:cz, th:t, ph:ph == null ? .62 : ph, rad:r};
}
function m3Home(){ const R = [...M3T.flatMap(t => t[3]), ...M3WALK], pts = [[m3x(Math.min(...R.map(r => r[0]))), m3z(Math.min(...R.map(r => r[1])))], [m3x(Math.max(...R.map(r => r[2]))), m3z(Math.max(...R.map(r => r[3])))]];
  const X = M3.three, asp = X ? X.r.domElement.clientWidth / Math.max(1, X.r.domElement.clientHeight) : 1; return m3FitTh(pts, asp < 1 ? 1.35 : .25, .62); }
function m3Fit(pts){ return m3FitTh(pts); }
function m3FrameRoute(){ const pts = M3.path.pts.map(p => [m3x(p[0]), m3z(p[1])]); return m3FitTh(pts); }
function m3Fly(to){ const X = M3.three; if (!X) return; const c = X.ctl, tgt = {...c, ...to}; let dy = tgt.th - c.th; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; tgt.th = c.th + dy;
  X.fly = {from:{...c}, to:tgt, t0:performance.now(), d:800}; m3Loop(); }
/* ---- trasa ---- */
function m3RouteMesh(){
  const X = M3.three, T = THREE; if (X.route){ X.grp.remove(X.route); X.route = null; } X.chev.forEach(c => X.grp.remove(c)); X.chev = [];
  if (!M3.path) return;
  const pts = M3.path.pts.map(p => new T.Vector3(m3x(p[0]), .14, m3z(p[1]))), cv = new T.CurvePath(); for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(pts[i - 1]) > .01) cv.add(new T.LineCurve3(pts[i - 1], pts[i]));
  if (!cv.curves.length) return;
  X.route = new T.Mesh(new T.TubeGeometry(cv, 300, .34, 8, false), new T.MeshBasicMaterial({color:M3ACC[M3.th]})); X.route.userData.cv = cv; X.grp.add(X.route);
  const n = Math.floor(cv.getLength() / 3.2); for (let i = 0; i < n; i++){ const c = new T.Mesh(new T.ConeGeometry(.22, .5, 3), new T.MeshBasicMaterial({color:'#ffffff'})); c.userData.k = i / n; X.grp.add(c); X.chev.push(c); }
}
function m3Draw3(){
  const X = M3.three; if (!X){ if (M3.ok === false && M3.svg) m3Svg(); return; }
  m3Paint(); m3RouteMesh(); M3.el.querySelectorAll('.m3cat button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === M3.cat)));
  if (M3.path) m3Fly(m3FrameRoute());
}
function m3Resize(){ const X = M3.three; if (!X) return; const el = X.r.domElement.parentNode, w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; X.r.setSize(w, h); X.cam.aspect = w / h; X.cam.updateProjectionMatrix(); X.labels.forEach(l => l.w = 0); }
function m3Loop(){
  const X = M3.three; if (!X || X.raf) return;
  const tick = now => { X.raf = 0; if (!M3.el || !M3.el.isConnected || document.hidden) return;
    if (X.fly){ const k = Math.min(1, (now - X.fly.t0) / X.fly.d), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; ['tx', 'tz', 'th', 'ph', 'rad'].forEach(p => X.ctl[p] = X.fly.from[p] + (X.fly.to[p] - X.fly.from[p]) * e); if (k >= 1) X.fly = null; }
    m3Cam();
    if (X.route){ const cv = X.route.userData.cv, t = now / 1000; X.chev.forEach(m => { const k = (m.userData.k + t * .05) % 1, p = cv.getPointAt(k), q = cv.getPointAt(Math.min(1, k + .003)); m.position.set(p.x, .5, p.z); m.lookAt(q.x, .5, q.z); m.rotateX(Math.PI / 2); }); }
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
    if (pts.size === 2){ const g = gest(); c.rad = Math.max(14, Math.min(170, c.rad * g0.d / g.d)); c.th -= g.a - g0.a; if (M3.is3d) c.ph = Math.max(.15, Math.min(1.1, c.ph + (g.y - g0.y) * .004)); g0 = g; moved = 99; return; }
    const dx = p[0] - last[0], dy = p[1] - last[1]; last = p; moved += Math.abs(dx) + Math.abs(dy);
    if (e.shiftKey || e.buttons === 2){ c.th -= dx * .006; if (M3.is3d) c.ph = Math.max(.15, Math.min(1.1, c.ph + dy * .004)); return; }
    const s = c.rad / el.clientHeight * 1.05, co = Math.cos(c.th), si = Math.sin(c.th), fz = M3.is3d ? 1 / Math.max(.45, Math.cos(c.ph)) : 1;
    c.tx -= (dx * co + dy * si * fz) * s; c.tz -= (-dx * si + dy * co * fz) * s; });
  const up = e => { const was = pts.has(e.pointerId); pts.delete(e.pointerId); if (pts.size === 1) last = [...pts.values()][0]; if (was && moved < 7 && !pts.size && performance.now() - t0 < 500) m3Tap(e); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', e => pts.delete(e.pointerId));
  el.addEventListener('wheel', e => { e.preventDefault(); const c = M3.three.ctl; M3.three.fly = null; c.rad = Math.max(14, Math.min(170, c.rad * (1 + e.deltaY * .0012))); }, {passive:false});
  el.addEventListener('contextmenu', e => e.preventDefault());
}
function m3Tap(e){
  const X = M3.three, T = THREE, rc = X.r.domElement.getBoundingClientRect(), v = new T.Vector2((e.clientX - rc.left) / rc.width * 2 - 1, -(e.clientY - rc.top) / rc.height * 2 + 1), ray = new T.Raycaster(); ray.setFromCamera(v, X.cam);
  if (M3.pick){ const g = new T.Vector3(); if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), g)){ const sn = m3Snap([g.x / M3K + M3CX, g.z / M3K + M3CZ]); M3.custom = sn.q; m3SetStart('map'); } return; }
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
    if (b.dataset.poi){ const L = M3POI.map((x, i) => ['poi' + i, x]).filter(([, x]) => x[0] === b.dataset.poi), s = m3StartPt(M3.start); L.sort((a, c) => Math.hypot(a[1][1] - s[0], a[1][2] - s[1]) - Math.hypot(c[1][1] - s[0], c[1][2] - s[1])); if (L.length) m3Go(L[0][0]); return; }
    M3.cat = M3.cat === b.dataset.c ? null : b.dataset.c; if (M3.cat && M3.sel){ M3.sel = null; M3.path = null; el.querySelector('#m3route').innerHTML = ''; } m3Draw3();
    if (M3.cat){ const L = M3T.filter(t => t[2] === M3.cat).map(t => ({t, m:m3Route(M3.start, t[0]).m})).sort((a, c) => a.m - c.m);
      el.querySelector('#m3route').innerHTML = `<div class="m3-card"><div class="m3-h"><div><b>${esc(M3C[M3.cat][0])}</b><span>${L.length} ${L.length < 5 ? 'obchody' : 'obchodů'} · seřazeno podle vzdálenosti</span></div></div><div class="m3-cl">${L.map(({t, m}) => `<button data-go="${t[0]}"><b>${esc(t[1])}</b><span>${m} m · ${Math.max(1, Math.round(m / 70))} min${t[5] ? ' · ' + esc(t[5]) : ''}</span></button>`).join('')}</div></div>`; }
    else el.querySelector('#m3route').innerHTML = ''; });
  el.querySelector('#m3route').addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g){ M3.cat = null; m3Go(g.dataset.go); return; } const s = e.target.closest('[data-step]'); if (s && M3.path){ const k = +s.dataset.step, P = M3.path.pts, p = P[Math.min(P.length - 1, k + 1)], pr = P[k];
    el.querySelectorAll('[data-step]').forEach(x => x.classList.toggle('on', x === s)); const yaw = Math.hypot(p[0] - pr[0], p[1] - pr[1]) > 1 ? Math.atan2(-(p[0] - pr[0]), -(p[1] - pr[1])) : M3.three.ctl.th; m3Fly({tx:m3x(p[0]), tz:m3z(p[1]), rad:30, th:yaw, ph:.85}); } });
  el.querySelector('#m3d3').addEventListener('click', e => { M3.is3d = !M3.is3d; e.currentTarget.textContent = M3.is3d ? '2D' : '3D'; });
  el.querySelector('#m3nth').addEventListener('click', () => m3Fly({th:0}));
  el.querySelector('#m3thm').addEventListener('click', () => { M3.th = M3.th === 'light' ? 'dark' : 'light'; if (M3.three) m3Scene(); });
}
