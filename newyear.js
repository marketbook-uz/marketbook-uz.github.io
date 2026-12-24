/* Yangi yil bezagi: 15-dekabrdan 10-yanvargacha o'zi chiqadi va o'zi yo'qoladi (Toshkent vaqti).
   Qor, girlyanda, archa va sanoq: ilovalar tepasida, kirish va obuna sahifalarida, admin panelda. Foydalanuvchi yozuvni bosib o'chirib-yoqa oladi. Sinash: ?ny=2027-01-01 */
(function () {
  const q = new URLSearchParams(location.search).get('ny');
  const day = /^\d{4}-\d\d-\d\d$/.test(q || '') ? q : new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(new Date());
  const md = day.slice(5), dec = md >= '12-15', jan = md <= '01-10';
  if (!(dec || jan)) return;
  const year = +day.slice(0, 4) + (dec ? 1 : 0);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const cyr = document.documentElement.lang === 'uz-Cyrl' && get('daftar-script') !== 'lat';
  const left = Math.round((Date.parse(year + '-01-01') - Date.parse(day)) / 864e5);
  const T = cyr ? {
    count: left === 1 ? '🎄 Эртага Янги йил!' : `🎄 Янги йилга ${left} кун қолди`, happy: `🎉 Янги ${year} йил муборак!`, on: '❄️ Безакни ёқиш', off: 'Безакни ўчириш', tree: 'Арча: табрикни очиш',
    wish: `Янги ${year} йил муборак!`, wish2: 'Савдонгиз баракали, йилингиз омадли бўлсин!'
  } : {
    count: left === 1 ? '🎄 Ertaga Yangi yil!' : `🎄 Yangi yilga ${left} kun qoldi`, happy: `🎉 Yangi ${year} yil muborak!`, on: '❄️ Bezakni yoqish', off: 'Bezakni oʻchirish', tree: 'Archa: tabrikni ochish',
    wish: `Yangi ${year} yil muborak!`, wish2: 'Ishingiz barakali, yilingiz omadli boʻlsin!'
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = document.createElement('style');
  css.textContent = `.ny-h{position:relative}.ny-h>.wrap,.ny-h>.abox{position:relative;z-index:1}
.ny-in{position:absolute;inset:0;overflow:hidden;pointer-events:none}.ny-in canvas{position:absolute;inset:0;width:100%;height:100%}
.ny-g{position:absolute;top:0;left:0;width:100%;height:30px}header.ny-h.ny{padding-top:14px}
.ny-g circle{animation:nyb 1.6s ease-in-out infinite}.ny-g circle:nth-of-type(3n+1){animation-delay:.5s}.ny-g circle:nth-of-type(3n+2){animation-delay:1s}
@keyframes nyb{50%{opacity:.35}}
.ny-t{position:absolute;z-index:1;right:max(10px,calc((100% - 760px)/2 + 10px));bottom:0;width:78px;height:96px;padding:0;border:0;background:none;min-height:0}
.ny-t.sm{width:58px;height:71px}.ny-t.up{bottom:auto;top:78px;width:50px;height:62px}
.ny-t.big{right:14px;width:112px;height:138px;z-index:0}.ny-t.adm{bottom:auto;top:76px;width:42px;height:52px}
.ny-t svg{width:100%;height:100%;display:block}
.ny-c{display:inline-flex;align-items:center;min-height:36px;margin:0 0 12px;padding:4px 12px;border:0;border-radius:18px;font-size:14px;font-weight:600;background:color-mix(in srgb,currentColor 18%,transparent);color:inherit}
.abox .ny-c{width:auto;min-height:36px;background:var(--card);color:var(--ink)}.adm .ny-r{padding-top:12px}.adm .ny-c{margin:0}
.ny-w{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.6);text-align:center}
.ny-w canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.ny-w div{position:relative;background:var(--bg);color:var(--ink);border-radius:20px;padding:26px 22px;max-width:340px;width:100%}
.ny-w b{display:block;font:800 30px/1.1 "Roboto Condensed",sans-serif;margin:8px 0}.ny-w p{margin:0 0 18px;font-size:17px}.ny-w button{width:100%}
@media(prefers-reduced-motion:reduce){.ny-g circle{animation:none}}`;
  document.head.appendChild(css);

  const canvas = c => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); c.width = r.width * d; c.height = r.height * d; const x = c.getContext('2d'); x.scale(d, d); return [x, r.width, r.height]; };
  function garland(host) {
    const w = Math.max(320, host.clientWidth), n = Math.max(3, Math.round(w / 130)), s = w / n, col = ['#ffd23f', '#3ddc97', '#ff5d8f', '#4cc9f0'];
    let p = 'M0,2', c = '', k = 0;
    for (let i = 0; i < n; i++) {
      p += ` Q${(i + .5) * s},32 ${(i + 1) * s},2`;
      for (const t of [.14, .38, .62, .86]) c += `<circle cx="${(i + t) * s}" cy="${2 + 60 * t * (1 - t) + 4}" r="4" fill="${col[k++ % 4]}" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>`;
    }
    return `<svg class="ny-g" viewBox="0 0 ${w} 30" preserveAspectRatio="none"><path d="${p}" fill="none" stroke="#0b3d26" stroke-width="1.6"/>${c}</svg>`;
  }
  const TREE = `<svg viewBox="0 0 78 96" aria-hidden="true"><ellipse cx="39" cy="96" rx="38" ry="9" fill="#fff"/><rect x="34" y="78" width="10" height="13" fill="#7a4a26"/>
<path d="M39 44 L66 81 H12Z" fill="#12703f"/><path d="M39 28 L60 60 H18Z" fill="#178a4e"/><path d="M39 13 L54 39 H24Z" fill="#1fa35e"/>
<path d="M24 39q5 4 10 0q5 4 10 0q5 4 10 0L51 34H27ZM18 60q6 5 11 0q6 5 11 0q6 5 11 0q5 4 9 0L56 54H22ZM12 81q7 5 14 0q7 5 13 0q7 5 13 0q7 5 14 0L61 75H17Z" fill="#fff" opacity=".92"/>
<circle cx="33" cy="47" r="3.4" fill="#ff3d57"/><circle cx="46" cy="50" r="3.4" fill="#ffd23f"/><circle cx="26" cy="69" r="3.8" fill="#4cc9f0"/><circle cx="40" cy="67" r="3.8" fill="#ff3d57"/><circle cx="53" cy="70" r="3.8" fill="#ffd23f"/><circle cx="39" cy="30" r="3" fill="#4cc9f0"/>
<path d="M39 1l3.2 7 7.6.8-5.700 5 1.700 7.500L39 17.400l-6.800 3.900 1.700-7.500-5.700-5 7.600-.8z" fill="#ffd23f" stroke="#c98a00" stroke-width=".7"/></svg>`;

  function wish() {
    if (document.querySelector('.ny-w')) return;
    const o = document.createElement('div'); o.className = 'ny-w'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = `<canvas></canvas><div><span style="font-size:52px;line-height:1">🎅🎁</span><b>${T.wish}</b><p>${T.wish2}</p><button type="button" class="acc">${cyr ? 'Раҳмат!' : 'Rahmat!'}</button></div>`;
    document.body.appendChild(o);
    const btn = o.querySelector('button'), close = () => { o.remove(); removeEventListener('keydown', esc); }, esc = e => { if (e.key === 'Escape') close(); };
    btn.onclick = close; o.onclick = e => { if (e.target === o) close(); }; addEventListener('keydown', esc); btn.focus({ preventScroll: true });
    if (calm) return;
    const [x, w, h] = canvas(o.querySelector('canvas')), col = ['#ffd23f', '#3ddc97', '#ff5d8f', '#4cc9f0', '#fff'];
    const ps = Array.from({ length: 130 }, (_, i) => { const a = Math.random() * 6.3, v = 90 + Math.random() * 330; return { x: w * (.2 + .3 * (i % 3)), y: h * .3, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, c: col[i % 5], r: 3 + Math.random() * 4, a }; });
    let t0 = 0, last = 0;
    const step = t => {
      if (!o.isConnected) return; t0 = t0 || t; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; x.clearRect(0, 0, w, h);
      for (const p of ps) { p.vy += 330 * dt; p.vx *= 1 - .8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += 5 * dt; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); }
      if (t - t0 < 4500) requestAnimationFrame(step); else x.clearRect(0, 0, w, h);
    };
    requestAnimationFrame(step);
  }

  // Bitta joy (ilova tepasi yoki butun sahifa) uchun bezak
  const scenes = [], isOff = () => get('ny-off') === String(year);
  function scene(host, kind) {
    let raf = 0, box, tree, size = '';
    const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'ny-c';
    if (kind === 'adm') { const row = document.createElement('div'); row.className = 'wrap ny-r'; row.append(chip); host.firstElementChild.after(row); }
    else host.querySelector(kind === 'page' ? '.abox' : '.hero').prepend(chip);
    host.classList.add('ny-h');
    function snow() {
      cancelAnimationFrame(raf); if (!box || !host.clientWidth) return;
      const [x, w, h] = canvas(box.querySelector('canvas')), fl = Array.from({ length: Math.min(70, Math.round(w * h / 3600)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.2, v: 10 + Math.random() * 20, s: Math.random() * 6 }));
      let last = 0;
      const draw = t => {
        if (!host.clientWidth) return; // yashirilgan sahifada ishlamaydi, qayta ochilsa ResizeObserver yoqadi
        if (!calm) raf = requestAnimationFrame(draw);
        if (document.hidden || (last && t - last < 32)) return;
        const dt = Math.min(.1, (t - last) / 1000 || 0); last = t;
        const [R, G, B] = (getComputedStyle(host).backgroundColor.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
        x.clearRect(0, 0, w, h); x.fillStyle = R * .3 + G * .59 + B * .11 > 200 ? '#8fc1ee' : '#fff'; x.globalAlpha = .6;
        for (const f of fl) { f.y += f.v * dt; if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; } x.beginPath(); x.arc(f.x + Math.sin(t / 1400 + f.s) * 7, f.y, f.r, 0, 7); x.fill(); }
      };
      raf = requestAnimationFrame(draw);
    }
    function paint() {
      const on = !isOff();
      if (box) { box.remove(); tree.remove(); box = tree = null; } cancelAnimationFrame(raf);
      host.classList.toggle('ny', on); chip.textContent = on ? (dec ? T.count : T.happy) : T.on; chip.setAttribute('aria-label', on ? chip.textContent + '. ' + T.off : T.on);
      if (!on) return;
      box = document.createElement('div'); box.className = 'ny-in'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<canvas></canvas>' + garland(host); host.prepend(box);
      const tot = kind === 'app' && host.querySelector('.hero .tot');
      tree = document.createElement('button'); tree.type = 'button'; tree.setAttribute('aria-label', T.tree); tree.innerHTML = TREE; tree.onclick = wish;
      tree.className = 'ny-t ' + (kind === 'page' ? 'big' : kind === 'adm' ? 'adm' : !tot ? '' : tot.nextElementSibling ? 'sm' : 'up'); host.appendChild(tree);
      snow();
    }
    scenes.push(paint); paint();
    chip.onclick = () => { set('ny-off', isOff() ? '' : String(year)); scenes.forEach(f => f()); };
    // Sahifa ochilganda yoki o'lchami o'zgarganda qor va girlyanda qayta chiziladi
    new ResizeObserver(() => {
      const w = host.clientWidth, z = w + 'x' + host.clientHeight; if (z === size) return; size = z; if (!w) return;
      if (box) { box.querySelector('.ny-g').outerHTML = garland(host); snow(); }
      // 1–3-yanvar: ilova birinchi ochilganda bir marta tabrik
      if (kind === 'app' && md <= '01-03' && get('ny-wish') !== String(year) && !isOff()) { set('ny-wish', String(year)); setTimeout(wish, 500); }
    }).observe(host);
  }
  document.querySelectorAll('#auth,#lock,#blank').forEach(h => { if (h.querySelector('.abox')) scene(h, 'page'); });
  const head = document.querySelector('header');
  if (head) { if (head.classList.contains('adm')) scene(head, 'adm'); else if (head.querySelector('.hero')) scene(head, 'app'); }
})();
