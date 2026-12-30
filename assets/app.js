'use strict';
if (window.SZZ) {  // bez dat ukáže hlášku skript v index.html
const D = window.SZZ, $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const main = $('#obsah'), OK = Object.keys(D.okruhy), OT = Object.assign(Object.create(null), Object.fromEntries(D.ot.map(o => [o.id, o])));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bez = s => s.replace(/<[^>]+>/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const STAV = ['', 'neumím', 'opakovat', 'umím'];
const sklon = (n, a, b, c) => n === 1 ? a : n > 1 && n < 5 ? b : c;
const pocet = n => `${n} ${sklon(n, 'otázka', 'otázky', 'otázek')}`;
const mich = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const den = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const zaDni = n => { const d = new Date(); d.setDate(d.getDate() + n); return den(d); };
const dni = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const cz = d => { const [r, m, x] = d.split('-').map(Number); return `${x}. ${m}. ${r}`; };

/* ---------- uložený pokrok (v prohlížeči, po přihlášení i v účtu) ---------- */
const KLIC = 'szz2027', PRAZDNY = () => ({ s: {}, k: {}, q: {}, z: [], pz: {}, dt: '2027-05-24', nast: {}, v: {}, a: {}, zv: {}, ac: {} });
/* a = dny, kdy člověk aplikaci otevřel (z nich je streak). Starší uložená data je nemají, odvodí se z označených otázek a zkoušek. ac = získané achievementy a den, kdy přišly. */
const dnyUceni = x => x.a || Object.fromEntries([...Object.values(x.s || {}), ...(Array.isArray(x.z) ? x.z : [])].map(v => [v?.d, 1]));
/* Poznámky (pz) a zvýraznění (zv) se bez přihlášení drží jen v této kartě, s účtem v prohlížeči i v účtu. Co už v prohlížeči bylo dřív, zůstává. */
const uspechy = x => ({ ...(x.v?.ach && { oci: x.v.ach }), ...x.ac });
const RELACE = 'szz2027-poznamky';
const nactiS = () => { const x = JSON.parse(localStorage.getItem(KLIC) || '{}'), p = JSON.parse(sessionStorage.getItem(RELACE) || '{}'); return Object.assign(PRAZDNY(), x, { a: dnyUceni(x), ac: uspechy(x), pz: { ...x.pz, ...p.pz }, zv: { ...x.zv, ...p.zv } }); };
let S = PRAZDNY(), uklada = true;
try { S = nactiS(); } catch (e) { uklada = false; }
const TERMIN = '2027-05-24', DISK = 'https://drive.google.com/drive/folders/1IwhnG3OHh18PssVrekQS8YcbHvA6LWD3?usp=sharing';
S.dt ||= TERMIN;
/* předvolby: zob = zobrazení otázek, pis = velikost textu, pismo = druh písma, okr = okruhy */
const VOLBY = { zob: ['zadani', 'nazvy', 'cisla'], pis: ['mensi', 'bezna', 'vetsi'], pismo: ['system', 'arial', 'verdana', 'georgia', 'times'] };
const pf = k => S.v[k] || { zob: 'zadani', pis: 'bezna', pismo: 'system' }[k];
const moje = () => { const v = OK.filter(k => (S.v.okr || OK).includes(k)); return v.length ? v : OK; };
const nastavPf = (k, v) => { S.v[k] = v; uloz(); if (k !== 'zob' && k !== 'okr') document.documentElement.dataset[k] = v; };
const zapis = () => {
  try {
    let u = S;
    if (U?.rt) sessionStorage.removeItem(RELACE);
    else {
      const bylo = JSON.parse(localStorage.getItem(KLIC) || '{}'), cast = (k, je) => Object.fromEntries(Object.entries(S[k]).filter(([i]) => i in (bylo[k] || {}) === je));
      u = { ...S, pz: cast('pz', true), zv: cast('zv', true) }; sessionStorage.setItem(RELACE, JSON.stringify({ pz: cast('pz', false), zv: cast('zv', false) }));
    }
    localStorage.setItem(KLIC, JSON.stringify(u));
  } catch (e) { uklada = false; }
  lista();
};
const uloz = () => { over(); zapis(); naplanuj(); };
function prichod() {  // streak: stačí aplikaci otevřít; volá se až po synchronizaci, aby starší data v prohlížeči nevypadala jako pauza
  nacteno = true; if (S.a[den()]) return; S.a[den()] = 1; uloz(); prekresli();
}
let nacteno = false;
for (const u of ['pointerdown', 'keydown']) addEventListener(u, () => { if (nacteno) prichod(); });  // aplikace otevřená přes půlnoc
const st = id => S.s[id]?.v || 0;
const nastavStav = (id, v) => { if (st(id) === v) delete S.s[id]; else S.s[id] = { v, d: den() }; uloz(); };

const rekni = t => { $('#hlas').textContent = ''; setTimeout(() => $('#hlas').textContent = t, 30); };
let klavesy = null, uklid = null, obnov = null;  // obnov = jak překreslit stránku, když přijdou změny z jiného zařízení
function ukaz(html, titul) {
  uklid?.(); uklid = null; klavesy = null; obnov = null; ticho = false; main.innerHTML = html; setTimeout(dalsiOzn, 700);
  document.title = titul ? titul + ' | SZZ 2027' : 'SZZ 2027 | Státnice z podnikání a managementu na PEUNI';
}
const cislo = o => `<span class="cis" data-s="${st(o.id)}" title="${STAV[st(o.id)] || 'neoznačeno'}"><em>${o.n}</em></span>`;
const LEG = ['neoznačeno', ...STAV.slice(1)].map((t, i) => `<span><i class="cis" data-s="${i}"></i>${t}</span>`).join('');
const odkaz = o => `#/otazka/${o.o}/${o.n}`;
const popisStavu = o => STAV[st(o.id)] ? `<span class="skryte">, označeno: ${STAV[st(o.id)]}</span>` : '';

/* ---------- plán do zkoušky ---------- */
function plan() {
  const dnes = den(), zb = dni(dnes, S.dt), mo = moje(), OTM = D.ot.filter(o => mo.includes(o.o));
  const nove = mo.map(ok => OTM.filter(o => o.o === ok && !st(o.id)));
  const prokl = []; for (let i = 0; i < 30; i++) for (const a of nove) if (a[i]) prokl.push(a[i]);
  const starsi = v => OTM.filter(o => st(o.id) === v && S.s[o.id].d < dnes).sort((a, b) => S.s[a.id].d < S.s[b.id].d ? -1 : 1);
  const zbyva = OTM.filter(o => st(o.id) < 3).length, volno = zb > 0 ? Math.min(7, Math.floor(zb / 4)) : 0;
  const naDen = zb > 0 ? Math.max(1, Math.ceil(zbyva / Math.max(1, zb - volno))) : 3;
  const a = starsi(1), b = starsi(2), dl = [];
  // střídá nové otázky s těmi, které minule nešly
  for (let i = 0; dl.length < naDen && i < 90; i++) for (const zdroj of [a, prokl, b]) if (zdroj[i] && dl.length < naDen) dl.push(zdroj[i]);
  if (dl.length < naDen) dl.push(...starsi(3).filter(o => dni(S.s[o.id].d, dnes) >= 14).slice(0, naDen - dl.length));
  return { zb, zbyva, naDen, volno, dnes: dl };
}

/* ---------- streak ---------- */
function streak() {
  const pred = d => den(plus(d, -1)), dnes = den(), ma = !!S.a[dnes]; let n = 0, nej = 0;
  for (let d = ma ? dnes : pred(dnes); S.a[d]; d = pred(d)) n++;
  for (const d of Object.keys(S.a)) if (!S.a[pred(d)]) { let k = 0; for (let x = d; S.a[x]; x = den(plus(x, 1))) k++; nej = Math.max(nej, k); }
  return { n, nej, ma };
}
const dnu = n => `${n} ${sklon(n, 'den', 'dny', 'dní')}`;
function lista() {  // blesk v horní liště: číslo = streak, plný = dnešek už je splněný
  const b = $('#blesk'), { n, ma } = streak(), bylo = b.dataset.st, je = !n ? 'nic' : ma ? 'dnes' : 'ceka', t = (!n ? 'zatím bez streaku' : `streak ${dnu(n)}${ma ? '' : ', dnes ještě chybí'}`) + (nove.size ? ', nový achievement' : '');
  $('#skn').textContent = n; b.dataset.st = je; b.classList.toggle('novinka', nove.size > 0); b.setAttribute('aria-label', 'Progress, ' + t); b.title = 'Progress: ' + t;
  if (bylo && bylo !== 'dnes' && je === 'dnes') { b.classList.add('vyboj'); setTimeout(() => b.classList.remove('vyboj'), 1000); }
}
function kalendar() {  // posledních 12 týdnů, sloupec = týden od pondělí
  const dnes = den(), po = plus(dnes, -((plus(dnes, 0).getDay() + 6) % 7) - 77), t = [], m = []; let k = 0;
  for (let i = 0; i < 84; i++) { const d = den(plus(den(po), i)); if (S.a[d]) k++; t.push(`<i class="${S.a[d] ? 'ano' : ''}${d === dnes ? ' dnes-je' : ''}${d > dnes ? ' bude' : ''}" title="${cz(d)}"></i>`); }
  for (let i = 0; i < 84; i++) { const d = plus(den(po), i); if (d.getDate() === 1 && den(d) <= dnes) m.push([Math.floor(i / 7) + 1, MESK[d.getMonth()]]); }  // popisek má jen týden, ve kterém měsíc začíná
  return `<div class="rok" role="img" aria-label="Dny, kdy byla aplikace otevřená za posledních 12 týdnů: ${k}"><div class="mes">${m.map(([i, x]) => `<span style="grid-column:${i}">${x}</span>`).join('')}</div><div class="tyd">${['Po', 'St', 'Pá', 'Ne'].map((x, i) => `<span style="grid-row:${2 * i + 1}">${x}</span>`).join('')}</div><div class="kal">${t.join('')}</div></div>`;
}

/* ---------- achievementy (beta) ---------- */
/* Pořadí odpovídá číslům odznaků v odznaky.js. b = barva dílku v souhrnu, c = číslo na odznaku, skr = znak, pod kterým je skrytý, než se získá. */
const ACH = [
  { id: 'jedna', j: 'Jednička', p: 'První označená otázka', b: '#fb9a28', c: '#1' },
  { id: 'sikula', j: 'Šikula', p: 'Streak 7 dní v řadě', b: '#a9d53a', c: '#7' },
  { id: 'sprt', j: 'Šprrrt', p: 'Streak 30 dní v řadě', b: '#fcd42f', c: '#30' },
  { id: 'PaF', j: 'Finance v\u00a0kapse', p: 'Umíš celý okruh Podnikání a finance', b: '#35b558', c: '30/30' },
  { id: 'Eko', j: 'Ekonomie v\u00a0kapse', p: 'Umíš celý okruh Ekonomie', b: '#2f78ea', c: '25/25' },
  { id: 'MaM', j: 'Management v\u00a0kapse', p: 'Umíš celý okruh Management a marketing', b: '#ef3340', c: '30/30' },
  { id: 'pulka', j: 'Půlka za tebou', p: 'Umíš 43 z 85 otázek', b: '#dd3f96', c: '½' },
  { id: 'plny', j: 'Plný počet', p: 'Umíš všech 85 otázek', b: '#f9622c', c: '85' },
  { id: 'slon', j: 'Sloní paměť', p: 'Kvíz s 20 otázkami nebo 200 kartiček správně', b: '#8d3fe0', c: '200' },
  { id: 'zpet', j: 'Vítej zpátky', p: 'Academic comeback po týdenní/delší pauze', b: '#17b39b', c: '7+', skr: '🙏' },
  { id: 'oci', j: 'Druhý pár očí', p: 'První zpráva, reakce nebo feed-back', b: '#25b4e4', c: '👀', skr: '👀' },
  { id: 'og', j: 'OG', p: 'Ti, co zvládli splnit 50 % achievementů před 01.05.2027', b: '#4c4fe0', c: 'OG', skr: '☑️' }
];
const NOVE = 'szz2027-nove';  // odznaky, které člověk v Progress ještě neviděl
let nove = new Set(), fronta = [], ticho = false, naScene = null;
try { nove = new Set(JSON.parse(localStorage.getItem(NOVE) || '[]').filter(i => S.ac[i])); } catch (e) { /* bez ukládání se jen neukáže tečka */ }
const zapisNove = () => { try { if (nove.size) localStorage.setItem(NOVE, JSON.stringify([...nove])); else localStorage.removeItem(NOVE); } catch (e) { /* viz výš */ } };
const zapomenNove = () => { nove.clear(); fronta = []; zapisNove(); };
function ziskej(id, tise) {  // jednou získaný odznak zůstává, i kdyby podmínka přestala platit
  if (S.ac[id]) return false;
  S.ac[id] = den(); nove.add(id); zapisNove(); if (!tise) { fronta.push(id); setTimeout(dalsiOzn, 400); } return true;
}
function over() {  // projde podmínky, které se poznají z uloženého progressu; vrátí, jestli něco přibylo
  const umi = o => st(o.id) === 3, okruh = k => D.ot.every(o => o.o !== k || umi(o)), n = D.ot.filter(umi).length, { nej } = streak(), dny = Object.keys(S.a).sort();
  const ma = {
    jedna: Object.keys(S.s).length > 0, sikula: nej >= 7, sprt: nej >= 30, PaF: okruh('PaF'), Eko: okruh('Eko'), MaM: okruh('MaM'), pulka: n >= D.ot.length / 2, plny: n === D.ot.length,
    slon: Object.values(S.k).filter(k => k.v || k.b > 1).length >= 200, zpet: dny.some((d, i) => i && dni(dny[i - 1], d) >= 7)
  };
  let pribylo = false; for (const id in ma) if (ma[id] && ziskej(id)) pribylo = true;
  if (Object.entries(S.ac).filter(([i, d]) => i !== 'og' && d < '2027-05-01').length >= ACH.length / 2 && ziskej('og')) pribylo = true;
  return pribylo;
}
const odznak = (i, ma) => `<span class="odz" style="--k:${ACH[i].b}" data-z="${ACH[i].skr && !ma ? '?' : ACH[i].c}" aria-hidden="true"><canvas data-i="${i}" data-ne="${ma ? 0 : 1}" data-taj="${ACH[i].skr ? 1 : 0}"></canvas></span>`;
const ozivOdznaky = kde => { if (!window.Odznaky?.pridej($$('.odz canvas', kde))) $$('.odz', kde).forEach(e => e.classList.add('nahrada')); };  // bez WebGL2 zůstane jednoduchý kroužek
const KRUH = ['MaM', 'plny', 'jedna', 'sprt', 'sikula', 'PaF', 'zpet', 'oci', 'Eko', 'og', 'slon', 'pulka'];  // dílky po obvodu od dvanáctky
function vitrina() {
  const n = ACH.filter(a => S.ac[a.id]).length, b = (r, u) => `${(48 + r * Math.sin(u * Math.PI / 180)).toFixed(2)} ${(48 - r * Math.cos(u * Math.PI / 180)).toFixed(2)}`;
  const dily = KRUH.map((id, i) => { const u = i * 30 - 12.8, v = i * 30 + 12.8; return `<path${S.ac[id] ? ` style="fill:${ACH.find(a => a.id === id).b}"` : ''} d="M${b(43, u)}A43 43 0 0 1 ${b(43, v)}L${b(38, v)}A38 38 0 0 0 ${b(38, u)}Z"/>`; }).join('');
  return `<section class="cast" id="ach"><div class="hl"><svg class="souhrn" viewBox="0 0 96 96" aria-hidden="true">${dily}<text x="48" y="57.5">${n}</text></svg><div><h2>Achievementy <span class="beta">beta</span></h2><p>Máš ${n} z ${ACH.length}, každý zaplní jednu hodinu na ciferníku svou barvou.</p></div></div>
    <ul class="vit">${ACH.map((a, i) => { const d = S.ac[a.id], taj = a.skr && !d; return `<li class="${d ? 'ma' : ''}${nove.has(a.id) ? ' nov' : ''}" data-plocha>${odznak(i, d)}<b>${taj ? a.skr : a.j}</b><span>${taj ? 'Skrytý achievement' : a.p}</span>${d ? `<small>Získáno ${d.split('-').reverse().join('.')}</small>` : '<small class="skryte">Zatím nezískáno</small>'}</li>`; }).join('')}</ul></section>`;
}
function dalsiOzn() {  // oznámení dole; při zkoušce nanečisto počká až na výsledek
  if (naScene || ticho || !fronta.length) return;
  const v = fronta.splice(0, fronta.length > 3 ? fronta.length : 1), i = ACH.findIndex(a => a.id === v[0]), a = ACH[i], vic = v.length > 1;
  const co = vic ? 'Nové achievementy' : a.skr ? 'Skrytý achievement odhalen' : 'Nový achievement', jm = vic ? `${v.length} ${sklon(v.length, 'odznak', 'odznaky', 'odznaků')} najednou` : a.j;
  const e = naScene = document.createElement('a'); e.className = 'oz'; e.href = '#/progress/achievementy'; e.dataset.plocha = ''; e.innerHTML = `${odznak(i, true)}<span><small>${co}</small><b>${jm}</b></span>`;
  document.body.append(e); ozivOdznaky(e); e.offsetWidth; e.classList.add('je'); rekni(`${co}: ${jm}`); setTimeout(() => window.Odznaky?.odlesk($$('canvas', e)), 600);
  const pryc = () => { clearTimeout(cas); e.classList.remove('je'); setTimeout(() => { e.remove(); naScene = null; dalsiOzn(); }, 500); }, zkus = () => { if (e.matches(':hover,:focus')) cas = setTimeout(zkus, 1500); else pryc(); }; let cas = setTimeout(zkus, 5500);
  e.onclick = x => { if ($('#ach')) { x.preventDefault(); $('#ach').scrollIntoView(); } pryc(); };
}

/* ---------- znak SZZ 2027 ---------- */
/* S, Z a 2 mají skoro stejnou stavbu. Každý znak je proto jedna čára z šesti oblouků a znaky se dají plynule přelít jeden v druhý.
   Při otevření se probudí ze ZZZ ZZZZ, při najetí projde názvem vlna. */
const TVARY = { 'Z': '3,9 12,9 21,9 30,9 40,9 49,9 58,9 49,23 40,37 31,50 22,63 13,77 4,91 13,91 22,91 31,91 41,91 51,91 60,91', 'S': '57,28 55,15 45,9 31,9 16,9 6,17 6,29 6,42 17,46 31,50 46,54 58,58 58,71 58,84 46,91 31,91 15,91 4,84 3,71', '2': '5,32 5,17 16,9 31,9 46,9 56,19 56,33 56,45 47,53 36,63 25,73 14,82 4,91 13,91 22,91 31,91 41,91 51,91 60,91', '0': '5,51 5,51 5,51 5,50 5,22 14,9 31,9 48,9 57,22 57,50 57,78 48,91 31,91 14,91 5,78 5,50 5,49 5,49 5,48', '7': '3,9 12,9 21,9 30,9 40,9 49,9 58,9 52,23 45,37 39,50 33,64 27,78 18,104 18,104 18,104 18,104 18,104 18,104 18,104' };
for (const k in TVARY) TVARY[k] = TVARY[k].split(' ').map(b => b.split(',').map(Number));
const PRES = { S: 'Z', Z: '2', 2: 'S', 0: 'Z', 7: 'Z' };
let hrajeZnak = false;
function ozivZnak(uvod) {
  const c = $$('.znak path'), zn = [...'SZZ2027'], kde = [0, 90, 182, 300, 386, 472, 558], t0 = performance.now(), krok = uvod ? 80 : 65, dlouho = uvod ? 760 : 900;
  if (hrajeZnak || c.length !== 7 || matchMedia('(prefers-reduced-motion:reduce)').matches) return; hrajeZnak = true;
  const mez = (a, b, t) => 'M' + TVARY[a].map((p, i) => `${(p[0] + (TVARY[b][i][0] - p[0]) * t) * 1.13 + 7} ${p[1] + (TVARY[b][i][1] - p[1]) * t}`).join(' ').replace(/^(\S+ \S+) /, '$1C');
  const plyn = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
  c.forEach((e, i) => e.setAttribute('transform', `translate(${kde[i]})`));
  const tik = ted => {
    c.forEach((e, i) => { const t = Math.min(1, Math.max(0, (ted - t0 - (uvod ? 350 : 0) - i * krok) / dlouho)); e.setAttribute('d', uvod ? mez('Z', zn[i], plyn(t)) : mez(zn[i], PRES[zn[i]], plyn(t < .5 ? t * 2 : 2 - t * 2))); });
    if (ted - t0 < (uvod ? 350 : 0) + 6 * krok + dlouho) requestAnimationFrame(tik); else hrajeZnak = false;
  };
  tik(t0); requestAnimationFrame(tik);
}
ozivZnak(true); $('.znak').addEventListener('pointerenter', () => ozivZnak());

/* ---------- Úvod: odpočet ---------- */
const MESK = ['Led', 'Úno', 'Bře', 'Dub', 'Kvě', 'Čvn', 'Čvc', 'Srp', 'Zář', 'Říj', 'Lis', 'Pro'];
const MES = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
const tis = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const plus = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return x; };
const bod = (u, x) => { const a = (u - 90) * Math.PI / 180; return `${(160 + x * Math.cos(a)).toFixed(1)} ${(160 + x * Math.sin(a)).toFixed(1)}`; };
const ryska = (u, a, b) => `M${bod(u, a)}L${bod(u, b)}`;
const KAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 6.5h15v13h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4"/></svg>';
function vUvod() {
  const p = plan(), cil = +new Date(S.dt + 'T00:00'), minut = Math.round(D.ot.reduce((a, o) => a + o.min, 0) / D.ot.length), dnesek = den();
  const t = Math.floor(p.zb / 7), z = p.zb % 7, tydnu = z ? t ? 'týdnů' : 'týdne' : sklon(t, 'týden', 'týdny', 'týdnů');
  const zlomek = z ? `<span class="zlomek" aria-hidden="true"><i>${z}</i><i>7</i></span><span class="skryte">${t ? 'a ' : ''}${z} ${sklon(z, 'sedmina', 'sedminy', 'sedmin')}</span>` : '';
  const hlava = p.zb > 0 ? `<p class="rovnice"><b class="r1" id="cif"></b><span id="jed"></span><b class="r2"><i>=</i><span>${p.zb}</span></b><span class="r2">${sklon(p.zb, 'den', 'dny', 'dní')}</span><b class="r3"><i>=</i><span>${t || !z ? t : '\u200b'}${zlomek}</span></b><span class="r3">${tydnu}</span></p>`
    : `<p class="cifra">${p.zb === 0 ? 'Dnes' : 'Hotovo'}</p><p>${p.zb === 0 ? 'Státnice jsou dnes. Nové věci už se neuč, projdi si jen shrnutí. Držím palce!' : 'Termín už je za námi. Pokud tě ještě něco čeká, nastav si nahoře nový.'}</p>`;
  ukaz(`<div class="obal uvodni"><section class="odpocet"><div class="hlp"><div class="do"><h1>Do státnic</h1><span class="kdy"><label class="datum"><span class="skryte">Termín zkoušky</span><span class="ukaz" aria-hidden="true">${cz(S.dt)}${KAL}</span><input type="date" id="datum" value="${esc(S.dt)}" min="${dnesek}" max="${den(plus(dnesek, 1000))}"></label><span id="slo"></span></span></div>${prepinac()}</div>${hlava}</section>
    <section class="denik"><div class="postup" style="--n:24" aria-hidden="true"><i id="zbd"></i></div><p>Den má 86 400 vteřin. Dnes jich zbývá <strong id="zbs"></strong>. Přečíst jednu otázku jich zabere sotva ${tis(Math.ceil(minut / 5) * 300)}.</p>
      <div class="rada"><a class="tl" href="${odkaz(p.dnes[0] || D.ot[0])}">Začít první otázkou</a><a class="tl dva" href="#/otazky">Všechny otázky</a><a class="tl dva" href="https://www.youtube.com/watch?v=2qBlE2-WL60" target="_blank" rel="noopener">Zkusit své štěstí</a></div></section>
    <div class="spodek"><section><h2>Textbank k dispozici na Disku</h2><p>Celé okruhy jsou i ve Wordu, které budu ještě průběžně upravovat. Můžete si je stáhnout, vytisknout nebo si do nich libovolně dopisovat. Prosím jen o diskrétnost při jejich šíření. Nutno dodat – za správnost obsahu nemohu 100 % ručit, avšak určitě si za ním stojím – vychází z pečlivé rešerše a prací jiných absolventů. Ale protože se nejedná o moje materiály, podklady jsem se rozhodl veřejně nesdílet, nicméně pro plnou transparentnost je rád zašlu na vyžádání.</p><a class="tl dva" href="${DISK}" target="_blank" rel="noopener">Otevřít textbank</a></section>
    <section><h2>Máte připomínku, podnět nebo návrh na vylepšení?</h2><p>Dejte mi vědět, co opravit nebo přidat. Pomůže to všem, kdo se z toho učí. Budu velmi rád za jakékoli tipy.</p><a class="tl dva" href="#/napsat">Napsat mi</a></section>
    <section><h2>Co je SZZ 2027?</h2><p>Jsem <em>bezplatná, dočasná a neoficiální</em> pomůcka pro studenty, kteří se se mnou chtějí připravit na státnice PEUNI. Najdete tu 85 zpracovaných <a href="#/otazky">otázek</a> a k nim <a href="#/procviceni">procvičení</a>: kartičky, kvíz a zkoušku nanečisto. Pro full experience se můžete <a href="#/ucet">přihlásit</a> přes Google nebo mailem, ale jinak nemusíte – viz <a href="soukromi.html">Ochrana soukromí</a>. Účet slouží jen k tomu, aby se vám studijní <a href="#/progress">progress</a>, poznámky a <a href="#/ucet/nastaveni">nastavení</a> ukládaly napříč všemi zařízeními. V každém případě vám přeju hodně štěstí a zdaru na státnicích :)</p></section></div><p class="podpis">– NTT</p></div>`);
  const kresli = () => {
    if (den() !== dnesek) return vUvod(); const ted = new Date();
    if ($('#cif')) { const s = Math.max(0, Math.floor((cil - ted) / 1000)); $('#cif').textContent = tis(s); $('#jed').textContent = sklon(s, 'sekunda', 'sekundy', 'sekund'); $('#slo').textContent = sklon(s, 'zbývá', 'zbývají', 'zbývá'); }
    const pul = new Date(); pul.setHours(24, 0, 0, 0); const z = Math.min(86400, Math.round((pul - ted) / 1000)); $('#zbs').textContent = tis(z); $('#zbd').style.width = z / 864 + '%';
  };
  kresli(); const hod = setInterval(kresli, 1000); uklid = () => clearInterval(hod); obnov = vUvod;
  const d = $('#datum'); let pise = false;  // myší se otevře kalendář, při psaní z klávesnice se čeká, až člověk pole opustí
  const nastav = () => { if (d.value && d.value >= dnesek && d.value !== S.dt) { S.dt = d.value; uloz(); vUvod(); $('#datum').focus({ preventScroll: true }); rekni('Termín je nastavený na ' + cz(S.dt)); } else d.value = S.dt; };
  d.onclick = () => { try { d.showPicker(); } catch (e) { /* otevře se po svém */ } };
  d.onkeydown = e => { if (e.key === 'Enter') return nastav(); if (e.key !== 'Tab') { pise = true; d.classList.add('pise'); } };
  d.onchange = () => { if (!pise) nastav(); }; d.onblur = () => { if (pise) { pise = false; d.classList.remove('pise'); nastav(); } };
}
const ZOB = [['zadani', 'Název a zadání'], ['nazvy', 'Jen název'], ['cisla', 'Jen čísla']];

/* ---------- Nastavení (v profilu) ---------- */
const PISMA = [['system', 'Systémové'], ['arial', 'Arial'], ['verdana', 'Verdana'], ['georgia', 'Georgia'], ['times', 'Times New Roman']];
const nastaveni = () => `<h2 tabindex="-1">Nastavení</h2><fieldset><legend>Tmavý nebo světlý režim</legend>${prepinac()}</fieldset>${volba('pis', 'Velikost textu', [['mensi', 'Menší'], ['bezna', 'Běžná'], ['vetsi', 'Větší']], pf('pis'))}${volba('pismo', 'Písmo', PISMA, pf('pismo'))}
  ${volbaOkruhu(moje()).replace('Okruhy', 'Které okruhy se učím')}${volba('zob', 'Jak zobrazit seznam otázek', ZOB, pf('zob'))}
  <p class="maly" id="npz" role="status">${U.rt ? 'Ukládá se samo, v prohlížeči i v účtu.' : 'Ukládá se samo v tomto prohlížeči.'}</p>`;
const MESIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1z"/></svg>', SLUNCE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/></svg>';
const prepinac = () => `<div class="volby segment rezim" role="radiogroup" aria-label="Režim">${[['dark', 'Tmavý režim', MESIC], ['light', 'Světlý režim', SLUNCE]].map(([h, t, i]) => `<label title="${t}"><input type="radio" name="tema" value="${h}" aria-label="${t}"${tmavy() === (h === 'dark') ? ' checked' : ''}><span>${i}</span></label>`).join('')}</div>`;
main.addEventListener('change', e => { if (e.target.name === 'tema') { S.tema = document.documentElement.dataset.theme = e.target.value; uloz(); if ($('#npz')) $('#npz').textContent = 'Uloženo.'; } });
function zapojNastaveni() {
  const hotovo = t => $('#npz').textContent = t || 'Uloženo.';
  $$('[name=ok]').forEach(i => i.onchange = () => { const v = zvol('ok'); if (!v.length) { i.checked = true; return hotovo('Aspoň jeden okruh musí zůstat vybraný.'); } for (const k in S.nast) delete S.nast[k].ok; nastavPf('okr', v); hotovo(); });
  for (const k in VOLBY) $$(`[name=${k}]`).forEach(i => i.onchange = () => { nastavPf(k, i.value); hotovo(); });
}

/* ---------- Otázky ---------- */
let filtr = { t: '', s: 'vse' }; const CACHE = {};
const hledej = o => CACHE[o.id] ||= { nadpis: bez(o.t + ' ' + o.to), text: bez(o.shr + ' ' + o.html) };
function uryvek(o, t) {
  const cisty = o.html.replace(/<\/?(strong|em|a|sub|sup)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), i = bez(cisty).indexOf(t);
  const pl = i < 0 ? '' : cisty.slice(Math.max(0, i - 35), i + 65); return pl ? '…' + pl.replace(/&(\w*)$/, '') + '…' : '';
}
function seznamOkruhu() {
  const t = bez(filtr.t.trim()), zob = t && pf('zob') === 'cisla' ? 'nazvy' : pf('zob'); let celkem = 0;
  const h = moje().map(ok => {
    const vse = D.ot.filter(o => o.o === ok), um = vse.filter(o => st(o.id) === 3).length;
    const vid = vse.filter(o => (filtr.s === 'vse' || (filtr.s === '0' ? !st(o.id) : st(o.id) === +filtr.s)) && (!t || hledej(o).nadpis.includes(t) || hledej(o).text.includes(t)));
    celkem += vid.length; if (!vid.length && (t || filtr.s !== 'vse')) return '';
    return `<section class="okruh" data-o="${ok}"><header><h2>${D.okruhy[ok]}</h2><p>Umíš ${um} z ${vse.length}</p><div class="mira" style="--n:${vse.length}"><i style="width:${um / vse.length * 100}%;--n:${um || 1}"></i></div></header><ol class="${zob}">` +
      vid.map(o => zob === 'cisla' ? `<li><a href="${odkaz(o)}" title="${esc(o.t)}" aria-label="${o.n}. ${esc(o.t)}${STAV[st(o.id)] ? ', ' + STAV[st(o.id)] : ''}">${cislo(o)}</a></li>` : `<li><a href="${odkaz(o)}">${cislo(o)}<span><b>${o.t}</b>${popisStavu(o)}${zob === 'zadani' ? `<span class="zadani">${esc(o.to)}</span>` : ''}${t && !hledej(o).nadpis.includes(t) ? `<span class="nalez">${uryvek(o, t)}</span>` : ''}</span></a></li>`).join('') + '</ol></section>';
  }).join('');
  $('#okruhy').innerHTML = h || '<p class="prazdno">Nic takového tu není. Zkus kratší slovo, stačí i část („elast“).</p>';
  $('.uvod').classList.toggle('hleda', !!t);
  if (t) rekni(`Nalezeno: ${pocet(celkem)}`);
}
function vOtazky() {
  const mo = moje();
  ukaz(`<div class="obal"><div class="uvod"><h1>85 otázek ke státnicím</h1><p>Pořadí i znění přesně odpovídá oficiálním tematickým okruhům univerzity. Po kliknutí na otázku si zobrazíš celý text, kde můžeš zvýrazňovat, přidávat vlastní poznámky a pro přehled si otázku označit podle toho, jak ji umíš. Na každou otázku pak přímo navazují kartičky a kvíz v sekci <a href="#/procviceni">Procvičení</a>.</p></div>
    <div class="hledani"><label class="skryte" for="hl">Hledat v otázkách</label><input type="search" id="hl" placeholder="Hledat: elasticita, SWOT, cash flow…" value="${esc(filtr.t)}">
    <label class="skryte" for="fs">Které otázky</label><select id="fs"><option value="vse">Všechny otázky</option><option value="0">Ještě neoznačené</option><option value="1">Neumím</option><option value="2">Opakovat</option><option value="3">Umím</option></select>
    <label class="skryte" for="zo">Zobrazení</label><select id="zo">${ZOB.map(([h, t]) => `<option value="${h}">${t}</option>`).join('')}</select></div>
    <div class="vysv" aria-hidden="true">${LEG}</div>
    ${mo.length < OK.length ? `<p class="maly">Vidíš jen okruhy, které máš zvolené v <a href="#/ucet/nastaveni">nastavení</a>.</p>` : ''}
    <div class="okruhy" id="okruhy"></div></div>`, 'Otázky');
  $('#fs').value = filtr.s; $('#zo').value = pf('zob'); seznamOkruhu(); obnov = vOtazky; let c;
  $('#hl').oninput = e => { filtr.t = e.target.value; clearTimeout(c); c = setTimeout(() => $('#okruhy') && seznamOkruhu(), 120); };
  $('#fs').onchange = e => { filtr.s = e.target.value; seznamOkruhu(); };
  $('#zo').onchange = e => { nastavPf('zob', e.target.value); seznamOkruhu(); };
  klavesy = e => { if (e.key === '/') { e.preventDefault(); $('#hl').focus(); } };
}

/* ---------- jedna otázka ---------- */
function vOtazka(ok, n) {
  const o = OT[`${ok}-${+n}`]; if (!o) return vNic();
  const pred = OT[`${ok}-${+n - 1}`], dal = OT[`${ok}-${+n + 1}`];
  ukaz(`<div data-o="${ok}"><div class="pas"><div class="obal"><p class="cesta"><a href="#/otazky">Otázky</a> / <span class="barva">${D.okruhy[ok]}, ${o.n}. otázka</span>&ensp;<span class="cas">~ cca ${o.min} ${sklon(o.min, 'minuta', 'minuty', 'minut')} čtení</span></p>
    <h1>${o.t}</h1><p class="zneni"><strong>Oficiální zadání.</strong> ${esc(o.to)}</p></div></div>
    <div class="obal cteni"><article class="text"><div class="nastroje" id="nas" role="group" aria-label="Zvýrazňování a poznámky"><div><div id="pal" hidden></div><button type="button" class="ik" id="pero" aria-pressed="false" aria-label="Zvýrazňovač" title="Zvýrazňovač">${PERO}</button><button type="button" class="ik" id="lis" aria-label="Napsat poznámku" title="Napsat poznámku">${LISTEK}</button></div><p id="nasn" role="status"></p></div><div id="vy"><div class="box shrnuti"><p><strong>Shrnutí.</strong> ${o.shr}</p></div>
    <ol class="osnova" aria-label="Osnova odpovědi">${o.osn.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${o.html}</div>
    <section class="pozn"><h2 id="mpz">Moje poznámky</h2><textarea id="pz" maxlength="5000" aria-labelledby="mpz" aria-describedby="pzs"></textarea><p class="maly" id="pzs">${kamPoznamky() + TIP}</p><div id="zvs"></div></section>
    <div class="zdroje"><strong>Zdroje a odkazy</strong><ul>${o.zdr.map(z => `<li>${z}</li>`).join('')}</ul><p><a class="hlas" href="#/napsat/${o.id}">Nahlásit chybu v této otázce</a></p></div>
    <div class="dalsi">${pred ? `<a class="tl dva" href="${odkaz(pred)}">← ${pred.n}. otázka</a>` : '<span></span>'}${dal ? `<a class="tl dva" href="${odkaz(dal)}">${dal.n}. otázka →</a>` : ''}</div></article>
    <aside class="bok"><div><div class="stav" role="group" aria-label="Jak otázku umím">${[1, 2, 3].map(v => `<button type="button" data-v="${v}"><span><i class="cis" data-s="${v}"></i>${STAV[v][0].toUpperCase() + STAV[v].slice(1)}</span> <kbd>${v}</kbd></button>`).join('')}</div>
    <div class="rada" style="margin-bottom:26px"><button type="button" class="tl" id="pam">Zkusit zpaměti</button><a class="tl dva" href="#/karticky/${o.id}">Kartičky k otázce</a></div>
    <div class="obsahot"><h3>V této otázce</h3><ul>${$$h2(o.html).map(([id, t]) => `<li><a href="#${id}" data-k="${id}">${t}</a></li>`).join('')}</ul></div></div></aside></div></div>`, `${o.n}. ${o.t}`);
  $('#kom').className = 'kom'; $('#kom').innerHTML = `<h2>Na co se komise může zeptat</h2>` + o.kom.map(k => `<details><summary>${k.q}</summary><p>${k.a}</p></details>`).join('');
  const stavy = () => $$('.stav button').forEach(b => b.setAttribute('aria-pressed', String(st(o.id) === +b.dataset.v)));
  const klik = v => { nastavStav(o.id, v); stavy(); rekni(st(o.id) ? 'Označeno: ' + STAV[v] : 'Označení zrušeno'); };
  $$('.stav button').forEach(b => b.onclick = () => klik(+b.dataset.v)); stavy();
  $$('[data-k]').forEach(a => a.onclick = e => { e.preventDefault(); const c = document.getElementById(a.dataset.k); c.scrollIntoView(); c.tabIndex = -1; c.focus({ preventScroll: true }); });
  const pz = $('#pz'); pz.value = S.pz[o.id] || '';
  pz.oninput = () => { if (pz.value.trim()) S.pz[o.id] = pz.value; else delete S.pz[o.id]; uloz(); if (!uklada) $('#pzs').textContent = 'Prohlížeč ukládání nepovolil. Poznámky po zavření zmizí.'; };
  const zv = zvyraznovac(o); uklid = zv.uklid;
  obnov = () => { stavy(); zv.kresli(); const t = S.pz[o.id] || ''; if (pz.value.trim() !== t.trim()) { const zk = pz.value.length - pz.selectionEnd; pz.value = t; pz.selectionStart = pz.selectionEnd = Math.max(0, t.length - zk); } };
  $('#pam').onclick = () => zpameti(o);
  klavesy = e => { if ('123'.includes(e.key)) klik(+e.key); else if (e.key === 'ArrowLeft' && pred) location.hash = odkaz(pred); else if (e.key === 'ArrowRight' && dal) location.hash = odkaz(dal); };
}
const kamPoznamky = () => U.rt ? 'Poznámky se ukládají samy k tvému účtu, takže je najdeš i příště a na jiném zařízení.' : 'Bez přihlášení poznámky vydrží jen do zavření této karty prohlížeče. Když se <a href="#/ucet">přihlásíš</a>, uloží se ti k účtu a příště je tu najdeš.', TIP = ' Tip: Označ v textu větu a zvýrazni si ji. Můžeš k ní připsat i poznámku a obojí pak najdeš tady.';

/* ---------- barvy zvýraznění ----------
   Zvýraznění bez barvy (b) je výchozí žluté. Vlastní barva se uloží jako #rrggbb, S.v.zb = právě zvolená, S.v.zbv = poslední vlastní. */
const BARVY = { zluta: 'Žlutá', zelena: 'Zelená', modra: 'Modrá', ruzova: 'Růžová' }, HEX = /^#[0-9a-f]{6}$/;
const jeBarva = b => typeof b === 'string' && (Object.hasOwn(BARVY, b) || HEX.test(b)), barva = () => jeBarva(S.v.zb) ? S.v.zb : 'zluta', vlastni = () => HEX.test(S.v.zbv) ? S.v.zbv : '#a98bea';
const obarvi = (e, b = 'zluta') => { if (HEX.test(b)) { delete e.dataset.b; e.style.setProperty('--zb', b); } else { e.dataset.b = b; e.style.removeProperty('--zb'); } };
const atrB = (b = 'zluta') => HEX.test(b) ? `style="--zb:${b}"` : `data-b="${b}"`;
function ctiva(hex) {  // moc tmavé a moc světlé odstíny posune ke středu, aby pod nimi zůstal text čitelný v obou režimech
  const k = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), s = (Math.max(...k) + Math.min(...k)) / 2, c = s < 128 ? 255 : 0, cil = Math.min(178, Math.max(118, s)), p = s === cil ? 0 : (cil - s) / (c - s);
  return '#' + k.map(x => Math.round(x + (c - x) * p).toString(16).padStart(2, '0')).join('');
}
const paleta = (b, popis) => `<div class="barvy" role="group" aria-label="${popis}">${Object.entries(BARVY).map(([k, t]) => `<button type="button" data-barva="${k}" ${atrB(k)} aria-pressed="${b === k}" aria-label="${t}" title="${t}"></button>`).join('')}<label class="${S.v.zbv ? '' : 'duha'}" ${atrB(vlastni())} data-vlastni="${HEX.test(b)}" title="Vlastní barva"><input type="color" value="${vlastni()}" aria-label="Vlastní barva"></label></div>`;
function zapojPaletu(kde, vyber) {  // vyber(barva, hotovo)
  const oznac = b => { $$('[data-barva]', kde).forEach(x => x.setAttribute('aria-pressed', x.dataset.barva === b)); $('.barvy label', kde).dataset.vlastni = HEX.test(b); }, i = $('.barvy input', kde);
  $$('[data-barva]', kde).forEach(x => x.onclick = () => { oznac(x.dataset.barva); vyber(x.dataset.barva); });
  const vl = () => { const b = ctiva(i.value), l = i.parentNode; l.className = ''; l.removeAttribute('data-b'); l.style.setProperty('--zb', b); S.v.zbv = b; oznac(b); vyber(b); };
  i.onclick = () => { if (S.v.zbv) vl(); }; i.oninput = vl;
}

/* ---------- zvýrazňování v textu ----------
   Klíč je „otázka:číslo“, z = začátek ve výkladu, d = délka, c = začátek textu (najde místo, i když se výklad upraví), n = poznámka, b = barva, u = kdy se měnilo. */
const PERO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="hrot" d="m9.2 11.2 4.4 4.4-3 2.6H7.4l-1.2-1.3 0-2.7z"/><path d="m9.2 11.2 7.1-7.4a1.6 1.6 0 0 1 2.3 0l2 2a1.6 1.6 0 0 1 0 2.3l-7 7.5M3.5 21h17"/></svg>', LISTEK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v10.5L13.5 20H5zM19 14.5h-5.5V20M8.5 8.5h7M8.5 12h4"/></svg>';
function zvyraznovac(o) {
  const vy = $('#vy'), celek = vy.textContent, pan = document.createElement('div'); let mam = null, otevrene = '', mys = false, cas = 0, pero = false, typ = '', casN = 0; const nas = $('#nas');
  pan.className = 'vyber'; pan.hidden = true; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'Zvýraznění'); document.body.append(pan);
  const misto = h => { if (celek.startsWith(h.c, h.z)) return h.z; let n = -1; for (let i = celek.indexOf(h.c); i >= 0; i = celek.indexOf(h.c, i + 1)) if (n < 0 || Math.abs(i - h.z) < Math.abs(n - h.z)) n = i; return n; };
  const vse = () => Object.entries(S.zv).filter(([k]) => k.startsWith(o.id + ':')).map(([k, h]) => ({ ...h, k, z: misto(h) })).sort((a, b) => a.z - b.z);
  const kousky = () => { const w = document.createTreeWalker(vy, NodeFilter.SHOW_TEXT), u = []; let z = 0; while (w.nextNode()) u.push({ n: w.currentNode, z, k: z += w.currentNode.length }); return u; };
  function kresli() {
    if (!pan.hidden && otevrene) return seznam();
    $$('mark', vy).forEach(m => m.replaceWith(...m.childNodes)); vy.normalize();
    for (const h of vse()) if (h.z >= 0) for (const u of kousky()) {
      const a = Math.max(h.z, u.z) - u.z, b = Math.min(h.z + h.d, u.k) - u.z; if (a >= b || /^\s*\n\s*$/.test(u.n.data.slice(a, b))) continue;
      const r = document.createRange(), m = document.createElement('mark'), vz = u.n.parentElement.closest('math'); if (vz?.parentElement.closest('mark')) continue;  // vzorec se zvýrazní celý
      if (vz) r.selectNode(vz); else { r.setStart(u.n, a); r.setEnd(u.n, b); } m.dataset.k = h.k; obarvi(m, h.b); if (h.n) m.className = 'ma'; r.surroundContents(m);
    }
    seznam();
  }
  function seznam() {
    const s = vse(); $('#zvs').innerHTML = s.length ? `<h3>Zvýrazněná místa</h3><ul>${s.map(h => `<li><button type="button" class="citat" ${atrB(h.b)} data-jdi="${h.k}"${h.z < 0 ? ' disabled' : ''}>${esc(h.z < 0 ? h.c : zkrat(celek.slice(h.z, h.z + h.d)))}</button>${h.n ? `<p>${esc(h.n)}</p>` : ''}<button type="button" class="odeber" data-pryc="${h.k}">Odebrat</button></li>`).join('')}</ul>` : '';
    $$('[data-jdi]').forEach(b => b.onclick = () => { const m = $(`mark[data-k="${b.dataset.jdi}"]`, vy); if (!m) return; const d = m.closest('details'); if (d) d.open = true; m.scrollIntoView({ block: 'center' }); uprav(b.dataset.jdi); });
    $$('[data-pryc]').forEach(b => b.onclick = () => { odeber(b.dataset.pryc); ($('[data-pryc]') || $('#pz')).focus({ preventScroll: true }); });
  }
  const zkrat = t => (t = t.replace(/\s+/g, ' ').trim()).length > 220 ? t.slice(0, 220) + '…' : t;
  const odeber = k => { delete S.zv[k]; uloz(); zavri(); kresli(); rekni('Zvýraznění je zrušené'); };
  const zavri = () => { const byl = otevrene; pan.hidden = true; otevrene = ''; mam = null; if (byl) kresli(); };
  function postav(r) {  // nad výběr, a když tam není místo, pod něj; na mobilu drží u spodního okraje (styly)
    pan.hidden = false; const h = pan.offsetHeight, s = pan.offsetWidth, sir = document.documentElement.clientWidth, nad = r.top - h - 10 > 70;
    pan.style.top = scrollY + (nad ? r.top - h - 10 : r.bottom + 10) + 'px'; pan.style.left = Math.max(12, Math.min(sir - s - 12, r.left + r.width / 2 - s / 2)) + 'px';
  }
  function vyber() {  // co je právě označené, ořezané na výklad
    const s = getSelection(); if (!s.rangeCount || s.isCollapsed || !s.getRangeAt(0).intersectsNode(vy)) return null;
    const r = s.getRangeAt(0).cloneRange(); if (!vy.contains(r.startContainer)) r.setStart(vy, 0); if (!vy.contains(r.endContainer)) r.setEnd(vy, vy.childNodes.length);
    const pred = document.createRange(); pred.setStart(vy, 0); pred.setEnd(r.startContainer, r.startOffset);
    const t = r.toString(); let z = pred.toString().length + t.length - t.trimStart().length, k = z + Math.min(3000, t.trim().length); if (k - z < 2) return null;
    const pis = i => /[\p{L}\p{N}]/u.test(celek[i] || ''); while (pis(z - 1) && pis(z)) z--; while (pis(k - 1) && pis(k)) k++;  // na celá slova
    return { z, d: k - z, ram: r.getBoundingClientRect() };
  }
  function pridej({ z, d }) {  // překrývající se místa se spojí do jednoho
    if (Object.keys(S.zv).length >= 500) { rekni('Víc zvýraznění už se nevejde, nějaké starší odeber.'); return ''; }
    let k = z + d, n = ''; for (const h of vse()) if (h.z >= 0 && h.z < k && z < h.z + h.d) { z = Math.min(z, h.z); k = Math.max(k, h.z + h.d); n = [n, h.n].filter(Boolean).join('\n'); delete S.zv[h.k]; }
    const kl = `${o.id}:${Date.now().toString(36)}`; S.zv[kl] = { z, d: k - z, c: celek.slice(z, Math.min(k, z + 200)), n: n.slice(0, 600), ...(barva() !== 'zluta' && { b: barva() }), u: Date.now() }; uloz(); getSelection().removeAllRanges(); otevrene = ''; kresli(); rekni('Zvýrazněno'); return kl;
  }
  const delka = (uzel, i) => { const r = document.createRange(); r.setStart(vy, 0); r.setEnd(uzel, i); return r.toString().length; };
  function veta(e) {  // věta, na kterou se kliklo se zapnutým zvýrazňovačem
    const p = document.caretPositionFromPoint?.(e.clientX, e.clientY), r = p ? null : document.caretRangeFromPoint?.(e.clientX, e.clientY), uzel = p?.offsetNode || r?.startContainer, blok = e.target.closest('p,li,td,th,h2,h3,figcaption');
    if (!blok || !uzel || !blok.contains(uzel)) return null;
    const zac = delka(blok, 0), pod = $('ul,ol', blok), text = celek.slice(zac, pod ? delka(pod, 0) : zac + blok.textContent.length), i = Math.min(delka(uzel, p ? p.offset : r.startOffset) - zac, text.length - 1);
    let a = 0, b = text.length; if (window.Intl?.Segmenter) for (const s of new Intl.Segmenter('cs', { granularity: 'sentence' }).segment(text)) {
      b = s.index + s.segment.length; if (b < text.length && /(^|[\s(])(např|tzv|tj|resp|popř|příp|mj|tis|mil|mld|č|str|sv|odst|zák|Ing|prof|\d+)\.\s*$/.test(text.slice(a, b))) continue;
      if (i < b) break; a = b;
    }
    const c = text.slice(a, b), z = zac + a + c.length - c.trimStart().length; return c.trim().length > 1 ? { z, d: c.trim().length } : null;
  }
  const napoveda = t => { const n = $('#nasn'); n.textContent = t; clearTimeout(casN); casN = setTimeout(() => n.textContent = '', 5000); };
  const prepni = v => { pero = v; $('#pero').setAttribute('aria-pressed', v); vy.classList.toggle('pero', v); $('#pal').hidden = !v; napoveda(v ? 'Klepni na větu, nebo označ jen kus textu.' : ''); };
  const natri = () => { obarvi(nas, barva()); vy.style.setProperty('--kur', `url("data:image/svg+xml,${encodeURIComponent(KURZOR.replace('BARVA', HEX.test(barva()) ? barva() : KURB[barva()]))}") 5 21,text`); };
  $('#pal').innerHTML = paleta(barva(), 'Barva zvýrazňovače'); zapojPaletu($('#pal'), b => { S.v.zb = b; uloz(); natri(); }); natri();
  nas.onmousedown = e => { if (e.target.type !== 'color') e.preventDefault(); };  // výběr v textu zůstane
  $('#pero').onclick = () => { const v = vyber(); if (v) { pridej(v); zavri(); } else prepni(!pero); };
  $('#lis').onclick = () => { const v = vyber(), k = v && pridej(v); if (k) return uprav(k); prepni(false); $('.pozn').scrollIntoView({ block: 'center' }); $('#pz').focus({ preventScroll: true }); };
  function nabidka(v) {
    mam = v; otevrene = ''; pan.innerHTML = '<div class="rada"><button type="button" class="tl" id="zvy">Zvýraznit</button><button type="button" class="tl dva" id="zvp">Přidat poznámku</button></div>'; postav(v.ram);
    $('#zvy').onclick = () => { const m = mam; if (m) pridej(m); zavri(); }; $('#zvp').onclick = () => { const k = mam && pridej(mam); if (k) uprav(k); };
  }
  function uprav(k) {
    const h = S.zv[k], m = $(`mark[data-k="${k}"]`, vy); if (!h || !m) return; otevrene = k; mam = null;
    pan.innerHTML = `<label class="pole">Poznámka k místu<textarea id="zvn" maxlength="600"></textarea></label>${paleta(h.b || 'zluta', 'Barva zvýraznění')}<div class="rada"><button type="button" class="tl" id="zvh">Hotovo</button><button type="button" class="tl dva" id="zvo">Odebrat</button></div>`; postav(m.getBoundingClientRect());
    const n = $('#zvn'); n.value = h.n; n.oninput = () => { Object.assign(S.zv[k] ||= h, { n: n.value.trim() ? n.value : '', u: Date.now() }); uloz(); }; n.focus({ preventScroll: true });
    zapojPaletu(pan, b => { const x = S.zv[k] ||= h; if (b === 'zluta') delete x.b; else x.b = b; x.u = Date.now(); uloz(); $$(`mark[data-k="${k}"]`, vy).forEach(e => obarvi(e, b)); });
    $('#zvh').onclick = zavri; $('#zvo').onclick = () => odeber(k);
  }
  const zmena = () => { clearTimeout(cas); if (otevrene || mys) return; cas = setTimeout(() => { const v = vyber(); if (v && pero && typ === 'mouse') pridej(v); else if (v) nabidka(v); else if (!pan.contains(document.activeElement)) zavri(); }, 220); };
  const dolu = e => { typ = e.pointerType; if (nas.contains(e.target)) return; if (pan.contains(e.target)) { if (!/TEXTAREA|INPUT|LABEL/.test(e.target.tagName)) e.preventDefault(); return; } mys = e.pointerType === 'mouse'; if (otevrene && !e.target.closest('[data-jdi]')) zavri(); }, nahoru = () => { if (mys) { mys = false; zmena(); } };
  const esc2 = e => { if (e.key !== 'Escape') return; if (!pan.hidden) { getSelection().removeAllRanges(); zavri(); } else if (pero) prepni(false); };
  vy.addEventListener('click', e => { const m = e.target.closest('mark'); if (m && !e.target.closest('a') && getSelection().isCollapsed) { e.preventDefault(); uprav(m.dataset.k); } else if (!m && pero && e.detail < 2 && !e.target.closest('a,summary') && getSelection().isCollapsed) { const v = veta(e); if (v) pridej(v); } });
  const posl = [['selectionchange', zmena], ['pointerdown', dolu], ['pointerup', nahoru], ['keydown', esc2]]; posl.forEach(([u, f]) => document.addEventListener(u, f)); kresli();
  return { kresli, uklid: () => { clearTimeout(cas); clearTimeout(casN); posl.forEach(([u, f]) => document.removeEventListener(u, f)); pan.remove(); } };
}
const KURB = { zluta: '#ffd65c', zelena: '#8fdc9b', modra: '#8dc3ff', ruzova: '#ffa3c7' }, KURZOR = '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"><path d="m5 20 1-4L16 4l4 4L9 19z"/><path stroke="#222" stroke-width="1.4" fill="BARVA" d="m5 20 1-4L16 4l4 4L9 19z"/></svg>';
const $$h2 = h => [...h.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map(m => [m[1], m[2]]);
function zpameti(o) {
  const t = $('.text'), c = $('.cteni'); if (c.classList.contains('pamet')) return konec();
  const d = document.createElement('div'); d.className = 'zpameti'; let i = 0; c.classList.add('pamet'); $('#pam').textContent = 'Zobrazit text';
  const kresli = () => { d.innerHTML = `<h2>Mluv nahlas podle osnovy</h2><p>Text je schovaný. Když se zasekneš, odkryj si další bod.</p><ol>${o.osn.slice(0, i).map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="rada">${i < o.osn.length ? `<button class="tl" id="bod" type="button">Odkrýt ${i + 1}. bod z ${o.osn.length}</button>` : ''}<button class="tl dva" id="zp" type="button">Zobrazit text a porovnat</button></div>`;
    if ($('#bod', d)) $('#bod', d).onclick = () => { i++; kresli(); ($('#bod', d) || $('#zp', d)).focus(); }; $('#zp', d).onclick = konec; };
  function konec() { c.classList.remove('pamet'); $('.zpameti')?.remove(); $('#pam').textContent = 'Zkusit zpaměti'; $('#pam').focus({ preventScroll: true }); }
  t.prepend(d); kresli(); d.scrollIntoView({ block: 'center' }); $('#bod', d).focus({ preventScroll: true });
}

/* ---------- Moje poznámky (beta): všechno připsané a zvýrazněné na jednom místě ---------- */
const BLESK = '<svg class="iz" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.4 2.6 5.9 13.3h5.3l-1.6 8.1 8.5-10.8h-5.4z"/></svg>', KPROG = `<a class="siz" href="#/progress">${BLESK}progress</a>`, KPOZN = `<a class="siz" href="#/poznamky">${LISTEK.replace('<svg', '<svg class="iz"')}poznámky</a>`;
function vPoznamky() {
  const zv = {}; for (const [k, h] of Object.entries(S.zv)) (zv[k.split(':')[0]] ||= []).push({ ...h, k }); for (const i in zv) zv[i].sort((a, b) => a.z - b.z);
  const ot = D.ot.filter(o => S.pz[o.id] || zv[o.id]), np = ot.filter(o => S.pz[o.id]).length + Object.values(S.zv).filter(h => h.n).length, nz = Object.keys(S.zv).length;
  const kus = h => `<li><a class="citat" ${atrB(h.b)} href="${odkaz(OT[h.k.split(':')[0]])}/${h.k.split(':')[1]}">${esc(h.c.replace(/\s+/g, ' ').trim())}${h.d > h.c.length ? '…' : ''}</a>${h.n ? `<p>${esc(h.n)}</p>` : ''}</li>`;
  ukaz(`<div class="obal poznamky"><h1>Moje poznámky <span class="beta">beta</span></h1><p class="uvp">${ot.length ? `Máš tu ${np} ${sklon(np, 'poznámku', 'poznámky', 'poznámek')} a ${nz} ${sklon(nz, 'zvýrazněné místo', 'zvýrazněná místa', 'zvýrazněných míst')}. Klepnutím se dostaneš přímo do textu, kde je můžeš upravit nebo odebrat.${U.rt ? '' : ' ' + kamPoznamky()}` : 'Zatím tu nic není. Otevři si <a href="#/otazky">otázku</a>, zvýrazni v ní větu nebo si připiš poznámku a najdeš ji i tady.' + (U.rt ? '' : ' ' + kamPoznamky())}</p>
    ${OK.map(ok => { const v = ot.filter(o => o.o === ok); return v.length ? `<section class="okruh" data-o="${ok}"><header><h2>${D.okruhy[ok]}</h2><p>${pocet(v.length)}</p></header><div>${v.map(o => `<article><h3><a href="${odkaz(o)}">${cislo(o)}<span>${o.t}</span></a></h3>${S.pz[o.id] ? `<p class="moje">${esc(S.pz[o.id].trim())}</p>` : ''}${zv[o.id] ? `<ul>${zv[o.id].map(kus).join('')}</ul>` : ''}</article>`).join('')}</div></section>` : ''; }).join('')}</div>`, 'Moje poznámky'); obnov = vPoznamky;
}

/* ---------- společné volby ---------- */
const volbaOkruhu = vyb => `<fieldset><legend>Okruhy</legend><div class="volby">${OK.map(k => `<label data-o="${k}"><input type="checkbox" name="ok" value="${k}"${vyb.includes(k) ? ' checked' : ''}><span>${D.okruhy[k]}</span></label>`).join('')}</div></fieldset>`;
const volba = (jm, leg, pol, v) => `<fieldset><legend>${leg}</legend><div class="volby">${pol.map(([h, t]) => `<label><input type="radio" name="${jm}" value="${h}"${String(h) === String(v) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
const zvol = jm => $$(`input[name=${jm}]:checked`).map(i => i.value);

/* ---------- Procvičení: rozcestník ---------- */
const KRESBY = {
  karticky: '<svg viewBox="31 0 96 96" aria-hidden="true"><rect class="zadni" x="38" y="13" width="48" height="68" rx="5"/><g class="predni"><rect x="32" y="13" width="48" height="68" rx="5"/><path d="M50 39.5a6.4 6.4 0 1 1 9.4 5.7c-2.3 1.3-3.2 2.5-3.2 5.3M56.2 57.2v.4"/></g></svg>',
  kviz: '<svg viewBox="20 0 96 96" aria-hidden="true"><path class="slabe" d="M46 19h50M46 57.7h42M46 77h54"/><path d="M46 38.3h48"/><g class="slabe"><circle cx="28" cy="19" r="5.5"/><circle cx="28" cy="57.7" r="5.5"/><circle cx="28" cy="77" r="5.5"/></g><path class="fajfka" pathLength="1" d="M21.5 38.5l5 5 9-10.5"/></svg>',
  zkouska: `<svg class="cas" viewBox="16 0 320 320" aria-hidden="true">${Array.from({ length: 60 }, (_, i) => `<path${i % 5 ? ' class="slabe"' : ''} d="${ryska(i * 6, i % 5 ? 132 : 118, 142)}"/>`).join('')}<path class="rucicka" d="M160 160V66"/><circle cx="160" cy="160" r="5"/></svg>`
};
function vProcviceni() {
  const kOpak = kOpakovani(), kVid = Object.keys(S.k).length, chyb = D.kviz.filter(q => S.q[kid(q)] === 0).length, dobre = D.kviz.filter(q => S.q[kid(q)] === 1).length, z = Object.assign({ ok: moje(), prip: 15, mluv: 10 }, S.nast.z);
  const cvik = (id, nazev, popis, stav) => `<article class="cvik" data-c="${id}">${KRESBY[id]}<div><h2><a href="#/${id}">${nazev}</a></h2><p>${popis}</p><p class="stavc">${stav}</p></div></article>`;
  ukaz(`<div class="obal"><div class="uvod"><h1>Procvičení</h1><p>GL HF</p></div>
    <div class="cviky">${cvik('karticky', 'Kartičky', 'Otázky a pojmy. Řekni odpověď dřív, než kartičku otočíš. Co nevíš, vrátí se ještě dnes.', kOpak ? `<strong>K opakování ${sklon(kOpak, 'čeká', 'čekají', 'čeká')} ${tis(kOpak)} ${sklon(kOpak, 'kartička', 'kartičky', 'kartiček')}</strong>` : kVid ? 'Dnes už nemáš co opakovat, můžeš zkusit nové' : `Celkem ${tis(KARTY.length)} ${sklon(KARTY.length, 'kartička', 'kartičky', 'kartiček')}`)}
    ${cvik('kviz', 'Kvíz', 'Vybereš jednu odpověď a hned se dozvíš, proč je správně nebo kde je chyba.', chyb ? `<strong>K opravě ${sklon(chyb, 'zbývá', 'zbývají', 'zbývá')} ${pocet(chyb)}</strong>` : dobre ? `Správně máš ${dobre} z ${D.kviz.length}` : `Celkem ${pocet(D.kviz.length)}`)}
    ${cvik('zkouska', 'Zkouška nanečisto', 'Vylosuješ si otázky, připravíš se a odpovídáš nahlas na čas. Nakonec se zeptá komise.', S.z.length ? `Naposledy ${cz(S.z[0].d).replace(/ /g, '\u00a0')}` : `Zabere asi ${z.ok.length * (z.prip + z.mluv)} minut`)}</div></div>`, 'Procvičení');
  obnov = vProcviceni;
}
const ZPET = '<p class="cesta"><a href="#/procviceni">← Procvičení</a></p>', NAPROC = '<a class="tl dva" href="#/procviceni">Zpět na procvičení</a>';

/* ---------- Kartičky ---------- */
const INTERVAL = [0, 2, 5, 10, 20, 30];
const KARTY = D.ot.flatMap(o => [...o.kom.map((k, i) => ({ id: `${o.id}k${i}`, o, typ: 'kom', p: k.q, v: k.a, c: '' })), ...o.poj.map(k => ({ id: `${o.id}p:${k.p}`, o, typ: 'poj', p: esc(k.p), v: k.v, c: k.c })), ...o.kar.map(k => ({ id: `${o.id}p:${k.p}`, o, typ: k.q ? 'kom' : 'poj', p: esc(k.p), v: k.v, c: '' }))]);
const kOpakovani = () => { const dnes = den(); return KARTY.filter(k => S.k[k.id] && S.k[k.id].d <= dnes).length; };
function vKarticky(id) {
  const o = OT[id], n = Object.assign({ ok: moje(), typ: 'kom', jen: 'vse', poc: 20 }, S.nast.k), dnes = den();
  const kOpak = kOpakovani();
  if (o) return karty(mich(KARTY.filter(k => k.o === o && k.typ === 'kom')).concat(mich(KARTY.filter(k => k.o === o && k.typ === 'poj'))), odkaz(o));
  ukaz(`<div class="obal uzky">${ZPET}<h1>Kartičky</h1><p style="margin:12px 0 26px">Na kartičce je otázka nebo pojem. Řekni odpověď dřív, než ji otočíš. Co nevíš, vrátí se ještě dnes, co víš, přijde za pár dní znovu.${kOpak ? ` <strong>K opakování ${sklon(kOpak, 'čeká', 'čekají', 'čeká')} ${kOpak} ${sklon(kOpak, 'kartička', 'kartičky', 'kartiček')}.</strong>` : ''}</p>
    ${volbaOkruhu(n.ok)}${volba('typ', 'Co zkoušet', [['kom', 'Otázky'], ['poj', 'Pojmy'], ['oboje', 'Obojí']], n.typ)}${volba('jen', 'Ze kterých otázek', [['vse', 'Ze všech'], ['ucim', 'Jen z těch, které mám označené'], ['slabe', 'Jen neumím a opakovat']], n.jen)}${volba('poc', 'Kolik kartiček', [[10, 10], [20, 20], [40, 40]], n.poc)}
    <button class="tl" id="start" type="button">Začít</button> <p id="chyb" role="alert" style="margin-top:14px"></p></div>`, 'Kartičky');
  $('#start').onclick = () => {
    const ok = zvol('ok'), typ = zvol('typ')[0], jen = zvol('jen')[0], poc = +zvol('poc')[0]; S.nast.k = { ok, typ, jen, poc }; uloz();
    const vse = KARTY.filter(k => ok.includes(k.o.o) && (typ === 'oboje' || k.typ === typ) && (jen === 'vse' || (jen === 'ucim' ? st(k.o.id) : [1, 2].includes(st(k.o.id)))));
    const zral = mich(vse.filter(k => S.k[k.id] && S.k[k.id].d <= dnes)), nove = mich(vse.filter(k => !S.k[k.id])), bal = [...zral, ...nove].slice(0, poc);
    if (!bal.length) return $('#chyb').textContent = !ok.length ? 'Vyber aspoň jeden okruh.' : vse.length ? 'Tyhle kartičky už máš pro dnešek hotové. Přidej jiný okruh, nebo se vrať zítra.' : 'Takové otázky zatím nemáš označené. Otevři si otázku a označ ji.';
    karty(bal, '#/karticky');
  };
}
function karty(bal, zpet) {
  let i = 0, ot = false; const vys = { 1: 0, 2: 0, 3: 0 }, puvodne = bal.length, videt = new Set();
  const kresli = () => {
    if (i >= bal.length) {
      ukaz(`<div class="obal uzky"><h1>Hotovo</h1><p style="margin:14px 0 22px">Máš za sebou ${puvodne} ${sklon(puvodne, 'kartičku', 'kartičky', 'kartiček')}. Na první pokus: vím ${vys[3]}, napůl ${vys[2]}, nevím ${vys[1]}.</p><div class="rada"><button class="tl" id="zn" type="button">${zpet === '#/karticky' ? 'Další kartičky' : 'Zpět k otázce'}</button>${zpet === '#/karticky' ? NAPROC : ''}<a class="tl dva" href="#/progress">Progress</a></div></div>`, 'Kartičky');
      $('#zn').onclick = () => { location.hash === zpet || zpet !== '#/karticky' ? (location.hash = zpet, zpet === '#/karticky' && vKarticky()) : location.hash = zpet; }; $('#zn').focus(); return;
    }
    const k = bal[i];
    ukaz(`<div class="obal uzky"><div class="rada" style="justify-content:space-between;margin-bottom:12px"><span class="maly">${i + 1} z ${bal.length}</span><a class="maly" href="${zpet}" id="kon">Ukončit</a></div><div class="postup" style="--n:${bal.length}"><i style="width:${i / bal.length * 100}%"></i></div>
      <div class="karta" data-o="${k.o.o}"><div class="odkud">${D.okruhy[k.o.o]}, ${k.o.n}. otázka${k.c ? ': ' + esc(k.c) : ''}</div><div class="co" id="co" tabindex="-1">${k.p}</div>${ot ? `<div class="odp">${k.typ === 'poj' ? k.v[0].toUpperCase() + k.v.slice(1) : k.v}</div>` : ''}</div>
      ${ot ? `<div class="trojka"><button class="tl dva" data-h="1" type="button">Nevím <small>znovu dnes</small></button><button class="tl dva" data-h="2" type="button">Napůl <small>zítra</small></button><button class="tl" data-h="3" type="button">Vím <small>za ${INTERVAL[Math.min(5, (S.k[k.id]?.b || 0) + 1)] || 1} ${sklon(INTERVAL[Math.min(5, (S.k[k.id]?.b || 0) + 1)], 'den', 'dny', 'dní')}</small></button></div><p class="maly" style="margin-top:14px"><a href="${odkaz(k.o)}">Přečíst celou otázku</a></p>` : `<button class="tl" id="oto" type="button" style="width:100%">Ukázat odpověď <kbd>mezerník</kbd></button>`}</div>`, 'Kartičky');
    const hod = h => {
      const b = S.k[k.id]?.b || 0, nb = h === 3 ? Math.min(5, b + 1) : h === 2 ? Math.max(1, b - 1) : 0;
      S.k[k.id] = { b: nb, d: zaDni(h === 1 ? 0 : h === 2 ? 1 : INTERVAL[nb]), ...((h === 3 || S.k[k.id]?.v) && { v: 1 }) }; uloz();
      if (!videt.has(k.id)) { vys[h]++; videt.add(k.id); } if (h === 1) bal.push(k); i++; ot = false; kresli();
    };
    const otoc = () => { ot = true; kresli(); $('[data-h="3"]').focus({ preventScroll: true }); };
    if (ot) $$('[data-h]').forEach(b => b.onclick = () => hod(+b.dataset.h)); else { $('#oto').onclick = otoc; $('#co').focus({ preventScroll: true }); }
    $('#kon').onclick = e => { if (location.hash === zpet) { e.preventDefault(); vKarticky(); } };
    klavesy = e => { if (!ot && (e.key === ' ' || e.key === 'Enter') && e.target.tagName !== 'A') { e.preventDefault(); otoc(); } else if (ot && '123'.includes(e.key)) hod(+e.key); };
  };
  if (!bal.length) return vNic(); kresli();
}

/* ---------- Kvíz ---------- */
function vKviz() {
  const n = Object.assign({ ok: moje(), poc: 10, jen: 'vse' }, S.nast.q);
  if (!D.kviz.length) return ukaz(`<div class="obal uzky">${ZPET}<h1>Kvíz</h1><p class="prazdno" style="margin-top:20px">Kvízové otázky se teprve připravují. Zatím zkus <a href="#/karticky">kartičky</a>.</p></div>`, 'Kvíz');
  ukaz(`<div class="obal uzky">${ZPET}<h1>Kvíz</h1><p style="margin:12px 0 26px">Jedna odpověď je správně. Po každé uvidíš proč, i když se trefíš.</p>${volbaOkruhu(n.ok)}${volba('jen', 'Které otázky', [['vse', 'Všechny'], ['chyby', 'Jen ty, kde byla minule chyba'], ['nove', 'Jen nové']], n.jen)}${volba('poc', 'Kolik otázek', [[5, 5], [10, 10], [20, 20]], n.poc)}<button class="tl" id="start" type="button">Začít</button><p id="chyb" role="alert" style="margin-top:14px"></p></div>`, 'Kvíz');
  $('#start').onclick = () => {
    const ok = zvol('ok'), poc = +zvol('poc')[0], jen = zvol('jen')[0]; S.nast.q = { ok, poc, jen }; uloz();
    const bal = mich(D.kviz.filter(q => ok.includes(q.o) && (jen === 'vse' || (jen === 'nove' ? S.q[kid(q)] === undefined : S.q[kid(q)] === 0)))).slice(0, poc);
    if (!bal.length) return $('#chyb').textContent = !ok.length ? 'Vyber aspoň jeden okruh.' : jen === 'chyby' ? 'Žádné chyby k opravě nemáš.' : 'Nové otázky už došly. Zvol Všechny.';
    kviz(bal);
  };
}
const kid = q => `${q.o}-${q.n}:${q.q.length}${q.q.slice(0, 24)}`;
function kviz(bal) {
  let i = 0; const zle = [];
  const kresli = () => {
    if (i >= bal.length) {
      const d = bal.length - zle.length; if (d >= 20 && !zle.length && ziskej('slon')) uloz();
      ukaz(`<div class="obal uzky"><h1>${d} z ${bal.length} správně</h1>${zle.length ? `<p style="margin:14px 0 8px">K těmhle otázkám se vrať:</p><ul class="check">${zle.map(q => `<li data-o="${q.o}"><a href="#/otazka/${q.o}/${q.n}" style="display:flex;gap:12px;padding:10px 0;align-items:center">${cislo(OT[`${q.o}-${q.n}`])}<span>${q.q}</span></a></li>`).join('')}</ul>` : '<p style="margin:14px 0">Bez chyby! Zkus jiný okruh nebo víc otázek.</p>'}<div class="rada" style="margin-top:24px"><button class="tl" id="zn" type="button">Další kvíz</button>${NAPROC}</div></div>`, 'Kvíz');
      $('#zn').onclick = vKviz; $('#zn').focus(); return;
    }
    const q = bal[i], por = mich(q.m.map((_, x) => x)); let hot = false;
    ukaz(`<div class="obal uzky" data-o="${q.o}"><div class="rada" style="justify-content:space-between;margin-bottom:12px"><span class="maly">${i + 1} z ${bal.length}</span><button class="tichy" id="kon" type="button">Ukončit</button></div><div class="postup" style="--n:${bal.length};--b:var(--ct)"><i style="width:${i / bal.length * 100}%"></i></div>
      <p class="maly" style="margin:22px 0 8px">${D.okruhy[q.o]}, ${q.n}. otázka</p><h1 style="font-size:clamp(23px,3.2vw,31px)" id="qq" tabindex="-1">${q.q}</h1><div class="moz">${por.map((x, j) => `<button type="button" data-x="${x}"><span>${'abcd'[j]})</span><span>${q.m[x]}</span></button>`).join('')}</div><div id="vysv" aria-live="polite"></div></div>`, 'Kvíz');
    const odp = b => {
      if (hot || !b) return; hot = true; const x = +b.dataset.x, d = x === q.s; S.q[kid(q)] = d ? 1 : 0; uloz(); if (!d) zle.push(q);
      $$('.moz button').forEach(c => { c.disabled = true; if (+c.dataset.x === q.s) c.classList.add('dobre'); else if (c === b) c.classList.add('zle'); });
      $('#vysv').innerHTML = `<div class="box poznamka"><p><strong>${d ? 'Správně.' : 'Chyba.'}</strong> ${q.v}</p><p class="maly"><a href="#/otazka/${q.o}/${q.n}">Přečíst v otázce ${q.n}</a></p></div><button class="tl" id="dal" type="button">${i + 1 < bal.length ? 'Další otázka' : 'Výsledek'}</button>`;
      $('#dal').onclick = () => { i++; kresli(); }; $('#dal').focus();
    };
    $$('.moz button').forEach(b => b.onclick = () => odp(b)); $('#kon').onclick = vKviz; $('#qq').focus({ preventScroll: true });
    klavesy = e => { const j = 'abcd'.indexOf(e.key.toLowerCase()), m = '1234'.indexOf(e.key); if (e.key && (j >= 0 || m >= 0)) odp($$('.moz button')[j >= 0 ? j : m]); };
  };
  kresli();
}

/* ---------- Zkouška nanečisto ---------- */
function vZkouska() {
  const n = Object.assign({ ok: moje(), prip: 15, mluv: 10, jen: 'vse' }, S.nast.z);
  ukaz(`<div class="obal uzky">${ZPET}<h1>Zkouška nanečisto</h1><p style="margin:12px 0 26px">Vylosuješ si z každého okruhu 1 otázku, na kterou máš možnost se připravit, odpovědět nahlas a příp. si projít potenciální dotazy komise.</p>
    ${volbaOkruhu(n.ok)}${volba('jen', 'Z čeho losovat', [['vse', 'Ze všech otázek'], ['ucim', 'Jen z těch, které mám označené']], n.jen)}
    <div class="rada" style="align-items:end;gap:20px;margin-bottom:8px"><label class="pole">Příprava v minutách<input type="number" id="prip" min="1" max="60" value="${n.prip}" style="width:150px"></label><label class="pole">Odpověď v minutách<input type="number" id="mluv" min="1" max="60" value="${n.mluv}" style="width:150px"></label></div><p class="maly" style="margin-bottom:24px">Časy si nastav podle pokynů, které dostaneš od školy.</p><div class="rada"><button class="tl" id="start" type="button">Losovat otázky</button><button class="tl dva" id="stes" type="button">Zkusit své štěstí</button></div><p class="maly" style="margin-top:12px">Losování vybere otázky za tebe. U štěstí leží všechny otázky zamíchané rubem nahoru a z každého okruhu si jednu otočíš.</p><p id="chyb" role="alert" style="margin-top:14px"></p></div>`, 'Zkouška nanečisto');
  const priprav = dal => () => {
    const ok = zvol('ok'), jen = zvol('jen')[0], min = id => Math.min(60, Math.max(1, Math.round(+$(id).value) || 1)), prip = min('#prip'), mluv = min('#mluv');
    const sk = ok.map(k => mich(D.ot.filter(o => o.o === k && (jen === 'vse' || st(o.id)))));
    if (!ok.length) return $('#chyb').textContent = 'Vyber aspoň jeden okruh.';
    if (sk.some(x => !x.length)) return $('#chyb').textContent = 'V některém okruhu zatím nemáš označenou žádnou otázku. Zvol „Ze všech otázek“.';
    S.nast.z = { ok, prip, mluv, jen }; uloz(); dal(sk, { prip, mluv, i: 0, vys: [] });
  };
  $('#start').onclick = priprav((sk, z) => losovani({ ...z, los: sk.map(x => x[0]) })); $('#stes').onclick = priprav((sk, z) => stesti(sk, z));
}
function stesti(sk, z) {  // kartičky rubem nahoru, z každého okruhu se otočí jedna a zvětší se
  const klid = matchMedia('(prefers-reduced-motion:reduce)').matches; z.los = sk.map(() => null);
  ukaz(`<div class="obal"><h1>Zkusit své štěstí</h1><p style="margin:12px 0 30px;max-width:60ch">${sk.length > 1 ? 'Z každého okruhu si otoč jednu kartičku.' : 'Otoč si jednu kartičku.'} Co pod ní najdeš, na to budeš odpovídat. Druhý pokus není, u komise taky ne.</p>
    ${sk.map((kar, i) => `<section class="pexeso" data-o="${kar[0].o}"><h2>${D.okruhy[kar[0].o]}</h2><div class="rub">${kar.map((_, j) => `<button type="button" class="pex" data-i="${i}" data-j="${j}" aria-label="${D.okruhy[kar[0].o]}, ${j + 1}. kartička z ${kar.length}"><span><i class="cis" data-s="0"></i></span></button>`).join('')}</div><p class="vyt" id="vyt${i}">Zatím neotočeno</p></section>`).join('')}
    <div class="rada"><button class="tl" id="zac" type="button" disabled>Začít první přípravu</button><button class="tl dva" id="zpet" type="button">Zpět na nastavení</button></div>
    <dialog class="velka" id="vel" aria-labelledby="velt"></dialog></div>`, 'Zkusit své štěstí');
  $('#zpet').onclick = vZkouska; $('#zac').onclick = () => { z.pozn = ''; faze(z, 0); };
  $$('.pex').forEach(b => b.onclick = () => {
    const i = +b.dataset.i, o = sk[i][+b.dataset.j], v = $('#vel'); if (z.los[i]) return; z.los[i] = o;
    v.dataset.o = o.o; v.innerHTML = `<div class="kar3"><div class="lic"><span class="odkud">${D.okruhy[o.o]}</span><b>${o.n}</b><h2 id="velt">${o.t}</h2><p>${esc(o.to)}</p><button class="tl" type="button" id="beru">Beru ji</button></div><div class="zada" aria-hidden="true"><i class="cis" data-s="0"></i></div></div>`;
    v.showModal(); const k = $('.kar3', v), m = b.getBoundingClientRect(), c = k.getBoundingClientRect();
    const zacatek = { transform: `translate(${m.left + m.width / 2 - c.left - c.width / 2}px,${m.top + m.height / 2 - c.top - c.height / 2}px) scale(${m.width / c.width},${m.height / c.height}) rotateY(180deg)` }, cil = { transform: 'none' };
    b.classList.add('pryc'); if (!klid) k.animate([zacatek, cil], { duration: 750, easing: 'cubic-bezier(.3,.8,.3,1)' }); $('#beru').focus();
    let zavreno = false; const zavri = () => {
      if (zavreno) return; zavreno = true; v.close(); b.classList.remove('pryc'); b.classList.add('ma'); b.innerHTML = `<span>${o.n}</span>`; $$(`.pex[data-i="${i}"]`).forEach(x => x.disabled = true);
      $('#vyt' + i).innerHTML = `<strong>${o.n}. ${o.t}</strong>`; const dal = z.los.indexOf(null); if (dal < 0) $('#zac').disabled = false; (dal < 0 ? $('#zac') : $(`.pex[data-i="${dal}"]`)).focus();
    };
    $('#beru').onclick = () => { if (klid) return zavri(); k.animate([cil, { ...zacatek, transform: zacatek.transform.replace('rotateY(180deg)', ''), opacity: .3 }], { duration: 320, easing: 'ease-in' }).onfinish = zavri; };
    v.oncancel = e => { e.preventDefault(); $('#beru').click(); };
  });
}
function losovani(z) {
  ukaz(`<div class="obal"><h1 style="margin-bottom:22px">Tvoje otázky</h1><div class="listky" style="grid-template-columns:repeat(${z.los.length},minmax(0,${z.los.length < 3 ? '340px' : '1fr'}))">${z.los.map(o => `<div class="listek" data-o="${o.o}"><span>${D.okruhy[o.o]}</span><b>${o.n}</b><span>${o.t}</span></div>`).join('')}</div>
    <div class="rada"><button class="tl" id="zac" type="button">Začít první přípravu</button><button class="tl dva" id="zn" type="button">Losovat znovu</button></div></div>`, 'Zkouška nanečisto');
  $('#zac').onclick = () => { z.pozn = ''; faze(z, 0); }; $('#zn').onclick = vZkouska; $('#zac').focus();
}
const STOPKY = `<svg class="stopky" viewBox="0 0 320 320" aria-hidden="true">${Array.from({ length: 60 }, (_, i) => `<path d="${ryska(i * 6, i % 5 ? 143 : 134, 154)}"/>`).join('')}</svg>`;
function hodiny(min, el, hotovo) {  // číslo a kolem něj 60 čárek, které s časem ubývají
  const kon = Date.now() + min * 6e4, car = $$('.stopky path'); let ohl = false, bylo = -1;
  const tik = () => {
    const s = Math.round((kon - Date.now()) / 1000), a = Math.abs(s), n = Math.max(0, Math.ceil(s / min)); el.textContent = (s < 0 ? '−' : '') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0');
    if (n !== bylo) { bylo = n; car.forEach((c, i) => c.classList.toggle('pryc', i >= n)); }
    if (s <= 0 && !ohl) { ohl = true; el.classList.add('konec'); rekni(hotovo); }
  };
  tik(); const t = setInterval(tik, 500); return () => clearInterval(t);
}
function faze(z, f) {
  const o = z.los[z.i], kr = ['Příprava', 'Odpověď', 'Komise a hodnocení'];
  const hl = `<div class="pas"><div class="obal"><p class="cesta"><span class="barva">${D.okruhy[o.o]}, ${o.n}. otázka</span> (${z.i + 1} z ${z.los.length})</p><h1 id="zh" tabindex="-1">${o.t}</h1><p class="zneni">${esc(o.to)}</p></div></div>`;
  const kroky = `<ol class="kroky">${kr.map((k, j) => `<li${j === f ? ' aria-current="step"' : ''}>${j + 1}. ${k}</li>`).join('')}</ol>`;
  if (f < 2) {
    ukaz(`<div data-o="${o.o}">${hl}<div class="obal">${kroky}<div class="dva-sl"><div><div class="ciselnik">${STOPKY}<div class="hodiny" id="cas" role="timer"></div></div><p style="margin:14px 0 20px">${f ? 'Mluv nahlas a nepřerušuj se. Začni definicí, pak jdi po bodech zadání a ke každému řekni příklad.' : 'Napiš si jen body, ne celé věty. K dispozici máš zadání, nic víc.'}</p><button class="tl" id="dal" type="button">${f ? 'Mám domluveno' : 'Připraveno, začít mluvit'}</button></div>
      <div><label class="pole" for="poz">Poznámky k odpovědi</label><textarea id="poz" style="min-height:240px;margin-top:6px"></textarea></div></div></div></div>`, kr[f]);
    const poz = $('#poz'); poz.value = z.pozn; poz.oninput = () => z.pozn = poz.value; const stop = hodiny(f ? z.mluv : z.prip, $('#cas'), 'Čas vypršel'); uklid = stop;
    $('#dal').onclick = () => faze(z, f + 1);
  } else {
    ukaz(`<div data-o="${o.o}">${hl}<div class="obal">${kroky}<div class="dva-sl"><div><h2 style="margin-bottom:8px">Co zaznělo?</h2><p class="maly">Odškrtni jen to, co opravdu zaznělo.</p><ul class="check">${o.osn.map((x, j) => `<li><label><input type="checkbox" class="bod" id="b${j}"><span>${esc(x)}</span></label></li>`).join('')}</ul></div>
      <div class="kom"><h2 style="margin-bottom:8px">Komise se ptá</h2><p class="maly">Nejdřív odpověz, potom otevři.</p>${o.kom.map(k => `<details><summary>${k.q}</summary><p>${k.a}</p></details>`).join('')}</div></div>
      <section class="cast"><h2>Na jakou známku to bylo?</h2><div class="rada">${[['1', 'A až B'], ['2', 'C až D'], ['3', 'E'], ['4', 'F']].map(([v, t]) => `<button class="tl dva" type="button" data-z="${v}">${t}</button>`).join('')}</div><p class="maly" style="margin-top:12px">Podle známky se otázka sama označí jako umím, opakovat, nebo neumím. <a href="${odkaz(o)}" target="_blank">Otevřít celou otázku vedle</a></p></section></div></div>`, kr[2]);
    $$('[data-z]').forEach(b => b.onclick = () => {
      const zn = +b.dataset.z, body = $$('.bod:checked').length; z.vys.push({ id: o.id, zn, b: body, c: o.osn.length });
      S.s[o.id] = { v: zn === 1 ? 3 : zn === 4 ? 1 : 2, d: den() }; uloz(); z.i++; z.pozn = '';
      if (z.i < z.los.length) faze(z, 0); else { S.z.unshift({ d: den(), v: z.vys }); S.z = S.z.slice(0, 50); uloz(); vysledek(z.vys); }
    });
  }
  ticho = true; window.scrollTo(0, 0); $('#zh').focus({ preventScroll: true });
}
const ZN = ['', 'A až B', 'C až D', 'E', 'F'];
const radekVys = v => { const o = OT[v.id]; return o ? `<li data-o="${o.o}"><a href="${odkaz(o)}" style="display:grid;grid-template-columns:60px minmax(0,1fr) auto;gap:12px;padding:10px 0;align-items:center;border-bottom:1px solid var(--line);text-decoration:none">${cislo(o)}<span>${o.t}<span class="nalez">Z osnovy zaznělo ${v.b | 0} z ${v.c | 0} bodů</span></span><strong>${ZN[v.zn] || ''}</strong></a></li>` : ''; };
function vysledek(vys) {
  const nej = [...vys].sort((a, b) => a.b / a.c - b.b / b.c)[0];
  ukaz(`<div class="obal uzky"><h1>Máš to za sebou</h1><p style="margin:14px 0 20px">Nejvíc bodů osnovy vypadlo u otázky <a href="${odkaz(OT[nej.id])}">${OT[nej.id].t}</a>. Přečti si ji ještě dnes, dokud si pamatuješ, kde to drhlo.</p><ul class="check">${vys.map(radekVys).join('')}</ul><div class="rada" style="margin-top:26px"><a class="tl" href="#/progress">Zobrazit progress</a><button class="tl dva" id="zn" type="button">Další zkouška</button>${NAPROC}</div></div>`, 'Výsledek'); $('#zn').onclick = vZkouska;
}

/* ---------- Progress ---------- */
function vPokrok() {
  const p = plan(), n = v => D.ot.filter(o => st(o.id) === v).length, sr = streak();
  ukaz(`<div class="obal"><h1>${n(3) ? `Umíš ${n(3)} z 85 otázek` : 'Zatím nemáš žádnou otázku označenou jako umím'}</h1>
    ${uklada ? '' : '<p class="chyba">Prohlížeč ukládání nepovolil, nejspíš kvůli anonymnímu oknu. Progress po zavření zmizí.</p>'}
    <section class="str"><div><div class="dvoj"><div><h2>Streak</h2><div class="velke">${dnu(sr.n)}</div></div><div><h2>Rekord</h2><div class="velke">${dnu(sr.nej)}</div></div></div><p>${!sr.n ? 'Přibude každý den, kdy aplikaci otevřeš.' : sr.ma ? 'Dnešek už máš. Zítra stačí aplikaci zase otevřít.' : 'Dnešek se právě počítá.'}</p></div><div><h3>Posledních 12 týdnů</h3>${kalendar()}</div></section>
    <div class="prehled">${OK.map(k => { const v = D.ot.filter(o => o.o === k), u = v.filter(o => st(o.id) === 3).length; return `<div data-o="${k}"><div class="velke">${u} / ${v.length}</div><h3 style="margin-top:6px">${D.okruhy[k]}</h3><div class="mapa">${v.map(o => `<a href="${odkaz(o)}" title="${esc(o.t)}" aria-label="${o.n}. ${esc(o.t)}${STAV[st(o.id)] ? ', ' + STAV[st(o.id)] : ''}">${cislo(o)}</a>`).join('')}</div></div>`; }).join('')}</div>
    <div class="vysv" aria-hidden="true">${LEG}</div>
    ${vitrina()}
    <section class="cast"><h2>Plán do zkoušky</h2>${p.zb < 0 ? '<p>Termín už je za námi. Pokud tě ještě něco čeká, nastav si nový.' : p.zb === 0 ? '<p>Státnice jsou dnes. Nové věci už se neuč, projdi si jen shrnutí.' : `<p>${sklon(p.zb, 'Zbývá', 'Zbývají', 'Zbývá')} ${dnu(p.zb)} a ${p.zbyva ? `${pocet(p.zbyva)} na procvičení. Do státnic to vychází akorát na ${pocet(p.naDen).replace(/^1 otázka/, '1 otázku')} denně.` : 'všechny otázky už umíš.'} Poslední dny před státnicemi je zdravé si ještě nechat čas na opakování a zkoušku nanečisto, obojí najdeš v sekci <a href="#/procviceni">Procvičení</a>.`} Termín máš orientačně nastavený na ${cz(S.dt).replace(/ /g, '\u00a0')} – změníš ho na úvodní stránce.</p></section>
    <section class="cast"><h2>${U.rt ? 'Progress na jiném zařízení' : 'Přenést progress do dalšího zařízení'}</h2><p>${U.rt ? 'Progress se ti ukládá k <a href="#/ucet">účtu</a>. Na druhém zařízení se stačí přihlásit stejným účtem a všechno se načte samo. Soubor se hodí jen jako záloha.' : 'Bez přihlášení je progress uložený jen v tomto prohlížeči. Nejjednodušší je <a href="#/ucet">přihlásit se</a> na obou zařízeních, pak už se přenáší sám. Bez účtu si ho můžeš stáhnout do souboru a na druhém zařízení ho nahrát.'}</p><div class="rada"><button class="tl dva" id="exp" type="button">${U.rt ? 'Stáhnout zálohu' : 'Stáhnout progress'}</button><button class="tl dva" id="impb" type="button">Nahrát ze souboru</button><input type="file" id="imp" accept="application/json,.json" hidden><button class="tl dva" id="smaz" type="button">Smazat vše</button></div><p id="zpr" role="status" style="margin-top:12px"></p></section></div>`, 'Progress');
  obnov = vPokrok; ozivOdznaky($('#ach')); if (nove.size) { const c = $$('#ach .nov canvas'); setTimeout(() => window.Odznaky?.odlesk(c), 900); nove.clear(); zapisNove(); lista(); }
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `szz-progress-${den()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); $('#zpr').textContent = 'Soubor je ve stažených.'; };
  $('#impb').onclick = () => $('#imp').click();
  $('#imp').onchange = async e => {
    try { const x = JSON.parse(await e.target.files[0].text()); if (!x || typeof x.s !== 'object') throw 0; S = vycisti(x); uloz(); vzhled(); vPokrok(); $('#zpr').textContent = 'Progress je nahraný.'; }
    catch (_) { $('#zpr').textContent = 'Tenhle soubor nejde přečíst. Vyber soubor szz-progress stažený z této aplikace.'; }
  };
  $('#smaz').onclick = () => { if ($('#smaz').dataset.j) { delete S.v.ach; S = Object.assign(PRAZDNY(), { v: S.v, tema: S.tema, dt: S.dt }); zapomenNove(); S.a[den()] = 1; uloz(); vPokrok(); $('#zpr').textContent = 'Progress je smazaný.'; } else { $('#smaz').dataset.j = 1; $('#smaz').textContent = 'Opravdu smazat vše?'; $('#zpr').textContent = 'Smažou se označené otázky, kartičky, streak, achievementy, poznámky, zvýraznění i výsledky' + (U.rt ? ', tady i v účtu' : '') + '. Vrátit to nejde.'; } };
}
function vycisti(x) {  // z nahraného souboru nebo z účtu převezme jen známé hodnoty
  const c = PRAZDNY(), dat = d => /^\d{4}-\d\d-\d\d$/.test(d) ? d : '';
  for (const [k, v] of Object.entries(x.s || {})) if (OT[k] && [1, 2, 3].includes(v?.v)) c.s[k] = { v: v.v, d: dat(v.d) || den() };
  for (const [k, v] of Object.entries(x.k || {})) if (/^\w+-\d+(k\d+|p:.+)$/.test(k) && OT[k.split(/[kp](?=\d|:)/)[0]] && dat(v?.d)) c.k[k] = { b: Math.min(5, Math.max(0, v.b | 0)), d: v.d, ...(v.v === 1 && { v: 1 }) };
  for (const [k, v] of Object.entries(x.q || {})) if (v === 0 || v === 1) c.q[k] = v;
  for (const [k, v] of Object.entries(x.pz || {})) if (OT[k] && typeof v === 'string' && v.trim()) c.pz[k] = v.slice(0, 12000);
  for (const k of Object.keys(dnyUceni(x)).filter(dat).sort().slice(-800)) c.a[k] = 1;
  for (const [k, h] of Object.entries(x.zv || {}).slice(0, 500)) if (/^\w+-\d+:[a-z0-9]{1,12}$/.test(k) && OT[k.split(':')[0]] && h?.z >= 0 && h.d > 0 && typeof h.c === 'string' && h.c) c.zv[k] = { z: h.z | 0, d: Math.min(9000, h.d | 0), c: h.c.slice(0, 200), n: typeof h.n === 'string' ? h.n.slice(0, 600) : '', ...(jeBarva(h.b) && h.b !== 'zluta' && { b: h.b }), u: +h.u || 0 };
  c.z = (Array.isArray(x.z) ? x.z : []).filter(z => dat(z?.d) && Array.isArray(z.v)).map(z => ({ d: z.d, v: z.v.filter(v => OT[v?.id]).map(v => ({ id: v.id, zn: v.zn | 0, b: v.b | 0, c: v.c | 0 })) })).slice(0, 50);
  c.dt = dat(x.dt) || TERMIN; for (const k in VOLBY) if (VOLBY[k].includes(x.v?.[k])) c.v[k] = x.v[k];
  const ac = uspechy(x); for (const { id } of ACH) if (dat(ac[id])) c.ac[id] = ac[id];
  if (jeBarva(x.v?.zb)) c.v.zb = x.v.zb; if (HEX.test(x.v?.zbv)) c.v.zbv = x.v.zbv;
  if (Array.isArray(x.v?.okr)) c.v.okr = OK.filter(k => x.v.okr.includes(k));
  for (const k of ['k', 'q', 'z']) { const v = x.nast?.[k], t = c.nast[k] = {}; if (!v || typeof v !== 'object') { delete c.nast[k]; continue; } if (Array.isArray(v.ok)) t.ok = OK.filter(o => v.ok.includes(o)); for (const h of ['typ', 'jen']) if (/^[a-z]{1,10}$/.test(v[h])) t[h] = v[h]; for (const h of ['poc', 'prip', 'mluv']) if (v[h] > 0) t[h] = Math.min(60, v[h] | 0); }
  if (['light', 'dark'].includes(x.tema)) c.tema = x.tema; return c;
}

/* ---------- účet a synchronizace (Supabase, klíč je určený pro veřejnou stránku, data chrání pravidla v databázi) ---------- */
const SB = { url: 'https://dbjyekiqkozpnbzfnvtv.supabase.co', klic: 'sb_publishable_H5pGHDbG56KGBS2gIjT5Eg_RUD1cN71', google: '821781226592-bb3kdtm5u7s4ge1ibgj13mr1vuki6489.apps.googleusercontent.com' };
/* U: uid, email, at + exp + rt = přihlášení, b = stav při poslední synchronizaci, cas = kdy proběhla */
const UK = 'szz2027-ucet', nactiU = () => { try { return JSON.parse(localStorage.getItem(UK)) || {}; } catch (e) { return {}; } };
const zapisU = () => localStorage.setItem(UK, JSON.stringify(U));
var U = nactiU(), stavU = '', casovac = 0;
const zamek = f => navigator.locks ? navigator.locks.request('szz2027', f) : f();
const naWebu = /^https?:$/.test(location.protocol) && !!window.crypto?.subtle;

async function sb(cesta, { m = 'POST', telo, at, pref } = {}) {
  const r = await fetch(SB.url + cesta, { method: m, headers: { apikey: SB.klic, 'Content-Type': 'application/json', ...(at && { Authorization: 'Bearer ' + at }), ...(pref && { Prefer: pref }) }, body: telo && JSON.stringify(telo), signal: AbortSignal.timeout?.(20000) });
  const j = await r.json().catch(() => null); if (!r.ok) throw Object.assign(new Error('sb'), { kod: r.status, duvod: j?.error_code || (typeof j?.code === 'string' ? j.code : '') }); return j;
}
const relace = t => Object.assign(U, { uid: t.user.id, email: t.user.email || '', prez: String(t.user.user_metadata?.prezdivka || '').slice(0, 30), at: t.access_token, rt: t.refresh_token, exp: Date.now() / 1000 + t.expires_in });
const odhlas = () => { for (const k of ['at', 'rt', 'exp', 'email', 'prez']) delete U[k]; };
async function token() {
  if (U.exp - 60 > Date.now() / 1000) return U.at;
  try { relace(await sb('/auth/v1/token?grant_type=refresh_token', { telo: { refresh_token: U.rt } })); }
  catch (e) { if (e.kod >= 400 && e.kod < 500 && e.kod !== 429) { odhlas(); zapisU(); e.konec = true; } throw e; }
  zapisU(); return U.at;
}

/* Trojcestné sloučení: b = minulá synchronizace, l = tento prohlížeč, r = účet. Kdo hodnotu od minula změnil, ten platí. */
const kanon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort((a, b) => a[0] < b[0] ? -1 : 1)) : v);
function slouc(b, l, r) {
  const prvni = !b, v = PRAZDNY(); b = Object.assign(PRAZDNY(), b);
  const jedna = (b, l, r, spor) => { const [B, L, R] = [b, l, r].map(kanon); return L === B || L === R ? r : R === B ? l : l === undefined ? r : r === undefined ? l : spor(l, r); };
  const novejsi = (l, r) => prvni ? r : l;
  const spory = {
    s: (l, r) => r.d > l.d ? r : l, k: (l, r) => ({ ...(r.b < l.b ? r : l), ...((l.v || r.v) && { v: 1 }) }), q: Math.min, a: () => 1, ac: (l, r) => r < l ? r : l, zv: (l, r) => r.u > l.u ? r : l, v: novejsi, nast: novejsi,
    pz: (l, r) => l.includes(r) ? l : r.includes(l) ? r : r + '\n\n' + l
  };
  for (const c in spory) for (const i of new Set([...Object.keys(l[c]), ...Object.keys(r[c])])) { const x = jedna(b[c][i], l[c][i], r[c][i], spory[c]); if (x !== undefined) v[c][i] = x; }
  v.dt = jedna(b.dt, l.dt, r.dt, novejsi); const t = jedna(b.tema, l.tema, r.tema, novejsi); if (t) v.tema = t;
  const [B, L, R] = [b.z, l.z, r.z].map(z => new Map(z.map(x => [kanon(x), x])));
  v.z = [...new Map([...L, ...R])].filter(([i]) => L.has(i) && R.has(i) || !B.has(i)).map(x => x[1]).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : 0).slice(0, 50);
  return v;
}
function prevezmi(n) {  // nový stav do aplikace a do prohlížeče; překreslí se jen to, co se dá bez vyrušení
  if (kanon(n) === kanon(vycisti(S))) return;
  S = n; zapis(); vzhled(); prekresli();
}
function prekresli() { if (!obnov || /INPUT|SELECT/.test(document.activeElement?.tagName) && main.contains(document.activeElement)) return; const y = scrollY; obnov(); scrollTo(0, y); }

async function sync() {  // volat jen uvnitř zámku
  U = nactiU(); if (!U.rt) return; try { S = nactiS(); } catch (e) { /* jede se z paměti */ }
  for (let i = 0; i < 4; i++) {
    const at = await token(), kde = '/rest/v1/progress?user_id=eq.' + U.uid, [v] = await sb(kde + '&select=data,verze', { m: 'GET', at });
    const r = v ? vycisti(v.data) : PRAZDNY(), n = slouc(v ? U.b : null, vycisti(S), v && !v.data.ac && U.b?.ac ? { ...r, ac: U.b.ac } : r);  // starší verze aplikace achievementy nezná a z účtu by je vymazala
    prevezmi(n); U.b = r;
    if (!v || kanon(n) !== kanon(r)) {
      let ok; try { ok = v ? await sb(`${kde}&verze=eq.${v.verze}&select=verze`, { m: 'PATCH', telo: { data: n }, at, pref: 'return=representation' }) : await sb('/rest/v1/progress?select=verze', { telo: { data: n }, at, pref: 'return=representation' }); }
      catch (e) { if (e.kod !== 409) throw e; }
      if (!ok?.length) { zapisU(); continue; }  // mezitím zapsalo jiné zařízení, načte se znovu
      U.b = n;
    }
    U.cas = Date.now(); zapisU(); return;
  }
  throw new Error('spor');
}
async function synchronizuj() {
  clearTimeout(casovac); casovac = 0; if (!U.rt) return true;
  if (!navigator.onLine) { ukazStav('offline'); return false; }
  ukazStav('bezi');
  try { await zamek(sync); ukazStav(''); prichod(); if (over()) { uloz(); prekresli(); } return true; }
  catch (e) { ukazStav(e.konec ? 'odhlaseno' : 'chyba'); if (U.rt) casovac = setTimeout(synchronizuj, 6e4); return false; }
}
function naplanuj() { if (U.rt) { clearTimeout(casovac); casovac = setTimeout(synchronizuj, 3000); } }
function ukazStav(s) {
  stavU = s; if (s === 'odhlaseno' && $('#ucet')) return vUcet(); const e = $('#ust'); if (!e) return;
  e.textContent = s === 'bezi' ? 'Ukládám…' : s === 'offline' ? 'Jsi bez internetu. Změny jsou v prohlížeči a do účtu se uloží, až se připojíš.' : s === 'chyba' ? 'Účet teď neodpovídá. Změny jsou v prohlížeči, zkusím to znovu.' : U.cas ? `Uloženo ${den(new Date(U.cas)) === den() ? 'dnes' : cz(den(new Date(U.cas)))} v ${new Date(U.cas).toLocaleTimeString('cs', { hour: 'numeric', minute: '2-digit' })}.` : '';
}
addEventListener('online', synchronizuj);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { if (casovac) synchronizuj(); return; }
  try { S = nactiS(); U = nactiU(); } catch (e) { return; } if (Date.now() - (U.cas || 0) > 6e4) synchronizuj().finally(prichod); else prichod();
});
addEventListener('storage', e => {  // změna v jiné kartě téhož prohlížeče
  if (e.key === KLIC && e.newValue) { try { S = nactiS(); } catch (x) { return; } vzhled(); prekresli(); }
  if (e.key === UK) { const byl = !!U.rt; U = nactiU(); if (byl !== !!U.rt && $('#ucet')) vUcet(); else ukazStav(''); }
});

/* Přihlášení přes Google: Google vrátí za # podepsaný doklad (id_token) a Supabase ho ověří.
   Platí jen s tajemstvím z téhle karty: Google podepíše jeho otisk (nonce), stav hlídá, že odpověď patří k našemu dotazu. */
const PK = 'szz2027-google', hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), nahodne = () => hex(crypto.getRandomValues(new Uint8Array(32)));
async function prihlas() {
  const nonce = nahodne(), state = nahodne();
  const q = new URLSearchParams({ client_id: SB.google, redirect_uri: location.origin + '/', response_type: 'id_token', scope: 'openid email profile', prompt: 'select_account', hl: 'cs', state, nonce: hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce))) });
  sessionStorage.setItem(PK, JSON.stringify({ nonce, state }));
  location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + q;
}
let zpravaU = '';
function prijmi(r) {
  U = nactiU();
  if (U.uid && U.uid !== r.user.id) {  // v prohlížeči je progress jiného účtu: odloží se stranou a vrátí se s jeho přihlášením
    localStorage.setItem(`${UK}-${U.uid}`, JSON.stringify({ s: S, b: U.b })); const o = JSON.parse(localStorage.getItem(`${UK}-${r.user.id}`) || '{}');
    S = Object.assign(PRAZDNY(), o.s || { tema: S.tema }); zapis(); U = { b: o.b }; localStorage.removeItem(`${UK}-${r.user.id}`); zapomenNove();
  }
  relace(r); zapisU(); zapis();
}
function navrat() {
  if (!location.hash || location.hash.startsWith('#/')) return;
  const h = new URLSearchParams(location.hash.slice(1)), doklad = h.get('id_token'), chyba = h.get('error'); if (!doklad && !chyba) return;
  let t = null; try { t = JSON.parse(sessionStorage.getItem(PK)); sessionStorage.removeItem(PK); } catch (e) { /* bez tajemství se nepřihlásí */ }
  history.replaceState(null, '', location.pathname + '#/ucet');
  if (!doklad || !t || t.state !== h.get('state')) { zpravaU = chyba === 'access_denied' ? 'Přihlášení je zrušené.' : 'Přihlášení se nepovedlo. Zkus to prosím znovu.'; return; }
  zpravaU = 'Přihlašuji…';
  zamek(async () => {
    prijmi(await sb('/auth/v1/token?grant_type=id_token', { telo: { provider: 'google', id_token: doklad, nonce: t.nonce } }));
  }).then(() => { zpravaU = ''; if ($('#ucet')) vUcet(); vzhled(); return synchronizuj(); }, () => { zpravaU = 'Přihlášení se nepovedlo. Zkus to prosím znovu.'; if ($('#ucet')) vUcet(); });
}
const G = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9z"/></svg>';
/* Účet na e-mail a heslo. Krok: prihlaseni, registrace, kod (potvrzení e-mailu), zapomenute, obnova (kód a nové heslo). */
let krok = 'prihlaseni', udaj = { email: '', prez: '' }, obnovena = null;
const CHYBY = { invalid_credentials: 'E-mail nebo heslo nesedí.', otp_expired: 'Kód nesedí, nebo už vypršel. Nech si poslat nový.', weak_password: 'Heslo je moc jednoduché. Zkus delší.', same_password: 'Nové heslo musí být jiné než to staré.', user_already_exists: 'S tímhle e-mailem už účet existuje. Přihlas se.', over_email_send_rate_limit: 'Další e-mail teď poslat nejde. Zkus to prosím za chvíli.', over_request_rate_limit: 'Zkoušíš to moc často. Počkej prosím pár minut.', email_address_invalid: 'Zkontroluj prosím e-mail.', validation_failed: 'Zkontroluj prosím, co je ve formuláři.', email_provider_disabled: 'Přihlášení e-mailem zatím není zapnuté.', signup_disabled: 'Registrace zatím není zapnutá.', email_address_not_authorized: 'Na tuhle adresu e-mail poslat nejde.' };
CHYBY.email_exists = CHYBY.user_already_exists;
const chybaU = e => CHYBY[e?.duvod] || (e?.kod === 429 ? CHYBY.over_request_rate_limit : 'Přihlášení teď neodpovídá. Zkus to později, progress v prohlížeči zůstává.');
function formU() {
  const pole = (id, popis, vlastnosti, pozn) => `<label class="pole" for="${id}">${popis}${pozn ? `<small id="${id}p">${pozn}</small>` : ''}<input id="${id}" required ${vlastnosti}${pozn ? ` aria-describedby="${id}p"` : ''}></label>`;
  const mail = pole('ue', 'E-mail', `type="email" maxlength="200" autocomplete="username" value="${esc(udaj.email)}"`), nove = popis => pole('uh', popis, 'type="password" minlength="8" maxlength="72" autocomplete="new-password"', 'Aspoň 8 znaků.');
  const kod = pole('uk', 'Kód z e-mailu', 'type="text" inputmode="numeric" pattern="\\s*(\\d\\s*){6,10}" maxlength="20" autocomplete="one-time-code" title="Kód má jen číslice"');
  const F = {
    prihlaseni: ['Přihlásit se účtem SZZ 2027', '', mail + pole('uh', 'Heslo', 'type="password" maxlength="72" autocomplete="current-password"'), 'Přihlásit se', [['registrace', 'Zaregistrovat se'], ['zapomenute', 'Zapomenuté heslo']]],
    registrace: ['Založit účet SZZ 2027', 'Na e-mail ti pak přijde kód, kterým účet potvrdíš.', pole('up', 'Přezdívka', `type="text" maxlength="30" autocomplete="nickname" value="${esc(udaj.prez)}"`, 'Jméno ani příjmení psát nemusíš. Přezdívku ostatní neuvidí.') + mail + nove('Heslo'), 'Vytvořit účet', [['prihlaseni', 'Účet už mám']]],
    kod: ['Potvrď e-mail', `Na ${esc(udaj.email)} jsem poslal kód. Když nepřijde do pár minut, podívej se i do spamu. Pokud už s tímhle e-mailem účet máš, kód nedostaneš a stačí se přihlásit.`, kod, 'Potvrdit', [['znovu', 'Poslat kód znovu'], ['prihlaseni', 'Přihlásit se']]],
    zapomenute: ['Zapomenuté heslo', 'Pošlu ti na e-mail kód a s ním si nastavíš nové. Funguje to i pro účet, do kterého zatím chodíš přes Google.', mail, 'Poslat kód', [['prihlaseni', 'Zpět na přihlášení']]],
    obnova: ['Nové heslo', `Pokud k adrese ${esc(udaj.email)} účet existuje, přijde na ni kód. Podívej se i do spamu.`, (obnovena ? '' : kod) + nove('Nové heslo'), 'Uložit heslo', [...(obnovena ? [] : [['znovu', 'Poslat kód znovu']]), ['prihlaseni', U.rt ? 'Zrušit' : 'Zpět na přihlášení']]],
  }[krok];
  return `<form id="uf"><h2 id="ufn" tabindex="-1">${F[0]}</h2>${F[1] ? `<p>${F[1]}</p>` : ''}${F[2]}<div class="rada"><button class="tl" type="submit">${F[3]}</button>${F[4].map(([k, t]) => `<button class="tl dva" type="button" data-krok="${k}">${t}</button>`).join('')}</div><p id="ufz" class="hlaska" role="alert"></p></form>`;
}
function zapojForm() {
  const f = $('#uf'); if (!f) return; const rekni = t => { const e = $('#ufz'); if (e) e.textContent = t; };
  const cti = () => { if ($('#ue')) udaj.email = $('#ue').value.trim(); if ($('#up')) udaj.prez = $('#up').value.trim(); };
  const jdiNa = k => { krok = k; if (k === 'prihlaseni') obnovena = null; if ($('#ucet')) { vUcet(); ($('#uf input') && k !== 'kod' ? $('#uf input') : $('#ufn') || $('#nhe'))?.focus(); } };
  const posli = k => k === 'obnova' ? sb('/auth/v1/recover', { telo: { email: udaj.email } }) : sb('/auth/v1/resend', { telo: { type: 'signup', email: udaj.email } });
  f.oninput = cti;
  $$('[data-krok]', f).forEach(b => b.onclick = async () => {
    cti(); if (b.dataset.krok !== 'znovu') return jdiNa(b.dataset.krok);
    b.disabled = true; rekni(''); try { await posli(krok); rekni('Kód je na cestě.'); } catch (e) { rekni(chybaU(e)); } b.disabled = false;
  });
  f.onsubmit = async e => {
    e.preventDefault(); cti(); const b = $('[type=submit]', f), heslo = $('#uh')?.value, token = $('#uk')?.value.replace(/\s/g, ''), k = krok; b.disabled = true; rekni('');
    try {
      let r = null;
      if (k === 'prihlaseni') r = await sb('/auth/v1/token?grant_type=password', { telo: { email: udaj.email, password: heslo } });
      if (k === 'registrace') { r = await sb('/auth/v1/signup', { telo: { email: udaj.email, password: heslo, data: { prezdivka: udaj.prez } } }); if (!r.access_token) return jdiNa('kod'); }
      if (k === 'kod') r = await sb('/auth/v1/verify', { telo: { type: 'email', email: udaj.email, token } });
      if (k === 'zapomenute') { await posli('obnova'); return jdiNa('obnova'); }
      if (k === 'obnova') { obnovena ||= await sb('/auth/v1/verify', { telo: { type: 'recovery', email: udaj.email, token } }); await sb('/auth/v1/user', { m: 'PUT', at: obnovena.access_token, telo: { password: heslo } }); r = obnovena; }
      await zamek(async () => prijmi(r)); krok = 'prihlaseni'; udaj = { email: '', prez: '' }; obnovena = null; stavU = zpravaU = '';
      if ($('#ucet')) { vUcet(); $('#uzp').textContent = ''; if (k === 'obnova') $('#uok').textContent = 'Nové heslo je uložené.'; main.focus({ preventScroll: true }); } vzhled(); await synchronizuj();
    } catch (x) {
      if (k === 'prihlaseni' && x.duvod === 'email_not_confirmed') { posli('kod').catch(() => {}); return jdiNa('kod'); }
      if (k === 'obnova' && obnovena && $('#uk')) { const t = chybaU(x); jdiNa('obnova'); return $('#ufz').textContent = t; }
      b.disabled = false; rekni(chybaU(x));
    }
  };
}
function vUcet() {
  const obnovP = () => { $('#nastav').innerHTML = nastaveni(); zapojNastaveni(); };
  const po = (id, f) => { const e = $(id); if (e) e.onclick = f; }, zprava = t => { zpravaU = ''; $('#uzp').textContent = t; };
  if (!U.rt) {
    ukaz(`<div class="obal ucet" id="ucet"><div class="hlp"><h1>Profil</h1></div><div class="profil bez"><section id="nastav">${nastaveni()}</section><section><h2>Účet</h2><p style="margin:0 0 20px">Přihlásit se nemusíš, všechno funguje i bez účtu. S účtem se ti ale ${KPROG} a ${KPOZN} uloží natrvalo a najdeš je v mobilu i v počítači. Co už tu máš, se k účtu přidá.</p>
      ${naWebu ? `${formU()}<p class="nebo"><span>nebo</span></p><button class="tl dva" id="goo" type="button">${G} Přihlásit se přes Google</button>` : '<p class="prazdno">Přihlášení funguje jen na <a href="https://86400.cz/#/ucet">86400.cz</a>. Tady máš aplikaci otevřenou ze souboru.</p>'}<p id="uzp" class="hlaska" role="alert">${esc(zpravaU || (stavU === 'odhlaseno' ? 'Přihlášení vypršelo. Progress v prohlížeči zůstal, přihlas se prosím znovu.' : ''))}</p>
      <p class="maly" style="margin-top:30px">Ukládají se pouze údaje nezbytné pro vedení účtu a studijní záznamy v aplikaci. Heslo k účtu Google se aplikaci nepředává a heslo k účtu SZZ 2027 se ukládá jen jako otisk, takže ho nezná ani admin. Podrobnosti uvádí <a href="soukromi.html">Ochrana soukromí</a>.</p></section></div></div>`, 'Profil'); zapojForm(); zapojNastaveni(); obnov = obnovP;
    if (zpravaU !== 'Přihlašuji…') zpravaU = ''; else $('#goo').disabled = true;
    po('#goo', async () => {
      const b = $('#goo'); b.disabled = true; zprava('');
      try { const n = await sb('/auth/v1/settings', { m: 'GET' }); if (!n.external?.google) throw 0; await prihlas(); }
      catch (e) { b.disabled = false; zprava(e === 0 ? 'Přihlášení zatím není zapnuté.' : 'Přihlášení teď neodpovídá. Zkus to později, progress v prohlížeči zůstává.'); }
    });
    return;
  }
  ukaz(`<div class="obal ucet" id="ucet"><div class="hlp"><h1>Profil</h1></div><div class="profil"><section id="nastav">${nastaveni()}</section><section><h2>Účet</h2><p style="margin:0 0 4px">Účet: <strong>${esc(U.prez || U.email)}</strong>${U.prez ? ` (${esc(U.email)})` : ''}. Ukládá se k němu tvůj ${KPROG} i ${KPOZN}.</p><p class="maly" id="ust" role="status"></p>
    <div class="rada" style="margin-top:20px"><button class="tl dva" id="ted" type="button">Uložit hned</button><button class="tl dva" id="odh" type="button">Odhlásit se</button></div><p id="uzp" class="hlaska" role="alert"></p><p id="uok" role="status"></p>
    <form id="pf"><h2>Přezdívka</h2><div class="rada"><input type="text" id="pfi" aria-label="Přezdívka" maxlength="30" autocomplete="nickname" value="${esc(U.prez || '')}"><button class="tl dva" type="submit">Uložit přezdívku</button></div></form>
    ${krok === 'obnova' ? formU() : '<h2>Heslo</h2><p>Pošlu ti na e-mail kód a s ním si nastavíš nové heslo. Jde to i tehdy, když se přihlašuješ přes Google.</p><button class="tl dva" id="nhe" type="button">Nastavit nové heslo</button>'}
    <h2>Půjčený nebo školní počítač</h2><p>Po obyčejném odhlášení zůstane progress i poznámky v prohlížeči. Pokud počítač používá i někdo jiný, odhlas se takhle. V účtu o nic nepřijdeš.</p><button class="tl dva" id="ods" type="button">Odhlásit a vymazat z tohoto prohlížeče</button>
    <h2>Smazat účet</h2><p>Smaže se tvůj e-mail i všechno, co máš v účtu uložené. Progress v tomto prohlížeči zůstane.</p><button class="tl dva" id="usm" type="button">Smazat účet</button>
    <p class="maly" style="margin-top:36px"><a href="soukromi.html">Ochrana soukromí</a></p></section></div></div>`, 'Profil'); zapojNastaveni(); obnov = obnovP;
  ukazStav(stavU); zapojForm();
  const konec = async () => { try { await sb('/auth/v1/logout?scope=local', { at: U.at }); } catch (e) { /* relace vyprší sama */ } };
  const smazU = () => { U = {}; zapisU(); stavU = ''; };
  po('#ted', synchronizuj);
  po('#nhe', async () => { const b = $('#nhe'); b.disabled = true; zprava(''); udaj.email = U.email; try { await sb('/auth/v1/recover', { telo: { email: U.email } }); krok = 'obnova'; if ($('#ucet')) { vUcet(); $('#ufn')?.focus(); } } catch (e) { b.disabled = false; zprava(chybaU(e)); } });
  $('#pf').onsubmit = async e => {
    e.preventDefault(); const p = $('#pfi').value.trim(), b = $('#pf button'); b.disabled = true; zprava(''); $('#uok').textContent = '';
    try { await zamek(async () => { U = nactiU(); await sb('/auth/v1/user', { m: 'PUT', at: await token(), telo: { data: { prezdivka: p } } }); U.prez = p; zapisU(); }); if ($('#pf')) { vUcet(); $('#uok').textContent = 'Přezdívka je uložená.'; } }
    catch (x) { if (!$('#pf')) return; b.disabled = false; zprava(chybaU(x)); }
  };
  po('#odh', async () => { krok = 'prihlaseni'; obnovena = null; await synchronizuj(); await zamek(async () => { U = nactiU(); await konec(); odhlas(); zapisU(); }); stavU = ''; udaj = { email: '', prez: '' }; vUcet(); $('#goo')?.focus(); });
  po('#ods', async () => {
    krok = 'prihlaseni'; obnovena = null;
    if (!await synchronizuj()) { if ($('#uzp') && U.rt) zprava('Poslední změny se nepodařilo uložit do účtu, proto jsem nic nesmazal. Zkus to znovu, až budeš online.'); return; }
    await zamek(async () => { await konec(); S = PRAZDNY(); zapomenNove(); zapis(); smazU(); }); document.documentElement.dataset.theme = 'dark'; vzhled(); vUcet(); zprava('Hotovo. V tomto prohlížeči už po tobě nic není.');
  });
  po('#usm', async () => {
    const b = $('#usm'); if (!b.dataset.j) { b.dataset.j = 1; b.textContent = 'Opravdu smazat účet?'; return; }
    b.disabled = true;
    try { await zamek(async () => { U = nactiU(); await sb('/rest/v1/rpc/smaz_ucet', { at: await token() }); smazU(); }); vUcet(); zprava('Účet je smazaný. Progress v tomto prohlížeči zůstal.'); }
    catch (e) { if (!$('#usm')) return vUcet(); b.disabled = false; zprava('Účet se nepodařilo smazat. Zkus to prosím znovu, nebo mi napiš.'); }
  });
}

/* ---------- Napsat autorovi (Web3Forms, klíč je určený pro veřejnou stránku) ---------- */
const FORM = { url: 'https://api.web3forms.com/submit', klic: '9ac4f145-9a85-4e76-8728-2211702e79d8' };
let koncept = { typ: 'Oprava', id: '', zprava: '', kontakt: '' };
const TEMATA = ['Celá aplikace', 'Něco nefunguje, jak má', 'Nevím si rady s učením', 'Řeším jiný problém', 'Něco úplně jiného'], MUJ = ['nthuctuan', 'gmail.com'].join('@');
function podekovani() {  // odznak za první zprávu rovnou na stránce s poděkováním, oznámení dole už ho neopakuje
  const novy = ziskej('oci', true); if (novy) uloz(); const i = ACH.findIndex(a => a.id === 'oci'), a = ACH[i];
  return `<section class="ach" data-plocha>${odznak(i, true)}<div><p class="maly">${novy ? 'Skrytý achievement odhalen' : `Achievement získaný ${S.ac.oci.split('-').reverse().join('.')}`}</p><h2>${a.j} <span class="beta">beta</span></h2><p>${a.p}</p></div></section>`;
}
function vNapsat(id) {
  if (OT[id]) koncept.id = id; const k = koncept;
  ukaz(`<div class="obal uzky"><h1>Napište mi</h1><p style="margin:12px 0 26px">Našli jste chybu, chybí vám něco, nebo by šlo něco udělat líp? U opravy pomůže, když napíšete, co v textu je a jak to má být.</p>
    <form id="fo" novalidate>${volba('typ', 'O co jde', ['Oprava', 'Návrh', 'Ostatní'].map(x => [x, x]), k.typ)}
    <label class="pole" for="foo">Čeho se to týká<select id="foo"><optgroup label="Obecně">${TEMATA.map((x, i) => `<option value="${i || ''}">${x}</option>`).join('')}</optgroup>${OK.map(ok => `<optgroup label="${D.okruhy[ok]}">${D.ot.filter(o => o.o === ok).map(o => `<option value="${o.id}">${o.n}. ${esc(o.t)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <label class="pole" for="foz">Zpráva<textarea id="foz" required maxlength="5000" aria-describedby="foch"></textarea></label>
    <label class="pole" for="foe">Váš preferovaný kontakt <small>Nepovinný. Stačí e-mail, telefon nebo Instagram, když chcete odpověď.</small><input type="text" id="foe" maxlength="200" autocomplete="email" aria-describedby="foch"></label>
    <input type="checkbox" id="fob" name="botcheck" tabindex="-1" aria-hidden="true" hidden>
    <p id="foch" role="alert"></p><button class="tl" id="fos" type="submit">Odeslat zprávu</button></form>
    <section class="cast"><h2>Radši e-mailem?</h2><p>Když potřebujete poslat přílohu nebo řešíte něco delšího, můžete mi napsat rovnou na: <a href="mailto:${MUJ}?subject=SZZ%202027">${MUJ}</a>.</p></section></div>`, 'Napište mi');
  $('#foo').value = k.id; $('#foz').value = k.zprava; $('#foe').value = k.kontakt;
  const cti = () => Object.assign(k, { typ: zvol('typ')[0], id: $('#foo').value, zprava: $('#foz').value, kontakt: $('#foe').value.trim() }); $('#fo').oninput = cti;
  $('#fo').onsubmit = async e => {
    e.preventDefault(); cti(); const ch = $('#foch'), b = $('#fos'), chyba = (t, pole) => { ch.textContent = t; pole?.focus(); }; ch.textContent = '';
    if (k.zprava.trim().length < 5) return chyba('Napište prosím, o co jde.', $('#foz'));
    if (!navigator.onLine) return chyba('Jste bez internetu. Text tu zůstane, odešlete ho, až budete online.');
    const o = OT[k.id], tema = TEMATA[+k.id || 0], data = { access_key: FORM.klic, subject: `SZZ 2027: ${k.typ}${o ? `, ${D.okruhy[o.o]} ${o.n}` : +k.id ? `, ${tema}` : ''}`, from_name: 'Aplikace SZZ 2027', Typ: k.typ, Týká_se: o ? `${D.okruhy[o.o]}, ${o.n}. ${o.t}` : tema, Zpráva: k.zprava.trim() };
    if (k.kontakt) { data.Kontakt = k.kontakt; if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k.kontakt)) data.email = k.kontakt; } if ($('#fob').checked) data.botcheck = true;
    b.disabled = true; b.textContent = 'Odesílám…';
    try {
      const x = await fetch(FORM.url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout?.(20000) });
      const j = await x.json().catch(() => ({})); if (!x.ok || !j.success) throw x.status;
      koncept = { typ: 'Oprava', id: '', zprava: '', kontakt: k.kontakt };
      if ($('#fo')) { ukaz(`<div class="obal uzky"><h1 id="dik" tabindex="-1">Děkuju za zprávu!</h1><p style="margin:14px 0 22px">V pořádku dorazila a brzy se na ni podívám. ${k.kontakt ? 'Když bude potřeba něco upřesnit, ozvu se.' : 'Pomůže to všem, kdo se z toho učí.'}</p>${podekovani()}<div class="rada"><a class="tl" href="${o ? odkaz(o) : '#/otazky'}">${o ? 'Zpět k otázce' : 'Zpět na otázky'}</a><button class="tl dva" id="zn" type="button">Napsat další</button></div></div>`, 'Odesláno'); ozivOdznaky(main); $('#zn').onclick = () => vNapsat(); $('#dik').focus({ preventScroll: true }); } else if (ziskej('oci')) uloz();
    } catch (err) {
      if (!$('#fo')) return; b.disabled = false; b.textContent = 'Odeslat zprávu';
      chyba(err === 429 ? 'Teď přišlo moc zpráv najednou. Zkuste to za chvíli, text tu zůstane.' : 'Zprávu se nepodařilo odeslat. Zkuste to prosím znovu, text tu zůstane.');
    }
  };
}

const vNic = () => ukaz('<div class="obal uzky"><h1>Tahle stránka tu není</h1><p style="margin:14px 0 22px">Odkaz je nejspíš starý nebo je v adrese překlep. Pokud tě sem poslala aplikace, dej mi prosím vědět, ať to opravím.</p><div class="rada"><a class="tl" href="#/">Na úvod SZZ 2027</a><a class="tl dva" href="#/napsat">Nahlásit chybu</a></div></div>', 'Nenalezeno');

/* ---------- směrování, klávesy, vzhled ---------- */
let prvni = true;
function jdi() {
  if (location.hash === '#obsah') { main.focus(); return; }
  const [r = '', a, b, c] = location.hash.replace(/^#\/?/, '').split('/');
  const kam = { '': vUvod, otazky: vOtazky, otazka: vOtazka, procviceni: () => vProcviceni(), karticky: vKarticky, kviz: vKviz, zkouska: vZkouska, progress: () => vPokrok(), pokrok: () => vPokrok(), poznamky: vPoznamky, napsat: vNapsat, ucet: vUcet, soukromi: () => location.replace('soukromi.html') }; (Object.hasOwn(kam, r) ? kam[r] : vNic)(a, b);
  document.body.dataset.r = r;
  $$('.lista [data-r]').forEach(l => l.dataset.r === ({ otazka: 'otazky', karticky: 'procviceni', kviz: 'procviceni', zkouska: 'procviceni', pokrok: 'progress' }[r] ?? r) ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
  if (!prvni) { window.scrollTo(0, 0); if (!main.contains(document.activeElement)) main.focus({ preventScroll: true }); } prvni = false;
  if (r === 'progress' && a === 'achievementy') $('#ach').scrollIntoView();
  if (r === 'ucet' && a === 'nastaveni') { $('#nastav').scrollIntoView(); $('#nastav h2').focus({ preventScroll: true }); }
  const m = r === 'otazka' && /^[a-z0-9]+$/.test(c || '') && $(`mark[data-k="${a}-${+b}:${c}"]`); if (m) { const d = m.closest('details'); if (d) d.open = true; m.scrollIntoView({ block: 'center' }); }
}
addEventListener('hashchange', jdi);
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; klavesy?.(e); });
const tmavy = () => document.documentElement.dataset.theme !== 'light';
function vzhled() { if (S.tema) document.documentElement.dataset.theme = S.tema; for (const k of ['pis', 'pismo']) document.documentElement.dataset[k] = pf(k); $$('[name=tema]').forEach(i => i.checked = tmavy() === (i.value === 'dark')); lista(); }
lista(); navrat(); jdi(); synchronizuj().finally(() => { prichod(); if (over()) { uloz(); prekresli(); } });
}
