/* MarketBook: admin paneli (faqat dastur egasi uchun) */
{
const $ = i => document.getElementById(i);
const CFG = window.DAFTAR_CONFIG || {};
// Yozuv: lotin (asosiy) yoki kirill. u(): mijoz nomi kabi matn oʻgirilmaydi
const lsg = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
Yozuv.start(lsg('admin-script') === 'cyr');
const u = Yozuv.u, ask = m => confirm(Yozuv.T(m)), nameOf = m => u(m.shop || phoneFmt(m.phone));
const SITE = location.href.replace(/admin\.html.*$/, '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const tashToday = () => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); return p; };
const dstr = s => { if (!s) return '—'; const [y, m, d] = String(s).slice(0, 10).split('-'); return d + '.' + m + '.' + y; };
const daysLeft = s => s ? Math.round((new Date(s) - new Date(tashToday())) / 864e5) : -1;
const phoneFmt = d => { d = String(d || ''); return d.length === 12 ? `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}` : (d ? '+' + d : ''); };
const status = m => { const d = daysLeft(m.paid_until); return d < 0 ? 'end' : 'ok'; };
const ST = { ok: 'Faol', end: 'Tugagan' };
// Prime holati: 'p' faol, 'psoon' 7 kun ichida tugaydi, 'pend' tugagan, '' hech qachon boʻlmagan
const pstat = m => { if (!m.prime_until) return ''; const d = daysLeft(m.prime_until); return d < 0 ? 'pend' : d <= 7 ? 'psoon' : 'p'; };
const APPS = CFG.apps || [];
const appName = a => !a ? 'Tayyor emas' : (APPS.find(x => x.id === a)?.name || a);
const genPw = () => { const a = '23456789'; let s = ''; const r = crypto.getRandomValues(new Uint32Array(6)); for (const x of r) s += a[x % a.length]; return s; };
const errMsg = e => {
  const m = String(e?.message || e || '');
  if (/phone_exists/.test(m)) return 'Bu raqamga allaqachon hisob ochilgan';
  if (/bad_phone/.test(m)) return 'Telefon raqam notoʻgʻri (9 ta raqam yozing)';
  if (/short_password/.test(m)) return 'Parol kamida 6 belgi boʻlsin';
  if (/cannot_delete_admin/.test(m)) return 'Admin hisobini oʻchirib boʻlmaydi';
  if (/not_admin/.test(m)) return 'Ruxsat yoʻq';
  if (/daftar_admin_(extend|stop)_prime|prime_until/.test(m)) return 'Prime uchun avval yangi SQLni ishga tushiring';
  if (/no_backup/.test(m)) return 'Bu nusxa endi yoʻq (yangisi oʻrnini egallagan)';
  if (/no_client/.test(m)) return 'Bu mijoz topilmadi';
  if (/bad_date/.test(m)) return 'Kelajakdagi sanani yozib boʻlmaydi';
  if (/function .* does not exist|Could not find the function/i.test(m)) return 'Admin funksiyalari hali oʻrnatilmagan (admin.sql)';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Internet yoʻq. Qayta urinib koʻring';
  return 'Xato: ' + u(m);
};

let sb, me, rows = [], filt = 'all', tt;
function toast(msg) { $('toast').textContent = msg; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => { $('toast').hidden = true; }, 3500); }
const copy = (text, ok) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(ok || 'Nusxalandi'), () => toast('Nusxalab boʻlmadi: qoʻlda belgilab oling'));

/* ---------- roʻyxat ---------- */
async function load() {
  const { data, error } = await sb.rpc('daftar_admin_list');
  if (error) { $('list').innerHTML = `<li class="empty">${esc(errMsg(error))}</li>`; return; }
  rows = data || [];
  render();
}
function render() {
  renderRem();
  const c = { ok: 0, end: 0, soon: 0, p: 0, psoon: 0, pend: 0 };
  rows.forEach(m => { c[status(m)]++; const d = daysLeft(m.paid_until); if (d >= 0 && d <= 7) c.soon++; const ps = pstat(m); if (ps) c[ps]++; if (ps === 'psoon') c.p++; });
  $('nAll').textContent = rows.length; $('nOk').textContent = c.ok; $('nSoon').textContent = c.soon; $('nEnd').textContent = c.end;
  $('pOk').textContent = c.p; $('pSoon').textContent = c.psoon; $('pEnd').textContent = c.pend;
  const q = $('q').value.trim().toLowerCase(), qd = q.replace(/\D/g, '');
  let list = rows.filter(m => !q || (m.shop || '').toLowerCase().includes(q) || (qd && (m.phone || '').includes(qd)));
  if (filt === 'soon') list = list.filter(m => { const d = daysLeft(m.paid_until); return d >= 0 && d <= 7; });
  else if (filt === 'p') list = list.filter(m => ['p', 'psoon'].includes(pstat(m)));
  else if (filt === 'psoon' || filt === 'pend') list = list.filter(m => pstat(m) === filt);
  else if (filt !== 'all') list = list.filter(m => status(m) === filt);
  if (filt[0] === 'p') list.sort((a, b) => String(a.prime_until).localeCompare(String(b.prime_until)));
  else list.sort((a, b) => (pstat(b) === 'psoon') - (pstat(a) === 'psoon') || String(a.paid_until).localeCompare(String(b.paid_until)));
  $('list').innerHTML = list.length ? list.map(m => {
    const s = status(m), d = daysLeft(m.paid_until), mine = m.merchant_id === me.id;
    const ps = pstat(m), pd = daysLeft(m.prime_until);
    const pb = ps === 'p' ? `<span class="pbadge">⭐ Prime · ${dstr(m.prime_until)} gacha</span>` : ps === 'psoon' ? `<span class="pbadge soon">⭐ Prime ${pd ? pd + ' kunda' : 'bugun'} tugaydi · ${dstr(m.prime_until)}</span>` : ps === 'pend' ? `<span class="pbadge end">⭐ Prime ${dstr(m.prime_until)} da tugagan</span>` : '';
    return `<li class="row${ps === 'p' || ps === 'psoon' ? ' prime' : ''}" data-m="${esc(m.merchant_id)}"><div class="who"><b>${ps === 'p' || ps === 'psoon' ? '⭐ ' : ''}${esc(m.shop ? u(m.shop) : 'Nomsiz')}${mine ? ' (siz)' : ''}</b><span class="s">${esc(phoneFmt(m.phone))}</span><span class="s" style="display:block">Ilova: ${m.app ? esc(appName(m.app)) : '<b style="color:var(--acc)">tayyor emas</b>'}</span>${pb}</div>
      <div class="rt"><span class="st ${s}">${ST[s]}</span><div>${dstr(m.paid_until)}</div><div>${d >= 0 ? d + ' kun qoldi' : -d + ' kun oldin tugagan'}</div></div></li>`;
  }).join('') : `<li class="empty">${rows.length ? 'Topilmadi' : 'Hali hisob yoʻq. «+ Hisob ochish» ni bosing'}</li>`;
}

/* ---------- toʻlov eslatmasi ---------- */
const REM_KEY = 'mbRemind';
let remDays = +lsg('mbRemDays') || 3;
const remGet = () => { try { return JSON.parse(localStorage.getItem(REM_KEY) || '{}'); } catch { return {}; } };
const remMark = id => { const r = remGet(); r[id] = tashToday(); localStorage.setItem(REM_KEY, JSON.stringify(r)); };
const PLAN_UZ = ['2 oylik', '6 oylik', '1 yillik'];
/* dollar kursi: avval Markaziy bank (cbu.uz), boʻlmasa zaxira manbalar; kuniga bir marta yangilanadi */
const RATE_KEY = 'mbUsdRate';
let rate = (() => { try { return JSON.parse(localStorage.getItem(RATE_KEY) || 'null'); } catch { return null; } })();
const fmtSom = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const usdNum = p => parseFloat(String(p).replace(/[^\d.]/g, '')) || 0;
const toSom = p => rate && rate.v ? fmtSom(Math.round(usdNum(p) * rate.v / 1000) * 1000) + ' soʻm' : '';
async function loadRate(force) {
  if (!force && rate && rate.day === tashToday() && !rate.manual) return;
  if (!force && rate && rate.manual && rate.day === tashToday()) return;
  const tries = [
    async () => { const r = await fetch('https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/'); const a = await r.json(); return { v: +a[0].Rate, src: 'Markaziy bank', date: a[0].Date }; },
    async () => { const r = await fetch('https://open.er-api.com/v6/latest/USD'); const a = await r.json(); return { v: +a.rates.UZS, src: 'er-api' }; },
    async () => { const r = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json'); const a = await r.json(); return { v: +a.usd.uzs, src: 'currency-api' }; }
  ];
  for (const t of tries) {
    try { const x = await t(); if (x.v > 1000 && x.v < 100000) { rate = { ...x, day: tashToday() }; localStorage.setItem(RATE_KEY, JSON.stringify(rate)); renderRem(); return; } } catch { }
  }
  renderRem();
}
function setRateManual() {
  const v = prompt(Yozuv.T('1 $ necha soʻm? (masalan 12650)'), rate && rate.v ? Math.round(rate.v) : '');
  if (v == null) return;
  const n = parseFloat(String(v).replace(/[^\d.]/g, ''));
  if (!(n > 1000 && n < 100000)) return toast('Kurs notoʻgʻri');
  rate = { v: n, src: 'qoʻlda', day: tashToday(), manual: true }; localStorage.setItem(RATE_KEY, JSON.stringify(rate)); renderRem(); toast('Kurs saqlandi');
}
const priceLine = (pl, pre) => (pl || []).map((p, i) => { const s = toSom(p.price); return `${pre}${PLAN_UZ[i] || p.name} — ${p.price}${s ? ' (' + s + ')' : ''}`; }).join('\n');
function remItems() {
  const out = [];
  rows.forEach(m => {
    const d = daysLeft(m.paid_until);
    if (m.paid_until && d <= remDays && d >= -30) out.push({ m, kind: 'main', d, date: m.paid_until });
    else if (m.prime_until) { const pd = daysLeft(m.prime_until); if (pd <= remDays && pd >= -7) out.push({ m, kind: 'prime', d: pd, date: m.prime_until }); }
  });
  return out.sort((a, b) => a.d - b.d);
}
function remText(it) {
  const { m, kind, d, date } = it, shop = m.shop ? `«${m.shop}» ` : '';
  const dk = shop ? `${shop}doʻkoningizning` : 'Doʻkoningizning';
  const what = kind === 'prime' ? `${dk} ⭐ Prime (hisobotlar) muddati` : `${dk} MarketBook hisobi muddati`;
  const when = d > 0 ? `${dstr(date)} da tugaydi (${d} kun qoldi).` : d === 0 ? `bugun (${dstr(date)}) tugaydi.` : `${dstr(date)} da tugadi.`;
  const after = kind === 'prime' ? 'Uzaytirmasangiz, hisobotlar va ranglar yopiladi, daftaringiz esa ishlayveradi.' : 'Uzaytirmasangiz, ilovaga kirish yopiladi. Yozuvlaringiz saqlanib qoladi.';
  const rl = rate && rate.v ? `Bugungi kurs (${dstr(tashToday())}): 1 $ = ${fmtSom(rate.v)} soʻm\n\n` : '';
  const reg = `Oddiy tarif:\n${priceLine(CFG.plans, '')}`;
  const pri = `⭐ Prime tarif (hisobotlar, grafiklar, ranglar):\n${priceLine(CFG.primePlans, 'Prime ')}`;
  return `Assalomu alaykum! MarketBook dan yozyapmiz.\n\n${what} ${when}\n${after}\n\nUzaytirish narxlari:\n${rl}${kind === 'prime' ? pri + '\n\n' + reg : reg + '\n\n' + pri}\n\nToʻlovni dollarda yoki shu kurs boʻyicha soʻmda kartaga qilsangiz boʻladi.\nToʻlov va savollar uchun: ${phoneFmt(String(CFG.phone || '').replace(/\D/g, ''))}\nRahmat!`;
}
function renderRem() {
  const items = remItems(), r = remGet(), today = tashToday();
  $('rem').hidden = false; $('remD').textContent = remDays;
  $('remR').innerHTML = rate && rate.v ? `💵 1 $ = <b>${fmtSom(rate.v)}</b> soʻm <small>(${esc(rate.src)}, ${dstr(rate.day)})</small> <button type="button" id="remRB">Oʻzgartirish</button>` : `💵 Kurs yuklanmoqda… <button type="button" id="remRB">Qoʻlda yozish</button>`;
  $('remRB').onclick = setRateManual;
  if (!items.length) { $('remN').textContent = '0'; $('remL').innerHTML = '<li style="color:var(--ok);font-weight:600">Hozircha hech kim yoʻq ✓ Muddati yaqinlashganlar shu yerda chiqadi.</li>'; return; }
  const todo = items.filter(it => r[it.m.merchant_id] !== today).length;
  $('remN').textContent = todo || '✓';
  $('remL').innerHTML = items.map((it, i) => {
    const { m, kind, d, date } = it, done = r[m.merchant_id] === today;
    const st = done ? '✓ Bugun eslatildi' : (kind === 'prime' ? '⭐ Prime ' : '') + (d > 0 ? `${d} kunda tugaydi · ${dstr(date)}` : d === 0 ? 'Bugun tugaydi' : `${-d} kun oldin tugagan`);
    const txt = remText(it), sms = `sms:+${m.phone}?&body=${encodeURIComponent(txt)}`, tg = `https://t.me/share/url?url=${encodeURIComponent(SITE)}&text=${encodeURIComponent(txt)}`;
    return `<li class="${done ? 'done' : ''}"><div class="rt1"><b>${esc(m.shop ? u(m.shop) : 'Nomsiz')}</b><a href="tel:+${esc(m.phone)}" style="font-size:13px;color:var(--mut)">${esc(phoneFmt(m.phone))}</a></div>
      <div class="rt2">${st}</div>
      <div class="rbtn"><a class="tg" href="${tg}" target="_blank" rel="noopener" data-rm="${esc(m.merchant_id)}">Telegram</a><a href="${sms}" data-rm="${esc(m.merchant_id)}">SMS</a><button type="button" data-rc="${i}" data-rm="${esc(m.merchant_id)}">Nusxalash</button></div></li>`;
  }).join('');
  $('remL').onclick = e => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    if (b.dataset.rc != null) copy(remText(items[+b.dataset.rc]), 'Xabar nusxalandi. Telegram ga qoʻying');
    remMark(b.dataset.rm); setTimeout(renderRem, 300);
  };
}
$('remH').onclick = () => { $('rem').classList.toggle('shut'); localStorage.setItem('mbRemShut', $('rem').classList.contains('shut') ? '1' : ''); };
if (localStorage.getItem('mbRemShut')) $('rem').classList.add('shut');
loadRate();

/* ---------- oyna ---------- */
function openSheet(html) { $('sh').innerHTML = html; $('ov').hidden = false; $('sh').scrollTop = 0; }
function closeSheet() { $('ov').hidden = true; $('sh').innerHTML = ''; }
$('ov').addEventListener('click', e => { if (e.target.id === 'ov' || e.target.closest('[data-close]')) closeSheet(); });
const loginText = (phone, pw) => `MarketBook\nSayt: ${SITE}\nLogin (telefon): ${phoneFmt(phone)}\nParol: ${pw}\n\nSaytni Safari da oching, kirish uchun shu raqam va parolni yozing. «Поделиться» → «На экран Домой» orqali telefonga oʻrnatib oling.`;

function addForm() {
  openSheet(`<h2>Yangi hisob</h2>
    <form id="fAdd" novalidate>
      <label class="f"><span>Telefon raqami (login)</span><input id="nPhone" type="tel" inputmode="tel" placeholder="90 123 45 67" required></label>
      <label class="f"><span>Doʻkon / ismi</span><input id="nShop" placeholder="Masalan: Axmad, kiyim doʻkoni"></label>
      <span class="f" style="margin-bottom:4px"><span>Toʻlagan tarifi</span></span>
      <div class="ext" id="nPlan">${[2, 6, 12].map((n, i) => `<button type="button" data-pm="${n}" class="${i === 0 ? 'acc' : ''}">${n === 12 ? '1 yil' : n + ' oy'}<small>${esc((CFG.plans || [])[i]?.price || '')}</small></button>`).join('')}</div>
      <span class="f" style="margin:10px 0 4px"><span>⭐ Prime (hisobotlar bilan)</span></span>
      <div class="ext" id="nPrime">${[2, 6, 12].map((n, i) => `<button type="button" data-pm="${n}" data-prime="1">${n === 12 ? '1 yil' : n + ' oy'} ⭐<small>${esc((CFG.primePlans || [])[i]?.price || '')}</small></button>`).join('')}</div>
      ${pays ? '<label class="f"><span>Qancha toʻladi, $ (sovgʻa boʻlsa 0)</span><input id="nUsd" inputmode="decimal" autocomplete="off"></label>' : ''}
      <div class="aerr" id="nErr" role="alert"></div>
      <div class="g2"><button type="button" data-close>Bekor</button><button type="submit" class="acc" id="nGo">Ochish</button></div>
    </form>`);
  setTimeout(() => $('nPhone').focus(), 50);
  let months = 2, prime = false; const nPrice = () => { if ($('nUsd')) $('nUsd').value = planUsd(months, prime); }; nPrice();
  $('fAdd').addEventListener('click', e => { const b = e.target.closest('[data-pm]'); if (!b) return; months = +b.dataset.pm; prime = !!b.dataset.prime; $('fAdd').querySelectorAll('[data-pm]').forEach(x => x.classList.toggle('acc', x === b)); nPrice(); });
  $('fAdd').onsubmit = async e => {
    e.preventDefault();
    const phone = $('nPhone').value, pw = genPw() + genPw(), shop = $('nShop').value.trim();
    const label = (prime ? 'Prime ' : '') + (months === 12 ? '1 yillik' : months + ' oylik'), note = `${label} toʻlandi ${dstr(tashToday())}`;
    const usd = $('nUsd') ? usdIn($('nUsd').value) : 0;
    if (usd == null) { $('nErr').textContent = 'Summani raqam bilan yozing'; return; }
    $('nErr').textContent = ''; $('nGo').disabled = true;
    const { data, error } = await sb.rpc('daftar_admin_create', { p_phone: phone, p_password: pw, p_shop: shop || null, p_months: months, p_note: note });
    if (error) { $('nGo').disabled = false; $('nErr').textContent = errMsg(error); return; }
    // Prime: hisob ochilgach, shu muddatga Prime ham yoqiladi
    let primeErr = null;
    if (prime) { try { primeErr = (await sb.rpc('daftar_admin_extend_prime', { p_merchant: data, p_months: months, p_note: note })).error; } catch (x) { primeErr = x; } }
    let payErr = null;
    if (usd > 0) { try { payErr = (await sb.rpc('daftar_admin_pay_add', { p_merchant: data, p_months: months, p_prime: prime, p_usd: usd, p_rate: rate?.v || null })).error; } catch (x) { payErr = x; } }
    await load(); payLoad();
    openSheet(`<h2>Hisob ochildi ✓${prime && !primeErr ? ' ⭐ Prime' : ''}</h2>
      ${primeErr ? `<div class="aerr" role="alert">Hisob ochildi, lekin Prime yoqilmadi: ${esc(errMsg(primeErr))}. «Mijozni ochish»ni bosib, Prime tugmasini qayta bosing.</div>` : ''}
      ${payErr ? `<div class="aerr" role="alert">Toʻlov hisobotga yozilmadi: ${esc(errMsg(payErr))}. Hisobotdagi «+ Toʻlov yozish» bilan qoʻshing.</div>` : ''}
      <div class="kv">Endi navbat ilovaga:
1. Claude'ga shu mijoz nima sotishini va unga nimalar kerakligini yozing.
2. Ilova tayyor boʻlgach, shu yerda mijozni bosib, «Ilova» roʻyxatidan tanlab «Ulash»ni bosing.
3. Keyin «📤 Yuborish uchun matn» tugmasi chiqadi: nusxalab, Telegram orqali yuborasiz.</div>
      <button type="button" class="acc" style="width:100%;margin-bottom:8px" id="goM">Mijozni ochish</button>
      <button type="button" style="width:100%" data-close>Yopish</button>`);
    $('goM').onclick = () => merchantSheet(data);
  };
}

function merchantSheet(id) {
  const m = rows.find(r => r.merchant_id === id); if (!m) return;
  const s = status(m), d = daysLeft(m.paid_until), pl = CFG.plans || [], ppl = CFG.primePlans || [], pd = m.prime_until ? daysLeft(m.prime_until) : -1;
  const months = [2, 6, 12];
  openSheet(`<h2>${esc(m.shop ? u(m.shop) : 'Nomsiz')}</h2>
    <div class="kv">Telefon: <a href="tel:+${esc(m.phone)}">${esc(phoneFmt(m.phone))}</a>
Holat: <span class="st ${s}">${ST[s]}</span>
Muddat: <b>${dstr(m.paid_until)}</b> gacha (${d >= 0 ? d + ' kun qoldi' : 'tugagan'})
Ochilgan: ${dstr(m.created_at)}${m.last_sign_in_at ? '\nOxirgi kirish: ' + dstr(m.last_sign_in_at) : ''}${m.note ? '\nIzoh: ' + esc(m.note) : ''}</div>
    <h3>Toʻlov qildi — muddatni uzaytirish</h3>
    <div class="ext">${months.map((n, i) => `<button type="button" class="${i === 2 ? 'acc' : ''}" data-ext="${n}">+${n === 12 ? '1 yil' : n + ' oy'}<small>${esc(pl[i]?.price || '')}</small></button>`).join('')}</div>
    ${m.app ? `<button type="button" class="acc" style="width:100%;min-height:54px;font-size:17px;margin:4px 0 6px" id="sSend">📤 Yuborish uchun matn</button>` : `<div class="kv" style="color:var(--mut)">Ilova hali ulanmagan. Tayyor boʻlgach, pastdan tanlab «Ulash»ni bosing, keyin yuborish tugmasi chiqadi.</div>`}
    <h3>⭐ Prime (hisobotlar)</h3>
    <div class="kv">${pd >= 0 ? `<b style="color:var(--ok)">Prime faol</b>: <b>${dstr(m.prime_until)}</b> gacha (${pd} kun qoldi)` : m.prime_until ? `Prime ${dstr(m.prime_until)} kuni tugagan` : 'Prime yoʻq'}</div>
    <div class="ext">${months.map((n, i) => `<button type="button" data-pext="${n}">+${n === 12 ? '1 yil' : n + ' oy'} ⭐<small>${esc(ppl[i]?.price || '')}</small></button>`).join('')}</div>
    ${pd >= 0 ? '<button type="button" id="sPrimeStop" style="width:100%;margin-bottom:6px;color:var(--acc)">Prime\'ni toʻxtatish</button>' : ''}
    <h3>Ilova</h3>
    <div class="bar"><select id="sApp"><option value="">Tayyor emas (boʻsh ekran)</option>${APPS.map(a => `<option value="${esc(a.id)}"${a.id === m.app ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select><button type="button" class="pri" id="sAppGo">Ulash</button></div>
    <h3>Sanani oʻzi tanlash</h3>
    <div class="bar"><input id="sDate" type="date" value="${esc(m.paid_until || tashToday())}"><button type="button" class="pri" id="sSet">Qoʻyish</button></div>
    <h3>Doʻkon nomi</h3>
    <div class="bar"><input id="sShop" value="${esc(m.shop || '')}"><button type="button" class="pri" id="sShopGo">Saqlash</button></div>
    <h3>Boshqa</h3>
    <div class="g2" style="margin-bottom:10px"><button type="button" id="sPw">Yangi parol</button><button type="button" id="sBlock" style="color:var(--acc)">Bloklash</button></div>
    <button type="button" style="width:100%;margin-bottom:10px;color:var(--acc);border-color:var(--acc)" id="sDel">Hisobni oʻchirish</button>
    <button type="button" style="width:100%" data-close>Yopish</button>`);

  $('sAppGo').onclick = async () => {
    const v = $('sApp').value || null;
    const { error } = await sb.rpc('daftar_admin_set_app', { p_merchant: id, p_app: v });
    if (error) return toast(errMsg(error));
    toast(v ? 'Ilova ulandi: ' + appName(v) : 'Ilova uzildi'); await load(); merchantSheet(id);
  };
  $('sh').querySelectorAll('[data-pext]').forEach(b => b.onclick = async () => {
    if (pays) return paySheet(m, +b.dataset.pext, true);
    const n = +b.dataset.pext, label = 'Prime ' + (n === 12 ? '1 yillik' : n + ' oylik');
    if (!ask(`${nameOf(m)}: ${label} toʻlandimi? Prime muddati uzaytirilsinmi?`)) return;
    const { data, error } = await sb.rpc('daftar_admin_extend_prime', { p_merchant: id, p_months: n, p_note: `${label} toʻlandi ${dstr(tashToday())}` });
    if (error) return toast(errMsg(error));
    toast(`Prime: ${dstr(data)} gacha ⭐`); await load(); merchantSheet(id);
  });
  if ($('sPrimeStop')) $('sPrimeStop').onclick = async () => {
    if (!ask(`${nameOf(m)}: Prime toʻxtatilsinmi? (Asosiy muddat oʻzgarmaydi)`)) return;
    const { error } = await sb.rpc('daftar_admin_stop_prime', { p_merchant: id });
    if (error) return toast(errMsg(error));
    toast('Prime toʻxtatildi'); await load(); merchantSheet(id);
  };
  $('sDel').onclick = async () => {
    if (id === me.id) return toast('Oʻzingizni oʻchira olmaysiz');
    if (!ask(`${nameOf(m)} hisobi BUTUNLAY oʻchirilsinmi? Barcha yozuvlari ham oʻchadi, qaytarib boʻlmaydi.`)) return;
    if (!ask('Rostdan ham oʻchirilsinmi?')) return;
    const { error } = await sb.rpc('daftar_admin_delete', { p_merchant: id });
    if (error) return toast(errMsg(error));
    toast('Hisob oʻchirildi'); closeSheet(); await load();
  };

  $('sh').querySelectorAll('[data-ext]').forEach(b => b.onclick = async () => {
    if (pays) return paySheet(m, +b.dataset.ext, false);
    const n = +b.dataset.ext, label = n === 12 ? '1 yillik' : n + ' oylik';
    if (!ask(`${nameOf(m)}: muddat ${label} ga uzaytirilsinmi?`)) return;
    const { data, error } = await sb.rpc('daftar_admin_extend', { p_merchant: id, p_months: n, p_note: `${label} toʻlandi ${dstr(tashToday())}` });
    if (error) return toast(errMsg(error));
    toast(`Uzaytirildi: ${dstr(data)} gacha`); await load(); merchantSheet(id);
  });
  $('sSet').onclick = async () => {
    const v = $('sDate').value; if (!v) return;
    const { data, error } = await sb.rpc('daftar_admin_set_date', { p_merchant: id, p_date: v });
    if (error) return toast(errMsg(error));
    toast(`Muddat: ${dstr(data)} gacha`); await load(); merchantSheet(id);
  };
  $('sShopGo').onclick = async () => {
    const { error } = await sb.rpc('daftar_admin_set_shop', { p_merchant: id, p_shop: $('sShop').value });
    if (error) return toast(errMsg(error));
    toast('Saqlandi'); await load(); merchantSheet(id);
  };
  $('sBlock').onclick = async () => {
    if (id === me.id) return toast('Oʻzingizni bloklay olmaysiz');
    if (!ask('Shu mijoz bloklansinmi? Maʼlumotlari oʻchmaydi, muddat uzaytirilsa yana ochiladi.')) return;
    const y = new Date(new Date(tashToday()) - 864e5).toISOString().slice(0, 10);
    const { error } = await sb.rpc('daftar_admin_set_date', { p_merchant: id, p_date: y, p_note: 'bloklangan ' + dstr(tashToday()) });
    if (error) return toast(errMsg(error));
    toast('Bloklandi'); await load(); merchantSheet(id);
  };
  if ($('sSend')) $('sSend').onclick = () => sendText(m, true);
  $('sPw').onclick = () => sendText(m, false);
}
async function sendText(m, first) {
  const id = m.merchant_id, pw = genPw();
  if (!ask(first ? 'Mijoz uchun parol yaratilib, yuborish matni tayyorlanadi. Avval yuborilgan parol boʻlsa, u ishlamay qoladi. Davom etilsinmi?' : `Yangi parol: ${pw}\nEski parol ishlamay qoladi. Davom etilsinmi?`)) return;
  {
    const { error } = await sb.rpc('daftar_admin_password', { p_merchant: id, p_password: pw });
    if (error) return toast(errMsg(error));
    const txt = loginText(m.phone, pw);
    openSheet(`<h2>${first ? 'Yuborishga tayyor ✓' : 'Yangi parol ✓'}</h2><p style="margin:0 0 4px;color:var(--mut)">Nusxalab, mijozga Telegram orqali yuboring:</p><div class="kv">${esc(u(txt))}</div>
      <button type="button" class="acc" style="width:100%;margin-bottom:8px" id="cpPw">Nusxalash</button>
      <button type="button" style="width:100%" data-close>Yopish</button>`);
    $('cpPw').onclick = () => copy(txt, 'Nusxalandi. Endi Telegram ga qoʻying');
  }
}

/* ---------- zaxira nusxa: butun baza, oxirgi 5 tasi (supabase/zaxira.sql) ---------- */
let zx = null; // { auto, items } | null: hali oʻrnatilmagan yoki yuklanmagan
const zTime = t => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).map(x => [x.type, x.value])); const d = `${p.year}-${p.month}-${p.day}`; return (d === tashToday() ? 'bugun' : dstr(d)) + ' ' + p.hour + ':' + p.minute; };
const zMissing = e => /Could not find the function|does not exist/i.test(String(e?.message || ''));
async function zxLoad() {
  const { data, error } = await sb.rpc('daftar_admin_backup_list');
  if (error) { zx = null; $('zxS').textContent = zMissing(error) ? 'Hali yoqilmagan. Bosing' : errMsg(error); return error; }
  zx = data; const a = zx.items[0]; $('zxS').textContent = a ? `Oxirgisi: ${zTime(a.checked)} · ${zx.items.length} ta nusxa` : 'Hali nusxa yoʻq';
}
// Panel ochilganda: oxirgi tekshiruvdan 20 soat oʻtgan boʻlsa, oʻzi nusxa oladi (avtomatik vaqt ishlamay qolsa ham)
async function zxCheck() {
  if (await zxLoad()) return;
  if (zx.items[0] && Date.now() - Date.parse(zx.items[0].checked) < 20 * 36e5) return;
  const { error } = await sb.rpc('daftar_admin_backup_now'); if (!error) zxLoad();
}
async function zxSheet() {
  const err = await zxLoad();
  if (err && !zMissing(err)) return toast(errMsg(err));
  if (err) return setupSheet();
  zxOpen();
}
// Baza kodi hali ishga tushirilmagan: hisobot va zaxira nusxa uchun bitta kod
function setupSheet() {
    openSheet(`<h2>Bir martalik sozlash</h2><p>Zaxira nusxa va tushum hisoboti shundan keyin ishlaydi. Bir marta qilinadi:</p>
      <div class="kv">1. «Kodni nusxalash»ni bosing.
2. «Supabase’ni ochish»ni bosing. Kerak boʻlsa, kiring.
3. Boʻsh joyga kodni qoʻying va Run’ni bosing.
4. Shu yerga qaytib, sahifani yangilang.</div>
      <button type="button" class="acc" style="width:100%;margin-bottom:8px" id="zCopy">Kodni nusxalash</button>
      <a class="paycall" target="_blank" rel="noopener" href="https://supabase.com/dashboard/project/${esc(new URL(CFG.url).hostname.split('.')[0])}/sql/new">Supabase’ni ochish</a>
      <button type="button" style="width:100%;margin-top:8px" data-close>Yopish</button>`);
    const sql = fetch('supabase/zaxira.sql', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('yuklanmadi'); return r.text(); }); let text = ''; sql.then(t => { text = t; }, () => {});
    $('zCopy').onclick = () => text ? copy(text, 'Kod nusxalandi') : toast('Kod yuklanyapti, yana bir bosing');
}
function zxOpen() {
  openSheet(`<h2>💾 Zaxira nusxa</h2>
    <p style="margin:0 0 12px;color:var(--mut)">Hamma mijoz, qarz, tovar va sotuvlar. ${zx.auto ? 'Har kecha 02:30 da oʻzi olinadi.' : 'Shu panelni ochganingizda oʻzi olinadi.'} Oxirgi 5 tasi turadi, yangisi kelsa eng eskisi oʻchadi.</p>
    <button type="button" class="acc" style="width:100%" id="zNow">Hozir nusxa olish</button>
    ${zx.items.map((a, i) => `<div class="zr"><b>${i ? '' : '🟢 '}${zTime(a.at)}</b><span class="s">${esc(a.why)} · ${fmtSom(a.clients)} hisob · ${fmtSom(a.records)} yozuv</span><div class="g2"><button type="button" data-zget="${+a.id}">Yuklab olish</button><button type="button" data-zres="${+a.id}">Tiklash</button></div></div>`).join('')}
    <button type="button" style="width:100%;margin-top:12px" data-close>Yopish</button>`);
  $('zNow').onclick = async () => {
    $('zNow').disabled = true; const old = zx.items[0]?.id;
    const { data, error } = await sb.rpc('daftar_admin_backup_now');
    if (error) { toast(errMsg(error)); if ($('zNow')) $('zNow').disabled = false; return; }
    if ($('zNow')) await zxSheet(); toast(data === old ? 'Oxirgi nusxadan beri hech narsa oʻzgarmagan ✓' : 'Nusxa olindi ✓');
  };
  $('sh').querySelectorAll('[data-zget]').forEach(b => b.onclick = async () => {
    b.disabled = true; const { data, error } = await sb.rpc('daftar_admin_backup_get', { p_id: +b.dataset.zget }); b.disabled = false;
    if (error) return toast(errMsg(error));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    a.download = `marketbook-hammasi-${String(data.at).slice(0, 10)}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Yuklab olindi. Ichida mijozlar maʼlumoti bor, hech kimga yubormang');
  });
  $('sh').querySelectorAll('[data-zres]').forEach(b => b.onclick = () => zxRestore(+b.dataset.zres));
}
async function zxRestore(id) {
  const at = zTime(zx.items.find(x => x.id === id).at), { data, error } = await sb.rpc('daftar_admin_backup_clients', { p_id: id });
  if (error) return toast(errMsg(error));
  openSheet(`<h2>Kimni tiklaymiz?</h2><p style="margin:0 0 12px;color:var(--mut)">Nusxa: <b>${at}</b>. Yozuvlar shu paytdagi holatga qaytadi, keyin yozilganlari oʻchadi. Parol va toʻlov muddati oʻzgarmaydi. Oʻchib ketgan hisob toʻliq qayta ochiladi.</p>
    ${data.map(c => `<button type="button" class="zc" data-zm="${esc(c.id)}">${esc(c.shop ? u(c.shop) : 'Nomsiz')}<small>${esc(phoneFmt(c.phone))} · ${fmtSom(c.records)} yozuv${c.gone ? ' · <span class="g">hozir oʻchirilgan</span>' : ''}</small></button>`).join('')}
    <button type="button" class="zc" data-zm="" style="color:var(--acc);margin-top:14px">Hammasini tiklash<small>${data.length} ta hisob, faqat katta muammo boʻlganda</small></button>
    <button type="button" style="width:100%;margin-top:4px" data-close>Bekor</button>`);
  $('sh').querySelectorAll('[data-zm]').forEach(b => b.onclick = async () => {
    const c = data.find(x => x.id === b.dataset.zm), who = c ? `«${nameOf(c)}»` : `HAMMA ${data.length} ta mijoz`;
    if (!ask(`${who} yozuvlari ${at} holatiga qaytadi. Undan keyin yozilganlari oʻchadi. Davom etaylikmi? (Hozirgi holatdan ham nusxa olinadi)`)) return;
    $('sh').querySelectorAll('button').forEach(x => x.disabled = true);
    const r = await sb.rpc('daftar_admin_backup_restore', { p_id: id, p_merchant: c ? c.id : null });
    if (r.error) { $('sh').querySelectorAll('button').forEach(x => x.disabled = false); return toast(errMsg(r.error)); }
    closeSheet(); load(); zxLoad(); toast(`Tiklandi: ${r.data.clients} ta hisob, ${fmtSom(r.data.records)} yozuv ✓`);
  });
}
$('zx').onclick = zxSheet;

/* ---------- toʻlovlar va hisobot ---------- */
let pays = null; // null: baza kodi hali ishga tushirilmagan
const M3 = [2, 6, 12], monLabel = n => n === 12 ? '1 yillik' : n + ' oylik', payLabel = p => (p.prime ? 'Prime ' : '') + monLabel(p.months);
const planUsd = (n, prime) => usdNum((prime ? CFG.primePlans : CFG.plans)?.[M3.indexOf(n)]?.price);
const usdIn = v => { v = String(v).trim().replace(/\s|\$/g, '').replace(',', '.'); return /^\d{1,5}(\.\d{1,2})?$/.test(v) ? +v : null; };
const usdFmt = n => '$' + (Number.isInteger(+n) ? fmtSom(n) : (+n).toFixed(2));
async function payLoad() {
  const { data, error } = await sb.rpc('daftar_admin_pay_list');
  if (error) { if (zMissing(error)) pays = null; return error; }
  pays = data || [];
}
function paySheet(m, n, prime) {
  const base = planUsd(n, prime), label = payLabel({ prime, months: n });
  openSheet(`<h2>Toʻlov: ${label}</h2><p style="margin:0 0 12px"><b>${esc(nameOf(m))}</b></p><form id="pF" novalidate>
    <label class="f"><span>Qancha toʻladi, $</span><input id="pU" inputmode="decimal" autocomplete="off" value="${base}"></label>
    <p id="pS" style="margin:0 0 6px;color:var(--mut)"></p><p style="margin:0 0 8px;color:var(--mut);font-size:13px">Arzonroq bergan boʻlsangiz, summani oʻzgartiring. Sovgʻa boʻlsa 0 yozing: muddat uzayadi, hisobotga tushmaydi.</p>
    <div class="aerr" id="pE" role="alert"></div>
    <div class="g2"><button type="button" id="pC">Orqaga</button><button type="submit" class="acc" id="pG">Toʻladi ✓</button></div></form>`);
  const calc = () => { const v = usdIn($('pU').value); $('pS').textContent = [v && toSom(v) ? '≈ ' + toSom(v) : '', v != null && v < base ? `${usdFmt(base - v)} tushib berildi` : ''].filter(Boolean).join(' · '); }; calc();
  $('pU').oninput = () => { $('pE').textContent = ''; calc(); }; $('pC').onclick = () => merchantSheet(m.merchant_id);
  $('pF').onsubmit = async e => {
    e.preventDefault(); const v = usdIn($('pU').value); if (v == null) return $('pE').textContent = 'Summani raqam bilan yozing';
    $('pG').disabled = true;
    const { data, error } = await sb.rpc('daftar_admin_pay', { p_merchant: m.merchant_id, p_months: n, p_prime: prime, p_usd: v, p_rate: rate?.v || null, p_note: `${label} ${v ? 'toʻlandi' : 'sovgʻa'} ${dstr(tashToday())}` });
    if (error) { if ($('pG')) { $('pG').disabled = false; $('pE').textContent = errMsg(error); } else toast(errMsg(error)); return; }
    toast(`${prime ? 'Prime' : 'Muddat'}: ${dstr(data)} gacha ✓`); await Promise.all([load(), payLoad()]); merchantSheet(m.merchant_id);
  };
}
async function reportSheet() {
  const err = await payLoad(); if (err && !zMissing(err)) return toast(errMsg(err));
  const cl = rows.filter(m => m.merchant_id !== me.id), ok = cl.filter(m => status(m) === 'ok'), mon = tashToday().slice(0, 7), pm = new Date(Date.UTC(+mon.slice(0, 4), +mon.slice(5) - 2, 1)).toISOString().slice(0, 7);
  const nw = k => cl.filter(m => tDay(m.created_at).slice(0, 7) === k).length;
  const soon = cl.filter(m => { const d = daysLeft(m.paid_until); return d >= 0 && d <= 30; }).sort((a, b) => String(a.paid_until).localeCompare(String(b.paid_until)));
  const isP = m => m.prime_until && daysLeft(m.prime_until) >= 0, exp = soon.reduce((t, m) => t + planUsd(2, isP(m)), 0);
  const apps = [...new Set(cl.map(m => m.app || ''))].map(a => ({ a, n: cl.filter(m => (m.app || '') === a).length })).sort((x, y) => y.n - x.n);
  const line = (b, s, r) => `<div class="sale"><span class="who"><b>${b}</b><span>${s}</span></span><span class="m">${r}</span></div>`;
  openSheet(`<h2>📊 Hisobot</h2>
    ${pays ? `<div class="kp"><div><b>${usdFmt(pays.reduce((t, p) => t + +p.usd, 0))}</b><span>Jami tushum, hamma vaqt</span></div><div><b>${pays.length}</b><span>Toʻlovlar soni</span></div></div>
      <button type="button" style="width:100%;margin:8px 0 14px" id="pAdd">+ Toʻlov yozish</button><div id="prRep"></div>`
      : `<div class="kv">Tushum hisoboti hali yoqilmagan. Bir marta sozlansa, har bir toʻlov oʻzi yozilib boradi.</div><button type="button" class="acc" style="width:100%" id="pSetup">Yoqish</button>`}
    <h3>👥 Mijozlar (sizdan tashqari)</h3>
    <div class="kp"><div><b>${ok.length} / ${cl.length}</b><span>Faol / jami</span></div><div><b>${cl.filter(isP).length}</b><span>⭐ Prime faol</span></div><div><b>${nw(mon)}</b><span>Shu oyda qoʻshildi</span></div><div><b>${nw(pm)}</b><span>Oʻtgan oyda qoʻshildi</span></div></div>
    ${apps.map(x => line(x.a ? esc(appName(x.a)) : 'Ilova ulanmagan', 'Ilova', x.n + ' ta')).join('')}
    <h3>📅 30 kun ichida toʻlashi kerak (${soon.length})</h3>
    ${soon.length ? `<p style="margin:0 0 6px;color:var(--mut);font-size:14px">Hammasi faqat 2 oylik olsa ham: <b>${usdFmt(exp)}</b></p>` + soon.slice(0, 50).map(m => line(esc(nameOf(m)), `${dstr(m.paid_until)} · ${daysLeft(m.paid_until) ? daysLeft(m.paid_until) + ' kun qoldi' : 'bugun tugaydi'}`, isP(m) ? '⭐' : '')).join('') : '<p style="color:var(--mut)">Hozircha hech kim yoʻq</p>'}
    <button type="button" style="width:100%;margin-top:14px" data-close>Yopish</button>`);
  $('sh').scrollTop = 0;
  if ($('pSetup')) $('pSetup').onclick = setupSheet;
  if (pays) { $('pAdd').onclick = payAddForm; drawPays(); }
}
const tParts = t => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).map(x => [x.type, x.value]));
const tDay = t => { const p = tParts(t); return `${p.year}-${p.month}-${p.day}`; };
function drawPays() {
  const el = $('prRep'); if (!el) return;
  if (!el._prState) el._prState = { period: 'month', anchor: tashToday() };
  window.PrimeReports.render(el, {
    events: pays.map(p => { const t = tParts(p.at); return { date: tDay(p.at), time: t.hour + ':' + t.minute, item: payLabel(p), qty: 1, amount: +p.usd, who: nameOf(p), deal: p.merchant_id || p.phone, pid: p.id }; }),
    catalog: [...M3.map(monLabel), ...M3.map(n => 'Prime ' + monLabel(n))], today: tashToday(), lang: Yozuv.on ? 'cyr' : 'lat',
    labels: { total: 'Tushum', sum: '$', qty: 'Toʻlovlar', pcs: 'ta', deals: 'Toʻlagan mijozlar', avg: 'Har mijozdan oʻrtacha', chartDay: 'Soatlar boʻyicha tushum', chartPer: 'Kunlar boʻyicha tushum', topItems: 'Eng koʻp olingan tarif', lowItems: 'Eng kam olingan tarif', notSold: 'Bu davrda olinmagan', topWho: 'Eng koʻp toʻlaganlar', lowWho: 'Eng kam toʻlaganlar', empty: 'Bu davrda toʻlov yoʻq' },
    extra: ev => {
      const a = ev.map(e => pays.find(p => p.id === e.pid)).filter(Boolean), som = a.reduce((t, p) => t + p.usd * (p.rate || rate?.v || 0), 0), cut = a.reduce((t, p) => t + Math.max(0, planUsd(p.months, p.prime) - p.usd), 0);
      return `<div class="kp" style="margin-top:12px"><div><b>${som ? fmtSom(som) : '—'}</b><span>Tushum soʻmda (oʻsha kungi kurs)</span></div><div><b>${usdFmt(cut)}</b><span>Hozirgi narxdan tushib berilgan</span></div></div>
        <h4>🧾 Toʻlovlar (${a.length})</h4>${a.slice(0, 100).map(p => `<div class="sale"><span class="who"><b>${esc(nameOf(p))}</b><span>${dstr(tDay(p.at))} · ${payLabel(p)}</span></span><span class="m">${usdFmt(p.usd)}</span><button type="button" data-pdel="${+p.id}" aria-label="Toʻlovni oʻchirish">✕</button></div>`).join('')}${a.length > 100 ? '<p class="pr-muted">Oxirgi 100 tasi koʻrsatildi</p>' : ''}`;
    }
  });
}
$('sh').addEventListener('click', async e => {
  const b = e.target.closest('[data-pdel]'); if (!b) return;
  const p = pays.find(x => x.id === +b.dataset.pdel); if (!p || !ask(`${nameOf(p)}, ${usdFmt(p.usd)}: shu toʻlov hisobotdan oʻchirilsinmi? Mijozning muddati oʻzgarmaydi.`)) return;
  b.disabled = true; const { error } = await sb.rpc('daftar_admin_pay_del', { p_id: p.id });
  if (error) { b.disabled = false; return toast(errMsg(error)); }
  const st = $('prRep')?._prState; await reportSheet(); if (st && $('prRep')) { $('prRep')._prState = st; drawPays(); } toast('Toʻlov oʻchirildi');
});
function payAddForm() {
  const cl = rows.filter(m => m.merchant_id !== me.id).sort((a, b) => String(a.shop || '').localeCompare(String(b.shop || '')));
  if (!cl.length) return toast('Hali mijoz yoʻq');
  openSheet(`<h2>Toʻlov yozish</h2><p style="margin:0 0 12px;color:var(--mut)">Oldin toʻlaganlarni hisobotga qoʻshish uchun. Mijozning muddati oʻzgarmaydi.</p><form id="pF" novalidate>
    <label class="f"><span>Kim toʻladi</span><select id="pM">${cl.map(m => `<option value="${esc(m.merchant_id)}">${esc(nameOf(m))}</option>`).join('')}</select></label>
    <label class="f"><span>Tarifi</span><select id="pT">${[false, true].flatMap(pr => M3.map(n => `<option value="${n}|${pr ? 1 : ''}">${payLabel({ prime: pr, months: n })}</option>`)).join('')}</select></label>
    <div class="g2"><label class="f"><span>Summa, $</span><input id="pU" inputmode="decimal" autocomplete="off"></label><label class="f"><span>Sana</span><input id="pD" type="date" value="${tashToday()}" max="${tashToday()}"></label></div>
    <div class="aerr" id="pE" role="alert"></div>
    <div class="g2"><button type="button" id="pC">Orqaga</button><button type="submit" class="acc" id="pG">Yozish</button></div></form>`);
  const sel = () => { const [n, pr] = $('pT').value.split('|'); return [+n, !!pr]; }, price = () => { $('pU').value = planUsd(...sel()); }; price();
  $('pT').onchange = price; $('pC').onclick = reportSheet; $('pF').oninput = () => { $('pE').textContent = ''; };
  $('pF').onsubmit = async e => {
    e.preventDefault(); const v = usdIn($('pU').value), [n, pr] = sel(), d = $('pD').value;
    if (!v) return $('pE').textContent = 'Summani yozing'; if (!d) return $('pE').textContent = 'Sanani tanlang';
    $('pG').disabled = true;
    const { error } = await sb.rpc('daftar_admin_pay_add', { p_merchant: $('pM').value, p_months: n, p_prime: pr, p_usd: v, p_rate: d === tashToday() ? rate?.v || null : null, p_date: d });
    if (error) { if ($('pG')) { $('pG').disabled = false; $('pE').textContent = errMsg(error); } else toast(errMsg(error)); return; }
    await reportSheet(); if ($('prRep')) { $('prRep')._prState = { period: 'month', anchor: d }; drawPays(); } toast('Toʻlov yozildi ✓');
  };
}

/* ---------- sozlamalar ---------- */
const COLORS = [['', 'Oddiy', 'linear-gradient(135deg,#111 50%,#f3efec 50%)'], ['apelsin', 'Apelsin', '#ff4a1c'], ['bordo', 'Bordo', '#8e1b3a'], ['kok', 'Koʻk', '#1f5fd1'], ['binafsha', 'Binafsha', '#6a3bc9'], ['oq', 'Oq', '#ffffff']];
function applyColor() {
  const c = COLORS.find(x => x[0] === me?.user_metadata?.admin_color)?.[0] || '';
  if (c) document.documentElement.dataset.col = c; else delete document.documentElement.dataset.col;
  document.querySelector('meta[name=theme-color]').setAttribute('content', c ? COLORS.find(x => x[0] === c)[2] : '#111111'); return c;
}
function settingsSheet() {
  const c = applyColor(), cyr = Yozuv.on, cards = (pl, pre) => `<div class="plans">${(pl || []).map((p, i) => `<div class="plan${p.best ? ' best' : ''}"><b>${pre}${PLAN_UZ[i] || ''}</b><span class="pr">${esc(p.price)}</span><span class="s">${toSom(p.price)}</span></div>`).join('')}</div>`;
  openSheet(`<h2>⚙️ Sozlamalar</h2>
    <h3>Hisob</h3><div class="kv">Login: <b>${esc(phoneFmt(String(me.email || '').split('@')[0]))}</b>
Bu hisob Qarz daftari bilan bitta: raqam ham, parol ham bir xil.</div>
    <button type="button" style="width:100%" id="sePw">🔑 Parolni oʻzgartirish</button>
    <h3>Rang</h3><div class="cols">${COLORS.map(([id, n, bg]) => `<button type="button" data-ac="${id}" class="${c === id ? 'on' : ''}"><i style="background:${bg}"></i>${n}</button>`).join('')}</div>
    <h3>Yozuv</h3><div class="scr"><button type="button" data-as="cyr" class="${cyr ? 'on' : ''}">Кирилл</button><button type="button" data-as="lat" class="${cyr ? '' : 'on'}">${u('Lotin')}</button></div>
    <h3>Toʻlov eslatmasi necha kun oldin chiqsin</h3><div class="days">${[1, 3, 5, 7].map(n => `<button type="button" data-rd="${n}" class="${remDays === n ? 'on' : ''}">${n} kun</button>`).join('')}</div>
    <h3>Dollar kursi</h3><button type="button" style="width:100%" id="seR">💵 ${rate?.v ? `1 $ = ${fmtSom(rate.v)} soʻm · oʻzgartirish` : 'Qoʻlda yozish'}</button>
    <h3>Zaxira nusxa</h3><button type="button" style="width:100%" id="seZ">💾 Nusxalar va tiklash</button>
    <h3 style="margin-bottom:12px">Oddiy tarif</h3>${cards(CFG.plans, '')}
    <h3 style="margin-bottom:12px">⭐ Prime tarif</h3>${cards(CFG.primePlans, 'Prime ')}
    <button type="button" style="width:100%;margin-top:16px" data-close>Yopish</button>`);
  $('sePw').onclick = pwForm; $('seZ').onclick = zxSheet; $('seR').onclick = () => { setRateManual(); settingsSheet(); };
}
$('sh').addEventListener('click', async e => {
  const c = e.target.closest('[data-ac]'), s = e.target.closest('[data-as]'), d = e.target.closest('[data-rd]');
  if (d) { remDays = +d.dataset.rd; localStorage.setItem('mbRemDays', remDays); renderRem(); $('sh').querySelectorAll('[data-rd]').forEach(b => b.classList.toggle('on', b === d)); toast('Saqlandi'); }
  if (s && (s.dataset.as === 'cyr') !== Yozuv.on) { localStorage.setItem('admin-script', s.dataset.as); location.reload(); }
  if (c) {
    const { data, error } = await sb.auth.updateUser({ data: { admin_color: c.dataset.ac } }); if (error) return toast(errMsg(error));
    me = data.user; applyColor(); $('sh').querySelectorAll('[data-ac]').forEach(b => b.classList.toggle('on', b === c)); toast('Rang saqlandi');
  }
});
function pwForm() {
  openSheet(`<h2>Yangi parol</h2><p style="margin:0 0 12px;color:var(--mut)">Qarz daftariga ham shu parol bilan kirasiz.</p><form id="pwF" novalidate>
    <label class="f"><span>Yangi parol (kamida 6 ta belgi)</span><input id="p1" type="password" autocomplete="new-password"></label>
    <label class="f"><span>Yana bir marta yozing</span><input id="p2" type="password" autocomplete="new-password"></label>
    <div class="aerr" id="pE" role="alert"></div><div class="g2"><button type="button" id="pC">Orqaga</button><button type="submit" class="acc" id="pG">Saqlash</button></div></form>`);
  $('pC').onclick = settingsSheet; $('pwF').oninput = () => { $('pE').textContent = ''; };
  $('pwF').onsubmit = async e => {
    e.preventDefault(); const a = $('p1').value;
    if (a.length < 6) return $('pE').textContent = 'Kamida 6 ta belgi yozing'; if (a !== $('p2').value) return $('pE').textContent = 'Ikkala parol bir xil emas';
    $('pG').disabled = true; let error; try { error = (await sb.auth.updateUser({ password: a })).error; } catch (x) { error = x; }
    if (error) { if ($('pG')) { $('pG').disabled = false; $('pE').textContent = /different|same/i.test(error.message) ? 'Bu eski parol. Boshqasini yozing' : errMsg(error); } return; }
    closeSheet(); toast('Parol oʻzgardi ✓');
  };
}
$('repB').onclick = reportSheet; $('setB').onclick = settingsSheet;

/* ---------- hodisalar ---------- */
$('list').addEventListener('click', e => { const r = e.target.closest('[data-m]'); if (r) merchantSheet(r.dataset.m); });
$('q').addEventListener('input', render);
$('add').onclick = addForm;
function setFilt(f) { filt = f; document.querySelectorAll('#filt [data-f],#pstats [data-f]').forEach(x => x.classList.toggle('on', x.dataset.f === f && !(x.closest('#pstats') && f === 'all'))); render(); }
$('filt').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) setFilt(b.dataset.f); });
$('pstats').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { setFilt(filt === b.dataset.f ? 'all' : b.dataset.f); if (filt !== 'all') $('filt').querySelector(`[data-f="${filt}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest' }); } });

/* ---------- kirish ---------- */
const phoneEmail = ph => { let d = String(ph || '').replace(/\D/g, ''); if (d.length === 9) d = '998' + d; return d.length === 12 ? d + '@' + (CFG.emailDomain || 'users.bozordaftari.app') : null; };
$('aForm').onsubmit = async e => {
  e.preventDefault(); $('aErr').textContent = '';
  const email = phoneEmail($('aPhone').value);
  if (!email) { $('aErr').textContent = 'Telefon raqamni toʻliq yozing'; return; }
  $('aGo').disabled = true;
  try {
    const { error } = await sb.auth.signInWithPassword({ email, password: $('aPw').value });
    if (error) $('aErr').textContent = /invalid login/i.test(error.message) ? 'Telefon raqam yoki parol notoʻgʻri' : errMsg(error);
  } catch (x) { $('aErr').textContent = errMsg(x); }
  $('aGo').disabled = false;
};
const signOut = () => sb.auth.signOut({ scope: 'local' });
$('out').onclick = signOut; $('denyOut').onclick = signOut;

async function start(user) {
  if (me && user && me.id === user.id) return;
  me = user || null;
  $('auth').hidden = $('adm').hidden = $('deny').hidden = true;
  if (!me) { $('auth').hidden = false; return; }
  const { data, error } = await sb.rpc('daftar_is_admin');
  if (error || data !== true) { $('deny').hidden = false; if (error) $('deny').querySelector('.lead').textContent = errMsg(error); return; }
  $('adm').hidden = false; applyColor(); load(); payLoad(); zxCheck();
}

if (!window.supabase || !CFG.url) { document.body.innerHTML = '<p style="padding:20px">Sozlamalar topilmadi.</p>'; }
else {
  sb = window.supabase.createClient(CFG.url, CFG.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  sb.auth.onAuthStateChange((ev, session) => { setTimeout(() => start(session?.user || null), 0); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && me && !$('adm').hidden) load(); });
}
}
