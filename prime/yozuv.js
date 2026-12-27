/* Umumiy modul: lotin tilida yozilgan ilovani kirillda ko'rsatadi.
   Yozuv.start(true) chaqirilsa, sahifadagi matn (keyin chizilganlari ham) o'girilib turadi.
   Foydalanuvchi yozgan matn o'zgarmasin: Yozuv.u(matn) ichida bering. confirm/alert uchun: Yozuv.T(matn). */
(function () {
  const A = '\uE000', B = '\uE001', KEEP = /^(MEDGO|MarketBook|Prime|Safari|Telegram|SMS|Claude|Supabase|Run|HTTPS?)$/i, ATTR = ['placeholder', 'aria-label', 'label'];
  const M = { a: 'а', b: 'б', d: 'д', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', "o'": 'ў', "g'": 'ғ', sh: 'ш', ch: 'ч', ya: 'я', yo: 'ё', yu: 'ю', ye: 'е', "'": 'ъ' };
  let on = false;
  const word = w => KEEP.test(w) ? w : w.replace(/tsiya/g, 'ция').replace(/yo'|o'|g'|sh|ch|y[aoue]|e|[a-z']/gi, (m, i, s) => {
    const l = m.toLowerCase(), prev = s[i - 1] || ' ', r = l === "yo'" ? 'йў' : l === 'e' ? (/[a-z']/i.test(prev) && !/[aiou]/i.test(prev) ? 'е' : 'э') : M[l] || m;
    return m[0] !== l[0] ? r[0].toUpperCase() + r.slice(1) : r;
  });
  const cyr = s => s.replace(/[a-zʻʼ’‘']+/gi, w => /[a-z]/i.test(w) ? word(w.replace(/[ʻʼ’‘]/g, "'")) : w);
  // A…B orasidagi matn o'girilmaydi, belgilarning o'zi olib tashlanadi
  function T(s) {
    s = String(s ?? ''); if (!on) return s;
    return s.split(/(\uE000[^\uE001]*\uE001)/).map(p => p[0] === A ? p.slice(1, -1) : cyr(p)).join('');
  }
  const u = s => on ? A + String(s ?? '') + B : String(s ?? '');
  const skip = n => { const p = n.parentElement; return !p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName); };
  const text = n => { if (skip(n)) return; const v = T(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; };
  const attrs = e => { for (const a of ATTR) if (e.hasAttribute(a)) { const v = T(e.getAttribute(a)); if (v !== e.getAttribute(a)) e.setAttribute(a, v); } };
  function walk(n) {
    if (n.nodeType === 3) return text(n);
    if (n.nodeType !== 1) return;
    attrs(n); n.querySelectorAll('[placeholder],[aria-label],[label]').forEach(attrs);
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), a = []; while (w.nextNode()) a.push(w.currentNode); a.forEach(text);
  }
  function start(yes) {
    if (!yes || on) return; on = true;
    document.documentElement.lang = 'uz-Cyrl'; walk(document.body);
    const ob = new MutationObserver(ms => {
      const seen = new Set(); // bitta tugun ikki marta o'girilmasin (belgisi olib tashlangan ism ham o'girilib ketardi)
      const go = (n, f) => { if (!seen.has(n) && ![...seen].some(p => p.contains(n))) { seen.add(n); f(n); } };
      for (const m of ms) if (m.type === 'childList') m.addedNodes.forEach(n => { if (n.isConnected) go(n, walk); });
      for (const m of ms) if (m.type === 'characterData') go(m.target, text); else if (m.type === 'attributes' && ![...seen].some(p => p.contains(m.target))) attrs(m.target);
      ob.takeRecords();
    });
    ob.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  }
  window.Yozuv = { start, T, u, get on() { return on; } };
})();
