'use strict';
const IC = {
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
 gift:'<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3-5-3.5-5-1.2C7 8 12 8 12 8zm0 0c1.5-3 5-3.5 5-1.2C17 8 12 8 12 8z"/>',
 cut:'<circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.2 7.8 20 19M8.2 16.2 20 5"/>',
 car:'<path d="M4 16v-4l2-5h12l2 5v4M4 16h16v2.5H4zM4 12h16"/>',
 spark:'<path d="M12 3l1.8 4.9L19 9.7l-5.2 1.8L12 16.4l-1.8-4.9L5 9.7l5.2-1.8zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
 home:'<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
 map:'<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6zM9 4v14M15 6v14"/>',
 card:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18"/>',
 user:'<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/>',
 users:'<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19.5c.9-3 3.2-4.6 6-4.6s5.1 1.6 6 4.6M16 5.5a3.2 3.2 0 0 1 0 6.2M18 14.9c1.6.6 2.6 2 3 4.1"/>',
 star:'<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z"/>',
 pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 chev:'<path d="m9 5 7 7-7 7"/>',
 back:'<path d="m15 5-7 7 7 7"/>',
 send:'<path d="M4.5 12 20 4.5 13.5 20l-2.3-6.7zM11.2 13.3 20 4.5"/>',
 cal:'<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
 bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
 heart:'<path d="M12 20.6 4.6 13.4C2.5 11.4 2 9.9 2 8.3 2 5.4 4.3 3.2 7.1 3.2c1.8 0 3.6.9 4.9 2.5 1.3-1.6 3.1-2.5 4.9-2.5 2.8 0 5.1 2.2 5.1 5.1 0 1.6-.5 3.1-2.6 5.1z"/>',
 nfc:'<path d="M8.5 8.5a5 5 0 0 1 0 7M11.5 6a8.5 8.5 0 0 1 0 12M5.5 11a1.5 1.5 0 0 1 0 2"/><rect x="14.5" y="7" width="6" height="10" rx="1.5"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
 close:'<path d="M6 6l12 12M18 6 6 18"/>',
 expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 food:'<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M16.5 3c-2 1.5-3 4-3 7h3v11"/>',
 med:'<path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5z"/>',
 bed:'<path d="M3 19V5M3 15h18v4M21 15v-3.5A3.5 3.5 0 0 0 17.5 8H11v7M7 12.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z"/>',
 store:'<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5V20h16V9.5M9.5 20v-5h5v5"/>',
 tag:'<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.4"/>',
 chart:'<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 phone:'<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
 qr:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 14h2M14 18h2v2M18 18h2v2"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
 nav:'<path d="M3.5 11 20.5 3.5 13 20.5l-2-7.5z"/>',
 car2:'<path d="M5 17h14M6.5 17V9.5L8 6h8l1.5 3.5V17"/><circle cx="8.5" cy="17.5" r="1.8"/><circle cx="15.5" cy="17.5" r="1.8"/>',
 wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
 wallet:'<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H19v14H6.5A2.5 2.5 0 0 1 4 16.5z"/><path d="M15 12h4"/>',
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
 cube:'<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
 park:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3"/>',
 bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
 repeat:'<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M20 4v5h-5M4 20v-5h5"/>',
 doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
 cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 trash:'<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
 flame:'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 1.6 1.2 2.5 2.5 3-.5-3 0-5.5 0-8z"/>',
 leaf:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>',
};
const ic = (n, s = 20, cls = '') => `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kc = n => Math.round(n).toLocaleString('cs-CZ');
// fotky: PHOTOS se doplní při sestavení (data URI). Bez fotky = ikona oboru.
const PHOTOS = window.PHOTOS || {};
const photo = (key, fallback = 'store', cls = '', style = '') =>
  `<div class="ph ${cls}" style="${style}">${ic(fallback, 40)}${PHOTOS[key] ? `<img src="${PHOTOS[key]}" alt="" loading="lazy" onerror="this.remove()">` : ''}</div>`;
let toastT;
function toast(t, icon = 'check'){
  const el = $('#toast'); el.innerHTML = ic(icon, 18) + `<span>${t}</span>`; el.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2800);
}
function openSheet(html){
  const s = $('#sheet'), sc = $('#scrim');
  s.innerHTML = '<div class="grab"></div>' + html; s.hidden = false; sc.hidden = false;
  document.documentElement.classList.add('sheet-open');
  requestAnimationFrame(() => { s.classList.add('on'); sc.classList.add('on'); });
  s.scrollTop = 0;
}
function closeSheet(){
  const s = $('#sheet'), sc = $('#scrim');
  s.classList.remove('on'); sc.classList.remove('on');
  document.documentElement.classList.remove('sheet-open');
  setTimeout(() => { s.hidden = true; sc.hidden = true; }, 250);
}
const sheetHead = (title, sub = '') => `<div class="between"><div><h2>${title}</h2>${sub ? `<div class="small muted">${sub}</div>` : ''}</div><button class="round" data-a="close" aria-label="Zavřít">${ic('close', 18)}</button></div>`;
const DN = ['ne','po','út','st','čt','pá','so'];
function nextDays(n = 6){ const out = []; const d = new Date(); for (let i = 1; out.length < n; i++){ const x = new Date(d); x.setDate(d.getDate() + i); if (x.getDay() === 0) continue; out.push({k: DN[x.getDay()], d: `${x.getDate()}. ${x.getMonth() + 1}.`, t: new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()}); } return out; }

/* při otevřeném okně se stránka pod ním nehýbe */
document.addEventListener('touchmove', e => { if (document.documentElement.classList.contains('sheet-open') && !e.target.closest('#sheet')) e.preventDefault(); }, {passive:false});
