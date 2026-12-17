/* ================= PRŮVODCE NASTAVENÍM PROFILU ================= */
const OB_INT = ['Jídlo a káva','Krása a péče','Auto a servis','Zdraví a pohyb','Děti a rodina','Výlety a zážitky','Móda a nákupy','Ubytování a wellness','Domácnost a opravy','Zvířata','Kultura a akce','Elektronika'];
const INT_CAT = {'Jídlo a káva':['Gastro'],'Krása a péče':['Krása'],'Auto a servis':['Auto'],'Zdraví a pohyb':['Zdraví'],'Ubytování a wellness':['Ubytování'],'Móda a nákupy':['Obchody','Nákupní centra'],'Elektronika':['Obchody','Nákupní centra'],'Děti a rodina':['Nákupní centra','Gastro'],'Výlety a zážitky':['Ubytování','Gastro']};
const ROUT = [
 {id:'hair', ic:'cut', t:'Kadeřník / barber', cat:'Krása', opt:[['0','nechodím'],['21','každé 3 týdny'],['28','každé 4 týdny'],['42','každých 6 týdnů'],['60','každé 2 měsíce']]},
 {id:'beauty', ic:'star', t:'Kosmetika, nehty', cat:'Krása', opt:[['0','nechodím'],['21','každé 3 týdny'],['30','každý měsíc'],['60','každé 2 měsíce']]},
 {id:'massage', ic:'heart', t:'Masáž, fyzio', cat:'Zdraví', opt:[['0','nechodím'],['14','každé 2 týdny'],['30','každý měsíc'],['90','čtvrtletně']]},
 {id:'tyres', ic:'car', t:'Přezutí pneu', cat:'Auto', opt:[['0','nepřezouvám'],['season','2× ročně']]},
 {id:'service', ic:'wrench', t:'Servis a STK', cat:'Auto', opt:[['0','nehlídat'],['car','podle auta']]},
 {id:'dentist', ic:'med', t:'Zubař, prohlídky', cat:'Zdraví', opt:[['0','nehlídat'],['180','každého půl roku'],['365','jednou ročně']]}];
const OB_STEPS = ['where','about','interests','prefs','home','routine','dates','notify'];
const OB_TITLE = {prefs:['Co přesně máte rádi','Vyberte, co platí. Čím víc víme, tím přesnější akce vám podniky pošlou.'], about:['Něco o vás','Podle toho vybereme akce, které dávají smysl právě vám.'], where:['Kde se pohybujete?','Ukážeme akce v okolí domova, práce i tam, kam právě jedete.'], interests:['Co vás zajímá?','Vyberte aspoň tři. Podle toho řadíme akce a tipy.'], home:['Vaše domácnost','Díky tomu nabídneme rodinné akce, servis auta nebo veterinu ve správnou chvíli.'], routine:['Co děláte pravidelně?','Připomeneme, až se blíží další termín, a najdeme volné místo s akcí.'], dates:['Důležitá data','Připomeneme narozeniny i svátky vašich blízkých a ukážeme dárky a místa na oslavu.'], notify:['Jak vás upozorňovat?','Rozhodněte sami, kolik toho chcete. Kdykoli změníte v profilu.']};
const OB_WHY = {prefs:'Nic není povinné. Oblasti ukazujeme podle vašich zájmů, další najdete níž.', about:'Údaje vidí jen aplikace. Podniky dostanou jen informaci, komu akci poslat, nikdy vaše jméno ani datum.', where:'Polohu používáme jen k výběru akcí. Podniky ji nikdy neuvidí.', interests:'Do úvodní obrazovky dáme nejdřív nabídky z vybraných oborů.', home:'Údaje o domácnosti slouží jen k výběru vhodných akcí.', routine:'Termín nemusíte znát. Spočítáme ho podle vaší poslední návštěvy v síti.', dates:'Stačí jméno, datum a co má rád(a). Kontakty ani telefonní čísla nepotřebujeme.', notify:'Podniky nevidí vaše jméno ani údaje. Vidí jen, kolika lidem nabídka přišla.'};

function obStart(step = 0, single = false){
  if (typeof step === 'string') step = Math.max(0, OB_STEPS.indexOf(step));
  const m = S.me;
  S.ob = {step, single, done:false, d:{
    home:m.home || '', work:m.work || '', homeLL:m.homeLL || null, workLL:m.workLL || null, useLoc:m.useLoc !== false, radius:m.radius || 10,
    interests:[...(m.interests || []).filter(i => OB_INT.includes(i))], priority:m.priority || 'Kvalita',
    household:m.household || '', kids:[...(m.kids || [])],
    car:{has:!!(m.car && m.car.name), name:m.car?.name || '', stk:m.car?.stk || '', tyres:m.car?.tyres || 'letní', svc:m.car?.svc || ''},
    pet:m.pet || '', routines:{tyres:'season', service:'car', ...(m.routines || {})},
    birthday:toISO(m.birthday), people:JSON.parse(JSON.stringify(m.people || [])).map(p => ({...p, date:toISO(p.date)})),
    gender:m.gender || '', life:m.life || '', diet:[...(m.diet || [])], when:[...(m.when || [])], likeCats:JSON.parse(JSON.stringify(m.likeCats || [])), dwelling:m.dwelling || '', prefs:JSON.parse(JSON.stringify(m.prefs || {})),
    notify:m.notify || 'best', quiet:m.quiet !== false}};
  closeSheet(); obRender();
}
const obOpt = (on, html, a, id, extra = '') => `<button type="button" data-a="${a}" data-id="${esc(id)}" aria-pressed="${on}" style="height:40px;padding:0 14px;border-radius:99px;border:${on ? '1.5px solid var(--accent);background:var(--soft);color:var(--accentT)' : '1px solid var(--line);background:var(--card);color:var(--text)'};font:700 13.5px Manrope,sans-serif;${extra}">${html}</button>`;
const obCard = h => `<div style="background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px">${h}</div>`;
const obRow = (icn, t, d, right = '') => `<div style="display:flex;align-items:center;gap:12px"><span style="width:40px;height:40px;flex:none;border-radius:12px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center">${ic(icn, 19)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14.5px">${t}</b>${d ? `<span class="small muted">${d}</span>` : ''}</span>${right}</div>`;
const obSw = (on, a) => `<button type="button" class="switch" data-a="${a}" aria-pressed="${on}" aria-label="Přepnout"></button>`;
const obIn = (id, ph, v, extra = '') => `<input id="${id}" class="input" placeholder="${ph}" value="${esc(v || '')}" ${extra} style="height:48px">`;
const sep = '<div style="height:1px;background:var(--line)"></div>';

/* podrobné preference podle oblastí: [klíč, název, ikona, zájmy, skupiny [název, volby, jedna volba?]] */
const PREFS = [
 ['car','Auto a servis','car',['Auto a servis'],[['Palivo',['Benzín','Nafta','LPG / CNG','Hybrid','Elektro'],1],['Servis',['Značkový servis','Nezávislý servis','Opravuji sám'],1],['Přezouvání',['V pneuservisu','Mám pneuhotel','Přezouvám sám','Celoroční pneu'],1],['Navíc mě zajímá',['Mytí a čištění','Ruční mytí','Detailing','Dálniční známka','Nabíjení','Autodoplňky']]]],
 ['stay','Ubytování a dovolená','bed',['Ubytování a wellness','Výlety a zážitky'],[['Typ ubytování',['Wellness hotel','All inclusive','Hotel ve městě','Penzion','Apartmán','Chata / chalupa','Kemp a glamping','Horská chata']],['S kým jezdím',['Sám/sama','Ve dvou','S dětmi','Se psem','S přáteli','Firemně']],['Kdy',['Léto','Zima a hory','Prodloužené víkendy','Mimo sezónu','Last minute']],['Kam',['Hory v ČR','Jižní Morava a víno','Lázně','Města','Moře','Slovensko','Zahraničí']],['Rozpočet na noc',['Do 1 500 Kč','1 500–3 000 Kč','3 000–6 000 Kč','Nad 6 000 Kč'],1]]],
 ['food','Jídlo a pití','food',['Jídlo a káva'],[['Kuchyně',['Česká','Italská a pizza','Asijská','Sushi','Burgery','Steaky','Mexická','Zdravá a veganská','Snídaně a brunch']],['Pití',['Kavárny','Dezerty a cukrárny','Vinárny','Pivnice','Koktejly']],['Jak',['Na místě','S sebou','Rozvoz','Polední menu','Oslavy a rauty']]]],
 ['beauty','Krása a péče','cut',['Krása a péče'],[['Služby',['Kadeřnictví','Barber','Kosmetika','Nehty','Řasy a obočí','Masáže','Depilace','Solárium','Tetování']],['Péče o vlasy',['Krátké','Polodlouhé','Dlouhé','Barvené'],1]]],
 ['health','Zdraví a pohyb','heart',['Zdraví a pohyb'],[['Sport',['Fitness','Jóga a pilates','Plavání','Běh','Cyklistika','Tenis a squash','Lezení','Bojové sporty']],['Péče',['Fyzioterapie','Masáže','Lékárna','Optika','Výživa']]]],
 ['kids','Děti a rodina','user',['Děti a rodina'],[['Pro děti',['Hřiště a herny','Kroužky','Dětské oslavy','Hračky','Oblečení pro děti','Plavání pro děti','Výlety s dětmi']]]],
 ['pets','Zvířata','heart',['Zvířata'],[['Mám',['Psa','Kočku','Hlodavce','Ptáka','Akvárium','Koně'],0],['Potřebuji',['Veterina','Psí salon','Krmivo','Hlídání a venčení','Výcvik']]]],
 ['culture','Kultura a akce','star',['Kultura a akce'],[['Chodím na',['Koncerty','Divadlo','Kino','Festivaly','Výstavy','Stand-up','Sport – fandění']],['Hudba',['Pop','Rock','Jazz a blues','Elektronická','Vážná','Folk a country','Rap']]]],
 ['shop','Móda a nákupy','store',['Móda a nákupy','Elektronika'],[['Nakupuji',['Oblečení','Obuv','Sport','Elektronika','Kosmetika a drogerie','Knihy','Dárky','Šperky']],['Styl',['Levně a výprodeje','Střední třída','Značkové a prémiové'],1]]],
 ['home','Domácnost a opravy','home',['Domácnost a opravy'],[['Potřebuji',['Úklid','Zahrada','Řemeslníci','Elektrikář','Instalatér','Malování','Stěhování','Čistírna']]]]];
const OB_LIFE = [['student','Studuji'],['work','Pracuji'],['biz','Podnikám'],['parent','Na rodičovské'],['senior','V důchodu']];
const OB_DIET = ['Vegetarián','Vegan','Bezlepkové','Bez laktózy','Bez alkoholu'];
const OB_WHEN = ['Ráno','Polední pauza','Odpoledne','Večer','Víkendy'];
const toYM = v => { v = String(v || '').trim(); if (/^\d{4}-\d{2}$/.test(v)) return v; const m = v.match(/(\d{1,2})\s*\/\s*(\d{4})/); return m ? `${m[2]}-${String(m[1]).padStart(2, '0')}` : ''; };
const toISO = v => { v = String(v || '').trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v; const m = v.match(/(\d{1,2})\.\s*(\d{1,2})\.?\s*(\d{4})?/); return m ? `${m[3] || '2000'}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}` : ''; };
const fmtDate = (v, year = true) => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${+m[3]}. ${+m[2]}.${year && m[1] !== '2000' ? ' ' + m[1] : ''}` : (v || ''); };
const fmtMonth = v => { const m = String(v || '').match(/^(\d{4})-(\d{2})$/); return m ? `${+m[2]}/${m[1]}` : (v || ''); };
const ageOf = v => { const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m || m[1] === '2000') return null; const t = new Date(), b = new Date(+m[1], +m[2] - 1, +m[3]); let a = t.getFullYear() - b.getFullYear(); if (t < new Date(t.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };
const obDateBtn = (f, v, mode, empty, pre = '') => `<button type="button" class="obdate" data-a="obDatePick" data-id="${f}">${ic(f === 'svc' ? 'wrench' : 'cal', 18)}<span>${v ? pre + (mode === 'month' ? fmtMonth(v) : fmtDate(v)) : empty}</span>${ic('chev', 15)}</button>`;
const obPickRow = (f, icn, t, v, mode) => `<button type="button" class="obpick" data-a="obDatePick" data-id="${f}"><span class="obpick-i">${ic(icn, 17)}</span><span class="obpick-t">${t}</span><b class="${v ? '' : 'muted'}">${v ? (mode === 'month' ? fmtMonth(v) : fmtDate(v)) : 'vybrat'}</b>${ic('chev', 14)}</button>`;
const REL = ['Máma','Táta','Babička','Dědeček','Teta','Strejda','Dcera','Syn','Sestra','Bratr','Partner','Partnerka','Kamarád','Kamarádka','Kolega','Kolegyně'];
const MONTHS = ['leden','únor','březen','duben','květen','červen','červenec','srpen','září','říjen','listopad','prosinec'];
const DP = {birthday:['date', 1920, 0, 'Datum narození'], pd:['date', 1920, 0, 'Datum narození'], stk:['month', 0, 6, 'Platnost STK'], svc:['month', -6, 0, 'Poslední servis']};
const dpGet = (d, f) => f === 'birthday' ? d.birthday : f === 'pd' ? d.newPd : f === 'stk' ? toYM(d.car.stk) : d.car.svc;
function obDatePicker(f){
  const d = S.ob.d, [mode, y0, y1, title] = DP[f], Y = new Date().getFullYear(), from = y0 > 1000 ? y0 : Y + y0, to = Y + y1;
  const v = dpGet(d, f) || '', m = v.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/) || [];
  const years = []; for (let y = to; y >= from; y--) years.push([String(y), String(y)]); if (f === 'pd') years.unshift(['2000', 'neuvádím']);
  const def = {d:+(m[3] || 1), m:+(m[2] || new Date().getMonth() + 1), y:m[1] || (f === 'birthday' ? '1990' : f === 'pd' ? '2000' : String(Y))};
  const col = (k, items, sel) => `<div class="wh" data-w="${k}" data-sel="${Math.max(0, items.findIndex(x => x[0] === String(sel)))}">${items.map(x => `<div class="wi" data-v="${x[0]}">${x[1]}</div>`).join('')}</div>`;
  const days = Array.from({length:31}, (_, i) => [String(i + 1), String(i + 1) + '.']), mons = MONTHS.map((n, i) => [String(i + 1), n]);
  openSheet(`${sheetHead(title, 'Otočte kolečky a potvrďte')}
   <div class="wheels">${mode === 'date' ? col('d', days, def.d) : ''}${col('m', mons, def.m)}${col('y', years, def.y)}<i class="wsel"></i></div>
   <button type="button" class="btn primary full" data-a="obDateOk" data-id="${f}">${ic('check', 18)}Potvrdit</button>`);
  requestAnimationFrame(() => document.querySelectorAll('.wh').forEach(c => { c.scrollTop = +c.dataset.sel * 40; }));
}
function obDateRead(f){
  const g = k => { const c = document.querySelector(`.wh[data-w="${k}"]`); if (!c) return null; const it = c.querySelectorAll('.wi'); return it[Math.max(0, Math.min(it.length - 1, Math.round(c.scrollTop / 40)))].dataset.v; };
  const y = g('y'), mo = String(g('m')).padStart(2, '0'); if (DP[f][0] === 'month') return `${y}-${mo}`;
  const last = new Date(+y, +mo, 0).getDate(); return `${y}-${mo}-${String(Math.min(+g('d'), last)).padStart(2, '0')}`;
}
const GTYPE_CAT = {r:'Gastro', u:'Ubytování', o:'Obchody', m:'Nákupní centra'};
function obCatList(q){ const n = norm(q.trim()); if (n.length < 2) return [];
  const have = new Set((S.ob?.d.likeCats || []).map(c => c.id));
  return GCATS.filter(c => !have.has(c[0])).map(c => { const nm = norm(c[1]), w = nm.split(/[\s–\-\/,]+/), en = c[0].split('_'); const sc = nm.startsWith(n) ? 0 : (w.some(x => x.startsWith(n)) || en.some(x => x.startsWith(n))) ? 1 : nm.includes(n) ? 2 : 9; return [sc, c, !nm.includes(n) && en.find(x => x.startsWith(n))]; }).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1][1].length - b[1][1].length).slice(0, 8).map(x => x[2] ? [x[1][0], x[1][1] + ' · ' + x[2], x[1][2]] : x[1]); }
function obCatSuggest(inp){ const box = inp.parentNode; let dd = box.querySelector('.addrdd'); const L = obCatList(inp.value);
  if (!inp.value.trim()){ if (dd) dd.remove(); return; }
  dd = dd || box.appendChild(Object.assign(document.createElement('div'), {className:'addrdd'}));
  dd.innerHTML = L.length ? L.map(c => `<button type="button" data-a="obCatAdd" data-id="${c[0]}">${ic('tag', 15)}<span>${esc(c[1])}</span></button>`).join('') : '<div class="addrnone">Nic nenalezeno, zkuste jiné slovo</div>'; }
function obBody(k, d){
  if (k === 'prefs'){
    const mine = PREFS.filter(p => p[3].some(i => d.interests.includes(i)) || (p[0] === 'car' && d.car.has) || (p[0] === 'pets' && d.pet) || (p[0] === 'kids' && d.household === 'family') || Object.keys(d.prefs[p[0]] || {}).length);
    const rest = PREFS.filter(p => !mine.includes(p)), show = mine.length ? mine.concat(S.ob.allPrefs ? rest : []) : PREFS;
    const sec = p => { const v = d.prefs[p[0]] || {}, n = Object.values(v).flat().length;
      return obCard(obRow(p[2], p[1], n ? `Vybráno ${n}` : 'Klepněte, co platí') + p[4].map(([g, opts]) => `<div><span class="small muted" style="font-weight:800">${g}</span><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${opts.map(o => obOpt((v[g] || []).includes(o), o, 'obPref', p[0] + '|' + g + '|' + o, 'height:36px;padding:0 12px;font-size:13px')).join('')}</div></div>`).join('')); };
    return show.map(sec).join('') + (mine.length && rest.length && !S.ob.allPrefs ? `<button type="button" data-a="obPrefAll" class="btn ghost3d full">${ic('plus', 16)}Další oblasti (${rest.length})</button>` : '');
  }
  if (k === 'about') return obCard(obRow('gift', 'Datum narození', d.birthday && ageOf(d.birthday) !== null ? `${ageOf(d.birthday)} let · přání a dárek k narozeninám` : 'Přání a dárek od podniků k narozeninám') + obDateBtn('birthday', d.birthday, 'date', 'Vyberte datum'))
    + obCard(`<b style="font-size:14.5px">Oslovení</b><div style="display:flex;gap:8px">${[['f','Paní'],['m','Pane'],['','Neuvádět']].map(([v, t]) => obOpt(d.gender === v, t, 'obGen', v, 'flex:1')).join('')}</div>`)
    + obCard(`<b style="font-size:14.5px">Momentálně</b><div style="display:flex;flex-wrap:wrap;gap:8px">${OB_LIFE.map(([v, t]) => obOpt(d.life === v, t, 'obLife', v)).join('')}</div><span class="small muted">Studentské a seniorské slevy, akce pro rodiče na rodičovské.</span>`)
    + obCard(`<b style="font-size:14.5px">Stravování</b><div style="display:flex;flex-wrap:wrap;gap:8px">${OB_DIET.map(v => obOpt(d.diet.includes(v), v, 'obDiet', v)).join('')}</div>`)
    + obCard(`<b style="font-size:14.5px">Kdy nejčastěji vyrážíte</b><div style="display:flex;flex-wrap:wrap;gap:8px">${OB_WHEN.map(v => obOpt(d.when.includes(v), v, 'obWhen', v)).join('')}</div><span class="small muted">Bleskové akce pošleme ve chvíli, kdy na ně máte čas.</span>`);
  if (k === 'where') return obCard(obRow('home', 'Domov', 'Ulice a číslo, město nebo PSČ') + `<div class="addrw">${obIn('obHome', 'Např. Rašovská 302 nebo 293 01', d.home, 'autocomplete="off"')}</div>` + sep + obRow('store', 'Práce nebo škola', 'Nepovinné') + `<div class="addrw">${obIn('obWork', 'Např. Jičínská 1350, Mladá Boleslav', d.work, 'autocomplete="off"')}</div>` + sep + obRow('nav', 'Kde jsem právě teď', 'Akce podle polohy na cestách', obSw(d.useLoc, 'obLoc')))
    + `<div><span class="lb">Jak daleko vám to nevadí?</span><div style="display:flex;gap:6px;margin-top:8px">${[2,5,10,25,50].map(r => `<button type="button" data-a="obRad" data-id="${r}" style="flex:1;height:40px;border-radius:12px;border:${d.radius === r ? '1.5px solid var(--accent);background:var(--soft);color:var(--accentT)' : '1px solid var(--line);background:var(--card)'};font:800 13.5px Manrope,sans-serif">${r} km</button>`).join('')}</div></div>`;
  if (k === 'interests') return `<div style="display:flex;flex-wrap:wrap;gap:8px">${OB_INT.map(i => obOpt(d.interests.includes(i), i, 'obInt', i)).join('')}</div>
    ${obCard(obRow('store', 'Oblíbené druhy podniků', 'Napište třeba „kad“, „bar“ nebo „pizza“') + `<div class="addrw">${obIn('obCat', 'Hledat druh podniku…', '', 'autocomplete="off"')}</div>` + (d.likeCats.length ? `<div style="display:flex;flex-wrap:wrap;gap:8px">${d.likeCats.map(c => `<button type="button" class="obcat" data-a="obCatDel" data-id="${c.id}">${esc(c.name)} ${ic('close', 13)}</button>`).join('')}</div>` : ''))}
    <div><span class="lb">Na co se nejčastěji díváte?</span><div style="display:flex;gap:6px;margin-top:8px">${['Cena','Kvalita','Blízkost'].map(v => `<button type="button" data-a="obPri" data-id="${v}" style="flex:1;height:40px;border-radius:12px;border:${d.priority === v ? '1.5px solid var(--accent);background:var(--soft);color:var(--accentT)' : '1px solid var(--line);background:var(--card)'};font:800 13.5px Manrope,sans-serif">${v}</button>`).join('')}</div></div>
    ${d.interests.length ? `<span class="small" style="color:var(--accentT);font-weight:800">Vybráno ${d.interests.length}</span>` : ''}`;
  if (k === 'home') return `<div style="display:flex;gap:8px">${[['single','user','Sám/sama'],['pair','heart','Pár'],['family','home','Rodina']].map(([v, i, t]) => `<button type="button" data-a="obHh" data-id="${v}" style="flex:1;padding:12px 6px;border-radius:16px;border:${d.household === v ? '1.5px solid var(--accent);background:var(--soft)' : '1px solid var(--line);background:var(--card)'};display:flex;flex-direction:column;align-items:center;gap:6px;font:800 13px Manrope,sans-serif;color:var(--text)">${ic(i, 22)}${t}</button>`).join('')}</div>
    ${d.household === 'family' ? obCard(`<b style="font-size:14.5px">Věk dětí</b><div style="display:flex;flex-wrap:wrap;gap:8px">${['do 3 let','3–6 let','6–12 let','13+'].map(v => obOpt(d.kids.includes(v), v, 'obKid', v)).join('')}</div>`) : ''}
    ${obCard(`<b style="font-size:14.5px">Bydlím</b><div style="display:flex;flex-wrap:wrap;gap:8px">${[['flat','V bytě'],['house','V domě'],['garden','V domě se zahradou']].map(([v, t]) => obOpt(d.dwelling === v, t, 'obDw', v)).join('')}</div><span class="small muted">Úklid, zahrada a opravy ve správnou sezónu.</span>`)}
    ${obCard(obRow('car', 'Mám auto', '', obSw(d.car.has, 'obCar')) + (d.car.has ? obIn('obCarN', 'Značka a model, např. Škoda Octavia', d.car.name) + `<div class="obrows">${obPickRow('stk', 'cal', 'Platnost STK', toYM(d.car.stk), 'month')}${obPickRow('svc', 'wrench', 'Poslední servis', d.car.svc, 'month')}</div><div style="display:flex;flex-wrap:wrap;gap:8px"><span class="small muted" style="align-self:center">Teď mám:</span>${['letní','zimní','celoroční'].map(v => obOpt(d.car.tyres === v, v + ' pneu', 'obTyre', v, 'height:34px')).join('')}</div>` : '')
      + sep + obRow('heart', 'Mám zvíře', '', obSw(!!d.pet, 'obPet')) + (d.pet ? `<div style="display:flex;gap:8px">${['Pes','Kočka','Jiné'].map(v => obOpt(d.pet === v, v, 'obPetK', v)).join('')}</div>` : ''))}`;
  if (k === 'routine') return obCard(ROUT.filter(r => r.cat !== 'Auto' || d.car.has).map((r, i) => `<div style="display:flex;align-items:center;gap:12px;${i ? 'border-top:1px solid var(--line);padding-top:10px' : ''}"><span style="width:38px;height:38px;flex:none;border-radius:12px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center">${ic(r.ic, 18)}</span><b style="flex:1;font-size:14px">${r.t}</b><select data-r="${r.id}" aria-label="${r.t}" style="height:36px;max-width:150px;padding:0 8px;border-radius:10px;border:0;font:800 12.5px Manrope,sans-serif;${(d.routines[r.id] || '0') !== '0' ? 'background:var(--soft);color:var(--accentT)' : 'background:var(--card2);color:var(--muted)'}">${r.opt.map(([v, l]) => `<option value="${v}" ${(d.routines[r.id] || '0') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`).join('')) + (d.car.has ? '' : '<span class="hint">Přezutí a STK se ukáží, když v předchozím kroku zapnete „Mám auto“.</span>');
  if (k === 'dates') return obCard(`<b style="font-size:14.5px">Blízcí</b>${d.people.map((p, i) => `<div style="display:flex;align-items:center;gap:10px;border-top:1px solid var(--line);padding-top:10px"><span style="width:36px;height:36px;flex:none;border-radius:50%;background:var(--pinkSoft);color:var(--pink);display:flex;align-items:center;justify-content:center;font-weight:800">${esc((p.name || '?')[0])}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14px">${esc(p.name)}${p.rel ? ` <span class="small muted" style="font-weight:700">· ${esc(p.rel.toLowerCase())}</span>` : ''}</b><span class="small muted">${[p.date ? '🎂 ' + esc(fmtDate(p.date, false)) : '', svatekOf(p.name) ? '🎉 svátek ' + svatekOf(p.name)[1] + '. ' + svatekOf(p.name)[0] + '.' : '', (p.likes || []).length ? esc(p.likes.join(', ')) : ''].filter(Boolean).join(' · ')}</span></span><button type="button" class="round" data-a="obPdel" data-id="${i}" aria-label="Odebrat" style="width:34px;height:34px">${ic('close', 14)}</button></div>`).join('')}
      <div class="obnew"><b style="font-size:14px">Přidat blízkého</b>${obIn('obPn', 'Jméno, např. Jana', d.newPn || '', 'autocomplete="off"')}
       <div><span class="small muted" style="font-weight:800">Kdo to je</span><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${REL.map(r => obOpt(d.newRel === r, r, 'obRel', r, 'height:34px;padding:0 12px;font-size:13px')).join('')}</div></div>
       <div class="obrows">${obPickRow('pd', 'gift', 'Narozeniny', d.newPd, 'date')}</div>
       ${obIn('obPl', 'Co má rád(a), např. květiny, víno', d.newPl || '')}
       <button type="button" data-a="obPadd" class="btn ghost3d full">${ic('plus', 16)}Přidat do blízkých</button><span class="small muted">Svátek podle jména pohlídáme automaticky.</span></div></div>`);
  if (k === 'notify') return [['reminders','Jen připomínky','Termíny, narozeniny, STK'],['best','Připomínky + nejlepší akce','Nejvýš 3 upozornění týdně'],['all','Všechno zajímavé','Denní tipy z okolí']].map(([v, t, s]) => `<button type="button" data-a="obNot" data-id="${v}" style="display:flex;align-items:center;gap:12px;padding:14px;border-radius:16px;border:${d.notify === v ? '1.5px solid var(--accent);background:var(--soft)' : '1px solid var(--line);background:var(--card)'};text-align:left;font-family:Manrope,sans-serif"><span style="flex:1"><b style="display:block;font-size:15px;color:var(--text)">${t}</b><span class="small muted">${s}</span></span><span style="width:20px;height:20px;flex:none;border-radius:50%;box-sizing:border-box;border:${d.notify === v ? '6px solid var(--accent)' : '2px solid #3A4766'}"></span></button>`).join('')
    + obCard(obRow('bell', 'Tichý režim', '22:00–8:00 bez upozornění', obSw(d.quiet, 'obQuiet')));
}
function obRender(){
  const o = S.ob; $('#nav').innerHTML = '';
  if (o.done) return obSummary();
  const k = OB_STEPS[o.step], [t, sub] = OB_TITLE[k];
  const bars = o.single ? '' : OB_STEPS.map((_, i) => `<i style="flex:1;height:5px;border-radius:9px;background:${i <= o.step ? 'var(--accent)' : '#362B5E'}"></i>`).join('');
  $('#view').innerHTML = `<div class="view" style="min-height:100vh;min-height:100dvh;box-sizing:border-box;padding-bottom:calc(24px + env(safe-area-inset-bottom));gap:16px">
   <div style="display:flex;align-items:center;gap:12px"><button type="button" class="round" data-a="obBack" aria-label="Zpět" style="background:var(--card);${!o.single && o.step === 0 ? 'visibility:hidden' : ''}">${ic(o.single ? 'close' : 'back')}</button><div style="flex:1;display:flex;gap:5px">${bars}</div>${o.single ? '' : `<button type="button" class="link" data-a="obLater" style="color:var(--muted)">Později</button>`}</div>
   <div>${o.single ? '' : `<div style="font:800 12.5px Manrope,sans-serif;color:var(--accentT);letter-spacing:.02em">KROK ${o.step + 1} Z ${OB_STEPS.length}</div>`}<h1 style="margin-top:6px;font-size:26px;line-height:1.12">${t}</h1><p class="muted" style="margin-top:8px;font-size:14.5px;line-height:1.45">${sub}</p></div>
   ${obBody(k, o.d)}
   <div style="display:flex;gap:10px;padding:12px 14px;border-radius:14px;background:var(--soft);color:var(--accentT);font-weight:600;font-size:13px;line-height:1.4">${ic('spark', 18)}<span>${OB_WHY[k]}</span></div>
   <div style="margin-top:auto;padding-top:6px"><button type="button" class="btn primary full" data-a="obNext">${o.single ? 'Uložit' : o.step === OB_STEPS.length - 1 ? 'Dokončit a získat +100 bodů' : 'Pokračovat'}</button>${o.single ? '' : `<button type="button" class="link" data-a="obSkip" style="display:block;margin:14px auto 0;color:var(--muted)">Tento krok přeskočit</button>`}</div></div>`;
  const keepY = S.ob._ls === S.ob.step + (S.ob.done ? 100 : 0) ? S.ob._y || 0 : 0; window.scrollTo(0, keepY); S.ob._ls = S.ob.step + (S.ob.done ? 100 : 0);
}
function obRead(){
  const d = S.ob?.d; if (!d) return; const v = id => $('#' + id)?.value;
  if ($('#obHome')) d.home = v('obHome').trim(); if ($('#obWork')) d.work = v('obWork').trim();
  if ($('#obCarN')) d.car.name = v('obCarN').trim(); if ($('#obCarS')) d.car.stk = v('obCarS').trim();
  if ($('#obBday')) d.birthday = v('obBday').trim();
  if ($('#obCarS')) d.car.stk = v('obCarS');
  if ($('#obCarSvc')) d.car.svc = v('obCarSvc');
  if ($('#obPn')) d.newPn = v('obPn'); if ($('#obPl')) d.newPl = v('obPl');
  document.querySelectorAll('select[data-r]').forEach(s => d.routines[s.dataset.r] = s.value);
}
async function obSave(){
  const d = S.ob.d;
  await API.upd('users', S.auth.uid, {home:d.home, work:d.work, homeLL:d.homeLL || null, workLL:d.workLL || null, useLoc:d.useLoc, radius:d.radius, interests:d.interests, priority:d.priority, household:d.household, kids:d.household === 'family' ? d.kids : [],
    car:d.car.has ? {name:d.car.name || 'Moje auto', stk:toYM(d.car.stk), tyres:d.car.tyres, svc:d.car.svc || ''} : null, prefs:d.prefs, pet:d.pet, routines:d.routines, birthday:d.birthday, people:d.people,
    gender:d.gender, life:d.life, diet:d.diet, when:d.when, likeCats:d.likeCats, dwelling:d.dwelling, notify:d.notify, quiet:d.quiet, onboarded:true});
}
function obSummary(){
  const R = reminders().slice(0, 4), d = S.ob.d;
  const n = myOffers().length;
  const tags = [d.home ? `${d.home} + ${d.radius} km` : '', d.interests.length ? `${d.interests.length} zájmů` : '', {single:'Sám/sama', pair:'Pár', family:'Rodina'}[d.household] || '', d.car.has ? 'Auto' : '', d.pet || '', d.people.length ? `${d.people.length} blízcí` : ''].filter(Boolean);
  $('#view').innerHTML = `<div class="view" style="min-height:100vh;min-height:100dvh;box-sizing:border-box;gap:14px;padding-bottom:calc(24px + env(safe-area-inset-bottom))">
   <div style="width:64px;height:64px;border-radius:50%;background:var(--okSoft);color:var(--ok);display:flex;align-items:center;justify-content:center;margin-top:12px">${ic('check', 32)}</div>
   ${S.ob.bonus ? `<div class="wl-bonus" style="align-self:flex-start">${ic('gift', 15)} Připsali jsme vám <b>+100 bodů</b></div>` : ''}<div><h1 style="font-size:28px">Hotovo, ${esc(first(S.me.name))}</h1><p class="muted" style="margin-top:8px;font-size:14.5px">Tohle pro vás teď hlídám:</p></div>
   ${obCard((R.length ? R.map(r => obRow(r.ic, esc(r.t), r.s)).join(sep) + sep : '') + obRow('tag', `${n} ${n === 1 ? 'nabídka' : n < 5 ? 'nabídky' : 'nabídek'} pro vás`, d.interests.length ? 'Seřazené podle vašich zájmů' : 'Vyberte zájmy pro lepší výběr') + (d.household === 'family' ? sep + obRow('users', 'Akce pro rodiny s dětmi', 'Ukážu je na úvodní obrazovce') : ''))}
   ${tags.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap">${tags.map(t => `<span style="padding:7px 12px;border-radius:99px;background:var(--card);border:1px solid var(--line);font-weight:700;font-size:12.5px">${esc(t)}</span>`).join('')}</div>` : ''}
   <div style="margin-top:auto"><button type="button" class="btn primary full" data-a="obFinish">Ukázat moje akce ${ic('chev', 16)}</button></div></div>`;
  const keepY = S.ob._ls === S.ob.step + (S.ob.done ? 100 : 0) ? S.ob._y || 0 : 0; window.scrollTo(0, keepY); S.ob._ls = S.ob.step + (S.ob.done ? 100 : 0);
}
function obAddPerson(d){ const n = (d.newPn || '').trim(); if (!n) return false;
  d.people.push({name:n, rel:d.newRel || '', date:d.newPd ? toISO(d.newPd) : '', likes:(d.newPl || '').split(',').map(x => x.trim()).filter(Boolean), nd:svatekOf(n)});
  d.newPd = ''; d.newPn = ''; d.newPl = ''; d.newRel = ''; return true; }
async function obAction(a, id){
  const o = S.ob, d = o.d; o._y = window.scrollY; obRead();
  switch (a){
    case 'obLoc': d.useLoc = !d.useLoc; break;
    case 'obRad': d.radius = +id; break;
    case 'obInt': d.interests.includes(id) ? d.interests.splice(d.interests.indexOf(id), 1) : d.interests.push(id); break;
    case 'obPri': d.priority = id; break;
    case 'obHh': d.household = id; break;
    case 'obKid': d.kids.includes(id) ? d.kids.splice(d.kids.indexOf(id), 1) : d.kids.push(id); break;
    case 'obCar': d.car.has = !d.car.has; break;
    case 'obTyre': d.car.tyres = id; break;
    case 'obPet': d.pet = d.pet ? '' : 'Pes'; break;
    case 'obPetK': d.pet = id; break;
    case 'obQuiet': d.quiet = !d.quiet; break;
    case 'obGen': d.gender = id; break;
    case 'obLife': d.life = d.life === id ? '' : id; break;
    case 'obDiet': d.diet.includes(id) ? d.diet.splice(d.diet.indexOf(id), 1) : d.diet.push(id); break;
    case 'obWhen': d.when.includes(id) ? d.when.splice(d.when.indexOf(id), 1) : d.when.push(id); break;
    case 'obDw': d.dwelling = d.dwelling === id ? '' : id; break;
    case 'obCatAdd': { const c = GCATS.find(x => x[0] === id); if (c && !d.likeCats.some(x => x.id === id)) d.likeCats.push({id:c[0], name:c[1], t:c[2]}); break; }
    case 'obPref': { const [sk, g, val] = id.split('|'), def = PREFS.find(p => p[0] === sk), grp = def[4].find(x => x[0] === g), single = grp[2] === 1;
      const v = d.prefs[sk] = d.prefs[sk] || {}; const L = v[g] = v[g] || []; if (L.includes(val)) L.splice(L.indexOf(val), 1); else { if (single) L.length = 0; L.push(val); } if (!L.length) delete v[g]; if (!Object.keys(v).length) delete d.prefs[sk]; break; }
    case 'obDatePick': obDatePicker(id); return;
    case 'obDateOk': { const v = obDateRead(id); if (id === 'birthday') d.birthday = v; else if (id === 'pd') d.newPd = v; else if (id === 'stk') d.car.stk = v; else d.car.svc = v; closeSheet(); break; }
    case 'obPrefAll': o.allPrefs = true; break;
    case 'obCatDel': d.likeCats = d.likeCats.filter(x => x.id !== id); break;
    case 'obNot': d.notify = id; break;
    case 'obPdel': d.people.splice(+id, 1); break;
    case 'obRel': d.newRel = d.newRel === id ? '' : id; break;
    case 'obPadd': { const n = ($('#obPn')?.value || '').trim(), dt = d.newPd || ''; if (!n){ toast('Napište jméno', 'close'); return; }
      obAddPerson(d); toast(`${n} přidán(a) mezi blízké`, 'check'); break; }
    case 'obBack': if (o.single){ S.ob = null; draw(); return; } o.step = Math.max(0, o.step - 1); break;
    case 'obSkip': if (OB_STEPS[o.step] === 'dates') obAddPerson(d); if (o.step < OB_STEPS.length - 1) o.step++; else { await obSave(); o.done = true; } break;
    case 'obNext':
      if (OB_STEPS[o.step] === 'dates') obAddPerson(d);
      if (OB_STEPS[o.step] === 'interests' && d.interests.length && d.interests.length < 3 && !o.single){ toast('Vyberte aspoň tři zájmy, nebo krok přeskočte', 'close'); return; }
      if (o.single){ await obSave(); S.ob = null; toast('Uloženo', 'check'); draw(); return; }
      await obSave().catch(err);
      if (o.step < OB_STEPS.length - 1) o.step++; else { o.done = true; if (!S.me.profileBonus){ await API.upd('users', S.auth.uid, {profileBonus:true, points:API.inc(100)}).catch(() => {}); o.bonus = true; } } break;
    case 'obLater': S.ob = null; S.tab = 'home'; S.stack = []; draw(); toast('Profil dokončíte kdykoli z úvodní obrazovky', 'check'); return;
    case 'obFinish': S.ob = null; S.tab = 'home'; S.stack = []; draw(); return;
  }
  obRender();
}
document.addEventListener('click', e => { const el = e.target.closest('[data-a^="ob"]'); if (!el || !S.ob) return; e.stopImmediatePropagation(); obAction(el.dataset.a, el.dataset.id).catch(err); }, true);
document.addEventListener('change', e => { if (e.target.matches('select[data-r]') && S.ob){ obRead(); obRender(); }
  if (e.target.closest('.obdate') && S.ob){ const sp = e.target.parentNode.querySelector('span'); const v = e.target.value; if (sp) sp.textContent = e.target.id === 'obCarSvc' ? (v ? 'Poslední servis ' + fmtMonth(v) : 'Kdy byl poslední servis') : e.target.type === 'month' ? (v ? 'STK do ' + fmtMonth(v) : 'Platnost STK (měsíc a rok)') : (v ? fmtDate(v) : 'Vyberte datum'); obRead(); if (e.target.id === 'obBday') obRender(); } });

/* sekce profilu na stránce Já */
function meProfileCards(m){
  const row = (step, icn, t, val) => `<button type="button" data-a="obEdit" data-id="${step}" style="display:flex;align-items:center;gap:12px;width:100%;padding:12px 0;border:0;border-top:1px solid var(--line);background:none;text-align:left;font-family:Manrope,sans-serif"><span style="width:38px;height:38px;flex:none;border-radius:12px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center">${ic(icn, 18)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14.5px;color:var(--text)">${t}</b><span class="small muted">${val}</span></span>${ic('chev', 16)}</button>`;
  const rout = ROUT.filter(r => (m.routines || {})[r.id] && m.routines[r.id] !== '0').map(r => r.t.split(' ')[0].replace(',', '')).join(', ');
  return `<div class="card" style="gap:0;padding-top:6px"><div class="between" style="padding:8px 0 6px"><h3>Můj profil</h3><span class="small muted">Klepněte pro úpravu</span></div>
   ${row('where', 'pin', 'Kde se pohybuji', m.home ? `${esc(m.home)}${m.work ? ' · ' + esc(m.work) : ''} · ${m.radius || 10} km` : 'Nevyplněno')}
   ${row('about', 'user', 'O mně', [m.birthday && ageOf(toISO(m.birthday)) !== null ? ageOf(toISO(m.birthday)) + ' let' : '', (OB_LIFE.find(x => x[0] === m.life) || [])[1], (m.diet || []).join(', '), (m.when || []).length ? 'nejčastěji ' + m.when.join(', ').toLowerCase() : ''].filter(Boolean).join(' · ') || 'Nevyplněno')}
   ${row('interests', 'heart', 'Co mě zajímá', [(m.interests || []).join(', '), (m.likeCats || []).map(c => c.name).join(', ')].filter(Boolean).map(esc).join(' · ') || 'Nevyplněno')}
   ${row('prefs', 'star', 'Co přesně mám rád', (() => { const P = m.prefs || {}; const L = PREFS.filter(p => P[p[0]]).map(p => p[1] + ' (' + Object.values(P[p[0]]).flat().length + ')'); return L.length ? esc(L.join(', ')) : 'Nevyplněno'; })())}
   ${row('home', 'home', 'Domácnost', [{single:'Sám/sama', pair:'Pár', family:'Rodina'}[m.household], {flat:'byt', house:'dům', garden:'dům se zahradou'}[m.dwelling], (m.kids || []).length ? 'děti ' + m.kids.join(', ') : '', m.car ? esc(m.car.name) : '', m.pet || ''].filter(Boolean).join(' · ') || 'Nevyplněno')}
   ${row('routine', 'cal', 'Pravidelné služby', rout || 'Nic nehlídám')}
   ${row('dates', 'gift', 'Narozeniny a blízcí', [m.birthday ? 'moje ' + esc(fmtDate(toISO(m.birthday), false)) : '', (m.people || []).map(p => esc(p.name)).join(', ')].filter(Boolean).join(' · ') || 'Nevyplněno')}
   ${row('notify', 'bell', 'Upozornění', {reminders:'Jen připomínky', best:'Připomínky + nejlepší akce', all:'Všechno zajímavé'}[m.notify || 'best'] + (m.quiet !== false ? ' · tichý režim v noci' : ''))}</div>`;
}
