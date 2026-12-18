/* =================== Mapa okolí na hlavní stránce =================== */
/* Souřadnice testovacích podniků (Mladá Boleslav) a OC Olympia (Mladá Boleslav) */
const GEO = {bistro:[50.4146,14.9018], dvorek:[50.4136,14.9031], barber:[50.4104,14.9071], lea:[50.4121,14.9082], pneu:[50.4061,14.9252], servis:[50.419,14.9172], hotel:[50.4157,14.8972], fyzio:[50.4171,14.9056], kvetiny:[50.4114,14.9044], boty:[50.4129,14.9106], oc:[50.4072,14.9330]};
const HM = {el:null, map:null, mode:'places', layer:null, sig:'', sel:null, fs:false, ok:null, me:null};
const HMCOL = {Gastro:'#FF7A45', Krása:'#FF5FA2', Auto:'#4FA3FF', Zdraví:'#2FBF83', Ubytování:'#9B6BFF', Obchody:'#F2B53A', Služby:'#22B8C9', 'Nákupní centrum':'#7B5CFF'};
const hmLL = p => GEO[p.id] || p.ll || (p.mall ? GEO[p.mall] || (P(p.mall) || {}).ll || null : null);
const HMC = [50.4125, 14.9080];
function hmItems(){
  const offs = myOffers();
  if (HM.mode === 'offers'){
    const L = offs.map(o => ({o, p:P(o.place)})).filter(x => x.p && hmLL(x.p));
    const md = PL().filter(p => p.mall && p.deal); if (md.length && P('oc')) L.push({p:P('oc'), mallDeals:md});
    return L;
  }
  return PL().filter(p => !p.mall && !p.vacant && hmLL(p)).map(p => ({p, n:offs.filter(o => o.place === p.id).length}));
}
function hmHtml(){
  return `<div class="hm" id="hm"><div class="hm-map" id="hmmap"><div class="hm-load">Načítám mapu…</div></div>
   <div class="hm-seg"><button data-hm="places" aria-pressed="true">${ic('store', 14)}Podniky</button><button data-hm="offers" aria-pressed="false">${ic('tag', 14)}Akce</button></div>
   <div class="hm-tools"><button data-hmt="fs" aria-label="Celá obrazovka">${ic('expand', 17)}</button><button data-hmt="me" aria-label="Moje poloha">${ic('nav', 17)}</button></div>
   <div class="hm-card" id="hmcard" hidden></div></div>`;
}
function hmMount(){
  const slot = document.getElementById('hmslot'); if (!slot) return;
  if (!HM.el){ const w = document.createElement('div'); w.innerHTML = hmHtml(); HM.el = w.firstElementChild; hmWire(); }
  if (HM.fs){ if (HM.el.parentNode !== document.body) document.body.appendChild(HM.el); }
  else if (HM.el.parentNode !== slot) slot.appendChild(HM.el);
  if (HM.ok === null) hmInit(); else if (HM.map){ setTimeout(() => HM.map.invalidateSize(), 0); hmMarkers(); }
}
function hmWire(){
  HM.el.addEventListener('click', e => {
    const m = e.target.closest('[data-hm]'); if (m){ HM.mode = m.dataset.hm; HM.el.querySelectorAll('[data-hm]').forEach(b => b.setAttribute('aria-pressed', b === m)); HM.sel = null; hmCard(); HM.sig = ''; hmMarkers(true); return; }
    const t = e.target.closest('[data-hmt]'); if (t){ if (t.dataset.hmt === 'fs') hmFull(); else hmLocate(); return; }
    if (e.target.closest('[data-a]') && HM.fs) hmFull();
    if (e.target.closest('[data-hmx]')){ HM.sel = null; hmCard(); }
  });
}
function hmFull(){
  HM.fs = !HM.fs; HM.el.classList.toggle('fs', HM.fs); document.body.classList.toggle('m3open', HM.fs);
  HM.el.querySelector('[data-hmt=fs]').innerHTML = ic(HM.fs ? 'close' : 'expand', 17);
  if (HM.fs) document.body.appendChild(HM.el); else { const s = document.getElementById('hmslot'); if (s) s.appendChild(HM.el); }
  setTimeout(() => { if (HM.map){ HM.map.invalidateSize(); hmFit(); } }, 60);
}
function hmLoad(){
  if (window.L) return Promise.resolve();
  return new Promise((ok, no) => {
    const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(c);
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s);
  });
}
function hmInit(){
  HM.ok = false;
  hmLoad().then(() => {
    const host = HM.el.querySelector('#hmmap'); host.innerHTML = '';
    const map = L.map(host, {zoomControl:false, attributionControl:true, tap:true}).setView(HMC, 14);
    const SRC = [['https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', 'Mapa © Esri, HERE, Garmin, © OpenStreetMap'], ['https://tile.openstreetmap.org/{z}/{x}/{y}.png', '© OpenStreetMap']];
    let si = 0, errs = 0; const tl = L.tileLayer(SRC[0][0], {maxZoom:19, maxNativeZoom:19, attribution:SRC[0][1], className:'hm-tiles', referrerPolicy:'strict-origin-when-cross-origin', crossOrigin:false}).addTo(map);
    tl.on('tileerror', () => { if (++errs > 4 && si < SRC.length - 1){ si++; errs = 0; tl.setUrl(SRC[si][0]); map.attributionControl.removeAttribution(SRC[si - 1][1]); map.attributionControl.addAttribution(SRC[si][1]); } });
    map.attributionControl.setPrefix(false);
    map.on('click', () => { HM.sel = null; hmCard(); });
    HM.map = map; HM.ok = true; map.on('moveend', () => { if (HM.total > HM_MAX) hmMarkers(); }); hmMarkers(true); if (!HM.asked){ HM.asked = true; hmLocate(true); }
  }).catch(() => { HM.el.querySelector('#hmmap').innerHTML = mapBox(PL().filter(p => !p.mall)); });
}
function hmPin(x){
  const p = x.p, col = x.o || x.deal ? '#F2B53A' : (myFavs().has(p.id) ? '#FF4F7B' : (HMCOL[p.cat] || '#7B5CFF'));
  const lab = x.o ? (x.o.old ? `−${Math.round((1 - x.o.price / x.o.old) * 100)} %` : `${kc(x.o.price)} Kč`) : x.mallDeals ? `${x.mallDeals.length} akcí` : '';
  const icn = x.o || x.deal || x.mallDeals ? 'tag' : myFavs().has(p.id) ? 'heart' : (p.ic === 'food' ? 'food' : p.ic === 'cut' ? 'cut' : p.ic === 'car' ? 'car' : p.ic === 'bed' ? 'bed' : p.ic === 'med' ? 'med' : p.ic === 'leaf' ? 'leaf' : p.ic === 'wrench' ? 'wrench' : 'store');
  const on = HM.sel && HM.sel.p.id === p.id && (HM.sel.o?.id === x.o?.id);
  return L.divIcon({className:'', iconSize:[40, 48], iconAnchor:[20, 46], html:`<div class="hpin${on ? ' on' : ''}" style="--c:${col}"><i>${ic(icn, 16, myFavs().has(p.id) && !x.o && !x.deal ? 'fill' : '')}</i>${lab ? `<b>${esc(lab.slice(0, 12))}</b>` : x.n ? `<em>${x.n}</em>` : ''}</div>`});
}
const HM_MAX = 120;
const hmNear = (ll, n, L = hmItems()) => L.map(x => [kmBetween(ll, hmLL(x.p)), x]).sort((a, b) => a[0] - b[0]).slice(0, n);
function hmMarkers(fit){
  if (!HM.map) return;
  let items = hmItems(); HM.total = items.length;
  if (items.length > HM_MAX){ const b = HM.map.getBounds().pad(.15), c = HM.map.getCenter(), cl = [c.lat, c.lng]; items = items.filter(x => b.contains(hmLL(x.p)) || (HM.sel && HM.sel.p.id === x.p.id)).map(x => [kmBetween(cl, hmLL(x.p)), x]).sort((a, b) => a[0] - b[0]).slice(0, HM_MAX).map(a => a[1]); }
  const sig = HM.mode + items.map(x => x.p.id + (x.o?.id || '') + (myFavs().has(x.p.id) ? 'f' : '')).join('|') + (HM.sel ? HM.sel.p.id + (HM.sel.o?.id || '') : '');
  if (sig === HM.sig) return; HM.sig = sig;
  if (HM.layer) HM.layer.remove();
  const g = L.layerGroup(); const seen = {};
  items.forEach(x => { let ll = hmLL(x.p).slice(); const k = ll.join(); if (seen[k]){ ll[0] += .00028 * seen[k]; ll[1] += .0004 * seen[k]; } seen[k] = (seen[k] || 0) + 1;
    const m = L.marker(ll, {icon:hmPin(x), riseOnHover:true, zIndexOffset:x.o ? 500 : 0}); m.on('click', e => { L.DomEvent.stopPropagation(e); HM.sel = x; hmCard(); HM.sig = ''; hmMarkers(); HM.map.panTo(ll, {animate:true}); }); g.addLayer(m); });
  HM.layer = g.addTo(HM.map); HM.items = items;
  if (fit) hmFit();
}
function hmFit(){
  const pts = HM.total > HM_MAX ? hmNear(HM.myLL || HMC, 25).map(a => hmLL(a[1].p)) : (HM.items || []).map(x => hmLL(x.p));
  if (pts.length) HM.map.fitBounds(pts, {paddingTopLeft:[40, 72], paddingBottomRight:[40, 36], maxZoom:15}); else HM.map.setView(HMC, 14);
}
function hmCard(){
  const c = HM.el.querySelector('#hmcard'), x = HM.sel; if (!x){ c.hidden = true; return; }
  const p = x.p;
  c.innerHTML = `<button class="hm-x" data-hmx aria-label="Zavřít">${ic('close', 14)}</button>${photo(x.o ? (x.o.img || p.img) : p.img, p.ic)}<div class="hm-tx">
   ${x.o ? `<span class="small" style="color:var(--gold);font-weight:800">${x.o.type === 'flash' ? '⚡ Blesková akce' : x.o.aud !== 'all' ? 'Jen pro vás' : 'Akce'}</span><b>${esc(x.o.title)}</b><span class="small muted">${esc(p.name)} · ${kc(x.o.price)} Kč${x.o.old ? ` <s>${kc(x.o.old)}</s>` : ''}</span>`
     : x.mallDeals ? `<span class="small" style="color:var(--gold);font-weight:800">${x.mallDeals.length} akcí v prodejnách</span><b>${esc(p.name)}</b><span class="small muted">${x.mallDeals.slice(0, 2).map(t => esc(t.name + ': ' + t.deal)).join(' · ')}</span>`
     : `<b>${esc(p.name)}</b><span class="small muted">${[p.sub || p.cat, p.dist, p.open, p.unv ? 'neověřeno' : ''].filter(Boolean).map(esc).join(' · ')}</span>${p.rating ? `<span class="small"><b>${String(p.rating).replace('.', ',')}</b> ${stars(p.rating)}${x.n ? ` · <span style="color:var(--gold);font-weight:800">${x.n} ${x.n === 1 ? 'akce' : 'akce'}</span>` : ''}</span>` : ''}`}</div>
   <button class="btn primary sm" data-a="${x.o ? 'offer' : 'place'}" data-id="${x.o ? x.o.id : p.id}">${x.o ? 'Chci' : 'Otevřít'}</button>`;
  c.hidden = false;
}
function hmLocate(auto){
  if (!navigator.geolocation || !HM.map){ if (!auto) toast('Poloha není v tomto prohlížeči dostupná', 'close'); return; }
  navigator.geolocation.getCurrentPosition(pos => { const ll = [pos.coords.latitude, pos.coords.longitude];
    if (HM.me) HM.me.remove(); HM.me = L.marker(ll, {icon:L.divIcon({className:'', iconSize:[22, 22], iconAnchor:[11, 11], html:'<div class="hme"></div>'}), zIndexOffset:900}).addTo(HM.map);
    HM.myLL = ll; HM.myAt = Date.now(); const near = hmNear(ll, 25), far = !near.length || near[0][0] > 8;
    if (auto && far){ toast('Jste mimo testovací oblasti. Podniky jsou zatím v Mladé Boleslavi a ve Vinoři', 'pin'); return; }
    if (auto){ const pts = near.filter(a => a[0] < 3).map(a => hmLL(a[1].p)).concat([ll]); HM.map.fitBounds(pts, {paddingTopLeft:[40, 72], paddingBottomRight:[40, 36], maxZoom:15}); }
    else HM.map.setView(ll, 15); },
    () => { if (!auto) toast('Povolte poloze přístup: Nastavení → Soukromí → Polohové služby → Safari', 'close'); }, {enableHighAccuracy:true, timeout:10000, maximumAge:60000});
}
