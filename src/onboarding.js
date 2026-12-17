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
const OB_STEPS = ['where','interests','home','routine','dates','notify'];
const OB_TITLE = {where:['Kde se pohybujete?','Ukážeme akce v okolí domova, práce i tam, kam právě jedete.'], interests:['Co vás zajímá?','Vyberte aspoň tři. Podle toho řadíme akce a tipy.'], home:['Vaše domácnost','Díky tomu nabídneme rodinné akce, servis auta nebo veterinu ve správnou chvíli.'], routine:['Co děláte pravidelně?','Připomeneme, až se blíží další termín, a najdeme volné místo s akcí.'], dates:['Důležitá data','Měsíc předem připomeneme narozeniny a ukážeme dárky a místa na oslavu.'], notify:['Jak vás upozorňovat?','Rozhodněte sami, kolik toho chcete. Kdykoli změníte v profilu.']};
const OB_WHY = {where:'Polohu používáme jen k výběru akcí. Podniky ji nikdy neuvidí.', interests:'Do úvodní obrazovky dáme nejdřív nabídky z vybraných oborů.', home:'Údaje o domácnosti slouží jen k výběru vhodných akcí.', routine:'Termín nemusíte znát. Spočítáme ho podle vaší poslední návštěvy v síti.', dates:'Stačí jméno, datum a co má rád(a). Kontakty ani telefonní čísla nepotřebujeme.', notify:'Podniky nevidí vaše jméno ani údaje. Vidí jen, kolika lidem nabídka přišla.'};

function obStart(step = 0, single = false){
  const m = S.me;
  S.ob = {step, single, done:false, d:{
    home:m.home || '', work:m.work || '', homeLL:m.homeLL || null, workLL:m.workLL || null, useLoc:m.useLoc !== false, radius:m.radius || 10,
    interests:[...(m.interests || []).filter(i => OB_INT.includes(i))], priority:m.priority || 'Kvalita',
    household:m.household || '', kids:[...(m.kids || [])],
    car:{has:!!(m.car && m.car.name), name:m.car?.name || '', stk:m.car?.stk || '', tyres:m.car?.tyres || 'letní'},
    pet:m.pet || '', routines:{tyres:'season', service:'car', ...(m.routines || {})},
    birthday:m.birthday || '', people:JSON.parse(JSON.stringify(m.people || [])),
    notify:m.notify || 'best', quiet:m.quiet !== false}};
  closeSheet(); obRender();
}
const obOpt = (on, html, a, id, extra = '') => `<button type="button" data-a="${a}" data-id="${esc(id)}" aria-pressed="${on}" style="height:40px;padding:0 14px;border-radius:99px;border:${on ? '1.5px solid var(--accent);background:var(--soft);color:var(--accentT)' : '1px solid var(--line);background:var(--card);color:var(--text)'};font:700 13.5px Manrope,sans-serif;${extra}">${html}</button>`;
const obCard = h => `<div style="background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px">${h}</div>`;
const obRow = (icn, t, d, right = '') => `<div style="display:flex;align-items:center;gap:12px"><span style="width:40px;height:40px;flex:none;border-radius:12px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center">${ic(icn, 19)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14.5px">${t}</b>${d ? `<span class="small muted">${d}</span>` : ''}</span>${right}</div>`;
const obSw = (on, a) => `<button type="button" class="switch" data-a="${a}" aria-pressed="${on}" aria-label="Přepnout"></button>`;
const obIn = (id, ph, v, extra = '') => `<input id="${id}" class="input" placeholder="${ph}" value="${esc(v || '')}" ${extra} style="height:48px">`;
const sep = '<div style="height:1px;background:var(--line)"></div>';

function obBody(k, d){
  if (k === 'where') return obCard(obRow('home', 'Domov', 'Ulice a číslo, město nebo PSČ') + `<div class="addrw">${obIn('obHome', 'Např. Rašovská 302 nebo 293 01', d.home, 'autocomplete="off"')}</div>` + sep + obRow('store', 'Práce nebo škola', 'Nepovinné') + `<div class="addrw">${obIn('obWork', 'Např. Jičínská 1350, Mladá Boleslav', d.work, 'autocomplete="off"')}</div>` + sep + obRow('nav', 'Kde jsem právě teď', 'Akce podle polohy na cestách', obSw(d.useLoc, 'obLoc')))
    + `<div><span class="lb">Jak daleko vám to nevadí?</span><div style="display:flex;gap:6px;margin-top:8px">${[2,5,10,25,50].map(r => `<button type="button" data-a="obRad" data-id="${r}" style="flex:1;height:40px;border-radius:12px;border:${d.radius === r ? '1.5px solid var(--accent);background:var(--soft);color:var(--accentT)' : '1px solid var(--line);background:var(--card)'};font:800 13.5px Manrope,sans-serif">${r} km</button>`).join('')}</div></div>`;
  if (k === 'interests') return `<div style="display:flex;flex-wrap:wrap;gap:8px">${OB_INT.map(i => obOpt(d.interests.includes(i), i, 'obInt', i)).join('')}</div>
    <div><span class="lb">Na co se nejčastěji díváte?</span><div style="display:flex;gap:6px;margin-top:8px">${['Cena','Kvalita','Blízkost'].map(v => `<button type="button" data-a="obPri" data-id="${v}" style="flex:1;height:40px;border-radius:12px;border:${d.priority === v ? '1.5px solid var(--accent);background:var(--soft);color:var(--accentT)' : '1px solid var(--line);background:var(--card)'};font:800 13.5px Manrope,sans-serif">${v}</button>`).join('')}</div></div>
    ${d.interests.length ? `<span class="small" style="color:var(--accentT);font-weight:800">Vybráno ${d.interests.length}</span>` : ''}`;
  if (k === 'home') return `<div style="display:flex;gap:8px">${[['single','user','Sám/sama'],['pair','heart','Pár'],['family','home','Rodina']].map(([v, i, t]) => `<button type="button" data-a="obHh" data-id="${v}" style="flex:1;padding:12px 6px;border-radius:16px;border:${d.household === v ? '1.5px solid var(--accent);background:var(--soft)' : '1px solid var(--line);background:var(--card)'};display:flex;flex-direction:column;align-items:center;gap:6px;font:800 13px Manrope,sans-serif;color:var(--text)">${ic(i, 22)}${t}</button>`).join('')}</div>
    ${d.household === 'family' ? obCard(`<b style="font-size:14.5px">Věk dětí</b><div style="display:flex;flex-wrap:wrap;gap:8px">${['do 3 let','3–6 let','6–12 let','13+'].map(v => obOpt(d.kids.includes(v), v, 'obKid', v)).join('')}</div>`) : ''}
    ${obCard(obRow('car', 'Mám auto', '', obSw(d.car.has, 'obCar')) + (d.car.has ? obIn('obCarN', 'Značka a model, např. Škoda Octavia', d.car.name) + `<div class="row">${obIn('obCarS', 'STK měsíc/rok, např. 4/2027', d.car.stk, 'inputmode="numeric"')}</div><div style="display:flex;flex-wrap:wrap;gap:8px"><span class="small muted" style="align-self:center">Teď mám:</span>${['letní','zimní','celoroční'].map(v => obOpt(d.car.tyres === v, v + ' pneu', 'obTyre', v, 'height:34px')).join('')}</div>` : '')
      + sep + obRow('heart', 'Mám zvíře', '', obSw(!!d.pet, 'obPet')) + (d.pet ? `<div style="display:flex;gap:8px">${['Pes','Kočka','Jiné'].map(v => obOpt(d.pet === v, v, 'obPetK', v)).join('')}</div>` : ''))}`;
  if (k === 'routine') return obCard(ROUT.filter(r => r.cat !== 'Auto' || d.car.has).map((r, i) => `<div style="display:flex;align-items:center;gap:12px;${i ? 'border-top:1px solid var(--line);padding-top:10px' : ''}"><span style="width:38px;height:38px;flex:none;border-radius:12px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center">${ic(r.ic, 18)}</span><b style="flex:1;font-size:14px">${r.t}</b><select data-r="${r.id}" aria-label="${r.t}" style="height:36px;max-width:150px;padding:0 8px;border-radius:10px;border:0;font:800 12.5px Manrope,sans-serif;${(d.routines[r.id] || '0') !== '0' ? 'background:var(--soft);color:var(--accentT)' : 'background:var(--card2);color:var(--muted)'}">${r.opt.map(([v, l]) => `<option value="${v}" ${(d.routines[r.id] || '0') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`).join('')) + (d.car.has ? '' : '<span class="hint">Přezutí a STK se ukáží, když v předchozím kroku zapnete „Mám auto“.</span>');
  if (k === 'dates') return obCard(obRow('gift', 'Moje narozeniny', 'Den a měsíc') + obIn('obBday', 'Např. 14. 10.', d.birthday))
    + obCard(`<b style="font-size:14.5px">Blízcí</b>${d.people.map((p, i) => `<div style="display:flex;align-items:center;gap:10px;border-top:1px solid var(--line);padding-top:10px"><span style="width:36px;height:36px;flex:none;border-radius:50%;background:var(--pinkSoft);color:var(--pink);display:flex;align-items:center;justify-content:center;font-weight:800">${esc((p.name || '?')[0])}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14px">${esc(p.name)}</b><span class="small muted">${esc(p.date)}${(p.likes || []).length ? ' · ' + esc(p.likes.join(', ')) : ''}</span></span><button type="button" class="round" data-a="obPdel" data-id="${i}" aria-label="Odebrat" style="width:34px;height:34px">${ic('close', 14)}</button></div>`).join('')}
      <div style="display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--line);padding-top:10px">${obIn('obPn', 'Jméno (např. Mamka)', '')}<div class="row">${obIn('obPd', 'Narozeniny (30. 12.)', '')}</div>${obIn('obPl', 'Co má rád(a) (kosmetika, květiny)', '')}<button type="button" data-a="obPadd" style="height:44px;border-radius:12px;border:1.5px dashed #3A4766;background:var(--card);font:800 14px Manrope,sans-serif;color:var(--accentT)">+ Přidat blízkého</button></div>`);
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
  window.scrollTo(0, 0);
}
function obRead(){
  const d = S.ob?.d; if (!d) return; const v = id => $('#' + id)?.value;
  if ($('#obHome')) d.home = v('obHome').trim(); if ($('#obWork')) d.work = v('obWork').trim();
  if ($('#obCarN')) d.car.name = v('obCarN').trim(); if ($('#obCarS')) d.car.stk = v('obCarS').trim();
  if ($('#obBday')) d.birthday = v('obBday').trim();
  document.querySelectorAll('select[data-r]').forEach(s => d.routines[s.dataset.r] = s.value);
}
async function obSave(){
  const d = S.ob.d;
  await API.upd('users', S.auth.uid, {home:d.home, work:d.work, homeLL:d.homeLL || null, workLL:d.workLL || null, useLoc:d.useLoc, radius:d.radius, interests:d.interests, priority:d.priority, household:d.household, kids:d.household === 'family' ? d.kids : [],
    car:d.car.has ? {name:d.car.name || 'Moje auto', stk:d.car.stk, tyres:d.car.tyres} : null, pet:d.pet, routines:d.routines, birthday:d.birthday, people:d.people, notify:d.notify, quiet:d.quiet, onboarded:true});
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
  window.scrollTo(0, 0);
}
async function obAction(a, id){
  const o = S.ob, d = o.d; obRead();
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
    case 'obNot': d.notify = id; break;
    case 'obPdel': d.people.splice(+id, 1); break;
    case 'obPadd': { const n = $('#obPn').value.trim(), dt = $('#obPd').value.trim(); if (!n || !dt){ toast('Vyplňte jméno a datum narozenin', 'close'); return; }
      d.people.push({name:n, date:dt, likes:$('#obPl').value.split(',').map(x => x.trim()).filter(Boolean)}); break; }
    case 'obBack': if (o.single){ S.ob = null; draw(); return; } o.step = Math.max(0, o.step - 1); break;
    case 'obSkip': if (o.step < OB_STEPS.length - 1) o.step++; else { await obSave(); o.done = true; } break;
    case 'obNext':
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
document.addEventListener('change', e => { if (e.target.matches('select[data-r]') && S.ob){ obRead(); obRender(); } });

/* sekce profilu na stránce Já */
function meProfileCards(m){
  const row = (step, icn, t, val) => `<button type="button" data-a="obEdit" data-id="${step}" style="display:flex;align-items:center;gap:12px;width:100%;padding:12px 0;border:0;border-top:1px solid var(--line);background:none;text-align:left;font-family:Manrope,sans-serif"><span style="width:38px;height:38px;flex:none;border-radius:12px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center">${ic(icn, 18)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14.5px;color:var(--text)">${t}</b><span class="small muted">${val}</span></span>${ic('chev', 16)}</button>`;
  const rout = ROUT.filter(r => (m.routines || {})[r.id] && m.routines[r.id] !== '0').map(r => r.t.split(' ')[0].replace(',', '')).join(', ');
  return `<div class="card" style="gap:0;padding-top:6px"><div class="between" style="padding:8px 0 6px"><h3>Můj profil</h3><span class="small muted">Klepněte pro úpravu</span></div>
   ${row(0, 'pin', 'Kde se pohybuji', m.home ? `${esc(m.home)}${m.work ? ' · ' + esc(m.work) : ''} · ${m.radius || 10} km` : 'Nevyplněno')}
   ${row(1, 'heart', 'Co mě zajímá', (m.interests || []).length ? esc(m.interests.join(', ')) : 'Nevyplněno')}
   ${row(2, 'home', 'Domácnost', [{single:'Sám/sama', pair:'Pár', family:'Rodina'}[m.household], (m.kids || []).length ? 'děti ' + m.kids.join(', ') : '', m.car ? esc(m.car.name) : '', m.pet || ''].filter(Boolean).join(' · ') || 'Nevyplněno')}
   ${row(3, 'cal', 'Pravidelné služby', rout || 'Nic nehlídám')}
   ${row(4, 'gift', 'Narozeniny a blízcí', [m.birthday ? 'moje ' + esc(m.birthday) : '', (m.people || []).map(p => esc(p.name)).join(', ')].filter(Boolean).join(' · ') || 'Nevyplněno')}
   ${row(5, 'bell', 'Upozornění', {reminders:'Jen připomínky', best:'Připomínky + nejlepší akce', all:'Všechno zajímavé'}[m.notify || 'best'] + (m.quiet !== false ? ' · tichý režim v noci' : ''))}</div>`;
}
