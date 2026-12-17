/* Бозор дафтари: админ панели (фақат дастур эгаси учун) */
{
const $ = i => document.getElementById(i);
const CFG = window.DAFTAR_CONFIG || {};
const SITE = location.href.replace(/admin\.html.*$/, '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const tashToday = () => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); return p; };
const dstr = s => { if (!s) return '—'; const [y, m, d] = String(s).slice(0, 10).split('-'); return d + '.' + m + '.' + y; };
const daysLeft = s => s ? Math.round((new Date(s) - new Date(tashToday())) / 864e5) : -1;
const phoneFmt = d => { d = String(d || ''); return d.length === 12 ? `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}` : (d ? '+' + d : ''); };
const isTrial = m => m.paid_until && m.created_at && (new Date(m.paid_until) - new Date(String(m.created_at).slice(0, 10))) / 864e5 <= 8;
const status = m => { const d = daysLeft(m.paid_until); return d < 0 ? 'end' : isTrial(m) ? 'tr' : 'ok'; };
const ST = { ok: 'Тўлаган', tr: 'Синовда', end: 'Тугаган' };
const genPw = () => { const a = '23456789'; let s = ''; const r = crypto.getRandomValues(new Uint32Array(6)); for (const x of r) s += a[x % a.length]; return s; };
const errMsg = e => {
  const m = String(e?.message || e || '');
  if (/phone_exists/.test(m)) return 'Бу рақамга аллақачон ҳисоб очилган';
  if (/bad_phone/.test(m)) return 'Телефон рақам нотўғри (9 та рақам ёзинг)';
  if (/short_password/.test(m)) return 'Парол камида 6 белги бўлсин';
  if (/not_admin/.test(m)) return 'Рухсат йўқ';
  if (/function .* does not exist|Could not find the function/i.test(m)) return 'Админ функциялари ҳали ўрнатилмаган (admin.sql)';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Интернет йўқ. Қайта уриниб кўринг';
  return 'Хато: ' + m;
};

let sb, me, rows = [], filt = 'all', tt;
function toast(msg) { $('toast').textContent = msg; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => { $('toast').hidden = true; }, 3500); }
const copy = (text, ok) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(ok || 'Нусхаланди'), () => toast('Нусхалаб бўлмади: қўлда белгилаб олинг'));

/* ---------- рўйхат ---------- */
async function load() {
  const { data, error } = await sb.rpc('daftar_admin_list');
  if (error) { $('list').innerHTML = `<li class="empty">${esc(errMsg(error))}</li>`; return; }
  rows = data || [];
  render();
}
function render() {
  const c = { ok: 0, tr: 0, end: 0 };
  rows.forEach(m => c[status(m)]++);
  $('nAll').textContent = rows.length; $('nOk').textContent = c.ok; $('nTr').textContent = c.tr; $('nEnd').textContent = c.end;
  const q = $('q').value.trim().toLowerCase(), qd = q.replace(/\D/g, '');
  let list = rows.filter(m => !q || (m.shop || '').toLowerCase().includes(q) || (qd && (m.phone || '').includes(qd)));
  if (filt === 'soon') list = list.filter(m => { const d = daysLeft(m.paid_until); return d >= 0 && d <= 7; });
  else if (filt !== 'all') list = list.filter(m => status(m) === filt);
  list.sort((a, b) => String(a.paid_until).localeCompare(String(b.paid_until)));
  $('list').innerHTML = list.length ? list.map(m => {
    const s = status(m), d = daysLeft(m.paid_until), mine = m.merchant_id === me.id;
    return `<li class="row" data-m="${esc(m.merchant_id)}"><div class="who"><b>${esc(m.shop || 'Номсиз')}${mine ? ' (сиз)' : ''}</b><span class="s">${esc(phoneFmt(m.phone))}</span></div>
      <div class="rt"><span class="st ${s}">${ST[s]}</span><div>${dstr(m.paid_until)}</div><div>${d >= 0 ? d + ' кун қолди' : -d + ' кун олдин тугаган'}</div></div></li>`;
  }).join('') : `<li class="empty">${rows.length ? 'Топилмади' : 'Ҳали мижоз йўқ. «+ Мижоз» ни босинг'}</li>`;
}

/* ---------- ойна ---------- */
function openSheet(html) { $('sh').innerHTML = html; $('ov').hidden = false; }
function closeSheet() { $('ov').hidden = true; $('sh').innerHTML = ''; }
$('ov').addEventListener('click', e => { if (e.target.id === 'ov' || e.target.closest('[data-close]')) closeSheet(); });
const loginText = (phone, pw) => `Бозор дафтари\nСайт: ${SITE}\nЛогин (телефон): ${phoneFmt(phone)}\nПарол: ${pw}\n\nСайтни Safari да очинг, кириш учун шу рақам ва паролни ёзинг. «Поделиться» → «На экран Домой» орқали телефонга ўрнатиб олинг.`;

function addForm() {
  openSheet(`<h2>Янги мижоз</h2>
    <form id="fAdd" novalidate>
      <label class="f"><span>Телефон рақами (логин)</span><input id="nPhone" type="tel" inputmode="tel" placeholder="90 123 45 67" required></label>
      <label class="f"><span>Дўкон / исми</span><input id="nShop" placeholder="Масалан: Ахмад, кийим дўкони"></label>
      <label class="f"><span>Парол</span><input id="nPw" value="${genPw()}" autocomplete="off"></label>
      <label class="f"><span>Бепул синов (кун)</span><input id="nDays" type="number" inputmode="numeric" min="0" max="60" value="7"></label>
      <div class="aerr" id="nErr" role="alert"></div>
      <div class="g2"><button type="button" data-close>Бекор</button><button type="submit" class="acc" id="nGo">Очиш</button></div>
    </form>`);
  setTimeout(() => $('nPhone').focus(), 50);
  $('fAdd').onsubmit = async e => {
    e.preventDefault();
    const phone = $('nPhone').value, pw = $('nPw').value.trim(), shop = $('nShop').value.trim(), days = parseInt($('nDays').value, 10);
    $('nErr').textContent = ''; $('nGo').disabled = true;
    const { data, error } = await sb.rpc('daftar_admin_create', { p_phone: phone, p_password: pw, p_shop: shop || null, p_days: isNaN(days) ? 7 : days });
    $('nGo').disabled = false;
    if (error) { $('nErr').textContent = errMsg(error); return; }
    await load();
    const m = rows.find(r => r.merchant_id === data);
    const txt = loginText(m ? m.phone : phone.replace(/\D/g, ''), pw);
    openSheet(`<h2>Ҳисоб очилди ✓</h2>
      <p style="margin:0 0 4px;color:var(--mut)">Шу матнни мижозга Telegram орқали юборинг:</p>
      <div class="kv">${esc(txt)}</div>
      <button type="button" class="acc" style="width:100%;margin-bottom:8px" id="cpNew">Нусхалаш</button>
      <button type="button" style="width:100%" data-close>Ёпиш</button>`);
    $('cpNew').onclick = () => copy(txt, 'Нусхаланди. Энди Telegram га қўйинг');
  };
}

function merchantSheet(id) {
  const m = rows.find(r => r.merchant_id === id); if (!m) return;
  const s = status(m), d = daysLeft(m.paid_until), pl = CFG.plans || [];
  const months = [2, 6, 12];
  openSheet(`<h2>${esc(m.shop || 'Номсиз')}</h2>
    <div class="kv">Телефон: <a href="tel:+${esc(m.phone)}">${esc(phoneFmt(m.phone))}</a>
Ҳолат: <span class="st ${s}">${ST[s]}</span>
Муддат: <b>${dstr(m.paid_until)}</b> гача (${d >= 0 ? d + ' кун қолди' : 'тугаган'})
Очилган: ${dstr(m.created_at)}${m.last_sign_in_at ? '\nОхирги кириш: ' + dstr(m.last_sign_in_at) : ''}${m.note ? '\nИзоҳ: ' + esc(m.note) : ''}</div>
    <h3>Тўлов қилди — муддатни узайтириш</h3>
    <div class="ext">${months.map((n, i) => `<button type="button" class="${i === 2 ? 'acc' : ''}" data-ext="${n}">+${n === 12 ? '1 йил' : n + ' ой'}<small>${esc(pl[i]?.price || '')}</small></button>`).join('')}</div>
    <h3>Санани ўзи танлаш</h3>
    <div class="bar"><input id="sDate" type="date" value="${esc(m.paid_until || tashToday())}"><button type="button" class="pri" id="sSet">Қўйиш</button></div>
    <h3>Дўкон номи</h3>
    <div class="bar"><input id="sShop" value="${esc(m.shop || '')}"><button type="button" class="pri" id="sShopGo">Сақлаш</button></div>
    <h3>Бошқа</h3>
    <div class="g2" style="margin-bottom:10px"><button type="button" id="sPw">Янги парол</button><button type="button" id="sBlock" style="color:var(--acc)">Блоклаш</button></div>
    <button type="button" style="width:100%" data-close>Ёпиш</button>`);

  $('sh').querySelectorAll('[data-ext]').forEach(b => b.onclick = async () => {
    const n = +b.dataset.ext, label = n === 12 ? '1 йиллик' : n + ' ойлик';
    if (!confirm(`${m.shop || phoneFmt(m.phone)}: муддат ${label} га узайтирилсинми?`)) return;
    const { data, error } = await sb.rpc('daftar_admin_extend', { p_merchant: id, p_months: n, p_note: `${label} тўланди ${dstr(tashToday())}` });
    if (error) return toast(errMsg(error));
    toast(`Узайтирилди: ${dstr(data)} гача`); await load(); merchantSheet(id);
  });
  $('sSet').onclick = async () => {
    const v = $('sDate').value; if (!v) return;
    const { data, error } = await sb.rpc('daftar_admin_set_date', { p_merchant: id, p_date: v });
    if (error) return toast(errMsg(error));
    toast(`Муддат: ${dstr(data)} гача`); await load(); merchantSheet(id);
  };
  $('sShopGo').onclick = async () => {
    const { error } = await sb.rpc('daftar_admin_set_shop', { p_merchant: id, p_shop: $('sShop').value });
    if (error) return toast(errMsg(error));
    toast('Сақланди'); await load(); merchantSheet(id);
  };
  $('sBlock').onclick = async () => {
    if (id === me.id) return toast('Ўзингизни блоклай олмайсиз');
    if (!confirm('Шу мижоз блоклансинми? Маълумотлари ўчмайди, муддат узайтирилса яна очилади.')) return;
    const y = new Date(new Date(tashToday()) - 864e5).toISOString().slice(0, 10);
    const { error } = await sb.rpc('daftar_admin_set_date', { p_merchant: id, p_date: y, p_note: 'блокланган ' + dstr(tashToday()) });
    if (error) return toast(errMsg(error));
    toast('Блокланди'); await load(); merchantSheet(id);
  };
  $('sPw').onclick = async () => {
    const pw = genPw();
    if (!confirm(`Янги парол: ${pw}\nЭски парол ишламай қолади. Давом этилсинми?`)) return;
    const { error } = await sb.rpc('daftar_admin_password', { p_merchant: id, p_password: pw });
    if (error) return toast(errMsg(error));
    const txt = loginText(m.phone, pw);
    openSheet(`<h2>Янги парол ✓</h2><div class="kv">${esc(txt)}</div>
      <button type="button" class="acc" style="width:100%;margin-bottom:8px" id="cpPw">Нусхалаш</button>
      <button type="button" style="width:100%" data-close>Ёпиш</button>`);
    $('cpPw').onclick = () => copy(txt);
  };
}

/* ---------- ҳодисалар ---------- */
$('list').addEventListener('click', e => { const r = e.target.closest('[data-m]'); if (r) merchantSheet(r.dataset.m); });
$('q').addEventListener('input', render);
$('add').onclick = addForm;
$('filt').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filt = b.dataset.f; $('filt').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); render(); });

/* ---------- кириш ---------- */
const phoneEmail = ph => { let d = String(ph || '').replace(/\D/g, ''); if (d.length === 9) d = '998' + d; return d.length === 12 ? d + '@' + (CFG.emailDomain || 'users.bozordaftari.app') : null; };
$('aForm').onsubmit = async e => {
  e.preventDefault(); $('aErr').textContent = '';
  const email = phoneEmail($('aPhone').value);
  if (!email) { $('aErr').textContent = 'Телефон рақамни тўлиқ ёзинг'; return; }
  $('aGo').disabled = true;
  try {
    const { error } = await sb.auth.signInWithPassword({ email, password: $('aPw').value });
    if (error) $('aErr').textContent = /invalid login/i.test(error.message) ? 'Телефон рақам ёки парол нотўғри' : errMsg(error);
  } catch (x) { $('aErr').textContent = errMsg(x); }
  $('aGo').disabled = false;
};
const signOut = () => sb.auth.signOut();
$('out').onclick = signOut; $('denyOut').onclick = signOut;

async function start(user) {
  if (me && user && me.id === user.id) return;
  me = user || null;
  $('auth').hidden = $('adm').hidden = $('deny').hidden = true;
  if (!me) { $('auth').hidden = false; return; }
  const { data, error } = await sb.rpc('daftar_is_admin');
  if (error || data !== true) { $('deny').hidden = false; if (error) $('deny').querySelector('.lead').textContent = errMsg(error); return; }
  $('adm').hidden = false; load();
}

if (!window.supabase || !CFG.url) { document.body.innerHTML = '<p style="padding:20px">Созламалар топилмади.</p>'; }
else {
  sb = window.supabase.createClient(CFG.url, CFG.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  sb.auth.onAuthStateChange((ev, session) => { setTimeout(() => start(session?.user || null), 0); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && me && !$('adm').hidden) load(); });
}
}
