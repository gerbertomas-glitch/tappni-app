/* ================= TAPPNI · TESTOVACÍ VERZE (živá data) ================= */
const S = {auth:null, me:null, places:{}, offers:[], stamps:{}, bookings:[], visits:[], mode:'user', tab:'home', stack:[], cat:'Vše', chat:[],
  biz:null, b:{visits:[], bookings:[], stamps:[], fans:[]}, subs:[], bsubs:[], seeded:false, watch:null, pendingPlace:null};
try { S.mode = localStorage.getItem('tp_mode') || 'user'; S.biz = localStorage.getItem('tp_biz') || null; } catch (e) {}
const save = () => { try { localStorage.setItem('tp_mode', S.mode); localStorage.setItem('tp_biz', S.biz || ''); } catch (e) {} };
const P = id => S.places[id];
let _plK = null, _plN = 0, _plV = [];
const PL = () => { const n = Object.keys(S.places).length; if (_plK !== S.places || _plN !== n){ _plK = S.places; _plN = n; const ix = Object.fromEntries(SEED_PLACES.map((x, i) => [x.id, i])); _plV = Object.values(S.places).sort((a, b) => (ix[a.id] ?? -1) - (ix[b.id] ?? -1)); } return _plV; };
const now = () => Date.now();
const DAY = 864e5;
const first = n => (n || '').trim().split(' ')[0];
const initials = n => (n || '?').split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
const ago = t => { const m = Math.round((now() - t) / 6e4); return m < 1 ? 'právě teď' : m < 60 ? `před ${m} min` : m < 1440 ? `před ${Math.round(m / 60)} h` : `před ${Math.round(m / 1440)} dny`; };
const fmtD = t => { const d = new Date(t); return `${DN[d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}.`; };
const err = e => { console.error(e); S.lastErr = (e.code || '') + ' ' + (e.message || e); toast('Chyba: ' + (e.code === 'timeout' ? e.message : (e.code || e.message || e)), 'close'); if (!S.me || !Object.keys(S.places).length) draw(); };
const stars = r => `<span class="stars">${'★'.repeat(Math.round(r || 0))}</span>`;
const STAT = {new:['Čeká na potvrzení','wait'], ok:['Potvrzeno','ok'], prep:['Připravuje se','plus'], done:['Hotovo','ok'], deny:['Zamítnuto',''], pending:['Čeká na potvrzení','wait'], cancel:['Zrušeno zákazníkem','']};

/* ---------- přihlášení ---------- */
let authMode = 'welcome', authType = 'user';
const icoOk = v => { if (!/^\d{8}$/.test(v)) return false; let s = 0; for (let i = 0; i < 7; i++) s += +v[i] * (8 - i); const c = (11 - s % 11) % 10; return c === +v[7]; };
const KINDS = [['restaurant','Restaurace / kavárna','Gastro','food','bistro'],['service','Služby (kadeřník, servis…)','Služby','cut','barber'],['shop','Obchod','Obchody','store','perfume'],['stay','Ubytování','Ubytování','bed','hotel'],['mall','Obchodní centrum','Nákupní centra','store','mall']];
const LOGO_P = 'M73.91 47.91A24 24 0 1 1 47.91 26.09';
const markSvg = (n = 28, ring = '#fff', dot = '#7B5CFF') => `<svg class="tmark" viewBox="0 0 100 100" width="${n}" height="${n}" aria-hidden="true" style="flex:none;display:block"><path d="${LOGO_P}" fill="none" stroke="${ring}" stroke-width="11" stroke-linecap="round"/><circle cx="65.43" cy="31.62" r="6.8" fill="${dot}"/></svg>`;
const keyLogo = (n = 36) => `<span class="tlogo" style="width:${n}px;height:${n}px;border-radius:${Math.round(n * .27)}px">${markSvg(Math.round(n * .92), '#fff', '#fff')}</span>`;
const key3d = (i, col, n = 52) => `<span class="ikey" style="width:${n}px;height:${n}px;--c:${col}">${ic(i, Math.round(n * .46))}</span>`;
const afield = (id, label, ph, icon, o = {}) => `<label for="${id}" style="display:flex;flex-direction:column;gap:6px;${o.row ? 'flex:1 1 0' : 'width:100%'};min-width:0"><span style="font:700 12.5px/1 Manrope,sans-serif;color:var(--muted)">${label}</span><span style="display:flex;align-items:center;gap:10px;height:50px;padding:0 14px;border-radius:14px;background:var(--card);border:1px solid var(--line);color:var(--muted)">${icon ? ic(icon, 18) : ''}<input id="${id}" type="${o.type || 'text'}" ${o.mode ? `inputmode="${o.mode}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''} autocomplete="${o.ac || 'off'}" placeholder="${ph}" value="${o.v || ''}" style="border:0;outline:0;background:transparent;font:700 15.5px Manrope,sans-serif;color:var(--text);width:100%;min-width:0;padding:0"></span></label>`;
const backBtn = to => `<button type="button" class="round" data-a="am" data-id="${to}" aria-label="Zpět">${ic('back')}</button>`;
const backRow = (to, t) => `<div class="row" style="gap:12px">${backBtn(to)}<b style="font-size:17px">${t}</b></div>`;
const wordmark = (n = 34) => `<div class="row" style="gap:10px">${keyLogo(n)}<b style="font-size:${Math.round(n * .58)}px">tappni</b></div>`;
const tint = (c, a) => `color-mix(in srgb, ${c} ${a}%, transparent)`;
const icoBox = (i, col, s = 44, r = 14, si = 21) => `<span style="width:${s}px;height:${s}px;flex:none;border-radius:${r}px;background:${tint(col, 15)};color:${col};display:flex;align-items:center;justify-content:center">${ic(i, si)}</span>`;
const benefit = (i, col, t, d) => `<div class="benefit">${icoBox(i, col)}<span style="min-width:0"><b style="display:block;font-size:15px">${t}</b><span class="small muted" style="line-height:1.35">${d}</span></span></div>`;
function gauge(top, big, sub, pct = .6, w = 280){
  const cx = 150, cy = 150, r = 118, pt = (a, rr) => [cx + rr * Math.cos(a * Math.PI / 180), cy - rr * Math.sin(a * Math.PI / 180)];
  pct = Math.max(.02, Math.min(1, pct)); let ticks = '';
  for (let k = 0; k <= 30; k++){ const a = 200 - k * 220 / 30, [x1, y1] = pt(a, 132), [x2, y2] = pt(a, k % 5 ? 138 : 142); ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${k / 30 <= pct ? '#F2C14E' : '#3A4766'}" stroke-width="${k % 5 ? 1.6 : 2.4}" stroke-linecap="round"/>`; }
  const [sx, sy] = pt(200, r), [fx, fy] = pt(-20, r), a1 = 200 - 220 * pct, [ex, ey] = pt(a1, r), h = Math.round(w * .72);
  return `<div class="gauge" style="width:${w}px;height:${h}px"><svg viewBox="0 0 300 216" width="${w}" height="${h}" aria-hidden="true"><defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stop-color="#C9962B"/><stop offset="1" stop-color="#F2C14E"/></linearGradient></defs>
   <path d="M${sx} ${sy} A${r} ${r} 0 1 1 ${fx} ${fy}" fill="none" stroke="#24304D" stroke-width="16" stroke-linecap="round"/><path d="M${sx} ${sy} A${r} ${r} 0 ${220 * pct > 180 ? 1 : 0} 1 ${ex} ${ey}" fill="none" stroke="url(#gg)" stroke-width="16" stroke-linecap="round"/>${ticks}<circle cx="${ex}" cy="${ey}" r="11" fill="#fff" stroke="#0F0B22" stroke-width="4"/></svg>
   <div class="gt" style="top:${Math.round(w * .24)}px"><small>${top}</small><b>${big}</b><span>${sub}</span></div></div>`;
}
const steps = i => `<div class="steps">${[0, 1].map(k => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>`;
const BEN = {
  user: [
    ['star', '#F2C14E', 'Věrnostní kluby', 'Razítka a odměny všech podniků v jedné kartě', 'stamps', ['Jedna karta Tappni (QR nebo NFC) platí ve všech zapojených podnicích', 'Razítka a body se připíšou samy při každé návštěvě', 'Odměnu vidíte hned – káva zdarma, sleva, dárek', 'Čím víc chodíte, tím vyšší členství: Člen → Stříbrný → Zlatý VIP']],
    ['tag', '#E5484D', 'VIP nabídky', 'Akce jen pro členy a fanoušky', 'offer', ['Podniky, které máte v oblíbených, vám posílají nabídky jen pro vás', 'Speciální akce pro členy klubu a stálé hosty', 'Vy rozhodujete, které podniky vás mohou oslovit']],
    ['pin', '#7B5CFF', 'Akce v okolí', 'Bleskové slevy na dnešek kolem vás', 'map', ['Bleskové akce na dnešek – poslední jídla, výprodeje zboží', 'Vybíráme podle toho, kde jste a co vás zajímá', 'Objevíte i podniky, které ještě neznáte']],
    ['gift', '#FF7EA8', 'Narozeniny blízkých', 'Připomene a poradí dárek', 'bday', ['Uložíte si mamku, tátu, partnera, kamarády', 'Včas vám připomene narozeniny a svátky', 'Navrhne dárek podle toho, co mají rádi – i poukaz z podniku v okolí']],
    ['doc', '#F2C14E', 'Hlídá důležité termíny', 'STK, přezutí, servis', 'timer', ['STK, přezutí i servis auta', 'Upozorní s dostatečným předstihem', 'Rovnou nabídne termín v servisu ve vašem okolí']],
    ['cal', '#3DDC97', 'Rezervace jedním klepnutím', 'Stůl, kadeřník, jídlo s sebou', 'slots', ['Stůl v restauraci, termín u kadeřníka nebo v servisu', 'Objednávka jídla s sebou i dárkové poukazy', 'Potvrzení přímo v aplikaci – a za návštěvu razítko']],
  ],
  biz: [
    ['star', '#F2C14E', 'Vlastní věrnostní klub', 'Bez kartiček, papírků a vlastní aplikace', 'stamps', ['Věrnostní program spustíte za pár minut, bez tisku a vývoje', 'Razítka načtete u pokladny přes QR kód nebo NFC na pultu', 'Odměnu si nastavíte sami – třeba 10. káva zdarma', 'Přehled členů a vydaných odměn']],
    ['heart', '#FF7EA8', 'Nabídky pro vaše lidi', 'Fanoušci, členové klubu, stálí hosté', 'heart', ['Oslovte ty, kdo vás mají v oblíbených', 'Zvlášť členy klubu nebo stálé hosty (2 a více návštěv)', 'VIP akce, které uvidí jen vaši zákazníci']],
    ['pin', '#7B5CFF', 'Celé okolí', 'Noví zákazníci z vaší lokality', 'radius', ['Nabídky i lidem, kteří vás ještě neznají', 'Cílení podle místa a zájmů – třeba gastro nebo krása', 'Kdo akci využije, může se stát vaším stálým hostem']],
    ['bolt', '#E5484D', 'Bleskové a pravidelné akce', 'Vyprodat ještě dnes', 'flash', ['Zbylo jídlo nebo zboží? Akce na pár hodin během minuty', 'Upozornění dostanou lidé okamžitě do telefonu', 'Pravidelné akce – třeba každé úterý polední menu']],
    ['chart', '#3DDC97', 'Statistiky', 'Návštěvy, noví a vracející se hosté', 'bars', ['Návštěvy po dnech a týdnech', 'Kolik je nových a kolik se vrací', 'Kolik lidí kterou akci využilo']],
    ['cal', '#7B5CFF', 'Rezervace a objednávky', 'Stoly, termíny, poukazy', 'slots', ['Rezervace stolů a termínů, objednávky s sebou, poukazy', 'Potvrzujete jedním klepnutím, zákazník to vidí hned', 'Vše na jednom místě místo telefonu a sešitu']],
  ]
};
function benPrev(k, col){
  if (k === 'stamps') return `<div class="pv pv-st">${Array.from({length:8}, (_, i) => `<i>${i < 5 ? `<b style="animation-delay:${(.15 + i * .13).toFixed(2)}s">${ic('check', 11)}</b>` : ''}</i>`).join('')}<span class="pv-tag" style="animation-delay:.9s">5/8 · odměna za 3 návštěvy</span></div>`;
  if (k === 'offer') return `<div class="pv pv-of"><span class="pv-oc"><b>Polední menu + káva</b><span>Bistro U Lípy · jen pro členy</span></span><span class="pv-pct">−40 %</span></div>`;
  if (k === 'map') return `<div class="pv pv-map">${[[22, 40], [55, 25], [76, 62], [40, 72]].map(([x, y], i) => `<span class="pin" style="left:${x}%;top:${y}%;animation-delay:${(i * .2).toFixed(1)}s"></span>`).join('')}<span class="me"></span><span class="pv-tag" style="right:8px;left:auto;animation-delay:.8s">⚡ 4 akce dnes do 1 km</span></div>`;
  if (k === 'bday') return `<div class="pv pv-bd"><span class="pv-oc"><b>${ic('gift', 14)} Mamka má za 10 dní narozeniny</b><span>Má ráda: květiny, kosmetiku</span></span><span class="chipline"><i>Kytice −20 %</i><i>Poukaz na masáž</i><i>Dort na objednávku</i></span></div>`;
  if (k === 'timer') return `<div class="pv pv-tm"><div class="between"><b>STK</b><span style="color:var(--gold)">končí za 62 dní</span></div><div class="bar2"><i></i></div><span class="pv-tag" style="position:static;animation-delay:1.1s">Volný termín v servisu</span></div>`;
  if (k === 'slots') return `<div class="pv pv-sl">${['11:30', '12:00', '12:30', '13:00'].map((t, i) => `<i class="${i === 2 ? 'on' : ''}" style="animation-delay:${(i * .1).toFixed(1)}s">${t}</i>`).join('')}<span class="pv-tag" style="position:static;animation-delay:.9s">${ic('check', 12)} Potvrzeno · Stůl pro 2</span></div>`;
  if (k === 'heart') return `<div class="pv pv-ht"><span class="hb">${ic('heart', 30)}</span><span><b class="cnt" data-to="212">0</b> fanoušků · <b class="cnt" data-to="148" style="color:var(--gold)">0</b> členů klubu</span></div>`;
  if (k === 'radius') return `<div class="pv pv-rd"><span class="rr"></span><span class="rr" style="animation-delay:.6s"></span><span class="rr" style="animation-delay:1.2s"></span><span class="c">${ic('store', 18)}</span>${[[18, 30], [80, 28], [70, 75], [26, 72], [50, 14]].map(([x, y], i) => `<span class="pin" style="left:${x}%;top:${y}%;animation-delay:${(.3 + i * .15).toFixed(2)}s"></span>`).join('')}<span class="pv-tag" style="right:8px;left:auto;animation-delay:1s">1 240 lidí do 2 km</span></div>`;
  if (k === 'flash') return `<div class="pv pv-tm"><div class="between"><b>⚡ Poslední 4 porce svíčkové −40 %</b><span style="color:var(--gold)">do 15:00</span></div><div class="bar2 drain"><i></i></div><span class="pv-tag" style="position:static;animation-delay:1s">Odesláno 244 lidem · 9 už je na cestě</span></div>`;
  if (k === 'bars') return `<div class="pv pv-br">${[35, 52, 44, 70, 62, 95, 80].map((h, i) => `<i style="--h:${h}%;animation-delay:${(i * .08).toFixed(2)}s"></i>`).join('')}<span class="pv-tag" style="animation-delay:.9s">+18 % návštěv</span></div>`;
  return '';
}
function benGrid(u, d0){
  return `<div class="bgrid">${BEN[u ? 'user' : 'biz'].map(([i, col, t, d], n) => `<button class="btile" data-a="ben" data-id="${n}" aria-pressed="false" style="--c:${col};--dl:${(d0 + .2 + n * .12).toFixed(2)}s">${key3d(i, col, 34)}<span class="bt"><b>${t}</b><span>${d}</span></span></button>`).join('')}</div>`;
}
function benToggle(n){
  const au = $('.auth'), det = $('.bdet'); if (!au || !det) return;
  const tiles = [...document.querySelectorAll('.btile')], t = tiles[+n], same = t.getAttribute('aria-pressed') === 'true';
  tiles.forEach(x => x.setAttribute('aria-pressed', 'false'));
  if (same){ au.classList.remove('has-open'); det.innerHTML = ''; return; }
  t.setAttribute('aria-pressed', 'true');
  const [i, col, ti, d, pv, pts] = BEN[authMode === 'introU' ? 'user' : 'biz'][+n];
  det.style.setProperty('--c', col);
  det.innerHTML = `<div class="bd-card"><div class="row" style="gap:12px">${key3d(i, col, 40)}<span style="flex:1;min-width:0;text-align:left"><b style="display:block;font-size:16px">${ti}</b><span class="small muted">${d}</span></span><button class="round" data-a="ben" data-id="${n}" aria-label="Zavřít" style="width:34px;height:34px">${ic('close', 16)}</button></div>
    ${benPrev(pv, col)}<ul>${pts.map((p, k) => `<li style="animation-delay:${(.25 + k * .1).toFixed(2)}s"><span style="color:${col}">${ic('check', 14)}</span>${p}</li>`).join('')}</ul></div>`;
  au.classList.add('has-open');
  det.querySelectorAll('.cnt').forEach(el => { const to = +el.dataset.to, t0 = performance.now(); const st = tt => { const k = Math.min(1, (tt - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); });
}
function tcard(o = {}){
  const lv = o.level || 'VIP ČLEN', d = new Date(), since = o.since || `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getFullYear()).slice(2)}`;
  return `<div class="tcard-wrap ${o.cls || ''}"><div class="tcard">
   <i class="tc-holo"></i><i class="tc-lines"></i>
   <div class="tc-top">${markSvg(30)}<b class="tc-brand">tappni</b><span class="tc-lv">${lv}</span></div>
   <div class="tc-mid"><span class="tc-chip"><i></i><i></i><i></i></span><span class="tc-nfc">${ic('nfc', 22)}</span>${o.qr ? `<span class="tc-qr">${o.qr}</span>` : `<span class="tc-pts"><b>${o.pts ?? '1 240'}</b><small>bodů</small></span>`}</div>
   <div class="tc-num" id="${o.live ? 'tcNum' : ''}">${o.num || 'TP 4821 · 0937'}</div>
   <div class="tc-bot"><span><small>Držitel karty</small><b id="${o.live ? 'tcName' : ''}">${esc(o.name || 'PETR NOVÁK')}</b></span><span style="text-align:right"><small>Členem od</small><b>${since}</b></span></div>
  </div></div>`;
}
function bcard(o = {}){
  const d = new Date(), since = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getFullYear()).slice(2)}`, L = o.live;
  return `<div class="tcard-wrap ${o.cls || ''}"><div class="tcard bcard">
   <i class="tc-holo"></i><i class="tc-lines"></i>
   <div class="tc-top">${markSvg(28)}<b class="tc-brand">tappni</b><span class="tc-lv bc-lv">${ic('check', 11)} PARTNER</span></div>
   <div class="bc-mid"><span style="min-width:0;flex:1"><b class="bc-name" ${L ? 'id="bcName"' : ''}>${esc(o.name || 'Bistro U Lípy')}</b><small ${L ? 'id="bcAddr"' : ''}>${esc(o.addr || 'Hlavní 12, Brandýs nad Labem')}</small></span></div>
   <div class="bc-tags"><span ${L ? 'id="bcKind"' : ''}>${esc(o.cat ?? 'Bistro')}</span><span ${L ? 'id="bcIco"' : ''}>IČO ${esc(o.ico ?? '12345678')}</span></div>
   <div class="tc-bot"><span><small>Kontaktní osoba</small><b ${L ? 'id="bcContact"' : ''}>${esc(o.contact || 'JANA MALÁ')}</b></span><span style="text-align:right"><small>Partnerem od</small><b>${since}</b></span></div>
  </div></div>`;
}
const bcUpd = () => { const v = id => ($('#' + id)?.value || '').trim(), set = (id, t, ph) => { const el = $('#' + id); if (!el) return; const nv = t || ph; if (el.textContent !== nv){ el.textContent = nv; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); } };
  set('bcName', v('fcomp'), 'Název podniku'); set('bcAddr', v('faddr'), 'Adresa provozovny'); set('bcIco', v('fico') ? 'IČO ' + v('fico') : '', 'IČO'); set('bcContact', (v('ffn') + ' ' + v('fln')).trim().toUpperCase(), 'KONTAKTNÍ OSOBA');
  set('bcKind', v('fcat'), 'Kategorie'); };
function slInit(cta, who){
  const box = $('#slides'); if (!box) return; let cur = -1;
  const upd = () => { const n = Math.round(box.scrollLeft / box.clientWidth), tot = box.children.length; if (n === cur) return; cur = n;
    document.querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('on', k === n));
    const b = $('#slnext'), end = n >= tot - 1; b.innerHTML = end ? `${cta} ${ic('chev', 17)}` : `Další ${ic('chev', 17)}`; b.dataset.a = end ? 'regas' : 'slnext'; b.dataset.id = end ? who : ''; b.classList.toggle('gold', end && false);
    const sk = $('.skip'); if (sk) sk.style.visibility = end ? 'hidden' : 'visible';
    [...box.children].forEach((sl, k) => sl.classList.toggle('act', k === n));
    const sl = box.children[n], pv = sl && sl.querySelector('.sl-pv'); if (pv){ pv.innerHTML = benPrev(pv.dataset.pv, pv.dataset.col); pv.querySelectorAll('.cnt').forEach(el => { const to = +el.dataset.to, t0 = performance.now(); const st = t => { const k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }); }
  };
  box.addEventListener('scroll', () => { clearTimeout(box._t); box._t = setTimeout(upd, 60); }, {passive:true});
  upd();
}
const slGo = n => { const box = $('#slides'); if (box) box.scrollTo({left: n * box.clientWidth, behavior:'smooth'}); };
const norm = t => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const GK = {r:'restaurant', s:'service', o:'shop', u:'stay', m:'mall'};
function acShow(q){
  const box = $('#acl'); if (!box) return; const n = norm(q).trim();
  if (!n){ box.hidden = true; return; }
  const hit = GCATS.map(c => { const nm = norm(c[1]), w = nm.split(/[\s–\-\/]+/); const sc = nm.startsWith(n) ? 0 : w.some(x => x.startsWith(n)) ? 1 : nm.includes(n) ? 2 : 9; return [sc, c]; }).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1][1].localeCompare(b[1][1], 'cs')).slice(0, 8);
  box.innerHTML = hit.length ? hit.map(([, c]) => { const nm = c[1], i = norm(nm).indexOf(n); const hl = i >= 0 ? esc(nm.slice(0, i)) + '<b>' + esc(nm.slice(i, i + n.length)) + '</b>' + esc(nm.slice(i + n.length)) : esc(nm); return `<button type="button" data-a="acpick" data-id="${c[0]}">${ic(GK[c[2]] === 'restaurant' ? 'food' : GK[c[2]] === 'stay' ? 'bed' : GK[c[2]] === 'service' ? 'cut' : 'store', 16)}<span>${hl}</span></button>`; }).join('') : `<span class="acnone">Nic nenalezeno – zkuste jiné slovo</span>`;
  box.hidden = false;
}
function acPick(gcid){ const c = GCATS.find(x => x[0] === gcid); if (!c) return; $('#fcat').value = c[1]; $('#fkind').value = GK[c[2]]; S.af = S.af || {}; S.af.fgcid = gcid; $('#acl').hidden = true; bcUpd(); }
function vAuth(msg = ''){
  $('#nav').innerHTML = '';
  const reg = authMode === 'reg', biz = authType === 'biz', keep = id => esc(S.af?.[id] || '');
  const wrap = (body, gap = 14, c = false) => `<div class="auth${c ? ' ctr' : ''}" style="justify-content:flex-start;gap:${gap}px;padding-top:calc(24px + env(safe-area-inset-top));padding-bottom:calc(24px + env(safe-area-inset-bottom));min-height:100vh;min-height:100dvh;box-sizing:border-box">${body}</div>`;
  if (authMode === 'welcome'){
    const ch = (type, i, col, img, t, d, dl) => `<button class="choice pop" data-a="intro" data-id="${type}" style="animation-delay:${dl}s">${photo(img, 'store')}<span style="margin-top:-30px;position:relative;z-index:1">${key3d(i, col, 54)}</span><b style="font-size:16.5px;margin-top:4px">${t}</b><span class="small muted" style="padding:0 12px;line-height:1.4">${d}</span></button>`;
    $('#view').innerHTML = wrap(`<div class="bnc" style="margin-top:auto">${keyLogo(76)}</div>
     <b class="fup" style="font-size:26px;letter-spacing:-.01em;margin-top:6px;animation-delay:.15s">tappni</b>
     <h1 class="fup" style="font-size:27px;line-height:1.18;margin-top:18px;animation-delay:.25s">Věrnostní klub<br>a nabídky na míru.<br><span style="color:var(--gold)">Pro vás i váš podnik.</span></h1>
     <p class="muted fup" style="font-size:15px;font-weight:700;margin-top:20px;animation-delay:.35s">Kdo jste?</p>
     <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;width:100%;margin-top:4px">${ch('user', 'user', '#7B5CFF', 'bags', 'Jsem zákazník', 'Věrnostní kluby a VIP nabídky v jedné kartě', .45)}${ch('biz', 'store', '#3DDC97', 'bistro', 'Mám podnik', 'Vlastní věrnostní klub a noví zákazníci', .6)}</div>
     <div class="fup" style="margin-top:auto;width:100%;padding-top:18px;animation-delay:.8s"><button class="btn primary full" data-a="am" data-id="login">Už mám účet – přihlásit se</button></div>`, 8, true);
    return;
  }
  if (authMode === 'introU' || authMode === 'introB'){
    const u = authMode === 'introU';
    const T = (i, col, t, d, dl) => `<div class="ftile pop" style="animation-delay:${dl}s">${icoBox(i, col, 34, 11, 17)}<b>${t}</b><span>${d}</span></div>`;
    const bub = (html, pos, dl, fd = 0) => `<span class="bub pop" style="${pos};animation-delay:${dl}s"><span class="fl" style="animation-delay:${fd}s">${html}</span></span>`;
    const rings = col => `<span class="ringfx" style="border-color:${tint(col, 45)}"></span><span class="ringfx" style="border-color:${tint(col, 30)};animation-delay:1.2s"></span>`;
    const stage = u
      ? `<div class="stage">${rings('#7B5CFF')}<div class="lcard bnc" style="animation-delay:.1s"><div class="between">${wordmark(22)}<span class="pill" style="background:var(--gold);color:#1A1400;padding:3px 8px;font-size:11px">VIP ČLEN</span></div>
          <span style="font:700 11.5px var(--f);color:var(--muted)">Kavárna Na Rohu · 10. káva zdarma</span>
          <div class="st">${Array.from({length:10}, (_, k) => `<i>${k < 7 ? `<b style="animation-delay:${(.55 + k * .12).toFixed(2)}s">${ic('check', 12)}</b>` : ''}</i>`).join('')}</div></div>
         ${bub(`<span style="color:#E5484D">−40 %</span> jen pro členy`, 'left:0;top:0', 1.45)}
         ${bub(`${ic('gift', 14)}Mamka: narozeniny za 10 dní`, 'right:0;top:12%;color:var(--pink)', 1.7, .8)}
         ${bub(`⚡ Akce v okolí dnes`, 'left:0;bottom:10%;color:var(--gold)', 1.95, 1.6)}
         ${bub(`${ic('car', 14)}STK za 62 dní`, 'right:0;bottom:0', 2.2, .4)}</div>`
      : `<div class="stage">${rings('#3DDC97')}
         <div class="shop bnc" style="animation-delay:.1s">${ic('store', 56)}</div>
         ${bub(`${ic('heart', 14)}<b data-count="212" style="color:var(--pink)">0</b> fanoušků`, 'left:0;top:4%', .7)}
         ${bub(`${ic('star', 14)}<b data-count="148" style="color:var(--gold)">0</b> členů klubu`, 'right:0;top:26%', 1.0, .8)}
         ${bub(`${ic('chart', 14)}<b data-count="38" style="color:var(--ok)">+0</b> nových za měsíc`, 'left:0;bottom:22%', 1.3, 1.6)}
         ${bub(`${ic('send', 14)}Akce poslána 1 240 lidem v okolí`, 'right:0;bottom:-2%', 1.6, .4)}</div>`;
    const d0 = u ? 2.3 : 1.8, L = BEN[u ? 'user' : 'biz'], who = u ? 'user' : 'biz';
    const slideB = ([i, col, t, d, pv, pts], n) => `<section class="sl sl-b" data-n="${n + 1}" style="--c:${col}"><div class="sl-in">
      <span class="sl-num">${n + 1} / ${L.length}</span><span class="sl-key">${key3d(i, col, 76)}</span>
      <h1 class="sl-t">${t}</h1><p class="sl-d">${d}</p>
      <div class="sl-pv" data-pv="${pv}" data-col="${col}"></div>
      <ul class="sl-ul">${pts.map(p => `<li><span style="color:${col}">${ic('check', 15)}</span>${p}</li>`).join('')}</ul></div></section>`;
    const last = `<section class="sl sl-end" data-n="${L.length + 1}"><div class="sl-in">
      ${u ? tcard({cls:'big'}) : bcard({cls:'big'})}
      <h1 class="sl-t">${u ? 'Vaše karta Tappni<br><span style="color:var(--gold)">je připravená</span>' : 'Váš věrnostní klub<br><span style="color:var(--ok)">je připravený</span>'}</h1>
      <p class="sl-d">${u ? 'Takhle bude vypadat vaše karta. Platí ve všech podnicích Tappni – razítka, body i VIP nabídky v ní. Zdarma.' : 'Takhle uvidí váš podnik zákazníci v Tappni – ověřený partner s vlastním věrnostním klubem.'}</p>
      <div class="sl-mini">${L.map(([i, col], n) => `<span class="ss" style="--k:${n}">${key3d(i, col, 30)}</span>`).join('')}</div><div class="sl-sum" style="display:none">${L.map(([i, col, t], n) => `<span class="ss" style="--k:${n}">${key3d(i, col, 40)}<b>${t}</b></span>`).join('')}</div>
      <span class="small muted" style="margin-top:4px">${u ? 'Registrace trvá 30 vteřin' : 'Začneme IČO, zbytek doplníme za vás'}</span></div></section>`;
    $('#view').innerHTML = wrap(`<div class="ahead">${backBtn('welcome')}<b class="fup" style="font-size:16px;color:var(--muted)">${u ? 'Pro zákazníky' : 'Pro podniky'}</b><button class="skip fup" data-a="slgo" data-id="${L.length + 1}">Přeskočit</button></div>
     <div class="slides" id="slides">
      <section class="sl sl-0" data-n="0"><div class="sl-in">${stage}<div class="ihead fup" style="animation-delay:${d0}s">__HEAD__</div>
       <span class="swhint fup" style="animation-delay:${d0 + .5}s">Přejeďte prstem ${ic('chev', 15)}${ic('chev', 15)}</span></div></section>
      ${L.map(slideB).join('')}${last}</div>
     <div class="slfoot fup" style="animation-delay:${d0 + .3}s"><div class="dots">${Array.from({length:L.length + 2}, (_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</div>
      <button class="btn primary full" id="slnext" style="min-height:54px;font-size:16.5px" data-a="slnext" data-who="${who}">Další ${ic('chev', 17)}</button></div>`, 10, true).replace('__HEAD__', `<h1 class="ih">${u ? 'Vaše věrnostní kluby<br><span style="color:var(--gold)">a VIP nabídky v jedné aplikaci</span>' : 'Vaši věrní zákazníci<br><span style="color:var(--ok)">i celé okolí na jednom místě</span>'}</h1>
      <p class="isub">${u ? 'Podniky, které máte rádi, vám posílají nabídky jen pro členy. A objevíte i nové akce kolem sebe.' : 'Posílejte nabídky svým fanouškům a členům klubu – nebo oslovte nové lidi ve vašem okolí.'}</p>`);
    slInit(u ? 'Chci kartu zdarma' : 'Chci svůj věrnostní klub', who);
    document.querySelectorAll('[data-count]').forEach(el => { const to = +el.dataset.count, plus = el.textContent.startsWith('+'), dl = parseFloat(el.closest('.bub').style.animationDelay) * 1000 || 0; setTimeout(() => { const t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / 1100), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = (plus ? '+' : '') + v; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }, dl); });
    return;
  }
  if (!reg){
    $('#view').innerHTML = wrap(`<div class="ahead">${backBtn('welcome')}</div>
     <div class="bnc" style="margin-top:-6px">${keyLogo(56)}</div>
     <div class="fup" style="animation-delay:.15s"><h1 style="font-size:30px">Vítejte zpět</h1><p class="muted" style="margin-top:6px;font-weight:600">Přihlaste se ke svému účtu.</p></div>
     <div class="fup" style="width:100%;display:flex;padding:4px;gap:4px;border-radius:14px;background:var(--card);border:1px solid var(--line);animation-delay:.25s">${[['user','user','Zákazník'],['biz','store','Podnik']].map(([k, i, l]) => `<button type="button" data-a="at" data-id="${k}" aria-pressed="${authType === k}" style="flex:1;height:42px;border:0;border-radius:11px;display:flex;align-items:center;justify-content:center;gap:7px;font:800 14px Manrope,sans-serif;${authType === k ? 'background:var(--accent);color:#fff' : 'background:transparent;color:var(--muted)'}">${ic(i, 16)}${l}</button>`).join('')}</div>
     <form id="af" class="fup" style="width:100%;display:flex;flex-direction:column;gap:12px;text-align:left;animation-delay:.35s" novalidate>
      ${afield('ae', 'E-mail', 'vas@email.cz', 'mail', {type:'email', ac:'email', v:keep('ae')})}${afield('ap', 'Heslo', '••••••••', 'lock', {type:'password', ac:'current-password'})}
      <button type="button" class="link" data-a="forgot" style="align-self:flex-end">Zapomenuté heslo?</button>
      ${msg ? `<div class="err">${msg}</div>` : ''}
      <button class="btn primary full" style="min-height:54px;font-size:16px">${biz ? 'Přihlásit podnik' : 'Přihlásit se'}</button></form>
     <p class="muted" style="margin-top:auto;width:100%;text-align:center;font-size:14px">Nemáte účet? <button type="button" class="link" data-a="am" data-id="welcome">Zaregistrujte se</button></p>`, 14, true);
  } else {
    $('#view').innerHTML = wrap(`<div class="ahead">${backBtn(biz ? 'introB' : 'introU')}<b style="font-size:16px;color:var(--muted)">${biz ? 'Účet podniku' : 'Účet zákazníka'}</b></div><div style="width:100%">${steps(0)}</div>
     ${biz ? bcard({live:true, cls:'reg', name:S.af?.fcomp || 'Název podniku', addr:S.af?.faddr || 'Adresa provozovny', ico:S.af?.fico || '', cat:S.af?.fcat || 'Kategorie', contact:((S.af?.ffn || '') + ' ' + (S.af?.fln || '')).trim().toUpperCase() || 'KONTAKTNÍ OSOBA'}).replace('IČO </span>', 'IČO</span>') : tcard({live:true, cls:'reg', level:'ČLEN', pts:'0', num:'Číslo přidělíme po registraci', name:((S.af?.ffn || '') + ' ' + (S.af?.fln || '')).trim().toUpperCase() || 'VAŠE JMÉNO'})}
     <div class="fup" style="animation-delay:.15s"><h1 style="font-size:${biz ? 26 : 22}px">${biz ? 'Začneme IČO' : 'Vyplňte údaje na kartu'}</h1><p class="muted" style="margin-top:6px;font-weight:600;font-size:14px">${biz ? 'Údaje se rovnou propíšou na kartu vašeho podniku.' : 'Jméno se rovnou propíše na vaši kartu.'}</p></div>
     <form id="af" class="fup" style="width:100%;display:flex;flex-direction:column;gap:12px;text-align:left;animation-delay:.25s" novalidate>
      ${biz ? `<div style="display:flex;gap:8px;align-items:flex-end">${afield('fico', 'IČO', '12345678', 'store', {row:true, mode:'numeric', max:8, v:keep('fico')})}<button type="button" data-a="ares" style="height:50px;padding:0 14px;border-radius:14px;border:0;background:var(--soft);color:var(--accentT);font:800 14px Manrope,sans-serif;flex:none">Načíst z ARES</button></div>
       ${afield('fcomp', 'Název podniku', 'Doplní se z ARES', null, {v:keep('fcomp')})}${afield('faddr', 'Adresa provozovny', 'Ulice, město', 'pin', {v:keep('faddr')})}
       <div class="acwrap">${afield('fcat', 'Kategorie podniku', 'Začněte psát, např. lahůdky', 'search', {v:keep('fcat')})}<input type="hidden" id="fkind" value="${keep('fkind') || 'restaurant'}"><div class="acl" id="acl" hidden></div></div>
       <span class="lb" style="margin-top:4px">Kontaktní osoba</span>` : ''}
      <div style="display:flex;gap:10px">${afield('ffn', 'Jméno', biz ? 'Jana' : 'Petr', null, {row:true, ac:'given-name', v:keep('ffn')})}${afield('fln', 'Příjmení', biz ? 'Malá' : 'Novák', null, {row:true, ac:'family-name', v:keep('fln')})}</div>
      ${biz ? afield('ftel', 'Telefon', '777 123 456', 'phone', {type:'tel', ac:'tel', v:keep('ftel')}) : ''}
      ${afield('ae', 'E-mail', biz ? 'jana@firma.cz' : 'petr@email.cz', 'mail', {type:'email', ac:'email', v:keep('ae')})}
      <div style="display:flex;gap:10px">${afield('ap', 'Heslo', 'Aspoň 6 znaků', 'lock', {row:true, type:'password', ac:'new-password'})}${afield('ap2', 'Heslo znovu', 'Znovu', null, {row:true, type:'password', ac:'new-password'})}</div>
      ${msg ? `<div class="err">${msg}</div>` : ''}
      <button class="btn primary full" style="min-height:54px;font-size:16px">${biz ? 'Zaregistrovat podnik' : 'Vytvořit účet'} ${ic('chev', 16)}</button>
      <p class="muted" style="text-align:center;font-size:12.5px;line-height:1.4">Pokračováním souhlasíte s podmínkami a zásadami ochrany osobních údajů.</p>
      <p class="muted" style="text-align:center;font-size:14px">Už máte účet? <button type="button" class="link" data-a="am" data-id="login">Přihlaste se</button></p></form>`, 13, true);
  }
  $('#af').addEventListener('submit', async e => {
    e.preventDefault(); afRead();
    const v = id => (S.af[id] || '').trim(), em = v('ae'), pw = $('#ap').value;
    if (reg && biz){ if (!icoOk(v('fico'))) return vAuth('IČO není platné. Zkontrolujte 8 číslic.'); if (!v('fcomp')) return vAuth('Vyplňte název podniku.'); if (!v('fcat')) return vAuth('Vyberte kategorii podniku.'); }
    if (reg && (!v('ffn') || !v('fln'))) return vAuth(biz ? 'Vyplňte jméno a příjmení kontaktní osoby.' : 'Vyplňte jméno a příjmení.');
    if (!/^\S+@\S+\.\S+$/.test(em)) return vAuth('Zadejte platný e-mail.');
    if (pw.length < 6) return vAuth('Heslo musí mít aspoň 6 znaků.');
    if (reg && pw !== $('#ap2').value) return vAuth('Hesla se neshodují.');
    const b = e.target.querySelector('button.primary'); b.disabled = true; b.textContent = 'Moment…';
    try {
      if (reg){ S.regData = {type:authType, firstName:v('ffn'), lastName:v('fln'), ico:v('fico'), company:v('fcomp'), addr:v('faddr'), kind:v('fkind') || 'restaurant', gcat:v('fcat'), gcid:S.af?.fgcid || '', tel:v('ftel')}; await API.register(em, pw, v('ffn') + ' ' + v('fln')); }
      else { S.loginType = authType; await API.login(em, pw); }
      S.af = null;
    } catch (x) { S.regData = null; vAuth(({'auth/invalid-credential':'Špatný e-mail nebo heslo.','auth/wrong-password':'Špatné heslo.','auth/user-not-found':'Účet s tímto e-mailem neexistuje.','auth/email-already-in-use':'Tento e-mail už má účet, přihlaste se.','auth/weak-password':'Heslo musí mít aspoň 6 znaků.','auth/invalid-email':'Neplatný e-mail.'})[x.code] || 'Nepovedlo se: ' + (x.code || x.message)); }
  });
}
function afRead(){ S.af = S.af || {}; ['fico','fcomp','faddr','fkind','fcat','ffn','fln','ftel','ae'].forEach(id => { const el = $('#' + id); if (el) S.af[id] = el.value; }); }
async function aresLoad(){
  afRead(); const ico = (S.af.fico || '').trim(); if (!icoOk(ico)){ toast('Zadejte platné IČO (8 číslic)', 'close'); return; }
  try {
    const r = await Promise.race([fetch('https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/' + ico), new Promise((_, j) => setTimeout(() => j(new Error('timeout')), 6000))]);
    if (!r.ok) throw new Error(r.status === 404 ? 'IČO v ARES nenalezeno' : 'ARES ' + r.status);
    const d = await r.json(); S.af.fcomp = d.obchodniJmeno || S.af.fcomp; S.af.faddr = d.sidlo?.textovaAdresa || S.af.faddr; vAuth(); toast('Údaje načteny z ARES', 'check');
  } catch (x) { toast((x.message || 'ARES nedostupný') + ', vyplňte ručně', 'close'); }
}

/* ---------- data ---------- */
function stopSubs(list){ list.forEach(u => { try { u(); } catch (e) {} }); list.length = 0; }
function startData(user){
  stopSubs(S.subs);
  const uid = user.uid;
  S.subs.push(API.subDoc('users', uid, async d => {
    if (!d){ const R = S.regData || {}; S.regData = null; const nm = R.firstName ? R.firstName + ' ' + R.lastName : (user.displayName || user.email.split('@')[0]);
      const base = {name:nm, firstName:R.firstName || nm.split(' ')[0], lastName:R.lastName || nm.split(' ').slice(1).join(' '), email:user.email, code:uid.slice(0, 6).toUpperCase(), points:0, favs:[], interests:[], people:[], car:null, plus:false, created:now(), type:R.type || 'user'};
      try {
        if (R.type === 'biz'){ const K = KINDS.find(k => k[0] === R.kind) || KINDS[0]; const pid = 'b_' + uid.slice(0, 10);
          await API.set('places', pid, {id:pid, name:R.company, ico:R.ico, cat:K[2], gcat:R.gcat || '', gcid:R.gcid || '', kind:K[0], ic:K[3], img:K[4], addr:R.addr || '', dist:'', hours:'', open:'', rating:0, reviews:0, of:6, reward:'Odměna za věrnost', desc:'', owner:uid, contact:nm, tel:R.tel || '', created:now()}, false);
          Object.assign(base, {bizId:pid, ico:R.ico, company:R.company, tel:R.tel || ''}); S.mode = 'biz'; S.biz = pid; S.btab = 'more'; save(); startBiz(pid); }
        await API.set('users', uid, base, false);
      } catch (x) { err(x); } return; }
    if (!S.me && d.type === 'biz' && d.bizId){ S.mode = 'biz'; S.biz = d.bizId; save(); startBiz(d.bizId); }
    else if (!S.me && S.loginType === 'user' && d.type !== 'biz' && S.mode === 'biz'){ S.mode = 'user'; save(); }
    S.loginType = null;
    const isNew = !S.me; S.me = d; setTimeout(clubSync, 0); if (isNew){ draw(); if (!S.pendingPlace && d.type !== 'biz' && !d.onboarded && !d.welcomed){ S.welcome = true; draw(); } checkTag(); } else draw(true);
  }, err));
  S.subs.push(API.subCol('places', null, list => {
    if (!list.length && !S.seeded){ S.seeded = true; seed(); return; }
    const arr = L => L ? L.map(x => Array.isArray(x) ? x : [x.n, x.c]) : undefined;
    S.places = Object.fromEntries(list.map(p => [p.id, osmPrep({...p, services:arr(p.services), menu:arr(p.menu)})])); if (S.places.oc) Object.assign(S.places.oc, OLY_PROFILE); Object.entries(PLACE_FIX).forEach(([k, v]) => { if (S.places[k]) Object.assign(S.places[k], v); }); m3Apply(); draw(true); checkTag(); dbFix(list);
  }, err));
  S.subs.push(API.subCol('offers', null, list => { const had = S.offersLoaded ? new Set(S.offers.map(o => o.id)) : null; S.offers = list.sort((a, b) => b.created - a.created); S.offersLoaded = true;
    if (had && S.me){ const nw = myOffers().filter(o => !had.has(o.id)); if (nw.length) toast(`Nová akce: ${nw[0].title} · ${P(nw[0].place).name}`, 'bell'); }
    draw(true); }, err));
  S.subs.push(API.subCol('stamps', ['uid', '==', uid], list => { S.stamps = Object.fromEntries(list.map(s => [s.placeId, s])); clubSync(); draw(true); }, err));
  S.subs.push(API.subCol('bookings', ['uid', '==', uid], list => { S.bookings = list.sort((a, b) => b.created - a.created); draw(true); }, err));
  S.subs.push(API.subCol('visits', ['uid', '==', uid], list => {
    S.visits = list.sort((a, b) => b.created - a.created);
    if (S.watch){ const v = list.find(x => x.id === S.watch); if (v && v.status !== 'pending'){ S.watch = null; v.status === 'ok' ? done('Návštěva potvrzena', `${esc(P(v.placeId)?.name || '')}<br>+1 razítko a +20 bodů`) : done('Návštěva zamítnuta', 'Obsluha návštěvu nepotvrdila', '', true); } }
    draw(true);
  }, err));
  if (S.mode === 'biz' && S.biz) startBiz(S.biz);
}
async function seed(){
  try {
    for (const p of SEED_PLACES.filter(x => x.id === 'oc')) await API.set('places', p.id, {...p, services:p.services ? p.services.map(([n, c]) => ({n, c})) : null, menu:p.menu ? p.menu.map(([n, c]) => ({n, c})) : null}, false);
    let i = 0; for (const o of SEED_OFFERS.filter(x => x.place === 'oc')) await API.set('offers', 'seed' + i, {...o, active:true, created:now() - (i++) * 6e4, until:now() + 14 * DAY}, false);
    toast('Testovací podniky nahrány do databáze', 'check');
  } catch (e) { err(e); }
}
function startBiz(id){
  stopSubs(S.bsubs); S.b = {visits:[], bookings:[], stamps:[], fans:[]};
  S.bsubs.push(API.subCol('visits', ['placeId', '==', id], l => { S.b.visits = l.sort((a, b) => b.created - a.created); draw(true); }, err));
  S.bsubs.push(API.subCol('bookings', ['placeId', '==', id], l => { S.b.bookings = l.sort((a, b) => b.created - a.created); draw(true); }, err));
  S.bsubs.push(API.subCol('stamps', ['placeId', '==', id], l => { S.b.stamps = l.sort((a, b) => b.last - a.last); draw(true); }, err));
  S.bsubs.push(API.subCol('users', ['favs', 'array-contains', id], l => { S.b.fans = l; draw(true); }, err));
}

/* ---------- vykreslení ---------- */
function draw(keep){
  if (!S.auth) return;
  if (!S.me || !Object.keys(S.places).length){ $('#view').innerHTML = `<div class="auth" style="align-items:center;text-align:center"><div class="tload">${markSvg(64)}</div><span class="muted">Načítám…</span>${S.lastErr ? `<div class="err">Spojení s databází selhalo:<br>${esc(S.lastErr)}</div><span class="hint">Pošlete prosím snímek této obrazovky.</span>` : ''}<button class="btn" data-a="logout">Odhlásit se</button></div>`; clearTimeout(S.lt); if (!S.lastErr) S.lt = setTimeout(() => { if (!S.me || !Object.keys(S.places).length){ S.lastErr = S.lastErr || 'Data nepřišla do 15 s (' + (S.me ? 'podniky' : 'profil') + ').'; draw(); } }, 15000); return; }
  if (S.ob){ if (!keep) obRender(); return; }
  if (S.welcome && S.mode !== 'biz'){ vWelcome(); return; }
  const a = document.activeElement; if (keep && a && a.closest && a.closest('#view') && /INPUT|TEXTAREA/.test(a.tagName)) return;
  const y = window.scrollY;
  if (S.mode === 'biz' && S.biz && P(S.biz)) bRender(); else { S.mode = 'user'; uRender(); }
  m3Mount(); hmMount();
  window.scrollTo(0, keep ? y : 0);
}

/* =================== ZÁKAZNÍK =================== */
const myFavs = () => new Set(S.me.favs || []);
const myClubs = () => { const f = myFavs(); return PL().filter(p => f.has(p.id)).sort((x, y) => stampCount(y.id) - stampCount(x.id)); };
let clubBusy = false;
async function clubSync(){
  if (!S.me || S.me.type === 'biz' || clubBusy) return; const f = myFavs(), left = new Set(S.me.leftClubs || []);
  const add = Object.keys(S.stamps).filter(id => P(id) && !f.has(id) && !left.has(id)); if (!add.length) return;
  clubBusy = true; add.forEach(id => f.add(id)); S.me.favs = [...f]; try { await API.upd('users', S.auth.uid, {favs:[...f]}); } catch (e) {} clubBusy = false; }
const stampCount = id => S.stamps[id]?.count || 0;
const likesPlace = p => !!p && (S.me.likeCats || []).some(c => norm(c.name) === norm(p.gcat || '') || GTYPE_CAT[c.t] === p.cat || norm(p.cat + ' ' + (p.desc || '')).includes(norm(c.name).slice(0, 6)));
const isSeedOffer = o => SEED_OFFERS.some(x => x.place === o.place && x.title === o.title);
function seesOffer(o){
  if (!o.active || (o.until && o.until < now() && !isSeedOffer(o))) return false;
  if (o.aud === 'all') return true;
  if (o.aud === 'fav') return myFavs().has(o.place);
  if (o.aud === 'cust') return !!S.stamps[o.place];
  if (o.aud === 'reg') return (S.stamps[o.place]?.total || 0) >= 2;
  if (o.aud === 'int') return (S.me.interests || []).some(i => (INT_CAT[i] || []).includes(P(o.place)?.cat)) || myFavs().has(o.place) || likesPlace(P(o.place));
  return false;
}
const myOffers = () => { const seen = new Set(); return S.offers.filter(o => P(o.place) && seesOffer(o)).filter(o => { const k = o.place + '|' + (o.title || '').trim().toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); };
function offerCard(o){
  const p = P(o.place); const pct = o.old ? Math.round((1 - o.price / o.old) * 100) : 0;
  const tag = o.aud === 'all' ? '' : `<span class="badge fav">${ic('heart', 12)}${o.aud === 'fav' ? 'Pro fanoušky' : 'Pro vás'}</span>`;
  return `<button class="ocard" data-a="offer" data-id="${o.id}"><div style="position:relative">${photo(o.img || p.img, p.ic)}<div class="tags">${pct > 0 ? `<span class="badge acc">−${pct} %</span>` : ''}${tag}</div></div>
    <div class="bd"><span class="small muted">${esc(p.name)} · ${p.dist}</span><b style="font-size:14.5px;line-height:1.25">${esc(o.title)}</b><div class="price"><b>${kc(o.price)} Kč</b>${o.old ? `<s>${kc(o.old)} Kč</s>` : ''}</div></div></button>`;
}
function placeRow(p){
  return `<button class="listrow" data-a="place" data-id="${p.id}">${photo(p.img, p.ic)}<span class="tx"><b>${esc(p.name)}</b><span class="small muted">${[esc(p.sub || p.cat), p.unv ? 'neověřeno' : '', p.mall ? 'OC Olympia' + (areaDist(p) ? ' · ' + areaDist(p) : '') : (areaDist(p) || p.dist), p.open].filter(Boolean).join(' · ')}</span>${p.rating ? `<span class="small"><b style="font-size:12.5px">${String(p.rating).replace('.', ',')}</b> ${stars(p.rating)} <span class="muted">(${kc(p.reviews)})</span></span>` : `<span class="badge ok" style="align-self:flex-start">Nově v Tappni</span>`}</span>${myFavs().has(p.id) ? `<span style="color:var(--pink)">${ic('heart', 18, 'fill')}</span>` : ic('chev', 16)}</button>`;
}
const totalStamps = () => Object.values(S.stamps).reduce((a, s) => a + (s.count || 0), 0);
const walletCard = () => `<div style="border-radius:22px;padding:18px;background:linear-gradient(135deg,#0B0D12 0%,#2A1A63 100%);color:#fff;display:flex;flex-direction:column;gap:22px">
  <div class="between"><b style="font-size:18px">tappni</b><span class="small" style="opacity:.75">${S.me.plus ? 'Plus · ' : ''}Kód ${esc(S.me.code)}</span></div>
  <div class="between" style="align-items:flex-end"><div><div style="font-size:32px;font-weight:800;letter-spacing:-.02em">${kc(S.me.points || 0)}</div><div class="small" style="opacity:.75">bodů · ${totalStamps()} razítek v ${Object.values(S.stamps).filter(s => s.count).length} podnicích</div></div>
  <button class="btn sm" data-a="tapsheet" style="background:rgba(255,255,255,.16);border:0;color:#fff">${ic('nfc', 18)}Přiložit</button></div></div>`;

function parseDM(s){ const iso = String(s || '').match(/^\d{4}-(\d{2})-(\d{2})$/); const m = iso ? [0, iso[2], iso[1]] : String(s || '').match(/(\d{1,2})\.\s*(\d{1,2})/); if (!m) return null; const t = new Date(); t.setHours(0, 0, 0, 0); let d = new Date(t.getFullYear(), +m[2] - 1, +m[1]); if (d < t) d = new Date(t.getFullYear() + 1, +m[2] - 1, +m[1]); return Math.round((d - t) / DAY); }
function reminders(){
  const out = [];
  (S.me.people || []).forEach((p, i) => { const nd = p.nd || svatekOf(p.name); if (!nd) return; const n = parseDM(nd[1] + '. ' + nd[0] + '.'); if (n !== null && n <= 14) out.push({k:'person', i, ic:'star', col:'var(--gold)', bg:'var(--warnSoft)', t:`${p.name} má ${n === 0 ? 'dnes' : `za ${n} ${n === 1 ? 'den' : n < 5 ? 'dny' : 'dní'}`} svátek`, s:`${nd[1]}. ${nd[0]}.${p.rel ? ' · ' + esc(p.rel.toLowerCase()) : ''} · květiny, dárek nebo přání`, n}); });
  (S.me.people || []).forEach((p, i) => { const n = parseDM(p.date); if (n !== null && n <= 30) out.push({k:'person', i, ic:'gift', col:'var(--pink)', bg:'var(--pinkSoft)', t:`${p.name} má ${n === 0 ? 'dnes' : `za ${n} ${n === 1 ? 'den' : n < 5 ? 'dny' : 'dní'}`} narozeniny`, s:`Má rád(a): ${(p.likes || []).join(', ').toLowerCase() || 'doplňte zájmy'} · tipy na dárek`, n}); });
  const own = parseDM(S.me.birthday); if (own !== null && own <= 45) out.push({k:'bday', ic:'users', col:'var(--warn)', bg:'var(--warnSoft)', t:`Za ${own} dní máte narozeniny`, s:'Kde slavit · nabídky na oslavu', n:own});
  ROUT.forEach(r => { const val = (S.me.routines || {})[r.id]; const days = +val; if (!days) return; const v = S.visits.find(x => x.status === 'ok' && P(x.placeId)?.cat === r.cat); if (!v) return; const ago_ = Math.round((now() - v.created) / DAY); if (ago_ >= days - 3) out.push({k:'svc', id:v.placeId, ic:r.ic, col:'var(--accentT)', bg:'var(--soft)', t:`${r.t}: blíží se další termín`, s:`Naposledy před ${ago_} dny v ${esc(P(v.placeId).name)}`, n:5}); });
  if (false) PL().filter(p => p.interval).forEach(p => { const v = S.visits.find(x => x.placeId === p.id && x.status === 'ok'); if (!v) return; const days = Math.round((now() - v.created) / DAY); if (days >= p.interval - 3) out.push({k:'svc', id:p.id, ic:p.ic, col:'var(--accentT)', bg:'var(--soft)', t:`Je čas zase zajít: ${p.name}`, s:`Naposledy před ${days} dny · obvykle po ${p.interval} dnech`, n:5}); });
  const mth = new Date().getMonth(), tyr = (S.me.routines || {}).tyres; if (S.me.car && tyr !== '0'){ if ((mth >= 9 || mth <= 1) && /letn/i.test(S.me.car.tyres || '')) out.push({k:'tyres', ic:'car', col:'var(--ok)', bg:'var(--okSoft)', t:'Přezutí na zimní pneu', s:`${esc(S.me.car.name)} · máte letní, pod 7 °C už nestačí`, n:7}); if (mth >= 2 && mth <= 4 && /zimn/i.test(S.me.car.tyres || '')) out.push({k:'tyres', ic:'car', col:'var(--ok)', bg:'var(--okSoft)', t:'Přezutí na letní pneu', s:`${esc(S.me.car.name)} · nad 7 °C je čas na letní`, n:7}); }
  if (S.me.car && S.me.car.svc && (S.me.routines || {}).service !== '0'){ const sm = S.me.car.svc.match(/^(\d{4})-(\d{2})$/); if (sm){ const due = new Date(+sm[1] + 1, +sm[2] - 1, 1), n = Math.round((due - now()) / DAY); if (n <= 45) out.push({k:'svc', id:'servis', ic:'wrench', col:'var(--accentT)', bg:'var(--soft)', t:`Roční servis ${n < 0 ? 'je po termínu' : `za ${n} dní`}`, s:`${esc(S.me.car.name)} · poslední servis ${+sm[2]}/${sm[1]}`, n}); } }
  if (S.me.car && S.me.car.stk && (S.me.routines || {}).service !== '0'){ const ym = S.me.car.stk.match(/^(\d{4})-(\d{2})$/), m = ym ? [0, ym[2], ym[1]] : S.me.car.stk.match(/(\d{1,2})\s*\/\s*(\d{4})/); if (m){ const d = new Date(+m[2], +m[1] - 1, 1); const n = Math.round((d - now()) / DAY); if (n <= 60) out.push({k:'stk', ic:'wrench', col:'var(--warn)', bg:'var(--warnSoft)', t:`STK ${n < 0 ? 'propadla' : `za ${n} dní`}`, s:'Autoservis Novák · příprava na STK', n}); } }
  (S.me.contracts || []).forEach((c, i) => { if (FIN_RE.test(c.type)) return; const n = monthsLeft(c.end); if (n === null || n > 75) return; const T = CTYPES.find(x => x[0] === c.type) || CTYPES[CTYPES.length - 1];
    out.push({k:'ctr', i, ic:T[1], col:'var(--gold)', bg:'var(--warnSoft)', t:`${c.type}: ${n < 0 ? 'smlouva už skončila' : `končí za ${n} dní`}`, s:`${c.who ? esc(c.who) + ' · ' : ''}${ymText(c.end)} · najdeme lepší nabídku`, n}); });
  (S.me.custom || []).forEach((c, i) => { const n = customDays(c); if (n !== null && n <= (c.lead || 14)) out.push({k:'custom', i, ic:CUSTIC[c.kind] || 'clock', col:'var(--accentT)', bg:'var(--soft)', t:`${c.t}: ${n === 0 ? 'dnes' : `za ${n} ${n === 1 ? 'den' : n < 5 ? 'dny' : 'dní'}`}`, s:`${fmtYMD(c.date)}${c.yearly ? ' · každý rok' : ''}`, n}); });
  (S.me.goEvents || []).forEach(id => { const e = EVT.find(x => x.id === id); if (e && e.d <= 2 && P(e.place)) out.push({k:'ev', id, ic:'star', col:'var(--gold)', bg:'var(--warnSoft)', t:`${e.d === 0 ? 'Dnes' : e.d === 1 ? 'Zítra' : 'Pozítří'}: ${e.t}`, s:`${P(e.place).name} · ${e.time}`, n:e.d}); });
  return out.sort((a, b) => a.n - b.n);
}
const hhmm = t => { const d = new Date(t); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
const isToday = t => new Date(t).toDateString() === new Date().toDateString();
const flashLbl = o => o.type === 'flash' && o.until ? `⚡ ${isToday(o.until) ? 'jen dnes' : 'do ' + fmtD(o.until)} do ${hhmm(o.until)}` : '';
function oc2(o){
  const p = P(o.place); const pct = o.old ? Math.round((1 - o.price / o.old) * 100) : 0; const fl = flashLbl(o);
  return `<button class="oc2" data-a="offer" data-id="${o.id}"><span style="position:relative;display:block">${photo(o.img || p.img, p.ic)}${pct > 0 ? `<span class="pct">−${pct} %</span>` : ''}</span>
   <span class="bd"><b style="font-size:14px;line-height:1.3">${esc(o.title)}</b><span class="small muted">${esc(p.name)}${o.aud !== 'all' ? ' · jen pro vás' : ''}</span>${fl ? `<span class="flash">${fl}</span>` : `<span style="font-weight:800;font-size:14px">${kc(o.price)} Kč${o.old ? ` <s class="small muted" style="font-weight:600">${kc(o.old)}</s>` : ''}</span>`}</span></button>`;
}
function club(p){
  const c = stampCount(p.id), of = p.of || 10, done = c >= of, pct = Math.min(100, Math.round(c / of * 100)), left = Math.max(0, of - c);
  return `<button class="club" data-a="place" data-id="${p.id}">${photo(p.img, p.ic, '', 'width:44px;height:44px;border-radius:13px;flex:none')}
   <span class="cl-tx"><b>${esc(p.name)}</b><span class="${done ? 'cl-ok' : ''}">${done ? `${ic('gift', 12)} Odměna čeká: ${esc(p.reward || 'odměna')}` : c ? `ještě ${left} do: ${esc(p.reward || 'odměny')}` : esc(p.reward || 'Sbírejte razítka')}</span></span>
   <span class="cl-ring ${done ? 'done' : ''}" style="--p:${pct}"><b>${Math.min(c, of)}</b><small>/${of}</small></span>
   <span class="cl-heart">${ic('heart', 13, 'fill')}</span></button>`;
}
function uRender(){
  const top = S.stack[S.stack.length - 1];
  $('#view').innerHTML = top === '#act' ? vActivity() : top ? vPlace(top) : ({home:vHome, discover:vDiscover, card:vCard, ai:vAI, me:vMe})[S.tab]();
  $('#nav').innerHTML = [['home','home','Domů'],['discover','tag','Nabídky'],['card','qr','Karta'],['ai','spark','Asistent'],['me','user','Já']].map(([k, i, l]) => k === 'card'
    ? `<button class="mid" data-a="tab" data-id="card" aria-current="${k === S.tab && !top ? 'page' : 'false'}" aria-label="Karta"><i>${ic('qr', 24)}${l}</i><span>${l}</span></button>`
    : `<button data-a="tab" data-id="${k}" aria-current="${k === S.tab && !top ? 'page' : 'false'}">${ic(i, 23)}<span>${l}</span></button>`).join('');
  const f = $('#aiform'); if (f) f.addEventListener('submit', e => { e.preventDefault(); const v = $('#aiq').value.trim(); if (v) ask(v); });
}
/* ---------- avatar ---------- */
const AVS = [['🦊','#FF9A5A','#E2582B'],['🐼','#A79FC4','#4B5675'],['🐻','#C98B5E','#8A5532'],['🐱','#FFC46B','#E08A1E'],['🦁','#FFD24D','#D99A14'],['🐸','#7BE08F','#2E9E4F'],['🐨','#A8B8D8','#5D6E95'],['🐶','#F0B37E','#B9743A'],['🚀','#6E95FF','#3A63E3'],['⚡','#FFE066','#F2A93B'],['🌸','#FF9FC2','#E0507F'],['😎','#7FD4FF','#2C8FD6']];
function avatar(m = S.me, n = 44, edit = false){
  const a = m?.avatar || '', p = a.startsWith('p:') ? AVS[+a.slice(2)] : null;
  const inner = a.startsWith('data:') ? `<img src="${a}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`
    : p ? `<span style="font-size:${Math.round(n * .52)}px;line-height:1">${p[0]}</span>` : `<b style="font-size:${Math.round(n * .36)}px">${initials(m?.name)}</b>`;
  const bg = p ? `linear-gradient(160deg,${p[1]},${p[2]})` : 'linear-gradient(160deg,#3A4E9E,#1A2556)';
  return `<span class="avatar" style="width:${n}px;height:${n}px;background:${bg}">${inner}${edit ? `<i class="av-edit">${ic('plus', Math.round(n * .2))}</i>` : ''}</span>`;
}
function avatarSheet(){
  openSheet(`${sheetHead('Profilová fotka', 'Vlastní fotka nebo veselý avatar')}
   <div style="display:flex;justify-content:center;margin:4px 0 6px">${avatar(S.me, 96)}</div>
   <label class="btn primary full" style="cursor:pointer">${ic('plus', 18)}Nahrát vlastní fotku<input type="file" id="avfile" accept="image/*" style="display:none"></label>
   <span class="lb" style="margin-top:4px">Nebo si vyberte avatara</span>
   <div class="avgrid">${AVS.map((p, i) => `<button class="avopt ${S.me.avatar === 'p:' + i ? 'on' : ''}" data-a="avpick" data-id="${i}" style="background:linear-gradient(160deg,${p[1]},${p[2]})" aria-label="Avatar ${i + 1}">${p[0]}</button>`).join('')}</div>
   ${S.me.avatar ? `<button class="btn full" data-a="avpick" data-id="">Odebrat fotku</button>` : ''}`);
}
async function avatarFile(file){
  if (!file) return; const url = URL.createObjectURL(file), img = new Image();
  img.onload = async () => { const s = 256, c = document.createElement('canvas'); c.width = c.height = s; const k = Math.max(s / img.width, s / img.height), w = img.width * k, h = img.height * k;
    c.getContext('2d').drawImage(img, (s - w) / 2, (s - h) / 2, w, h); URL.revokeObjectURL(url);
    const data = c.toDataURL('image/jpeg', .82); try { await API.upd('users', S.auth.uid, {avatar:data}); closeSheet(); toast('Fotka uložena', 'check'); } catch (x) { err(x); } };
  img.onerror = () => toast('Fotku se nepodařilo načíst', 'close'); img.src = url;
}
/* ---------- další věrnostní karty (obchody) ---------- */
const XSTORES = [['Billa','#FFD200'],['Penny','#D7261E'],['Albert','#0A8FD8'],['Lidl','#0A4BA0'],['Kaufland','#D3111B'],['Tesco','#0A5296'],['Globus','#14883E'],['Makro','#0B3B7C'],
 ['dm','#1F4F9C'],['Rossmann','#C21A2E'],['Teta','#D6157B'],['Dr.Max','#0B8BC9'],['BENU','#14915A'],['MOL Move','#C9A65A'],['Shell','#F5C400'],['OMV','#0B3D78'],['Orlen','#D3141B'],
 ['IKEA','#0B58A3'],['Hornbach','#F08A1C'],['OBI','#F26F12'],['Bauhaus','#C8141C'],['Decathlon','#0B7CC0'],['Sportisimo','#D0142A'],['CCC','#C3122D'],['Notino','#2A2A2A'],
 ['Datart','#C8141C'],['Action','#0A6CC2'],['KiK','#D31527'],['Pepco','#1D1D1D'],['Auto Kelly','#F2D200'],['Bageterie Boulevard','#D8A800'],['Ovocný Světozor','#D3101B'],['Bambule','#0B6FB6']];
const XTONES = ['#5B30E0','#14883E','#C9A65A','#D7261E','#7A4FD8','#1D1D1D','#0A8FD8','#D6157B'];
const lumi = h => { const n = parseInt(h.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; return (.299 * r + .587 * g + .114 * b) / 255; };
const xFmtLabel = f => f === 'qr' ? 'QR kód' : 'Čárový kód';
function xcardHtml(c, cls = ''){
  const t = c.tone || '#5B30E0', light = lumi(t) > .62, fg = light ? '#14171F' : '#fff';
  const tail = (c.num || '').replace(/\s/g, '').slice(-4);
  return `<div class="tcard-wrap ${cls}"><div class="tcard xcard" style="--xt:${t};color:${fg}">
   <i class="tc-holo"></i><i class="tc-lines"></i>
   <div class="tc-top"><b class="xc-name">${esc(c.store)}</b><span class="xc-mark">${markSvg(18, 'currentColor', 'currentColor')}<small>tappni</small></span></div>
   <div class="tc-mid"><span class="xc-code">${c.fmt === 'qr' ? ic('qr', 22) : '<i></i><i></i><i></i><i></i><i></i><i></i><i></i>'}</span></div>
   <div class="tc-bot"><span><small>Věrnostní karta</small><b>•••• ${esc(tail || '····')}</b></span><span style="text-align:right"><small>Uloženo v</small><b>Tappni</b></span></div></div></div>`;
}
const loadScript = (src, glob) => window[glob] ? Promise.resolve(window[glob]) : new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = () => res(window[glob]); s.onerror = () => rej(new Error('Knihovnu se nepodařilo načíst')); document.head.appendChild(s); });
const JSB = 'https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.6/JsBarcode.all.min.js', ZXU = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';
function eanOk(d){ if (!/^\d{13}$/.test(d)) return false; let s = 0; for (let i = 0; i < 12; i++) s += +d[i] * (i % 2 ? 3 : 1); return (10 - s % 10) % 10 === +d[12]; }
async function drawCode(box, c){
  const num = (c.num || '').trim(); if (!num){ box.innerHTML = ''; return; }
  if (c.fmt === 'qr'){ try { const q = qrcode(0, 'M'); q.addData(num); q.make(); box.innerHTML = q.createSvgTag({cellSize:6, margin:1}); } catch (e) { box.innerHTML = ic('qr', 150); } return; }
  try { await loadScript(JSB, 'JsBarcode'); const d = num.replace(/\s/g, ''); box.innerHTML = '<svg></svg>';
    const fmt = eanOk(d) ? 'EAN13' : /^\d{8}$/.test(d) ? 'EAN8' : 'CODE128';
    try { JsBarcode(box.firstChild, d, {format:fmt, displayValue:false, height:110, margin:26, width:2.4, background:'#ffffff'}); } catch (e) { JsBarcode(box.firstChild, d, {format:'CODE128', displayValue:false, height:110, margin:24, width:2, background:'#ffffff'}); }
  } catch (e) { box.innerHTML = `<span class="small" style="color:#5E6573">Čárový kód se načte po připojení k internetu</span>`; }
}
const spaced = n => { const d = (n || '').replace(/\s/g, ''); return /^\d+$/.test(d) ? d.replace(/(\d{4})(?=\d)/g, '$1 ') : (n || ''); };
/* přidání / úprava karty */
function xAddSheet(step = 0){
  const f = S.xf = S.xf || {store:'', tone:'', num:'', fmt:'bar', q:''};
  if (step === 0){
    const q = norm(f.q), list = XSTORES.filter(s => !q || norm(s[0]).includes(q));
    openSheet(`${sheetHead('Přidat věrnostní kartu', 'Vyberte obchod – kartu pak naskenujete nebo opíšete')}
     <label class="row" style="background:var(--card);border:1px solid var(--line);border-radius:14px;padding:0 14px;min-height:48px">${ic('search', 18)}<input id="xq" class="input" style="border:0;padding:0;min-height:44px;background:transparent" placeholder="Hledat obchod" value="${esc(f.q)}" autocomplete="off"></label>
     <div class="xgrid">${list.map(([n, t]) => `<button class="xtile" data-a="xstore" data-id="${esc(n)}" style="--xt:${t};color:${lumi(t) > .62 ? '#14171F' : '#fff'}"><b>${esc(n)}</b></button>`).join('')}
      <button class="xtile other" data-a="xstore" data-id="">${ic('plus', 20)}<b>Jiná karta</b></button></div>`);
    return;
  }
  openSheet(`${sheetHead(f.edit ? 'Upravit kartu' : 'Nová karta', f.store || 'Vlastní karta')}
   <div style="display:flex;justify-content:center">${xcardHtml({store:f.store || 'Název karty', tone:f.tone, num:f.num, fmt:f.fmt}, 'xprev')}</div>
   ${f.custom ? `<div><label class="lb" for="xname">Název karty</label><input id="xname" class="input" style="margin-top:6px" placeholder="Např. Kavárna Slávie" value="${esc(f.store)}"></div>
     <div><span class="lb">Barva karty</span><div class="xtones">${XTONES.map(t => `<button data-a="xtone" data-id="${t}" style="background:${t}" aria-pressed="${f.tone === t}" aria-label="Barva"></button>`).join('')}</div></div>` : ''}
   <div class="row" style="gap:8px"><button class="btn primary" style="flex:1" data-a="xscan">${ic('qr', 18)}Naskenovat</button><label class="btn ghost3d" style="flex:1;min-height:46px;cursor:pointer">${ic('cam', 18)}Z fotky<input type="file" id="xphoto" accept="image/*" style="display:none"></label></div>
   <div><label class="lb" for="xnum">Číslo karty</label><input id="xnum" class="input" style="margin-top:6px;font:700 17px 'Inter',var(--f);letter-spacing:.08em" inputmode="text" placeholder="Opište číslo pod čárovým kódem" value="${esc(f.num)}" autocomplete="off"></div>
   <div class="seg" style="grid-template-columns:1fr 1fr">${[['bar','Čárový kód'],['qr','QR kód']].map(([k, l]) => `<button data-a="xfmt" data-id="${k}" aria-pressed="${f.fmt === k}">${l}</button>`).join('')}</div>
   <button class="btn primary full" style="min-height:52px" data-a="xsave">${ic('check', 18)}${f.edit ? 'Uložit změny' : 'Uložit kartu'}</button>`);
}
const xRead = () => { if (!S.xf) return; const n = $('#xnum'), nm = $('#xname'); if (n) S.xf.num = n.value.trim(); if (nm) S.xf.store = nm.value.trim(); };
/* vlastní čtečka Code 128 – zvládne i kód s úzkým bílým okrajem (např. MOL Move) */
const C128P = '212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,114131,311141,411131,211412,211214,211232,2331112'.split(',');
function c128Runs(runs){
  const P = {}; C128P.forEach((p, i) => P[p] = i);
  const sym = (i, n = 6) => { const seg = runs.slice(i, i + n); if (seg.length < n) return null; const tot = seg.reduce((a, b) => a + b, 0), m = tot / (n === 7 ? 13 : 11); const k = seg.map(x => Math.max(1, Math.min(4, Math.round(x / m)))); if (k.reduce((a, b) => a + b, 0) !== (n === 7 ? 13 : 11)) return null; return k.join(''); };
  for (let i = 0; i + 6 < runs.length; i += 2){
    const st = P[sym(i)]; if (st !== 103 && st !== 104 && st !== 105) continue;
    const vals = [st]; let j = i + 6, ok = false;
    while (j + 6 <= runs.length){ const s7 = sym(j, 7); if (s7 === C128P[106]){ ok = true; break; } const v = P[sym(j)]; if (v === undefined || v > 105) break; vals.push(v); j += 6; }
    if (!ok || vals.length < 3) continue;
    const chk = vals.pop(); let sum = vals[0]; for (let k = 1; k < vals.length; k++) sum += vals[k] * k; if (sum % 103 !== chk) continue;
    let set = st === 103 ? 'A' : st === 104 ? 'B' : 'C', out = '';
    for (let k = 1; k < vals.length; k++){ const v = vals[k];
      if (set === 'C'){ if (v < 100) out += String(v).padStart(2, '0'); else if (v === 100) set = 'B'; else if (v === 101) set = 'A'; }
      else { if (v === 99){ set = 'C'; continue; } if (v === 100 && set === 'A'){ set = 'B'; continue; } if (v === 101 && set === 'B'){ set = 'A'; continue; } if (v >= 96) continue; out += set === 'B' ? String.fromCharCode(v + 32) : (v < 64 ? String.fromCharCode(v + 32) : String.fromCharCode(v - 64)); } }
    if (out) return out;
  }
  return null;
}
function c128Canvas(c){
  const g = c.getContext('2d', {willReadFrequently:true}), W = c.width, H = c.height;
  for (let t = 0; t < 40; t++){ const y = Math.round(H * (.5 + (t % 2 ? 1 : -1) * Math.ceil(t / 2) * .012)); if (y < 0 || y >= H) continue;
    const d = g.getImageData(0, y, W, 1).data, L = []; let mn = 255, mx = 0;
    for (let x = 0; x < W; x++){ const v = (d[x * 4] * 299 + d[x * 4 + 1] * 587 + d[x * 4 + 2] * 114) / 1000; L.push(v); if (v < mn) mn = v; if (v > mx) mx = v; }
    if (mx - mn < 60) continue; const th = (mn + mx) / 2, runs = []; let cur = L[0] < th, n = 0, started = false;
    for (const v of L){ const b = v < th; if (!started){ if (b) { started = true; cur = true; n = 1; } continue; } if (b === cur) n++; else { runs.push(n); cur = b; n = 1; } }
    if (n) runs.push(n);
    const r = c128Runs(runs); if (r) return r;
    for (let i = 1; i < runs.length; i += 2){ if (runs[i] > 0){ const r2 = c128Runs(runs.slice(i + 1)); if (r2) return r2; } }
  }
  return null;
}
function c128Image(img){ const c = document.createElement('canvas'), s = Math.min(1, 1600 / Math.max(img.width, img.height)); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c128Canvas(c); }
async function xScan(){
  xRead(); const ov = document.createElement('div'); ov.className = 'cropov on scanov';
  ov.innerHTML = `<div class="crop-top"><button class="round" data-s="x" aria-label="Zavřít">${ic('close', 18)}</button><b>Naskenujte kód karty</b><span style="width:40px"></span></div>
   <div class="scan-vp"><video playsinline muted></video><i class="scan-frame"></i><i class="scan-line"></i></div><p class="small muted" style="text-align:center">Namiřte fotoaparát na čárový nebo QR kód na kartě</p>`;
  document.body.appendChild(ov);
  let reader; let stop = () => { try { reader && reader.reset(); } catch (e) {} ov.remove(); };
  ov.addEventListener('click', e => { if (e.target.closest('[data-s]')) stop(); });
  const vid = ov.querySelector('video'), cv = document.createElement('canvas'); let tick = setInterval(() => { if (!vid.videoWidth) return; cv.width = vid.videoWidth; cv.height = vid.videoHeight; cv.getContext('2d').drawImage(vid, 0, 0); const r = c128Canvas(cv); if (r){ clearInterval(tick); S.xf.num = r; S.xf.fmt = 'bar'; if (navigator.vibrate) navigator.vibrate(40); stop(); xAddSheet(1); toast('Kód načten', 'check'); } }, 350);
  const stop0 = stop; stop = () => { clearInterval(tick); stop0(); };
  try { const Z = await loadScript(ZXU, 'ZXing'); const hh = new Map(); hh.set(Z.DecodeHintType.TRY_HARDER, true); reader = new Z.BrowserMultiFormatReader(hh);
    await reader.decodeFromConstraints({video:{facingMode:'environment'}}, ov.querySelector('video'), (r) => { if (!r) return; const f = Z.BarcodeFormat[r.getBarcodeFormat()] || ''; S.xf.num = r.getText(); S.xf.fmt = /QR|AZTEC|DATA_MATRIX|PDF/.test(f) ? 'qr' : 'bar'; if (navigator.vibrate) navigator.vibrate(40); stop(); xAddSheet(1); toast('Kód načten', 'check'); });
  } catch (x) { stop(); toast('Fotoaparát není dostupný – zkuste fotku nebo číslo opsat', 'close'); }
}
async function xPhoto(file){
  if (!file) return; xRead(); const url = URL.createObjectURL(file);
  try { const img = new Image(); img.src = url; await img.decode(); let txt = null, fmt = 'bar';
    const own = c128Image(img); if (own) txt = own;
    if (!txt){ const Z = await loadScript(ZXU, 'ZXing'); const h = new Map(); h.set(Z.DecodeHintType.TRY_HARDER, true); const r = await new Z.BrowserMultiFormatReader(h).decodeFromImageUrl(url); const f = Z.BarcodeFormat[r.getBarcodeFormat()] || ''; txt = r.getText(); fmt = /QR|AZTEC|DATA_MATRIX|PDF/.test(f) ? 'qr' : 'bar'; }
    S.xf.num = txt; S.xf.fmt = fmt; xAddSheet(1); toast('Kód načten z fotky', 'check');
  } catch (x) { toast('Na fotce jsme kód nenašli – zkuste ostřejší fotku nebo číslo opsat', 'close'); } finally { URL.revokeObjectURL(url); }
}
async function xSave(){
  xRead(); const f = S.xf; if (!f.store){ toast('Vyplňte název karty', 'close'); return; } if (!f.num){ toast('Naskenujte kód nebo opište číslo karty', 'close'); return; }
  const L = [...(S.me.xcards || [])], card = {id:f.id || 'x' + Date.now().toString(36), store:f.store, tone:f.tone || XTONES[0], num:f.num, fmt:f.fmt, added:f.added || now()};
  const i = L.findIndex(c => c.id === card.id); i >= 0 ? L[i] = card : L.push(card);
  await API.upd('users', S.auth.uid, {xcards:L}); S.xf = null; closeSheet(); toast(`Karta ${card.store} uložena`, 'check');
}
/* ---------- ořez fotky ---------- */
function openCropper(file){
  if (!file) return; closeSheet();
  const rd = new FileReader();
  rd.onload = () => { const img = new Image(); img.onload = () => cropUI(img); img.onerror = () => toast('Fotku se nepodařilo načíst', 'close'); img.src = rd.result; };
  rd.readAsDataURL(file);
}
function cropUI(img){
  const ov = document.createElement('div'); ov.className = 'cropov';
  const V = Math.min(300, window.innerWidth - 60), s0 = V / Math.min(img.width, img.height), zMin = Math.min(img.width, img.height) / Math.max(img.width, img.height);
  ov.innerHTML = `<div class="crop-top"><button class="round" data-c="x" aria-label="Zrušit">${ic('close', 18)}</button><b>Upravte fotku</b><span style="width:40px"></span></div>
   <div class="crop-vp" style="width:${V}px;height:${V}px"><img alt="" src="${img.src}"><i class="crop-ring"></i></div>
   <p class="small muted" style="text-align:center">Posuňte fotku prstem, přibližte dvěma prsty nebo posuvníkem</p>
   <div class="crop-zoom">${ic('search', 16)}<input type="range" min="${zMin.toFixed(3)}" max="4" step="0.01" value="1" aria-label="Přiblížení">${ic('plus', 16)}</div>
   <button class="btn primary full" data-c="ok" style="min-height:54px">${ic('check', 18)}Použít fotku</button>`;
  document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('on'));
  const im = ov.querySelector('img'), vp = ov.querySelector('.crop-vp'), rg = ov.querySelector('input');
  let z = 1, tx = 0, ty = 0; const pts = new Map(); let pinch = null;
  const clamp = () => { const s = s0 * z, mx = Math.abs(img.width * s - V) / 2 + V * .3, my = Math.abs(img.height * s - V) / 2 + V * .3; tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty)); };
  const draw = () => { clamp(); const s = s0 * z; im.style.width = img.width * s + 'px'; im.style.height = img.height * s + 'px'; im.style.transform = `translate(${tx - img.width * s / 2 + V / 2}px,${ty - img.height * s / 2 + V / 2}px)`; rg.value = z; };
  draw();
  vp.addEventListener('pointerdown', e => { vp.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2){ const [a, b] = [...pts.values()]; pinch = {d:Math.hypot(a[0] - b[0], a[1] - b[1]), z}; } });
  vp.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const [px, py] = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2 && pinch){ const [a, b] = [...pts.values()]; z = Math.max(zMin, Math.min(4, pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d)); } else { tx += e.clientX - px; ty += e.clientY - py; } draw(); });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
  vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
  vp.addEventListener('wheel', e => { e.preventDefault(); z = Math.max(zMin, Math.min(4, z - e.deltaY * .002)); draw(); }, {passive:false});
  rg.addEventListener('input', () => { z = +rg.value; draw(); });
  const close = () => { ov.classList.remove('on'); setTimeout(() => ov.remove(), 250); };
  ov.addEventListener('click', async e => { const b = e.target.closest('[data-c]'); if (!b) return;
    if (b.dataset.c === 'x') return close();
    const s = s0 * z, k = 320 / V, c = document.createElement('canvas'); c.width = c.height = 320; const cx = c.getContext('2d');
    cx.fillStyle = '#241C44'; cx.fillRect(0, 0, 320, 320); const w = img.width * s, h = img.height * s;
    cx.drawImage(img, (V / 2 + tx - w / 2) * k, (V / 2 + ty - h / 2) * k, w * k, h * k);
    b.disabled = true; try { await API.upd('users', S.auth.uid, {avatar:c.toDataURL('image/jpeg', .85)}); close(); toast('Fotka uložena', 'check'); } catch (x) { b.disabled = false; err(x); } });
}
/* ---------- karta přes celou obrazovku (jako peněženka v iPhonu) ---------- */
// naposledy použité karty jsou vpředu (pamatuje si telefon)
const xUseGet = () => { try { return JSON.parse(localStorage.getItem('tp_xuse') || '{}'); } catch (e) { return {}; } };
function xUse(id){ try { const u = xUseGet(); u[id] = Date.now(); localStorage.setItem('tp_xuse', JSON.stringify(u)); } catch (e) {} }
function xOrder(L){ const u = xUseGet(); return [...L].sort((a, b) => (u[b.id] || 0) - (u[a.id] || 0)); }
// najde obchod v okolí (do 150 m), na který máte kartu
function xNearby(X, cb){
  const run = ll => { let best = null;
    for (const p of PL()){ const pl = placeLL(p); if (!pl) continue; const d = kmBetween(ll, pl); if (d > .15) continue;
      const nm = norm(p.name + ' ' + (p.brand || ''));
      for (const c of X){ const s = norm(c.store); if (s.length > 1 && new RegExp('(^|[^a-z0-9])' + s.replace(/[^a-z0-9 ]/g, '') + '($|[^a-z0-9])').test(nm) && (!best || d < best[0])) best = [d, c, p]; } }
    if (best) cb(best[1], best[2]); };
  if (HM.myLL && HM.myAt && Date.now() - HM.myAt < 120000) return run(HM.myLL);
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(pos => { HM.myLL = [pos.coords.latitude, pos.coords.longitude]; HM.myAt = Date.now(); run(HM.myLL); }, () => {}, {enableHighAccuracy:true, timeout:6000, maximumAge:60000});
}
function openWallet(fromEl, startId = ''){
  const m = S.me, X = xOrder(m.xcards || []), src = startId ? null : (fromEl?.querySelector('.tcard') || $('.hcard .tcard')), r0 = src ? src.getBoundingClientRect() : null;
  const pts = m.points || 0, li = lvlOf(pts), nx = LEVELS[li + 1], pct = nx ? Math.round((pts - LEVELS[li][1]) / (nx[1] - LEVELS[li][1]) * 100) : 100;
  const start = startId ? Math.max(0, X.findIndex(c => c.id === startId) + 1) : 0;
  const ov = document.createElement('div'); ov.className = 'wallet';
  ov.innerHTML = `<div class="w-bg"></div><div class="w-in">
   <div class="w-top"><span class="w-grab"></span>${X.length ? `<button class="round w-findb" data-w="find" aria-label="Najít kartu">${ic('search', 18)}<span>Najít kartu</span></button>` : ''}<button class="round" data-w="x" aria-label="Zavřít">${ic('close', 18)}</button></div>
   <div class="w-find" hidden><label class="dsearch">${ic('search', 18)}<input id="wfq" placeholder="Název obchodu, např. Lidl" autocomplete="off" aria-label="Najít kartu"></label><div class="w-flist"></div></div>
   <div class="w-here" hidden></div>
   <div class="w-cards" id="wcards"><div class="w-card">${myCard('wal')}</div>${X.map(c => `<div class="w-card">${xcardHtml(c, 'wal')}</div>`).join('')}</div>
   ${X.length > 8 ? `<div class="w-cnt small muted"><b>${start + 1}</b> / ${X.length + 1}</div>` : X.length ? `<div class="dots w-dots">${[0, ...X].map((_, k) => `<i class="${k === start ? 'on' : ''}"></i>`).join('')}</div>` : ''}
   <div class="w-body" id="wbody"></div></div>`;
  document.body.appendChild(ov); document.documentElement.style.overflow = 'hidden';
  const box = ov.querySelector('#wcards'), body = ov.querySelector('#wbody');
  let cur = -1;
  const show = n => { if (n === cur) return; cur = n; ov.querySelectorAll('.w-dots i').forEach((d, k) => d.classList.toggle('on', k === n)); const cn = ov.querySelector('.w-cnt b'); if (cn) cn.textContent = n + 1; if (n > 0) xUse(X[n - 1].id);
    if (n === 0){
      let qr = ''; try { const q = qrcode(0, 'M'); q.addData('TAPPNI:' + (m.code || '')); q.make(); qr = q.createSvgTag({cellSize:6, margin:1}); } catch (e) { qr = ic('qr', 150); }
      body.innerHTML = `<div class="w-nfc"><span class="w-ph">${ic('nfc', 26)}<i></i><i></i></span><b>Přiložte telefon ke čtečce</b><span class="small muted">nebo ukažte obsluze kód</span></div>
       <div class="w-qr">${qr}</div><b class="w-code">${esc((m.code || '').replace(/(.{3})/, '$1 '))}</b>
       <div class="w-lvl"><div class="between"><span class="tc-lv" style="margin:0">${LEVELS[li][0]}</span><span class="small muted">${nx ? `do úrovně ${nx[0].toLowerCase()} zbývá <b style="color:var(--text)">${kc(nx[1] - pts)} b.</b>` : 'nejvyšší úroveň'}</span></div><div class="w-bar"><i style="width:${pct}%"></i></div></div>
       <button class="btn primary full" data-w="tap">${ic('nfc', 18)}Jsem v podniku</button>
       ${X.length ? '' : `<button class="btn ghost3d full" data-w="add">${ic('plus', 18)}Přidat další věrnostní kartu</button>`}`;
    } else {
      const c = X[n - 1];
      body.innerHTML = `<div class="w-xpanel"><div class="w-xhead"><b>${esc(c.store)}</b><span>${xFmtLabel(c.fmt)}</span></div><div class="w-xcode ${c.fmt === 'qr' ? 'qr' : ''}"></div><b class="w-xnum">${esc(spaced(c.num))}</b></div>
       <span class="small muted" style="text-align:center">Ukažte kód u pokladny ${esc(c.store)} – načte se v jejich systému</span>
       <div class="row" style="gap:8px;width:100%"><button class="btn ghost3d" style="flex:1" data-w="edit" data-id="${c.id}">${ic('edit', 17)}Upravit</button><button class="btn ghost3d" style="flex:1" data-w="del" data-id="${c.id}">${ic('trash', 17)}Smazat</button></div>
       <button class="btn ghost3d full" data-w="add">${ic('plus', 18)}Přidat další kartu</button>`;
      drawCode(body.querySelector('.w-xcode'), c);
    }
    body.classList.remove('sw'); void body.offsetWidth; body.classList.add('sw');
  };
  box.addEventListener('scroll', () => { clearTimeout(box._t); box._t = setTimeout(() => show(Math.round(box.scrollLeft / box.clientWidth)), 50); }, {passive:true});
  if (start) box.scrollLeft = start * box.clientWidth; show(start);
  let touched = false; box.addEventListener('touchstart', () => touched = true, {passive:true});
  const goTo = n => { touched = true; box.style.scrollSnapType = 'none'; box.scrollLeft = n * box.clientWidth; box.style.scrollSnapType = ''; show(n); };
  const fp = ov.querySelector('.w-find'), fl = ov.querySelector('.w-flist'), near = {};
  const fList = q => { q = norm(q || ''); fl.innerHTML = X.map((c, i) => [c, i]).filter(([c]) => !q || norm(c.store).includes(q)).sort((a, b) => (!!near[b[0].id] - !!near[a[0].id])).map(([c, i]) => `<button class="w-fi" data-w="go" data-n="${i + 1}"><i style="background:${c.tone}">${esc(c.store.slice(0, 1))}</i><b>${esc(c.store)}</b>${near[c.id] ? '<span>tady jste</span>' : ''}</button>`).join('') || '<div class="small muted" style="padding:10px">Žádná karta neodpovídá</div>'; };
  ov.addEventListener('input', e => { if (e.target.id === 'wfq') fList(e.target.value); });
  // poloha: když stojíte u obchodu, jehož kartu máte, otevře se rovnou ona
  if (X.length) xNearby(X, (c, p) => { near[c.id] = 1; if (!fp.hidden) fList($('#wfq')?.value);
    if (touched || startId) return; const i = X.indexOf(c) + 1; goTo(i);
    const h = ov.querySelector('.w-here'); h.innerHTML = `${ic('pin', 15)}<span>Jste u <b>${esc(p.name)}</b> – karta ${esc(c.store)} je připravená</span>`; h.hidden = false; });
  const card = box.children[start].querySelector('.tcard-wrap'), r1 = card.getBoundingClientRect();
  if (r0){ const k = r0.width / r1.width; card.style.transformOrigin = 'top left'; card.style.transform = `translate(${r0.left - r1.left}px,${r0.top - r1.top}px) scale(${k})`; src.style.visibility = 'hidden'; }
  requestAnimationFrame(() => requestAnimationFrame(() => { ov.classList.add('on'); card.style.transition = 'transform .55s cubic-bezier(.2,.9,.25,1)'; card.style.transform = 'none'; }));
  const close = () => { ov.classList.remove('on'); const c0 = box.children[cur]?.querySelector('.tcard-wrap');
    if (r0 && cur === 0 && c0){ const r1b = c0.getBoundingClientRect(), k = r0.width / r1b.width; c0.style.transformOrigin = 'top left'; c0.style.transform = `translate(${r0.left - r1b.left}px,${r0.top - r1b.top}px) scale(${k})`; } else box.style.opacity = '0';
    setTimeout(() => { ov.remove(); if (src) src.style.visibility = ''; document.documentElement.style.overflow = ''; }, 480); };
  ov.addEventListener('click', async e => { const b = e.target.closest('[data-w]'); if (!b) return; const w = b.dataset.w;
    if (w === 'x') close();
    if (w === 'find'){ fp.hidden = !fp.hidden; if (!fp.hidden){ fList(''); setTimeout(() => $('#wfq')?.focus(), 50); } }
    if (w === 'go'){ goTo(+b.dataset.n); fp.hidden = true; }
    if (w === 'tap'){ close(); setTimeout(tapSheet, 480); }
    if (w === 'add'){ close(); S.xf = null; setTimeout(() => xAddSheet(0), 480); }
    if (w === 'edit'){ const c = X.find(x => x.id === b.dataset.id); close(); S.xf = {...c, edit:true, custom:!XSTORES.some(s => s[0] === c.store), q:''}; setTimeout(() => xAddSheet(1), 480); }
    if (w === 'del'){ if (!b.classList.contains('sure')){ b.classList.add('sure'); b.innerHTML = `${ic('trash', 17)}Opravdu smazat?`; return; }
      await API.upd('users', S.auth.uid, {xcards:X.filter(x => x.id !== b.dataset.id)}).catch(err); close(); toast('Karta smazána', 'check'); } });
  let y0 = null; const inn = ov.querySelector('.w-in');
  inn.addEventListener('touchstart', e => { if (inn.scrollTop <= 0 && !e.target.closest('.w-cards')) y0 = e.touches[0].clientY; }, {passive:true});
  inn.addEventListener('touchmove', e => { if (y0 === null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) inn.style.transform = `translateY(${dy * .6}px)`; }, {passive:true});
  inn.addEventListener('touchend', e => { if (y0 === null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; inn.style.transition = 'transform .25s'; inn.style.transform = ''; setTimeout(() => inn.style.transition = '', 260); if (dy > 110) close(); });
}
/* ---------- úrovně a profil ---------- */
const LEVELS = [['ČLEN', 0, '#A79FC4'], ['STŘÍBRNÝ', 300, '#C9D3E8'], ['ZLATÝ VIP', 1000, '#F2C14E']];
const lvlOf = p => LEVELS.reduce((a, l, i) => p >= l[1] ? i : a, 0);
function profileDone(m = S.me){
  const it = [['avatar', 'Fotka', !!m.avatar, 'avatar'], ['where', 'Okolí', !!m.home, 'where'], ['about', 'O mně', !!m.birthday || !!m.life, 'about'], ['int', 'Zájmy', (m.interests || []).length >= 3, 'interests'], ['home', 'Domácnost', !!m.household, 'home'], ['people', 'Blízcí', (m.people || []).length > 0, 'dates'], ['notify', 'Upozornění', !!m.onboarded, 'notify']];
  return {it, pct:Math.round(it.filter(x => x[2]).length / it.length * 100)};
}
function levelTrack(p){
  const li = lvlOf(p), max = LEVELS[2][1], pos = x => Math.min(100, x / max * 100);
  const nx = LEVELS[li + 1];
  return `<div class="ltrack"><div class="lt-bar"><i style="width:${pos(p)}%"></i>${LEVELS.map((l, i) => `<span class="lt-node ${i <= li ? 'on' : ''}" style="left:${pos(l[1])}%;--lc:${l[2]}">${i === 2 ? ic('star', 13) : i === 1 ? ic('check', 12) : ic('user', 12)}</span>`).join('')}</div>
   <div class="lt-lbl">${LEVELS.map((l, i) => `<span style="left:${pos(l[1])}%" class="${i === li ? 'cur' : ''}">${l[0]}</span>`).join('')}</div>
   <p class="lt-txt">${nx ? `Do úrovně <b>${nx[0].toLowerCase()}</b> zbývá <b>${kc(nx[1] - p)} bodů</b> · každá návštěva +20` : '<b>Máte nejvyšší úroveň</b> · VIP nabídky jsou vaše'}</p></div>`;
}
function myCard(cls = ''){
  const m = S.me, d = m.created ? new Date(m.created) : new Date();
  return tcard({cls, name:(m.name || '').toUpperCase(), num:'TP ' + (m.code || '').replace(/(.{3})/, '$1 · '), level:LEVELS[lvlOf(m.points || 0)][0], pts:kc(m.points || 0), since:String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getFullYear()).slice(2)});
}
/* ---------- uvítání po registraci ---------- */
function vWelcome(){
  $('#nav').innerHTML = ''; const m = S.me, pd = profileDone();
  $('#view').innerHTML = `<div class="auth ctr wl" style="justify-content:flex-start;gap:12px;padding-top:calc(22px + env(safe-area-inset-top));padding-bottom:calc(22px + env(safe-area-inset-bottom));height:100vh;height:100dvh;box-sizing:border-box;overflow:hidden">
   <div class="confetti">${Array.from({length:22}, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 7) * .18}s;--c:${['#F2C14E','#7B5CFF','#3DDC97','#FF7EA8','#E5484D'][i % 5]}"></i>`).join('')}</div>
   <button class="wl-av bnc" data-a="avatar" style="animation-delay:.1s">${avatar(m, 84, true)}</button>
   <span class="small fup" style="color:var(--accentT);font-weight:800;animation-delay:.25s">${m.avatar ? 'Krásná fotka!' : 'Klepnutím přidáte fotku nebo avatara'}</span>
   <h1 class="fup" style="font-size:27px;line-height:1.12;animation-delay:.35s">Vítejte v Tappni,<br><span style="color:var(--gold)">${esc(first(m.name))}!</span></h1>
   <div class="fup" style="width:100%;animation-delay:.5s">${myCard('wlc')}</div>
   <div class="wl-box fup" style="animation-delay:.7s"><div class="row" style="gap:12px"><span class="pring" style="--p:${pd.pct}"><b>${pd.pct} %</b></span><span style="flex:1;text-align:left"><b style="display:block;font-size:15px">Nastavte si profil za 2 minuty</b><span class="small muted">Pohlídám narozeniny blízkých, smlouvy i servis a ukážu akce na míru.</span></span></div>
    <div class="wl-bonus">${ic('gift', 15)} Za dokončení profilu <b>+100 bodů</b></div></div>
   <div class="fup" style="margin-top:auto;width:100%;display:flex;flex-direction:column;gap:12px;animation-delay:.85s"><button class="btn primary full" style="min-height:54px;font-size:16px" data-a="wlsetup">Nastavit profil teď ${ic('chev', 17)}</button><button class="btn ghost3d full" data-a="wllater">Až později</button></div></div>`;
}
/* ---------- dashboard ---------- */
function vHome(){
  const m = S.me, R = reminders(), favs = myFavs(), offers = myOffers(), pts = m.points || 0, pd = profileDone();
  const cats = new Set((m.interests || []).flatMap(i => INT_CAT[i] || [])); const score = o => (o.type === 'flash' ? 2 : 0) + (o.aud !== 'all' ? 1 : 0) + (cats.has(P(o.place)?.cat) ? 1 : 0) + (favs.has(o.place) ? 1 : 0);
  const list = [...offers].sort((x, y) => score(y) - score(x)), clubs = myClubs();
  const up = S.bookings.filter(b => !['done','deny'].includes(b.status)).slice(0, 3);
  const hr = new Date().getHours(), hi = hr < 10 ? 'Dobré ráno' : hr < 18 ? 'Dobrý den' : 'Dobrý večer';
  const qa2 = (i, col, t, d, a, id = '') => `<button class="qa2" data-a="${a}" data-id="${id}" style="--t:${col}"><span class="qa2-i">${ic(i, 21)}</span><b>${t}</b><small>${d}</small></button>`;
  const qa = (i, col, t, a, id = '') => `<button class="qa" data-a="${a}" data-id="${id}">${key3d(i, col, 50)}<span>${t}</span></button>`;
  return `<div class="view dv">
   <div class="dhead dh2"><div class="between"><button class="row" data-a="avatar" style="border:0;background:none;padding:0;gap:12px;color:var(--text);text-align:left">${avatar(m, 46, !m.avatar)}<span><span class="small muted" style="font-weight:600">${hi}</span><b style="display:block;font-size:21px">${esc(first(m.name))}</b></span></button>
     ${(() => { const u = notifs().filter(n => !n.read).length; if (u > (S.bellSeen ?? u)) S.ringUntil = now() + 2500; const ring = now() < (S.ringUntil || 0) ? ' ring' : ''; S.bellSeen = u; return `<button class="round bell${u ? ' has' : ''}${ring}" data-a="notifs" aria-label="Upozornění" style="background:var(--card2);border:0;position:relative">${ic('bell', 19)}${u ? `<i class="dotn">${u > 9 ? '9+' : u}</i>` : ''}</button>`; })()}</div>
    <button class="hcard" data-a="wallet" aria-label="Otevřít kartu">${myCard('home')}</button>
    <span class="hc-hint">${ic('nfc', 13)}Klepněte na kartu a ukažte ji u pokladny</span></div>
   <div class="qarow3">${qa2('nfc', '#7FD8BE', 'Jsem v podniku', 'Razítko a body', 'tapsheet')}${qa2('tag', '#F2A3A0', 'Akce okolo', (n => `${n} ${n === 1 ? 'nabídka' : n > 1 && n < 5 ? 'nabídky' : 'nabídek'}`)(myOffers().length), 'tab', 'discover')}${qa2('spark', '#E9C98A', 'Asistent', 'Poradí a najde', 'tab', 'ai')}</div>
   ${pd.pct < 100 ? `<button class="pcard" data-a="profile"><span class="pring" style="--p:${pd.pct}"><b>${pd.pct} %</b></span><span style="flex:1;min-width:0;text-align:left"><b style="display:block;font-size:15px">Dokončete profil</b><span class="small muted">${pd.it.filter(x => !x[2]).map(x => x[1]).slice(0, 3).join(' · ')}</span><span class="pc-chips">${pd.it.map(x => `<i class="${x[2] ? 'ok' : ''}"></i>`).join('')}</span></span>${m.profileBonus ? ic('chev', 16) : '<span class="wl-bonus sm">+100 b.</span>'}</button>` : ''}
   ${actCard()}
   <div class="sec"><h2>Moje věrnostní kluby</h2>${clubs.length ? `<button class="link" data-a="tab" data-id="card">Vše</button>` : ''}</div>
   ${clubs.length ? `<div class="hscroll">${clubs.map(club).join('')}</div>` : `<button class="empty" data-a="tab" data-id="discover" style="background:none;color:var(--muted)">Zatím žádný klub. Dejte podniku srdíčko nebo u něj sbírejte razítka.<br><b style="color:var(--accentT)">Najít podniky v okolí</b></button>`}
   <div class="sec"><h2>Nabídky na míru z okolí</h2><button class="link" data-a="tab" data-id="discover">Vše</button></div>
   ${list.length ? `<div class="hscroll">${list.map(oc2).join('')}</div>` : `<div class="empty">Zatím žádné nabídky.</div>`}
   ${evSection()}
   <div class="sec"><h2>Mapa okolí</h2><button class="link" data-a="hmfull">${ic('expand', 13)} Celá mapa</button></div>
   <div id="hmslot" class="hmslot"></div>
  </div>`;
}
function watchSection(){
  const R = reminders();
  return `<div class="sec"><h2>Hlídám za vás</h2><button class="link" data-a="watchadd">${ic('plus', 13)} Přidat hlídání</button></div>
   ${(() => { const H = watchHints(R), row = (r, hint) => `<button class="listrow ${hint ? 'whint' : ''}" data-a="rem" data-id="${r.k}" data-i="${r.i ?? r.id ?? ''}" style="padding:12px"><span class="ico" style="background:${r.bg};color:${r.col}">${ic(r.ic, 21)}</span><span class="tx"><b>${esc(r.t)}</b><span class="small muted">${r.s}</span></span>${hint ? `<span class="wset">Nastavit</span>` : ic('chev', 16)}</button>`;
     return `<div style="display:flex;flex-direction:column;gap:8px">${R.map(r => row(r, false)).join('')}${H.filter(h => h.real).map(h => row(h, false)).join('')}${H.filter(h => h.hint).slice(0, 4).map(h => row(h, true)).join('')}</div>`; })()}`;
}
/* ---------- hlídané smlouvy a další návrhy ---------- */
const CTYPES = [['Jiná smlouva','doc','Něco jiného']];
// finanční produkty (pojištění, hypotéky, úvěry) v aplikaci nejsou – vyžadují licenci
const FIN_RE = /pojišt|ručení|hypot|úvěr|uver|elektř|plyn|energ|mobil|internet/i;
function monthsLeft(ym){ const m = String(ym || '').match(/^(\d{4})-(\d{2})$/); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, 1), t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((d - t) / DAY); }
const ymText = ym => { const m = String(ym || '').match(/^(\d{4})-(\d{2})$/); return m ? `${+m[2]}/${m[1]}` : ''; };
function contractSheet2(){ const c = S.ctr; contractSheet(c.i); S.ctr = {...S.ctr, ...c}; document.querySelectorAll('[data-a=ctype]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === c.type)); }
function contractSheet(i = -1){
  const C = S.me.contracts || [], c = i >= 0 ? C[i] : {type:CTYPES[0][0], end:'', who:''};
  S.ctr = {i, ...c};
  openSheet(`${sheetHead(i >= 0 ? 'Upravit smlouvu' : 'Pohlídat smlouvu', 'Upozorníme vás 2 měsíce předem a najdeme lepší nabídku')}
   <div class="wrapchips">${CTYPES.map(([t, icn]) => `<button class="chip" data-a="ctype" data-id="${esc(t)}" aria-pressed="${S.ctr.type === t}">${ic(icn, 14)}${t}</button>`).join('')}</div>
   <div class="row" style="gap:10px"><div style="flex:1"><label class="lb" for="cend">Konec / výročí</label><input id="cend" class="input" type="month" style="margin-top:6px" value="${esc(S.ctr.end || '')}"></div><div style="flex:1"><label class="lb" for="cwho">Dodavatel</label><input id="cwho" class="input" style="margin-top:6px" placeholder="Nepovinné" value="${esc(S.ctr.who || '')}"></div></div>
   ${i >= 0 ? `<button class="btn gold full" data-a="inqcat" data-id="${(CTYPES.find(x => x[0] === S.ctr.type) || CTYPES[CTYPES.length - 1])[2]}">${ic('search', 17)}Najít lepší nabídku</button>` : ''}
   <div class="row" style="gap:8px">${i >= 0 ? `<button class="btn ghost3d" style="flex:1" data-a="cdel" data-id="${i}">${ic('trash', 16)}Smazat</button>` : ''}<button class="btn primary" style="flex:2;min-height:50px" data-a="csave">${ic('check', 17)}Uložit</button></div>`);
}
const ctrRead = () => { if (!S.ctr) return; const e = $('#cend'), w = $('#cwho'); if (e) S.ctr.end = e.value; if (w) S.ctr.who = w.value.trim(); };
function watchHints(R){
  const m = S.me, ks = new Set(R.map(r => r.k)), C = m.contracts || [], mth = new Date().getMonth(), out = [];
  const xmas = (() => { const t = new Date(); t.setHours(0, 0, 0, 0); let x = new Date(t.getFullYear(), 11, 24); if (x < t) x = new Date(t.getFullYear() + 1, 11, 24); return Math.round((x - t) / DAY); })();
  if (xmas <= 40) out.push({k:'xmas', ic:'gift', col:'var(--pink)', bg:'var(--pinkSoft)', t:`Do Vánoc zbývá ${xmas} ${xmas === 1 ? 'den' : xmas < 5 ? 'dny' : 'dní'}`, s:'Tipy na dárky a poukazy z podniků v okolí', real:true});
  if (!m.car?.name) out.push({k:'carset', ic:'car2', col:'var(--ok)', bg:'var(--okSoft)', t:(mth >= 9 || mth <= 2) ? 'Přezutí na zimní pneumatiky' : 'Přezutí pneumatik a STK', s:'Máte auto? Pohlídám přezutí, servis i STK', hint:true});
  if (!(m.routines && (+m.routines.hair || +m.routines.beauty))) out.push({k:'routine', ic:'cut', col:'var(--pink)', bg:'var(--pinkSoft)', t:'Kadeřník, kosmetika, masáž', s:'Připomenu další termín podle toho, jak často chodíte', hint:true});
  if (!(m.people || []).length) out.push({k:'people', ic:'gift', col:'var(--pink)', bg:'var(--pinkSoft)', t:'Narozeniny a svátky blízkých', s:'Přidejte mamku, tátu, partnera – poradím i dárek', hint:true});
  return out.filter(h => !ks.has(h.k));
}
/* ---------- akce z okolí (události podniků) ---------- */
const EVT = [
 {id:'e1', t:'Jazzový večer na terase', place:'dvorek', d:2, time:'19:00', price:'Vstup zdarma', img:'coffee', tags:['koncert','kultura'], desc:'Živé jazzové trio, svařené víno a dorty. Rezervace stolu doporučená.'},
 {id:'e2', t:'Dětský den s malováním na obličej', place:'oc', d:3, time:'10:00–16:00', price:'Zdarma', img:'toys', tags:['deti','rodina'], desc:'Skákací hrad, malování na obličej, soutěže o ceny a mikulášská nadílka pro děti do 10 let.'},
 {id:'e3', t:'Degustace vín a sýrů', place:'bistro', d:4, time:'18:30', price:'490 Kč', img:'lunch', tags:['gastro'], desc:'6 moravských vín, výběr sýrů a povídání se sommelierem. Kapacita 20 míst.'},
 {id:'e4', t:'Pohádkové čtení a dýňové muffiny', place:'dvorek', d:5, time:'16:00', price:'Zdarma', img:'books', tags:['deti','rodina','kultura'], desc:'Čtení pohádek pro děti od 3 let, rodiče mezitím s kávou za zvýhodněnou cenu.'},
 {id:'e5', t:'Vánoční trhy a koncert sboru', place:'oc', d:6, time:'17:00', price:'Vstup zdarma', img:'mall', tags:['koncert','rodina','kultura'], desc:'Stánky s dárky, punč a vystoupení dětského pěveckého sboru na hlavním náměstí centra.'},
 {id:'e6', t:'Workshop: adventní věnce', place:'kvetiny', d:1, time:'17:30', price:'350 Kč', img:'flowers', tags:['workshop','tvoreni'], desc:'Uvážete si vlastní věnec, materiál i čaj v ceně. Vhodné i pro začátečníky.'},
];
const EVTAG = {deti:'Pro děti', rodina:'Pro rodiny', koncert:'Koncerty', kultura:'Kultura', gastro:'Gastro', workshop:'Workshopy', tvoreni:'Tvoření', sport:'Sport'};
const EVF = [['all','Vše'],['deti','Pro děti'],['koncert','Koncerty'],['gastro','Gastro'],['workshop','Workshopy']];
function evDate(e){ const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + e.d); return d; }
function evWhy(e){
  const m = S.me, I = m.interests || [], kids = m.household === 'family' || (m.kids || []).length || I.includes('Děti a rodina');
  if (kids && e.tags.some(t => t === 'deti' || t === 'rodina')) return 'máte děti';
  if (I.includes('Kultura a akce') && e.tags.some(t => t === 'koncert' || t === 'kultura')) return 'máte rádi kulturu';
  if (I.includes('Jídlo a káva') && e.tags.includes('gastro')) return 'máte rádi dobré jídlo';
  if (I.includes('Domácnost a opravy') && e.tags.includes('tvoreni')) return 'rádi tvoříte';
  if (I.includes('Zdraví a pohyb') && e.tags.includes('sport')) return 'sportujete';
  if (myFavs().has(e.place)) return 'oblíbený podnik';
  return ''; }
function evList(){ const f = S.evf || 'all', go = new Set(S.me.goEvents || []);
  return EVT.filter(e => P(e.place) && (f === 'all' || e.tags.includes(f))).map(e => ({...e, why:evWhy(e), go:go.has(e.id)})).sort((a, b) => (!!b.why - !!a.why) || (b.go - a.go) || (a.d - b.d)); }
function evCard(e){ const dt = evDate(e), p = P(e.place);
  return `<button class="evc" data-a="evopen" data-id="${e.id}"><span class="evc-ph">${photo(e.img, 'cal')}<span class="evc-date"><small>${DN[dt.getDay()].toUpperCase()}</small><b>${dt.getDate()}.</b><small>${dt.getMonth() + 1}.</small></span>${e.go ? `<span class="evc-go">${ic('star', 12, 'fill')}Mám zájem</span>` : ''}</span>
   <span class="evc-bd"><b>${esc(e.t)}</b><span class="small muted">${esc(p.name)} · ${esc(e.time)}</span>${e.why ? `<span class="evc-why">${ic('spark', 12)}Pro vás · ${e.why}</span>` : `<span class="evc-tag">${e.tags.map(t => EVTAG[t]).slice(0, 2).join(' · ')} · ${esc(e.price)}</span>`}</span></button>`; }
function evSection(){ const L = evList(), f = S.evf || 'all';
  return `<div class="sec"><h2>Akce z okolí</h2><span class="small muted">${L.length} ${L.length === 1 ? 'akce' : L.length < 5 ? 'akce' : 'akcí'}</span></div>
   <div class="chips">${EVF.map(([k, l]) => `<button class="chip" data-a="evf" data-id="${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div>
   ${L.length ? `<div class="hscroll">${L.map(evCard).join('')}</div>` : `<div class="empty">V tomhle filtru teď žádná akce není.</div>`}`; }
function evSheet(id){ const e = EVT.find(x => x.id === id); if (!e) return; const p = P(e.place), dt = evDate(e), go = (S.me.goEvents || []).includes(id), why = evWhy(e);
  openSheet(`<div class="evs-ph">${photo(e.img, 'cal', '', 'height:180px;border-radius:20px')}<span class="evc-date big"><small>${DN[dt.getDay()].toUpperCase()}</small><b>${dt.getDate()}.</b><small>${dt.getMonth() + 1}.</small></span><button class="round glass" data-a="close" aria-label="Zavřít" style="position:absolute;top:10px;right:10px">${ic('close', 18)}</button></div>
   <div><span class="small" style="color:var(--gold);font-weight:800">${e.tags.map(t => EVTAG[t]).join(' · ').toUpperCase()}</span><h2 style="font-size:22px;margin-top:4px">${esc(e.t)}</h2></div>
   ${why ? `<span class="evc-why" style="align-self:flex-start">${ic('spark', 13)}Doporučeno pro vás · ${why}</span>` : ''}
   <div class="card" style="gap:8px"><div class="between small"><span class="muted">Kdy</span><b>${fmtD(dt.getTime())} · ${esc(e.time)}</b></div><div class="between small"><span class="muted">Kde</span><button class="link" data-a="place" data-id="${e.place}">${esc(p.name)} ${ic('chev', 12)}</button></div><div class="between small"><span class="muted">Vstup</span><b>${esc(e.price)}</b></div></div>
   <p style="font-size:14.5px;line-height:1.5">${esc(e.desc)}</p>
   <div class="row" style="gap:8px"><button class="btn ${go ? 'gold' : 'primary'}" style="flex:1;min-height:50px" data-a="evgo" data-id="${id}">${ic('star', 17, go ? 'fill' : '')}${go ? 'Mám zájem' : 'Chci jít'}</button><button class="btn ghost3d" style="flex:1;min-height:50px" data-a="route" data-id="${e.place}">${ic('nav', 17)}Trasa</button></div>
   <span class="hint" style="text-align:center">${go ? 'Den předem vám akci připomeneme.' : 'Klepněte na „Chci jít“ a den předem vám akci připomeneme.'}</span>`); }
/* ---------- Moje aktivity: rezervace, nákupy, poptávky ---------- */
const INQ = [
 ['gift','Oslava a catering','#F2A3A0',['Narozeniny, firemní akce','Restaurace a catering v okolí']],['wrench','Řemeslník a opravy','#E9C98A',['Elektrikář, instalatér, malíř','Podniky z vašeho okolí']],['spark','Úklid a služby','#9DB6FF',['Úklid, hlídání, stěhování','Ověřené firmy z okolí']],['plus','Něco jiného','#A79FC4',['Napište, co potřebujete','Ozveme se s nabídkou']]];
const INQ_Q = {
 'Oslava a catering':[['Kdy','Datum'],['Počet lidí','Např. 20'],['Rozpočet','Kč na osobu']],'Řemeslník a opravy':[['Co je potřeba','Např. výměna baterie v koupelně'],['Kdy','Co nejdřív / termín']],'Úklid a služby':[['Co a jak často','Např. úklid 1× týdně']],'Něco jiného':[]};
const ISTAT = {new:['Odesláno','wait'], offers:['Nabídky','ok'], done:['Vyřízeno','ok'], cancel:['Zrušeno','']};
const actSplit = () => { const B = (S.bookings || []).filter(b => b.status !== 'cancel');
  const res = B.filter(b => b.kind === 'book' || b.kind === 'table'), buy = B.filter(b => b.kind === 'order' || b.kind === 'voucher'), inq = B.filter(b => b.kind === 'inquiry');
  const red = (S.visits || []).filter(v => v.offerTitle && v.status !== 'cancel').map(v => ({id:'v' + v.id, kind:'offer', placeId:v.placeId, what:v.offerTitle, status:v.status === 'ok' ? 'done' : v.status === 'deny' ? 'deny' : 'new', created:v.created}));
  return {res, buy:[...buy, ...red].sort((a, b) => b.created - a.created), inq}; };
const isOpen = b => !['done','deny','cancel'].includes(b.status);
function actItem(b){
  const p = P(b.placeId), K = {table:['food','Stůl','#F2A3A0'], book:['cal','Termín','#7FD8BE'], order:['bag','Objednávka','#E9C98A'], voucher:['gift','Poukaz','#FF7EA8'], offer:['tag','Uplatněná nabídka','#9DB6FF'], inquiry:['doc','Poptávka','#9DB6FF']}[b.kind] || ['cal','', '#9DB6FF'];
  const [l, c] = b.kind === 'inquiry' ? (ISTAT[b.status] || ISTAT.new) : (STAT[b.status] || ['Zrušeno', '']);
  const title = b.kind === 'inquiry' ? esc(b.cat || 'Poptávka') : esc(p?.name || '');
  const sub = b.kind === 'inquiry' ? esc((b.what || '').slice(0, 70)) : `${esc(b.what || '')}${b.when ? ' · ' + esc(b.when) : ''}${b.total ? ' · ' + kc(b.total) + ' Kč' : ''}`;
  const acts = isOpen(b) ? `<button class="btn sm" data-a="actcancel" data-id="${b.id}">${ic('close', 14)}Zrušit</button>` : '';
  const link = b.kind !== 'inquiry' && p;
  const head = `<span class="small muted">${K[1]} · ${ago(b.created)}</span><b style="display:flex;align-items:center;gap:4px;font-size:14.5px">${title}${link ? `<span style="color:var(--muted);display:inline-flex">${ic('chev', 14)}</span>` : ''}</b><span class="small muted" style="display:block">${sub}</span>`;
  return `<div class="actit">${link ? `<button class="actpl" data-a="place" data-id="${b.placeId}" aria-label="Otevřít ${title}">` : ''}<span class="qa2-i" style="--t:${K[2]};width:42px;height:42px;margin:0;flex:none">${ic(K[0], 19)}</span>${link ? '' : ''}<span style="flex:1;min-width:0">${link ? head + '</span></button><span class="actbtns">' : head}
   <span class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><span class="badge ${c}">${l}</span>${link ? `<button class="btn sm" data-a="route" data-id="${b.placeId}">${ic('nav', 14)}Trasa</button>` : ''}${acts}</span></span></div>`;
}
function actCard(){
  const A = actSplit(), t = S.actTab || 'res', L = {res:A.res, buy:A.buy, inq:A.inq}[t], open = L.filter(isOpen);
  const seg = `<div class="actseg">${[['res','Rezervace',A.res.filter(isOpen).length],['buy','Nákupy',A.buy.filter(isOpen).length],['inq','Poptávky',A.inq.filter(isOpen).length]].map(([k, l, n]) => `<button data-a="acttab" data-id="${k}" aria-pressed="${t === k}">${l}${n ? `<i>${n}</i>` : ''}</button>`).join('')}</div>`;
  const empty = {res:'Žádná rezervace. Stůl, kadeřníka nebo servis zarezervujete u podniku.', buy:'Zatím žádný nákup. Objednávky, poukazy a uplatněné nabídky uvidíte tady.', inq:'Potřebujete catering, řemeslníka nebo úklid? Pošlete poptávku a my vám najdeme nabídky.'}[t];
  return `<div class="card actcard"><div class="between"><h3>Moje aktivity</h3><button class="link" data-a="actall">Vše ${ic('chev', 13)}</button></div>${seg}
   ${(open.length ? open : L).slice(0, 2).map(actItem).join('') || `<span class="hint">${empty}</span>`}
   ${t === 'inq' ? `<button class="btn primary full" data-a="inqnew">${ic('plus', 17)}Nová poptávka</button>` : ''}</div>`;
}
function vActivity(){
  const A = actSplit(), t = S.actTab || 'res', L = {res:A.res, buy:A.buy, inq:A.inq}[t], up = L.filter(isOpen), past = L.filter(b => !isOpen(b));
  return `<div class="view"><div class="row" style="gap:12px;padding-top:6px"><button class="round" data-a="back" aria-label="Zpět">${ic('back')}</button><h1 style="font-size:24px">Moje aktivity</h1></div>
   <div class="actseg big">${[['res','cal','Rezervace',A.res.length],['buy','bag','Nákupy',A.buy.length],['inq','doc','Poptávky',A.inq.length]].map(([k, i, l, n]) => `<button data-a="acttab" data-id="${k}" aria-pressed="${t === k}">${ic(i, 17)}${l}<small>${n}</small></button>`).join('')}</div>
   ${t === 'inq' ? `<button class="inqhero" data-a="inqnew"><span class="qa2-i" style="--t:#9DB6FF;margin:0">${ic('plus', 20)}</span><span style="flex:1;text-align:left"><b style="display:block">Nová poptávka</b><span class="small muted">Oslava, catering, řemeslník, úklid…</span></span>${ic('chev', 16)}</button>` : ''}
   ${up.length ? `<span class="lb">${t === 'res' ? 'Nadcházející' : t === 'buy' ? 'Probíhající' : 'Aktivní poptávky'}</span><div class="actlist">${up.map(actItem).join('')}</div>` : ''}
   ${past.length ? `<span class="lb">${t === 'inq' ? 'Uzavřené' : 'Proběhlé'}</span><div class="actlist past">${past.map(actItem).join('')}</div>` : ''}
   ${!L.length ? `<div class="empty">${{res:'Zatím žádná rezervace. Otevřete podnik a zvolte Stůl nebo Termín.', buy:'Zatím žádný nákup. Objednávky s sebou, dárkové poukazy a uplatněné nabídky uvidíte tady.', inq:'Zatím žádná poptávka.'}[t]}</div>` : ''}</div>`;
}
function inqSheet(){
  const f = S.inq = S.inq || {step:0};
  if (!f.step) return openSheet(`${sheetHead('Nová poptávka', 'Co potřebujete? Najdeme vám nabídky')}<div class="inqgrid">${INQ.map(([i, t, col, d]) => `<button class="qa2" data-a="inqcat" data-id="${t}" style="--t:${col}"><span class="qa2-i">${ic(i, 20)}</span><b>${t}</b><small>${d[0]}</small></button>`).join('')}</div>`);
  const Q = INQ_Q[f.cat] || [], it = INQ.find(x => x[1] === f.cat) || INQ[INQ.length - 1];
  openSheet(`${sheetHead(f.cat, it[3][1])}
   ${Q.map(([l, ph], i) => `<div><label class="lb" for="iq${i}">${l}</label><input id="iq${i}" class="input" style="margin-top:6px" placeholder="${ph}" value="${esc(f['q' + i] || '')}"></div>`).join('')}
   <div><label class="lb" for="iqn">${Q.length ? 'Poznámka' : 'Co potřebujete'}</label><textarea id="iqn" class="input" rows="3" style="margin-top:6px" placeholder="${Q.length ? 'Cokoli dalšího, co je dobré vědět' : 'Popište, co hledáte'}">${esc(f.note || '')}</textarea></div>
   <div><span class="lb">Jak vás máme kontaktovat</span><div class="seg" style="margin-top:6px;grid-template-columns:repeat(3,minmax(0,1fr))">${['V aplikaci','Telefonem','E-mailem'].map(k => `<button data-a="inqvia" data-id="${k}" aria-pressed="${(f.via || 'V aplikaci') === k}">${k}</button>`).join('')}</div></div>
   ${(f.via || 'V aplikaci') === 'Telefonem' ? `<div><label class="lb" for="iqt">Telefon</label><input id="iqt" class="input" type="tel" style="margin-top:6px" placeholder="777 123 456" value="${esc(f.tel || S.me.tel || '')}"></div>` : ''}
   <label class="row" style="gap:10px;align-items:flex-start;font:600 12.5px/1.4 var(--f);color:var(--muted)"><input type="checkbox" id="iqok" ${f.ok ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--accent);flex:none;margin-top:1px">Souhlasím, aby Tappni poptávku předal ověřeným partnerům, kteří mi pošlou nabídku.</label>
   <button class="btn primary full" style="min-height:52px" data-a="inqsend">${ic('send', 18)}Odeslat poptávku</button>`);
}
const inqRead = () => { const f = S.inq; if (!f) return; (INQ_Q[f.cat] || []).forEach((_, i) => { const el = $('#iq' + i); if (el) f['q' + i] = el.value.trim(); }); if ($('#iqn')) f.note = $('#iqn').value.trim(); if ($('#iqt')) f.tel = $('#iqt').value.trim(); if ($('#iqok')) f.ok = $('#iqok').checked; };
const bkRow = b => { const [l, c] = STAT[b.status] || ['', '']; return `<div class="between" style="border-top:1px solid var(--line);padding-top:8px;gap:8px"><div style="min-width:0"><b style="font-size:14px">${esc(P(b.placeId)?.name || '')}</b><div class="small muted">${esc(b.what || '')}${b.when ? ' · ' + esc(b.when) : ''}</div></div><span class="badge ${c}">${l}</span></div>`; };
const DCATS = ['Vše','Gastro','Obchody','Krása','Zdraví','Auto','Ubytování','Nákupní centra'];
const DFLT = [['open','Otevřeno teď','clock'],['club','Věrnostní klub','heart'],['deal','Má akci','tag'],['fav','Oblíbené','heart'],['mall','V OC Olympia','store']];
const DSORT = [['near','Nejblíž'],['top','Nejlépe hodnocené'],['az','A–Z']];
const distM = p => { const m = String(p.dist || '').match(/([\d,]+)\s*(km|m)/); return m ? parseFloat(m[1].replace(',', '.')) * (m[2] === 'km' ? 1000 : 1) : 99999; };
function dMatchCat(p, c){ if (c === 'Vše') return true; if (p.cat === c) return true; if (c === 'Nákupní centra') return p.kind === 'mall' || p.mall;
  if (!p.mall) return false; const m = p.mcat; return c === 'Gastro' ? m === 'gastro' : c === 'Zdraví' ? m === 'pharm' : c === 'Krása' ? (m === 'beauty' || m === 'drug') : c === 'Obchody' ? !['gastro', 'pharm', 'beauty'].includes(m) : false; }
function dPlaces(){
  const f = S.df || {}, q = norm((S.q || '').trim()), offs = myOffers();
  let L = PL().filter(p => !p.vacant).filter(p => dMatchCat(p, S.cat || 'Vše')).filter(inArea);
  if (q) L = L.filter(p => (p._s && p._sv === p.name + p.deal ? p._s : (p._sv = p.name + p.deal, p._s = norm([p.name, p.cat, p.sub, p.gcat, p.desc, p.addr, p.deal, p.brand, (p.services || []).map(x => x[0] || x).join(' '), (p.menu || []).map(x => x[0] || x).join(' ')].join(' ')))).includes(q));
  if (f.open) L = L.filter(p => /otevřeno|nonstop/i.test(p.open || ''));
  if (f.club) L = L.filter(p => (p.of || 0) > 0);
  if (f.deal) L = L.filter(p => p.deal || offs.some(o => o.place === p.id));
  if (f.fav) L = L.filter(p => myFavs().has(p.id));
  if (f.mall) L = L.filter(p => p.mall || p.kind === 'mall');
  const so = S.dsort || 'near';
  const cmp = so === 'top' ? (a, b) => (b.rating || 0) - (a.rating || 0) : so === 'az' ? (a, b) => a.name.localeCompare(b.name, 'cs') : (a, b) => (S.area && placeLL(a) && placeLL(b) ? kmBetween(S.area.ll, placeLL(a)) - kmBetween(S.area.ll, placeLL(b)) : distM(a) - distM(b)) || a.name.localeCompare(b.name, 'cs');
  // při hledání má přednost shoda v názvu: celý název → začátek názvu → název obsahuje → ostatní údaje
  if (q){ const rel = p => { const n = norm(p.name); return n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : q.split(/\s+/).every(w => n.includes(w)) ? 3 : 4; };
    const R = new Map(L.map(p => [p.id, rel(p)])); L.sort((a, b) => R.get(a.id) - R.get(b.id) || cmp(a, b)); }
  else L.sort(cmp);
  return L;
}
function vDiscover(){
  const seg = S.dseg || 'offers', offs = myOffers().sort((x, y) => (y.type === 'flash') - (x.type === 'flash'));
  const segBtn = (k, l, n) => `<button class="dseg-b" data-a="dseg" data-id="${k}" aria-pressed="${seg === k}">${l}<i>${n}</i></button>`;
  const head = `<div style="padding-top:8px"><h1>Nabídky a podniky</h1></div>
   <div class="dseg">${segBtn('offers', 'Akce', offs.length + PL().filter(p => p.mall && p.deal).length)}${segBtn('places', 'Podniky', PL().filter(p => !p.vacant).length)}</div>
   <button class="areachip${S.area ? ' on' : ''}" data-a="area">${ic('pin', 16)}<span>Oblast: <b>${S.area ? esc(S.area.name) + ' · ' + S.area.r + ' km' : 'Kdekoli'}</b></span>${ic('chev', 15)}</button>`;
  if (seg === 'offers'){
    const of = S.of || 'all';
    const OF = [['all','Vše'],['flash','Bleskové'],['me','Jen pro vás'],['club','Pro členy klubu']];
    const cat = S.cat || 'Vše', okP = p => p && dMatchCat(p, cat) && inArea(p);
    const TD = of === 'all' ? PL().filter(p => p.mall && p.deal && okP(p)) : [];
    const L = offs.filter(o => okP(P(o.place))).filter(o => of === 'all' || (of === 'flash' && o.type === 'flash') || (of === 'me' && o.aud !== 'all') || (of === 'club' && o.type === 'club'));
    return `<div class="view">${head}<p class="muted" style="margin:-4px 0 0">Akce podniků v okolí, některé jen pro vás</p>
     <div class="chips">${DCATS.map(k => `<button class="chip" data-a="cat" data-id="${k}" aria-pressed="${k === cat}">${k}</button>`).join('')}</div>
     <div class="chips dflt">${OF.map(([k, l]) => `<button class="chip sm" data-a="dof" data-id="${k}" aria-pressed="${k === of}">${l}</button>`).join('')}</div>
     ${L.length || TD.length ? `<div class="dgrid">${L.map(oc2).join('')}${TD.map(p => `<button class="oc2" data-a="place" data-id="${p.id}"><span style="position:relative;display:block">${photo(p.img, p.ic)}</span><span class="bd"><b style="font-size:14px;line-height:1.3">${esc(p.deal)}</b><span class="small muted">${esc(p.name)} · OC Olympia</span><span class="small" style="color:var(--accentT);font-weight:800">Akce v prodejně</span></span></button>`).join('')}</div>` : `<div class="empty">${cat !== 'Vše' || S.area ? `Pro ${cat !== 'Vše' ? cat.toLowerCase() : 'tuto oblast'}${S.area && cat !== 'Vše' ? ' v oblasti ' + esc(S.area.name) : ''} teď žádné akce nejsou.` : 'Teď tu žádná akce není. Mrkněte do záložky Podniky.'}</div>`}
     <button class="btn ghost3d full" data-a="dseg" data-id="places">${ic('store', 17)}Procházet všechny podniky</button></div>`;
  }
  const L = dPlaces(), f = S.df || {}, nf = Object.values(f).filter(Boolean).length;
  return `<div class="view">${head}
   <label class="dsearch">${ic('search', 18)}<input id="qs" placeholder="Název, kategorie, služba… např. pizza, optika" value="${esc(S.q || '')}" aria-label="Hledat podnik" autocomplete="off">${S.q ? `<button data-a="dq0" aria-label="Smazat">${ic('close', 15)}</button>` : ''}</label>
   <div class="chips">${DCATS.map(k => `<button class="chip" data-a="cat" data-id="${k}" aria-pressed="${k === (S.cat || 'Vše')}">${k}</button>`).join('')}</div>
   <div class="chips dflt">${DFLT.map(([k, l, i]) => `<button class="chip sm" data-a="dfl" data-id="${k}" aria-pressed="${!!f[k]}">${ic(i, 13)}${l}</button>`).join('')}</div>
   <div class="between"><span class="small muted" style="font-weight:700">${L.length} ${L.length === 1 ? 'podnik' : L.length < 5 && L.length ? 'podniky' : 'podniků'}${nf ? ` · <button class="link" data-a="dfl0">zrušit filtry</button>` : ''}</span>
    <span class="dview"><select id="dsort" aria-label="Řazení">${DSORT.map(([k, l]) => `<option value="${k}" ${k === (S.dsort || 'near') ? 'selected' : ''}>${l}</option>`).join('')}</select><button data-a="dmap" aria-pressed="${!!S.dmap}" aria-label="Mapa">${ic('pin', 16)}</button></span></div>
   ${S.dmap ? mapBox(L) : ''}
   <div style="display:flex;flex-direction:column;gap:8px">${(() => { const key = [S.q, S.cat, S.dsort, JSON.stringify(f), S.area && S.area.name].join('|'); if (S.dlimK !== key){ S.dlimK = key; S.dlim = 40; } return L.slice(0, S.dlim).map(placeRow).join('') + (L.length > S.dlim ? `<button class="btn ghost3d full" data-a="dmore">Zobrazit další (${L.length - S.dlim})</button>` : ''); })() || `<div class="empty">Nic jsme nenašli.${S.q || nf ? '<br><button class="link" data-a="dfl0">Zrušit hledání a filtry</button>' : ''}</div>`}</div></div>`;
}
function mapBox(list){
  return `<div style="position:relative;height:190px;border-radius:var(--r);overflow:hidden;border:1px solid var(--line);background:#18223A">
   <svg viewBox="0 0 100 60" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M0 38 C20 34 30 44 50 40 S80 30 100 34" stroke="#24406A" stroke-width="5" fill="none"/><path d="M10 0 L30 60 M60 0 L55 60 M0 18 L100 22 M78 0 L95 60" stroke="#362B5E" stroke-width="2.2" fill="none"/></svg>
   ${list.filter(p => MAPPOS[p.id]).map(p => `<button data-a="place" data-id="${p.id}" style="position:absolute;left:${MAPPOS[p.id][0]}%;top:${MAPPOS[p.id][1]}%;transform:translate(-50%,-100%);border:0;background:${myFavs().has(p.id) ? 'var(--pink)' : 'var(--ink)'};color:#fff;border-radius:99px;padding:4px 8px 4px 5px;display:flex;align-items:center;gap:4px;font-size:11px;font-weight:800;box-shadow:0 4px 10px rgba(0,0,0,.2)">${ic(p.ic, 14)}${esc(p.name.split(' ')[0])}</button>`).join('')}</div>`;
}
function vCard(){
  const list = myClubs();
  let qr = ''; try { const q = qrcode(0, 'M'); q.addData('TAPPS:' + (S.me.code || '')); q.make(); qr = q.createSvgTag({cellSize:5, margin:1}); } catch (e) { qr = ic('qr', 120); }
  const lvl = (S.me.points || 0) >= 1000 ? 'ZLATÝ VIP' : (S.me.points || 0) >= 300 ? 'STŘÍBRNÝ' : 'ČLEN';
  const ready = list.filter(p => stampCount(p.id) >= (p.of || 10));
  return `<div class="view"><h1 style="text-align:center;font-size:22px;padding-top:8px">Moje karta</h1>
   ${tcard({name:(S.me.name || '').toUpperCase(), num:'TP ' + (S.me.code || '').replace(/(.{3})/, '$1 · '), level:lvl, qr:qr, since:S.me.created ? (d => String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getFullYear()).slice(2))(new Date(S.me.created)) : ''})}
    <div class="between" style="padding:0 4px"><span class="small muted" style="font-weight:700">${kc(S.me.points || 0)} bodů · ${kc(totalStamps())} razítek</span><span class="small muted">Ukažte u pokladny nebo přiložte k NFC</span></div>
    <button class="btn primary full" data-a="tapsheet">${ic('nfc', 18)}Jsem v podniku</button>
   <div class="sec"><h2>Další věrnostní karty</h2><button class="link" data-a="xadd">${ic('plus', 14)} Přidat</button></div>
   ${(S.me.xcards || []).length ? `<div class="xgrid2">${S.me.xcards.map(c => `<button class="xmini" data-a="wallet" data-id="${c.id}">${xcardHtml(c, 'mini')}</button>`).join('')}<button class="xmini add" data-a="xadd">${ic('plus', 22)}<b>Přidat kartu</b></button></div>`
     : `<button class="xempty" data-a="xadd"><span class="xe-stack"><i style="--xt:#FFD200"></i><i style="--xt:#0A5296"></i><i style="--xt:#D7261E"></i></span><b>Všechny karty v jedné aplikaci</b><span class="small muted">Přidejte Billa, Tesco, Penny, MOL Move a další. Kód naskenujete fotoaparátem.</span><span class="btn primary sm" style="margin-top:6px">${ic('plus', 15)}Přidat první kartu</span></button>`}
   ${ready.map(p => `<button class="listrow" data-a="place" data-id="${p.id}" style="padding:12px;background:var(--card2);border:0"><span class="ico" style="background:rgba(229,72,77,.15);color:#E5484D">${ic('gift', 20)}</span><span class="tx"><b>Odměna čeká: ${esc(p.reward || 'odměna')}</b><span class="small muted">${esc(p.name)} · řekněte si o ni u pokladny</span></span>${ic('chev', 16)}</button>`).join('')}
   <div class="sec"><h2>Moje věrnostní kluby</h2><span class="small muted">${kc(totalStamps())} razítek</span></div>
   ${list.length ? `<div style="display:flex;flex-direction:column;gap:10px">${list.map(p => club(p).replace('class="club"', 'class="club" style="width:100%"')).join('')}</div>` : '<div class="empty">Zatím žádný klub. Dejte podniku srdíčko nebo u něj ukažte kartu Tappni.</div>'}
   <h2>Historie návštěv</h2>
   ${S.visits.length ? `<div class="card" style="gap:0">${S.visits.slice(0, 12).map((v, i) => { const [l, c] = STAT[v.status]; return `<div class="between" style="padding:9px 0;${i ? 'border-top:1px solid var(--line)' : ''}"><span><b style="font-size:14px">${esc(P(v.placeId)?.name || '')}</b><div class="small muted">${ago(v.created)}${v.offerTitle ? ' · ' + esc(v.offerTitle) : ''}</div></span><span class="badge ${c}">${l}</span></div>`; }).join('')}</div>` : '<div class="empty">Žádné návštěvy.</div>'}</div>`;
}
const AISUG = ['Kam na oběd s akcí?','Dárek pro blízké do 500 Kč','Kdy mám přezout auto?','Kde jsou zimní boty?','Chci se objednat na střih'];
function vAI(){
  if (!S.chat.length) S.chat.push({html:`Ahoj ${esc(first(S.me.name))}! Hlídám vaše termíny, oblíbené podniky a nabídky v síti. <span class="muted">(V testu odpovídám podle jednoduchých pravidel.)</span>`});
  return `<div class="view" style="min-height:calc(100vh - 80px);padding-bottom:180px">
   <div class="row" style="padding-top:8px"><span class="ico" style="background:var(--accent);color:#fff;border-radius:14px">${ic('spark', 22)}</span><div><h2>Asistent</h2><div class="small muted">Zná nabídky a vaše oblíbené</div></div></div>
   <div id="log" style="display:flex;flex-direction:column;gap:10px">${S.chat.map(bubble).join('')}</div></div>
   <div style="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(76px + env(safe-area-inset-bottom));width:100%;max-width:430px;padding:10px 18px;background:linear-gradient(transparent,var(--bg) 30%);z-index:15;display:flex;flex-direction:column;gap:8px">
    <div class="chips">${AISUG.map(q => `<button class="chip" data-a="ask" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
    <form id="aiform" class="row" style="background:var(--card);border:1px solid var(--line);border-radius:999px;padding:5px 5px 5px 16px"><input id="aiq" class="input" style="border:0;padding:0;min-height:40px" placeholder="Zeptejte se…" autocomplete="off"><button class="round" style="background:var(--accent);color:#fff;border:0" aria-label="Odeslat">${ic('send', 18)}</button></form></div>`;
}
const bubble = m => `<div class="msg ${m.me ? 'me' : ''}">${m.html}${m.acts ? `<div class="acts">${m.acts.map(([l, a, id, cls]) => `<button class="btn sm ${cls || 'soft'}" data-a="${a}" data-id="${id || ''}">${l}</button>`).join('')}</div>` : ''}</div>`;
function answer(q){
  const n = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const has = (...w) => w.some(x => n.includes(x));
  const offerFor = id => myOffers().find(o => o.place === id);
  if (has('obed','jidl','menu','najist')){ const o = offerFor('bistro'); return {html:`Nejblíž máte <b>Bistro Na Rynku</b> (350 m)${o ? `: ${esc(o.title)} za ${kc(o.price)} Kč` : ''}. Razítek tam máte ${stampCount('bistro')} z ${P('bistro')?.of || 6}.`, acts:[[ic('cal', 15) + 'Rezervovat stůl','table','bistro','primary'],[ic('bag', 15) + 'Objednat s sebou','order','bistro']]}; }
  if (has('darek','narozen','mamk')){ const p = (S.me.people || [])[0]; return {html:`${p ? `<b>${esc(p.name)}</b> má narozeniny ${esc(p.date)}. ` : ''}Do 500 Kč doporučuji poukaz do <b>Studia Lea</b>, kytici z <b>Květin Rosa</b> nebo dárkovou sadu v parfumerii v Bondy Centru.`, acts:[[ic('gift', 15) + 'Poukaz Studio Lea','voucher','lea','primary'],[ic('bag', 15) + 'Kytice','order','kvetiny']]}; }
  if (has('prezu','pneu','gumy')) return {html:`V zimě je potřeba mít zimní pneu při teplotách pod 7 °C. <b>Pneuservis Král</b> má volné termíny${offerFor('pneu') ? ' a akci pro fanoušky' : ''}.`, acts:[[ic('cal', 15) + 'Objednat přezutí','book','pneu','primary']]};
  if (has('boty','obuv')) return {html:`Zimní boty má <b>Obuv Krok</b> v Bondy Centru${offerFor('boty') ? ' se slevou 25 %' : ''}. Můžete si je rezervovat k vyzkoušení.`, acts:[[ic('bag', 15) + 'Rezervovat','order','boty','primary'],[ic('nav', 15) + 'Navigovat v OC','nav','Obuv Krok']]};
  if (has('strih','barber','vlas','kader')) return {html:`<b>Barber Hrabě</b> má volno zítra odpoledne.`, acts:[[ic('cal', 15) + 'Objednat střih','book','barber','primary']]};
  return {html:`Tohle zatím neumím. Zkuste oběd, dárek, přezutí, boty nebo střih.`};
}
function ask(q){
  S.chat.push({me:true, html:esc(q)}); S.tab = 'ai'; S.stack = []; closeSheet(); draw();
  $('#log').insertAdjacentHTML('beforeend', `<div class="msg" id="typing"><span class="typing"><i></i><i></i><i></i></span></div>`);
  window.scrollTo({top:document.body.scrollHeight});
  setTimeout(() => { const a = answer(q); S.chat.push(a); const t = $('#typing'); if (t) t.outerHTML = bubble(a); window.scrollTo({top:document.body.scrollHeight, behavior:'smooth'}); }, 700);
}
function vMe(){
  const m = S.me;
  const pd = profileDone(m);
  return `<div class="view"><div class="mehead"><button data-a="avatar" style="border:0;background:none;padding:0">${avatar(m, 88, true)}</button><h1 style="margin-top:10px">${esc(m.name)}</h1><span class="small muted">${esc(m.email)}</span><span class="tc-lv" style="margin:8px 0 0">${LEVELS[lvlOf(m.points || 0)][0]}</span></div>
   ${pd.pct < 100 ? `<button class="pcard" data-a="profile"><span class="pring" style="--p:${pd.pct}"><b>${pd.pct} %</b></span><span style="flex:1;text-align:left"><b style="display:block;font-size:15px">Profil hotový z ${pd.pct} %</b><span class="small muted">${m.profileBonus ? 'Čím víc o vás víme, tím líp vám pohlídáme' : 'Dokončete ho a získejte +100 bodů'}</span></span>${ic('chev', 16)}</button>` : ''}
   ${meProfileCards(m)}
   ${watchSection()}
   ${actCard()}
   <div class="card"><h3>Oblíbené podniky</h3>${[...myFavs()].filter(P).map(id => `<button class="between" data-a="place" data-id="${id}" style="border:0;background:none;padding:6px 0;border-top:1px solid var(--line);text-align:left;width:100%"><b style="font-size:14px">${esc(P(id).name)}</b>${ic('chev', 16)}</button>`).join('') || '<span class="hint">Přidejte srdíčkem u podniku.</span>'}</div>
   <div class="card dark" style="gap:8px"><b style="font-size:17px">Aplikace pro podniky</b><span class="small" style="opacity:.8">Pro test si můžete zahrát obsluhu kteréhokoli testovacího podniku: potvrzovat návštěvy, zadávat nabídky a vyřizovat rezervace.</span><button class="btn" data-a="bizpick" style="background:var(--card);color:var(--text);border:0">${ic('store', 18)}Přepnout do režimu podniku</button></div>
   <button class="btn full" data-a="logout">Odhlásit se</button>
   <p class="hint" style="text-align:center">Tappni · testovací verze VIEW · ${APP_VER}</p></div>`;
}
function profileSheet(){
  const m = S.me; S.pf = S.pf || {interests:[...(m.interests || [])], people:JSON.parse(JSON.stringify(m.people || [])), car:{...(m.car || {})}, birthday:m.birthday || '', first:m.firstName || first(m.name), last:m.lastName || (m.name || '').split(' ').slice(1).join(' ')};
  const f = S.pf;
  openSheet(`${sheetHead('Můj profil', 'Podle toho vám hlídám dárky, servis a nabídky')}
   <div class="row"><div style="flex:1"><label class="lb" for="pn">Jméno</label><input id="pn" class="input" style="margin-top:6px" value="${esc(f.first)}"></div><div style="flex:1"><label class="lb" for="pln">Příjmení</label><input id="pln" class="input" style="margin-top:6px" value="${esc(f.last)}"></div></div>
   <div><label class="lb" for="pb">Moje narozeniny (den. měsíc.)</label><input id="pb" class="input" style="margin-top:6px" placeholder="14. 10." value="${esc(f.birthday)}"></div>
   <div><span class="lb">Co mě zajímá</span><div class="wrapchips" style="margin-top:8px">${INTERESTS.map(i => `<button class="chip" data-a="pfint" data-id="${i}" aria-pressed="${f.interests.includes(i)}">${i}</button>`).join('')}</div></div>
   <div><span class="lb">Moji blízcí</span>${f.people.map((p, i) => `<div class="between card" style="flex-direction:row;padding:10px 12px;margin-top:8px"><span><b style="font-size:14px">${esc(p.name)}</b><div class="small muted">${esc(p.date)} · ${esc((p.likes || []).join(', '))}</div></span><button class="round" data-a="pfdel" data-id="${i}" aria-label="Odebrat">${ic('close', 15)}</button></div>`).join('')}
    <div class="card" style="margin-top:8px;gap:8px;padding:12px"><input id="ppn" class="input" placeholder="Jméno (např. Mamka)"><input id="ppd" class="input" placeholder="Narozeniny (např. 30. 12.)"><input id="ppl" class="input" placeholder="Co má rád(a) (např. kosmetika, květiny)"><button class="btn soft" data-a="pfadd">${ic('plus', 16)}Přidat blízkého</button></div></div>
   <div><span class="lb">Moje auto</span><div class="card" style="margin-top:8px;gap:8px;padding:12px"><input id="pcn" class="input" placeholder="Auto (např. Škoda Octavia)" value="${esc(f.car.name || '')}"><input id="pcs" class="input" placeholder="STK (měsíc/rok, např. 4/2027)" value="${esc(f.car.stk || '')}"><input id="pct" class="input" placeholder="Pneumatiky (letní / zimní)" value="${esc(f.car.tyres || '')}"></div></div>
   <button class="btn primary full" data-a="pfsave">${ic('check', 18)}Uložit profil</button>`);
}
const pfRead = () => { const f = S.pf; f.first = $('#pn').value; f.last = $('#pln').value; f.birthday = $('#pb').value; f.car = {name:$('#pcn').value.trim(), stk:$('#pcs').value.trim(), tyres:$('#pct').value.trim()}; };

/* detail podniku */
const ptop = right => { const from = S.stack.length > 1 ? (S.stack[S.stack.length - 2] === '#act' ? 'Moje aktivity' : 'Zpět') : ({home:'Domů', discover:'Nabídky', card:'Karta', ai:'Asistent', me:'Já'}[S.tab] || 'Zpět');
  return `<div class="ptop"><div class="ptop-in"><button class="pback" data-a="back" aria-label="Zpět">${ic('back', 18)}<span>${from}</span></button>${right}</div></div>`; };
function vPlace(id){
  const p = P(id); if (!p) return '<div class="view"><button class="btn" data-a="back">Zpět</button></div>';
  if (p.kind === 'mall') return vMall(p);
  const fav = myFavs().has(id), food = p.kind === 'restaurant' || p.kind === 'cafe';
  const acts = p.unv ? [['nav','Trasa','route']] : food ? [['cal','Stůl','table'],['bag','Objednat','order'],['nfc','Jsem tu','tap'],['nav','Trasa','route']]
    : p.kind === 'stay' ? [['cal','Pobyt','book'],['gift','Poukaz','voucher'],['nfc','Jsem tu','tap'],['nav','Trasa','route']]
    : p.kind === 'shop' ? [['bag','Objednat','order'],['gift','Poukaz','voucher'],['nfc','Jsem tu','tap'],['nav','Trasa','route']]
    : [['cal','Termín','book'],['gift','Poukaz','voucher'],['nfc','Jsem tu','tap'],['nav','Trasa','route']];
  const offers = S.offers.filter(o => o.place === id && seesOffer(o));
  const c = stampCount(id);
  const pend = S.visits.find(v => v.placeId === id && v.status === 'pending');
  return `<div class="view nopad">${ptop(`<button class="round glass favbtn ${fav ? 'on' : ''}" data-a="fav" data-id="${id}" aria-pressed="${fav}" aria-label="Oblíbené" style="color:${fav ? 'var(--pink)' : '#fff'}">${ic('heart', 20, fav ? 'fill' : '')}</button>`)}<div class="hero">${photo(p.img, p.ic)}</div>
   <div><div class="small muted">${[p.sub || p.cat, p.addr, p.open].filter(Boolean).map(esc).join(' · ')}</div><h1 style="margin-top:2px">${esc(p.name)}</h1>
    ${p.unv ? `<div class="row small" style="margin-top:6px"><span class="unv">${ic('clock', 13)}Neověřený profil</span></div>` : `<div class="row small" style="margin-top:4px;gap:6px"><span class="gl">G</span><b>${String(p.rating).replace('.', ',')}</b>${stars(p.rating)}<span class="muted">${kc(p.reviews)} recenzí</span></div>`}</div>
   ${p.unv ? `<div class="card" style="background:var(--soft);border-color:transparent"><b>Profil zatím nikdo nepřevzal</b><span class="small muted">Údaje jsme převzali z OpenStreetMap. Jakmile si majitel profil ověří, doplní fotky, nabídku a věrnostní klub.</span></div>` : ''}
   ${pend ? `<div class="card" style="background:var(--soft);border-color:transparent;flex-direction:row;align-items:center">${ic('clock', 22)}<span style="flex:1"><b>Čeká na potvrzení obsluhou</b><div class="small muted">Návštěva odeslána ${ago(pend.created)}</div></span></div>` : ''}
   <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">${acts.map(([i, l, a]) => `<button class="card" data-a="${a}" data-id="${id}" style="padding:10px 0;align-items:center;gap:5px;font-weight:800;font-size:12.5px${p.unv ? ';grid-column:span 4;flex-direction:row;justify-content:center' : ''}">${ic(i, 21)}<span>${l}</span></button>`).join('')}</div>
   ${p.lunch ? `<div class="card dark"><span class="demo" style="color:#9AA3B5">Dnes v poledne</span><b style="font-size:17px">${esc(p.lunch.t)}</b><div class="between"><span><b style="font-size:21px">${p.lunch.p} Kč</b> <s style="opacity:.6">${p.lunch.o} Kč</s></span><div class="row" style="gap:6px"><button class="btn sm" data-a="order" data-id="${id}" style="background:transparent;color:#fff;border-color:#3A4152">Objednat</button><button class="btn sm" data-a="table" data-id="${id}" style="background:var(--card);color:var(--text);border:0">Stůl</button></div></div></div>` : ''}
   ${p.deal ? `<button class="card" data-a="m3nav" data-id="${p.id}" style="flex-direction:row;align-items:center;text-align:left"><span class="ico" style="background:var(--soft);color:var(--gold)">${ic('tag', 20)}</span><span style="flex:1"><b>${esc(p.deal)}</b><div class="small muted">Akce v prodejně · dovedeme vás k ní</div></span>${ic('nav', 18)}</button>` : ''}
   ${offers.map(o => `<button class="card" data-a="offer" data-id="${o.id}" style="flex-direction:row;align-items:center;text-align:left"><span class="ico" style="background:var(--soft);color:var(--accentT)">${ic('tag', 20)}</span><span style="flex:1"><b>${esc(o.title)}</b><div class="small muted">${o.aud === 'all' ? 'Pro všechny' : 'Jen pro vás'} · ${kc(o.price)} Kč${o.old ? ` místo ${kc(o.old)} Kč` : ''}</div></span>${ic('chev', 16)}</button>`).join('')}
   ${(() => { const E = EVT.filter(e => e.place === id); return E.length ? `<div class="sec"><h2>Akce</h2></div><div class="hscroll">${E.map(e => evCard({...e, why:evWhy(e), go:(S.me.goEvents || []).includes(e.id)})).join('')}</div>` : ''; })()}
   ${p.services ? `<div class="card"><h3>${p.kind === 'stay' ? 'Pokoje' : 'Ceník'}</h3>${p.services.map(([n, cc]) => `<div class="between" style="border-top:1px solid var(--line);padding-top:8px"><span>${esc(n)}</span><span class="row" style="gap:10px"><b>${kc(cc)} Kč</b><button class="btn sm soft" data-a="book" data-id="${id}" data-s="${esc(n)}">${p.kind === 'stay' ? 'Poptat' : 'Objednat'}</button></span></div>`).join('')}</div>` : ''}
   ${p.menu ? `<div class="card"><h3>${food ? 'Menu' : 'Nabídka'}</h3>${p.menu.map(([n, cc]) => `<div class="between" style="border-top:1px solid var(--line);padding-top:8px"><span>${esc(n)}</span><b>${kc(cc)} Kč</b></div>`).join('')}</div>` : ''}
   ${p.of ? `<div class="card"><div class="between"><h3>Vaše razítka ${c} / ${p.of}</h3><span class="small muted">${esc(p.reward)}</span></div><div class="stamps ${p.of > 12 ? 'many' : ''}">${Array.from({length:p.of}, (_, i) => `<i class="${i < c ? 'f' : ''}"></i>`).join('')}</div>${c >= p.of ? `<b style="color:var(--ok)">${ic('gift', 16)} Odměna je připravená. Řekněte si o ni obsluze.</b>` : '<span class="hint">Razítko dostanete, když obsluha potvrdí návštěvu nebo vyřídí objednávku.</span>'}</div>` : ''}
   ${p.mall ? `<div class="card" style="flex-direction:row;align-items:center;gap:12px"><span class="ico" style="background:var(--soft);color:var(--accentT)">${ic('store', 20)}</span><span style="flex:1"><b>V ${esc((P(p.mall) || {}).name || 'obchodním centru')}</b><div class="small muted">${p.fl != null && M3MALL[p.mall] && M3MALL[p.mall].FL.length > 1 ? 'Patro ' + String(p.fl).replace('-', '−') + ' · ' : ''}Dovedeme vás k obchodu v plánku centra</div></span><button class="btn primary sm" data-a="m3nav" data-id="${p.id}">${ic('nav', 15)}Navigovat</button></div>` : ''}
   ${gbpInfo(p)}
   ${p.mall && S.mode === 'biz' && (S.biz === p.mall || S.biz === p.id) ? `<button class="btn ghost3d full" data-a="m3edit" data-id="${p.id}">${ic('edit', 16)}Upravit profil (správa centra / nájemce)</button>` : ''}
  </div>`;
}
/* sociální sítě podniku: p.soc {ig, fb, tt, yt, li, x} nebo odkazy z OpenStreetMap v p.ig */
const SOC = [['ig', 'Instagram', /instagram\.com/i], ['fb', 'Facebook', /facebook\.com|fb\.com/i], ['tt', 'TikTok', /tiktok\.com/i], ['yt', 'YouTube', /youtube\.com|youtu\.be/i], ['li', 'LinkedIn', /linkedin\.com/i], ['x', 'X (Twitter)', /twitter\.com|x\.com/i]];
function socLinks(p){
  const out = {}, norm = u => /^https?:\/\//i.test(u) ? u : 'https://' + u.replace(/^\/+/, '');
  Object.entries(p.soc || {}).forEach(([k, u]) => { if (u && SOC.some(s => s[0] === k)) out[k] = norm(String(u).trim()); });
  String(p.ig || '').split(/\s*·\s*|\s+/).filter(Boolean).forEach(u => { const s = SOC.find(x => x[2].test(u)); if (s && !out[s[0]]) out[s[0]] = norm(u); else if (!s && /^@?[\w.]+$/.test(u) && !out.ig) out.ig = 'https://www.instagram.com/' + u.replace('@', ''); });
  return SOC.filter(s => out[s[0]]).map(s => [s[0], out[s[0]]]);
}
function socIc(k){
  const P = {ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/>',
    fb:'<path d="M15.5 3H13a4 4 0 0 0-4 4v3H6.5v3.5H9V21h3.5v-7.5h3l.5-3.5h-3.5V7.3c0-.7.5-1.1 1.1-1.1h1.9z" fill="currentColor" stroke="none"/>',
    tt:'<path d="M14 3v11.6A3.6 3.6 0 1 1 10.4 11"/><path d="M14 3c.4 2.6 2.2 4.3 5 4.5"/>',
    yt:'<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2l5 2.8-5 2.8z" fill="currentColor" stroke="none"/>',
    li:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M12 17v-6.5M12 13.5a2.5 2.5 0 0 1 5 0V17"/><circle cx="8" cy="7.3" r="1" fill="currentColor" stroke="none"/>',
    x:'<path d="M4.5 4.5l15 15M19.5 4.5l-15 15"/>'}[k] || '';
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P}</svg>`;
}
function gbpInfo(p){
  const d = new Date().getDay(), today = (d + 6) % 7;
  const AI = {acc:'user', wc:'check', baby:'heart', kids:'star', atm:'card', bike:'nav', park:'park'};
  return `<div class="card gbp"><h3 style="margin:0">O podniku</h3>
    ${p.desc ? `<p style="margin:0 0 4px">${esc(p.desc)}</p>` : ''}
    <div class="gbp-r">${ic('pin', 18)}<div><b>${esc(p.addr)}</b><span class="small muted">Adresa</span></div></div>
    ${p.week ? `<details class="gbp-r gbp-h"><summary>${ic('clock', 18)}<div><b>Dnes ${esc(p.week[today][1])}</b><span class="small muted">Otevírací doba · zobrazit týden</span></div>${ic('chev', 16)}</summary>
      <table>${p.week.map((w, i) => `<tr class="${i === today ? 'on' : ''}"><td>${w[0]}</td><td>${w[1]}</td></tr>`).join('')}</table>
      ${p.special ? `<div class="small muted" style="margin:10px 0 4px;font-weight:800">Svátky a zvláštní otevírací doba</div><table>${p.special.map(w => `<tr><td>${w[0]}</td><td>${w[1]}</td></tr>`).join('')}</table>` : ''}</details>` : ''}
    ${!p.week && p.hours ? `<div class="gbp-r">${ic('clock', 18)}<div><b>${esc(p.hours)}</b><span class="small muted">Otevírací doba</span></div></div>` : ''}
    ${p.tel ? `<a class="gbp-r" href="tel:${esc(p.tel.replace(/\s/g, ''))}" style="text-decoration:none">${ic('phone', 18)}<div><b>${esc(p.tel)}</b><span class="small muted">Telefon</span></div></a>` : ''}
    ${p.email ? `<a class="gbp-r" href="mailto:${esc(p.email)}" style="text-decoration:none">${ic('mail', 18)}<div><b>${esc(p.email)}</b><span class="small muted">E-mail</span></div></a>` : ''}
    ${p.web ? `<button class="gbp-r gbp-btn" data-a="web" data-id="${esc(p.web)}">${ic('globe', 18)}<div><b>${esc(p.web)}</b><span class="small muted">Web</span></div></button>` : ''}
    ${socLinks(p).length ? `<div class="gbp-r gbp-soc">${ic('heart', 18)}<div><div class="soc-row">${socLinks(p).map(([k, u]) => `<button class="soc soc-${k}" data-a="web" data-id="${esc(u.replace(/^https?:\/\//, ''))}" aria-label="${SOC.find(s => s[0] === k)[1]}">${socIc(k)}</button>`).join('')}</div><span class="small muted">Sociální sítě</span></div></div>` : ''}
    ${p.ig ? `<div class="gbp-r">${ic('heart', 18)}<div><b>${esc(p.ig)}</b><span class="small muted">Sociální sítě</span></div></div>` : ''}
    ${p.gcat ? `<div class="gbp-r">${ic('tag', 18)}<div><b>${esc(p.gcat)}</b><span class="small muted">Kategorie na Googlu</span></div></div>` : ''}
    ${p.attrs ? `<div class="small muted" style="font-weight:800;margin-top:6px">Vybavení a služby</div><div class="gbp-at">${p.attrs.map(([k, t]) => `<span>${ic(AI[k] || 'check', 14)}${esc(t)}</span>`).join('')}</div>` : ''}
  </div>`;
}
function floorSvg(fl){
  const shops = SHOPS.filter(s => s[1] === fl);
  const cells = shops.map((s, i) => { const x = 4 + (i % 4) * 24, y = i < 4 ? 6 : 40; return `<g><rect x="${x}" y="${y}" width="21" height="22" rx="2.5" fill="${s[2] ? '#EAEFFF' : 'var(--card2)'}" stroke="#D5DBE5" stroke-width=".5"/><text x="${x + 10.5}" y="${y + 12.5}" font-size="3" text-anchor="middle" fill="#0B0D12" font-weight="700">${esc(s[0].split(' ')[0])}</text></g>`; }).join('');
  return `<svg viewBox="0 0 100 70" style="width:100%;height:auto;border-radius:12px;background:var(--card2)">${cells}<rect x="4" y="30.5" width="92" height="7" rx="2" fill="#fff" stroke="#E4E7EC" stroke-width=".4"/><circle cx="10" cy="34" r="2" fill="#2F5BFF"/><text x="13.5" y="35" font-size="2.8" fill="#2448D8" font-weight="800">Jste zde · vchod A</text></svg>`;
}
function navSheet(name){
  const s = SHOPS.find(x => x[0] === name) || SHOPS[0]; const up = s[1] !== 'přízemí';
  openSheet(`${sheetHead('Navigace k obchodu', esc(s[0]) + ' · ' + s[1])}
   <div class="card" style="padding:12px">${floorSvg(s[1]).replace('</svg>', `<path d="M10 34 H${up ? 52 : 40} ${up ? 'V24' : 'V18'}" stroke="#2F5BFF" stroke-width="1.2" fill="none" stroke-dasharray="2 1.4"/><circle cx="${up ? 52 : 40}" cy="${up ? 24 : 18}" r="1.8" fill="#C2255C"/></svg>`)}</div>
   <ol style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px">${(up ? ['Od vchodu A rovně 40 m k atriu','Eskalátorem do 1. patra','Vlevo, třetí obchod po pravé ruce'] : ['Od vchodu A rovně 30 m','Za kavárnou doprava','Obchod je po levé ruce']).map(t => `<li>${t}</li>`).join('')}</ol>
   <button class="btn primary full" data-a="close">${ic('nav', 18)}Rozumím</button>`);
}

/* toky */
function remSheet(k, i){
  if (k === 'ev') return evSheet(i);
  if (k === 'custom') return customSheet(+i);
  if (k === 'ctr') return contractSheet(+i);
  if (k === 'cnew'){ contractSheet(-1); S.ctr.type = CTYPES[+i || 0][0]; return contractSheet2(); }
  if (k === 'carset') return obStart('home', true);
  if (k === 'routine') return obStart('routine', true);
  if (k === 'people') return obStart('dates', true);
  if (k === 'xmas'){ S.evf = 'all'; S.tab = 'discover'; S.stack = []; return draw(); }
  if (k === 'person'){ const p = S.me.people[+i];
    openSheet(`${sheetHead('Dárek: ' + esc(p.name), `Narozeniny ${esc(p.date)} · ${esc((p.likes || []).join(', '))}`)}
    ${[['lea','Dárkový poukaz na ošetření','voucher','Koupit poukaz'],['kvetiny','Kytice s doručením','order','Objednat'],['dvorek','Dort na oslavu','order','Objednat']].filter(([id]) => P(id)).map(([id, t, a, b]) => `<div class="listrow">${photo(P(id).img, P(id).ic)}<span class="tx"><b>${t}</b><span class="small muted">${esc(P(id).name)}</span><button class="btn sm primary" style="align-self:flex-start;margin-top:4px" data-a="${a}" data-id="${id}">${b}</button></span></div>`).join('')}`); }
  if (k === 'svc') bookSheet(i);
  if (k === 'tyres') bookSheet('pneu', 'Přezutí osobní');
  if (k === 'stk') bookSheet('servis', 'Příprava na STK');
  if (k === 'bday') openSheet(`${sheetHead('Oslava narozenin', 'Podniky se salonkem')}${['bistro','hotel'].filter(P).map(id => `<div class="listrow">${photo(P(id).img, P(id).ic)}<span class="tx"><b>${esc(P(id).name)}</b><span class="small muted">Salonek pro oslavu</span><button class="btn sm primary" style="align-self:flex-start;margin-top:4px" data-a="inquiry" data-id="${id}">Poptat oslavu</button></span></div>`).join('')}`);
}
function bookSheet(id, svc){
  const p = P(id); const b = S.bk = (S.bk && S.bk.id === id) ? {...S.bk, svc: svc || S.bk.svc} : {id, svc: svc || (p.services ? p.services[0][0] : ''), day:0, time:null};
  const days = nextDays(), stay = p.kind === 'stay';
  const times = stay ? ['1 noc','2 noci','3 noci','víkend'] : ['8:30','9:30','10:30','13:00','14:30','16:30','17:30','18:30'];
  const dayT = days[b.day].t;
  const taken = [];
  openSheet(`${sheetHead(stay ? 'Poptávka pobytu' : 'Objednat termín', esc(p.name))}
   ${p.services ? `<div><span class="lb">${stay ? 'Pokoj' : 'Služba'}</span><div class="wrapchips" style="margin-top:8px">${p.services.map(([n, c]) => `<button class="chip" data-a="bksvc" data-id="${esc(n)}" aria-pressed="${n === b.svc}">${esc(n)} · ${kc(c)} Kč</button>`).join('')}</div></div>` : ''}
   <div><span class="lb">${stay ? 'Příjezd' : 'Den'}</span><div class="days" style="margin-top:8px">${days.map((d, i) => `<button data-a="bkday" data-id="${i}" aria-pressed="${i === b.day}"><small>${d.k}</small>${d.d}</button>`).join('')}</div></div>
   <div><span class="lb">${stay ? 'Délka' : 'Čas'}</span><div class="seg" style="margin-top:8px">${times.map(t => `<button class="slot" data-a="bktime" data-id="${t}" aria-pressed="${t === b.time}" ${taken.includes(t) ? 'disabled' : ''}>${t}</button>`).join('')}</div></div>
   <button class="btn primary full" data-a="bkok" ${b.time ? '' : 'disabled'}>${b.time ? `${ic('check', 18)}${stay ? 'Odeslat poptávku' : 'Objednat'} · ${days[b.day].k} ${days[b.day].d} · ${b.time}` : 'Vyberte čas'}</button>
   <span class="hint">Podnik termín potvrdí v aplikaci pro podniky. Stav uvidíte v „Moje rezervace“.</span>`);
}
function tableSheet(id){
  const t = S.tb = S.tb && S.tb.id === id ? S.tb : {id, ppl:2, day:0, time:'12:00'}; const days = nextDays();
  openSheet(`${sheetHead('Rezervace stolu', esc(P(id).name))}
   <div><span class="lb">Počet osob</span><div class="seg" style="margin-top:8px">${[1,2,3,4,6,8].map(n => `<button data-a="tbppl" data-id="${n}" aria-pressed="${n === t.ppl}">${n}</button>`).join('')}</div></div>
   <div><span class="lb">Den</span><div class="days" style="margin-top:8px">${days.map((d, i) => `<button data-a="tbday" data-id="${i}" aria-pressed="${i === t.day}"><small>${d.k}</small>${d.d}</button>`).join('')}</div></div>
   <div><span class="lb">Čas</span><div class="seg" style="margin-top:8px">${['11:30','12:00','12:30','13:00','18:00','18:30','19:00','20:00'].map(x => `<button class="slot" data-a="tbtime" data-id="${x}" aria-pressed="${x === t.time}">${x}</button>`).join('')}</div></div>
   <input id="tbnote" class="input" placeholder="Poznámka (např. dětská židlička)">
   <button class="btn primary full" data-a="tbok">${ic('check', 18)}Rezervovat · ${days[t.day].k} ${days[t.day].d} · ${t.time} · ${t.ppl} os.</button>`);
}
function orderSheet(id){
  const p = P(id); const o = S.ord = S.ord && S.ord.id === id ? S.ord : {id, q:{}, t:'12:15'};
  const items = p.menu || [[p.lunch ? p.lunch.t : 'Objednávka', p.lunch ? p.lunch.p : 0]];
  const sum = items.reduce((a, [n, c]) => a + (o.q[n] || 0) * c, 0);
  openSheet(`${sheetHead(p.kind === 'shop' ? 'Objednávka / rezervace zboží' : 'Objednávka s vyzvednutím', esc(p.name))}
   ${items.map(([n, c]) => `<div class="between card" style="flex-direction:row;padding:12px"><span style="flex:1"><b style="font-size:14px">${esc(n)}</b><div class="small muted">${kc(c)} Kč</div></span><span class="qty"><button data-a="q-" data-id="${esc(n)}" aria-label="Méně">−</button><b>${o.q[n] || 0}</b><button data-a="q+" data-id="${esc(n)}" aria-label="Více">+</button></span></div>`).join('')}
   <div><span class="lb">Vyzvednutí</span><div class="seg" style="margin-top:8px">${['dnes 12:00','dnes 12:15','dnes 17:00','zítra'].map(x => `<button aria-pressed="${x === o.t}" data-a="ordt" data-id="${x}">${x}</button>`).join('')}</div></div>
   <button class="btn dark full" data-a="pay" ${sum ? '' : 'disabled'}>${sum ? `Odeslat objednávku · ${kc(sum)} Kč` : 'Vyberte položky'}</button>
   <span class="hint">V testu se neplatí. Zaplatíte na místě, objednávka se započítá do věrnosti.</span>`);
}
function voucherSheet(id){
  const names = [...(S.me.people || []).map(p => p.name), 'Někoho jiného'];
  const v = S.vc = S.vc && S.vc.id === id ? S.vc : {id, val:500, to:names[0]};
  openSheet(`${sheetHead('Dárkový poukaz', esc(P(id).name))}
   <div style="border-radius:20px;padding:18px;background:linear-gradient(135deg,#4F5CFF,#6A3CF5 55%,#B843E6);color:#fff;display:flex;flex-direction:column;gap:18px"><div class="between"><b>${esc(P(id).name)}</b><span class="small" style="opacity:.8">Dárkový poukaz</span></div><div class="between" style="align-items:flex-end"><b style="font-size:30px">${kc(v.val)} Kč</b><span class="small" style="opacity:.85">Pro: ${esc(v.to)}</span></div></div>
   <div><span class="lb">Hodnota</span><div class="seg" style="margin-top:8px">${[300,500,1000,1500].map(n => `<button data-a="vcval" data-id="${n}" aria-pressed="${n === v.val}">${kc(n)}</button>`).join('')}</div></div>
   <div><span class="lb">Pro koho</span><div class="wrapchips" style="margin-top:8px">${names.map(n => `<button class="chip" data-a="vcto" data-id="${esc(n)}" aria-pressed="${n === v.to}">${esc(n)}</button>`).join('')}</div></div>
   <button class="btn dark full" data-a="vcpay">Objednat poukaz · ${kc(v.val)} Kč</button><span class="hint">V testu se neplatí, podnik objednávku jen potvrdí.</span>`);
}
function done(title, lines, extra = '', bad){
  openSheet(`<div style="text-align:center;display:flex;flex-direction:column;gap:6px"><div class="okbig" ${bad ? 'style="background:var(--warnSoft);color:var(--warn)"' : ''}>${ic(bad ? 'close' : 'check', 38)}</div><h2 style="margin-top:6px">${title}</h2><span class="muted">${lines}</span></div>${extra}<button class="btn primary full" data-a="close">Hotovo</button>`);
}
function tapSheet(q){
  const qq = norm((q ?? S.tapq ?? '').trim()); S.tapq = q ?? S.tapq ?? '';
  const L = PL().filter(p => !p.vacant).filter(p => !qq || norm(p.name + ' ' + p.cat + ' ' + (p.addr || '')).includes(qq)).sort((a, b) => distM(a) - distM(b));
  const hasNFC = 'NDEFReader' in window;
  openSheet(`${sheetHead('Jsem v podniku', 'Spárujte se s podnikem a sbírejte razítka, body a akce')}
   <div class="tapgrid">
    <button class="tapopt" data-a="tapnfc"><span class="tap-anim">${ic('nfc', 26)}<i></i><i></i></span><b>Přiložit k NFC</b><small>${hasNFC ? 'Klepněte a přiložte telefon ke štítku' : 'Přiložte iPhone ke štítku na pultu, aplikace se spáruje sama'}</small></button>
    <button class="tapopt" data-a="tapqr"><span class="tap-ico">${ic('qr', 26)}</span><b>Naskenovat QR</b><small>Kód na pultu nebo stolku</small></button>
   </div>
   <label class="dsearch">${ic('search', 18)}<input id="tapq" placeholder="Nebo najděte podnik, kde jste" value="${esc(S.tapq || '')}" autocomplete="off"></label>
   <div class="small muted" style="font-weight:800;margin-top:2px">${qq ? `Nalezeno ${L.length}` : 'Nejblíže vám'}</div>
   <div id="taplist" style="display:flex;flex-direction:column;gap:8px">${L.slice(0, qq ? 30 : 6).map(p => `<button class="listrow" data-a="tappick" data-id="${p.id}">${photo(p.img, p.ic)}<span class="tx"><b>${esc(p.name)}</b><span class="small muted">${esc(p.cat)} · ${p.mall ? 'OC Olympia' : esc(p.dist || '')}</span></span><span class="tap-go">Spárovat</span></button>`).join('') || '<div class="empty">Podnik jsme nenašli</div>'}</div>`);
}
/* odkaz z NFC/QR: …?p=<id> */
function tagId(txt){ try { const u = new URL(txt, location.href); const id = u.searchParams.get('p'); if (id) return {id, at:u.searchParams.get('at')}; } catch (e) {} const m = String(txt).match(/[?&]p=([\w-]+)/); return m ? {id:m[1]} : (P(String(txt).trim()) ? {id:String(txt).trim()} : null); }
function pairFrom(txt){ const t = tagId(txt); if (!t || !P(t.id)){ toast('Tento kód nepatří žádnému podniku v Tappni', 'close'); return false; } closeSheet(); if (t.at) S.pendingAt = t.at; openTag(t.id); return true; }
async function tapNFC(){
  if (!('NDEFReader' in window)){ toast('Na iPhonu stačí přiložit telefon ke štítku, i se zamčenou obrazovkou', 'nfc'); return; }
  try { const r = new NDEFReader(); await r.scan(); toast('Přiložte telefon ke štítku…', 'nfc');
    r.onreading = ev => { for (const rec of ev.message.records){ try { const t = new TextDecoder().decode(rec.data); if (pairFrom(t)) return; } catch (e) {} } };
  } catch (e) { toast('NFC se nepodařilo spustit', 'close'); }
}
async function tapQR(){
  const ov = document.createElement('div'); ov.className = 'cropov on scanov';
  ov.innerHTML = `<div class="crop-top"><button class="round" data-s="x" aria-label="Zavřít">${ic('close', 18)}</button><b>Naskenujte QR v podniku</b><span style="width:40px"></span></div>
   <div class="scan-vp"><video playsinline muted></video><i class="scan-frame"></i><i class="scan-line"></i></div><p class="small muted" style="text-align:center">Namiřte fotoaparát na QR kód Tappni na pultu nebo stolku</p>`;
  document.body.appendChild(ov);
  let reader, done = false; const stop = () => { try { reader && reader.reset(); } catch (e) {} ov.remove(); };
  ov.addEventListener('click', e => { if (e.target.closest('[data-s]')) stop(); });
  try { const Z = await loadScript(ZXU, 'ZXing'); reader = new Z.BrowserQRCodeReader();
    await reader.decodeFromConstraints({video:{facingMode:'environment'}}, ov.querySelector('video'), r => { if (!r || done) return; done = true; stop(); pairFrom(r.getText()); });
  } catch (x) { stop(); toast('Fotoaparát není dostupný – najděte podnik v seznamu', 'close'); }
}
/* ---------- upozornění (zvoneček) ---------- */
function notifs(){
  if (!S.me) return [];
  const rd = new Set(S.me.nread || []), out = [], since = S.me.created || 0, add = n => out.push({...n, read:rd.has(n.id)});
  myOffers().forEach(o => { const p = P(o.place); add({id:'o:' + o.id, g:'Akce', ts:o.created || 0, ic:o.type === 'flash' ? 'bolt' : 'tag', col:'var(--gold)', t:`${o.type === 'flash' ? 'Blesková akce' : o.aud !== 'all' ? 'Akce jen pro vás' : 'Nová akce'}: ${o.title}`, s:`${p.name}${o.price ? ' · ' + kc(o.price) + ' Kč' : ''}`, a:'offer', aid:o.id}); });
  PL().filter(p => p.mall && p.deal && (myFavs().has(p.id) || myFavs().has(p.mall))).forEach(p => add({id:'d:' + p.id + ':' + p.deal, g:'Akce', ts:0, ic:'tag', col:'var(--gold)', t:`Akce v ${(P(p.mall) || {}).short || (P(p.mall) || {}).name || 'centru'}: ${p.deal}`, s:p.name, a:'place', aid:p.id}));
  S.bookings.forEach(b => { if (!['ok', 'prep', 'done', 'deny'].includes(b.status)) return; const p = P(b.placeId); if (!p) return;
    const T = {ok:['Potvrzeno', 'check', 'var(--ok)'], prep:['Připravuje se', 'clock', 'var(--accentT)'], done:['Hotovo, můžete vyzvednout', 'check', 'var(--ok)'], deny:['Bohužel zamítnuto', 'close', 'var(--red)']}[b.status];
    add({id:'b:' + b.id + ':' + b.status, g:'Pro vás', ts:b.at || b.created, ic:T[1], col:T[2], t:`${p.name}: ${T[0]}`, s:esc(b.item || b.title || b.service || (b.kind === 'inquiry' ? 'Poptávka' : 'Rezervace')), a:'act'}); });
  S.visits.filter(v => v.status === 'ok').slice(0, 10).forEach(v => { const p = P(v.placeId); if (p) add({id:'v:' + v.id, g:'Pro vás', ts:v.at || v.created, ic:'check', col:'var(--ok)', t:`+1 razítko: ${p.name}`, s:'Návštěva potvrzena · +20 bodů', a:'place', aid:p.id}); });
  myClubs().filter(p => stampCount(p.id) >= (p.of || 10)).forEach(p => add({id:'r:' + p.id + ':' + stampCount(p.id), g:'Pro vás', ts:now(), ic:'gift', col:'var(--pink)', t:`Odměna čeká: ${p.reward || 'odměna'}`, s:`${p.name} · nasbírali jste všechna razítka`, a:'place', aid:p.id}));
  if (typeof pkNotifs === 'function') pkNotifs().forEach(add);
  reminders().forEach(r => add({id:'m:' + r.k + ':' + (r.i ?? r.id ?? '') + ':' + r.t, g:'Hlídám za vás', ts:now() - (r.n || 0) * 6e4, ic:r.ic, col:r.col, t:r.t, s:r.s, a:'rem', aid:r.k, ai:r.i ?? r.id ?? ''}));
  return out.filter(n => n.g !== 'Pro vás' || n.ts >= since - 1).sort((a, b) => (a.read - b.read) || (b.ts - a.ts));
}
function notifSheet(){
  const L = notifs(), N = L.filter(n => !n.read), O = L.filter(n => n.read).slice(0, 15);
  S.nlist = L;
  const row = n => `<button class="listrow nrow${n.read ? '' : ' unread'}" data-a="nopen" data-id="${esc(n.id)}"><span class="ico" style="background:var(--card2);color:${n.col}">${ic(n.ic, 19)}</span><span class="tx"><span class="small muted" style="font-weight:800">${n.g}${n.ts && n.g !== 'Hlídám za vás' ? ' · ' + ago(n.ts) : ''}</span><b>${esc(n.t)}</b><span class="small muted">${n.s}</span></span>${n.read ? '' : '<i class="ndot"></i>'}</button>`;
  openSheet(`${sheetHead('Upozornění', N.length ? `${N.length} ${N.length === 1 ? 'nové' : N.length < 5 ? 'nové' : 'nových'}` : 'Vše přečteno')}
   ${N.length ? `<div class="small muted" style="font-weight:800">Nové</div>${N.map(row).join('')}` : '<div class="empty">Nic nového. Jakmile podnik zveřejní akci nebo se změní vaše rezervace, ozveme se tady.</div>'}
   ${O.length ? `<div class="small muted" style="font-weight:800;margin-top:6px">Dříve</div>${O.map(row).join('')}` : ''}`);
  if (N.length) setTimeout(() => { const ids = [...new Set([...(S.me.nread || []), ...N.map(n => n.id)])].slice(-300); S.me.nread = ids; S.bellSeen = 0; API.upd('users', S.auth.uid, {nread:ids}).catch(() => {}); }, 400);
}
function notifOpen(id){
  const n = (S.nlist || []).find(x => x.id === id); if (!n) return; closeSheet();
  if (n.a === 'offer') return offerSheet(n.aid);
  if (n.a === 'place'){ S.stack = [n.aid]; return draw(); }
  if (n.a === 'act'){ S.stack = ['#act']; return draw(); }
  if (n.a === 'rem') return remSheet(n.aid, n.ai);
  if (n.a === 'mpark'){ S.mpk = null; return mParkSheet(n.aid); }
}
/* ---------- přidat hlídání ---------- */
const CUSTIC = {bday:'gift', anniv:'heart', doc:'doc', health:'med', home:'home', other:'clock'};
function customDays(c){ const m = String(c.date || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return null; const t = new Date(); t.setHours(0, 0, 0, 0); let d = new Date(+m[1], +m[2] - 1, +m[3]); if (c.yearly){ d = new Date(t.getFullYear(), +m[2] - 1, +m[3]); if (d < t) d = new Date(t.getFullYear() + 1, +m[2] - 1, +m[3]); } const n = Math.round((d - t) / DAY); return n < 0 ? null : n; }
const fmtYMD = v => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${+m[3]}. ${+m[2]}. ${m[1]}` : ''; };
function watchAdd(){
  const T = (i, col, t, d, a, id = '') => `<button class="wadd" data-a="${a}" data-id="${id}"><span class="ico" style="background:var(--card2);color:${col}">${ic(i, 21)}</span><span class="tx"><b>${t}</b><span class="small muted">${d}</span></span>${ic('chev', 16)}</button>`;
  openSheet(`${sheetHead('Co vám máme pohlídat?', 'Připomeneme to včas a nabídneme, co se hodí')}
   ${T('gift', 'var(--pink)', 'Narozeniny a svátky blízkých', 'Připomeneme předem a poradíme s dárkem', 'rem', 'people')}
   ${T('heart', 'var(--pink)', 'Výročí a důležitá data', 'Svatební výročí, den seznámení…', 'wcustom', 'new-anniv')}
   ${T('car', 'var(--ok)', 'Auto: STK, přezutí, servis', 'Termíny podle vašeho auta', 'rem', 'carset')}
   ${T('repeat', 'var(--accentT)', 'Pravidelné služby', 'Kadeřník, kosmetika, úklid…', 'rem', 'routine')}
   ${T('clock', 'var(--accentT)', 'Vlastní připomínka', 'Cokoli s datem, jednorázově nebo každý rok', 'wcustom', 'new-other')}`);
}
function customSheet(i = -1, kind = 'other'){
  const c = i >= 0 ? (S.me.custom || [])[i] : {t:'', date:'', yearly:kind === 'anniv', kind, lead:14};
  S.cust = {i, ...c};
  const K = [['anniv','Výročí'],['bday','Narozeniny'],['doc','Doklady'],['health','Zdraví'],['home','Domácnost'],['other','Jiné']];
  openSheet(`${sheetHead(i >= 0 ? 'Upravit hlídání' : 'Nové hlídání', 'Ozveme se v předstihu, který si zvolíte')}
   <div class="wrapchips">${K.map(([k, l]) => `<button class="chip" data-a="wckind" data-id="${k}" aria-pressed="${c.kind === k}">${ic(CUSTIC[k], 14)}${l}</button>`).join('')}</div>
   <div><label class="lb" for="wct">Co hlídáme</label><input id="wct" class="input" style="margin-top:6px" placeholder="Např. výročí svatby, platnost pasu" value="${esc(c.t)}"></div>
   <div class="row" style="gap:10px"><div style="flex:1"><label class="lb" for="wcd">Datum</label><input id="wcd" class="input" type="date" style="margin-top:6px" value="${esc(c.date)}"></div>
    <div style="flex:1"><label class="lb" for="wcl">Upozornit předem</label><select id="wcl" class="input" style="margin-top:6px">${[[3,'3 dny'],[7,'týden'],[14,'2 týdny'],[30,'měsíc'],[60,'2 měsíce']].map(([v, l]) => `<option value="${v}" ${+c.lead === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
   <label class="row" style="gap:10px;font-weight:700"><input id="wcy" type="checkbox" ${c.yearly ? 'checked' : ''} style="width:20px;height:20px">Opakovat každý rok</label>
   <div class="row" style="gap:8px">${i >= 0 ? `<button class="btn ghost3d" style="flex:1" data-a="wcdel" data-id="${i}">${ic('trash', 16)}Smazat</button>` : ''}<button class="btn primary" style="flex:2;min-height:50px" data-a="wcsave">${ic('check', 17)}Uložit</button></div>`);
}
async function customSave(){
  const c = S.cust, t = ($('#wct')?.value || '').trim(), d = $('#wcd')?.value || '';
  if (!t) return toast('Napište, co máme hlídat', 'close'); if (!d) return toast('Vyberte datum', 'close');
  const item = {t, date:d, yearly:!!$('#wcy')?.checked, kind:c.kind || 'other', lead:+($('#wcl')?.value || 14)};
  const L = [...(S.me.custom || [])]; c.i >= 0 ? L[c.i] = item : L.push(item);
  await API.upd('users', S.auth.uid, {custom:L}); closeSheet(); toast('Hlídáme: ' + t, 'check');
}
async function visit(id, offer){
  if (S.visits.find(v => v.placeId === id && v.status === 'pending' && !offer)){ toast('Návštěva už čeká na potvrzení', 'clock'); return; }
  try {
    const r = await API.add('visits', {uid:S.auth.uid, userName:S.me.name, code:S.me.code, placeId:id, status:'pending', created:now(), ...(offer ? {offerId:offer.id, offerTitle:offer.title} : {})});
    S.watch = r.id;
    openSheet(`<div style="text-align:center;padding:24px 0;display:flex;flex-direction:column;gap:10px;align-items:center"><div style="width:80px;height:80px;border-radius:50%;border:4px solid var(--soft);border-top-color:var(--accent);animation:spin 1s linear infinite"></div><h2>${esc(P(id).name)}</h2><span class="muted">${offer ? `Uplatnění: ${esc(offer.title)}<br>` : ''}Čeká na potvrzení obsluhou…</span><b style="font-size:26px;letter-spacing:.16em">${esc(S.me.code)}</b><span class="hint">Obsluha to vidí v aplikaci pro podniky v Přehledu.</span></div><button class="btn full" data-a="close">Zavřít, počkám</button>`);
  } catch (e) { err(e); }
}
const checkTag = () => { if (S.pendingPlace && S.me && P(S.pendingPlace)) openTag(S.pendingPlace); };
function openTag(id){ S.pendingPlace = null; if (!P(id)) return; if (P(id).kind === 'mall'){ const at = S.pendingAt || 'H'; S.pendingAt = null; return m3FromTag(at, id); } S.mode = 'user'; S.stack = [id]; draw(); openSheet(`${sheetHead('Vítejte v podniku', esc(P(id).name))}${photo(P(id).img, P(id).ic, '', 'height:150px;border-radius:16px')}<button class="btn primary full" data-a="tap" data-id="${id}">${ic('nfc', 18)}Potvrdit návštěvu a získat razítko</button><button class="btn full" data-a="close">Jen se dívám</button>`); }
function offerSheet(oid){
  const o = S.offers.find(x => x.id === oid); if (!o) return; const p = P(o.place);
  openSheet(`${photo(o.img || p.img, p.ic, '', 'height:190px;border-radius:18px;margin-top:4px')}
   <div><div class="small muted">${esc(p.name)} · ${p.dist}</div><h2 style="font-size:22px;margin-top:2px">${esc(o.title)}</h2><div class="price" style="margin-top:4px"><b style="font-size:22px">${kc(o.price)} Kč</b>${o.old ? `<s>${kc(o.old)} Kč</s>` : ''}</div></div>
   ${o.aud !== 'all' ? `<div class="hint" style="color:var(--pink)">${ic('heart', 14)} Tuto nabídku dostávají jen vybraní zákazníci podniku.</div>` : ''}
   <div class="row"><button class="btn full" data-a="place" data-id="${p.id}">Detail podniku</button><button class="btn primary full" data-a="redeem" data-id="${o.id}">${ic('qr', 18)}Uplatnit na místě</button></div>
   ${o.until ? `<span class="hint">Platí do ${fmtD(o.until)}.</span>` : ''}`);
}

/* =================== PODNIK =================== */
function bizPick(){
  const own = S.me.type === 'biz' && S.me.bizId; openSheet(`${sheetHead('Režim podniku', own ? 'Váš podnik' : 'Vyberte podnik, za který budete testovat')}${PL().filter(p => (!own || p.id === own) && !p.vacant).map(p => `<button class="listrow" data-a="setbiz" data-id="${p.id}">${photo(p.img, p.ic)}<span class="tx"><b>${esc(p.name)}</b><span class="small muted">${esc(p.cat)}</span></span>${ic('chev', 16)}</button>`).join('')}
   ${S.mode === 'biz' ? `<button class="btn full" data-a="touser">${ic('user', 18)}Zpět do zákaznické aplikace</button>` : ''}`);
}
const B = () => P(S.biz);
function bHeader(){
  const b = B(); const pend = S.b.visits.filter(v => v.status === 'pending').length + S.b.bookings.filter(x => x.status === 'new').length;
  return `<div class="between" style="padding-top:8px"><button class="row" data-a="bizpick" style="border:0;background:none;padding:0;text-align:left;gap:10px">${photo(b.img, b.ic, '', 'width:44px;height:44px;border-radius:12px;flex:none')}<span><span class="small muted">Režim podniku · ${esc(b.cat)}</span><b style="display:flex;align-items:center;gap:4px;font-size:18px">${esc(b.name)} <span style="transform:rotate(90deg);display:inline-flex">${ic('chev', 15)}</span></b></span></button>${pend ? `<span class="badge acc">${pend} nové</span>` : ''}</div>`;
}
function bRender(){
  const tabs = [['home','chart','Přehled'],['offers','tag','Akce'],['scan','qr','Načíst'],['people','star','Klub'],['more','store','Podnik']];
  if (!['home','offers','agenda','people','more'].includes(S.btab)) S.btab = 'home';
  $('#view').innerHTML = ({home:bHome, offers:bOffers, agenda:bAgenda, people:bPeople, more:bMore})[S.btab]();
  $('#nav').innerHTML = tabs.map(([k, i, l]) => k === 'scan'
    ? `<button class="mid" data-a="bycode" aria-label="Načíst zákazníka"><i>${ic('qr', 24)}${l}</i><span>${l}</span></button>`
    : `<button data-a="btab" data-id="${k}" aria-current="${k === S.btab ? 'page' : 'false'}">${ic(i, 23)}<span>${l}</span></button>`).join('');
}
const in30 = t => now() - t < 30 * DAY;
function bStats(){
  const ok = S.b.visits.filter(v => v.status === 'ok');
  const firstBy = {}; ok.forEach(v => { firstBy[v.uid] = Math.min(firstBy[v.uid] || Infinity, v.created); });
  const wk = [0,0,0,0,0,0,0]; const mon = new Date(); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
  ok.forEach(v => { if (v.created >= mon.getTime()) wk[(new Date(v.created).getDay() + 6) % 7]++; });
  const t0 = new Date(); t0.setHours(0, 0, 0, 0);
  return {visits:ok.filter(v => in30(v.created)).length, today:ok.filter(v => v.created >= t0.getTime()).length, newc:Object.values(firstBy).filter(in30).length, fans:S.b.fans.length, bookings:S.b.bookings.filter(x => in30(x.created)).length, wk, cust:Object.keys(firstBy).length, club:S.b.stamps.length};
}
const OTYPE = {flash:['bolt','#F2C14E','Blesková'], regular:['repeat','#7B5CFF','Pravidelná'], club:['star','#3DDC97','Věrnostní klub']};
function bOfferRow(o, i){
  const [icn, col, lbl] = OTYPE[o.type] || OTYPE.regular; const used = S.b.visits.filter(v => v.offerId === o.id && v.status === 'ok').length;
  const live = o.active && (!o.until || o.until > now());
  return `<div class="row" style="gap:12px;padding:10px 0;${i ? 'border-top:1px solid var(--line)' : ''}">${icoBox(icn, col, 38, 12, 18)}<span style="flex:1;min-width:0"><b style="display:block;font-size:14px">${esc(o.title)}</b><span class="small muted">${lbl}${o.type === 'flash' && o.until ? ' · do ' + hhmm(o.until) : o.until ? ' · do ' + fmtD(o.until) : ''} · uplatněno ${used}×</span></span><span class="pill" style="background:${tint(live ? col : '#A79FC4', 16)};color:${live ? col : 'var(--muted)'}">${live ? (o.type === 'flash' ? 'Dnes' : 'Aktivní') : 'Skončila'}</span></div>`;
}
function bHome(){
  const st = bStats(), b = B();
  const pend = S.b.visits.filter(v => v.status === 'pending');
  const ready = S.b.stamps.filter(s => b.of && s.count >= b.of);
  const newBk = S.b.bookings.filter(x => x.status === 'new').length;
  const mine = S.offers.filter(o => o.place === S.biz).sort((x, y) => (y.created || 0) - (x.created || 0)).slice(0, 4);
  const reach = new Set([...S.b.stamps.map(s => s.uid), ...S.b.fans.map(f => f.id || f.uid)]).size;
  const kpi = (v, l, col) => `<div style="flex:1;padding:12px;border-radius:16px;background:var(--card2)"><b style="display:block;font-size:22px;color:${col}">${kc(v)}</b><span style="font:700 11.5px/1.3 Manrope,sans-serif;color:var(--muted)">${l}</span></div>`;
  const mallCard = b.kind === 'mall' ? `<button class="card m-car" data-a="mstats" data-id="${b.id}">${ic('chart', 20)}<span style="flex:1;text-align:left"><b>Statistiky a nastavení centra</b><span class="small muted" style="display:block">Navigace k obchodům, NFC stojany, parkování, kupón, sociální sítě</span></span>${ic('chev', 16)}</button>${M3MALL[b.id] ? `<button class="card m-car" data-a="m3admin" data-id="${b.id}">${ic('edit', 20)}<span style="flex:1;text-align:left"><b>Správa nájemců</b><span class="small muted" style="display:block">Kdo je ve které jednotce plánku, akce obchodů</span></span>${ic('chev', 16)}</button>` : ''}` : '';
  return `<div class="view dv">
   <div class="dhead biz" style="display:flex;flex-direction:column;gap:14px">${bHeader()}
    <div style="display:flex;gap:10px">${kpi(st.today, 'návštěv dnes', 'var(--text)')}${kpi(st.newc, 'nových za 30 dní', 'var(--ok)')}${kpi(st.club, 'členů klubu', 'var(--gold)')}</div>${mallCard}
    <div style="padding:14px;border-radius:18px;background:linear-gradient(120deg,#3A2A0C,var(--card2));border:1px solid rgba(242,193,78,.35);display:flex;flex-direction:column;gap:10px"><div class="row" style="gap:12px">${icoBox('bolt', '#F2C14E', 40, 12, 20)}<span><b style="display:block;font-size:15px">Zbylo jídlo nebo zboží?</b><span class="small muted">Pošlete bleskovou akci na dnešek${reach ? ` – vašich lidí: ${reach}` : ''}</span></span></div><button class="btn gold full" style="min-height:50px" data-a="newoffer" data-id="flash">${ic('plus', 18)}Nová akce na dnešek</button></div></div>
   ${pend.length ? `<div class="card" style="border-color:var(--accent)"><div class="between"><h3>Potvrďte návštěvy</h3><span class="badge acc">${pend.length}</span></div>
    ${pend.map(v => `<div class="between" style="border-top:1px solid var(--line);padding-top:10px;gap:8px"><span style="min-width:0"><b style="font-size:14.5px">${esc(first(v.userName))} ${esc((v.userName || '').split(' ')[1]?.[0] || '')}.</b><div class="small muted">kód ${esc(v.code || '')} · ${ago(v.created)}${v.offerTitle ? `<br><b style="color:var(--accentT)">Uplatňuje: ${esc(v.offerTitle)}</b>` : ''}</div></span><span class="row" style="gap:6px;flex:none"><button class="btn sm" data-a="vdeny" data-id="${v.id}" aria-label="Zamítnout">${ic('close', 15)}</button><button class="btn sm primary" data-a="vok" data-id="${v.id}">${ic('check', 15)}Potvrdit</button></span></div>`).join('')}</div>` : ''}
   ${ready.length ? `<div class="card" style="border-color:var(--ok)"><h3>${ic('gift', 18)} Odměna k vydání</h3>${ready.map(s => `<div class="between" style="border-top:1px solid var(--line);padding-top:10px"><span><b>${esc(first(s.userName))}</b><div class="small muted">${s.count} / ${b.of} · ${esc(b.reward)}</div></span><button class="btn sm primary" data-a="reward" data-id="${s.id}">Vydat</button></div>`).join('')}</div>` : ''}
   ${(() => { const cx = S.b.bookings.filter(x => x.status === 'cancel' && x.cancelledBy === 'user' && !x.ackCancel && now() - (x.cancelledAt || 0) < 3 * DAY); return cx.length ? `<div class="card" style="border-color:rgba(229,72,77,.55)"><div class="between"><h3>${ic('close', 17)} Zrušeno zákazníkem</h3><span class="badge acc">${cx.length}</span></div>${cx.map(x => `<div class="between" style="border-top:1px solid var(--line);padding-top:10px;gap:8px"><span style="min-width:0"><b style="font-size:14px">${esc(KIND[x.kind] || '')} · ${esc(first(x.userName))}</b><div class="small muted">${esc(x.what || '')}${x.when ? ' · ' + esc(x.when) : ''} · ${ago(x.cancelledAt)}</div></span><button class="btn sm" data-a="ackcancel" data-id="${x.id}">${ic('check', 14)}Beru na vědomí</button></div>`).join('')}</div>` : ''; })()}
   <button class="listrow" data-a="btab" data-id="agenda" style="padding:12px">${icoBox('cal', '#7B5CFF', 42, 12, 20)}<span class="tx"><b>Rezervace a objednávky</b><span class="small muted">${newBk ? `${newBk} nové čekají na potvrzení` : 'Nic nového nečeká'}</span></span>${newBk ? `<span class="badge acc">${newBk}</span>` : ic('chev', 16)}</button>
   <div class="sec"><h2>Běžící akce</h2><button class="link" data-a="btab" data-id="offers">Všechny</button></div>
   ${mine.length ? `<div class="card" style="gap:0;padding:4px 14px">${mine.map(bOfferRow).join('')}</div>` : `<div class="empty">Zatím žádná akce. Zkuste bleskovou nahoře.</div>`}
   <div class="card"><h3>Návštěvy tento týden</h3><div style="display:flex;align-items:flex-end;gap:8px;height:110px">${(() => { const mx = Math.max(1, ...st.wk), dn = ['Po','Út','St','Čt','Pá','So','Ne'], td = (new Date().getDay() + 6) % 7; return st.wk.map((v, i) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end"><span style="font-weight:800;font-size:11px">${v}</span><div style="width:100%;border-radius:7px 7px 3px 3px;background:${i === td ? 'var(--ok)' : '#2C3A5C'};height:${Math.max(4, v / mx * 72)}px"></div><span class="small ${i === td ? '' : 'muted'}" style="${i === td ? 'color:var(--ok);font-weight:800' : ''}">${dn[i]}</span></div>`).join(''); })()}</div></div>
  </div>`;
}
function bOffers(){
  const mine = S.offers.filter(o => o.place === S.biz).sort((x, y) => (y.created || 0) - (x.created || 0));
  const red = id => S.b.visits.filter(v => v.offerId === id && v.status === 'ok').length;
  return `<div class="view">${bHeader()}
   <div class="between"><h1>Akce</h1><button class="btn sm primary" data-a="newoffer">${ic('plus', 16)}Nová akce</button></div>
   <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${Object.entries(OTYPE).map(([k, [i, col, l]]) => `<button class="card" data-a="newoffer" data-id="${k}" style="align-items:center;text-align:center;gap:6px;padding:12px 6px">${icoBox(i, col, 38, 12, 18)}<b style="font-size:12.5px">${l}</b></button>`).join('')}</div>
   ${mine.length ? mine.map(o => { const [icn, col, lbl] = OTYPE[o.type] || OTYPE.regular; return `<div class="card"><div class="between" style="align-items:flex-start;gap:8px"><span class="row" style="gap:12px;align-items:flex-start">${icoBox(icn, col, 38, 12, 18)}<span><b style="font-size:15px">${esc(o.title)}</b><div class="small muted">${lbl} · ${AUDL[o.aud] || ''} · ${kc(o.price)} Kč${o.until ? ' · do ' + (o.type === 'flash' ? hhmm(o.until) : fmtD(o.until)) : ''}</div></span></span><button class="switch" data-a="ofsw" data-id="${o.id}" aria-pressed="${!!o.active}" aria-label="Aktivní"></button></div><div class="between small"><span class="muted">Uplatněno a potvrzeno</span><b>${red(o.id)}×</b></div></div>`; }).join('') : '<div class="empty">Zatím žádná akce.</div>'}
   <div class="card" style="background:var(--soft);border-color:transparent"><b>Jak to funguje</b><span class="small">Akce se hned objeví vybraným lidem v aplikaci Tappni. Jména ani kontakty zákazníků nevidíte – oslovujete je přes Tappni.</span></div></div>`;
}
const AUDL = {all:'Všem v okolí', fav:'Fanouškům', cust:'Členům klubu', reg:'Stálým hostům', int:'Se zájmem o obor'};
function offerFlow(){
  const f = S.nf = S.nf || {type:'flash', aud:'cust', days:7, hrs:3};
  const st = bStats(), b = B(); const reg = S.b.stamps.filter(s => (s.total || 0) >= 2).length;
  const A = [['cust','Členům klubu',st.club],['reg','Stálým hostům',reg],['fav','Fanouškům',st.fans],['int','Se zájmem o ' + (b.cat || 'váš obor').toLowerCase(),null],['all','Všem v okolí',null]];
  const T = [['flash','Blesková – jen dnes','Vyprodat poslední jídla nebo zboží'],['regular','Pravidelná','Třeba každé úterý polední menu −15 %'],['club','Odměna věrnostního klubu','Jen pro členy: dárek, sleva, něco navíc']];
  const end = new Date(); end.setHours(Math.min(23, end.getHours() + f.hrs), end.getMinutes(), 0, 0);
  openSheet(`${sheetHead('Nová akce', esc(b.name))}
   <span class="lb">Jaká akce</span>
   <div style="display:flex;flex-direction:column;gap:8px">${T.map(([k, t, d]) => { const [i, col] = OTYPE[k]; const on = f.type === k; return `<button class="opt" data-a="nftype" data-id="${k}" style="${on ? `border-color:${col}` : ''}">${icoBox(i, col, 38, 12, 18)}<span style="flex:1;min-width:0"><b style="display:block;font-size:14px">${t}</b><span class="small muted">${d}</span></span><span style="width:22px;height:22px;flex:none;border-radius:50%;border:2px solid ${on ? col : 'var(--line)'};display:flex;align-items:center;justify-content:center">${on ? `<i style="width:10px;height:10px;border-radius:50%;background:${col}"></i>` : ''}</span></button>`; }).join('')}</div>
   <div><label class="lb" for="nft">Co nabízíte</label><input id="nft" class="input" style="margin-top:6px" placeholder="${f.type === 'flash' ? 'Poslední 4 porce svíčkové' : f.type === 'club' ? 'Každá 10. káva zdarma' : 'Polední menu každé úterý'}" value="${esc(f.title || '')}"></div>
   <div class="row"><div style="flex:1"><label class="lb" for="nfp">Cena (Kč)</label><input id="nfp" class="input" inputmode="numeric" style="margin-top:6px" value="${esc(f.price || '')}" placeholder="99"></div><div style="flex:1"><label class="lb" for="nfo">Původní cena</label><input id="nfo" class="input" inputmode="numeric" style="margin-top:6px" value="${esc(f.old || '')}" placeholder="169"></div></div>
   ${f.type === 'flash' ? `<div><span class="lb">Platí do</span><div class="seg" style="margin-top:6px;grid-template-columns:repeat(4,minmax(0,1fr))">${[1,2,3,5].map(h => `<button data-a="nfhrs" data-id="${h}" aria-pressed="${h === f.hrs}">${h} h</button>`).join('')}</div><span class="hint" style="display:block;margin-top:6px">Dnes do ${hhmm(end)}</span></div>`
   : `<div><span class="lb">Platnost</span><div class="seg" style="margin-top:6px">${[7,14,30,90].map(d => `<button data-a="nfdays" data-id="${d}" aria-pressed="${d === f.days}">${d} dní</button>`).join('')}</div></div>`}
   <span class="lb">Komu ji pošleme</span>
   <div style="display:flex;flex-wrap:wrap;gap:8px">${A.map(([k, l, n]) => `<button class="aud" data-a="nfaud" data-id="${k}" aria-pressed="${f.aud === k}">${l}${n !== null ? ` <span style="opacity:.7;font-weight:700">${n}</span>` : ''}</button>`).join('')}</div>
   <span class="hint">${({cust:'Uvidí jen lidé, kteří mají u vás razítka.', reg:'Uvidí jen lidé, kteří u vás byli aspoň dvakrát.', fav:'Uvidí lidé, kteří vás mají v oblíbených.', int:'Uvidí lidé, kteří si v profilu označili zájem o váš obor.', all:'Uvidí všichni uživatelé Tappni.'})[f.aud]}</span>
   <button class="btn ${f.type === 'flash' ? 'gold' : 'primary'} full" style="min-height:52px" data-a="nfpub">${ic('send', 18)}Odeslat akci</button>`);
}
const nfRead = () => { if (!$('#nft')) return; S.nf.title = $('#nft').value; S.nf.price = $('#nfp').value; S.nf.old = $('#nfo').value; };
const KIND = {book:'Termín', table:'Stůl', order:'Objednávka', voucher:'Poukaz', inquiry:'Poptávka'};
function bAgenda(){
  const L = S.b.bookings; const open = L.filter(x => !['done','deny','cancel'].includes(x.status) && x.kind !== 'inquiry'), closed = L.filter(x => ['done','deny','cancel'].includes(x.status));
  const row = x => { const [l, c] = STAT[x.status]; return `<button class="card" data-a="bkitem" data-id="${x.id}" style="flex-direction:row;align-items:center;text-align:left;${x.status === 'new' ? 'border-color:var(--accent)' : ''}"><span style="flex:1;min-width:0"><span class="small muted">${KIND[x.kind] || ''} · ${ago(x.created)}</span><b style="display:block;font-size:14.5px">${esc(x.what || '')}</b><div class="small muted">${esc(first(x.userName))}${x.when ? ' · ' + esc(x.when) : ''}${x.total ? ' · ' + kc(x.total) + ' Kč' : ''}</div><span class="badge ${c}" style="margin-top:6px">${l}</span></span>${ic('chev', 16)}</button>`; };
  return `<div class="view">${bHeader()}<h1>Rezervace a objednávky</h1>
   ${open.length ? `<div style="display:flex;flex-direction:column;gap:8px">${open.map(row).join('')}</div>` : '<div class="empty">Nic nečeká. Nové rezervace se tu objeví okamžitě.</div>'}
   ${closed.length ? `<h2>Vyřízené</h2><div style="display:flex;flex-direction:column;gap:8px">${closed.slice(0, 15).map(row).join('')}</div>` : ''}</div>`;
}
function bkItem(id){
  const x = S.b.bookings.find(b => b.id === id); if (!x) return; const [l] = STAT[x.status];
  const btns = x.status === 'new' ? (x.kind === 'order' ? [['Odmítnout','deny',''],['Přijmout','prep','primary']] : [['Odmítnout','deny',''],['Potvrdit','ok','primary']])
    : x.status === 'prep' ? [['Připraveno / vyzvednuto','done','primary']] : x.status === 'ok' ? [['Zákazník byl, hotovo','done','primary']] : [];
  openSheet(`${sheetHead(esc(KIND[x.kind] || ''), l)}
   <div class="card"><b>${esc(x.what || '')}</b>${x.when ? `<div class="between small"><span class="muted">Kdy</span><b>${esc(x.when)}</b></div>` : ''}<div class="between small"><span class="muted">Zákazník</span><b>${esc(first(x.userName))} · kód ${esc(x.code || '')}</b></div>${x.items ? x.items.map(i => `<div class="between small"><span>${i.q}× ${esc(i.n)}</span><b>${kc(i.q * i.c)} Kč</b></div>`).join('') : ''}${x.total ? `<div class="between"><span>Celkem</span><b>${kc(x.total)} Kč</b></div>` : ''}${x.note ? `<div class="small">Poznámka: ${esc(x.note)}</div>` : ''}</div>
   <div class="row">${btns.map(([t, a, c]) => `<button class="btn full ${c}" data-a="bkst" data-id="${id}" data-s="${a}">${t}</button>`).join('')}</div>
   <span class="hint">Zákazník změnu stavu uvidí v aplikaci hned. Po „hotovo“ dostane razítko.</span>`);
}
function bPeople(){
  const st = bStats(), b = B();
  return `<div class="view">${bHeader()}<h1>Zákazníci</h1>
   <div class="kpis"><div class="kpi"><span class="small muted">Zákazníci celkem</span><b>${st.cust}</b></div><div class="kpi"><span class="small muted">Fanoušci</span><b>${st.fans}</b></div></div>
   <h2>Věrnostní program</h2>
   ${S.b.stamps.length ? `<div class="card" style="gap:0">${S.b.stamps.map((s, i) => `<div class="between" style="padding:10px 0;${i ? 'border-top:1px solid var(--line)' : ''}"><span class="row" style="gap:10px"><span class="round" style="width:36px;height:36px;font-size:12px;font-weight:800;background:var(--soft);border:0;color:var(--accentT)">${initials(s.userName)}</span><span><b style="font-size:14px">${esc(first(s.userName))}</b><div class="small muted">${s.total || s.count} návštěv · ${ago(s.last)}</div></span></span><span class="badge ${b.of && s.count >= b.of ? 'ok' : ''}">${s.count} / ${b.of}</span></div>`).join('')}</div>` : '<div class="empty">Zatím žádný zákazník.</div>'}
   ${S.b.fans.length ? `<h2>Fanoušci</h2><div class="wrapchips">${S.b.fans.map(f => `<span class="chip" style="min-height:32px">${ic('heart', 13)}${esc(first(f.name))}</span>`).join('')}</div>` : ''}
   <span class="hint">Vidíte jen křestní jméno a návštěvy u vás. Kontakty zůstávají v Tappni.</span></div>`;
}
function bMore(){
  const b = B(); const link = location.origin + location.pathname + '?p=' + b.id;
  let qr = ''; try { const q = qrcode(0, 'M'); q.addData(link); q.make(); qr = q.createSvgTag({cellSize:5, margin:2}); } catch (e) { qr = `<span class="hint">QR kód se načte online.</span>`; }
  return `<div class="view">${bHeader()}
   <div class="card" style="padding:0;overflow:hidden">${photo(b.img, b.ic, '', 'height:150px;border-radius:0')}<div style="padding:14px;display:flex;flex-direction:column;gap:6px"><b style="font-size:18px">${esc(b.name)}</b><span class="small muted">${esc(b.addr)} · ${esc(b.hours)}</span><span class="hint">V ostré verzi se údaje načtou z Google profilu.</span></div></div>
   <div class="card"><h3>Údaje podniku</h3>${b.ico ? `<div class="between small"><span class="muted">IČO</span><b>${esc(b.ico)}</b></div>` : ''}${b.contact ? `<div class="between small"><span class="muted">Kontaktní osoba</span><b>${esc(b.contact)}${b.tel ? ' · ' + esc(b.tel) : ''}</b></div>` : ''}
    <label class="lb" for="ename">Název</label><input id="ename" class="input" value="${esc(b.name || '')}">
    <label class="lb" for="eaddr">Adresa</label><input id="eaddr" class="input" value="${esc(b.addr || '')}">
    <label class="lb" for="ehours">Otevírací doba</label><input id="ehours" class="input" placeholder="Po–Pá 8:00–18:00" value="${esc(b.hours || '')}">
    <label class="lb" for="edesc">Popis</label><textarea id="edesc" class="input" rows="3" placeholder="Co nabízíte">${esc(b.desc || '')}</textarea>
    <button class="btn primary" data-a="bizsave">Uložit údaje</button></div>
   <div class="card"><div class="between"><h3>Věrnostní program</h3></div>
    <div><span class="lb">Počet razítek do odměny</span><div class="seg" style="margin-top:6px">${[4,5,6,8,10].map(n => `<button data-a="ofn" data-id="${n}" aria-pressed="${n === b.of}">${n}</button>`).join('')}</div></div>
    <div><label class="lb" for="rw">Odměna</label><div class="row" style="margin-top:6px"><input id="rw" class="input" value="${esc(b.reward || '')}"><button class="btn sm primary" data-a="rwsave">Uložit</button></div></div></div>
   <div class="card" style="align-items:center;text-align:center"><h3 style="align-self:flex-start">${ic('nfc', 18)} Tag na pult</h3><div style="background:var(--card);padding:8px;border-radius:12px;border:1px solid var(--line)">${qr}</div><span class="small" style="word-break:break-all">${esc(link)}</span><span class="hint">Vytiskněte QR kód, nebo tento odkaz nahrajte do NFC tagu (např. aplikací NFC Tools). Zákazník po přiložení rovnou potvrdí návštěvu.</span><button class="btn soft" data-a="print">Vytisknout</button></div>
   <button class="btn full" data-a="touser">${ic('user', 18)}Zpět do zákaznické aplikace</button></div>`;
}

/* =================== AKCE =================== */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, id = el.dataset.id, uid = S.auth?.uid;
  try { switch (a){
    case 'am': afRead(); authMode = id; vAuth(); break;
    case 'at': afRead(); authType = id; vAuth(); break;
    case 'ben': benToggle(id); break;
    case 'avatar': avatarSheet(); break;
    case 'acttab': S.actTab = id; draw(true); break;
    case 'cnew': contractSheet(-1); S.ctr.type = CTYPES[+id || 0][0]; contractSheet2(); break;
    case 'ctype': ctrRead(); S.ctr.type = id; document.querySelectorAll('[data-a=ctype]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); break;
    case 'csave': { ctrRead(); const c = S.ctr; if (!c.end){ toast('Vyberte měsíc konce nebo výročí smlouvy', 'close'); break; } const C = [...(S.me.contracts || [])], item = {type:c.type, end:c.end, who:c.who || ''}; c.i >= 0 ? C[c.i] = item : C.push(item);
      await API.upd('users', uid, {contracts:C}); closeSheet(); toast('Hlídám: ' + c.type, 'check'); break; }
    case 'cdel': { const C = [...(S.me.contracts || [])]; C.splice(+id, 1); await API.upd('users', uid, {contracts:C}); closeSheet(); toast('Smlouva odebrána', 'check'); break; }
    case 'evf': S.evf = id; draw(true); break;
    case 'evopen': evSheet(id); break;
    case 'evgo': { const g = new Set(S.me.goEvents || []); const on = !g.has(id); on ? g.add(id) : g.delete(id); S.me.goEvents = [...g]; await API.upd('users', uid, {goEvents:[...g]}); evSheet(id); toast(on ? 'Super, den předem vám akci připomeneme' : 'Zájem zrušen', on ? 'star' : 'check'); break; }
    case 'ackcancel': await API.upd('bookings', id, {ackCancel:true}); break;
    case 'actall': closeSheet(); S.stack.push('#act'); draw(); break;
    case 'actcancel': { if (!el.classList.contains('sure')){ el.classList.add('sure'); el.innerHTML = `${ic('close', 14)}Opravdu zrušit?`; break; } if (id.startsWith('v') && !S.bookings.find(x => x.id === id)) await API.upd('visits', id.slice(1), {status:'cancel', cancelledBy:'user', cancelledAt:now()}); else await API.upd('bookings', id, {status:'cancel', cancelledBy:'user', cancelledAt:now()}); toast('Zrušeno – podnik dostal upozornění', 'check'); break; }
    case 'inqnew': S.inq = {step:0}; inqSheet(); break;
    case 'inqcat': S.inq = {step:1, cat:id}; inqSheet(); break;
    case 'inqvia': inqRead(); S.inq.via = id; inqSheet(); break;
    case 'inqsend': { inqRead(); const f = S.inq, Q = INQ_Q[f.cat] || [];
      const parts = Q.map(([l], i) => f['q' + i] ? `${l}: ${f['q' + i]}` : '').filter(Boolean); if (f.note) parts.push(f.note);
      if (!parts.length){ toast('Napište aspoň pár slov, co potřebujete', 'close'); break; } if (!f.ok){ toast('Potvrďte souhlas s předáním poptávky', 'close'); break; }
      await API.add('bookings', {kind:'inquiry', uid, userName:S.me.name, code:S.me.code, placeId:'', cat:f.cat, what:parts.join(' · '), via:f.via || 'V aplikaci', tel:f.tel || '', status:'new', created:now()});
      S.inq = null; S.actTab = 'inq'; done('Poptávka odeslána', `${esc(f.cat)}<br>Nabídky uvidíte v Moje aktivity → Poptávky.`); break; }
    case 'wallet': openWallet(el, el.dataset.id || ''); break;
    case 'xadd': S.xf = null; xAddSheet(0); break;
    case 'xstore': { const st = XSTORES.find(x => x[0] === id); S.xf = {...(S.xf || {}), store:st ? st[0] : '', tone:st ? st[1] : XTONES[0], custom:!st, fmt:S.xf?.fmt || 'bar', num:S.xf?.num || ''}; xAddSheet(1); break; }
    case 'xtone': xRead(); S.xf.tone = id; xAddSheet(1); break;
    case 'xfmt': xRead(); S.xf.fmt = id; xAddSheet(1); break;
    case 'xscan': xScan(); break;
    case 'xsave': await xSave(); break;
    case 'avpick': await API.upd('users', uid, {avatar:id === '' ? '' : 'p:' + id}); closeSheet(); toast(id === '' ? 'Fotka odebrána' : 'Avatar uložen', 'check'); break;
    case 'wlsetup': S.welcome = false; API.upd('users', uid, {welcomed:true}).catch(() => {}); obStart(0); break;
    case 'wllater': S.welcome = false; API.upd('users', uid, {welcomed:true}).catch(() => {}); S.tab = 'home'; draw(); toast('Profil dokončíte kdykoli z úvodní obrazovky', 'check'); break;
    case 'acpick': acPick(id); break;
    case 'slnext': { const box = $('#slides'); slGo(Math.round(box.scrollLeft / box.clientWidth) + 1); break; }
    case 'slgo': slGo(+id); break;
    case 'intro': afRead(); authType = id; authMode = id === 'biz' ? 'introB' : 'introU'; vAuth(); break;
    case 'regas': afRead(); authType = id; authMode = 'reg'; vAuth(); break;
    case 'ares': await aresLoad(); break;
    case 'forgot': { afRead(); const em = $('#ae').value.trim(); if (!em){ vAuth('Napište e-mail a klikněte znovu na Zapomenuté heslo.'); break; } await API.reset(em); toast('Odkaz na nové heslo jsme poslali e-mailem', 'check'); break; }
    case 'close': closeSheet(); break;
    case 'tab': closeSheet(); S.tab = id; S.stack = []; draw(); break;
    case 'place': closeSheet(); S.stack.push(id); draw(); break;
    case 'back': S.stack.pop(); draw(); break;
    case 'cat': S.cat = id; draw(true); break;
    case 'area': S.arq = ''; areaSheet(); break;
    case 'arset': areaSet(id); break;
    case 'arcity': areaSet('city', id); break;
    case 'arr': if (S.area){ S.area.r = +id; } else S.arR = +id; document.querySelectorAll('[data-a=arr]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); draw(true); break;
    case 'dseg': S.dseg = id; S.stack = []; S.tab = 'discover'; draw(true); window.scrollTo(0, 0); break;
    case 'dof': S.of = id; draw(true); break;
    case 'dfl': S.df = S.df || {}; S.df[id] = !S.df[id]; draw(true); break;
    case 'dfl0': S.df = {}; S.q = ''; S.cat = 'Vše'; draw(true); break;
    case 'dq0': S.q = ''; draw(true); break;
    case 'dmap': S.dmap = !S.dmap; draw(true); break;
    case 'dmore': S.dlim = (S.dlim || 40) + 60; draw(true); break;
    case 'fav': { const f = myFavs(), left = new Set(S.me.leftClubs || []); const on = !f.has(id); on ? (f.add(id), left.delete(id)) : (f.delete(id), left.add(id));
      S.me.favs = [...f]; S.me.leftClubs = [...left]; draw(true); await API.upd('users', uid, {favs:[...f], leftClubs:[...left]});
      toast(on ? `${P(id).name} je ve vašich klubech – dostanete nabídky pro členy` : `${P(id).name} odebrán z vašich klubů`, 'heart'); break; }
    case 'rem': remSheet(id, el.dataset.i); break;
    case 'profile': obStart(0); break;
    case 'obEdit': obStart(isNaN(+id) ? id : +id, true); break;
    case 'pfint': pfRead(); { const L = S.pf.interests; L.includes(id) ? L.splice(L.indexOf(id), 1) : L.push(id); } profileSheet(); break;
    case 'pfadd': { pfRead(); const n = $('#ppn').value.trim(), d = $('#ppd').value.trim(); if (!n || !d){ toast('Vyplňte jméno a datum', 'close'); break; } S.pf.people.push({name:n, date:d, likes:$('#ppl').value.split(',').map(x => x.trim()).filter(Boolean)}); profileSheet(); break; }
    case 'pfdel': pfRead(); S.pf.people.splice(+id, 1); profileSheet(); break;
    case 'pfsave': pfRead(); await API.upd('users', uid, {name:(S.pf.first.trim() + ' ' + S.pf.last.trim()).trim() || S.me.name, firstName:S.pf.first.trim(), lastName:S.pf.last.trim(), birthday:S.pf.birthday.trim(), interests:S.pf.interests, people:S.pf.people, car:S.pf.car}); S.pf = null; closeSheet(); toast('Profil uložen', 'check'); break;
    case 'offer': offerSheet(id); break;
    case 'redeem': { const o = S.offers.find(x => x.id === id); await visit(o.place, o); break; }
    case 'tapsheet': tapSheet(); break;
    case 'tappick': closeSheet(); openTag(id); break;
    case 'tapqr': tapQR(); break;
    case 'tapnfc': tapNFC(); break;
    case 'notifs': notifSheet(); break;
    case 'nopen': notifOpen(id); break;
    case 'watchadd': watchAdd(); break;
    case 'wcustom': id.startsWith('new') ? customSheet(-1, id.slice(4)) : customSheet(+id); break;
    case 'wcsave': customSave(); break;
    case 'wckind': S.cust.kind = id; document.querySelectorAll('[data-a=wckind]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); break;
    case 'wcdel': { const L = [...(S.me.custom || [])]; L.splice(+id, 1); await API.upd('users', uid, {custom:L}); closeSheet(); toast('Hlídání odebráno', 'check'); break; }
    case 'tap': await visit(id); break;
    case 'book': bookSheet(id, el.dataset.s); break;
    case 'bksvc': S.bk.svc = id; bookSheet(S.bk.id); break;
    case 'bkday': S.bk.day = +id; S.bk.time = null; bookSheet(S.bk.id); break;
    case 'bktime': S.bk.time = id; bookSheet(S.bk.id); break;
    case 'bkok': { const d = nextDays()[S.bk.day], p = P(S.bk.id); const svc = (p.services || []).find(s => s[0] === S.bk.svc);
      await API.add('bookings', {kind:'book', uid, userName:S.me.name, code:S.me.code, placeId:p.id, what:S.bk.svc || 'Termín', price:svc ? svc[1] : null, when:`${d.k} ${d.d} · ${S.bk.time}`, at:d.t, status:'new', created:now()});
      S.bk = null; done(p.kind === 'stay' ? 'Poptávka odeslána' : 'Termín odeslán', `${esc(p.name)} · ${d.k} ${d.d}<br>Podnik ho teď potvrdí.`); break; }
    case 'table': tableSheet(id); break;
    case 'tbppl': S.tb.ppl = +id; tableSheet(S.tb.id); break;
    case 'tbday': S.tb.day = +id; tableSheet(S.tb.id); break;
    case 'tbtime': S.tb.time = id; tableSheet(S.tb.id); break;
    case 'tbok': { const d = nextDays()[S.tb.day]; await API.add('bookings', {kind:'table', uid, userName:S.me.name, code:S.me.code, placeId:S.tb.id, what:`Stůl pro ${S.tb.ppl}`, note:$('#tbnote').value.trim(), when:`${d.k} ${d.d} · ${S.tb.time}`, at:d.t, status:'new', created:now()}); done('Rezervace odeslána', `${esc(P(S.tb.id).name)} · ${d.k} ${d.d} · ${S.tb.time}<br>Podnik ji teď potvrdí.`); S.tb = null; break; }
    case 'order': orderSheet(id); break;
    case 'q+': case 'q-': S.ord.q[id] = Math.max(0, (S.ord.q[id] || 0) + (a === 'q+' ? 1 : -1)); orderSheet(S.ord.id); break;
    case 'ordt': S.ord.t = id; orderSheet(S.ord.id); break;
    case 'pay': { const p = P(S.ord.id); const items = (p.menu || [[p.lunch?.t, p.lunch?.p]]).filter(([n]) => S.ord.q[n]).map(([n, c]) => ({n, c, q:S.ord.q[n]}));
      const total = items.reduce((s, i) => s + i.q * i.c, 0);
      await API.add('bookings', {kind:'order', uid, userName:S.me.name, code:S.me.code, placeId:p.id, what:items.map(i => `${i.q}× ${i.n}`).join(', '), items, total, when:'vyzvednutí ' + S.ord.t, status:'new', created:now()});
      S.ord = null; done('Objednávka odeslána', `${esc(p.name)} · ${kc(total)} Kč<br>Podnik ji teď přijme.`); break; }
    case 'voucher': voucherSheet(id); break;
    case 'vcval': S.vc.val = +id; voucherSheet(S.vc.id); break;
    case 'vcto': S.vc.to = id; voucherSheet(S.vc.id); break;
    case 'vcpay': await API.add('bookings', {kind:'voucher', uid, userName:S.me.name, code:S.me.code, placeId:S.vc.id, what:`Poukaz ${kc(S.vc.val)} Kč pro: ${S.vc.to}`, total:S.vc.val, status:'new', created:now()}); done('Poukaz objednán', `${esc(P(S.vc.id).name)} ho potvrdí`); S.vc = null; break;
    case 'inquiry': await API.add('bookings', {kind:'inquiry', uid, userName:S.me.name, code:S.me.code, placeId:id, what:'Poptávka oslavy', status:'new', created:now()}); done('Poptávka odeslána', `${esc(P(id).name)} se vám ozve`); break;
    case 'nav': navSheet(id); break;
    case 'm3go': mallGo(id); break;
    case 'mtab': case 'mcat': case 'mfl': case 'maf': case 'mpoi': case 'mstop': case 'mstopclr': case 'mstopgo': case 'mpark': case 'mpksec': case 'mparksave': case 'mpkb': case 'mpkbon': case 'mpkscan': case 'mpkcal': case 'mpkgo': case 'mpkpick': case 'mparkdel': case 'mparkgo': case 'mtransit': case 'mreward': case 'mreq': case 'mreqsend': case 'mstats': case 'mcfgsave': await mallAction(a, id); break;
    case 'hmfull': hmFull(); break;
    case 'm3nav': { const pl = P(id) || {}, mid = pl.mall || 'oc', u = pl.unit || id; m3Use(mid); if (S.stack[S.stack.length - 1] !== mid) S.stack.push(mid); S.mtab = 'mapa'; S.mtabFor = mid; draw(); setTimeout(() => m3Go(u), 80); break; }
    case 'm3admin': if (id && M3MALL[id]) m3Use(id); m3EditList(); break;
    case 'm3edit': m3Edit(id); break;
    case 'm3save': m3Save(id); break;
    case 'web': window.open('https://' + id, '_blank'); break;
    case 'floor': S.floor = id; draw(true); break;
    case 'route': window.open('https://www.google.com/maps/search/' + encodeURIComponent(P(id).addr), '_blank'); break;
    case 'ask': ask(el.dataset.q); break;
    case 'logout': authMode = 'welcome'; stopSubs(S.subs); stopSubs(S.bsubs); S.me = null; await API.logout(); break;
    case 'sw': el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true'); break;
    /* podnik */
    case 'bizpick': bizPick(); break;
    case 'setbiz': S.biz = id; S.mode = 'biz'; S.btab = 'home'; save(); startBiz(id); closeSheet(); draw(); toast('Režim podniku: ' + P(id).name, 'store'); break;
    case 'touser': S.mode = 'user'; save(); stopSubs(S.bsubs); closeSheet(); S.tab = 'me'; draw(); break;
    case 'btab': closeSheet(); S.btab = id; draw(); break;
    case 'vok': case 'vdeny': {
      const v = S.b.visits.find(x => x.id === id); await API.upd('visits', id, {status: a === 'vok' ? 'ok' : 'deny', by:uid, at:now()});
      if (a === 'vok') await giveStamp(v.uid, v.userName, v.placeId);
      toast(a === 'vok' ? `Potvrzeno · ${first(v.userName)} dostal(a) razítko` : 'Zamítnuto', a === 'vok' ? 'check' : 'close'); break; }
    case 'bycode': openSheet(`${sheetHead('Kód zákazníka', 'Zákazník ho najde v aplikaci na kartě')}<input id="cc" class="input" style="font-size:24px;letter-spacing:.2em;text-transform:uppercase;text-align:center" maxlength="6" placeholder="ABC123"><button class="btn primary full" data-a="codeok">${ic('check', 18)}Potvrdit návštěvu</button>`); setTimeout(() => $('#cc')?.focus(), 300); break;
    case 'codeok': { const c = $('#cc').value.trim().toUpperCase(); const u = (await API.getCol('users', ['code', '==', c]))[0]; if (!u){ toast('Kód nenalezen', 'close'); break; }
      await API.add('visits', {uid:u.id, userName:u.name, code:c, placeId:S.biz, status:'ok', created:now(), by:uid}); await giveStamp(u.id, u.name, S.biz); closeSheet(); toast(`Návštěva potvrzena · ${first(u.name)}`, 'check'); break; }
    case 'reward': { const s = S.b.stamps.find(x => x.id === id); await API.upd('stamps', id, {count:API.inc(-B().of), rewards:API.inc(1)}); toast(`Odměna vydána · ${first(s.userName)}`, 'gift'); break; }
    case 'newoffer': S.nf = {type:id || 'flash', aud:id === 'regular' ? 'all' : 'cust', days:id === 'club' ? 90 : 14, hrs:3}; offerFlow(); break;
    case 'nftype': nfRead(); S.nf.type = id; if (id === 'club') S.nf.aud = 'cust'; offerFlow(); break;
    case 'nfhrs': nfRead(); S.nf.hrs = +id; offerFlow(); break;
    case 'nfaud': nfRead(); S.nf.aud = id; offerFlow(); break;
    case 'nfdays': nfRead(); S.nf.days = +id; offerFlow(); break;
    case 'nfpub': { nfRead(); const f = S.nf; if (!f.title.trim() || !(+f.price >= 0) || f.price === ''){ toast('Vyplňte název a cenu', 'close'); break; }
      { let until = now() + f.days * DAY; if (f.type === 'flash'){ const e = new Date(); e.setHours(Math.min(23, e.getHours() + f.hrs), e.getMinutes(), 0, 0); until = e.getTime(); }
      await API.add('offers', {place:S.biz, title:f.title.trim(), price:+f.price, old:+f.old || null, aud:f.aud, type:f.type, img:B().img, active:true, created:now(), until}); }
      S.nf = null; closeSheet(); S.btab = 'home'; draw(); toast(`Akce odeslána · ${AUDL[f.aud] || ''}`, 'send'); break; }
    case 'ofsw': { const o = S.offers.find(x => x.id === id); await API.upd('offers', id, {active:!o.active}); break; }
    case 'bkitem': bkItem(id); break;
    case 'bkst': { const s = el.dataset.s, x = S.b.bookings.find(b => b.id === id); await API.upd('bookings', id, {status:s, by:uid, at:now()}); if (s === 'done') await giveStamp(x.uid, x.userName, x.placeId); closeSheet(); toast('Stav změněn, zákazník to vidí', 'check'); break; }
    case 'ofn': await API.upd('places', S.biz, {of:+id}); break;
    case 'bizsave': { const h = $('#ehours').value.trim(); await API.upd('places', S.biz, {name:$('#ename').value.trim() || B().name, addr:$('#eaddr').value.trim(), hours:h, open:h ? 'dnes ' + h.replace(/^[^0-9]*/, '') : '', desc:$('#edesc').value.trim()}); toast('Údaje uloženy, zákazníci je vidí', 'check'); break; }
    case 'rwsave': await API.upd('places', S.biz, {reward:$('#rw').value.trim()}); toast('Uloženo', 'check'); break;
    case 'print': window.print(); break;
  } } catch (x) { err(x); }
});
document.addEventListener('change', e => { if (e.target.id === 'xphoto'){ xPhoto(e.target.files[0]); e.target.value = ''; return; } if (e.target.id === 'avfile'){ openCropper(e.target.files[0]); e.target.value = ''; } });
document.addEventListener('click', e => { if (!e.target.closest('.acwrap')){ const b = $('#acl'); if (b) b.hidden = true; } });
document.addEventListener('change', e => { if (e.target.id === 'dsort'){ S.dsort = e.target.value; draw(true); } });
document.addEventListener('input', e => { if (e.target.id === 'obCat'){ obCatSuggest(e.target); return; } if (e.target.id === 'obHome' || e.target.id === 'obWork'){ addrSuggest(e.target); return; } if (e.target.id === 'arq'){ const v = e.target.value, pos = e.target.selectionStart; areaSheet(v); const n = $('#arq'); if (n){ n.focus(); n.setSelectionRange(pos, pos); } return; } if (e.target.id === 'tapq'){ const v = e.target.value, pos = e.target.selectionStart; tapSheet(v); const n = $('#tapq'); if (n){ n.focus(); n.setSelectionRange(pos, pos); } return; } });
document.addEventListener('input', e => { if (e.target.id === 'mq' || e.target.id === 'mstq'){ const fid = e.target.id; S[fid] = e.target.value; clearTimeout(S.mqT); S.mqT = setTimeout(() => { const o = $('#' + fid), pos = o ? o.selectionStart : (S[fid] || '').length; if (o) o.blur(); draw(true); const n = $('#' + fid); if (n){ n.focus(); n.setSelectionRange(pos, pos); } }, 250); return; } if (e.target.id === 'xq' && S.xf){ S.xf.q = e.target.value; const pos = e.target.selectionStart; xAddSheet(0); const n = $('#xq'); n.focus(); n.setSelectionRange(pos, pos); return; } if (e.target.id === 'fcat'){ S.af = S.af || {}; S.af.fgcid = ''; acShow(e.target.value); } if (['fcomp','faddr','fico','ffn','fln','fcat'].includes(e.target.id) && $('#bcName')) bcUpd(); if ((e.target.id === 'ffn' || e.target.id === 'fln') && $('#tcName')){ const n = (($('#ffn')?.value || '') + ' ' + ($('#fln')?.value || '')).trim().toUpperCase(); const el = $('#tcName'); el.textContent = n || 'VAŠE JMÉNO'; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); } if (e.target.id === 'qs'){ S.q = e.target.value; clearTimeout(S.qT); S.qT = setTimeout(() => { const o = $('#qs'), pos = o ? o.selectionStart : (S.q || '').length; S.stack = []; uRender(); const n = $('#qs'); if (n){ n.focus(); n.setSelectionRange(pos, pos); } }, 280); } });
async function giveStamp(u, name, place){
  await API.set('stamps', u + '_' + place, {uid:u, userName:name, placeId:place, count:API.inc(1), total:API.inc(1), last:now()});
  await API.upd('users', u, {points:API.inc(20)});
}

/* start */
$('#scrim').addEventListener('click', closeSheet);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
const pq = new URLSearchParams(location.search), pp = pq.get('p'); if (pp){ S.pendingPlace = pp; S.pendingAt = pq.get('at'); history.replaceState(null, '', location.pathname); }
function boot(){
  API.onAuth(u => {
    S.auth = u;
    if (!u){ stopSubs(S.subs); stopSubs(S.bsubs); S.me = null; vAuth(); return; }
    draw(); startData(u);
  });
}
if (window.API) boot(); else window.addEventListener('api-ready', boot, {once:true});

['gesturestart','gesturechange'].forEach(t => document.addEventListener(t, e => e.preventDefault(), {passive:false}));
