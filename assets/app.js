'use strict';
{
const D = window.SZZ, $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const main = $('#obsah'), OK = Object.keys(D.okruhy), OT = Object.fromEntries(D.ot.map(o => [o.id, o]));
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

/* ---------- uložený pokrok (jen v tomto prohlížeči) ---------- */
const KLIC = 'szz2027', PRAZDNY = () => ({ s: {}, k: {}, q: {}, z: [], pz: {}, dt: '', nast: {} });
let S = PRAZDNY(), uklada = true;
try { S = Object.assign(PRAZDNY(), JSON.parse(localStorage.getItem(KLIC) || '{}')); } catch (e) { uklada = false; }
const uloz = () => { try { localStorage.setItem(KLIC, JSON.stringify(S)); } catch (e) { uklada = false; } };
const st = id => S.s[id]?.v || 0;
const nastavStav = (id, v) => { if (st(id) === v) delete S.s[id]; else S.s[id] = { v, d: den() }; uloz(); };

const rekni = t => { $('#hlas').textContent = ''; setTimeout(() => $('#hlas').textContent = t, 30); };
let klavesy = null, uklid = null;
function ukaz(html, titul) {
  uklid?.(); uklid = null; klavesy = null; main.innerHTML = html;
  document.title = titul ? titul + ' | SZZ 2027' : 'SZZ 2027';
}
const cislo = (o, extra = '') => `<span class="cis" data-s="${st(o.id)}"${extra}><em>${o.n}</em></span>`;
const odkaz = o => `#/otazka/${o.o}/${o.n}`;
const popisStavu = o => STAV[st(o.id)] ? `<span class="skryte">, označeno: ${STAV[st(o.id)]}</span>` : '';

/* ---------- plán do zkoušky ---------- */
function plan() {
  const dnes = den(), zb = S.dt ? dni(dnes, S.dt) : null;
  const nove = OK.map(ok => D.ot.filter(o => o.o === ok && !st(o.id)));
  const prokl = []; for (let i = 0; i < 30; i++) for (const a of nove) if (a[i]) prokl.push(a[i]);
  const starsi = v => D.ot.filter(o => st(o.id) === v && S.s[o.id].d < dnes).sort((a, b) => S.s[a.id].d < S.s[b.id].d ? -1 : 1);
  const zbyva = D.ot.filter(o => st(o.id) < 3).length;
  const naDen = zb > 0 ? Math.max(1, Math.ceil(zbyva / Math.max(1, zb - Math.min(7, Math.floor(zb / 4))))) : 3;
  const a = starsi(1), b = starsi(2), dl = [];
  // střídá nové otázky s těmi, které minule nešly
  for (let i = 0; dl.length < naDen && i < 90; i++) for (const zdroj of [a, prokl, b]) if (zdroj[i] && dl.length < naDen) dl.push(zdroj[i]);
  if (dl.length < naDen) dl.push(...starsi(3).filter(o => dni(S.s[o.id].d, dnes) >= 14).slice(0, naDen - dl.length));
  return { zb, zbyva, naDen, dnes: dl };
}

/* ---------- Otázky ---------- */
let filtr = { t: '', s: 'vse' }; const CACHE = {};
const hledej = o => CACHE[o.id] ||= { nadpis: bez(o.t + ' ' + o.to), text: bez(o.shr + ' ' + o.html) };
function uryvek(o, t) {
  const cisty = o.html.replace(/<\/?(strong|em|a|sub|sup)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), i = bez(cisty).indexOf(t);
  const pl = i < 0 ? '' : cisty.slice(Math.max(0, i - 35), i + 65); return pl ? '…' + pl.replace(/&(\w*)$/, '') + '…' : '';
}
function seznamOkruhu() {
  const t = bez(filtr.t.trim()); let celkem = 0;
  const h = OK.map(ok => {
    const vse = D.ot.filter(o => o.o === ok), um = vse.filter(o => st(o.id) === 3).length;
    const vid = vse.filter(o => (filtr.s === 'vse' || (filtr.s === '0' ? !st(o.id) : st(o.id) === +filtr.s)) && (!t || hledej(o).nadpis.includes(t) || hledej(o).text.includes(t)));
    celkem += vid.length; if (!vid.length && (t || filtr.s !== 'vse')) return '';
    return `<section class="okruh" data-o="${ok}"><header><h2>${D.okruhy[ok]}</h2><p>Umíte ${um} z ${vse.length}</p><div class="mira"><i style="width:${um / vse.length * 100}%"></i></div></header><ol>` +
      vid.map(o => `<li><a href="${odkaz(o)}">${cislo(o)}<span>${o.t}${popisStavu(o)}${t && !hledej(o).nadpis.includes(t) ? `<span class="nalez">${uryvek(o, t)}</span>` : ''}</span></a></li>`).join('') + '</ol></section>';
  }).join('');
  $('#okruhy').innerHTML = h || '<p class="prazdno">Nic takového tu není. Zkuste kratší slovo, stačí i část („elast“).</p>';
  $('.uvod').classList.toggle('hleda', !!t);
  if (t) rekni(`Nalezeno: ${pocet(celkem)}`);
}
function vOtazky() {
  const p = plan(), umim = D.ot.filter(o => st(o.id) === 3).length;
  ukaz(`<div class="obal"><div class="uvod"><div><h1>85 otázek ke státnicím</h1>
    <p>Otevřete otázku, přečtěte ji a pak ji zkuste říct nahlas. Podle toho ji označte. Zbytek vám aplikace naplánuje.</p></div>
    <div class="dnes"><b>${p.zb === null ? 'Kdy jdete ke zkoušce?' : p.zb > 0 ? `Do zkoušky ${sklon(p.zb, 'zbývá', 'zbývají', 'zbývá')} ${p.zb} ${sklon(p.zb, 'den', 'dny', 'dní')}` : p.zb === 0 ? 'Zkouška je dnes. Hodně štěstí.' : 'Termín zkoušky už minul'}</b>
    ${p.zb === null || p.zb < 0 ? `<p>Zadejte datum a uvidíte, kolik otázek denně vychází.</p><label class="skryte" for="datum">Datum zkoušky</label><input type="date" id="datum" min="${den()}">`
      : p.dnes.length ? `<p>Dnes ${sklon(p.dnes.length, 'vychází', 'vycházejí', 'vychází')} ${pocet(p.dnes.length)}:</p><ol>${p.dnes.slice(0, 4).map(o => `<li data-o="${o.o}"><a href="${odkaz(o)}">${cislo(o)}<span>${o.t}</span></a></li>`).join('')}</ol>${p.dnes.length > 4 ? '<p style="margin-top:8px"><a href="#/pokrok">Celý dnešní plán</a></p>' : ''}`
      : umim === 85 ? '<p>Umíte všechno. Zkuste <a href="#/zkouska">zkoušku nanečisto</a>.</p>' : '<p>Pro dnešek máte hotovo.</p>'}</div></div>
    <div class="hledani"><label class="skryte" for="hl">Hledat v otázkách</label><input type="search" id="hl" placeholder="Hledat: elasticita, SWOT, cash flow…" value="${esc(filtr.t)}">
    <label class="skryte" for="fs">Zobrazit</label><select id="fs"><option value="vse">Všechny otázky</option><option value="0">Ještě neoznačené</option><option value="1">Neumím</option><option value="2">Opakovat</option><option value="3">Umím</option></select></div>
    <div class="vysv" aria-hidden="true"><span><i class="cis" data-s="0"></i>neoznačeno</span><span><i class="cis" data-s="1"></i>neumím</span><span><i class="cis" data-s="2"></i>opakovat</span><span><i class="cis" data-s="3"></i>umím</span></div>
    <div class="okruhy" id="okruhy"></div></div>`);
  $('#fs').value = filtr.s; seznamOkruhu(); let c;
  $('#hl').oninput = e => { filtr.t = e.target.value; clearTimeout(c); c = setTimeout(() => $('#okruhy') && seznamOkruhu(), 120); };
  $('#fs').onchange = e => { filtr.s = e.target.value; seznamOkruhu(); };
  if ($('#datum')) $('#datum').onchange = e => { if (e.target.value >= den()) { S.dt = e.target.value; uloz(); vOtazky(); } };
  klavesy = e => { if (e.key === '/') { e.preventDefault(); $('#hl').focus(); } };
}

/* ---------- jedna otázka ---------- */
function vOtazka(ok, n) {
  const o = OT[`${ok}-${+n}`]; if (!o) return vNic();
  const pred = OT[`${ok}-${+n - 1}`], dal = OT[`${ok}-${+n + 1}`];
  ukaz(`<div data-o="${ok}"><div class="pas"><div class="obal"><p class="cesta"><a href="#/">Otázky</a> / ${D.okruhy[ok]}, ${o.n}. otázka, asi ${o.min} ${sklon(o.min, 'minuta', 'minuty', 'minut')} čtení</p>
    <h1>${o.t}</h1><details><summary>Přesné znění zadání</summary><p>${esc(o.to)}</p></details></div></div>
    <div class="obal cteni"><article class="text"><div class="box shrnuti"><p><strong>Shrnutí.</strong> ${o.shr}</p></div>
    <ol class="osnova" aria-label="Osnova odpovědi">${o.osn.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${o.html}
    <div class="pozn"><h2>Můj vlastní příklad</h2><p><label for="pz">Komise se na příklad často zeptá. Napište si sem ten svůj: z práce, z brigády nebo z obchodu, kam chodíte.</label></p><textarea id="pz"></textarea><p class="maly" id="pzs">Ukládá se samo, jen ve vašem prohlížeči.</p></div>
    <div class="zdroje"><strong>Zdroje a odkazy</strong><ul>${o.zdr.map(z => `<li>${z}</li>`).join('')}</ul></div>
    <div class="dalsi">${pred ? `<a class="tl dva" href="${odkaz(pred)}">← ${pred.n}. otázka</a>` : '<span></span>'}${dal ? `<a class="tl dva" href="${odkaz(dal)}">${dal.n}. otázka →</a>` : ''}</div></article>
    <aside class="bok"><div><div class="stav" role="group" aria-label="Jak otázku umíte">${[1, 2, 3].map(v => `<button type="button" data-v="${v}">${STAV[v][0].toUpperCase() + STAV[v].slice(1)} <kbd>${v}</kbd></button>`).join('')}</div>
    <div class="rada" style="margin-bottom:26px"><button type="button" class="tl" id="pam">Zkusit zpaměti</button><a class="tl dva" href="#/karticky/${o.id}">Kartičky k otázce</a></div>
    <div class="obsahot"><h3>V této otázce</h3><ul>${$$h2(o.html).map(([id, t]) => `<li><a href="#${id}" data-k="${id}">${t}</a></li>`).join('')}</ul></div></div></aside></div></div>`, `${o.n}. ${o.t}`);
  $('#kom').className = 'kom'; $('#kom').innerHTML = `<h2>Na co se komise může zeptat</h2>` + o.kom.map(k => `<details><summary>${k.q}</summary><p>${k.a}</p></details>`).join('');
  const stavy = () => $$('.stav button').forEach(b => b.setAttribute('aria-pressed', String(st(o.id) === +b.dataset.v)));
  const klik = v => { nastavStav(o.id, v); stavy(); rekni(st(o.id) ? 'Označeno: ' + STAV[v] : 'Označení zrušeno'); };
  $$('.stav button').forEach(b => b.onclick = () => klik(+b.dataset.v)); stavy();
  $$('[data-k]').forEach(a => a.onclick = e => { e.preventDefault(); const c = document.getElementById(a.dataset.k); c.scrollIntoView(); c.tabIndex = -1; c.focus({ preventScroll: true }); });
  const pz = $('#pz'); pz.value = S.pz[o.id] || '';
  pz.oninput = () => { if (pz.value.trim()) S.pz[o.id] = pz.value; else delete S.pz[o.id]; uloz(); if (!uklada) $('#pzs').textContent = 'Prohlížeč ukládání nepovolil. Poznámka po zavření zmizí.'; };
  $('#pam').onclick = () => zpameti(o);
  klavesy = e => { if ('123'.includes(e.key)) klik(+e.key); else if (e.key === 'ArrowLeft' && pred) location.hash = odkaz(pred); else if (e.key === 'ArrowRight' && dal) location.hash = odkaz(dal); };
}
const $$h2 = h => [...h.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map(m => [m[1], m[2]]);
function zpameti(o) {
  const t = $('.text'), c = $('.cteni'); if (c.classList.contains('pamet')) return konec();
  const d = document.createElement('div'); d.className = 'zpameti'; let i = 0; c.classList.add('pamet'); $('#pam').textContent = 'Zobrazit text';
  const kresli = () => { d.innerHTML = `<h2>Mluvte nahlas podle osnovy</h2><p>Text je schovaný. Když se zaseknete, odkryjte další bod.</p><ol>${o.osn.slice(0, i).map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="rada">${i < o.osn.length ? `<button class="tl" id="bod" type="button">Odkrýt ${i + 1}. bod z ${o.osn.length}</button>` : ''}<button class="tl dva" id="zp" type="button">Zobrazit text a porovnat</button></div>`;
    if ($('#bod', d)) $('#bod', d).onclick = () => { i++; kresli(); ($('#bod', d) || $('#zp', d)).focus(); }; $('#zp', d).onclick = konec; };
  function konec() { c.classList.remove('pamet'); $('.zpameti')?.remove(); $('#pam').textContent = 'Zkusit zpaměti'; $('#pam').focus({ preventScroll: true }); }
  t.prepend(d); kresli(); d.scrollIntoView({ block: 'center' }); $('#bod', d).focus({ preventScroll: true });
}

/* ---------- společné volby ---------- */
const volbaOkruhu = vyb => `<fieldset><legend>Okruhy</legend><div class="volby">${OK.map(k => `<label data-o="${k}"><input type="checkbox" name="ok" value="${k}"${vyb.includes(k) ? ' checked' : ''}><span>${D.okruhy[k]}</span></label>`).join('')}</div></fieldset>`;
const volba = (jm, leg, pol, v) => `<fieldset><legend>${leg}</legend><div class="volby">${pol.map(([h, t]) => `<label><input type="radio" name="${jm}" value="${h}"${String(h) === String(v) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
const zvol = jm => $$(`input[name=${jm}]:checked`).map(i => i.value);

/* ---------- Kartičky ---------- */
const INTERVAL = [0, 2, 5, 10, 20, 30];
const KARTY = D.ot.flatMap(o => [...o.kom.map((k, i) => ({ id: `${o.id}k${i}`, o, typ: 'kom', p: k.q, v: k.a, c: '' })), ...o.poj.map(k => ({ id: `${o.id}p:${k.p}`, o, typ: 'poj', p: esc(k.p), v: k.v, c: k.c }))]);
function vKarticky(id) {
  const o = OT[id], n = Object.assign({ ok: OK, typ: 'kom', jen: 'vse', poc: 20 }, S.nast.k), dnes = den();
  const kOpak = KARTY.filter(k => S.k[k.id] && S.k[k.id].d <= dnes).length;
  if (o) return karty(mich(KARTY.filter(k => k.o === o && k.typ === 'kom')).concat(mich(KARTY.filter(k => k.o === o && k.typ === 'poj'))), odkaz(o));
  ukaz(`<div class="obal uzky"><h1>Kartičky</h1><p style="margin:12px 0 26px">Na kartičce je otázka komise nebo pojem. Řekněte odpověď dřív, než ji otočíte. Co nevíte, vrátí se ještě dnes, co víte, přijde za pár dní znovu.${kOpak ? ` <strong>K opakování ${sklon(kOpak, 'čeká', 'čekají', 'čeká')} ${kOpak} ${sklon(kOpak, 'kartička', 'kartičky', 'kartiček')}.</strong>` : ''}</p>
    ${volbaOkruhu(n.ok)}${volba('typ', 'Co zkoušet', [['kom', 'Otázky komise'], ['poj', 'Pojmy'], ['oboje', 'Obojí']], n.typ)}${volba('jen', 'Ze kterých otázek', [['vse', 'Ze všech'], ['ucim', 'Jen z těch, které mám označené'], ['slabe', 'Jen neumím a opakovat']], n.jen)}${volba('poc', 'Kolik kartiček', [[10, 10], [20, 20], [40, 40]], n.poc)}
    <button class="tl" id="start" type="button">Začít</button> <p id="chyb" role="alert" style="margin-top:14px"></p></div>`, 'Kartičky');
  $('#start').onclick = () => {
    const ok = zvol('ok'), typ = zvol('typ')[0], jen = zvol('jen')[0], poc = +zvol('poc')[0]; S.nast.k = { ok, typ, jen, poc }; uloz();
    const vse = KARTY.filter(k => ok.includes(k.o.o) && (typ === 'oboje' || k.typ === typ) && (jen === 'vse' || (jen === 'ucim' ? st(k.o.id) : [1, 2].includes(st(k.o.id)))));
    const zral = mich(vse.filter(k => S.k[k.id] && S.k[k.id].d <= dnes)), nove = mich(vse.filter(k => !S.k[k.id])), bal = [...zral, ...nove].slice(0, poc);
    if (!bal.length) return $('#chyb').textContent = !ok.length ? 'Vyberte aspoň jeden okruh.' : vse.length ? 'Tyhle kartičky už pro dnešek máte. Přidejte jiný okruh nebo se vraťte zítra.' : 'Takové otázky zatím nemáte označené. Otevřete otázku a označte si ji.';
    karty(bal, '#/karticky');
  };
}
function karty(bal, zpet) {
  let i = 0, ot = false; const vys = { 1: 0, 2: 0, 3: 0 }, puvodne = bal.length, videt = new Set();
  const kresli = () => {
    if (i >= bal.length) {
      ukaz(`<div class="obal uzky"><h1>Hotovo</h1><p style="margin:14px 0 22px">Prošli jste ${puvodne} ${sklon(puvodne, 'kartičku', 'kartičky', 'kartiček')}. Na první pokus jste jich věděli ${vys[3]}, napůl ${vys[2]} a ${vys[1]} se vám vrátilo.</p><div class="rada"><button class="tl" id="zn" type="button">Další kartičky</button><a class="tl dva" href="#/pokrok">Pokrok</a></div></div>`, 'Kartičky');
      $('#zn').onclick = () => { location.hash === zpet || zpet !== '#/karticky' ? (location.hash = zpet, zpet === '#/karticky' && vKarticky()) : location.hash = zpet; }; $('#zn').focus(); return;
    }
    const k = bal[i];
    ukaz(`<div class="obal uzky"><div class="rada" style="justify-content:space-between;margin-bottom:12px"><span class="maly">${i + 1} z ${bal.length}</span><a class="maly" href="${zpet}" id="kon">Ukončit</a></div><div class="postup"><i style="width:${i / bal.length * 100}%"></i></div>
      <div class="karta" data-o="${k.o.o}"><div class="odkud">${D.okruhy[k.o.o]}, ${k.o.n}. otázka${k.c ? ': ' + esc(k.c) : ''}</div><div class="co" id="co" tabindex="-1">${k.p}</div>${ot ? `<div class="odp">${k.typ === 'poj' ? k.v[0].toUpperCase() + k.v.slice(1) : k.v}</div>` : ''}</div>
      ${ot ? `<div class="trojka"><button class="tl dva" data-h="1" type="button">Nevím <small>znovu dnes</small></button><button class="tl dva" data-h="2" type="button">Napůl <small>zítra</small></button><button class="tl" data-h="3" type="button">Vím <small>za ${INTERVAL[Math.min(5, (S.k[k.id]?.b || 0) + 1)] || 1} ${sklon(INTERVAL[Math.min(5, (S.k[k.id]?.b || 0) + 1)], 'den', 'dny', 'dní')}</small></button></div><p class="maly" style="margin-top:14px"><a href="${odkaz(k.o)}">Přečíst celou otázku</a></p>` : `<button class="tl" id="oto" type="button" style="width:100%">Ukázat odpověď <kbd>mezerník</kbd></button>`}</div>`, 'Kartičky');
    const hod = h => {
      const b = S.k[k.id]?.b || 0, nb = h === 3 ? Math.min(5, b + 1) : h === 2 ? Math.max(1, b - 1) : 0;
      S.k[k.id] = { b: nb, d: zaDni(h === 1 ? 0 : h === 2 ? 1 : INTERVAL[nb]) }; uloz();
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
  const n = Object.assign({ ok: OK, poc: 10, jen: 'vse' }, S.nast.q);
  if (!D.kviz.length) return ukaz('<div class="obal uzky"><h1>Kvíz</h1><p class="prazdno" style="margin-top:20px">Kvízové otázky se teprve připravují. Zatím zkuste <a href="#/karticky">kartičky</a>.</p></div>', 'Kvíz');
  ukaz(`<div class="obal uzky"><h1>Kvíz</h1><p style="margin:12px 0 26px">Jedna odpověď je správně. Po každé uvidíte proč, i když se trefíte.</p>${volbaOkruhu(n.ok)}${volba('jen', 'Které otázky', [['vse', 'Všechny'], ['chyby', 'Jen ty, kde byla minule chyba'], ['nove', 'Jen nové']], n.jen)}${volba('poc', 'Kolik otázek', [[5, 5], [10, 10], [20, 20]], n.poc)}<button class="tl" id="start" type="button">Začít</button><p id="chyb" role="alert" style="margin-top:14px"></p></div>`, 'Kvíz');
  $('#start').onclick = () => {
    const ok = zvol('ok'), poc = +zvol('poc')[0], jen = zvol('jen')[0]; S.nast.q = { ok, poc, jen }; uloz();
    const bal = mich(D.kviz.filter(q => ok.includes(q.o) && (jen === 'vse' || (jen === 'nove' ? S.q[kid(q)] === undefined : S.q[kid(q)] === 0)))).slice(0, poc);
    if (!bal.length) return $('#chyb').textContent = !ok.length ? 'Vyberte aspoň jeden okruh.' : jen === 'chyby' ? 'Žádné chyby k opravě nemáte.' : 'Všechny otázky už jste zkusili. Zvolte Všechny.';
    kviz(bal);
  };
}
const kid = q => `${q.o}-${q.n}:${q.q.length}${q.q.slice(0, 24)}`;
function kviz(bal) {
  let i = 0; const zle = [];
  const kresli = () => {
    if (i >= bal.length) {
      const d = bal.length - zle.length;
      ukaz(`<div class="obal uzky"><h1>${d} z ${bal.length} správně</h1>${zle.length ? `<p style="margin:14px 0 8px">K těmto otázkám se vraťte:</p><ul class="check">${zle.map(q => `<li data-o="${q.o}"><a href="#/otazka/${q.o}/${q.n}" style="display:flex;gap:12px;padding:10px 0;align-items:center">${cislo(OT[`${q.o}-${q.n}`])}<span>${q.q}</span></a></li>`).join('')}</ul>` : '<p style="margin:14px 0">Bez chyby. Zkuste jiný okruh nebo víc otázek.</p>'}<div class="rada" style="margin-top:24px"><button class="tl" id="zn" type="button">Další kvíz</button></div></div>`, 'Kvíz');
      $('#zn').onclick = vKviz; $('#zn').focus(); return;
    }
    const q = bal[i], por = mich(q.m.map((_, x) => x)); let hot = false;
    ukaz(`<div class="obal uzky" data-o="${q.o}"><div class="rada" style="justify-content:space-between;margin-bottom:12px"><span class="maly">${i + 1} z ${bal.length}</span><button class="tichy" id="kon" type="button">Ukončit</button></div><div class="postup"><i style="width:${i / bal.length * 100}%;background:var(--ct)"></i></div>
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
  const n = Object.assign({ ok: OK, prip: 15, mluv: 10, jen: 'vse' }, S.nast.z);
  ukaz(`<div class="obal uzky"><h1>Zkouška nanečisto</h1><p style="margin:12px 0 26px">Vylosujete si z každého okruhu jednu otázku, připravíte se, odpovíte nahlas a projdete dotazy komise. Nejvíc to pomůže, když vás někdo poslouchá.</p>
    ${volbaOkruhu(n.ok)}${volba('jen', 'Z čeho losovat', [['vse', 'Ze všech otázek'], ['ucim', 'Jen z těch, které mám označené']], n.jen)}
    <div class="rada" style="align-items:end;gap:20px;margin-bottom:8px"><label class="pole">Příprava v minutách<input type="number" id="prip" min="1" max="60" value="${n.prip}" style="width:150px"></label><label class="pole">Odpověď v minutách<input type="number" id="mluv" min="1" max="60" value="${n.mluv}" style="width:150px"></label></div><p class="maly" style="margin-bottom:24px">Časy nastavte podle pokynů, které dostanete od školy.</p><button class="tl" id="start" type="button">Losovat otázky</button><p id="chyb" role="alert" style="margin-top:14px"></p></div>`, 'Zkouška nanečisto');
  $('#start').onclick = () => {
    const ok = zvol('ok'), jen = zvol('jen')[0], min = id => Math.min(60, Math.max(1, Math.round(+$(id).value) || 1)), prip = min('#prip'), mluv = min('#mluv');
    const los = ok.map(k => mich(D.ot.filter(o => o.o === k && (jen === 'vse' || st(o.id))))[0]);
    if (!ok.length) return $('#chyb').textContent = 'Vyberte aspoň jeden okruh.';
    if (los.some(x => !x)) return $('#chyb').textContent = 'V některém okruhu zatím nemáte označenou žádnou otázku. Losujte ze všech.';
    S.nast.z = { ok, prip, mluv, jen }; uloz(); losovani({ los, prip, mluv, i: 0, vys: [] });
  };
}
function losovani(z) {
  ukaz(`<div class="obal"><h1 style="margin-bottom:22px">Vaše otázky</h1><div class="listky" style="grid-template-columns:repeat(${z.los.length},minmax(0,${z.los.length < 3 ? '340px' : '1fr'}))">${z.los.map(o => `<div class="listek" data-o="${o.o}"><span>${D.okruhy[o.o]}</span><b>${o.n}</b><span>${o.t}</span></div>`).join('')}</div>
    <div class="rada"><button class="tl" id="zac" type="button">Začít první přípravu</button><button class="tl dva" id="zn" type="button">Losovat znovu</button></div></div>`, 'Zkouška nanečisto');
  $('#zac').onclick = () => { z.pozn = ''; faze(z, 0); }; $('#zn').onclick = vZkouska; $('#zac').focus();
}
function hodiny(min, el, hotovo) {
  const kon = Date.now() + min * 6e4; let ohl = false;
  const tik = () => { const s = Math.round((kon - Date.now()) / 1000), a = Math.abs(s); el.textContent = (s < 0 ? '−' : '') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0'); if (s <= 0 && !ohl) { ohl = true; el.classList.add('konec'); rekni(hotovo); } };
  tik(); const t = setInterval(tik, 500); return () => clearInterval(t);
}
function faze(z, f) {
  const o = z.los[z.i], kr = ['Příprava', 'Odpověď', 'Komise a hodnocení'];
  const hl = `<div class="pas"><div class="obal"><p class="cesta">${D.okruhy[o.o]}, ${o.n}. otázka (${z.i + 1} z ${z.los.length})</p><h1 id="zh" tabindex="-1">${o.t}</h1><p style="margin:14px 0 0;max-width:75ch">${esc(o.to)}</p></div></div>`;
  const kroky = `<ol class="kroky">${kr.map((k, j) => `<li${j === f ? ' aria-current="step"' : ''}>${j + 1}. ${k}</li>`).join('')}</ol>`;
  if (f < 2) {
    ukaz(`<div data-o="${o.o}">${hl}<div class="obal">${kroky}<div class="dva-sl"><div><div class="hodiny" id="cas" role="timer"></div><p style="margin:14px 0 20px">${f ? 'Mluvte nahlas a nepřerušujte se. Začněte definicí, pak jděte po bodech zadání a ke každému řekněte příklad.' : 'Napište si jen body, ne celé věty. K dispozici máte zadání, nic víc.'}</p><button class="tl" id="dal" type="button">${f ? 'Mám domluveno' : 'Jsem připraven/a, začít mluvit'}</button></div>
      <div><label class="pole" for="poz">Poznámky k odpovědi</label><textarea id="poz" style="min-height:240px;margin-top:6px"></textarea></div></div></div></div>`, kr[f]);
    const poz = $('#poz'); poz.value = z.pozn; poz.oninput = () => z.pozn = poz.value; const stop = hodiny(f ? z.mluv : z.prip, $('#cas'), 'Čas vypršel'); uklid = stop;
    $('#dal').onclick = () => faze(z, f + 1);
  } else {
    ukaz(`<div data-o="${o.o}">${hl}<div class="obal">${kroky}<div class="dva-sl"><div><h2 style="margin-bottom:8px">Co zaznělo?</h2><p class="maly">Odškrtněte jen to, co jste opravdu řekli.</p><ul class="check">${o.osn.map((x, j) => `<li><label><input type="checkbox" class="bod" id="b${j}"><span>${esc(x)}</span></label></li>`).join('')}</ul></div>
      <div class="kom"><h2 style="margin-bottom:8px">Komise se ptá</h2><p class="maly">Nejdřív odpovězte, potom otevřete.</p>${o.kom.map(k => `<details><summary>${k.q}</summary><p>${k.a}</p></details>`).join('')}</div></div>
      <section class="cast"><h2>Jakou známku byste si dali?</h2><div class="rada">${[['1', 'A až B'], ['2', 'C až D'], ['3', 'E'], ['4', 'F']].map(([v, t]) => `<button class="tl dva" type="button" data-z="${v}">${t}</button>`).join('')}</div><p class="maly" style="margin-top:12px">Podle známky se otázka sama označí jako umím, opakovat, nebo neumím. <a href="${odkaz(o)}" target="_blank">Otevřít celou otázku vedle</a></p></section></div></div>`, kr[2]);
    $$('[data-z]').forEach(b => b.onclick = () => {
      const zn = +b.dataset.z, body = $$('.bod:checked').length; z.vys.push({ id: o.id, zn, b: body, c: o.osn.length });
      S.s[o.id] = { v: zn === 1 ? 3 : zn === 4 ? 1 : 2, d: den() }; uloz(); z.i++; z.pozn = '';
      if (z.i < z.los.length) faze(z, 0); else { S.z.unshift({ d: den(), v: z.vys }); S.z = S.z.slice(0, 50); uloz(); vysledek(z.vys); }
    });
  }
  window.scrollTo(0, 0); $('#zh').focus({ preventScroll: true });
}
const ZN = ['', 'A až B', 'C až D', 'E', 'F'];
const radekVys = v => { const o = OT[v.id]; return o ? `<li data-o="${o.o}"><a href="${odkaz(o)}" style="display:grid;grid-template-columns:38px minmax(0,1fr) auto;gap:12px;padding:10px 0;align-items:center;border-bottom:1px solid var(--line);text-decoration:none">${cislo(o)}<span>${o.t}<span class="nalez">Z osnovy zaznělo ${v.b | 0} z ${v.c | 0} bodů</span></span><strong>${ZN[v.zn] || ''}</strong></a></li>` : ''; };
function vysledek(vys) {
  const nej = [...vys].sort((a, b) => a.b / a.c - b.b / b.c)[0];
  ukaz(`<div class="obal uzky"><h1>Máte to za sebou</h1><p style="margin:14px 0 20px">Nejvíc bodů osnovy vypadlo u otázky <a href="${odkaz(OT[nej.id])}">${OT[nej.id].t}</a>. Přečtěte si ji dnes, dokud víte, kde jste se zasekli.</p><ul class="check">${vys.map(radekVys).join('')}</ul><div class="rada" style="margin-top:26px"><a class="tl" href="#/pokrok">Zobrazit pokrok</a><button class="tl dva" id="zn" type="button">Další zkouška</button></div></div>`, 'Výsledek'); $('#zn').onclick = vZkouska;
}

/* ---------- Pokrok ---------- */
function vPokrok() {
  const p = plan(), n = v => D.ot.filter(o => st(o.id) === v).length, kv = Object.values(S.q), dobre = kv.filter(x => x === 1).length;
  ukaz(`<div class="obal"><h1>${n(3) ? `Umíte ${n(3)} z 85 otázek` : 'Zatím nemáte označenou žádnou otázku jako umím'}</h1>
    ${uklada ? '' : '<p class="chyba">Prohlížeč ukládání nepovolil, nejspíš kvůli anonymnímu oknu. Pokrok po zavření zmizí.</p>'}
    <div class="prehled">${OK.map(k => { const v = D.ot.filter(o => o.o === k), u = v.filter(o => st(o.id) === 3).length; return `<div data-o="${k}"><div class="velke">${u} / ${v.length}</div><h3 style="margin-top:6px">${D.okruhy[k]}</h3><div class="mapa">${v.map(o => `<a href="${odkaz(o)}" title="${esc(o.t)}" aria-label="${o.n}. ${esc(o.t)}${STAV[st(o.id)] ? ', ' + STAV[st(o.id)] : ''}">${cislo(o)}</a>`).join('')}</div></div>`; }).join('')}</div>
    <div class="dva-sl"><section class="cast" style="margin-top:0"><h2>Plán do zkoušky</h2><label class="pole" for="datum" style="max-width:220px">Datum zkoušky<input type="date" id="datum" value="${esc(S.dt)}"></label>
      <p style="margin-top:14px">${p.zb === null ? 'Zadejte datum a plán se spočítá.' : p.zb < 0 ? 'Termín už minul. Zadejte nový, pokud vás ještě něco čeká.' : p.zb === 0 ? 'Zkouška je dnes. Nové věci už se neučte, projděte si shrnutí.' : `Zbývá ${p.zb} ${sklon(p.zb, 'den', 'dny', 'dní')} a ${pocet(p.zbyva)}, které ještě neumíte. Vychází to na ${pocet(p.naDen).replace(/^1 otázka/, '1 otázku')} denně. Poslední dny nechává plán volné na opakování.`}</p>
      ${p.dnes.length ? `<h3 style="margin:18px 0 6px">Na dnešek</h3><ul class="check">${p.dnes.map(o => `<li data-o="${o.o}"><a href="${odkaz(o)}" style="display:flex;gap:12px;padding:8px 0;align-items:center;text-decoration:none">${cislo(o)}<span>${o.t}</span></a></li>`).join('')}</ul>` : ''}</section>
    <section class="cast" style="margin-top:0"><h2>Zkoušky nanečisto</h2>${S.z.length ? S.z.slice(0, 5).map(z => `<h3 style="margin:14px 0 2px">${cz(String(z.d))}</h3><ul class="check">${(z.v || []).map(radekVys).join('')}</ul>`).join('') : '<p>Ještě jste žádnou nezkusili. <a href="#/zkouska">Začít první</a></p>'}
      ${kv.length ? `<p style="margin-top:18px">V kvízu máte naposledy správně ${dobre} z ${kv.length} zodpovězených otázek.</p>` : ''}</section></div>
    <section class="cast"><h2>Přenést do jiného zařízení</h2><p style="max-width:65ch">Pokrok je uložený jen v tomto prohlížeči. Stáhněte si ho do souboru a na druhém zařízení ho nahrajte.</p><div class="rada"><button class="tl dva" id="exp" type="button">Stáhnout pokrok</button><button class="tl dva" id="impb" type="button">Nahrát pokrok</button><input type="file" id="imp" accept="application/json,.json" hidden><button class="tl dva" id="smaz" type="button">Smazat vše</button></div><p id="zpr" role="status" style="margin-top:12px"></p></section></div>`, 'Pokrok');
  $('#datum').onchange = e => { S.dt = e.target.value; uloz(); vPokrok(); };
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `szz-pokrok-${den()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); $('#zpr').textContent = 'Soubor je ve stažených.'; };
  $('#impb').onclick = () => $('#imp').click();
  $('#imp').onchange = async e => {
    try { const x = JSON.parse(await e.target.files[0].text()); if (!x || typeof x.s !== 'object') throw 0; S = vycisti(x); uloz(); vPokrok(); $('#zpr').textContent = 'Pokrok je nahraný.'; }
    catch (_) { $('#zpr').textContent = 'Tenhle soubor nejde přečíst. Vyberte soubor szz-pokrok, který jste stáhli z této aplikace.'; }
  };
  $('#smaz').onclick = () => { if ($('#smaz').dataset.j) { S = PRAZDNY(); uloz(); vPokrok(); $('#zpr').textContent = 'Pokrok je smazaný.'; } else { $('#smaz').dataset.j = 1; $('#smaz').textContent = 'Opravdu smazat vše?'; $('#zpr').textContent = 'Smažou se označené otázky, kartičky, vlastní příklady i výsledky. Vrátit to nejde.'; } };
}
function vycisti(x) {  // z nahraného souboru převezme jen známé hodnoty
  const c = PRAZDNY(), dat = d => /^\d{4}-\d\d-\d\d$/.test(d) ? d : '';
  for (const [k, v] of Object.entries(x.s || {})) if (OT[k] && [1, 2, 3].includes(v?.v)) c.s[k] = { v: v.v, d: dat(v.d) || den() };
  for (const [k, v] of Object.entries(x.k || {})) if (/^\w+-\d+(k\d+|p:.+)$/.test(k) && OT[k.split(/[kp](?=\d|:)/)[0]] && dat(v?.d)) c.k[k] = { b: Math.min(5, Math.max(0, v.b | 0)), d: v.d };
  for (const [k, v] of Object.entries(x.q || {})) if (v === 0 || v === 1) c.q[k] = v;
  for (const [k, v] of Object.entries(x.pz || {})) if (OT[k] && typeof v === 'string') c.pz[k] = v;
  c.z = (Array.isArray(x.z) ? x.z : []).filter(z => dat(z?.d) && Array.isArray(z.v)).map(z => ({ d: z.d, v: z.v.filter(v => OT[v?.id]).map(v => ({ id: v.id, zn: v.zn | 0, b: v.b | 0, c: v.c | 0 })) })).slice(0, 50);
  c.dt = dat(x.dt); if (['light', 'dark'].includes(x.tema)) c.tema = x.tema; return c;
}

const vNic = () => ukaz('<div class="obal uzky"><h1>Tahle stránka tu není</h1><p style="margin:14px 0"><a href="#/">Zpět na otázky</a></p></div>', 'Nenalezeno');

/* ---------- směrování, klávesy, vzhled ---------- */
let prvni = true;
function jdi() {
  if (location.hash === '#obsah') { main.focus(); return; }
  const [r = '', a, b] = location.hash.replace(/^#\/?/, '').split('/');
  ({ '': vOtazky, otazka: vOtazka, karticky: vKarticky, kviz: vKviz, zkouska: vZkouska, pokrok: vPokrok }[r] || vNic)(a, b);
  $$('#nav a').forEach(l => l.dataset.r === r || (r === 'otazka' && !l.dataset.r) ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
  if (!prvni) { window.scrollTo(0, 0); if (!main.contains(document.activeElement)) main.focus({ preventScroll: true }); } prvni = false;
}
addEventListener('hashchange', jdi);
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; klavesy?.(e); });
const tmavy = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark';
const tt = () => $('#tema').textContent = tmavy() ? 'Světlý režim' : 'Tmavý režim';
$('#tema').onclick = () => { S.tema = document.documentElement.dataset.theme = tmavy() ? 'light' : 'dark'; uloz(); tt(); }; tt();
jdi();
}
