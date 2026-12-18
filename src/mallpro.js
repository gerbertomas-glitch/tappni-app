/* =================== PROFIL OBCHODNÍHO CENTRA (kategorie Obchodní centrum) ===================
   Záložky: Přehled · Obchody · Mapa · Akce · Služby. Platí pro každý podnik s kind === 'mall'.
   OC Olympia má navíc 3D plánek, nájemce a navigaci (mall3d.js). */
const MALL_DEF = {
  oc: {parkInfo:'Parkoviště přímo u vchodů do centra', parkSectors:['A', 'B', 'C', 'D', 'E'],
    transport:[['car', 'U dálnice D10, jižní okraj Mladé Boleslavi']],
    coupon:{t:'Káva zdarma k nákupu nad 500 Kč ve Food courtu', code:'OLYMPIA'},
    challenge:{n:3, reward:'Káva zdarma'}, rewards:[[50, 'Káva zdarma'], [150, 'Dárkový poukaz 100 Kč'], [400, 'Dárkový poukaz 300 Kč']]},
  wcm: {parkInfo:'Parkování v podzemí (−1, −2), v parkovacím domě (patro 2) a na střeše (patro 3). Z parkovišť jezdí výtahy do obchodů i do food courtu.', parkSectors:['−2', '−1', '2', '3'],
    transport:[['user', 'Metro B Černý Most, pak pár minut pěšky nebo autobusem'], ['car', 'Z Pražského okruhu a dálnice D10, exit Černý Most']],
    coupon:null, challenge:{n:3, reward:'Káva zdarma ve food courtu'}, rewards:[[50, 'Káva zdarma'], [150, 'Dárkový poukaz 100 Kč'], [400, 'Dárkový poukaz 300 Kč']]}
};
const MALL_GEN = {parkInfo:'', parkSectors:['A', 'B', 'C', 'D'], transport:[], coupon:null, challenge:{n:3, reward:'Odměna centra'}, rewards:[[50, 'Odměna centra'], [150, 'Dárkový poukaz 100 Kč']]};
function mallCfg(p){ const c = {...(MALL_DEF[p.id] || MALL_GEN), ...(p.mcfg || {})}; c.transport = (c.transport || []).map(x => typeof x === 'string' ? ['nav', x] : x); if (!(c.parkSectors || []).length) c.parkSectors = ['A']; return c; }
const MST = {new:['Nově otevřeno', 'var(--ok)'], soon:['Brzy otevíráme', 'var(--gold)'], closed:['Dočasně zavřeno', 'var(--muted)']};
// co se v obchodech dá najít (hledání podle zboží, ne jen podle názvu)
const M3GOODS = {food:'potraviny jídlo nákup ovoce zelenina pečivo maso drogerie pití', fashion:'oblečení móda trička kalhoty bunda šaty džíny svetr kabát', shoes:'boty obuv tenisky kozačky sandály',
  electro:'elektro mobil telefon nabíječka sluchátka notebook počítač televize tv tablet kabel', sport:'sport lyže kolo běh fitness outdoor stan batoh', drug:'drogerie kosmetika šampon parfém krém',
  oper:'mobil telefon tarif internet sim nabíječka', kids:'hračky děti lego zvířata krmivo', gastro:'jídlo pizza káva oběd restaurace burger zmrzlina dezert', jewel:'šperky hodinky prsten náušnice dárek',
  beauty:'kadeřnictví střih nehty kosmetika', books:'knihy papírnictví dárek', pharm:'lékárna léky vitamíny zdraví', other:'služby dárky', fun:'kino film zábava fitness posilovna sauna wellness bazén'};
const MPOI = {wc:['WC', 'check'], atm:['Bankomat', 'card'], kids:['Dětský koutek', 'star'], bike:['Stojan na kola', 'nav']};

/* ---- data ---- */
function mallTenants(p){
  if (M3MALL[p.id]) return m3Prep(M3MALL[p.id]).T.filter(t => t[1]).map(t => { const pl = P(p.id + '_' + t[0]) || {}; return {id:p.id + '_' + t[0], fl:t.f, unit:t[0], name:t[1], mcat:t[2], col:M3C[t[2]][1], cat:M3C[t[2]][0], deal:t[5] || '', img:t[6] || pl.img, status:pl.status || '', tags:pl.tags || '', menu:pl.menu, plan:true}; });
  return PL().filter(x => x.mall === p.id && !x.vacant).map(x => ({id:x.id, name:x.name, mcat:x.mcat || 'other', col:'#7B5CFF', cat:x.cat, deal:x.deal || '', img:x.img, status:x.status || '', tags:x.tags || '', menu:x.menu, plan:false}));
}
const mallOpenNow = p => /otevřeno|nonstop/.test(p.week ? weekOpen(p.week) : (p.open || ''));
const mallOpenTxt = p => p.week ? weekOpen(p.week) : (p.open || '');
// odhad obsazenosti podle běžné návštěvnosti (9–20 h); až poběží NFC stojany, nahradí ho skutečná data
const MCROWD = {wd:[20, 25, 32, 42, 48, 44, 42, 52, 68, 78, 62, 38], sa:[35, 52, 70, 86, 95, 90, 84, 78, 68, 54, 40, 25], su:[24, 34, 50, 64, 74, 76, 70, 64, 54, 40, 30, 20]};
function mallCrowd(d = new Date()){
  const day = d.getDay(), arr = day === 6 ? MCROWD.sa : day === 0 ? MCROWD.su : MCROWD.wd, h = d.getHours(), i = h - 9;
  const pct = i >= 0 && i < 12 ? arr[i] : 0, lvl = !pct ? 'Zavřeno' : pct < 40 ? 'Teď je klid' : pct < 70 ? 'Středně plno' : 'Hodně lidí';
  const best = arr.map((v, k) => [v, k + 9]).filter(([, k]) => k > h).sort((a, b) => a[0] - b[0])[0];
  return {pct, lvl, arr, i, tip:pct >= 70 && best ? `Nejméně lidí bude kolem ${best[1]}:00` : ''};
}
function mallPoints(p){
  const pre = p.id + '_', V = (S.visits || []).filter(v => v.status === 'ok' && (v.placeId || '').startsWith(pre));
  const m0 = new Date(); m0.setDate(1); m0.setHours(0, 0, 0, 0);
  const month = new Set(V.filter(v => v.created >= m0.getTime()).map(v => v.placeId));
  const spent = ((S.me.mallSpent || {})[p.id]) || 0;
  return {pts:V.length * 10 - spent, earned:V.length * 10, month:month.size};
}
const huntGet = () => { try { return JSON.parse(localStorage.getItem('tp_hunt') || '[]'); } catch (e) { return []; } };
function huntAdd(at){ try { const h = new Set(huntGet()); h.add(at); localStorage.setItem('tp_hunt', JSON.stringify([...h])); } catch (e) {} }
const dayKey = (d = new Date()) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
function mallLog(mallId, key){ try { API.set('mstats', mallId + '_' + dayKey(), {mall:mallId, day:dayKey(), [key]:API.inc(1), total:API.inc(1)}, true).catch(() => {}); } catch (e) {} }

/* ---- vzhled ---- */
const mAv = t => `<span class="m-av" style="background:${t.col}">${esc((t.name || '?').slice(0, 1))}</span>`;
function mTenRow(t, p){
  const st = MST[t.status];
  return `<div class="m-row"><button class="m-rmain" data-a="place" data-id="${t.id}">${mAv(t)}<span class="tx"><b>${esc(t.name)}</b><span class="small muted">${esc(t.cat)}${t.fl != null && M3MALL[p.id] && M3MALL[p.id].FL.length > 1 ? ' · patro ' + String(t.fl).replace('-', '−') : ''}${st ? ` · <span style="color:${st[1]};font-weight:800">${st[0]}</span>` : !mallOpenNow(p) ? ' · zavřeno' : ''}</span>${t.deal ? `<span class="small" style="color:var(--gold);font-weight:800">${ic('tag', 12)} ${esc(t.deal)}</span>` : ''}</span></button>
    ${t.plan ? `<button class="m-go" data-a="m3go" data-id="${t.unit}" aria-label="Navést k ${esc(t.name)}">${ic('nav', 16)}<span>Navést</span></button>` : ''}</div>`;
}
function vMall(p){
  if (M3MALL[p.id]) m3Use(p.id);
  const tab = S.mtab && S.mtabFor === p.id ? S.mtab : 'prehled', fav = myFavs().has(p.id), T = mallTenants(p), cfg = mallCfg(p);
  const offs = myOffers().filter(o => o.place === p.id || (o.place || '').startsWith(p.id + '_')), deals = T.filter(t => t.deal), E = EVT.filter(e => e.place === p.id);
  const open = mallOpenNow(p), tabs = [['prehled', 'Přehled', 'store'], ['obchody', 'Obchody', 'search'], ['mapa', 'Mapa', 'pin'], ['akce', 'Akce', 'tag'], ['sluzby', 'Služby', 'star']];
  const body = {prehled:mPrehled, obchody:mObchody, mapa:mMapa, akce:mAkce, sluzby:mSluzby}[tab](p, {T, cfg, offs, deals, E, open});
  return `<div class="view nopad">${ptop('')}<div class="hero" style="height:200px">${photo(p.img || 'mall', 'store')}<div class="tr"><button class="round glass favbtn ${fav ? 'on' : ''}" data-a="fav" data-id="${p.id}" aria-label="Oblíbené" style="color:${fav ? 'var(--pink)' : '#fff'}">${ic('heart', 19, fav ? 'fill' : '')}</button></div></div>
   <div><span class="badge ok">${ic('store', 12)}Obchodní centrum</span><h1 style="margin-top:6px">${esc(p.name)}</h1>
    <div class="small muted"><span style="color:${open ? 'var(--ok)' : 'var(--muted)'};font-weight:800">${esc(mallOpenTxt(p) || '')}</span>${p.addr ? ' · ' + esc(p.addr) : ''}</div>
    <div class="m-live"><span><b>${open ? T.filter(t => t.status !== 'closed' && t.status !== 'soon').length : 0}</b> obchodů otevřeno</span><span><b>${deals.length + offs.length}</b> akcí</span><span><b>${E.length}</b> událostí</span></div></div>
   <div class="m-tabs" role="tablist">${tabs.map(([k, l, i]) => `<button role="tab" data-a="mtab" data-id="${k}" aria-selected="${tab === k}">${ic(i, 17)}<span>${l}</span></button>`).join('')}</div>
   ${body}
   <div class="m-admin"><button class="btn ghost3d sm" data-a="mstats" data-id="${p.id}">${ic('chart', 15)}Statistiky a nastavení centra</button>${M3MALL[p.id] ? `<button class="btn ghost3d sm" data-a="m3admin">${ic('edit', 15)}Správa nájemců</button>` : ''}</div>
   <p class="hint">Obsazenost je zatím odhad podle běžné návštěvnosti centra. Jakmile poběží NFC stojany, bude podle skutečných návštěv.</p></div>`;
}
function mCrowdCard(){
  const c = mallCrowd();
  return `<div class="card m-crowd"><div class="between"><b>${ic('user', 16)} ${c.lvl}</b><span class="small muted">obsazenost</span></div>
    <div class="m-bars">${c.arr.map((v, k) => `<i style="height:${Math.max(6, v)}%" class="${k === c.i ? 'on' : ''}" title="${k + 9}:00"></i>`).join('')}</div>
    <div class="between small muted"><span>9:00</span><span>14:00</span><span>20:00</span></div>${c.tip ? `<span class="small" style="color:var(--gold);font-weight:700">${c.tip}</span>` : ''}</div>`;
}
function mLoyalty(p, cfg){
  const L = mallPoints(p), ch = cfg.challenge || {n:3}, done = Math.min(ch.n, L.month);
  return `<div class="card m-loy"><div class="between"><b>${ic('star', 16)} Věrnost v celém centru</b><span class="m-pts">${L.pts} b.</span></div>
    <span class="small muted">Za každou návštěvu obchodu v centru 10 bodů, jedna karta Tappni na všechno.</span>
    <div class="m-ch"><div class="between small"><b>Výzva měsíce: navštivte ${ch.n} různé obchody</b><span>${done} / ${ch.n}</span></div><div class="bar2"><i style="width:${Math.round(done / ch.n * 100)}%"></i></div><span class="small muted">Odměna: ${esc(ch.reward || '')}</span></div>
    <div class="m-rw">${(cfg.rewards || []).map(([n, t]) => `<button class="m-rwb" data-a="mreward" data-id="${p.id}|${n}" ${L.pts < n ? 'disabled' : ''}><b>${n} b.</b><span>${esc(t)}</span></button>`).join('')}</div></div>`;
}
function mPrehled(p, {T, cfg, deals, offs, E}){
  const NEW = T.filter(t => t.status === 'new' || t.status === 'soon'), car = (S.me.park || {}).mall === p.id ? S.me.park : null;
  const qa = [['mtab', 'mapa', 'nav', 'Navigovat'], ['mtab', 'obchody', 'search', 'Obchody'], ['mtab', 'akce', 'tag', 'Akce'], ['mpark', p.id, 'park', car ? 'Moje auto' : 'Kde parkuji']];
  return `<div class="m-qa">${qa.map(([a, id, i, l]) => `<button data-a="${a}" data-id="${id}">${ic(i, 20)}<span>${l}</span></button>`).join('')}</div>
   ${car ? `<button class="card m-car" data-a="mpark" data-id="${p.id}">${ic('park', 20)}<span style="flex:1;text-align:left"><b>Auto: sektor ${esc(car.sector)}</b><span class="small muted" style="display:block">${car.note ? esc(car.note) + ' · ' : ''}zaparkováno ${ago(car.at)}</span></span>${ic('chev', 16)}</button>` : ''}
   ${mCrowdCard()}
   ${mLoyalty(p, cfg)}
   ${deals.length || offs.length ? `<div class="sec"><h2>Akce v obchodech</h2><button class="link" data-a="mtab" data-id="akce">Vše</button></div>
    <div class="hscroll">${offs.slice(0, 3).map(o => { const op = P(o.place) || p; return `<button class="ocard" style="width:200px" data-a="place" data-id="${op.id}">${photo(o.img || op.img, 'tag', '', 'height:104px')}<div class="bd"><span class="small muted">${esc(op.name)}</span><b style="font-size:14px">${esc(o.title)}</b></div></button>`; }).join('')}${deals.slice(0, 8).map(t => `<button class="ocard" style="width:200px" data-a="${t.plan ? 'm3go' : 'place'}" data-id="${t.plan ? t.unit : t.id}">${photo(t.img, 'store', '', 'height:104px')}<div class="bd"><span class="small muted">${esc(t.name)}</span><b style="font-size:14px">${esc(t.deal)}</b>${t.plan ? `<span class="small" style="color:var(--accentT);font-weight:800">${ic('nav', 13)} Dovést k obchodu</span>` : ''}</div></button>`).join('')}</div>` : ''}
   ${E.length ? `<div class="sec"><h2>Události v centru</h2></div><div class="hscroll">${E.map(e => evCard({...e, why:evWhy(e), go:(S.me.goEvents || []).includes(e.id)})).join('')}</div>` : ''}
   ${NEW.length ? `<div class="sec"><h2>Novinky v centru</h2></div><div class="m-list">${NEW.map(t => mTenRow(t, p)).join('')}</div>` : ''}
   ${gbpInfo(p)}`;
}
function mObchody(p, {T}){
  const q = norm((S.mq || '').trim()), cat = S.mcat || 'all', f = S.mfl || {};
  const cats = [...new Set(T.map(t => t.mcat))];
  let L = T.filter(t => cat === 'all' || t.mcat === cat);
  if (q) L = L.filter(t => norm([t.name, t.cat, t.tags, M3GOODS[t.mcat] || ''].join(' ')).includes(q));
  if (f.deal) L = L.filter(t => t.deal); if (f.news) L = L.filter(t => t.status === 'new' || t.status === 'soon'); if (f.open) L = L.filter(t => mallOpenNow(p) && t.status !== 'closed' && t.status !== 'soon');
  if (q) L.sort((a, b) => (norm(b.name).includes(q) - norm(a.name).includes(q)) || a.name.localeCompare(b.name, 'cs')); else L.sort((a, b) => a.name.localeCompare(b.name, 'cs'));
  return `<label class="dsearch">${ic('search', 18)}<input id="mq" value="${esc(S.mq || '')}" placeholder="Obchod nebo zboží – např. boty, nabíječka" autocomplete="off" aria-label="Hledat obchod nebo zboží"></label>
   <div class="chips dflt"><button class="chip sm" data-a="mcat" data-id="all" aria-pressed="${cat === 'all'}">Vše</button>${cats.map(k => `<button class="chip sm" data-a="mcat" data-id="${k}" aria-pressed="${cat === k}"><i class="m-dot" style="background:${(M3C[k] || [, '#7B5CFF'])[1]}"></i>${esc((M3C[k] || [k])[0])}</button>`).join('')}</div>
   <div class="chips dflt">${[['open', 'Otevřeno teď'], ['deal', 'Má akci'], ['news', 'Novinky']].map(([k, l]) => `<button class="chip sm" data-a="mfl" data-id="${k}" aria-pressed="${!!f[k]}">${l}</button>`).join('')}</div>
   <div class="small muted">${L.length} ${L.length === 1 ? 'obchod' : L.length < 5 && L.length ? 'obchody' : 'obchodů'}${q ? ` pro „${esc(S.mq.trim())}“` : ''}</div>
   <div class="m-list" id="mlist">${L.map(t => mTenRow(t, p)).join('') || `<div class="empty">Nic jsme nenašli. Zkuste jiné slovo.</div>`}</div>`;
}
function mMapa(p, {T}){
  if (!M3MALL[p.id]) return `<div class="card" style="text-align:center;align-items:center">${ic('pin', 28)}<b>Plánek centra připravujeme</b><span class="small muted">Jakmile správa centra dodá plánek, přibude navigace k obchodům.</span><button class="btn ghost3d" data-a="route" data-id="${p.id}">${ic('nav', 16)}Trasa do centra</button></div>`;
  const stops = (S.mstops || []).filter(u => m3T(u)), order = mStopOrder(stops);
  return `<div class="m-poi">${Object.keys(MPOI).filter(k => M3POI.some(x => x[0] === k)).map(k => `<button class="chip sm" data-a="mpoi" data-id="${k}">${ic(MPOI[k][1], 14)}${MPOI[k][0]}</button>`).join('')}</div>
   <div><div class="between"><h2>Plánek a navigace</h2><span class="small muted">posun prstem · zoom a otáčení dvěma prsty</span></div><div id="m3slot" class="m3slot"></div></div>
   <div class="card m-stops"><div class="between"><b>${ic('doc', 16)} Nákupní trasa přes více obchodů</b>${stops.length ? `<button class="link" data-a="mstopclr">Vymazat</button>` : ''}</div>
    <span class="small muted">Vyberte obchody a seřadíme je do nejkratší trasy.</span>
    ${order.length ? `<ol class="m-ord">${order.map((u, i) => `<li class="${i < (S.mstopAt || 0) ? 'done' : ''}"><b>${esc(m3Name(m3T(u)))}</b><button class="link" data-a="mstop" data-id="${u}">odebrat</button></li>`).join('')}</ol>
     <button class="btn primary full" data-a="mstopgo">${ic('nav', 17)}${(S.mstopAt || 0) && (S.mstopAt || 0) < order.length ? `Jsem tady – další: ${esc(m3Name(m3T(order[S.mstopAt])))}` : (S.mstopAt || 0) >= order.length ? 'Trasa hotová – začít znovu' : `Začít trasou: ${esc(m3Name(m3T(order[0])))}`}</button>` : ''}
    <label class="dsearch">${ic('search', 17)}<input id="mstq" value="${esc(S.mstq || '')}" placeholder="Přidat obchod do trasy" autocomplete="off" aria-label="Přidat obchod do trasy"></label>
    <div class="wrapchips">${(() => { const qq = norm((S.mstq || '').trim()); const C = T.filter(t => t.plan && !stops.includes(t.unit) && (!qq || norm(t.name + ' ' + t.cat + ' ' + (M3GOODS[t.mcat] || '')).includes(qq))); return C.slice(0, qq ? 12 : 8).map(t => `<button class="chip sm" data-a="mstop" data-id="${t.unit}">+ ${esc(t.name)}</button>`).join('') + (C.length > (qq ? 12 : 8) ? `<span class="small muted" style="align-self:center">a další – napište název</span>` : ''); })()}</div></div>
   <button class="btn ghost3d full" data-a="route" data-id="${p.id}">${ic('nav', 16)}Trasa autem do centra</button>`;
}
// pořadí zastávek: vždy nejbližší další obchod od aktuálního místa
function mStopOrder(ids){
  if (!ids.length) return [];
  const c = u => { const t = m3T(u), r = m3Rect(t); return [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2, t.f]; };
  let at = m3StartPt(M3.start), left = [...ids], out = [];
  while (left.length){ left.sort((a, b) => m3Far(c(a), at) - m3Far(c(b), at)); const n = left.shift(); out.push(n); at = c(n); }
  return S.mstopOrd && S.mstopOrd.join() && S.mstopOrd.length === out.length && S.mstopOrd.every(x => ids.includes(x)) ? S.mstopOrd : (S.mstopOrd = out);
}
function mAkce(p, {T, cfg, offs, deals, E}){
  const f = S.maf || 'all';
  const O = offs.filter(o => f === 'all' || (f === 'today' && o.type === 'flash') || (f === 'club' && o.aud === 'club'));
  return `<div class="chips dflt">${[['all', 'Vše'], ['today', 'Jen dnes'], ['club', 'Pro členy'], ['events', 'Události']].map(([k, l]) => `<button class="chip sm" data-a="maf" data-id="${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div>
   ${cfg.coupon && f === 'all' ? `<div class="card m-coupon"><span class="small" style="font-weight:800;color:var(--gold)">${ic('gift', 14)} Kupón centra</span><b>${esc(cfg.coupon.t)}</b><div class="between"><span class="m-code">${esc(cfg.coupon.code || '')}</span><span class="small muted">ukažte u pokladny</span></div></div>` : ''}
   ${f !== 'events' ? `${O.map(o => { const op = P(o.place) || p; return `<button class="listrow" data-a="place" data-id="${op.id}">${photo(o.img || op.img, 'tag')}<span class="tx"><b>${esc(o.title)}</b><span class="small muted">${esc(op.name)}${o.type === 'flash' ? ' · <span style="color:var(--gold)">jen dnes</span>' : ''}</span></span>${ic('chev', 16)}</button>`; }).join('')}
     ${f === 'all' ? deals.map(t => `<div class="m-row"><button class="m-rmain" data-a="place" data-id="${t.id}">${mAv(t)}<span class="tx"><b>${esc(t.deal)}</b><span class="small muted">${esc(t.name)}</span></span></button>${t.plan ? `<button class="m-go" data-a="m3go" data-id="${t.unit}">${ic('nav', 16)}<span>Navést</span></button>` : ''}</div>`).join('') : ''}
     ${!O.length && (f !== 'all' || !deals.length) ? `<div class="empty">Teď tu nic není. Zkuste jiný filtr.</div>` : ''}` : ''}
   ${(f === 'all' || f === 'events') && E.length ? `<div class="sec"><h2>Kalendář událostí</h2></div><div style="display:flex;flex-direction:column;gap:8px">${E.map(e => { const go = (S.me.goEvents || []).includes(e.id); return `<div class="m-row"><button class="m-rmain" data-a="evopen" data-id="${e.id}">${photo(e.img, 'star')}<span class="tx"><b>${esc(e.t)}</b><span class="small muted">${(d => DN[d.getDay()] + ' ' + d.getDate() + '. ' + (d.getMonth() + 1) + '.')(evDate(e))} · ${esc(e.time || '')} · ${esc(e.price || '')}</span></span></button><button class="m-go" data-a="evgo" data-id="${e.id}" aria-pressed="${go}">${ic(go ? 'check' : 'bell', 16)}<span>${go ? 'Půjdu' : 'Připomenout'}</span></button></div>`; }).join('')}</div>` : ''}`;
}
function mSluzby(p, {T, cfg}){
  const food = T.filter(t => t.mcat === 'gastro'), car = (S.me.park || {}).mall === p.id ? S.me.park : null, hunt = M3MALL[p.id] ? huntGet().filter(k => M3NFC.some(n => n[0] === k)) : [];
  return `<div class="sec"><h2>${ic('food', 18)} Food court</h2></div>
   ${food.length ? `<div class="m-list">${food.map(t => `<div class="m-row"><button class="m-rmain" data-a="place" data-id="${t.id}">${mAv(t)}<span class="tx"><b>${esc(t.name)}</b><span class="small muted">${t.menu ? t.menu.slice(0, 2).map(m => esc(m[0]) + (m[1] ? ' ' + m[1] + ' Kč' : '')).join(' · ') : esc(t.cat)}</span></span></button>${t.menu ? `<button class="m-go" data-a="order" data-id="${t.id}">${ic('bag', 16)}<span>Objednat předem</span></button>` : t.plan ? `<button class="m-go" data-a="m3go" data-id="${t.unit}">${ic('nav', 16)}<span>Navést</span></button>` : ''}</div>`).join('')}</div>` : `<div class="empty">Restaurace zatím správa centra nedoplnila.</div>`}
   <div class="sec"><h2>${ic('park', 18)} Parkování</h2></div>
   <div class="card">${cfg.parkInfo ? `<span>${esc(cfg.parkInfo)}</span>` : ''}
    <button class="btn ${car ? 'ghost3d' : 'primary'} full" data-a="mpark" data-id="${p.id}">${ic('park', 17)}${car ? `Moje auto: sektor ${esc(car.sector)}` : 'Uložit, kde jsem zaparkoval'}</button></div>
   <div class="sec"><h2>${ic('nav', 18)} Jak se k nám dostat</h2></div>
   <div class="card">${(cfg.transport || []).map(([i, t]) => `<div class="row" style="gap:10px">${ic(i, 18)}<span>${esc(t)}</span></div>`).join('')}
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ghost3d sm" data-a="route" data-id="${p.id}">${ic('nav', 15)}Autem</button><button class="btn ghost3d sm" data-a="mtransit" data-id="${p.id}">${ic('user', 15)}MHD a pěšky</button></div></div>
   <div class="sec"><h2>${ic('star', 18)} Pro rodiny</h2></div>
   <div class="card">${M3MALL[p.id] ? `<div class="row" style="gap:8px;flex-wrap:wrap">${Object.keys(MPOI).filter(k => M3POI.some(x => x[0] === k)).map(k => `<button class="btn ghost3d sm" data-a="mpoi" data-id="${k}">${ic(MPOI[k][1], 15)}${MPOI[k][0]}</button>`).join('')}</div>
    ${M3NFC.length ? `<div class="m-ch"><div class="between small"><b>Hledačka pro děti: najděte všechny NFC stojany</b><span>${hunt.length} / ${M3NFC.length}</span></div><div class="bar2"><i style="width:${Math.round(hunt.length / M3NFC.length * 100)}%"></i></div><span class="small muted">Přiložte telefon ke stojanu nebo načtěte jeho QR. Za všechny je odměna v infocentru.</span></div>` : ''}` : `<span class="small muted">Dětské koutky a zábavu doplní správa centra.</span>`}</div>
   <div class="sec"><h2>${ic('mail', 18)} Infocentrum</h2></div>
   <div class="m-qa m-qa3">${[['info', 'mail', 'Napsat dotaz'], ['lost', 'search', 'Ztráty a nálezy'], ['borrow', 'heart', 'Půjčit kočárek / vozík']].map(([k, i, l]) => `<button data-a="mreq" data-id="${p.id}|${k}">${ic(i, 20)}<span>${l}</span></button>`).join('')}</div>
   <button class="card m-car" data-a="voucher" data-id="${p.id}">${ic('gift', 20)}<span style="flex:1;text-align:left"><b>Dárková karta centra</b><span class="small muted" style="display:block">Platí ve všech zapojených obchodech, pošlete ji i blízkým</span></span>${ic('chev', 16)}</button>`;
}

/* ---- listy (sheety) ---- */
function mParkSheet(id){
  const p = P(id), cfg = mallCfg(p), car = (S.me.park || {}).mall === id ? S.me.park : null, k = S.mpk = S.mpk || {sector:car ? car.sector : cfg.parkSectors[0]};
  openSheet(`${sheetHead(car ? 'Moje auto' : 'Kde jsem zaparkoval', esc(p.name))}
   ${car ? `<div class="card" style="background:var(--soft);border-color:transparent"><b style="font-size:20px">Sektor ${esc(car.sector)}</b><span class="small muted">${car.note ? esc(car.note) + ' · ' : ''}zaparkováno ${ago(car.at)}</span></div>
    ${car.ll ? `<button class="btn primary full" data-a="mparkgo" data-id="${id}">${ic('nav', 17)}Navigovat k autu</button>` : `<span class="small muted">Polohu GPS jste neuložili, hledejte sektor ${esc(car.sector)}.</span>`}
    <button class="btn ghost3d full" data-a="mparkdel" data-id="${id}">${ic('check', 17)}Už jsem odjel</button>` : `
   <span class="lb">Sektor parkoviště</span><div class="seg">${cfg.parkSectors.map(s => `<button data-a="mpksec" data-id="${esc(s)}" aria-pressed="${k.sector === s}">${esc(s)}</button>`).join('')}</div>
   <label class="lb" for="mpnote">Poznámka (nepovinné)</label><input id="mpnote" class="input" placeholder="Např. u vchodu k Albertu, 3. řada">
   <label class="row small" style="gap:8px"><input type="checkbox" id="mpgps" checked> Uložit i přesnou polohu (GPS)</label>
   <button class="btn primary full" data-a="mparksave" data-id="${id}">${ic('check', 17)}Uložit</button>`}`);
}
async function mStatsSheet(id){
  const p = P(id), cfg = mallCfg(p);
  openSheet(`${sheetHead('Statistiky centra', esc(p.name))}<div id="mstbox" class="small muted">Načítám…</div>`);
  let D = []; try { D = (await API.getCol('mstats')).filter(d => d.mall === id); } catch (e) {}
  const since = dayKey(new Date(Date.now() - 6 * DAY)), W = D.filter(d => d.day >= since), sum = {};
  W.forEach(d => Object.keys(d).forEach(k => { if (typeof d[k] === 'number' && k !== 'day') sum[k] = (sum[k] || 0) + d[k]; }));
  const top = Object.keys(sum).filter(k => k.startsWith('nav_')).map(k => [k.slice(4), sum[k]]).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const nfc = Object.keys(sum).filter(k => k.startsWith('nfc_')).map(k => [k.slice(4), sum[k]]).sort((a, b) => b[1] - a[1]);
  const bar = (n, max) => `<div class="bar2" style="flex:1"><i style="width:${Math.round(n / Math.max(1, max) * 100)}%"></i></div>`;
  const box = document.getElementById('mstbox'); if (!box) return;
  box.className = ''; box.innerHTML = `<div class="m-kpi"><div><b>${sum.nav_total || top.reduce((a, b) => a + b[1], 0)}</b><span>navigací za 7 dní</span></div><div><b>${nfc.reduce((a, b) => a + b[1], 0)}</b><span>načtení NFC/QR</span></div><div><b>${(S.b && S.b.fans || []).length || '–'}</b><span>fanoušků</span></div></div>
   <h3 style="margin:6px 0 0">Kam lidé nejčastěji navigují</h3><span class="small muted">Report pro nájemce: kolik zákazníků k nim aplikace dovedla.</span>
   ${top.length ? top.map(([u, n]) => `<div class="row small" style="gap:8px"><span style="width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(m3T(u) ? m3Name(m3T(u)) : u)}</span>${bar(n, top[0][1])}<b>${n}</b></div>`).join('') : '<span class="small muted">Zatím žádné navigace.</span>'}
   <h3 style="margin:6px 0 0">Stojany NFC a QR</h3>
   ${nfc.length ? nfc.map(([k, n]) => `<div class="row small" style="gap:8px"><span style="width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(m3StartName(k))}</span>${bar(n, nfc[0][1])}<b>${n}</b></div>`).join('') : '<span class="small muted">Zatím žádná načtení.</span>'}
   <h3 style="margin:6px 0 0">Nastavení centra</h3>
   <label class="lb" for="mcpark">Parkování</label><input id="mcpark" class="input" value="${esc(cfg.parkInfo || '')}">
   <label class="lb" for="mcsec">Sektory parkoviště (oddělte čárkou)</label><input id="mcsec" class="input" value="${esc((cfg.parkSectors || []).join(', '))}">
   <label class="lb" for="mctr">Doprava (každý řádek zvlášť)</label><textarea id="mctr" class="input" rows="2">${esc((cfg.transport || []).map(x => x[1]).join('\n'))}</textarea>
   <label class="lb" for="mccp">Kupón centra</label><input id="mccp" class="input" value="${esc(cfg.coupon ? cfg.coupon.t : '')}" placeholder="Např. Káva zdarma k nákupu nad 500 Kč">
   <label class="lb" for="mccode">Kód kupónu</label><input id="mccode" class="input" value="${esc(cfg.coupon ? cfg.coupon.code || '' : '')}">
   <label class="lb" for="mcch">Odměna za výzvu měsíce</label><input id="mcch" class="input" value="${esc((cfg.challenge || {}).reward || '')}">
   <button class="btn primary full" data-a="mcfgsave" data-id="${id}">${ic('check', 17)}Uložit nastavení</button>
   <button class="btn ghost3d full" data-a="setbiz" data-id="${id}">${ic('send', 17)}Poslat akci návštěvníkům centra</button>`;
}
const MREQ = {info:['Dotaz na infocentrum', 'Na co se chcete zeptat?'], lost:['Ztráty a nálezy', 'Co jste ztratili nebo našli, kdy a kde?'], borrow:['Půjčení kočárku / vozíku', 'Co a kdy potřebujete?']};
function mReqSheet(v){
  const [id, k] = v.split('|'), R = MREQ[k];
  openSheet(`${sheetHead(R[0], esc(P(id).name))}<label class="lb" for="mrq">${R[1]}</label><textarea id="mrq" class="input" rows="3"></textarea><button class="btn primary full" data-a="mreqsend" data-id="${esc(v)}">${ic('send', 17)}Odeslat</button><span class="small muted">Odpověď uvidíte v Aktivitách a ve zvonečku.</span>`);
}

/* ---- akce ---- */
async function mallAction(a, id){
  const uid = S.auth.uid;
  switch (a){
    case 'mtab': S.mtab = id; S.mtabFor = S.stack[S.stack.length - 1]; draw(); window.scrollTo(0, 0); return true;
    case 'mcat': S.mcat = id; draw(true); return true;
    case 'mfl': S.mfl = {...(S.mfl || {}), [id]:!(S.mfl || {})[id]}; draw(true); return true;
    case 'maf': S.maf = id; draw(true); return true;
    case 'mpoi': { const L = M3POI.map((x, i) => ['poi' + i, x]).filter(([, x]) => x[0] === id); if (!L.length) return true;
      const s = m3StartPt(M3.start), f3 = x => [x[1], x[2], x[3] != null ? x[3] : M3FL[0][0]]; L.sort((a, b) => m3Far(f3(a[1]), s) - m3Far(f3(b[1]), s));
      mallGo(L[0][0]); return true; }
    case 'mstop': { const s = new Set(S.mstops || []); s.has(id) ? s.delete(id) : s.add(id); S.mstops = [...s]; S.mstopOrd = null; S.mstopAt = 0; draw(true); return true; }
    case 'mstopclr': S.mstops = []; S.mstopOrd = null; S.mstopAt = 0; draw(true); return true;
    case 'mstopgo': { const o = mStopOrder(S.mstops || []); if (!o.length) return true; let i = S.mstopAt || 0;
      if (i >= o.length){ i = 0; M3.start = 'H'; }
      else if (i > 0){ const t = m3T(o[i - 1]), r = m3Rect(t); M3.custom = m3Snap([(r[0] + r[2]) / 2, (r[1] + r[3]) / 2, t.f]).q; M3.start = 'map'; }
      S.mstopAt = i + 1; draw(true); setTimeout(() => m3Go(o[i]), 60); return true; }
    case 'mpark': S.mpk = null; mParkSheet(id); return true;
    case 'mpksec': S.mpk = {...(S.mpk || {}), sector:id}; mParkSheet(S.stack[S.stack.length - 1] || 'oc'); return true;
    case 'mparksave': { const note = ($('#mpnote')?.value || '').trim(), gps = $('#mpgps')?.checked, sector = (S.mpk || {}).sector || mallCfg(P(id)).parkSectors[0];
      const put = async ll => { const park = {mall:id, sector, note, ll:ll || null, at:now()}; S.me.park = park; await API.upd('users', uid, {park}); closeSheet(); toast('Uloženo: sektor ' + sector, 'park'); draw(true); };
      if (gps && navigator.geolocation) navigator.geolocation.getCurrentPosition(pos => put([+pos.coords.latitude.toFixed(6), +pos.coords.longitude.toFixed(6)]), () => put(null), {enableHighAccuracy:true, timeout:7000});
      else await put(null); return true; }
    case 'mparkdel': S.me.park = null; await API.upd('users', uid, {park:null}); closeSheet(); toast('Šťastnou cestu!', 'check'); draw(true); return true;
    case 'mparkgo': { const c = (S.me.park || {}).ll; if (c) window.open(`https://www.google.com/maps/dir/?api=1&destination=${c[0]},${c[1]}&travelmode=walking`, '_blank'); return true; }
    case 'mtransit': window.open('https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=' + encodeURIComponent(P(id).addr || P(id).name), '_blank'); return true;
    case 'mreward': { const [mid, n] = id.split('|'), p = P(mid), r = (mallCfg(p).rewards || []).find(x => String(x[0]) === n); if (!r || mallPoints(p).pts < +n) return true;
      const ms = {...(S.me.mallSpent || {})}; ms[mid] = (ms[mid] || 0) + +n; S.me.mallSpent = ms;
      await API.upd('users', uid, {mallSpent:ms}); await API.add('bookings', {kind:'reward', uid, userName:S.me.name, code:S.me.code, placeId:mid, what:'Odměna centra: ' + r[1], status:'new', created:now()});
      done('Odměna je vaše', `${esc(r[1])}<br>Vyzvednete ji v infocentru, ukažte kód <b>${esc(S.me.code)}</b>.`); return true; }
    case 'mreq': mReqSheet(id); return true;
    case 'mreqsend': { const [mid, k] = id.split('|'), t = ($('#mrq')?.value || '').trim(); if (!t) return toast('Napište prosím pár slov', 'close'), true;
      await API.add('bookings', {kind:'inquiry', uid, userName:S.me.name, code:S.me.code, placeId:mid, what:MREQ[k][0] + ': ' + t, status:'new', created:now()}); closeSheet(); toast('Odesláno infocentru', 'send'); return true; }
    case 'mstats': mStatsSheet(id); return true;
    case 'mcfgsave': { const v = k => ($('#' + k)?.value || '').trim(), cur = mallCfg(P(id));
      const mcfg = {parkInfo:v('mcpark'), parkSectors:v('mcsec').split(',').map(x => x.trim()).filter(Boolean).slice(0, 12), transport:v('mctr').split('\n').map(x => x.trim()).filter(Boolean).map(x => ['nav', x]),
        coupon:v('mccp') ? {t:v('mccp'), code:v('mccode')} : null, challenge:{...(cur.challenge || {n:3}), reward:v('mcch')}};
      if (!mcfg.parkSectors.length) mcfg.parkSectors = ['A'];
      await API.set('places', id, {mcfg:{...mcfg, transport:mcfg.transport.map(x => x[1])}}, true); closeSheet(); toast('Nastavení centra uloženo', 'check'); return true; }
  }
  return false;
}
// navigace v plánku (obchod nebo místo jako WC) – přepne na záložku Mapa
function mallGo(target){
  if (document.documentElement.classList.contains('sheet-open')) closeSheet();
  const p = S.stack[S.stack.length - 1];
  if (P(p) && P(p).kind === 'mall' && (S.mtab !== 'mapa' || S.mtabFor !== p)){ S.mtab = 'mapa'; S.mtabFor = p; draw(); return setTimeout(() => m3Go(target), 80); }
  m3Go(target);
}
