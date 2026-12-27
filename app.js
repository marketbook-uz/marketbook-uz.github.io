/* MarketBook: савдогарлар учун қарз, заказ ва дўкон дафтари */
{
const $ = i => document.getElementById(i);
const CFG = window.DAFTAR_CONFIG || {};

/* ---------- ёзув: кирилл / лотин ---------- */
// Фойдаланувчи киритган матн M1...M2 белгилари ичида юради ва ҳеч қачон ўгирилмайди.
const M1 = '\uE000', M2 = '\uE001';
let LAT = false;
try { LAT = localStorage.getItem('daftar-script') === 'lat'; } catch (e) {}
const C2L = { а:'a',б:'b',в:'v',г:'g',д:'d',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'s',ч:'ch',ш:'sh',щ:'sh',ъ:'ʼ',ь:'',э:'e',ю:'yu',я:'ya',ё:'yo',ў:'oʻ',қ:'q',ғ:'gʻ',ҳ:'h',ы:'i' };
const VOW = /[аеёиоуэюяўъьАЕЁИОУЭЮЯЎЪЬ]/;
function c2l(s) {
  return s.replace(/[\u0400-\u04FF]/g, (ch, i) => {
    const lo = ch.toLowerCase(); let r;
    if (lo === 'е') { const p = s[i - 1] || ''; r = (!p || !/[\p{L}]/u.test(p) || VOW.test(p)) ? 'ye' : 'e'; }
    else r = C2L[lo] ?? ch;
    if (ch !== lo && r) { const n = s[i + 1] || ''; r = (n && n !== n.toLowerCase()) ? r.toUpperCase() : r[0].toUpperCase() + r.slice(1); }
    return r;
  });
}
function T(s) {
  s = String(s ?? '');
  if (!LAT) return s.replace(/[\uE000\uE001]/g, '');
  let out = '', buf = '', depth = 0;
  for (const ch of s) {
    if (ch === M1) { if (!depth) { out += c2l(buf); buf = ''; } depth++; }
    else if (ch === M2) depth = Math.max(0, depth - 1);
    else if (depth) out += ch; else buf += ch;
  }
  return out + c2l(buf);
}
const escRaw = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const esc = s => M1 + escRaw(s) + M2;          // HTML ичидаги фойдаланувчи матни
const u = s => M1 + String(s ?? '') + M2;      // оддий матн ичидаги фойдаланувчи матни
const put = (el, html) => { (typeof el === 'string' ? $(el) : el).innerHTML = T(html); };
const txt = (el, s) => { (typeof el === 'string' ? $(el) : el).textContent = T(s); };
function translateStatic(root) {
  if (!LAT) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) w.currentNode.nodeValue = c2l(w.currentNode.nodeValue);
  root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(e => ['placeholder', 'aria-label', 'title'].forEach(a => e.hasAttribute(a) && e.setAttribute(a, c2l(e.getAttribute(a)))));
  document.title = c2l(document.title);
  document.documentElement.lang = 'uz-Latn';
}

/* ---------- ёрдамчилар ---------- */
const fmt = n => (n < 0 ? '−' : '') + String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const num = s => Number(String(s ?? '').replace(/[^\d]/g, '')) || 0;
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const dstr = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return d + '.' + m + '.' + y; };
const nowTime = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const nowLocal = () => today() + 'T' + nowTime();
const tm = t => t.time || (t.ts ? (d => pad(d.getHours()) + ':' + pad(d.getMinutes()))(new Date(t.ts)) : '');
const dt = t => dstr(t.date) + (tm(t) ? ' ' + tm(t) : '');
const key = t => (t.date || '') + ' ' + tm(t) + ' ' + (t.ts || 0);
// Қидирув: Қ=К, Ғ=Г, Ҳ=Х, Ў=У (ёки О), кирилл=лотин. «кора» деб ёзса ҳам «Қора» (ва «Qora») топилади
const FOLD = { а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ҳ: 'h', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya' };
const fold = (s, o) => String(s ?? '').normalize('NFC').toLowerCase().replace(/ў|o[ʻʼ'‘’`]/g, o).replace(/[ʻʼ'‘’`]/g, '').replace(/[а-яёғқҳ]/g, c => FOLD[c] ?? c).replace(/q/g, 'k').replace(/x/g, 'h').replace(/ts/g, 's').replace(/ye/g, 'e').replace(/\s+/g, ' ').trim();
// 2 = сўз бошидан мос (тепада чиқади), 1 = ўртасида, 0 = йўқ
const found = (text, q) => Math.max(...(/[а-яёғқҳў]/i.test(q) ? ['u'] : ['o', 'u']).map(o => { const t = ' ' + fold(text, o), w = fold(q, o); return !w || t.includes(' ' + w) ? 2 : t.includes(w) ? 1 : 0; }));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const telOf = ph => String(ph || '').replace(/[^\d+]/g, '');
const PHONE_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>';
const KIND = { start: 'Бошланғич қарз', sale: 'Қарзга берилди', pay: 'Тўлов олинди', order: 'Заказ', dona: 'Донага сотилди' }; // dona: мижозсиз, қарзга ёзилмайди
const whoOf = t => t.type === 'dona' ? 'Донага' : esc(clients[t.cid]?.name || '—'), whoTxt = t => t.type === 'dona' ? 'Донага' : u(clients[t.cid]?.name || '—');
const KINDS = ['clients', 'tx', 'shop', 'needs', 'products'];

/* ---------- ҳолат ---------- */
let clients = {}, txs = {}, stock = {}, needs = {}, products = {};
let loaded = false, view = 'clients', cur = null, lastDel = null;
let sb = null, me = null, chan = null, paidUntil = null;

const daysLeft = () => paidUntil ? Math.round((Date.parse(paidUntil) - Date.parse(today())) / 864e5) : -1;
async function checkSub() {
  const { data, error } = await sb.from('subscriptions').select('*').eq('merchant_id', me.id).maybeSingle();
  if (error) throw error;
  paidUntil = data?.paid_until || null;
  // app: бўш (null) = илова ҳали тайёр эмас; 'qarz' = шу дафтар; бошқа ном = apps/<ном>/ иловаси
  myApp = data && 'app' in data ? data.app : 'qarz';
  if (myApp === 'oylik') myApp = 'medgo'; // MEDGO ойлик → MEDGO ҳисобот
  primeUntil = data?.prime_until || null;
  isPrime = !!primeUntil && primeUntil >= today();
  applyColor();
  return daysLeft() >= 0;
}
function showLock() {
  if (chan) { sb.removeChannel(chan); chan = null; }
  closeForm(); $('app').hidden = true; $('auth').hidden = true; $('lock').hidden = false;
  txt('lockMsg', paidUntil ? `Обунангиз ${dstr(paidUntil)} куни тугаган.` : 'Сизда ҳали обуна йўқ.');
  txt('lockContact', CFG.contact || '');
  put('lockPlans', plansHtml());
}
let isAdmin = false, myApp = 'qarz', isPrime = false, primeUntil = null;
const COLORS = [['', 'Апельсин', '#ff4a1c'], ['bordo', 'Бордо', '#8e1b3a'], ['kok', 'Кўк', '#1f5fd1'], ['binafsha', 'Бинафша', '#6a3bc9'], ['qora', 'Қора', '#111111'], ['oq', 'Оқ', '#ffffff']];
function applyColor() {
  const c = isPrime ? (me?.user_metadata?.color || '') : '';
  const col = COLORS.find(x => x[0] === c) || COLORS[0];
  if (col[0]) document.documentElement.dataset.col = col[0]; else delete document.documentElement.dataset.col;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', col[2]);
}
function showBlank() {
  if (chan) { sb.removeChannel(chan); chan = null; }
  closeForm(); $('app').hidden = true; $('auth').hidden = true; $('lock').hidden = true; $('blank').hidden = false;
  txt('blankContact', CFG.contact || '');
}
// Тариф карталари: номи ва изоҳи config.js дан келади, шунинг учун лотинга ҳам ўгирилади
const planCards = pl => `<div class="plans">${(pl || []).map(p => `<div class="plan${p.best ? ' best' : ''}">${p.best ? '<span class="tag">Энг фойдали</span>' : ''}<b>${escRaw(p.name)}</b><span class="pr">${escRaw(p.price)}</span><span class="s">${escRaw(p.note || '')}</span></div>`).join('')}</div>`;
const primeCards = () => (CFG.primePlans || []).length ? `<h3 style="margin:18px 0 8px">⭐ Prime тариф</h3><p class="s" style="color:var(--mut);font-size:14px;margin:0 0 12px">Кунлик, ҳафталик ва ойлик ҳисоботлар, графиклар ва иловага ранг танлаш.</p>${planCards(CFG.primePlans)}` : '';
function plansHtml() {
  if (!(CFG.plans || []).length) return '';
  return `<h3 style="margin:10px 0 12px">Оддий тариф</h3>${planCards(CFG.plans)}${primeCards()}`
    + (CFG.setup ? `<p class="s" style="color:var(--mut);font-size:14px;margin:8px 0 0">${escRaw(CFG.setup)}</p>` : '')
    + (CFG.phone ? `<a class="paycall" href="tel:${esc(CFG.phone)}">📞 Тўлов учун қўнғироқ қилиш</a>` : '');
}
const catalog = () => Object.entries(products).map(([id, p]) => ({ id, ...p })).sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0) || (a.name || '').localeCompare(b.name || ''));
const bal = cid => Object.values(txs).reduce((s, t) => t.cid !== cid ? s : s + ((t.type === 'sale' || t.type === 'start') ? t.amount : t.type === 'pay' ? -t.amount : 0), 0);
const lastAct = cid => Object.values(txs).filter(t => t.cid === cid).reduce((m, t) => !m || key(t) > key(m) ? t : m, null);
const turT = i => i.tur === 'dona' ? ' (донага)' : i.tur === 'optom' ? ' (оптом)' : '';
const desc = t => {
  const p = [];
  const it = t.items || (t.qty ? [{ product: t.product, qty: t.qty, price: t.price }] : []);
  if (it.length) p.push(it.map(i => esc(i.product || '—') + ' ' + fmt(i.qty) + ' та' + (i.price ? ' × ' + fmt(i.price) : '') + turT(i)).join(', '));
  if (t.type === 'pay' && t.ref && txs[t.ref]) p.push(dt(txs[t.ref]) + ' ' + (txs[t.ref].type === 'start' ? 'бошланғич қарз' : 'заказ') + ' учун');
  const nt = String(t.note || ''), fromO = /(^| · )заказдан$/.test(nt);
  if (nt) { const own = fromO ? nt.replace(/(^| · )заказдан$/, '') : nt; if (own) p.push(esc(own)); if (fromO) p.push('заказдан'); }
  if (it.some(i => i.sid)) p.push('дўкондан');
  return p.join(' · ');
};

function alloc(cid) {
  const mine = Object.values(txs).filter(t => t.cid === cid);
  const debts = mine.filter(t => t.type !== 'pay').sort((a, b) => key(a).localeCompare(key(b)));
  const paid = {}; let pool = 0;
  const left = t => t.amount - (paid[t.id] || 0);
  mine.filter(t => t.type === 'pay').forEach(p => {
    const d = p.ref && txs[p.ref] && txs[p.ref].cid === cid ? txs[p.ref] : null;
    if (d) { const a = Math.min(p.amount, Math.max(0, left(d))); paid[d.id] = (paid[d.id] || 0) + a; pool += p.amount - a; } else pool += p.amount;
  });
  for (const d of debts) { if (pool <= 0) break; if (d.type === 'order') continue; const a = Math.min(pool, Math.max(0, left(d))); paid[d.id] = (paid[d.id] || 0) + a; pool -= a; }
  return paid;
}

/* ---------- кўриниш ---------- */
function render() {
  if (!me) return;
  const ids = Object.keys(clients);
  const total = ids.reduce((s, id) => s + Math.max(0, bal(id)), 0);
  const debtors = ids.filter(id => bal(id) > 0).length;
  const open = Object.values(txs).filter(t => t.type === 'order');
  put('total', fmt(total) + '<small>сўм</small>');
  const dl = daysLeft();
  $('subWarn').hidden = !(paidUntil && dl >= 0 && dl <= 3);
  if (!$('subWarn').hidden) txt('subWarn', 'Обуна' + (dl === 0 ? ` бугун тугайди (${dstr(paidUntil)}).` : ` ${dl} кундан кейин тугайди (${dstr(paidUntil)}).`) + ' Тарифларни кўриш учун шу ерни босинг.');
  txt('meta', !loaded ? 'Маълумот юкланмоқда…' : ids.length ? `${debtors} та қарздор · ${ids.length} та мижоз` : 'Ҳали мижоз йўқ');
  const openN = Object.values(needs).filter(n => !n.bought).length;
  put('nc', openN ? '<span class="pill">' + openN + '</span>' : '');
  put('oc', open.length ? '<span class="pill">' + open.length + '</span>' : '');
  for (const v of ['clients', 'orders', 'shop', 'need', 'client', 'settings']) $('v-' + v).hidden = view !== v;
  $('v-client').dataset.id = view === 'client' ? cur : ''; // bezak qaysi mijoz ochiqligini bilishi uchun
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === (view === 'client' ? 'clients' : view)));

  if (view === 'clients') {
    const q = $('q').value.trim();
    const list = ids.filter(id => found(clients[id].name + ' ' + (clients[id].phone || ''), q))
      .sort((a, b) => bal(b) - bal(a) || clients[a].name.localeCompare(clients[b].name));
    put('list', list.length ? list.map(id => {
      const c = clients[id], b = bal(id), la = lastAct(id);
      return `<li class="row" data-c="${esc(id)}"><div class="who"><b>${esc(c.name)}</b><span class="s">${esc(c.phone || '')}${c.phone && la ? ' · ' : ''}${la ? 'охирги: ' + dt(la) : ''}</span></div>${telOf(c.phone) ? `<a class="call" href="tel:${esc(telOf(c.phone))}" aria-label="Қўнғироқ қилиш: ${esc(c.name)}">${PHONE_SVG}</a>` : ''}
        ${b > 0 ? `<div class="amt d">${fmt(b)}</div>` : b < 0 ? `<div class="amt p">+${fmt(-b)}</div>` : `<div class="amt z">Қарзи йўқ</div>`}</li>`;
    }).join('') : `<li class="empty">${loaded ? (q ? 'Топилмади' : '"+ Мижоз" тугмасини босиб биринчи мижозни қўшинг') : 'Юкланмоқда…'}</li>`);
  }

  if (view === 'orders') {
    const os = open.sort((a, b) => key(a).localeCompare(key(b)));
    put('olist', os.length ? os.map(t => `<li class="tx"><div class="who"><b>${esc(clients[t.cid]?.name || '—')}</b><div class="s">${dt(t)} · ${desc(t)}</div></div>
      <div class="amt">${fmt(t.amount)}</div><button data-done="${esc(t.id)}" class="acc">Берилди</button><button class="x" data-del="${esc(t.id)}" aria-label="Ўчириш">×</button></li>`).join('')
      : '<li class="empty">Очиқ заказ йўқ</li>');
  }

  if (view === 'need') {
    const all = Object.entries(needs).map(([id, n]) => ({ id, ...n }));
    const op = all.filter(n => !n.bought).sort((a, b) => key(a).localeCompare(key(b)));
    const got = all.filter(n => n.bought && n.bdate === today()).sort((a, b) => (b.bdate + b.btime).localeCompare(a.bdate + a.btime));
    const sOpen = op.reduce((t, n) => t + (n.sum || 0), 0), sGot = got.reduce((t, n) => t + (n.sum || 0), 0);
    put('v-need', `<div class="ss"><div><span>Олиш керак (тахминан)</span><b>${fmt(sOpen)}</b></div><div><span>Бугун сарфланди</span><b>${fmt(sGot)}</b></div></div><div class="bar"><p style="flex:1;margin:0;color:var(--mut);font-size:14px;align-self:center">Олиш керак бўлган нарсаларни ёзинг. Олгач, «Олдим» ни босинг.</p><button id="addN" class="pri">+ Қўшиш</button></div>
      <ul>${op.length ? op.map(n => `<li class="nd"><div class="who"><b>${esc(n.name)}</b><span class="s">${dt(n)}${n.note ? ' · ' + esc(n.note) : ''}</span></div>
        <div style="text-align:right">${n.qty ? `<div class="nq">${esc(n.qty)}</div>` : ''}${n.sum ? `<div class="s" style="font-size:13px;color:var(--mut)">${fmt(n.sum)} сўм</div>` : ''}</div><button class="acc sm" data-got="${esc(n.id)}">Олдим</button><button class="x" data-ndel="${esc(n.id)}" aria-label="Ўчириш">×</button></li>`).join('')
        : '<li class="empty">Ҳозирча ҳаммаси олинган. Янги нарса керак бўлса, «+ Қўшиш» ни босинг.</li>'}</ul>
      ${got.length ? '<h3>Бугун олинганлар <span style="font-weight:400">· соат 00:00 да рўйхатдан ўчади</span></h3><ul>' + got.map(n => `<li class="nd"><div class="who"><b style="text-decoration:line-through;color:var(--mut)">${esc(n.name)}</b><span class="s">олинди: ${dstr(n.bdate)} ${esc(n.btime)}</span></div><div style="text-align:right">${n.qty ? `<div class="nq" style="color:var(--mut)">${esc(n.qty)}</div>` : ''}${n.sum ? `<div style="font-weight:600">${fmt(n.sum)} сўм</div>` : ''}</div></li>`).join('') + '</ul>' : ''}`);
  }

  if (view === 'shop') {
    const items = Object.entries(stock).map(([id, x]) => ({ id, ...x }));
    const pcs = items.reduce((t, x) => t + (x.qty || 0), 0);
    const val = items.reduce((t, x) => t + (x.qty || 0) * (x.price || 0), 0);
    const noP = items.filter(x => x.qty > 0 && !x.price).length;
    if (!$('shopTop')) put('v-shop', `<div id="shopTop"></div><div class="bar"><input id="sq2" type="search" placeholder="Маҳсулот қидириш" aria-label="Маҳсулот қидириш"><button id="addS" class="pri">+ Маҳсулот</button></div><button id="allP" type="button" style="width:100%;margin-top:10px">Танлаб нарх қўйиш</button><ul id="slist"></ul>`);
    $('allP').hidden = items.length < 2;
    const sq = $('sq2').value.trim();
    const list = items.filter(x => found(x.name, sq)).sort((a, b) => found(b.name, sq) - found(a.name, sq) || (a.name || '').localeCompare(b.name || ''));
    put('shopTop', `<div class="ss"><div style="grid-column:1/-1"><span>Дўкондаги ҳамма маҳсулот пули</span><b style="font-size:38px">${fmt(val)} <small style="font-size:16px">сўм</small></b>${noP ? `<span style="color:var(--acc)">${noP} та маҳсулотнинг нархи ёзилмаган</span>` : ''}</div><div><span>Дўконда жами</span><b>${fmt(pcs)} та</b></div><div><span>Маҳсулот турлари</span><b>${items.length}</b></div></div>`);
    const nt = Object.values(txs).filter(untaken).length;
    if (nt) $('shopTop').insertAdjacentHTML('beforeend', T(`<button type="button" id="unT" class="unt">⚠️ ${nt} та сотув дўкондан айрилмаган<small>Текшириш учун босинг</small></button>`));
    put('slist', list.length ? list.map(x => `<li class="row" data-sp="${esc(x.id)}"><div class="who"><b>${esc(x.name)}</b><span class="s">${x.price ? 'оптом ' + fmt(x.price) + ' сўм' + (x.qty ? ' · жами ' + fmt(x.qty * x.price) + ' сўм' : '') : '<span style="color:var(--acc)">нархи ёзилмаган</span>'}</span><span class="s" style="display:block">${x.date ? 'ўзгарди: ' + dstr(x.date) + ' ' + esc(x.time || '') : ''}</span></div>
        ${x.qty > 0 ? `<div class="qty">${fmt(x.qty)}<small>та</small></div>` : '<div class="qty zero">Тугаган</div>'}</li>`).join('')
      : `<li class="empty">${sq ? 'Топилмади' : '"+ Маҳсулот" тугмасини босиб, дўкондаги маҳсулотларни тури ва ранги билан қўшинг.'}</li>`);
  }

  if (view === 'settings') renderSettings();

  if (view === 'client') {
    const c = clients[cur];
    if (!c) { view = 'clients'; return render(); }
    const b = bal(cur);
    const hist = Object.values(txs).filter(t => t.cid === cur).sort((x, y) => key(y).localeCompare(key(x)));
    const orders = hist.filter(t => t.type === 'order'), rest = hist.filter(t => t.type !== 'order');
    const pd = alloc(cur);
    const txRow = t => {
      const dl = t.type !== 'pay', paid = pd[t.id] || 0, left = dl ? t.amount - paid : 0;
      const st = !dl ? '' : left <= 0 ? '<span class="ok">Тўланди ✓</span>' : paid ? `<span class="lf">Тўланди ${fmt(paid)} · қолди ${fmt(left)}</span>` : t.type === 'order' ? '' : '<span class="lf">Тўланмаган</span>';
      return `<li class="tx2"><div class="tx"><div class="who"><b>${KIND[t.type]}</b><div class="s">${dt(t)}${desc(t) ? ' · ' + desc(t) : ''}</div>${st ? '<div class="st">' + st + '</div>' : ''}</div>
        <div class="amt ${t.type === 'pay' ? 'p' : t.type === 'order' ? '' : 'd'}">${t.type === 'pay' ? '−' : t.type === 'order' ? '' : '+'}${fmt(t.amount)}</div>
        <button class="x" data-del="${esc(t.id)}" aria-label="Ўчириш">×</button></div>
        ${dl && (left > 0 || t.type === 'order' || untaken(t)) ? `<div class="ra">${t.type === 'order' ? `<button data-done="${esc(t.id)}" class="acc sm">Берилди</button>` : ''}${left > 0 ? `<button data-payfor="${esc(t.id)}" class="pri sm">Тўлов олиш</button>` : ''}${untaken(t) ? `<button data-take="${esc(t.id)}" class="sm">Дўкондан айириш</button>` : ''}</div>` : ''}</li>`;
    };
    put('v-client', `<button class="ghost back" id="back">← Мижозлар</button>
      <div class="ch"><div><h2>${esc(c.name)}</h2><div class="s">${c.note ? esc(c.note) : ''}</div>
      ${telOf(c.phone) ? `<div class="callrow"><a class="callbig" href="tel:${esc(telOf(c.phone))}">${PHONE_SVG}<span>Қўнғироқ қилиш<small>${esc(c.phone)}</small></span></a><button type="button" class="sm" id="cpPhone">Нусха</button></div>` : '<div class="s">Телефон ёзилмаган</div>'}</div>
      <button id="editC">Таҳрирлаш</button></div>
      <div class="debt"><div class="lbl" style="color:var(--mut)">${b < 0 ? 'Ортиқча тўлаган' : 'Ҳозирги қарзи'}</div>
      <div class="big" style="color:${b > 0 ? 'var(--acc)' : b < 0 ? 'var(--ok)' : 'var(--mut)'}">${fmt(Math.abs(b))}<small>сўм</small></div></div>
      <div class="acts"><button class="acc" data-add="sale">Қарзга<br>бердим</button><button class="pri" data-add="pay">Тўлов<br>олдим</button><button data-add="order">Заказ<br>қўшиш</button></div>
      ${orders.length ? '<h3>Очиқ заказлар</h3><ul>' + orders.map(txRow).join('') + '</ul>' : ''}
      <h3>Тарих</h3><ul>${rest.length ? rest.map(txRow).join('') : '<li class="empty">Ҳали ёзув йўқ</li>'}</ul>`);
  }
}

/* ---------- созламалар ---------- */
function renderSettings() {
  const m = me.user_metadata || {};
  const cat = catalog();
  put('v-settings', `<div class="set">
    <h3 style="margin-top:4px">Дўкон номи</h3>
    <div class="bar"><input id="shopName" value="${esc(m.shop || '')}" placeholder="Масалан: Гулноза калпачоклари"><button id="saveShop" class="pri">Сақлаш</button></div>
    <div class="s" style="color:var(--mut);font-size:14px">Логин: ${esc(m.phone ? '+' + m.phone : (me.email || '').split('@')[0])}</div>
    <div class="s" style="font-size:14px;margin-top:4px">Обуна: <b>${paidUntil ? dstr(paidUntil) + ' гача' : '—'}</b>${daysLeft() >= 0 ? ` (${daysLeft()} кун қолди)` : ''}</div>

    ${isAdmin ? '<a class="paycall" style="background:var(--ink);color:var(--bg)" href="admin.html">Админ панели: мижозлар ва муддатлар</a>' : ''}
    ${plansHtml()}
    <p class="s" style="font-size:14px;margin-top:8px">⭐ Prime ҳолати: <b>${isPrime ? dstr(primeUntil) + ' гача ёқилган' : 'ёқилмаган'}</b></p>

    <h3>⭐ Ранг ${isPrime ? '' : '<span style="color:var(--mut);font-size:13px;font-weight:500">· Prime\'да</span>'}</h3>
    <div class="cols${isPrime ? '' : ' lock'}">${COLORS.map(([id, n, hex]) => `<button type="button" data-col="${id}" class="${isPrime && (m.color || '') === id ? 'on' : ''}"><i style="background:${hex}"></i>${n}</button>`).join('')}</div>

    <h3>Ёзув</h3>
    <div class="scr"><button data-scr="cyr" class="${LAT ? '' : 'on'}">Кирилл</button><button data-scr="lat" class="${LAT ? 'on' : ''}">${esc('Lotin')}</button></div>

    <h3>Заказ учун маҳсулотлар рўйхати</h3>
    <p style="color:var(--mut);font-size:14px;margin:0 0 6px">Заказ ва қарзга беришда шу маҳсулотлар тугма бўлиб чиқади. Нархни бўш қолдирсангиз, заказда ўзингиз ёзасиз.</p>
    <ul>${cat.length ? cat.map(p => `<li class="prow" data-pe="${esc(p.id)}" style="cursor:pointer"><div class="who"><b>${esc(p.name)}</b><span class="s">${p.price ? fmt(p.price) + ' сўм' : 'нархи заказда ёзилади'}</span></div><span style="color:var(--mut)">›</span></li>`).join('') : '<li class="empty" style="padding:14px 4px">Ҳали маҳсулот йўқ</li>'}</ul>
    <button id="addP" class="acc" style="margin-top:10px;width:100%">+ Маҳсулот қўшиш</button>

    <h3>Захира нусха</h3>
    <p style="color:var(--mut);font-size:14px;margin:0 0 8px">Барча маълумотларни файл қилиб сақлаб қўйинг. Керак бўлса, шу файлдан қайта тиклайсиз.</p>
    <div class="g2"><button id="expBtn">Юклаб олиш</button><button id="impBtn">Файлдан тиклаш</button></div>
    <input type="file" id="impFile" accept=".json,application/json" hidden>

    <h3>Хавфсизлик</h3>
    <div class="g2"><button id="pwBtn">Паролни ўзгартириш</button><button id="outBtn" class="danger">Чиқиш</button></div>
  </div>`);
}

function productForm(id) {
  const p = id ? products[id] : {};
  openForm(`<h2>${id ? 'Маҳсулотни таҳрирлаш' : 'Янги маҳсулот'}</h2>
    ${field('Номи', `<input name="name" required value="${esc(p.name || '')}" placeholder="Масалан: Тугмали калпачок">`)}
    ${field('Нархи (1 та), сўм — бўш қолса, заказда ёзилади', `<input name="price" data-n inputmode="numeric" placeholder="0" value="${p.price ? fmt(p.price) : ''}">`)}
    ${btns(id ? 'Сақлаш' : 'Қўшиш', id ? '<button type="button" id="delP" class="ghost danger" style="flex:none">Ўчириш</button>' : '')}`,
    fd => {
      const name = fd.get('name').trim(); if (!name) return false;
      const sort = id ? (p.sort ?? 0) : Math.max(0, ...Object.values(products).map(x => x.sort ?? 0)) + 1;
      save('products/' + (id || uid()), { name, price: num(fd.get('price')), sort }); render();
    });
  if (id) $('delP').onclick = () => confirmDel(`"${esc(p.name)}" рўйхатдан ўчирилсинми? Эски заказлар ўзгармайди.`, () => { const prev = { ...p }; remove('products/' + id); lastDel = [['products/' + id, prev]]; toast('Ўчирилди'); render(); });
}

function passwordForm() {
  openForm(`<h2>Паролни ўзгартириш</h2>
    ${field('Янги парол (камида 6 белги)', `<input name="pw" type="password" autocomplete="new-password" minlength="6" required>`)}
    ${field('Янги паролни яна ёзинг', `<input name="pw2" type="password" autocomplete="new-password" minlength="6" required>`)}
    <div class="aerr" id="pwErr"></div>
    ${btns('Сақлаш')}`, fd => {
      const a = fd.get('pw'), b = fd.get('pw2');
      if (a.length < 6) { txt('pwErr', 'Парол камида 6 белгидан иборат бўлсин'); return false; }
      if (a !== b) { txt('pwErr', 'Пароллар бир хил эмас'); return false; }
      sb.auth.updateUser({ password: a }).then(({ error }) => error ? toast('Ўзгартириб бўлмади: ' + u(error.message)) : toast('Парол ўзгарди'));
    });
}

function exportData() {
  const records = [];
  const add = (kind, m) => Object.entries(m).forEach(([id, d]) => { const x = { ...d }; delete x.id; records.push({ kind, id, data: x }); });
  add('clients', clients); add('tx', txs); add('shop', stock); add('needs', needs); add('products', products);
  const blob = new Blob([JSON.stringify({ app: 'bozor-daftari', version: 1, exported: new Date().toISOString(), records }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `daftar-${today()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Файл юклаб олинди');
}

async function importData(file) {
  let j;
  try { j = JSON.parse(await file.text()); } catch (e) { return toast('Файлни ўқиб бўлмади'); }
  const recs = (j && Array.isArray(j.records) ? j.records : []).filter(r => r && KINDS.includes(r.kind) && typeof r.id === 'string' && r.id && r.data && typeof r.data === 'object');
  if (!recs.length) return toast('Файлда маълумот топилмади');
  confirmDel(`Файлда ${recs.length} та ёзув бор. Улар дафтарга қўшилади (бир хиллари янгиланади). Давом этайликми?`, async () => {
    toast('Тикланмоқда…');
    for (let i = 0; i < recs.length; i += 400) {
      const rows = recs.slice(i, i + 400).map(r => ({ merchant_id: me.id, kind: r.kind, id: r.id, data: r.data, updated_at: new Date().toISOString() }));
      const { error } = await sb.from('records').upsert(rows, { onConflict: 'merchant_id,kind,id' });
      if (error) return err(error);
    }
    await loadAll(); render(); toast(`${recs.length} та ёзув тикланди`);
  }, 'Тиклаш');
}

/* ---------- ойналар ---------- */
let formSubmit = null;
function openForm(html, onSubmit) {
  put('frm', html);
  $('toast').hidden = true;
  formSubmit = onSubmit;
  $('ov').hidden = false;
  const f = $('frm').querySelector('input:not([type=hidden]):not([type=date]):not([type=datetime-local]):not([data-nf])');
  if (f) setTimeout(() => f.focus(), 30);
  $('frm').querySelectorAll('[data-n]').forEach(i => i.addEventListener('input', () => {
    const p = i.selectionStart, l = i.value.length;
    i.value = i.value.replace(/[^\d]/g, '') ? fmt(num(i.value)) : '';
    try { i.setSelectionRange(p + i.value.length - l, p + i.value.length - l); } catch (e) {}
  }));
}
const closeForm = () => { $('ov').hidden = true; formSubmit = null; };
$('frm').addEventListener('submit', e => { e.preventDefault(); if (formSubmit && formSubmit(new FormData($('frm'))) !== false) closeForm(); });
$('ov').addEventListener('click', e => { if (e.target.id === 'ov' || e.target.closest('[data-cancel]')) closeForm(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ov').hidden) closeForm(); });
const field = (lbl, inner) => `<label class="f"><span>${lbl}</span>${inner}</label>`;
const btns = (ok, extra = '') => `<div class="btns">${extra}<button type="button" data-cancel>Бекор</button><button class="acc" type="submit">${ok}</button></div>`;

function clientForm(id) {
  const c = id ? clients[id] : {};
  openForm(`<h2>${id ? 'Мижозни таҳрирлаш' : 'Янги мижоз'}</h2>
    ${field('Исми', `<input name="name" required value="${esc(c.name || '')}" placeholder="Масалан: Бунёд">`)}
    ${field('Телефон', `<input name="phone" type="tel" value="${esc(c.phone || '')}" placeholder="+998 90 123 45 67">`)}
    ${id ? '' : field('Ҳозирги қарзи (бўлса), сўм', `<input name="start" data-n inputmode="numeric" placeholder="0">`)}
    ${field('Изоҳ', `<input name="note" value="${esc(c.note || '')}" placeholder="Масалан: 3-қатор, дорихона">`)}
    ${btns(id ? 'Сақлаш' : 'Қўшиш', id ? '<button type="button" id="delC" class="ghost danger" style="flex:none">Ўчириш</button>' : '')}`,
    fd => {
      const name = fd.get('name').trim(); if (!name) return false;
      const nid = id || uid();
      save('clients/' + nid, { name, phone: fd.get('phone').trim(), note: fd.get('note').trim(), created: c.created || today() });
      const st = num(fd.get('start'));
      if (!id && st > 0) save('tx/' + uid(), { cid: nid, type: 'start', amount: st, date: today(), time: nowTime(), ts: Date.now(), note: '' });
      if (!id) { cur = nid; view = 'client'; }
      render();
    });
  if (id) $('delC').onclick = () => confirmDel(`"${esc(clients[id].name)}" ва унинг бутун тарихи ўчирилсинми?`, () => {
    const gone = [['clients/' + id, clients[id]], ...Object.values(txs).filter(t => t.cid === id).map(t => ['tx/' + t.id, strip(t)])];
    gone.forEach(([p]) => remove(p));
    lastDel = gone; toast('Мижоз ўчирилди'); view = 'clients'; render();
  });
}

function txForm(type, ref) {
  const titles = { sale: 'Қарзга маҳсулот бериш', pay: 'Тўлов олиш', order: 'Заказ қўшиш' };
  const goods = type !== 'pay';
  const lines = [];
  const cat = catalog();
  let dtTouched = false;
  const pd = alloc(cur);
  const unpaid = Object.values(txs).filter(t => t.cid === cur && t.type !== 'pay' && t.amount - (pd[t.id] || 0) > 0).sort((a, b) => key(a).localeCompare(key(b)));
  const leftOf = id => txs[id] ? txs[id].amount - (pd[id] || 0) : 0;
  const payPick = () => unpaid.length ? '<div class="f"><span>Қайси заказ учун? (танланмаса, энг эски қарздан ёпилади)</span><input type="hidden" name="ref" id="fref" value="' + esc(ref || '') + '"><div class="chips" id="pchips">' + unpaid.map(t => `<button type="button" class="chip${t.id === ref ? ' on' : ''}" data-ref="${esc(t.id)}"><b>${dt(t)} · ${t.type === 'start' ? 'Бошланғич қарз' : t.type === 'order' ? 'Заказ (берилмаган)' : 'Заказ'}</b><small>${fmt(t.amount)} · қолди ${fmt(leftOf(t.id))}</small></button>`).join('') + '</div></div>' : '';
  const chips = () => '<div class="f"><span>Маҳсулот қўшиш (бир нечтасини босиш мумкин)</span><div class="chips" id="chips">' + cat.map(p => `<button type="button" class="chip" data-pi="${esc(p.id)}"><b>${esc(p.name)}</b><small>${p.price ? fmt(p.price) + ' сўм' : 'нархини ёзасиз'}</small></button>`).join('') + '<button type="button" class="chip" data-pi="_other"><b>+ Бошқа</b><small>рўйхатда йўқ</small></button></div>' + (cat.length ? '' : '<div class="s" style="color:var(--mut);font-size:13px;margin-top:6px">Тугмалар учун маҳсулотларни «Созламалар» да қўшинг.</div>') + '</div><div id="lines"></div>';
  openForm(`<h2>${titles[type]}</h2><div class="note" style="margin-bottom:14px">${esc(clients[cur].name)} · ҳозирги қарзи ${fmt(bal(cur))} сўм</div>
    ${goods ? chips() : payPick()}
    ${field(goods ? 'Жами сумма, сўм' : 'Олинган сумма, сўм', `<input name="amount" id="fa" data-n inputmode="numeric" placeholder="0" required>`)}
    <div class="g2">${field('Сана ва вақт', `<input name="date" id="fdt" type="datetime-local" value="${nowLocal()}">`)}${field('Изоҳ', `<input name="note" placeholder="${type === 'pay' ? 'Нақд / карта' : 'ихтиёрий'}">`)}</div>
    ${btns('Сақлаш')}`,
    fd => {
      const items = lines.filter(l => l.qty > 0 && l.product.trim()).map(l => ({ product: l.product.trim(), qty: l.qty, price: l.price }));
      if (goods && !items.length) { $(lines.length ? 'lines' : 'chips').classList.add('bad'); $('chips').scrollIntoView({ block: 'start' }); return false; }
      const amount = num(fd.get('amount')); if (!amount) { $('fa').focus(); return false; }
      const dv = dtTouched && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(fd.get('date')) ? fd.get('date') : nowLocal();
      const t = { cid: cur, type, amount, date: dv.slice(0, 10), time: dv.slice(11, 16), ts: Date.now(), note: fd.get('note').trim() };
      if (goods) t.items = items;
      if (!goods && fd.get('ref')) t.ref = fd.get('ref');
      if (type === 'order') t.status = 'open';
      const id = uid(), done = save('tx/' + id, t); render();
      if (type === 'sale' && Object.keys(stock).length) { takeForm(id, done); return false; }
    });
  $('fdt').addEventListener('input', () => dtTouched = true);
  if (!goods) {
    if (ref) $('fa').value = fmt(leftOf(ref));
    $('pchips')?.addEventListener('click', e => {
      const b = e.target.closest('[data-ref]'); if (!b) return;
      const on = !b.classList.contains('on');
      $('pchips').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', on && c === b));
      $('fref').value = on ? b.dataset.ref : '';
      if (on) $('fa').value = fmt(leftOf(b.dataset.ref));
      $('fa').focus();
    });
    return;
  }
  let manual = false;
  const sum = () => lines.reduce((s, l) => s + l.qty * l.price, 0);
  const total = () => {
    lines.forEach((l, i) => { const e = $('lt' + i); if (e) e.textContent = l.qty * l.price ? fmt(l.qty * l.price) : ''; });
    const t = $('ltot'); if (t) t.textContent = T(fmt(sum()) + ' сўм');
    if (!manual) $('fa').value = sum() ? fmt(sum()) : '';
  };
  const draw = focusIdx => {
    const L = $('lines'); L.classList.remove('bad');
    put(L, lines.length ? '<div class="lh"><span>Маҳсулот</span><span>Сони</span><span>Нархи</span><span></span></div>' + lines.map((l, i) => `<div class="ln">
        <div>${l.custom ? `<input data-li="${i}" data-k="product" value="${esc(l.product)}" placeholder="Номи" aria-label="Маҳсулот номи" style="padding:8px;min-height:40px">` : `<b>${esc(l.product)}</b>`}<small id="lt${i}"></small></div>
        <input data-n data-li="${i}" data-k="qty" inputmode="numeric" placeholder="0" value="${l.qty ? fmt(l.qty) : ''}" aria-label="Сони">
        <input data-n data-li="${i}" data-k="price" inputmode="numeric" placeholder="0" value="${l.price ? fmt(l.price) : ''}" aria-label="Нархи">
        <button type="button" class="x" data-rm="${i}" aria-label="Олиб ташлаш">×</button></div>`).join('') + '<div class="ltot">Маҳсулотлар жами: <b id="ltot"></b></div>' : '');
    L.querySelectorAll('[data-li]').forEach(inp => inp.addEventListener('input', () => {
      if (inp.dataset.k === 'product') { lines[inp.dataset.li].product = inp.value; return; }
      inp.value = inp.value.replace(/[^\d]/g, '') ? fmt(num(inp.value)) : '';
      lines[inp.dataset.li][inp.dataset.k] = num(inp.value); total();
    }));
    total();
    if (focusIdx != null) { const l = lines[focusIdx]; L.querySelector(`[data-li="${focusIdx}"][data-k="${l.custom && !l.product ? 'product' : l.price ? 'qty' : 'price'}"]`)?.focus(); }
    $('chips').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.pi !== '_other' && lines.some(l => !l.custom && l.pid === c.dataset.pi)));
  };
  $('fa').addEventListener('input', () => manual = !!$('fa').value && num($('fa').value) !== sum());
  $('chips').addEventListener('click', e => {
    const b = e.target.closest('[data-pi]'); if (!b) return;
    $('chips').classList.remove('bad');
    if (b.dataset.pi === '_other') { lines.push({ product: '', qty: 0, price: 0, custom: true }); return draw(lines.length - 1); }
    const p = products[b.dataset.pi]; if (!p) return;
    let i = lines.findIndex(l => l.pid === b.dataset.pi);
    if (i < 0) { lines.push({ pid: b.dataset.pi, product: p.name, qty: 0, price: p.price || 0 }); i = lines.length - 1; }
    draw(i);
  });
  $('lines').addEventListener('click', e => { const r = e.target.closest('[data-rm]'); if (r) { lines.splice(+r.dataset.rm, 1); draw(); } });
}

/* ---------- кун ҳисоботи ---------- */
function dayData(d) {
  const list = Object.values(txs).filter(t => t.date === d).sort((a, b) => key(a).localeCompare(key(b)));
  const by = k => list.filter(t => t.type === k);
  const tot = a => a.reduce((s, t) => s + t.amount, 0);
  const prod = {};
  const given = list.filter(t => t.type === 'sale' || t.type === 'dona');
  given.forEach(t => (t.items || (t.qty ? [{ product: t.product, qty: t.qty }] : [])).forEach(i => prod[i.product || '—'] = (prod[i.product || '—'] || 0) + i.qty));
  const newC = Object.values(clients).filter(c => c.created === d).length;
  const cl = [...new Set(list.filter(t => t.type !== 'dona').map(t => t.cid))].map(cid => {
    const m = list.filter(t => t.cid === cid), f = k => m.filter(t => t.type === k);
    return { name: clients[cid]?.name || '—', sale: f('sale'), order: f('order'), pay: tot(f('pay')), bal: bal(cid) };
  });
  const shop = given.flatMap(t => (t.items || []).filter(i => i.sid).map(i => ({ time: tm(t), who: whoOf(t), whoT: whoTxt(t), product: i.product, qty: i.qty, tur: t.type === 'dona' ? '' : turT(i), sum: i.qty * i.price })));
  const nGot = Object.values(needs).filter(n => n.bought && n.bdate === d).sort((a, b) => (a.btime || '').localeCompare(b.btime || ''));
  const nOpen = d === today() ? Object.values(needs).filter(n => !n.bought) : [];
  return { shop, nGot, nOpen, list, sale: by('sale'), dona: by('dona'), pay: by('pay'), order: by('order'), start: by('start'), tot, prod, newC, cl };
}
const clLine = (c, tot) => [c.sale.length ? `${c.sale.length} марта маҳсулот берилди: ${fmt(tot(c.sale))} сўм` : '', c.order.length ? `${c.order.length} та заказ олинди: ${fmt(tot(c.order))} сўм` : '', c.pay ? `${fmt(c.pay)} сўм пул берди` : '', `ҳозирги қарзи: ${fmt(Math.max(0, c.bal))} сўм`].filter(Boolean).join(' · ');
function dayText(d) {
  const r = dayData(d), shop = me.user_metadata?.shop;
  const L = [`${shop ? u(shop) + ' · ' : ''}Кун ҳисоботи: ${dstr(d)}`, `Тайёрланди: ${dstr(today())} ${nowTime()}`, ''];
  L.push(`Қарзга берилди: ${fmt(r.tot(r.sale))} сўм (${r.sale.length} та)`);
  if (r.dona.length) L.push(`Донага сотилди: ${fmt(r.tot(r.dona))} сўм (${r.dona.length} та)`);
  L.push(`Тўлов олинди: ${fmt(r.tot(r.pay))} сўм (${r.pay.length} та)`);
  L.push(`Янги заказлар: ${fmt(r.tot(r.order))} сўм (${r.order.length} та)`);
  if (r.start.length) L.push(`Бошланғич қарз киритилди: ${fmt(r.tot(r.start))} сўм`);
  const pk = Object.keys(r.prod);
  if (pk.length) { L.push('', 'Берилган маҳсулотлар:'); pk.forEach(k => L.push(`  ${u(k)}: ${fmt(r.prod[k])} та`)); }
  if (r.shop.length) { L.push('', `Дўкондан берилди (жами ${fmt(r.shop.reduce((a, i) => a + i.qty, 0))} та, ${fmt(r.shop.reduce((a, i) => a + i.sum, 0))} сўм):`); r.shop.forEach(i => L.push(`  ${i.time} ${i.whoT} — ${u(i.product)} ${fmt(i.qty)} та${i.tur} — ${fmt(i.sum)} сўм`)); }
  if (r.cl.length) { L.push('', 'Мижозлар бўйича:'); r.cl.forEach(c => L.push(`  ${u(c.name)}: ${clLine(c, r.tot)}`)); }
  if (r.list.length) { L.push('', 'Барча ёзувлар:'); r.list.forEach(t => L.push(`  ${tm(t)} ${whoTxt(t)} · ${KIND[t.type]} · ${t.type === 'pay' ? '−' : ''}${fmt(t.amount)} сўм`)); }
  if (r.nGot.length) { L.push('', `Олинган маҳсулотлар (жами ${fmt(r.nGot.reduce((t, n) => t + (n.sum || 0), 0))} сўм):`); r.nGot.forEach(n => L.push(`  ${n.btime} ${u(n.name)}${n.qty ? ' — ' + u(n.qty) : ''}${n.sum ? ' — ' + fmt(n.sum) + ' сўм' : ''}`)); }
  if (r.nOpen.length) { L.push('', 'Ҳали олинмаган (керакли):'); r.nOpen.forEach(n => L.push(`  ${u(n.name)}${n.qty ? ' — ' + u(n.qty) : ''}${n.sum ? ' — ' + fmt(n.sum) + ' сўм' : ''}`)); }
  L.push('', `Жами қарзлар ҳозир: ${fmt(Object.keys(clients).reduce((s, id) => s + Math.max(0, bal(id)), 0))} сўм`);
  return T(L.join('\n'));
}
function dayView(d) {
  const r = dayData(d), pk = Object.keys(r.prod);
  put('rep', `<div class="sum">
      <div class="d"><span>Қарзга берилди (${r.sale.length})</span><b>${fmt(r.tot(r.sale))}</b></div>
      <div class="p"><span>Тўлов олинди (${r.pay.length})</span><b>${fmt(r.tot(r.pay))}</b></div>
      <div><span>Янги заказлар (${r.order.length})</span><b>${fmt(r.tot(r.order))}</b></div>
      <div><span>Янги мижозлар</span><b>${r.newC}</b></div>
      ${r.dona.length ? `<div class="p" style="grid-column:1/-1"><span>Донага сотилди (${r.dona.length})</span><b>${fmt(r.tot(r.dona))}</b></div>` : ''}</div>
    ${r.start.length ? `<div class="note">Бошланғич қарз киритилди: ${fmt(r.tot(r.start))} сўм</div>` : ''}
    ${pk.length ? '<h3>Берилган маҳсулотлар</h3>' + pk.map(k => `<div class="pr"><span>${esc(k)}</span><b>${fmt(r.prod[k])} та</b></div>`).join('') : ''}
    ${r.shop.length ? `<h3>Дўкондан берилди · ${fmt(r.shop.reduce((a, i) => a + i.qty, 0))} та</h3>` + r.shop.map(i => `<div class="pr"><span>${i.time} · ${i.who} — ${esc(i.product)} ${fmt(i.qty)} та${i.tur}</span><b>${fmt(i.sum)} сўм</b></div>`).join('') : ''}
    ${r.cl.length ? '<h3>Мижозлар бўйича</h3>' + r.cl.map(c => `<div class="cr"><b>${esc(c.name)}</b><div class="s">${clLine(c, r.tot)}</div></div>`).join('') : ''}
    ${r.nGot.length ? `<h3>Олинган маҳсулотлар · жами ${fmt(r.nGot.reduce((t, n) => t + (n.sum || 0), 0))} сўм</h3>` + r.nGot.map(n => `<div class="pr"><span>${esc(n.btime)} · ${esc(n.name)}${n.qty ? ' — ' + esc(n.qty) : ''}</span><b>${n.sum ? fmt(n.sum) + ' сўм' : ''}</b></div>`).join('') : ''}
    ${r.nOpen.length ? '<h3>Ҳали олинмаган</h3>' + r.nOpen.map(n => `<div class="pr"><span style="color:var(--acc)">${esc(n.name)}${n.qty ? ' — ' + esc(n.qty) : ''}</span><b>${n.sum ? fmt(n.sum) + ' сўм' : ''}</b></div>`).join('') : ''}
    <h3>Барча ёзувлар</h3><ul>${r.list.length ? r.list.map(t => `<li class="tx"><div class="who"><b>${whoOf(t)}</b><div class="s">${tm(t)} · ${KIND[t.type]}${desc(t) ? ' · ' + desc(t) : ''}</div></div>
      <div class="amt ${t.type === 'pay' || t.type === 'dona' ? 'p' : t.type === 'order' ? '' : 'd'}" style="font-size:18px">${t.type === 'pay' ? '−' : ''}${fmt(t.amount)}</div>${t.type === 'dona' ? `<button type="button" class="x" data-ddel="${esc(t.id)}" aria-label="Ўчириш">×</button>` : ''}</li>`).join('') : '<li class="empty">Бу кунда ёзув йўқ</li>'}</ul>`);
}
function dayReport() {
  openForm(`<h2>Кун ҳисоботи</h2>
    ${field('Сана', `<input type="date" id="rd" value="${today()}">`)}
    <div id="rep"></div>
    <div class="btns"><button type="button" data-cancel>Ёпиш</button><button class="acc" type="submit" id="cp">Нусха олиш</button></div>`,
    () => {
      navigator.clipboard?.writeText(dayText($('rd').value || today())).then(() => txt('cp', 'Нусха олинди ✓'), () => txt('cp', 'Нусха олиб бўлмади'));
      return false;
    });
  dayView(today());
  $('rep').addEventListener('click', e => { const b = e.target.closest('[data-ddel]'); if (b) delTx(b.dataset.ddel); });
  $('rd').addEventListener('change', () => { txt('cp', 'Нусха олиш'); dayView($('rd').value || today()); });
}

/* ---------- Prime: ҳисоботлар (умумий модул prime/reports.js) ---------- */
// Адаптер: қарз дафтаридаги «Қарзга берилди» ёзувлари → умумий савдо кўриниши
function primeEvents() {
  const ev = [];
  for (const t of Object.values(txs)) {
    if ((t.type !== 'sale' && t.type !== 'dona') || !t.date) continue;
    const who = clients[t.cid]?.name || '', time = tm(t);
    const it = t.items || (t.qty ? [{ product: t.product, qty: t.qty, price: t.price }] : []);
    if (!it.length) { ev.push({ date: t.date, time, item: '', qty: 0, amount: +t.amount || 0, who, deal: t.id }); continue; }
    const sum = it.reduce((s, i) => s + (+i.qty || 0) * (+i.price || 0), 0);
    it.forEach(i => {
      const a = (+i.qty || 0) * (+i.price || 0);
      ev.push({ date: t.date, time, item: i.product || '', qty: +i.qty || 0, amount: sum ? a * (t.amount / sum) : t.amount / it.length, who, deal: t.id });
    });
  }
  return ev;
}
function primeReport() {
  if (!isPrime) {
    openForm(`<h2>⭐ Prime ҳисоботлар</h2>
      ${primeUntil ? `<div class="note" style="color:var(--acc)">Prime муддатингиз ${dstr(primeUntil)} куни тугаган. Узайтириш учун қўнғироқ қилинг.</div>` : ''}
      <div class="note">Кунлик, ҳафталик ва ойлик ҳисобот: энг кўп ва энг кам сотилган маҳсулот, кимга кўп ва кимга кам берилгани, кунлар бўйича графиклар. Иловага ўзингиз ёқтирган рангни танлаш.</div>
      ${planCards(CFG.primePlans)}
      ${CFG.phone ? `<a class="paycall" href="tel:${esc(CFG.phone)}">📞 Prime улаш учун қўнғироқ қилиш</a>` : ''}
      <div class="btns"><button type="button" data-cancel>Ёпиш</button></div>`, () => true);
    return;
  }
  openForm(`<h2>📊 Ҳисобот</h2><p style="color:var(--mut);font-size:13px;margin:-6px 0 10px">⭐ Prime: ${dstr(primeUntil)} гача</p><div id="prRep"></div><div class="btns"><button type="button" data-cancel>Ёпиш</button></div>`, () => true);
  window.PrimeReports.render($('prRep'), { events: primeEvents(), catalog: catalog().map(p => p.name), today: today(), lang: LAT ? 'lat' : 'cyr' });
}

/* ---------- керакли маҳсулотлар ---------- */
function needGot(id) {
  const n = needs[id]; if (!n) return;
  openForm(`<h2>${esc(n.name)}</h2><div class="note">Олдингизми? Қанча пул тўлаганингизни ёзинг.</div>
    <div class="g2">${field('Миқдори', `<input name="qty" value="${esc(n.qty || '')}" placeholder="Масалан: 200 та">`)}${field('Тўланган сумма, сўм', `<input name="sum" id="ngs" data-n inputmode="numeric" placeholder="0" value="${n.sum ? fmt(n.sum) : ''}">`)}</div>
    ${btns('Олдим')}`, fd => {
      const prev = { ...n };
      save('needs/' + id, { ...n, qty: fd.get('qty').trim(), sum: num(fd.get('sum')), bought: true, bdate: today(), btime: nowTime() });
      lastDel = [['needs/' + id, prev]]; toast(u(n.name) + ' олинди'); render();
    });
  setTimeout(() => $('ngs')?.focus(), 40);
}
function needAdd() {
  openForm(`<h2>Керакли маҳсулот</h2>
    ${field('Нима олиш керак', `<input name="name" required placeholder="Масалан: Оқ мато, ип, тугма">`)}
    <div class="g2">${field('Миқдори', `<input name="qty" placeholder="Масалан: 200 та, 5 кг">`)}${field('Суммаси, сўм', `<input name="sum" data-n inputmode="numeric" placeholder="0">`)}</div>
    ${field('Изоҳ', `<input name="note" placeholder="ихтиёрий">`)}
    ${btns('Қўшиш')}`, fd => {
      const name = fd.get('name').trim(); if (!name) return false;
      save('needs/' + uid(), { name, qty: fd.get('qty').trim(), sum: num(fd.get('sum')), note: fd.get('note').trim(), date: today(), time: nowTime(), ts: Date.now(), bought: false });
      render();
    });
}

/* ---------- дўкон ---------- */
function shopAdd() {
  openForm(`<h2>Янги маҳсулот</h2>
    ${field('Номи (тури ва ранги)', `<input name="name" required placeholder="Масалан: Тугмали кўк">`)}
    <div class="g2">${field('Ҳозир нечта бор (та)', `<input name="qty" data-n inputmode="numeric" placeholder="0">`)}${field('Оптом нархи (1 та), сўм', `<input name="price" data-n inputmode="numeric" placeholder="0">`)}</div>
    ${btns('Қўшиш')}`, fd => {
      const name = fd.get('name').trim(); if (!name) return false;
      if (Object.values(stock).some(x => (x.name || '').toLowerCase() === name.toLowerCase())) { toast('Бу ном аллақачон бор'); return false; }
      save('shop/' + uid(), { name, qty: num(fd.get('qty')), price: num(fd.get('price')), date: today(), time: nowTime() }); render();
    });
}
// Белгиланган маҳсулотларга бирдан нарх қўяди. Сони, номи ўзгармайди
function priceAll() {
  const list = Object.entries(stock).sort(([, a], [, b]) => (a.name || '').localeCompare(b.name || ''));
  openForm(`<h2>Танлаб нарх қўйиш</h2>
    <div class="pkb"><button type="button" class="sm" data-pk="all">Ҳаммаси</button>${list.some(([, x]) => !x.price) ? '<button type="button" class="sm" data-pk="nop">Нархи йўқлари</button>' : ''}<button type="button" class="sm" data-pk="none">Тозалаш</button></div>
    <div class="pkl">${list.map(([id, x]) => `<label><input type="checkbox" name="id" value="${esc(id)}"${x.price ? '' : ' data-nop'}><b>${esc(x.name)}</b><span>${x.price ? fmt(x.price) + ' сўм' : 'нархи йўқ'}</span></label>`).join('')}</div>
    ${field('Белгиланганларнинг оптом нархи (1 та), сўм', `<input name="price" data-n inputmode="numeric" placeholder="0">`)}
    <div class="aerr" id="pkE" role="alert"></div>
    ${btns('Қўйиш')}`, fd => {
      const price = num(fd.get('price')), ids = fd.getAll('id');
      if (!ids.length) { txt('pkE', 'Аввал маҳсулотни белгиланг'); return false; }
      if (!price) { txt('pkE', 'Нархни ёзинг'); $('frm').price.focus(); return false; }
      setPrices(price, ids).catch(e => { $('toast').hidden = true; err(e); });
    });
  const boxes = [...$('frm').querySelectorAll('.pkl input')], ok = $('frm').querySelector('[type=submit]');
  const count = () => { const n = boxes.filter(b => b.checked).length; txt('pkE', ''); txt(ok, n ? `${n} тасига қўйиш` : 'Қўйиш'); };
  $('frm').querySelector('.pkl').onchange = count;
  $('frm').querySelector('.pkb').onclick = e => { const k = e.target.dataset.pk; if (!k) return; boxes.forEach(b => { b.checked = k === 'all' || k === 'nop' && 'nop' in b.dataset; }); count(); };
}
async function setPrices(price, ids) {
  toast('Сақланмоқда…'); lastDel = null;
  await loadAll(); // бошқа телефонда ўзгарган сонларни эскиси билан босиб юбормаслик учун
  const list = Object.entries(stock).filter(([id, x]) => ids.includes(id) && x.price !== price);
  if (!list.length) { render(); return toast('Ўзгартирадиган нарса йўқ'); }
  const at = new Date().toISOString(), rows = list.map(([id, x]) => ({ merchant_id: me.id, kind: 'shop', id, data: { ...x, price, date: today(), time: nowTime() }, updated_at: at }));
  for (let i = 0; i < rows.length; i += 400) { const { error } = await sb.from('records').upsert(rows.slice(i, i + 400), { onConflict: 'merchant_id,kind,id' }); if (error) throw error; }
  const prev = list.map(([id, x]) => ['shop/' + id, { ...x }]);
  rows.forEach(r => apply('shop/' + r.id, r.data)); okSaved(); render();
  lastDel = prev; toast(`${list.length} та маҳсулотга ${fmt(price)} сўм қўйилди`);
}
function stockForm(id) {
  const x = stock[id]; if (!x) return;
  const cq = x.qty || 0;
  openForm(`<h2>${esc(x.name)}</h2>
    <div class="debt" style="margin-top:0"><div class="lbl" style="color:var(--mut)">Ҳозир дўконда</div><div class="bigq">${fmt(cq)} <small style="font-size:22px">та</small></div>${x.price ? `<div style="margin-top:6px">оптом ${fmt(x.price)} сўмдан · жами <b>${fmt(cq * x.price)} сўм</b></div>` : ''}
    ${x.date ? `<div class="s" style="color:var(--mut);font-size:13px;margin-top:6px">Охирги ўзгариш: ${dstr(x.date)} ${esc(x.time || '')}</div>` : ''}</div>
    ${field('Сони (та)', `<input id="sqn" data-n inputmode="numeric" placeholder="0">`)}
    <div class="sact"><button type="button" class="acc" data-op="add">+ Қўшиш</button><button type="button" class="pri" data-op="sub">− Айириш</button><button type="button" data-op="set">Аниқ сон</button></div>
    <div class="aerr" id="sqE" role="alert"></div>
    <p class="s" style="color:var(--mut);font-size:13px;margin:-4px 0 12px">Айиришда «Оптом» бўлса, кимга берганингизни танлайсиз, қарзига ёзилади. «Донага» бўлса, мижоз сўралмайди. Санаб тўғрилаш учун «Аниқ сон».</p>
    <div class="g2">${field('Номи', `<input id="sname" value="${esc(x.name)}">`)}${field('Оптом нархи (1 та), сўм', `<input id="sprice" data-n inputmode="numeric" placeholder="0" value="${x.price ? fmt(x.price) : ''}">`)}</div>
    <div class="btns" style="margin-top:4px"><button type="button" id="sdel" class="ghost danger" style="flex:none">Ўчириш</button><button type="button" data-cancel>Ёпиш</button><button type="button" id="sren">Сақлаш</button></div>`, () => false);
  const putS = (data, msg) => { const now = stock[id] || x, prev = { ...now }; save('shop/' + id, { ...now, ...data, date: today(), time: nowTime() }); closeForm(); render(); lastDel = [['shop/' + id, prev]]; toast(msg); };
  $('frm').querySelector('.sact').addEventListener('click', e => {
    const b = e.target.closest('[data-op]'); if (!b) return;
    if (!$('sqn').value) { $('sqn').focus(); return; }
    const n = num($('sqn').value);
    const have = stock[id]?.qty || 0; // ойна очиқлигида бошқа телефонда ўзгарган бўлиши мумкин
    if (b.dataset.op === 'sub') {
      if (!n) { $('sqn').focus(); return; }
      if (n > have) { txt('sqE', have ? `Дўконда фақат ${fmt(have)} та бор` : 'Дўконда бу маҳсулот тугаган'); return; }
      return giveForm(id, n);
    }
    const nq = b.dataset.op === 'add' ? have + n : n;
    putS({ qty: nq }, `${u(x.name)}: ${fmt(nq)} та`);
  });
  $('sren').onclick = () => { const nm = $('sname').value.trim() || x.name, pr = num($('sprice').value); if (nm !== x.name || pr !== (x.price || 0)) putS({ name: nm, price: pr }, 'Сақланди'); else closeForm(); };
  $('sdel').onclick = () => confirmDel(`"${esc(x.name)}" дўкондан ўчирилсинми?`, () => { const prev = { ...x }; remove('shop/' + id); lastDel = [['shop/' + id, prev]]; toast('Маҳсулот ўчирилди'); render(); });
}

// Дўкондан мижозга бериш: сони камаяди, мижоз қарзига ва кун ҳисоботига ёзилади (иккаласи бирга сақланади)
function giveForm(id, n) {
  const x = stock[id]; if (!x) return;
  const last = {}; Object.values(txs).forEach(t => { const k = key(t); if (!last[t.cid] || k > last[t.cid]) last[t.cid] = k; });
  const ids = Object.keys(clients).sort((a, b) => (last[b] || '').localeCompare(last[a] || '') || clients[a].name.localeCompare(clients[b].name));
  let pick = '', fresh = '', dona = false; // dona: донага сотилди (нархи қўлда), бўлмаса дўкондаги оптом нархда
  openForm(`<h2 id="gH">Кимга бердингиз?</h2>
    <div class="note" style="margin-bottom:12px"><b>${esc(x.name)}</b> · ${fmt(n)} та <span style="white-space:nowrap">(дўконда ${fmt((x.qty || 0) - n)} та қолади)</span></div>
    <div class="scr gt" id="gt"><button type="button" data-tur="" class="on">Оптом нарх<small>${x.price ? fmt(x.price) + ' сўм' : 'ёзилмаган'}</small></button><button type="button" data-tur="1">Донага<small>нархини ўзингиз ёзасиз</small></button></div>
    <label class="f"><span id="gpL">Оптом нархи (1 та), сўм</span><input id="gp" data-nf data-n inputmode="numeric" placeholder="0" value="${x.price ? fmt(x.price) : ''}"></label>
    <input id="gq" data-nf type="search" placeholder="Мижоз исми" aria-label="Мижоз қидириш" autocomplete="off">
    <div class="pkl" id="gl" style="margin-top:10px"></div>
    <div class="note" id="gs"></div>
    <div class="aerr" id="gE" role="alert"></div>
    ${btns('Бердим')}`, () => {
      const price = num($('gp').value), have = stock[id]?.qty || 0;
      if (!dona && !pick) { txt('gE', 'Аввал мижозни танланг'); return false; }
      if (!price) { txt('gE', 'Нархни ёзинг'); $('gp').focus(); return false; }
      if (n > have) { txt('gE', `Дўконда фақат ${fmt(have)} та бор`); return false; }
      if (dona) {
        saveAll([['shop/' + id, { ...stock[id], qty: have - n, date: today(), time: nowTime() }],
          ['tx/' + uid(), { type: 'dona', amount: n * price, date: today(), time: nowTime(), ts: Date.now(), note: '', items: [{ product: x.name, qty: n, price, sid: id, tur: 'dona' }] }]], `Донага: ${fmt(n)} та ${u(x.name)} сотилди`);
        return;
      }
      if (pick !== '_new' && !clients[pick]) { txt('gE', 'Аввал мижозни танланг'); pick = ''; list(); return false; }
      const isNew = pick === '_new', cid = isNew ? uid() : pick, name = isNew ? fresh : clients[cid].name, prev = { ...stock[id] }, tid = uid();
      const rows = [['shop/' + id, { ...prev, qty: have - n, date: today(), time: nowTime() }],
        ['tx/' + tid, { cid, type: 'sale', amount: n * price, date: today(), time: nowTime(), ts: Date.now(), note: '', items: [{ product: x.name, qty: n, price, sid: id, tur: 'optom' }] }]];
      if (isNew) rows.push(['clients/' + cid, { name, phone: '', note: '', created: today() }]);
      saveAll(rows, `${u(name)}: ${fmt(n)} та ${u(x.name)} берилди`);
    });
  const sum = () => {
    const price = num($('gp').value), a = n * price;
    if (dona) return put('gs', `Жами: ${fmt(n)} × ${fmt(price)} = <b>${fmt(a)} сўм</b><br>Қарзга ёзилмайди`);
    const b = pick && pick !== '_new' ? bal(pick) : 0;
    const dup = pick && Object.values(txs).find(t => t.cid === pick && t.type === 'sale' && t.date === today() && (t.items || []).some(i => i.qty === n && (i.sid ? i.sid === id : i.price === price)));
    put('gs', `Жами: ${fmt(n)} × ${fmt(price)} = <b>${fmt(a)} сўм</b>${pick ? `<br>${esc(pick === '_new' ? fresh : clients[pick]?.name)} қарзи: ${fmt(b)} → <b>${fmt(b + a)} сўм</b>` : ''}${dup ? `<br><b style="color:var(--acc)">⚠️ Бугун соат ${tm(dup)} да шу мижозга ${fmt(n)} та ёзилган. Икки марта ёзилмасин.</b>` : ''}`);
  };
  const list = () => {
    const q = $('gq').value.trim(), ql = q.toLowerCase(), m = ids.filter(c => clients[c] && found(clients[c].name + ' ' + (clients[c].phone || ''), q));
    if (pick === '_new' ? fresh !== q : pick && !m.includes(pick)) pick = '';
    const add = q && !ids.some(c => (clients[c]?.name || '').toLowerCase() === ql);
    put('gl', m.map(c => { const b = bal(c); return `<label><input type="radio" data-nf name="gc" value="${esc(c)}"${pick === c ? ' checked' : ''}><b>${esc(clients[c].name)}</b><span>${b > 0 ? 'қарзи ' + fmt(b) : 'қарзи йўқ'}</span></label>`; }).join('')
      + (add ? `<label><input type="radio" data-nf name="gc" value="_new"${pick === '_new' ? ' checked' : ''}><b>+ ${esc(q)}</b><span>янги мижоз</span></label>` : '')
      || '<div class="s" style="padding:14px 4px;color:var(--mut)">Ҳали мижоз йўқ. Юқорига исмини ёзинг, янги мижоз бўлиб қўшилади.</div>');
    sum();
  };
  $('gt').addEventListener('click', e => {
    const b = e.target.closest('[data-tur]'); if (!b || !!b.dataset.tur === dona) return;
    dona = !dona; $('gt').querySelectorAll('button').forEach(z => z.classList.toggle('on', z === b)); txt('gE', '');
    $('gq').hidden = $('gl').hidden = dona; txt('gH', dona ? 'Донага сотиш' : 'Кимга бердингиз?'); txt($('frm').querySelector('[type=submit]'), dona ? 'Сотдим' : 'Бердим');
    put('gpL', dona ? 'Донага нархи (1 та), сўм' : 'Оптом нархи (1 та), сўм'); $('gp').value = !dona && x.price ? fmt(x.price) : ''; if (dona) $('gp').focus(); sum();
  });
  $('gq').addEventListener('input', list); $('gp').addEventListener('input', () => { txt('gE', ''); sum(); });
  $('gq').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
  $('gl').addEventListener('change', e => { pick = e.target.value; fresh = pick === '_new' ? $('gq').value.trim() : ''; txt('gE', ''); sum(); });
  list();
}

/* Мижоз ичидан («Қарзга бердим») ёки заказдан берилган товарни дўкондан айириш.
   Қарзда «Ипли 500» деб умумий ёзилади, дўконда эса ранги бўйича туради: қайси бирдан нечта кетганини одам ўзи танлайди. */
const TAKE_FROM = '2026-12-24'; // дўкон рўйхати шундан олдин саналган
const untaken = t => t.type === 'sale' && !t.skip && t.date >= TAKE_FROM && (Date.parse(today()) - Date.parse(t.date)) / 864e5 <= 14 && Object.keys(stock).length > 0 && (t.items || []).some(i => i.qty > 0 && !i.sid);
function untakenList() {
  const L = Object.values(txs).filter(untaken).sort((a, b) => key(b).localeCompare(key(a)));
  openForm(`<h2>Дўкондан айрилмаган сотувлар</h2><div class="note" style="margin-bottom:12px">Булар қарзга ёзилган, лекин дўкондаги сони камаймаган. Агар дўкондан ўзингиз аллақачон камайтирган бўлсангиз, «Керак эмас» ни босинг.</div>
    ${L.map(t => `<div class="cr"><b>${esc(clients[t.cid]?.name || '—')}</b><div class="s">${dt(t)} · ${desc(t)}</div><div class="g2" style="margin-top:8px"><button type="button" class="sm" data-tskip="${esc(t.id)}">Керак эмас</button><button type="button" class="acc sm" data-ttake="${esc(t.id)}">Айириш</button></div></div>`).join('') || '<p>Ҳаммаси айрилган ✓</p>'}
    <div class="btns"><button type="button" data-cancel>Ёпиш</button></div><span id="utl"></span>`, () => false);
  $('utl').parentElement.querySelectorAll('[data-ttake]').forEach(b => b.onclick = () => takeForm(b.dataset.ttake));
  $('utl').parentElement.querySelectorAll('[data-tskip]').forEach(b => b.onclick = () => { const t = txs[b.dataset.tskip]; if (t) save('tx/' + t.id, { ...strip(t), skip: true }); render(); untakenList(); });
}
// saved: ёзув энди сақланаётган бўлса, унинг тугашини кутамиз
function takeForm(id, saved) {
  const t = txs[id]; if (!t) return;
  const need = (t.items || []).map((i, n) => ({ n, name: i.product || '—', qty: i.qty })).filter(x => x.qty > 0 && !t.items[x.n].sid);
  if (!need.length) return closeForm();
  const st = Object.entries(stock).filter(([, x]) => x.qty > 0), fit = (x, nm) => found(x.name, nm);
  openForm(`<h2>${saved ? 'Қарзга ёзилди ✓' : 'Дўкондан айириш'}</h2><div class="note" style="margin-bottom:12px"><b>${esc(clients[t.cid]?.name || '—')}</b> · ${dt(t)}<br>Дўкондаги қайси товардан нечта берилди? Сонини ёзинг. Қарзи ўзгармайди.</div>
    ${need.map(x => { const l = [...st].sort((a, b) => fit(b[1], x.name) - fit(a[1], x.name) || a[1].name.localeCompare(b[1].name)), ex = l.filter(([, s]) => fold(s.name, 'u') === fold(x.name, 'u')), one = ex.length === 1 && ex[0][1].qty >= x.qty ? ex[0][0] : '';
      return `<h3>${esc(x.name)} · ${fmt(x.qty)} та <span id="tk${x.n}" style="font-weight:400"></span></h3><div class="pkl tkl">${l.map(([sid, s]) => `<label><b>${esc(s.name)}</b><span>${fmt(s.qty)} та бор</span><input data-nf data-n data-tn="${x.n}" data-ts="${esc(sid)}" inputmode="numeric" placeholder="0" value="${sid === one ? fmt(x.qty) : ''}" aria-label="${esc(s.name)}"></label>`).join('') || '<div class="s" style="padding:14px 4px">Дўконда товар йўқ</div>'}</div>`; }).join('')}
    <div class="aerr" id="tkE" role="alert"></div>
    <div class="btns"><button type="button" data-cancel>${saved ? 'Кейинроқ' : 'Бекор'}</button><button class="acc" type="submit" id="tkG">Айириш</button></div>`, () => { go(); return false; });
  const picks = () => [...$('frm').querySelectorAll('[data-ts]')].map(i => ({ n: +i.dataset.tn, sid: i.dataset.ts, q: num(i.value) })).filter(p => p.q > 0);
  const cnt = () => { const P = picks(); txt('tkE', ''); need.forEach(x => { const s = P.filter(p => p.n === x.n).reduce((a, p) => a + p.q, 0), e = $('tk' + x.n); txt(e, `(ёзилди: ${fmt(s)})`); e.style.color = s > x.qty ? 'var(--acc)' : s === x.qty ? 'var(--ok)' : 'var(--mut)'; }); };
  const bad = P => {
    if (!P.length) return 'Камида битта товарнинг сонини ёзинг';
    for (const x of need) { const s = P.filter(p => p.n === x.n).reduce((a, p) => a + p.q, 0); if (s > x.qty) return `${u(x.name)}: ${fmt(x.qty)} та берилган, сиз ${fmt(s)} та ёздингиз`; }
    for (const sid of new Set(P.map(p => p.sid))) { const s = P.filter(p => p.sid === sid).reduce((a, p) => a + p.q, 0), h = stock[sid]?.qty || 0; if (s > h) return `${u(stock[sid]?.name || '—')}: дўконда фақат ${fmt(h)} та бор`; }
    return '';
  };
  const go = async () => {
    const P = picks(); let e = bad(P); if (e) return txt('tkE', e);
    const g = $('tkG'), on = m => { g.disabled = false; txt(g, 'Айириш'); txt('tkE', m); }; g.disabled = true; txt(g, 'Текширилмоқда…');
    try { await saved; await loadAll(); } catch (x) { return on('Интернет йўқ. Қайта уриниб кўринг'); } // бошқа телефондаги янги сонлар устига ёзиб юбормаслик учун
    const now = txs[id]; if ($('tkG') !== g || $('ov').hidden) return render();
    e = !now ? 'Бу ёзув сақланмаган ёки ўчирилган' : JSON.stringify(now.items) !== JSON.stringify(t.items) ? 'Бу ёзув бошқа телефонда ўзгарган. Ёпиб, қайта очинг' : bad(P);
    if (e) return on(e);
    const items = now.items.flatMap((i, n) => { const m = P.filter(p => p.n === n), r = i.qty - m.reduce((a, p) => a + p.q, 0); return [...m.map(p => ({ ...i, product: stock[p.sid].name, qty: p.q, sid: p.sid })), ...(r > 0 || !m.length ? [{ ...i, qty: r }] : [])]; });
    const rows = [['tx/' + id, { ...strip(now), items }]];
    for (const sid of new Set(P.map(p => p.sid))) rows.push(['shop/' + sid, { ...stock[sid], qty: stock[sid].qty - P.filter(p => p.sid === sid).reduce((a, p) => a + p.q, 0), date: today(), time: nowTime() }]);
    closeForm(); saveAll(rows, `Дўкондан айрилди: ${fmt(P.reduce((a, p) => a + p.q, 0))} та`);
  };
  $('frm').querySelectorAll('[data-ts]').forEach(i => i.addEventListener('input', cnt)); cnt();
}

// msg HTML бўлиши мумкин: фойдаланувчи матни esc() билан келади
function confirmDel(msg, fn, ok = 'Ўчириш') {
  openForm(`<h2>${ok === 'Ўчириш' ? 'Ўчириш' : 'Тасдиқлаш'}</h2><p>${msg}</p>${btns(ok)}`, () => { fn(); });
}

/* ---------- маълумотлар базаси ---------- */
const strip = t => { const o = { ...t }; delete o.id; return o; };
const MAPS = () => ({ clients, tx: txs, shop: stock, needs, products });
function apply(path, val) {
  const [col, id] = path.split('/');
  const m = MAPS()[col]; if (!m) return;
  if (val) m[id] = col === 'tx' ? { ...val, id } : { ...val }; else delete m[id];
}
function save(path, val) {
  apply(path, val);
  const [kind, id] = path.split('/');
  return sb.from('records').upsert({ merchant_id: me.id, kind, id, data: col0(kind, val), updated_at: new Date().toISOString() }, { onConflict: 'merchant_id,kind,id' })
    .then(({ error }) => error ? err(error) : okSaved());
}
// Бир нечта ёзувни битта сўровда сақлайди: ё ҳаммаси ёзилади, ё ҳеч бири
async function saveAll(rows, msg) {
  const prev = rows.map(([p]) => { const [k, i] = p.split('/'), v = MAPS()[k][i]; return [p, v ? (k === 'tx' ? strip(v) : { ...v }) : null]; });
  rows.forEach(([p, v]) => apply(p, v)); render(); toast('Сақланмоқда…'); lastDel = null;
  const at = new Date().toISOString();
  let error; try { ({ error } = await sb.from('records').upsert(rows.map(([p, v]) => { const [kind, id] = p.split('/'); return { merchant_id: me.id, kind, id, data: col0(kind, v), updated_at: at }; }), { onConflict: 'merchant_id,kind,id' })); } catch (e) { error = e; }
  if (error) { prev.forEach(([p, v]) => apply(p, v)); $('toast').hidden = true; render(); return err(error); }
  okSaved(); toast(msg); lastDel = prev;
}
const col0 = (kind, val) => { if (kind !== 'tx') return val; const o = { ...val }; delete o.id; return o; };
function remove(path) {
  apply(path, null);
  const [kind, id] = path.split('/');
  sb.from('records').delete().eq('kind', kind).eq('id', id).then(({ error }) => error ? err(error) : okSaved());
}
function err(e) { console.error(e); if (me) checkSub().then(ok => { if (!ok) showLock(); }).catch(() => {}); $('warn').hidden = false; txt('warn', 'Сақлаб бўлмади: ' + u(e?.message || e) + '. Интернетни текширинг ва қайта уриниб кўринг.'); }
function okSaved() { if (!$('warn').dataset.sticky) $('warn').hidden = true; }

async function loadAll() {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from('records').select('kind,id,data').order('kind').order('id').range(from, from + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) break;
  }
  clients = {}; txs = {}; stock = {}; needs = {}; products = {};
  rows.forEach(r => apply(r.kind + '/' + r.id, r.data));
  loaded = true;
}
function listen() {
  chan = sb.channel('records-' + me.id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'records', filter: 'merchant_id=eq.' + me.id }, p => {
      if (p.eventType === 'DELETE') { if (p.old?.kind) apply(p.old.kind + '/' + p.old.id, null); }
      else if (p.new?.kind) apply(p.new.kind + '/' + p.new.id, p.new.data);
      if ($('ov').hidden || !$('frm').querySelector('#lines,#pchips,#sqn')) render();
    }).subscribe();
}

let tt;
function toast(msg) {
  txt('tmsg', msg); $('toast').hidden = false; clearTimeout(tt);
  tt = setTimeout(() => { $('toast').hidden = true; lastDel = null; }, 6000);
}
$('tundo').onclick = () => { if (lastDel) lastDel.forEach(([p, v]) => v ? save(p, v) : remove(p)); lastDel = null; $('toast').hidden = true; render(); };

/* ---------- ҳодисалар ---------- */
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { view = b.dataset.v; render(); scrollTo(0, 0); } };
$('gear').onclick = () => { view = 'settings'; render(); scrollTo(0, 0); };
$('subWarn').onclick = () => $('gear').click();
$('q').addEventListener('input', render);
$('v-shop').addEventListener('input', e => { if (e.target.id === 'sq2') render(); });
$('v-shop').addEventListener('click', e => { if (e.target.closest('#unT')) untakenList(); else if (e.target.id === 'addS') shopAdd(); else if (e.target.id === 'allP') priceAll(); });
$('v-need').addEventListener('click', e => {
  if (e.target.id === 'addN') return needAdd();
  const g = e.target.closest('[data-got]'), d = e.target.closest('[data-ndel]');
  if (g) needGot(g.dataset.got);
  if (d) { const id = d.dataset.ndel, prev = { ...needs[id] }; remove('needs/' + id); lastDel = [['needs/' + id, prev]]; toast('Ўчирилди'); render(); }
});
$('v-settings').addEventListener('click', e => {
  const t = e.target.closest('button,[data-pe]'); if (!t) return;
  if (t.id === 'saveShop') { const shop = $('shopName').value.trim(); sb.auth.updateUser({ data: { shop } }).then(({ data, error }) => { if (error) return err(error); me = data.user; setShopName(); toast('Сақланди'); }); }
  else if (t.dataset.scr) { const v = t.dataset.scr; try { localStorage.setItem('daftar-script', v); } catch (x) {} sb.auth.updateUser({ data: { script: v } }).finally(() => location.reload()); }
  else if (t.dataset.col !== undefined) {
    if (!isPrime) return primeReport();
    const color = t.dataset.col;
    me = { ...me, user_metadata: { ...(me.user_metadata || {}), color } }; applyColor(); render();
    sb.auth.updateUser({ data: { color } }).then(({ data, error }) => { if (error) return err(error); me = data.user; toast('Ранг сақланди'); });
  }
  else if (t.dataset.pe) productForm(t.dataset.pe);
  else if (t.id === 'addP') productForm();
  else if (t.id === 'expBtn') exportData();
  else if (t.id === 'impBtn') $('impFile').click();
  else if (t.id === 'pwBtn') passwordForm();
  else if (t.id === 'outBtn') confirmDel('Дафтардан чиқасизми? Маълумотлар ўчмайди, қайта кирсангиз ҳаммаси жойида бўлади.', () => sb.auth.signOut({ scope: 'local' }), 'Чиқиш');
});
$('v-settings').addEventListener('change', e => { if (e.target.id === 'impFile' && e.target.files[0]) { importData(e.target.files[0]); e.target.value = ''; } });
$('addC').onclick = () => clientForm();
$('endDay').onclick = dayReport;
$('primeBtn').onclick = primeReport;
document.querySelector('main').addEventListener('click', e => {
  if (e.target.closest('a.call,a.callbig')) return;
  if (e.target.closest('#cpPhone')) { const ph = clients[cur]?.phone || ''; navigator.clipboard?.writeText(ph).then(() => toast('Рақам нусхаланди: ' + u(ph)), () => toast(u(ph))); return; }
  const el = e.target.closest('[data-sp],[data-c],[data-add],[data-payfor],[data-del],[data-done],[data-take],#back,#editC');
  if (!el) return;
  if (el.dataset.sp) stockForm(el.dataset.sp);
  else if (el.dataset.c) { cur = el.dataset.c; view = 'client'; render(); scrollTo(0, 0); }
  else if (el.id === 'back') { view = 'clients'; render(); }
  else if (el.id === 'editC') clientForm(cur);
  else if (el.dataset.payfor) txForm('pay', el.dataset.payfor);
  else if (el.dataset.add) txForm(el.dataset.add);
  else if (el.dataset.done) { const t = txs[el.dataset.done]; if (t) { const n = strip(t); n.type = 'sale'; n.note = (n.note ? n.note + ' · ' : '') + 'заказдан'; n.date = today(); n.time = nowTime(); n.ts = Date.now(); delete n.status; const done = save('tx/' + t.id, n); toast('Қарзга ўтказилди'); lastDel = [['tx/' + t.id, strip(t)]]; render(); if (Object.keys(stock).length) takeForm(t.id, done); } }
  else if (el.dataset.take) takeForm(el.dataset.take);
  else if (el.dataset.del) delTx(el.dataset.del);
});
function delTx(id) {
    const t = txs[id]; if (!t) return;
    const back = t.type === 'sale' || t.type === 'dona' ? (t.items || []).filter(i => i.sid && stock[i.sid]) : [];
    confirmDel(`${KIND[t.type]}: ${fmt(t.amount)} сўм (${dt(t)}) ўчирилсинми?${t.type === 'order' ? ' Қарзи ҳам, дўкондаги товар ҳам ўзгармайди.' : ''}${back.length ? ' Дўконга қайтади: ' + back.map(i => `${esc(stock[i.sid].name)} ${fmt(i.qty)} та`).join(', ') + '.' : ''}`, () => {
      const undo = [['tx/' + t.id, strip(t)]];
      back.forEach(i => { const now = stock[i.sid]; if (!now) return; if (!undo.some(([p]) => p === 'shop/' + i.sid)) undo.push(['shop/' + i.sid, { ...now }]); save('shop/' + i.sid, { ...now, qty: (now.qty || 0) + i.qty, date: today(), time: nowTime() }); });
      remove('tx/' + t.id); lastDel = undo; toast('Ёзув ўчирилди'); render();
    });
}

/* ---------- кириш ---------- */
let amode = 'in';
const phoneEmail = ph => { let d = String(ph || '').replace(/\D/g, ''); if (d.length === 9) d = '998' + d; return d.length >= 12 ? { d, email: d + '@' + (CFG.emailDomain || 'users.bozordaftari.app') } : null; };
const authMsg = m => {
  m = String(m || '');
  if (/invalid login/i.test(m)) return 'Телефон рақам ёки парол нотўғри';
  if (/already registered|already exists/i.test(m)) return 'Бу рақам аллақачон рўйхатдан ўтган. «Кириш» ни танланг';
  if (/password.*(6|short|least)/i.test(m)) return 'Парол камида 6 белгидан иборат бўлсин';
  if (/email not confirmed/i.test(m)) return 'Ҳисоб тасдиқланмаган. Дастур эгасига мурожаат қилинг';
  if (/fetch|network/i.test(m)) return 'Интернетга уланиб бўлмади';
  return 'Хато: ' + u(m);
};
function setAuthMode(m) {
  amode = m;
  document.querySelectorAll('.atabs button').forEach(b => b.classList.toggle('on', b.dataset.am === m));
  $('suOnly').hidden = m !== 'up';
  txt('aGo', m === 'up' ? 'Рўйхатдан ўтиш' : 'Кириш');
  $('aPw').autocomplete = m === 'up' ? 'new-password' : 'current-password';
  txt('aErr', '');
}
document.querySelector('.atabs').addEventListener('click', e => { const b = e.target.closest('[data-am]'); if (b) setAuthMode(b.dataset.am); });
$('aForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!sb) return;
  const pe = phoneEmail($('aPhone').value), pw = $('aPw').value;
  if (!pe) return txt('aErr', 'Телефон рақамни тўлиқ ёзинг: +998 90 123 45 67');
  if (pw.length < 6) return txt('aErr', 'Парол камида 6 белгидан иборат бўлсин');
  $('aGo').disabled = true; txt('aErr', '');
  try {
    if (amode === 'up') {
      if (pw !== $('aPw2').value) return txt('aErr', 'Пароллар бир хил эмас');
      const shop = $('aShop').value.trim();
      const { data, error } = await sb.auth.signUp({ email: pe.email, password: pw, options: { data: { phone: pe.d, shop, script: LAT ? 'lat' : 'cyr' } } });
      if (error) return txt('aErr', authMsg(error.message));
      if (!data.session) return txt('aErr', 'Рўйхатдан ўтдингиз, лекин ҳисоб тасдиқлашни кутяпти. Дастур эгаси Supabase да «Confirm email» ни ўчириши керак.');
    } else {
      const { error } = await sb.auth.signInWithPassword({ email: pe.email, password: pw });
      if (error) return txt('aErr', authMsg(error.message));
    }
  } catch (x) { txt('aErr', authMsg(x.message)); }
  finally { $('aGo').disabled = false; }
});

function remindSub() {
  // Обуна тугашига 7 кун ёки камроқ қолганда, ҳар киришда эслатади (фақат эслатма, ёпса бўлади).
  const dl = daysLeft();
  if (!paidUntil || dl < 0 || dl > 7) return;
  const end = Date.parse(paidUntil + 'T00:00:00+05:00') + 864e5, ms = Math.max(0, end - Date.now());
  const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5);
  const left = (d ? d + ' кун ' : '') + h + ' соат';
  openForm(`<h2>⏳ Обуна муддати тугаяпти</h2><p style="font-size:17px">Ойлик муддатингизга <b>${left}</b> қолди (${dstr(paidUntil)} гача).</p>
    <p class="s" style="color:var(--mut)">Муддат тугагач дафтар ёпилади, лекин маълумотларингиз ўчмайди. Тўлаб, ишни тўхтатмасдан давом эттиринг.</p>
    ${plansHtml()}
    <div class="btns"><button type="button" data-cancel>Кейинроқ тўлаш</button></div>`, () => {});
}
function setShopName() { $('shopTitle').textContent = me?.user_metadata?.shop || 'MarketBook'; }
async function startApp(user) {
  if (me && me.id === user.id) { me = user; setShopName(); return; }
  me = user;
  const sc = user.user_metadata?.script;
  if (sc && (sc === 'lat') !== LAT) { try { localStorage.setItem('daftar-script', sc); } catch (e) {} return location.reload(); }
  $('auth').hidden = true; $('lock').hidden = true;
  setShopName(); view = 'clients'; loaded = false;
  $('blank').hidden = true;
  try { if (!(await checkSub())) return showLock(); }
  catch (e) { $('auth').hidden = false; txt('aErr', 'Уланиб бўлмади: ' + u(e.message || e) + '. Интернетни текширинг.'); me = null; return; }
  // Рўйхатда йўқ (ўчирилган) илова: 404 ўрнига «тайёрланмоқда» саҳифаси
  if (!myApp || (myApp !== 'qarz' && !(CFG.apps || []).some(a => a.id === myApp))) return showBlank();
  if (myApp !== 'qarz') { location.replace('apps/' + encodeURIComponent(myApp) + '/'); return; }
  $('app').hidden = false; render(); remindSub();
  try { sb.rpc('daftar_is_admin').then(({ data }) => { isAdmin = data === true; if (view === 'settings') render(); }, () => {}); } catch (e) {}
  try { await loadAll(); render(); listen(); }
  catch (e) { $('warn').hidden = false; txt('warn', 'Маълумотларни юклаб бўлмади: ' + u(e.message || e) + '. Саҳифани янгиланг.'); }
}
function stopApp() {
  delete document.documentElement.dataset.col;
  if (chan) { sb.removeChannel(chan); chan = null; }
  me = null; clients = {}; txs = {}; stock = {}; needs = {}; products = {}; loaded = false;
  closeForm(); $('app').hidden = true; $('lock').hidden = true; $('blank').hidden = true; $('auth').hidden = false; setAuthMode('in'); paidUntil = null;
}

$('lockOut').onclick = () => sb.auth.signOut({ scope: 'local' });
$('blankOut').onclick = () => sb.auth.signOut({ scope: 'local' });
$('blankRe').onclick = () => $('lockRe').click();
$('lockRe').onclick = async () => { const u0 = me; me = null; try { const { data } = await sb.auth.getUser(); await startApp(data?.user || u0); } catch (e) { await startApp(u0); } };

/* ---------- ишга тушириш ---------- */
if (CFG.allowSignup) $('atabs').hidden = false, $('aHelp').hidden = true;
if (CFG.contact) txt('aContact', ' ' + CFG.contact);
translateStatic(document.body);
let dayNow = today(), lastSync = Date.now();
setInterval(() => { if (today() !== dayNow) { dayNow = today(); render(); if (me) checkSub().then(ok => { if (!ok) showLock(); else render(); }).catch(() => {}); } }, 20000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !me) return;
  if (today() !== dayNow) { dayNow = today(); render(); }
  if (Date.now() - lastSync > 60000 && $('ov').hidden) { lastSync = Date.now(); checkSub().then(ok => ok ? loadAll().then(render) : showLock()).catch(() => {}); }
});
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

const configured = CFG.url && CFG.anonKey && !/YOUR-/.test(CFG.url + CFG.anonKey);
if (!window.supabase || !configured) {
  $('auth').hidden = false;
  txt('aErr', !window.supabase ? 'Дастур файллари тўлиқ юкланмади. Саҳифани янгиланг.' : 'Дастур ҳали созланмаган: config.js файлига Supabase манзили ва калитини ёзинг.');
  $('aGo').disabled = true;
} else {
  sb = window.supabase.createClient(CFG.url, CFG.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  sb.auth.onAuthStateChange((ev, session) => {
    if (session?.user) setTimeout(() => startApp(session.user), 0);
    else if (ev === 'SIGNED_OUT' || ev === 'INITIAL_SESSION') stopApp();
  });
}
}
