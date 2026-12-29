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

/* ---------- uložený pokrok (v prohlížeči, po přihlášení i v účtu) ---------- */
const KLIC = 'szz2027', PRAZDNY = () => ({ s: {}, k: {}, q: {}, z: [], pz: {}, dt: '2027-05-24', nast: {}, v: {}, a: {} });
/* a = dny, kdy se člověk učil. Starší uložená data je nemají, odvodí se z označených otázek a zkoušek. */
const dnyUceni = x => x.a || Object.fromEntries([...Object.values(x.s || {}), ...(Array.isArray(x.z) ? x.z : [])].map(v => [v?.d, 1]));
const nactiS = () => { const x = JSON.parse(localStorage.getItem(KLIC) || '{}'); return Object.assign(PRAZDNY(), x, { a: dnyUceni(x) }); };
let S = PRAZDNY(), uklada = true;
try { S = nactiS(); } catch (e) { uklada = false; }
const TERMIN = '2027-05-24', DISK = 'https://drive.google.com/drive/folders/1IwhnG3OHh18PssVrekQS8YcbHvA6LWD3?usp=sharing';
S.dt ||= TERMIN;
/* předvolby: jed = jednotka odpočtu, zob = zobrazení otázek, pis = velikost textu, okr = okruhy */
const VOLBY = { jed: ['dny', 'tydny', 'sekundy'], zob: ['zadani', 'nazvy', 'cisla'], pis: ['mensi', 'bezna', 'vetsi'] };
const pf = k => S.v[k] || { jed: 'dny', zob: 'zadani', pis: 'bezna' }[k];
const moje = () => { const v = OK.filter(k => (S.v.okr || OK).includes(k)); return v.length ? v : OK; };
const nastavPf = (k, v) => { S.v[k] = v; uloz(); if (k === 'pis') document.documentElement.dataset.pis = v; };
const zapis = () => { try { localStorage.setItem(KLIC, JSON.stringify(S)); } catch (e) { uklada = false; } };
const uloz = () => { zapis(); naplanuj(); };
const uceni = () => { S.a[den()] = 1; };
const st = id => S.s[id]?.v || 0;
const nastavStav = (id, v) => { if (st(id) === v) delete S.s[id]; else { S.s[id] = { v, d: den() }; uceni(); } uloz(); };

const rekni = t => { $('#hlas').textContent = ''; setTimeout(() => $('#hlas').textContent = t, 30); };
let klavesy = null, uklid = null, obnov = null;  // obnov = jak překreslit stránku, když přijdou změny z jiného zařízení
function ukaz(html, titul) {
  uklid?.(); uklid = null; klavesy = null; obnov = null; main.innerHTML = html;
  document.title = titul ? titul + ' | SZZ 2027' : 'SZZ 2027';
}
const cislo = (o, extra = '') => `<span class="cis" data-s="${st(o.id)}"${extra}><em>${o.n}</em></span>`;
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
function streakVeta() {
  const { n, ma } = streak();
  return !n ? 'Streak začne první označenou otázkou, kartičkou nebo kvízem.' : ma ? `Streak: <strong>${dnu(n)} v řadě</strong>. Dnešek už máte.` : `Streak: <strong>${dnu(n)} v řadě</strong>. Dnes ještě chybí, stačí jedna otázka nebo kartička.`;
}
function kalendar() {  // posledních 12 týdnů, sloupec = týden od pondělí
  const dnes = den(), po = plus(dnes, -((plus(dnes, 0).getDay() + 6) % 7) - 77), t = []; let k = 0;
  for (let i = 0; i < 84; i++) { const d = den(plus(den(po), i)); if (S.a[d]) k++; t.push(`<i class="${S.a[d] ? 'ano' : ''}${d === dnes ? ' dnes-je' : ''}${d > dnes ? ' bude' : ''}" title="${cz(d)}"></i>`); }
  return `<div class="kal" role="img" aria-label="Za posledních 12 týdnů jste se učili ${k} ${sklon(k, 'den', 'dny', 'dní')}">${t.join('')}</div>`;
}

/* ---------- Úvod: odpočet, dnešek, nastavení ---------- */
const MES = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'];
const tis = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const plus = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return x; };
function carky(p) {  // jedna čárka = jeden den, u vzdáleného termínu týden
  const krok = p.zb > 240 ? 7 : 1, n = Math.ceil(p.zb / krok), sk = [];
  for (let i = 0; i <= n; i++) {
    const d = plus(den(), Math.min(i * krok, p.zb)), m = d.getMonth(), kl = d.getFullYear() * 12 + m;
    if (!sk.length || sk[sk.length - 1].kl !== kl) sk.push({ kl, m, t: '' });
    const g = sk[sk.length - 1]; g.n = (g.n || 0) + 1;
    g.t += `<i class="${i === n ? 'cil' : i === 0 ? 'dnesek' : p.zb - i * krok <= p.volno ? 'op' : ''}${krok === 1 && d.getDay() === 1 ? ' po' : ''}"></i>`;
  }
  return `<div class="cary${krok > 1 ? ' tydne' : ''}" role="img" aria-label="Od dneška do ${cz(S.dt)} ${sklon(p.zb, 'zbývá', 'zbývají', 'zbývá')} ${p.zb} ${sklon(p.zb, 'den', 'dny', 'dní')}">${sk.map(g => `<div style="--n:${g.n}"${g.n < 8 && sk.length > 1 ? ' class="kratky"' : ''}><div>${g.t}</div><span>${MES[g.m]}</span></div>`).join('')}</div>
    <p class="maly">Jedna čárka je jeden ${krok > 1 ? 'týden' : 'den'}. Červená je den zkoušky${p.volno ? '. Slabší dny před ní si nechte na opakování' : ''}.</p>`;
}
function vUvod() {
  const p = plan(), cil = +new Date(S.dt + 'T00:00'), minut = Math.round(D.ot.reduce((a, o) => a + o.min, 0) / D.ot.length);
  const cislice = () => {
    const s = Math.max(0, Math.floor((cil - Date.now()) / 1000)), t = Math.floor(p.zb / 7), z = p.zb % 7;
    return pf('jed') === 'sekundy' ? [tis(s), s === 1 ? 'sekunda' : s > 1 && s < 5 ? 'sekundy' : 'sekund'] : pf('jed') === 'tydny' && t ? [t, sklon(t, 'týden', 'týdny', 'týdnů') + (z ? ` a ${z} ${sklon(z, 'den', 'dny', 'dní')}` : '')] : [p.zb, sklon(p.zb, 'den', 'dny', 'dní')];
  };
  const termin = `<label class="pole termin" for="datum"><span>Termín zkoušky</span><input type="date" id="datum" value="${esc(S.dt)}" min="${den()}"></label>`;
  const hlava = p.zb > 0 ? `<h1><span class="do" id="slo">Do státnic zbývá</span> <span class="cifra" data-j="${pf('jed')}"><b id="cif"></b> <small id="jed"></small></span></h1>
      <div class="rada ovladani"><div class="volby segment" role="radiogroup" aria-label="Odpočet zobrazit v">${[['dny', 'Dny'], ['tydny', 'Týdny'], ['sekundy', 'Sekundy']].map(([h, t]) => `<label><input type="radio" name="jed" value="${h}"${pf('jed') === h ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>${termin}</div>${carky(p)}`
    : `<h1><span class="cifra slovo"><b>${p.zb === 0 ? 'Dnes' : 'Hotovo'}</b></span></h1><p>${p.zb === 0 ? 'Státnice jsou dnes. Nové věci už se neučte, projděte si shrnutí. Hodně štěstí.' : 'Termín už minul. Pokud vás ještě něco čeká, nastavte si nový.'}</p><div class="rada ovladani">${termin}</div>`;
  ukaz(`<div class="obal uvodni"><section class="odpocet">${hlava}</section>
    <section class="denik"><p>Den má 86 400 sekund. Dnes jich zbývá <strong id="zbs"></strong>. Přečíst jednu otázku jich zabere asi ${tis(minut * 60)}.</p><div class="postup" aria-hidden="true"><i id="zbd"></i></div><p class="streak">${streakVeta()}</p></section>
    <div class="dva-sl"><section><h2>Na dnešek</h2>
      <p>${p.zbyva === 0 ? 'Umíte všechno, co jste si vybrali. Zkuste <a href="#/zkouska">zkoušku nanečisto</a>.' : p.zb > 0 ? `Ještě neumíte ${pocet(p.zbyva).replace(/^1 otázka/, '1 otázku')}. Do termínu to vychází na ${pocet(p.naDen).replace(/^1 otázka/, '1 otázku')} denně.` : `Ještě neumíte ${pocet(p.zbyva).replace(/^1 otázka/, '1 otázku')}.`}</p>
      ${p.dnes.length ? `<ul class="check">${p.dnes.slice(0, 5).map(o => `<li data-o="${o.o}"><a class="radek" href="${odkaz(o)}">${cislo(o)}<span>${o.t}${popisStavu(o)}</span></a></li>`).join('')}</ul>` : ''}
      <div class="rada" style="margin-top:20px">${p.dnes.length ? `<a class="tl" href="${odkaz(p.dnes[0])}">Začít první otázkou</a>` : ''}<a class="tl dva" href="#/otazky">Všechny otázky</a></div></section>
    <section id="nastav"><h2>Nastavení</h2>
      ${volbaOkruhu(moje()).replace('Okruhy', 'Které okruhy se učím')}${volba('zob', 'Jak zobrazit seznam otázek', ZOB, pf('zob'))}${volba('pis', 'Velikost textu', [['mensi', 'Menší'], ['bezna', 'Běžná'], ['vetsi', 'Větší']], pf('pis'))}
      <p class="maly" id="npz" role="status">${U.rt ? 'Ukládá se samo, v prohlížeči i ve vašem <a href="#/ucet">účtu</a>.' : 'Ukládá se samo v tomto prohlížeči. Když se <a href="#/ucet">přihlásíte</a>, budete ho mít i v mobilu.'}</p></section></div>
    <div class="dva-sl spodek"><section><h2>Textbank</h2><p>Celé okruhy jsou i ve Wordu. Můžete si je stáhnout, vytisknout nebo si do nich dopisovat.</p><a class="tl dva" href="${DISK}" target="_blank" rel="noopener">Otevřít textbank na Disku</a></section>
    <section><h2>Něco nesedí nebo chybí?</h2><p>Napište mi, co opravit nebo přidat. Pomůže to všem, kdo se z toho učí.</p><a class="tl dva" href="#/napsat">Napsat mi</a></section></div>
    <section class="oapl"><h2>Co je SZZ 2027</h2><p>SZZ 2027 je bezplatná aplikace pro studenty, kteří se připravují na státnice z podnikání a managementu. Najdete v ní 85 zpracovaných otázek, kartičky, kvíz a zkoušku nanečisto.</p><p>Přihlásit se můžete přes Google nebo e-mailem, ale nemusíte. Účet slouží jen k tomu, aby se váš progress uložil a našli jste ho i na jiném zařízení. Co přesně se ukládá, popisuje <a href="soukromi.html">Ochrana soukromí</a>.</p></section></div>`);
  const kresli = () => {
    if (den() !== dnesek) return vUvod();
    if ($('#cif')) { const [c, j] = cislice(); $('#cif').textContent = c; $('#jed').textContent = j; $('#slo').textContent = 'Do státnic ' + (c >= 2 && c <= 4 ? 'zbývají' : 'zbývá'); }
    const pul = new Date(); pul.setHours(24, 0, 0, 0); const z = Math.min(86400, Math.round((pul - Date.now()) / 1000)); $('#zbs').textContent = tis(z); $('#zbd').style.width = z / 864 + '%';
  }, dnesek = den();
  kresli(); const t = setInterval(kresli, 1000); uklid = () => clearInterval(t); obnov = vUvod;
  $$('[name=jed]').forEach(i => i.onchange = () => { nastavPf('jed', i.value); $('.cifra').dataset.j = i.value; kresli(); });
  $('#datum').onchange = e => { if (e.target.value < den()) return; S.dt = e.target.value; uloz(); vUvod(); $('#datum').focus({ preventScroll: true }); };
  $$('[name=ok]').forEach(i => i.onchange = () => { const v = zvol('ok'); if (!v.length) { i.checked = true; $('#npz').textContent = 'Aspoň jeden okruh musí zůstat vybraný.'; return; } for (const k in S.nast) delete S.nast[k].ok; nastavPf('okr', v); const h = i.value; vUvod(); $(`[name=ok][value=${h}]`).focus({ preventScroll: true }); });
  for (const k of ['zob', 'pis']) $$(`[name=${k}]`).forEach(i => i.onchange = () => { nastavPf(k, i.value); $('#npz').textContent = 'Uloženo.'; });
}
const ZOB = [['zadani', 'Název a plné zadání'], ['nazvy', 'Jen název'], ['cisla', 'Jen čísla']];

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
    return `<section class="okruh" data-o="${ok}"><header><h2>${D.okruhy[ok]}</h2><p>Umíte ${um} z ${vse.length}</p><div class="mira"><i style="width:${um / vse.length * 100}%"></i></div></header><ol class="${zob}">` +
      vid.map(o => zob === 'cisla' ? `<li><a href="${odkaz(o)}" title="${esc(o.t)}" aria-label="${o.n}. ${esc(o.t)}${STAV[st(o.id)] ? ', ' + STAV[st(o.id)] : ''}">${cislo(o)}</a></li>` : `<li><a href="${odkaz(o)}">${cislo(o)}<span><b>${o.t}</b>${popisStavu(o)}${zob === 'zadani' ? `<span class="zadani">${esc(o.to)}</span>` : ''}${t && !hledej(o).nadpis.includes(t) ? `<span class="nalez">${uryvek(o, t)}</span>` : ''}</span></a></li>`).join('') + '</ol></section>';
  }).join('');
  $('#okruhy').innerHTML = h || '<p class="prazdno">Nic takového tu není. Zkuste kratší slovo, stačí i část („elast“).</p>';
  $('.uvod').classList.toggle('hleda', !!t);
  if (t) rekni(`Nalezeno: ${pocet(celkem)}`);
}
function vOtazky() {
  const p = plan(), mo = moje();
  ukaz(`<div class="obal"><div class="uvod"><div><h1>85 otázek ke státnicím</h1>
    <p>Pořadí i znění odpovídá oficiálním tematickým okruhům školy. Otázku si přečtěte, zkuste ji říct nahlas a pak ji označte.</p></div>
    ${p.dnes.length ? `<div class="dnes"><b>Na dnešek ${sklon(p.dnes.length, 'vychází', 'vycházejí', 'vychází')} ${pocet(p.dnes.length)}</b><ol>${p.dnes.slice(0, 3).map(o => `<li data-o="${o.o}"><a href="${odkaz(o)}">${cislo(o)}<span>${o.t}</span></a></li>`).join('')}</ol>${p.dnes.length > 3 ? '<p style="margin-top:8px"><a href="#/progress">Celý dnešní plán</a></p>' : ''}</div>` : ''}</div>
    <div class="hledani"><label class="skryte" for="hl">Hledat v otázkách</label><input type="search" id="hl" placeholder="Hledat: elasticita, SWOT, cash flow…" value="${esc(filtr.t)}">
    <label class="skryte" for="fs">Které otázky</label><select id="fs"><option value="vse">Všechny otázky</option><option value="0">Ještě neoznačené</option><option value="1">Neumím</option><option value="2">Opakovat</option><option value="3">Umím</option></select>
    <label class="skryte" for="zo">Zobrazení</label><select id="zo">${ZOB.map(([h, t]) => `<option value="${h}">${t}</option>`).join('')}</select></div>
    <div class="vysv" aria-hidden="true"><span><i class="cis" data-s="0"></i>neoznačeno</span><span><i class="cis" data-s="1"></i>neumím</span><span><i class="cis" data-s="2"></i>opakovat</span><span><i class="cis" data-s="3"></i>umím</span></div>
    ${mo.length < OK.length ? `<p class="maly">Vidíte jen okruhy, které máte zvolené v <a href="#/">nastavení</a>.</p>` : ''}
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
  ukaz(`<div data-o="${ok}"><div class="pas"><div class="obal"><p class="cesta"><a href="#/otazky">Otázky</a> / <span class="barva">${D.okruhy[ok]}, ${o.n}. otázka</span>, asi ${o.min} ${sklon(o.min, 'minuta', 'minuty', 'minut')} čtení</p>
    <h1>${o.t}</h1><p class="zneni"><strong>Oficiální zadání.</strong> ${esc(o.to)}</p></div></div>
    <div class="obal cteni"><article class="text"><div class="box shrnuti"><p><strong>Shrnutí.</strong> ${o.shr}</p></div>
    <ol class="osnova" aria-label="Osnova odpovědi">${o.osn.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${o.html}
    <div class="pozn"><h2>Můj vlastní příklad</h2><p><label for="pz">Komise se na příklad často zeptá. Napište si sem ten svůj: z práce, z brigády nebo z obchodu, kam chodíte.</label></p><textarea id="pz" maxlength="5000"></textarea><p class="maly" id="pzs">${U.rt ? 'Ukládá se samo, v prohlížeči i ve vašem účtu.' : 'Ukládá se samo, jen ve vašem prohlížeči.'}</p></div>
    <div class="zdroje"><strong>Zdroje a odkazy</strong><ul>${o.zdr.map(z => `<li>${z}</li>`).join('')}</ul><p><a href="#/napsat/${o.id}">Nahlásit chybu v této otázce</a></p></div>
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
  obnov = () => { stavy(); const t = S.pz[o.id] || ''; if (pz.value.trim() !== t.trim()) { const zk = pz.value.length - pz.selectionEnd; pz.value = t; pz.selectionStart = pz.selectionEnd = Math.max(0, t.length - zk); } };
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
  const o = OT[id], n = Object.assign({ ok: moje(), typ: 'kom', jen: 'vse', poc: 20 }, S.nast.k), dnes = den();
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
      ukaz(`<div class="obal uzky"><h1>Hotovo</h1><p style="margin:14px 0 22px">Prošli jste ${puvodne} ${sklon(puvodne, 'kartičku', 'kartičky', 'kartiček')}. Na první pokus jste jich věděli ${vys[3]}, napůl ${vys[2]} a ${vys[1]} se vám vrátilo.</p><div class="rada"><button class="tl" id="zn" type="button">Další kartičky</button><a class="tl dva" href="#/progress">Progress</a></div></div>`, 'Kartičky');
      $('#zn').onclick = () => { location.hash === zpet || zpet !== '#/karticky' ? (location.hash = zpet, zpet === '#/karticky' && vKarticky()) : location.hash = zpet; }; $('#zn').focus(); return;
    }
    const k = bal[i];
    ukaz(`<div class="obal uzky"><div class="rada" style="justify-content:space-between;margin-bottom:12px"><span class="maly">${i + 1} z ${bal.length}</span><a class="maly" href="${zpet}" id="kon">Ukončit</a></div><div class="postup"><i style="width:${i / bal.length * 100}%"></i></div>
      <div class="karta" data-o="${k.o.o}"><div class="odkud">${D.okruhy[k.o.o]}, ${k.o.n}. otázka${k.c ? ': ' + esc(k.c) : ''}</div><div class="co" id="co" tabindex="-1">${k.p}</div>${ot ? `<div class="odp">${k.typ === 'poj' ? k.v[0].toUpperCase() + k.v.slice(1) : k.v}</div>` : ''}</div>
      ${ot ? `<div class="trojka"><button class="tl dva" data-h="1" type="button">Nevím <small>znovu dnes</small></button><button class="tl dva" data-h="2" type="button">Napůl <small>zítra</small></button><button class="tl" data-h="3" type="button">Vím <small>za ${INTERVAL[Math.min(5, (S.k[k.id]?.b || 0) + 1)] || 1} ${sklon(INTERVAL[Math.min(5, (S.k[k.id]?.b || 0) + 1)], 'den', 'dny', 'dní')}</small></button></div><p class="maly" style="margin-top:14px"><a href="${odkaz(k.o)}">Přečíst celou otázku</a></p>` : `<button class="tl" id="oto" type="button" style="width:100%">Ukázat odpověď <kbd>mezerník</kbd></button>`}</div>`, 'Kartičky');
    const hod = h => {
      const b = S.k[k.id]?.b || 0, nb = h === 3 ? Math.min(5, b + 1) : h === 2 ? Math.max(1, b - 1) : 0;
      S.k[k.id] = { b: nb, d: zaDni(h === 1 ? 0 : h === 2 ? 1 : INTERVAL[nb]) }; uceni(); uloz();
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
      if (hot || !b) return; hot = true; const x = +b.dataset.x, d = x === q.s; S.q[kid(q)] = d ? 1 : 0; uceni(); uloz(); if (!d) zle.push(q);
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
  const hl = `<div class="pas"><div class="obal"><p class="cesta"><span class="barva">${D.okruhy[o.o]}, ${o.n}. otázka</span> (${z.i + 1} z ${z.los.length})</p><h1 id="zh" tabindex="-1">${o.t}</h1><p class="zneni">${esc(o.to)}</p></div></div>`;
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
      S.s[o.id] = { v: zn === 1 ? 3 : zn === 4 ? 1 : 2, d: den() }; uceni(); uloz(); z.i++; z.pozn = '';
      if (z.i < z.los.length) faze(z, 0); else { S.z.unshift({ d: den(), v: z.vys }); S.z = S.z.slice(0, 50); uloz(); vysledek(z.vys); }
    });
  }
  window.scrollTo(0, 0); $('#zh').focus({ preventScroll: true });
}
const ZN = ['', 'A až B', 'C až D', 'E', 'F'];
const radekVys = v => { const o = OT[v.id]; return o ? `<li data-o="${o.o}"><a href="${odkaz(o)}" style="display:grid;grid-template-columns:38px minmax(0,1fr) auto;gap:12px;padding:10px 0;align-items:center;border-bottom:1px solid var(--line);text-decoration:none">${cislo(o)}<span>${o.t}<span class="nalez">Z osnovy zaznělo ${v.b | 0} z ${v.c | 0} bodů</span></span><strong>${ZN[v.zn] || ''}</strong></a></li>` : ''; };
function vysledek(vys) {
  const nej = [...vys].sort((a, b) => a.b / a.c - b.b / b.c)[0];
  ukaz(`<div class="obal uzky"><h1>Máte to za sebou</h1><p style="margin:14px 0 20px">Nejvíc bodů osnovy vypadlo u otázky <a href="${odkaz(OT[nej.id])}">${OT[nej.id].t}</a>. Přečtěte si ji dnes, dokud víte, kde jste se zasekli.</p><ul class="check">${vys.map(radekVys).join('')}</ul><div class="rada" style="margin-top:26px"><a class="tl" href="#/progress">Zobrazit progress</a><button class="tl dva" id="zn" type="button">Další zkouška</button></div></div>`, 'Výsledek'); $('#zn').onclick = vZkouska;
}

/* ---------- Progress ---------- */
function vPokrok() {
  const p = plan(), n = v => D.ot.filter(o => st(o.id) === v).length, kv = Object.values(S.q), dobre = kv.filter(x => x === 1).length, sr = streak();
  ukaz(`<div class="obal"><h1>${n(3) ? `Umíte ${n(3)} z 85 otázek` : 'Zatím nemáte označenou žádnou otázku jako umím'}</h1>
    ${uklada ? '' : '<p class="chyba">Prohlížeč ukládání nepovolil, nejspíš kvůli anonymnímu oknu. Progress po zavření zmizí.</p>'}
    <div class="prehled">${OK.map(k => { const v = D.ot.filter(o => o.o === k), u = v.filter(o => st(o.id) === 3).length; return `<div data-o="${k}"><div class="velke">${u} / ${v.length}</div><h3 style="margin-top:6px">${D.okruhy[k]}</h3><div class="mapa">${v.map(o => `<a href="${odkaz(o)}" title="${esc(o.t)}" aria-label="${o.n}. ${esc(o.t)}${STAV[st(o.id)] ? ', ' + STAV[st(o.id)] : ''}">${cislo(o)}</a>`).join('')}</div></div>`; }).join('')}</div>
    <div class="dva-sl"><section class="cast" style="margin-top:0"><h2>Plán do zkoušky</h2><label class="pole" for="datum" style="max-width:220px">Datum zkoušky<input type="date" id="datum" value="${esc(S.dt)}"></label>
      <p style="margin-top:14px">${p.zb < 0 ? 'Termín už minul. Zadejte nový, pokud vás ještě něco čeká.' : p.zb === 0 ? 'Zkouška je dnes. Nové věci už se neučte, projděte si shrnutí.' : `Zbývá ${p.zb} ${sklon(p.zb, 'den', 'dny', 'dní')} a ${pocet(p.zbyva)}, které ještě neumíte. Vychází to na ${pocet(p.naDen).replace(/^1 otázka/, '1 otázku')} denně. Poslední dny nechává plán volné na opakování.`}</p>
      ${p.dnes.length ? `<h3 style="margin:18px 0 6px">Na dnešek</h3><ul class="check">${p.dnes.map(o => `<li data-o="${o.o}"><a href="${odkaz(o)}" style="display:flex;gap:12px;padding:8px 0;align-items:center;text-decoration:none">${cislo(o)}<span>${o.t}</span></a></li>`).join('')}</ul>` : ''}</section>
    <section class="cast" style="margin-top:0"><h2>Zkoušky nanečisto</h2>${S.z.length ? S.z.slice(0, 5).map(z => `<h3 style="margin:14px 0 2px">${cz(String(z.d))}</h3><ul class="check">${(z.v || []).map(radekVys).join('')}</ul>`).join('') : '<p>Ještě jste žádnou nezkusili. <a href="#/zkouska">Začít první</a></p>'}
      ${kv.length ? `<p style="margin-top:18px">V kvízu máte naposledy správně ${dobre} z ${kv.length} zodpovězených otázek.</p>` : ''}</section></div>
    <section class="cast dva-sl"><div><h2>Streak</h2><div class="velke">${dnu(sr.n)}</div><p style="margin-top:12px">${sr.n && !sr.ma ? 'Dnes ještě chybí. ' : ''}${sr.nej > sr.n ? `Nejdelší jste měli ${dnu(sr.nej)}. ` : ''}Den se počítá, když označíte otázku, otočíte kartičku, odpovíte v kvízu nebo dokončíte zkoušku.</p></div><div><h3 style="margin-bottom:12px">Posledních 12 týdnů</h3>${kalendar()}</div></section>
    <section class="cast"><h2>Přenést do jiného zařízení</h2><p style="max-width:65ch">${U.rt ? 'Progress máte i v <a href="#/ucet">účtu</a>, takže na druhém zařízení se stačí přihlásit. Soubor se hodí jako záloha.' : 'Progress je uložený jen v tomto prohlížeči. Nejjednodušší je <a href="#/ucet">přihlásit se</a> na obou zařízeních. Bez účtu si ho stáhněte do souboru a na druhém zařízení ho nahrajte.'}</p><div class="rada"><button class="tl dva" id="exp" type="button">Stáhnout progress</button><button class="tl dva" id="impb" type="button">Nahrát progress</button><input type="file" id="imp" accept="application/json,.json" hidden><button class="tl dva" id="smaz" type="button">Smazat vše</button></div><p id="zpr" role="status" style="margin-top:12px"></p></section></div>`, 'Progress');
  obnov = vPokrok;
  $('#datum').onchange = e => { S.dt = e.target.value || TERMIN; uloz(); vPokrok(); $('#datum').focus({ preventScroll: true }); };
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `szz-progress-${den()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); $('#zpr').textContent = 'Soubor je ve stažených.'; };
  $('#impb').onclick = () => $('#imp').click();
  $('#imp').onchange = async e => {
    try { const x = JSON.parse(await e.target.files[0].text()); if (!x || typeof x.s !== 'object') throw 0; S = vycisti(x); uloz(); vzhled(); vPokrok(); $('#zpr').textContent = 'Progress je nahraný.'; }
    catch (_) { $('#zpr').textContent = 'Tenhle soubor nejde přečíst. Vyberte soubor szz-progress, který jste stáhli z této aplikace.'; }
  };
  $('#smaz').onclick = () => { if ($('#smaz').dataset.j) { S = Object.assign(PRAZDNY(), { v: S.v, tema: S.tema, dt: S.dt }); uloz(); vPokrok(); $('#zpr').textContent = 'Progress je smazaný.'; } else { $('#smaz').dataset.j = 1; $('#smaz').textContent = 'Opravdu smazat vše?'; $('#zpr').textContent = 'Smažou se označené otázky, kartičky, streak, vlastní příklady i výsledky' + (U.rt ? ', tady i v účtu' : '') + '. Vrátit to nejde.'; } };
}
function vycisti(x) {  // z nahraného souboru nebo z účtu převezme jen známé hodnoty
  const c = PRAZDNY(), dat = d => /^\d{4}-\d\d-\d\d$/.test(d) ? d : '';
  for (const [k, v] of Object.entries(x.s || {})) if (OT[k] && [1, 2, 3].includes(v?.v)) c.s[k] = { v: v.v, d: dat(v.d) || den() };
  for (const [k, v] of Object.entries(x.k || {})) if (/^\w+-\d+(k\d+|p:.+)$/.test(k) && OT[k.split(/[kp](?=\d|:)/)[0]] && dat(v?.d)) c.k[k] = { b: Math.min(5, Math.max(0, v.b | 0)), d: v.d };
  for (const [k, v] of Object.entries(x.q || {})) if (v === 0 || v === 1) c.q[k] = v;
  for (const [k, v] of Object.entries(x.pz || {})) if (OT[k] && typeof v === 'string' && v.trim()) c.pz[k] = v.slice(0, 12000);
  for (const k of Object.keys(dnyUceni(x)).filter(dat).sort().slice(-800)) c.a[k] = 1;
  c.z = (Array.isArray(x.z) ? x.z : []).filter(z => dat(z?.d) && Array.isArray(z.v)).map(z => ({ d: z.d, v: z.v.filter(v => OT[v?.id]).map(v => ({ id: v.id, zn: v.zn | 0, b: v.b | 0, c: v.c | 0 })) })).slice(0, 50);
  c.dt = dat(x.dt) || TERMIN; for (const k in VOLBY) if (VOLBY[k].includes(x.v?.[k])) c.v[k] = x.v[k];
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
  const prvni = !b, v = PRAZDNY(); b ||= PRAZDNY();
  const jedna = (b, l, r, spor) => { const [B, L, R] = [b, l, r].map(kanon); return L === B || L === R ? r : R === B ? l : l === undefined ? r : r === undefined ? l : spor(l, r); };
  const novejsi = (l, r) => prvni ? r : l;
  const spory = {
    s: (l, r) => r.d > l.d ? r : l, k: (l, r) => r.b < l.b ? r : l, q: Math.min, a: () => 1, v: novejsi, nast: novejsi,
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
    const r = v ? vycisti(v.data) : PRAZDNY(), n = slouc(v ? U.b : null, vycisti(S), r);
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
  try { await zamek(sync); ukazStav(''); return true; }
  catch (e) { ukazStav(e.konec ? 'odhlaseno' : 'chyba'); if (U.rt) casovac = setTimeout(synchronizuj, 6e4); return false; }
}
function naplanuj() { if (U.rt) { clearTimeout(casovac); casovac = setTimeout(synchronizuj, 3000); } }
function ukazStav(s) {
  stavU = s; if (s === 'odhlaseno' && $('#ucet')) return vUcet(); const e = $('#ust'); if (!e) return;
  e.textContent = s === 'bezi' ? 'Ukládám…' : s === 'offline' ? 'Jste bez internetu. Změny jsou v prohlížeči a do účtu se uloží, až se připojíte.' : s === 'chyba' ? 'Účet teď neodpovídá. Změny jsou v prohlížeči, zkusím to znovu.' : U.cas ? `Uloženo ${den(new Date(U.cas)) === den() ? 'dnes' : cz(den(new Date(U.cas)))} v ${new Date(U.cas).toLocaleTimeString('cs', { hour: 'numeric', minute: '2-digit' })}.` : '';
}
addEventListener('online', synchronizuj);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { if (casovac) synchronizuj(); return; }
  try { S = nactiS(); U = nactiU(); } catch (e) { return; } if (Date.now() - (U.cas || 0) > 6e4) synchronizuj();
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
    S = Object.assign(PRAZDNY(), o.s || { tema: S.tema }); zapis(); U = { b: o.b }; localStorage.removeItem(`${UK}-${r.user.id}`);
  }
  relace(r); zapisU();
}
function navrat() {
  if (!location.hash || location.hash.startsWith('#/')) return;
  const h = new URLSearchParams(location.hash.slice(1)), doklad = h.get('id_token'), chyba = h.get('error'); if (!doklad && !chyba) return;
  let t = null; try { t = JSON.parse(sessionStorage.getItem(PK)); sessionStorage.removeItem(PK); } catch (e) { /* bez tajemství se nepřihlásí */ }
  history.replaceState(null, '', location.pathname + '#/ucet');
  if (!doklad || !t || t.state !== h.get('state')) { zpravaU = chyba === 'access_denied' ? 'Přihlášení jste zrušili.' : 'Přihlášení se nepovedlo. Zkuste to prosím znovu.'; return; }
  zpravaU = 'Přihlašuji…';
  zamek(async () => {
    prijmi(await sb('/auth/v1/token?grant_type=id_token', { telo: { provider: 'google', id_token: doklad, nonce: t.nonce } }));
  }).then(() => { zpravaU = ''; if ($('#ucet')) vUcet(); vzhled(); return synchronizuj(); }, () => { zpravaU = 'Přihlášení se nepovedlo. Zkuste to prosím znovu.'; if ($('#ucet')) vUcet(); });
}
const G = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9z"/></svg>';
/* Účet na e-mail a heslo. Krok: prihlaseni, registrace, kod (potvrzení e-mailu), zapomenute, obnova (kód a nové heslo). */
let krok = 'prihlaseni', udaj = { email: '', prez: '' }, obnovena = null;
const CHYBY = { invalid_credentials: 'E-mail nebo heslo nesedí.', otp_expired: 'Kód nesedí, nebo už vypršel. Nechte si poslat nový.', weak_password: 'Heslo je moc jednoduché. Zkuste delší.', same_password: 'Nové heslo musí být jiné než to staré.', user_already_exists: 'S tímhle e-mailem už účet existuje. Přihlaste se.', over_email_send_rate_limit: 'Další e-mail teď poslat nejde. Zkuste to prosím za chvíli.', over_request_rate_limit: 'Zkoušíte to moc často. Počkejte prosím pár minut.', email_address_invalid: 'Zkontrolujte prosím e-mail.', validation_failed: 'Zkontrolujte prosím, co jste vyplnili.', email_provider_disabled: 'Přihlášení e-mailem zatím není zapnuté.', signup_disabled: 'Registrace zatím není zapnutá.', email_address_not_authorized: 'Na tuhle adresu e-mail poslat nejde.' };
CHYBY.email_exists = CHYBY.user_already_exists;
const chybaU = e => CHYBY[e?.duvod] || (e?.kod === 429 ? CHYBY.over_request_rate_limit : 'Přihlášení teď neodpovídá. Zkuste to později, progress v prohlížeči zůstává.');
function formU() {
  const pole = (id, popis, vlastnosti, pozn) => `<label class="pole" for="${id}">${popis}${pozn ? `<small id="${id}p">${pozn}</small>` : ''}<input id="${id}" required ${vlastnosti}${pozn ? ` aria-describedby="${id}p"` : ''}></label>`;
  const mail = pole('ue', 'E-mail', `type="email" maxlength="200" autocomplete="username" value="${esc(udaj.email)}"`), nove = popis => pole('uh', popis, 'type="password" minlength="8" maxlength="72" autocomplete="new-password"', 'Aspoň 8 znaků.');
  const kod = pole('uk', 'Kód z e-mailu', 'type="text" inputmode="numeric" pattern="\\s*(\\d\\s*){6,10}" maxlength="20" autocomplete="one-time-code" title="Kód má jen číslice"');
  const F = {
    prihlaseni: ['Přihlásit se e-mailem', '', mail + pole('uh', 'Heslo', 'type="password" maxlength="72" autocomplete="current-password"'), 'Přihlásit se', [['registrace', 'Zaregistrovat se'], ['zapomenute', 'Zapomenuté heslo']]],
    registrace: ['Zaregistrovat se e-mailem', 'Na e-mail vám pak přijde kód, kterým účet potvrdíte.', pole('up', 'Přezdívka', `type="text" maxlength="30" autocomplete="nickname" value="${esc(udaj.prez)}"`, 'Jméno ani příjmení psát nemusíte. Přezdívku ostatní uživatelé neuvidí.') + mail + nove('Heslo'), 'Vytvořit účet', [['prihlaseni', 'Účet už mám']]],
    kod: ['Potvrďte e-mail', `Na ${esc(udaj.email)} jsem poslal kód. Když nepřijde do pár minut, podívejte se i do spamu. Pokud už s tímhle e-mailem účet máte, kód nedostanete a stačí se přihlásit.`, kod, 'Potvrdit', [['znovu', 'Poslat kód znovu'], ['prihlaseni', 'Přihlásit se']]],
    zapomenute: ['Zapomenuté heslo', 'Pošlu vám na e-mail kód a s ním si nastavíte nové. Funguje to i pro účet, do kterého jste zatím chodili přes Google.', mail, 'Poslat kód', [['prihlaseni', 'Zpět na přihlášení']]],
    obnova: ['Nové heslo', `Pokud k adrese ${esc(udaj.email)} účet existuje, přijde na ni kód. Podívejte se i do spamu.`, (obnovena ? '' : kod) + nove('Nové heslo'), 'Uložit heslo', [...(obnovena ? [] : [['znovu', 'Poslat kód znovu']]), ['prihlaseni', U.rt ? 'Zrušit' : 'Zpět na přihlášení']]],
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
  const po = (id, f) => { const e = $(id); if (e) e.onclick = f; }, zprava = t => { zpravaU = ''; $('#uzp').textContent = t; };
  if (!U.rt) {
    ukaz(`<div class="obal uzky ucet" id="ucet"><h1>Účet</h1><p style="margin:12px 0 22px">Bez přihlášení funguje všechno, jen progress zůstane v tomto prohlížeči. Když se přihlásíte, uloží se i do účtu a najdete ho v mobilu i v počítači. To, co už tu máte, se k účtu přidá.</p>
      ${naWebu ? `<button class="tl dva" id="goo" type="button">${G} Přihlásit se přes Google</button>` : '<p class="prazdno">Přihlášení funguje jen na <a href="https://86400.cz/#/ucet">86400.cz</a>. Tady máte aplikaci otevřenou ze souboru.</p>'}<p id="uzp" class="hlaska" role="alert">${esc(zpravaU || (stavU === 'odhlaseno' ? 'Přihlášení vypršelo. Progress v prohlížeči zůstal, přihlaste se prosím znovu.' : ''))}</p>
      ${naWebu ? formU() : ''}
      <p class="maly" style="margin-top:30px">Uložím jen údaje potřebné k účtu a to, co v aplikaci děláte. Heslo ke Googlu se ke mně nedostane a vaše heslo k účtu nevidím ani já. Podrobnosti jsou v části <a href="soukromi.html">Ochrana soukromí</a>.</p></div>`, 'Účet'); zapojForm();
    if (zpravaU !== 'Přihlašuji…') zpravaU = ''; else $('#goo').disabled = true;
    po('#goo', async () => {
      const b = $('#goo'); b.disabled = true; zprava('');
      try { const n = await sb('/auth/v1/settings', { m: 'GET' }); if (!n.external?.google) throw 0; await prihlas(); }
      catch (e) { b.disabled = false; zprava(e === 0 ? 'Přihlášení zatím není zapnuté.' : 'Přihlášení teď neodpovídá. Zkuste to později, progress v prohlížeči zůstává.'); }
    });
    return;
  }
  ukaz(`<div class="obal uzky ucet" id="ucet"><h1>Účet</h1><p style="margin:12px 0 4px">Jste přihlášeni jako <strong>${esc(U.prez || U.email)}</strong>${U.prez ? ` (${esc(U.email)})` : ''}.</p><p class="maly" id="ust" role="status"></p>
    <div class="rada" style="margin-top:20px"><button class="tl dva" id="ted" type="button">Uložit hned</button><button class="tl dva" id="odh" type="button">Odhlásit se</button></div><p id="uzp" class="hlaska" role="alert"></p><p id="uok" role="status"></p>
    <form id="pf"><h2>Přezdívka</h2><div class="rada"><input type="text" id="pfi" aria-label="Přezdívka" maxlength="30" autocomplete="nickname" value="${esc(U.prez || '')}"><button class="tl dva" type="submit">Uložit přezdívku</button></div></form>
    ${krok === 'obnova' ? formU() : '<h2>Heslo</h2><p>Na e-mail vám pošlu kód a s ním si nastavíte nové heslo. Můžete si ho nastavit i tehdy, když se přihlašujete přes Google.</p><button class="tl dva" id="nhe" type="button">Nastavit nové heslo</button>'}
    <h2>Půjčený nebo školní počítač</h2><p>Po obyčejném odhlášení progress v prohlížeči zůstane. Pokud počítač používá i někdo jiný, odhlaste se takhle. V účtu o nic nepřijdete.</p><button class="tl dva" id="ods" type="button">Odhlásit a vymazat z tohoto prohlížeče</button>
    <h2>Smazat účet</h2><p>Smaže se váš e-mail i všechno, co máte v účtu uložené. Progress v tomto prohlížeči zůstane.</p><button class="tl dva" id="usm" type="button">Smazat účet</button>
    <p class="maly" style="margin-top:36px"><a href="soukromi.html">Ochrana soukromí</a></p></div>`, 'Účet');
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
    if (!await synchronizuj()) { if ($('#uzp') && U.rt) zprava('Poslední změny se nepodařilo uložit do účtu, proto jsem nic nesmazal. Zkuste to, až budete online.'); return; }
    await zamek(async () => { await konec(); S = PRAZDNY(); zapis(); smazU(); }); document.documentElement.dataset.theme = 'dark'; vzhled(); vUcet(); zprava('Hotovo. V tomto prohlížeči už po vás nic není.');
  });
  po('#usm', async () => {
    const b = $('#usm'); if (!b.dataset.j) { b.dataset.j = 1; b.textContent = 'Opravdu smazat účet?'; return; }
    b.disabled = true;
    try { await zamek(async () => { U = nactiU(); await sb('/rest/v1/rpc/smaz_ucet', { at: await token() }); smazU(); }); vUcet(); zprava('Účet je smazaný. Progress v tomto prohlížeči zůstal.'); }
    catch (e) { if (!$('#usm')) return vUcet(); b.disabled = false; zprava('Účet se nepodařilo smazat. Zkuste to prosím znovu, nebo mi napište.'); }
  });
}

/* ---------- Napsat autorovi (Web3Forms, klíč je určený pro veřejnou stránku) ---------- */
const FORM = { url: 'https://api.web3forms.com/submit', klic: '9ac4f145-9a85-4e76-8728-2211702e79d8' };
let koncept = { typ: 'Oprava', id: '', zprava: '', email: '' };
function vNapsat(id) {
  if (OT[id]) koncept.id = id; const k = koncept;
  ukaz(`<div class="obal uzky"><h1>Napište mi</h1><p style="margin:12px 0 26px">Našli jste chybu, chybí vám něco, nebo by šlo něco udělat líp? U opravy pomůže, když napíšete, co v textu je a jak to má být.</p>
    <form id="fo" novalidate>${volba('typ', 'O co jde', [['Oprava', 'Oprava'], ['Zlepšení', 'Zlepšení'], ['Nový nápad', 'Nový nápad']], k.typ)}
    <label class="pole" for="foo">Čeho se to týká<select id="foo"><option value="">Celé aplikace</option>${OK.map(ok => `<optgroup label="${D.okruhy[ok]}">${D.ot.filter(o => o.o === ok).map(o => `<option value="${o.id}">${o.n}. ${esc(o.t)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <label class="pole" for="foz">Zpráva<textarea id="foz" required maxlength="5000" aria-describedby="foch"></textarea></label>
    <label class="pole" for="foe">Váš e-mail <small>Nepovinný. Vyplňte ho, jen když chcete odpověď.</small><input type="email" id="foe" autocomplete="email" aria-describedby="foch"></label>
    <input type="checkbox" id="fob" name="botcheck" tabindex="-1" aria-hidden="true" hidden>
    <p id="foch" role="alert"></p><button class="tl" id="fos" type="submit">Odeslat zprávu</button>
    <p class="maly" style="margin-top:16px">Odešle se jen to, co je v tomto formuláři. Zprávu mi do e-mailu doručí služba Web3Forms.</p></form></div>`, 'Napište mi');
  $('#foo').value = k.id; $('#foz').value = k.zprava; $('#foe').value = k.email;
  const cti = () => Object.assign(k, { typ: zvol('typ')[0], id: $('#foo').value, zprava: $('#foz').value, email: $('#foe').value.trim() }); $('#fo').oninput = cti;
  $('#fo').onsubmit = async e => {
    e.preventDefault(); cti(); const ch = $('#foch'), b = $('#fos'), chyba = (t, pole) => { ch.textContent = t; pole?.focus(); }; ch.textContent = '';
    if (k.zprava.trim().length < 5) return chyba('Napište prosím, o co jde.', $('#foz'));
    if (k.email && !$('#foe').checkValidity()) return chyba('E-mail nevypadá správně. Opravte ho, nebo pole nechte prázdné.', $('#foe'));
    if (!navigator.onLine) return chyba('Jste bez internetu. Text tu zůstane, odešlete ho, až budete online.');
    const o = OT[k.id], data = { access_key: FORM.klic, subject: `SZZ 2027: ${k.typ}${o ? `, ${D.okruhy[o.o]} ${o.n}` : ''}`, from_name: 'Aplikace SZZ 2027', Typ: k.typ, Otázka: o ? `${D.okruhy[o.o]}, ${o.n}. ${o.t}` : 'Celá aplikace', Zpráva: k.zprava.trim() };
    if (k.email) data.email = k.email; if ($('#fob').checked) data.botcheck = true;
    b.disabled = true; b.textContent = 'Odesílám…';
    try {
      const x = await fetch(FORM.url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout?.(20000) });
      const j = await x.json().catch(() => ({})); if (!x.ok || !j.success) throw x.status;
      koncept = { typ: 'Oprava', id: '', zprava: '', email: k.email };
      if ($('#fo')) { ukaz(`<div class="obal uzky"><h1 id="dik" tabindex="-1">Zpráva je odeslaná</h1><p style="margin:14px 0 22px">Děkuju. ${k.email ? 'Když bude potřeba něco upřesnit, ozvu se vám na e-mail.' : 'Podívám se na to.'}</p><div class="rada"><a class="tl" href="${o ? odkaz(o) : '#/otazky'}">${o ? 'Zpět k otázce' : 'Zpět na otázky'}</a><button class="tl dva" id="zn" type="button">Napsat další</button></div></div>`, 'Odesláno'); $('#zn').onclick = () => vNapsat(); $('#dik').focus({ preventScroll: true }); }
    } catch (err) {
      if (!$('#fo')) return; b.disabled = false; b.textContent = 'Odeslat zprávu';
      chyba(err === 429 ? 'Teď přišlo moc zpráv najednou. Zkuste to za chvíli, text tu zůstane.' : 'Zprávu se nepodařilo odeslat. Zkuste to prosím znovu, text tu zůstane.');
    }
  };
}

const vNic = () => ukaz('<div class="obal uzky"><h1>Tahle stránka tu není</h1><p style="margin:14px 0"><a href="#/otazky">Zpět na otázky</a></p></div>', 'Nenalezeno');

/* ---------- směrování, klávesy, vzhled ---------- */
let prvni = true;
function jdi() {
  if (location.hash === '#obsah') { main.focus(); return; }
  const [r = '', a, b] = location.hash.replace(/^#\/?/, '').split('/');
  ({ '': vUvod, otazky: vOtazky, otazka: vOtazka, karticky: vKarticky, kviz: vKviz, zkouska: vZkouska, progress: vPokrok, pokrok: vPokrok, napsat: vNapsat, ucet: vUcet, soukromi: () => location.replace('soukromi.html') }[r] || vNic)(a, b);
  $$('.lista [data-r]').forEach(l => l.dataset.r === ({ otazka: 'otazky', pokrok: 'progress' }[r] ?? r) ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
  if (!prvni) { window.scrollTo(0, 0); if (!main.contains(document.activeElement)) main.focus({ preventScroll: true }); } prvni = false;
}
addEventListener('hashchange', jdi);
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; klavesy?.(e); });
const tmavy = () => document.documentElement.dataset.theme !== 'light';
function tt() { const t = tmavy() ? 'Zapnout světlý režim' : 'Zapnout tmavý režim'; $('#tema').setAttribute('aria-label', t); $('#tema').title = t; }
$('#tema').onclick = () => { S.tema = document.documentElement.dataset.theme = tmavy() ? 'light' : 'dark'; uloz(); tt(); }; tt();
function vzhled() { if (S.tema) document.documentElement.dataset.theme = S.tema; document.documentElement.dataset.pis = pf('pis'); tt(); }
navrat(); jdi(); synchronizuj();
}
