/* MarketBook Prime: umumiy hisobot moduli (poydevor).
   Har bir ilova o'z ma'lumotini shu ko'rinishdagi "sotuv"larga aylantirib beradi:
     { date: 'YYYY-MM-DD', time: 'HH:MM', item: 'Nomi', qty: 3, amount: 15000, who: 'Xaridor' }
   Modul kunlik / haftalik / oylik hisobot, grafik va eng ko'p / eng kam ro'yxatlarini chizadi.
   opts.extra(events): tanlangan davr sotuvlaridan ilovaning o'z qo'shimcha HTML qismi. */
(function () {
  const L = {
    lat: {
      day: 'Kun', week: 'Hafta', month: 'Oy', total: 'Jami savdo', qty: 'Sotilgan', pcs: 'dona', deals: 'Savdolar soni', avg: 'Oʻrtacha savdo',
      sum: 'soʻm', vsPrev: 'oldingi davrning shu qismiga nisbatan', chartDay: 'Soatlar boʻyicha savdo', chartPer: 'Kunlar boʻyicha savdo',
      topItems: 'Eng koʻp sotilgan', lowItems: 'Eng kam sotilgan', notSold: 'Umuman sotilmagan', topWho: 'Kimga eng koʻp berildi', lowWho: 'Kimga eng kam berildi',
      empty: 'Bu davrda savdo yoʻq', table: 'Jadval koʻrinishi', date: 'Sana', hour: 'Soat', none: '—', noItem: 'Mahsulotsiz yozuv',
      newv: 'yangi', k: 'ming', mln: 'mln', wd: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], mon: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], today: 'Bugun'
    },
    cyr: {
      day: 'Кун', week: 'Ҳафта', month: 'Ой', total: 'Жами савдо', qty: 'Сотилган', pcs: 'дона', deals: 'Савдолар сони', avg: 'Ўртача савдо',
      sum: 'сўм', vsPrev: 'олдинги даврнинг шу қисмига нисбатан', chartDay: 'Соатлар бўйича савдо', chartPer: 'Кунлар бўйича савдо',
      topItems: 'Энг кўп сотилган', lowItems: 'Энг кам сотилган', notSold: 'Умуман сотилмаган', topWho: 'Кимга энг кўп берилди', lowWho: 'Кимга энг кам берилди',
      empty: 'Бу даврда савдо йўқ', table: 'Жадвал кўриниши', date: 'Сана', hour: 'Соат', none: '—', noItem: 'Маҳсулотсиз ёзув',
      newv: 'янги', k: 'минг', mln: 'млн', wd: ['Ду', 'Се', 'Чо', 'Па', 'Жу', 'Ша', 'Як'], mon: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'], today: 'Бугун'
    }
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => (n < 0 ? '−' : '') + String(Math.round(Math.abs(+n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const short = (n, t) => { n = +n || 0; const a = Math.abs(n); return a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace('.0', '') + ' ' + t.mln : a >= 1e3 ? Math.round(n / 1e3) + ' ' + t.k : String(Math.round(n)); };
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

  function range(period, anchor) {
    const a = parse(anchor);
    if (period === 'day') return { from: a, to: a, days: [a] };
    if (period === 'week') { const wd = (a.getDay() + 6) % 7; const from = add(a, -wd); return { from, to: add(from, 6), days: [0, 1, 2, 3, 4, 5, 6].map(i => add(from, i)) }; }
    const from = new Date(a.getFullYear(), a.getMonth(), 1), to = new Date(a.getFullYear(), a.getMonth() + 1, 0);
    const days = []; for (let d = new Date(from); d <= to; d = add(d, 1)) days.push(new Date(d));
    return { from, to, days };
  }
  function shift(period, anchor, dir) {
    const a = parse(anchor);
    if (period === 'day') return ymd(add(a, dir));
    if (period === 'week') return ymd(add(a, 7 * dir));
    return ymd(new Date(a.getFullYear(), a.getMonth() + dir, 1));
  }
  function inRange(ev, r) { const f = ymd(r.from), t = ymd(r.to); return ev.date >= f && ev.date <= t; }
  function stats(evs) {
    const total = evs.reduce((s, e) => s + (+e.amount || 0), 0);
    const qty = evs.reduce((s, e) => s + (+e.qty || 0), 0);
    const deals = new Set(evs.map(e => e.deal || (e.date + e.time + e.who))).size;
    return { total, qty, deals, avg: deals ? total / deals : 0 };
  }
  function group(evs, key) {
    const m = new Map();
    for (const e of evs) { const k = e[key] || ''; const g = m.get(k) || { name: k, qty: 0, amount: 0 }; g.qty += +e.qty || 0; g.amount += +e.amount || 0; m.set(k, g); }
    return [...m.values()];
  }

  function bars(points, tl, labelEvery) {
    // Bitta qator: bitta rang (aksent), yupqa ustunlar, pastdan boshlanadi; bosilganda qiymat chiqadi.
    const W = 340, H = 170, padL = 6, padB = 22, padT = 18, n = points.length;
    const max = Math.max(1, ...points.map(p => p.v));
    const slot = (W - padL * 2) / n, bw = Math.max(3, Math.min(26, slot - 2));
    const y = v => H - padB - (v / max) * (H - padB - padT);
    let g = `<line x1="${padL}" x2="${W - padL}" y1="${H - padB}" y2="${H - padB}" class="pr-axis"/>`;
    points.forEach((p, i) => {
      const x = padL + i * slot + (slot - bw) / 2, top = y(p.v), h = H - padB - top;
      const r = Math.min(4, bw / 2, h);
      if (p.v > 0) g += `<path class="pr-bar" d="M${x},${H - padB} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${H - padB} Z"/>`;
      g += `<rect class="pr-hit" x="${padL + i * slot}" y="0" width="${slot}" height="${H}" data-tip="${esc(p.tip)}" data-x="${x + bw / 2}" data-y="${top}" tabindex="0" role="img" aria-label="${esc(p.tip)}"/>`;
      if (i % labelEvery === 0 || i === n - 1) g += `<text class="pr-lab" x="${padL + i * slot + slot / 2}" y="${H - 6}" text-anchor="middle">${esc(p.label)}</text>`;
    });
    return `<div class="pr-chart"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="${esc(tl)}">${g}</svg><div class="pr-tip" hidden></div></div>`;
  }
  function hlist(rows, valFn, labelFn, cls) {
    if (!rows.length) return '<p class="pr-muted">—</p>';
    const max = Math.max(1, ...rows.map(valFn));
    return `<ul class="pr-hl">${rows.map(r => `<li><div class="pr-hl-top"><span>${esc(r.name)}</span><b>${labelFn(r)}</b></div><div class="pr-track"><i class="${cls || ''}" style="width:${Math.max(2, valFn(r) / max * 100)}%"></i></div></li>`).join('')}</ul>`;
  }

  function render(el, opts) {
    const t = { ...L[opts.lang === 'cyr' ? 'cyr' : 'lat'], ...(opts.labels || {}) };
    const st = el._prState || (el._prState = { period: 'day', anchor: opts.today || ymd(new Date()) });
    const evs = (opts.events || []).filter(e => e && e.date);
    const r = range(st.period, st.anchor), prevR = range(st.period, shift(st.period, st.anchor, -1));
    const td = opts.today || ymd(new Date());
    if (st.period !== 'day' && td >= ymd(r.from) && td <= ymd(r.to)) { const n = Math.round((parse(td) - r.from) / 864e5); const cut = add(prevR.from, n); if (cut < prevR.to) prevR.to = cut; }
    const cur = evs.filter(e => inRange(e, r)), prev = evs.filter(e => inRange(e, prevR));
    const s = stats(cur), ps = stats(prev);
    const delta = (a, b) => { if (!b) return a ? `<span class="pr-up">▲ ${t.newv}</span>` : ''; const p = Math.round((a - b) / b * 100); return p === 0 ? '<span class="pr-muted">0%</span>' : `<span class="${p > 0 ? 'pr-up' : 'pr-dn'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p)}%</span>`; };
    const title = st.period === 'day' ? (st.anchor === (opts.today || ymd(new Date())) ? t.today + ', ' : '') + `${r.from.getDate()} ${t.mon[r.from.getMonth()]}`
      : st.period === 'week' ? `${r.from.getDate()} ${t.mon[r.from.getMonth()]} – ${r.to.getDate()} ${t.mon[r.to.getMonth()]}`
      : `${t.mon[r.from.getMonth()]} ${r.from.getFullYear()}`;

    let chart, tableRows;
    if (st.period === 'day') {
      const hrs = Array.from({ length: 24 }, (_, h) => ({ h, v: 0 }));
      cur.forEach(e => { const h = parseInt((e.time || '12').slice(0, 2), 10); if (hrs[h]) hrs[h].v += +e.amount || 0; });
      let a = hrs.findIndex(x => x.v > 0), b = 23 - [...hrs].reverse().findIndex(x => x.v > 0);
      if (a < 0) { a = 8; b = 20; } a = Math.min(a, 8); b = Math.max(b, 20);
      const pts = hrs.slice(a, b + 1).map(x => ({ v: x.v, label: pad(x.h), tip: `${pad(x.h)}:00 — ${fmt(x.v)} ${t.sum}` }));
      chart = `<h4>${t.chartDay}</h4>` + bars(pts, t.chartDay, 2);
      tableRows = pts.filter(p => p.v).map(p => `<tr><td>${esc(p.label)}:00</td><td>${fmt(p.v)}</td></tr>`).join('');
    } else {
      const pts = r.days.map(d => { const k = ymd(d); const v = cur.filter(e => e.date === k).reduce((x, e) => x + (+e.amount || 0), 0); return { v, label: st.period === 'week' ? t.wd[(d.getDay() + 6) % 7] : String(d.getDate()), tip: `${d.getDate()} ${t.mon[d.getMonth()]} — ${fmt(v)} ${t.sum}` }; });
      chart = `<h4>${t.chartPer}</h4>` + bars(pts, t.chartPer, st.period === 'week' ? 1 : 5);
      tableRows = pts.filter(p => p.v).map(p => `<tr><td>${esc(p.tip.split(' — ')[0])}</td><td>${fmt(p.v)}</td></tr>`).join('');
    }

    const items = group(cur.map(e => ({ ...e, item: e.item || t.noItem })), 'item');
    const byQty = [...items].sort((a, b) => b.qty - a.qty || b.amount - a.amount);
    const split = a => { const n = Math.min(5, Math.ceil(a.length / 2)); return [a.slice(0, n), a.slice(n).reverse().slice(0, 5)]; };
    const [top, low] = split(byQty);
    const soldNames = new Set(items.map(i => i.name));
    const notSold = (opts.catalog || []).filter(n => !soldNames.has(n));
    const who = group(cur.filter(e => e.who), 'who').sort((a, b) => b.amount - a.amount);
    const [whoTop, whoLow] = split(who);
    const qtyLabel = r => `${fmt(r.qty)} ${t.pcs}${r.amount ? ' · ' + short(r.amount, t) : ''}`;

    el.innerHTML = `<div class="prx">
      <div class="pr-seg">${['day', 'week', 'month'].map(p => `<button type="button" data-pp="${p}" class="${st.period === p ? 'on' : ''}">${t[p]}</button>`).join('')}</div>
      <div class="pr-nav"><button type="button" data-pn="-1" aria-label="oldingi">‹</button><b>${esc(title)}</b><button type="button" data-pn="1" aria-label="keyingi">›</button></div>
      <div class="pr-kpi">
        <div><span>${t.total}</span><b>${fmt(s.total)}</b><small>${t.sum} ${delta(s.total, ps.total)}</small></div>
        <div><span>${t.qty}</span><b>${fmt(s.qty)}</b><small>${t.pcs} ${delta(s.qty, ps.qty)}</small></div>
        <div><span>${t.deals}</span><b>${fmt(s.deals)}</b><small>${delta(s.deals, ps.deals)}</small></div>
        <div><span>${t.avg}</span><b>${fmt(s.avg)}</b><small>${t.sum}</small></div>
      </div>
      <p class="pr-muted" style="margin:-4px 0 12px;font-size:12px">▲▼ — ${t.vsPrev}</p>
      ${cur.length ? `${chart}
      <details class="pr-table"><summary>${t.table}</summary><table><tr><th>${st.period === 'day' ? t.hour : t.date}</th><th>${t.total}, ${t.sum}</th></tr>${tableRows}</table></details>
      <div class="pr-grid">
        <section><h4>🏆 ${t.topItems}</h4>${hlist(top, x => x.qty, qtyLabel)}</section>
        <section><h4>🐢 ${t.lowItems}</h4>${hlist(low, x => x.qty, qtyLabel, 'pr-soft')}${notSold.length ? `<p class="pr-muted" style="margin-top:8px">${t.notSold}: ${notSold.slice(0, 8).map(esc).join(', ')}${notSold.length > 8 ? '…' : ''}</p>` : ''}</section>
        ${who.length ? `<section><h4>👤 ${t.topWho}</h4>${hlist(whoTop, x => x.amount, x => fmt(x.amount) + ' ' + t.sum)}</section>
        <section><h4>👤 ${t.lowWho}</h4>${hlist(whoLow, x => x.amount, x => fmt(x.amount) + ' ' + t.sum, 'pr-soft')}</section>` : ''}
      </div>${opts.extra ? opts.extra(cur) : ''}` : `<p class="pr-empty">${t.empty}</p>`}
    </div>`;

    el.onclick = e => {
      const pp = e.target.closest('[data-pp]'); if (pp) { st.period = pp.dataset.pp; render(el, opts); return; }
      const pn = e.target.closest('[data-pn]'); if (pn) { st.anchor = shift(st.period, st.anchor, +pn.dataset.pn); render(el, opts); return; }
      const hit = e.target.closest('.pr-hit'); const tip = el.querySelector('.pr-tip');
      if (hit && tip) { const svg = hit.ownerSVGElement, box = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; tip.textContent = hit.dataset.tip; tip.hidden = false; tip.style.left = Math.min(box.width - 10, Math.max(10, hit.dataset.x / vb.width * box.width)) + 'px'; tip.style.top = Math.max(0, hit.dataset.y / vb.height * box.height - 34) + 'px'; el.querySelectorAll('.pr-hit.on').forEach(x => x.classList.remove('on')); hit.classList.add('on'); }
      else if (tip) tip.hidden = true;
    };
  }

  const CSS = `.pr-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:var(--card);border-radius:12px;padding:4px;margin-bottom:10px}
.pr-seg button{border:0;background:none;min-height:40px}.pr-seg button.on{background:var(--ink);color:var(--bg)}
.pr-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}.pr-nav b{font-size:17px;text-align:center}
.pr-nav button{width:46px;font-size:24px;padding:0}
.pr-kpi{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.pr-kpi div{background:var(--card);border-radius:12px;padding:10px 12px}.pr-kpi>div>span{display:block;font-size:13px;color:var(--mut)}
.pr-kpi b{display:block;font:800 clamp(20px,6.5vw,28px)/1.1 "Roboto Condensed",sans-serif;margin:2px 0}.pr-kpi small{font-size:12px;color:var(--mut)}
.pr-up{color:var(--ok);font-weight:600}.pr-dn{color:var(--acc);font-weight:600}.pr-muted{color:var(--mut);font-size:13px}
.prx h4{font-size:15px;margin:14px 0 6px}
.pr-chart{position:relative;background:var(--card);border-radius:12px;padding:8px 6px 2px}.pr-chart svg{width:100%;height:170px;display:block}
.pr-bar{fill:var(--acc)}.pr-hit{fill:transparent;cursor:pointer;outline:none}.pr-hit.on{fill:color-mix(in srgb,var(--ink) 6%,transparent)}
.pr-axis{stroke:var(--line);stroke-width:1}.pr-lab{font:11px "Roboto",sans-serif;fill:var(--mut)}
.pr-tip{position:absolute;transform:translateX(-50%);background:var(--ink);color:var(--bg);font-size:12px;padding:4px 8px;border-radius:8px;white-space:nowrap;pointer-events:none}
.pr-table{margin:6px 0 4px;font-size:14px}.pr-table summary{color:var(--mut);cursor:pointer;padding:6px 0}
.pr-table table{width:100%;border-collapse:collapse}.pr-table td,.pr-table th{text-align:left;padding:5px 4px;border-bottom:1px solid var(--line)}.pr-table td:last-child,.pr-table th:last-child{text-align:right}
.pr-grid{display:grid;gap:4px}@media(min-width:640px){.pr-grid{grid-template-columns:1fr 1fr;column-gap:20px}}
.pr-hl{list-style:none;margin:0;padding:0}.pr-hl li{margin-bottom:9px}
.pr-hl-top{display:flex;justify-content:space-between;gap:8px;font-size:15px}.pr-hl-top b{font-weight:600;white-space:nowrap}
.pr-track{height:8px;background:var(--card);border-radius:4px;margin-top:3px;overflow:hidden}.pr-track i{display:block;height:100%;background:var(--acc);border-radius:4px}
.pr-track i.pr-soft{background:color-mix(in srgb,var(--acc) 45%,var(--card))}
.pr-empty{text-align:center;color:var(--mut);padding:40px 0}`;
  if (!document.getElementById('pr-css')) { const s = document.createElement('style'); s.id = 'pr-css'; s.textContent = CSS; document.head.appendChild(s); }

  window.PrimeReports = { render };
})();
