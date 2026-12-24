/* MarketBook qahramoni: yil bo'yi sahifada yuradi, salomlashadi, savol beradi. Qishki bezak (qalpoq, qor, archa, salyut) faqat bayramda.
   Yangi yil bezagi: 15-dekabrdan 10-yanvargacha o'zi chiqadi va o'zi yo'qoladi (Toshkent vaqti).
   Qor, girlyanda, archa va sanoq: ilovalar tepasida, kirish va obuna sahifalarida, admin panelda. Qahramon tepadan chang'ida o'tib archa tagiga sovg'a tashlaydi va qorbobo yasaydi va salyut otadi. 5 daqiqa sahifada sayr qilib yuradi, keyin yana boshidan (archadagi tabrik yopilsa ham).
   Sinash uchun ?nyt=20 — sahnaning 20-soniyasidan boshlaydi, ?nya=hang — sayrda faqat shu harakat, ?nyx=10 — sayr 10 barobar tez.
   Foydalanuvchi yozuvni bosib o'chirib-yoqa oladi. Sinash: ?ny=2027-01-01 */
(function () {
  // Sinash uchun: ?ny=2027-01-01 (sana), ?nyh=21 (soat), ?nyc=15 (yangi yilga 15 soniya qolgandek), ?nyt=20 (sahna soniyasi), ?nyv=1 (chana)
  const Q = new URLSearchParams(location.search), dayOf = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(new Date(ms));
  const real = Date.now(), q = Q.get('ny'), qh = Q.get('nyh'), qc = Q.get('nyc'), at0 = (d, h) => Date.parse(`${d}T${String(h).padStart(2, '0')}:00:00+05:00`);
  let start = /^\d{4}-\d\d-\d\d$/.test(q || '') ? at0(q, +qh || 12) : qh ? at0(dayOf(real), +qh) : real;
  if (qc) start = at0(+dayOf(real).slice(0, 4) + 1 + '-01-01', 0) - qc * 1000;
  const now = () => Date.now() - real + start;
  let day = dayOf(start), md = day.slice(5), dec = md >= '12-15'; const jan = md <= '01-10';
  const plain = !(dec || jan); // bayramdan tashqari: bezaksiz, faqat qahramonning o'zi
  const year = +day.slice(0, 4) + (dec ? 1 : 0), NEW = at0(year + '-01-01', 0);
  const SEEN = q || qh || qc ? 'ny-wish-sinov2' : 'ny-wish2'; // sinov havolasi haqiqiy tabrikni "ko'rilgan" qilib qo'ymasin
  const night = () => { const h = new Date(now() + 5 * 36e5).getUTCHours(); return h >= 18 || h < 7; };
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const SELF = document.currentScript && document.currentScript.src || '';
  const cyr = document.documentElement.lang === 'uz-Cyrl' && get('daftar-script') !== 'lat';
  const T = cyr ? {
    count: n => n === 1 ? '🎄 Эртага Янги йил!' : `🎄 Янги йилга ${n} кун қолди`, happy: `🎉 Янги ${year} йил муборак!`, on: '❄️ Безакни ёқиш', off: 'Безакни ўчириш', tree: 'Арча: табрикни очиш',
    wish: `Янги ${year} йил муборак!`, wish2: 'Савдонгиз баракали, йилингиз омадли бўлсин!'
  } : {
    count: n => n === 1 ? '🎄 Ertaga Yangi yil!' : `🎄 Yangi yilga ${n} kun qoldi`, happy: `🎉 Yangi ${year} yil muborak!`, on: '❄️ Bezakni yoqish', off: 'Bezakni oʻchirish', tree: 'Archa: tabrikni ochish',
    wish: `Yangi ${year} yil muborak!`, wish2: 'Ishingiz barakali, yilingiz omadli boʻlsin!'
  };
  const label = () => {
    if (!dec) return T.happy; const ms = NEW - now();
    if (ms <= 36e5) { const x = Math.max(0, Math.ceil(ms / 1000)); return `🕛 ${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; }
    return T.count(Math.round((Date.parse(year + '-01-01') - Date.parse(day)) / 864e5));
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const css = document.createElement('style');
  css.textContent = `.ny-h{position:relative}.ny-h>.wrap,.ny-h>.abox{position:relative;z-index:1}
.ny-in{position:absolute;inset:0;overflow:hidden;pointer-events:none}.ny-in canvas{position:absolute;inset:0;width:100%;height:100%}
.ny-g{position:absolute;top:0;left:0;width:100%;height:30px}header.ny-h.ny{padding-top:14px;padding-bottom:56px}section.ny-h.ny{padding-bottom:124px!important}#deny.ny-h{background:#111;min-height:100vh;box-sizing:border-box;padding:24px 16px}#deny[hidden]{display:none}
.ny-f{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
.ny-g circle{animation:nyb 1.6s ease-in-out infinite}.ny-g circle:nth-of-type(3n+1){animation-delay:.5s}.ny-g circle:nth-of-type(3n+2){animation-delay:1s}
@keyframes nyb{50%{opacity:.35}}
.ny-t{position:absolute;z-index:1;right:max(10px,calc((100% - 760px)/2 + 10px));bottom:5px;width:78px;height:96px;padding:0;border:0;background:none;min-height:0}
.ny-t.sm{width:62px;height:76px}.ny-t.big{right:14px;width:112px;height:138px;z-index:0}
.ny-t svg{width:100%;height:100%;display:block}
.ny-c{display:inline-flex;align-items:center;min-height:36px;margin:0 0 12px;padding:4px 12px;border:0;border-radius:18px;font-size:14px;font-weight:600;background:color-mix(in srgb,currentColor 18%,transparent);color:inherit}
.ny-c.ny-big{font:800 26px/1 "Roboto Condensed",sans-serif;min-height:46px;padding:4px 18px;border-radius:23px}
.ny-t.nyt svg{filter:drop-shadow(0 0 5px rgba(255,214,90,.85))}.ny-t.nyt svg circle{animation:nyl 1.4s ease-in-out infinite}.ny-t.nyt svg circle:nth-of-type(2n){animation-delay:.7s}@keyframes nyl{50%{fill:#fff6c9}}
.ny-x{position:fixed;inset:0;width:100%;height:100%;z-index:59;pointer-events:none}
.ny-b{position:absolute;left:0;top:0;width:max-content;max-width:176px;padding:5px 9px;border-radius:12px;background:#fff;color:#1b1512;font:600 12px/1.3 Roboto,system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35);opacity:0;transition:opacity .18s;will-change:transform}
.ny-b::after{content:"";position:absolute;left:var(--tx,50%);bottom:-5px;width:10px;height:10px;margin-left:-5px;background:inherit;transform:rotate(45deg)}.ny-b.dn::after{bottom:auto;top:-5px}
.ny-m{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:15}.ny-m canvas{position:absolute;left:0;top:0;width:160px;height:210px;will-change:transform}
.ny-z{position:fixed;inset:0;z-index:58;pointer-events:none;display:flex;align-items:center;justify-content:center;background:rgba(6,8,30,.72)}
.ny-z b{font:800 min(62vw,320px)/1 "Roboto Condensed",sans-serif;color:#fff;text-shadow:0 0 40px #ffd23f,0 6px 0 rgba(0,0,0,.35);animation:nyz 1s ease-out both}@keyframes nyz{0%{transform:scale(1.7);opacity:0}25%{transform:scale(1);opacity:1}80%{opacity:1}100%{transform:scale(.8);opacity:.25}}
.ny-w.mid{background:rgba(6,8,30,.86)}.ny-w.mid div{margin-top:30vh}
.ny-c.ny-s{margin-left:6px}.ny-c[hidden]{display:none}
.abox .ny-c{width:auto;min-height:36px;background:var(--card);color:var(--ink)}.adm .ny-r{padding-top:12px}.adm .ny-c{margin:0}
.ny-w{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.6);text-align:center}
.ny-w canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.ny-w div{position:relative;background:var(--bg);color:var(--ink);border-radius:20px;padding:26px 22px;max-width:340px;width:100%}
.ny-w b{display:block;font:800 30px/1.1 "Roboto Condensed",sans-serif;margin:8px 0}.ny-w p{margin:0 0 18px;font-size:17px}.ny-w button{width:100%}
@media(prefers-reduced-motion:reduce){.ny-g circle,.ny-t.nyt svg circle,.ny-z b{animation:none}}`;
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

  function wish(after, mid) {
    if (document.querySelector('.ny-w')) return;
    const o = document.createElement('div'); o.className = 'ny-w' + (mid ? ' mid' : ''); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = `<canvas></canvas><div><span style="font-size:52px;line-height:1">🎅🎁</span><b>${T.wish}</b><p>${T.wish2}</p><button type="button" class="acc">${cyr ? 'Раҳмат!' : 'Rahmat!'}</button></div>`;
    document.body.appendChild(o); if (snd.on && snd.a) snd.chime();
    const btn = o.querySelector('button'), close = () => { o.remove(); removeEventListener('keydown', esc); if (after) after(); }, esc = e => { if (e.key === 'Escape') close(); };
    btn.onclick = close; o.onclick = e => { if (e.target === o) close(); }; addEventListener('keydown', esc); btn.focus({ preventScroll: true });
    if (calm) return;
    if (mid) {
      const [x, w, h] = canvas(o.querySelector('canvas')); let t = 0, last = 0;
      const step = ts => { if (!o.isConnected) return; requestAnimationFrame(step); const dt = Math.min(.05, (ts - (last || ts)) / 1000), was = t; last = ts; if (document.hidden || t > 60) return x.clearRect(0, 0, w, h); t += dt; x.clearRect(0, 0, w, h);
        for (const k of [0, 11.5]) { const f = (t + k) % 23, g = f - (t - was); fire(x, x, w, h * .72, f, w * (k ? .3 : .7), h, 1.2, false); if (g >= 0) snd.shots(g, f, 0); } };
      requestAnimationFrame(step); return;
    }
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

  /* ---------- ovozlar: hammasi shu yerda yasaladi (audio fayl yo'q). Boshida o'chiq, «Ovoz» tugmasi yoqadi ---------- */
  const NOTE = { C: 523.25, D: 587.33, E: 659.26, F: 698.46, G: 783.99 }, BEAT = .34;
  // Jingle Bells (1857, mualliflik huquqi tugagan)
  const TUNE = 'E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4'.split(' ').reduce((a, n) => { a.push([a.end, NOTE[n[0]], +n.slice(1)]); a.end += +n.slice(1); return a; }, Object.assign([], { end: 0 }));
  const snd = {
    on: get('ny-snd') === '1', a: null, out: null, buf: null,
    open() {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      if (!this.a) {
        try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {} // telefondagi musiqani to'xtatmaydi
        const a = this.a = new C(), k = a.createDynamicsCompressor(); this.out = a.createGain(); this.out.gain.value = .55; this.out.connect(k); k.connect(a.destination);
        this.buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = this.buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.a.state !== 'running') this.a.resume().catch(() => {});
    },
    env(vol, at, dur, soft) { const g = this.a.createGain(), t = this.a.currentTime + at; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (soft ? dur * .4 : .008)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(this.out); return [g, t]; },
    tone(f, dur, vol, o = {}) { const [g, t] = this.env(vol, o.at || 0, dur, o.soft), n = this.a.createOscillator(); n.type = o.type || 'sine'; n.frequency.setValueAtTime(f, t); if (o.to) n.frequency.exponentialRampToValueAtTime(o.to, t + dur); n.connect(g); n.start(t); n.stop(t + dur + .05); },
    noise(dur, vol, type, f, to, o = {}) { const [g, t] = this.env(vol, o.at || 0, dur, o.soft), n = this.a.createBufferSource(), q = this.a.createBiquadFilter(); n.buffer = this.buf; n.loop = true; q.type = type; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(to || f, t + dur); n.connect(q); q.connect(g); n.start(t, Math.random()); n.stop(t + dur + .05); },
    bell(f, vol, at = 0, dur = .9) { this.tone(f, dur, vol, { at }); this.tone(f * 2, dur * .6, vol * .4, { at }); this.tone(f * 3.01, dur * .3, vol * .18, { at }); },
    chime(at = 0) { [NOTE.C, NOTE.E, NOTE.G, NOTE.C * 2].forEach((f, i) => this.bell(f, .16, at + i * .09)); },
    // Sahnaning [p, t) oralig'iga tushgan ovozlarni chaladi
    tick(p, t, m) {
      if (!this.on || !this.a || this.a.state !== 'running' || t - p > .5) return;
      const hit = x => x >= p && x < t, every = (a, b, d, f) => { if (t <= a || p >= b) return; const n = Math.ceil((Math.max(p, a) - a) / d - 1e-9), x = a + n * d; if (hit(x) && x < b) f(n); };
      for (const n of TUNE) if (hit(.4 + n[0] * BEAT)) this.bell(n[1], .13, 0, Math.min(1.6, .5 + n[2] * .3));
      const ski = n => { this.noise(.5, .1, 'bandpass', 1500, 500, { soft: 1 }); }, jing = n => { for (const f of [4200, 5300, 6100]) this.tone(f, .09, n % 2 ? .012 : .022); };
      if (!m.v) { every(0, m.t1, .63, ski); every(m.t2, m.t3, .63, ski); } every(0, m.t1, .17, jing); every(m.t2, m.t3, .17, jing);
      if (hit(m.t1)) this.noise(.45, .2, 'highpass', 1200, 3000);
      for (let i = 0; i < 4; i++) { const x = m.t1 + .2 + i * .4; if (hit(x)) this.tone(1050, 1.05, .05, { to: 260 }); if (hit(x + 1.15)) { this.tone(170, .18, .3, { to: 60 }); this.bell(NOTE.G * (1 + i * .12), .07); } }
      const q = m.t3 + .3, a = m.at, g = m.gt.map(x => m.base + x), step = () => this.noise(.07, .1, 'lowpass', 900, 300), crunch = () => { this.noise(.13, .17, 'bandpass', 1100, 500); };
      for (const [x, y] of [[a[0], a[1]], [a[2], a[3]], [a[5], a[6]]]) every(q + x, q + y, .2, crunch);
      for (const [x, y] of [[q + a[1], q + a[2]], [q + a[4], q + a[5]], [g[1], g[2]], [g[3], g[4]], [g[8], g[9]]]) every(x, y, .224, step);
      for (const i of [3, 6]) if (hit(q + a[i])) this.tone(260, .5, .1, { to: 620, type: 'triangle' });
      for (const i of [1, 4, 7]) if (hit(q + a[i])) this.tone(150, .14, .25, { to: 80 });
      if (hit(m.base + .15)) this.chime();
      for (let i = 0; i < 4; i++) if (hit(m.base + .6 + i * .6)) this.tone(280, .16, .09, { to: 560, type: 'triangle' });
      if (hit(g[5])) { this.tone(140, .16, .3, { to: 60 }); this.noise(.9, .07, 'highpass', 4500, 7000); }
      this.shots(p, t, g[6]);
    },
    shots(p, t, from) {
      if (!this.on || !this.a || this.a.state !== 'running') return; const hit = x => x >= p && x < t;
      for (let i = 0; i < SHOTS; i++) {
        const x = from + shotAt(i), big = i < 20 ? 1 : .7; if (hit(x)) this.tone(480 + i % 5 * 60, .68, .035, { to: 1700 + i % 4 * 180 });
        if (hit(x + .7)) { this.noise(1.1, .5 * big, 'lowpass', 1300, 90); this.tone(120, .45, .45 * big, { to: 38 }); for (let k = 0; k < 9; k++) this.noise(.035, .08 * big, 'highpass', 3500, 5000, { at: .25 + Math.random() * .8 }); }
      }
    }
  };
  // Telefon ovozni faqat ekranga teginilgandan keyin chalishga ruxsat beradi
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => { if (snd.on && (!snd.a || snd.a.state !== 'running')) snd.open(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (snd.a) document.hidden ? snd.a.suspend().catch(() => {}) : snd.on && snd.open(); });

  /* ---------- qahramon: sovg'a tashlaydi, keyin qorbobo yasaydi ---------- */
  const lerp = (a, b, u) => a + (b - a) * Math.min(1, Math.max(0, u));
  function pix(c, R) { c.fillStyle = '#fff'; for (const q of R) c.fillRect(q[0] - 1.2, q[1] - 1.2, q[2] + 2.4, q[3] + 2.4); for (const q of R) { c.fillStyle = q[4]; c.fillRect(q[0], q[1], q[2], q[3]); } }
  // Bug'u tortgan chana: x — qahramon o'rtasi, y — sirpang'ich osti
  function sleigh(c, x, y, p, t, stop, sack, arms) {
    const D = [], C = [], add = (A, X, Y, W, H, col) => A.push([x + X * p, y + Y * p, W * p, H * p, col]), g = stop ? 0 : Math.sin(t * 13) * 1.6, hop = stop ? 0 : Math.abs(Math.cos(t * 6.5)) * 1.2, d = 12.5, u = -1.5 - hop, br = '#9a5a2c', dk = '#6b3b1a';
    for (const [k, s] of [[.4, 1], [2.2, -1], [6, 1], [7.6, -1]]) add(D, d + k + g * s * .5, u - 3.4, 1.2, 3.6, dk);
    add(D, d, u - 7, 9, 4, br); add(D, d - 1, u - 7.2, 1.6, 1.6, '#fff'); add(D, d + 7, u - 10.4, 2.6, 4.6, br); add(D, d + 7.4, u - 12.4, 4.8, 3, br); add(D, d + 11.6, u - 11.2, 1.5, 1.5, '#ff2d45');
    add(D, d + 7.2, u - 15.6, .9, 3.2, dk); add(D, d + 5.8, u - 15.6, 1.4, .9, dk); add(D, d + 9.6, u - 15.6, .9, 3.2, dk); add(D, d + 10.5, u - 15.6, 1.6, .9, dk); add(D, d + 6.8, u - 7.6, 3, 1.1, '#1fa35e');
    pix(c, D); c.fillStyle = '#17120e'; c.fillRect(x + (d + 10) * p, y + (u - 11.6) * p, 1 * p, 1.1 * p);
    if (sack) { c.fillStyle = '#b5652b'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(x - 7.4 * p, y - 9.4 * p, 4.2 * p, 0, 7); c.fill(); c.stroke(); }
    hero(c, x, y - 3 * p, p, arms);
    add(C, -10, -8.4, 2.6, 6.8, '#c4162f'); add(C, -8, -5, 14.6, 3.6, '#e0263c'); add(C, 6, -6.4, 2, 3.4, '#c4162f'); add(C, -8, -5, 14.6, .9, '#ffd23f'); add(C, -6, -1.4, 1.1, 1.4, '#c98a00'); add(C, 3.4, -1.4, 1.1, 1.4, '#c98a00'); add(C, -11, -.1, 20, 1.1, '#ffd23f'); add(C, 8.8, -1.6, 1.1, 2.4, '#ffd23f');
    pix(c, C); c.strokeStyle = '#4a2c14'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + 7 * p, y - 5.6 * p); c.quadraticCurveTo(x + 12 * p, y - 4.4 * p, x + (d + 7) * p, y + (u - 7) * p); c.stroke();
  }
  // Qor to'pi ekranga uriladi, yopishadi va erib tushadi
  let busy = false;
  function splat(x0, y0) {
    if (busy) return; busy = true;
    const cv = document.createElement('canvas'); cv.className = 'ny-x'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
    const [x, w, h] = canvas(cv), X = w * (.35 + Math.random() * .3), Y = h * (.34 + Math.random() * .16), R = Math.min(w, h) * .2, F = .55;
    const bl = Array.from({ length: 16 }, (_, i) => { const a = i * .393 + Math.random() * .3, d = R * (.55 + Math.random() * .75); return [Math.cos(a) * d, Math.sin(a) * d, R * (.12 + Math.random() * .26)]; });
    const dr = Array.from({ length: 7 }, (_, i) => [(i - 3) * R * .3 + Math.random() * 8, R * (.07 + Math.random() * .07), 40 + Math.random() * 150]);
    if (snd.on && snd.a) snd.noise(.5, .16, 'bandpass', 600, 2400, { soft: 1 });
    let t = 0, last = 0, hit = false;
    const step = ts => {
      const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts; t += dt; x.clearRect(0, 0, w, h);
      if (t < F) { const u = t / F; ball(x, lerp(x0, X, u), lerp(y0, Y, u) - Math.sin(u * 3.14) * h * .12 + 60 * u * u, 4 + 56 * u * u, u * 9); }
      else {
        if (!hit) { hit = true; if (snd.on && snd.a) { snd.noise(.28, .5, 'lowpass', 1800, 200); snd.tone(130, .16, .35, { to: 50 }); } }
        const u = t - F, m = Math.max(0, u - .7), fade = Math.max(0, 1 - m / 1.9), pop = Math.min(1, .75 + u * 3), off = m * m * 26;
        cv.style.opacity = fade; for (const [col, o] of [['#b9d6ef', 4], ['#fff', 0]]) { x.fillStyle = col; x.beginPath(); x.arc(X, Y + off + o, R * .72 * pop, 0, 7); x.fill(); for (const b of bl) { x.beginPath(); x.arc(X + b[0] * pop, Y + b[1] * pop + off + o, b[2] * pop, 0, 7); x.fill(); } for (const q of dr) { const L = q[2] * Math.min(1.6, m); x.beginPath(); x.roundRect ? x.roundRect(X + q[0] - q[1], Y + off + o, q[1] * 2, R * .6 + L, q[1]) : x.rect(X + q[0] - q[1], Y + off + o, q[1] * 2, R * .6 + L); x.fill(); } }
        if (fade <= 0) { cv.remove(); busy = false; return; }
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step); setTimeout(() => { cv.remove(); busy = false; }, 6000);
  }
  // Kechasi: qoramtir osmon, oy va yulduzlar (matn orqasida)
  function sky(b, w, h, t, light) {
    const g = b.createLinearGradient(0, 0, 0, h), page = h > 480; if (!light) { g.addColorStop(0, 'rgba(6,8,40,.5)'); g.addColorStop(.75, 'rgba(6,8,40,.18)'); g.addColorStop(1, 'rgba(6,8,40,0)'); b.fillStyle = g; b.fillRect(0, 0, w, h); }
    b.fillStyle = light ? '#e0a800' : '#fff4c2';
    for (let i = 0; i < Math.min(60, w / 11); i++) { const X = (i * .618 + .07) % 1 * w, Y = 34 + (i * .755 + .2) % 1 * h * .6, k = .35 + .65 * Math.abs(Math.sin(t * .9 + i * 1.7)), z = i % 6 ? 1.1 : 2.6; b.globalAlpha = k * .85; if (i % 6) { b.beginPath(); b.arc(X, Y, z, 0, 7); b.fill(); } else { b.beginPath(); for (let n = 0; n < 8; n++) { const a = n * .785, d = n % 2 ? z * .4 : z * 1.7; b.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } b.fill(); } }
    const mx = w * (page ? .17 : .525), my = page ? 78 : 56, r = page ? 24 : 15; b.globalAlpha = .22; b.fillStyle = '#ffe9a0'; for (const k of [1.9, 1.45]) { b.beginPath(); b.arc(mx, my, r * k, 0, 7); b.fill(); }
    b.globalAlpha = 1; b.fillStyle = '#ffe48a'; b.strokeStyle = light ? '#c98a00' : 'rgba(0,0,0,0)'; b.lineWidth = 1; b.beginPath(); b.arc(mx, my, r, -1.05, 2.1); b.bezierCurveTo(mx + r * .35, my + r * .6, mx + r * .6, my - r * .35, mx + r * .5, my - r * .87); b.closePath(); b.fill(); b.stroke();
  }
  // x — o'rtasi, y — oyog'i, p — bitta kub o'lchami
  // Archa oldidagi gap pufagi (canvasda)
  function puff(c, x, y, s) {
    c.save(); c.font = '600 12px Roboto, system-ui, sans-serif'; const w = c.measureText(s).width + 18, X = Math.max(4, x - w / 2); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.fillStyle = '#fff';
    c.beginPath(); if (c.roundRect) c.roundRect(X, y - 24, w, 24, 12); else c.rect(X, y - 24, w, 24); c.moveTo(x - 5, y - 1); c.lineTo(x + 5, y - 1); c.lineTo(x, y + 5); c.fill(); c.shadowBlur = 0; c.fillStyle = '#1b1512'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s, X + 9, y - 11.5); c.restore();
  }
  function hero(c, x, y, p, o) {
    if (c.thr > 0) o = { ...o, r: 1 };
    const R = [], add = (X, Y, W, H, col) => R.push([x + X * p, y + Y * p, W * p, H * p, col]);
    const l = o.walk == null ? 0 : Math.sin(o.walk * 14), d = o.dir || 0, body = '#ffc23d', dark = '#e79a12';
    add(-4, -2, 2.6, 2 - Math.max(0, l), dark); add(1.4, -2, 2.6, 2 - Math.max(0, -l), dark);
    add(-5, -9, 10, 7, body);
    if (o.push) add(d > 0 ? 5 : -7.5, -5.6, 2.5, 1.8, body);
    else { add(-7, o.l ? -9.4 : -6, 2, 2, body); add(5, o.r ? -9.4 : -6, 2, 2, body); }
    if (!plain) {
    add(-5, -4, 10, 1.4, '#1fa35e'); add(d > 0 ? -4 : 2.4, -3, 1.6, 2, '#178a4e');
    add(-5.4, -10.2, 10.8, 1.6, '#fff'); add(-4.4, -12, 8.8, 1.8, '#e0263c'); add(-3, -13.6, 6.4, 1.6, '#e0263c'); add(d > 0 ? -4.6 : 1, -15, 3.6, 1.6, '#e0263c'); add(d > 0 ? -6 : 4.2, -14.6, 1.8, 1.8, '#fff');
    }
    c.fillStyle = '#fff'; for (const q of R) c.fillRect(q[0] - 1.2, q[1] - 1.2, q[2] + 2.4, q[3] + 2.4);
    for (const q of R) { c.fillStyle = q[4]; c.fillRect(q[0], q[1], q[2], q[3]); }
    const e = d * 1.1; c.fillStyle = '#17120e';
    for (const X of [-3.1, 1.7]) c.fillRect(x + (X + e) * p, y + (o.blink ? -6.4 : -7.4) * p, 1.4 * p, (o.blink ? .5 : 1.7) * p);
    c.fillStyle = '#ff7d6b'; for (const X of [-4.2, 3]) c.fillRect(x + (X + e * .4) * p, y - 5.4 * p, 1.2 * p, .9 * p);
  }
  function gift(c, x, y, z, a, col) {
    c.save(); c.translate(x, y - z / 2); c.rotate(a); c.fillStyle = '#fff'; c.fillRect(-z / 2 - 1, -z / 2 - 1, z + 2, z + 2); c.fillStyle = col[0]; c.fillRect(-z / 2, -z / 2, z, z);
    c.fillStyle = col[1]; c.fillRect(-z * .1, -z / 2, z * .2, z); c.fillRect(-z / 2, -z * .12, z, z * .2);
    for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * z * .2, -z * .6, z * .22, z * .13, k * -.5, 0, 7); c.fill(); } c.restore();
  }
  function ball(c, x, y, r, a) {
    const g = c.createRadialGradient(x - r * .35, y - r * 1.35, r * .1, x, y - r, r * 1.05); g.addColorStop(0, '#fff'); g.addColorStop(1, '#cfe3f5');
    c.fillStyle = g; c.beginPath(); c.arc(x, y - r, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(60,110,160,.35)'; c.lineWidth = .8; c.stroke();
    if (a != null) { c.beginPath(); c.arc(x, y - r, r * .6, a, a + 1.4); c.stroke(); }
  }
  function crate(c, x, y, S, lit) {
    c.fillStyle = '#fff'; c.fillRect(x - 8 * S - 1, y - 9 * S - 1, 16 * S + 2, 9 * S + 2); c.fillStyle = '#e0263c'; c.fillRect(x - 8 * S, y - 9 * S, 16 * S, 9 * S);
    c.fillStyle = '#ffd23f'; c.fillRect(x - 8 * S, y - 6 * S, 16 * S, 2.6 * S); c.fillStyle = '#5a1020'; for (const k of [-5, -1.2, 2.6]) c.fillRect(x + k * S, y - 10.4 * S, 2.6 * S, 2 * S);
    if (lit) for (let i = 0; i < 6; i++) { const a = Math.random() * 6.3, d = Math.random() * 5 * S; c.fillStyle = i % 2 ? '#ffd23f' : '#fff'; c.fillRect(x - 9 * S + Math.cos(a) * d, y - 8 * S + Math.sin(a) * d, 1.6 * S, 1.6 * S); }
  }
  const FIRE = ['#ffd23f', '#ff5d8f', '#4cc9f0', '#3ddc97', '#ffffff', '#ff8a3d', '#b98cff'], IDLE = 300, NEAR = 10; // salyutdan keyin 5 daqiqa: avval archa oldida, keyin sahifa bo'ylab sayr
  // 20 ta ketma-ket, keyin katta final: 10 tasi deyarli birdan
  const SHOTS = 30, shotAt = i => i < 20 ? i * .5 : 10.6 + (i - 20) * .13;
  // Salyut: b — matn orqasidagi qatlam, shuning uchun yozuvlarni to'smaydi
  function fire(b, c, w, h, f, lx, gy, S, page) {
    for (let i = 0; i < SHOTS; i++) {
      const t = f - shotAt(i); if (t < 0 || t > 2.7) continue;
      const r1 = (i * .618 + .3) % 1, r2 = (i * .377 + .45) % 1, X = w * (.1 + .8 * r1), Y = page ? 34 + 54 * r2 : h * (.17 + .37 * r2), up = .7, col = FIRE[i % FIRE.length], col2 = FIRE[(i + 3) % FIRE.length];
      if (t < up) { for (let k = 0; k < 7; k++) { const u = Math.max(0, t / up - k * .035), e = 1 - (1 - u) * (1 - u); b.globalAlpha = 1 - k / 7; b.fillStyle = k ? '#ffd23f' : '#fff'; b.beginPath(); b.arc(lerp(lx, X, u), lerp(gy - 10 * S, Y, e), (2.4 - k * .25) * S, 0, 7); b.fill(); } b.globalAlpha = 1; continue; }
      const a = (t - up) / 2, R = (w < 600 ? 68 : 100) * (1 - Math.pow(1 - a, 3)); if (a < .1) { b.globalAlpha = .5 * (1 - a * 10); b.fillStyle = '#fff'; b.beginPath(); b.arc(X, Y, 26, 0, 7); b.fill(); }
      for (let n = 0; n < 34; n++) { const g = n * 2.4 + i, m = n % 3 ? 1 : .55, x = X + Math.cos(g) * R * m, y = Y + Math.sin(g) * R * m + a * a * 26; b.globalAlpha = Math.max(0, 1 - a * a * a) * (n % 4 || t * 12 % 2 < 1 ? 1 : .4); b.strokeStyle = b.fillStyle = m < 1 ? col2 : col;
        const q = Math.max(0, .82 - a * .1); b.lineWidth = 2 - a * 1.2; b.lineCap = 'round'; b.beginPath(); b.moveTo(X + Math.cos(g) * R * m * q, Y + Math.sin(g) * R * m * q + a * a * 14); b.lineTo(x, y); b.stroke();
        b.beginPath(); b.arc(x, y, 3.3 - a * 1.5, 0, 7); b.fill(); }
      b.globalAlpha = 1;
    }
  }
  const GIFTS = [['#e0263c', '#ffd23f'], ['#2a7de1', '#fff'], ['#8a3bd1', '#ffd23f'], ['#12a37a', '#ff5d8f']];
  // t — sahna boshlanganidan beri o'tgan soniya; tx — archa o'rtasi, S — kattalik
  // Tugaganda true qaytaradi: sahna boshidan boshlanadi
  function play(c, b, w, h, t, tx, tw, S) {
    const gy = h - 6 * S, p = 2 * S, top = 58 + 6 * S, v = Math.max(105, w / 4.2);
    c.fillStyle = '#e4f0fb'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, gy - 2 + Math.sin(x / 38) * 2.2); c.lineTo(w + 12, h); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, gy + 1.5 + Math.sin(x / 38) * 2.2); c.lineTo(w + 12, h); c.fill();
    const R1 = 12 * S, R2 = 9 * S, R3 = 6.8 * S, sx = Math.max(60 * S, tx - tw / 2 - 36 * S), home = sx - R1 - 18 * S, back = Math.max(18 * S, sx - 105 * S);
    const A = [3.2, .9, 1.8, .6, .9, 1.6, .6], at = A.reduce((a, d) => a.concat(a[a.length - 1] + d), [0]);
    const lx = home - 4 * S, wait = lx - 21 * S, out = -24 * S, pace = Math.max(70 * S, w / 7);
    // qorbobo tayyor bo'lgandan keyingi bosqichlar: quvonch, chiqib ketish, salyutni olib kelish, yoqish, otish, 1 daqiqa turish, ketish
    const G = [3, (home - out) / pace, .8, (wait - out) / (pace * .8), .5, .9, shotAt(SHOTS - 1) + 2.8, IDLE, (wait - out) / pace, 1], gt = G.reduce((a, d) => a.concat(a[a.length - 1] + d), [0]);
    // 1) tepadan o'tib, archa ustida sovg'a tashlaydi
    const t1 = (tx + 30) / v, t2 = t1 + 2, t3 = t2 + (w + 40 - tx) / v, base = t3 + .3 + at[7];
    if (calm) t = base + gt[7] + 1; else snd.tick(c.was, t, { v: c.v, t1, t2, t3, base, at, gt });
    const F = t - base; if (F >= gt[10]) return true;
    if (F > gt[8]) c.globalAlpha = Math.max(0, 1 - (F - gt[8]) / (gt[10] - gt[8] - .3)); // sovg'a va qorbobo asta yo'qoladi
    GIFTS.forEach((g, i) => {
      const u = (t - t1 - .2 - i * .4) / 1.15; if (u < 0) return;
      const gx = tx + [-.42, .2, -.12, .46][i] * tw, z = [12, 13, 10, 10][i] * S, land = gy + 2 + (i === 2 ? 3 : 0);
      if (u < 1) gift(c, lerp(tx + 8 * S, gx, u), top - 12 * S + (land - top + 12 * S) * (u * u * 1.25 - u * .25), z, u * 6.283, g);
      else { const b = Math.min(1, (u - 1) * 2.6); gift(c, gx, land - Math.sin(b * 3.1416) * 7 * S, z, 0, g); }
    });
    if (t < t3) {
      const x = t < t1 ? -30 + v * t : t < t2 ? tx : tx + v * (t - t2), stop = t >= t1 && t < t2, k = (t - t1) % .4 < .22;
      // chang'ida: oyoq ostida qorli iz, qo'lida tayoqchalar, archa ustida to'xtab qor sachratadi
      if (c.v) {
        c.fillStyle = '#ffe48a'; for (let i = 0; i < 12; i++) { const a = (t * 1.3 + i / 12) % 1; c.globalAlpha = (1 - a) * (stop ? .35 : .95); c.beginPath(); c.arc(x - (20 + a * 90) * S, top + (Math.sin(i * 2.6) * 7 + a * 8) * S, (2.3 - a * 1.5) * S, 0, 7); c.fill(); } c.globalAlpha = 1;
        const fy = top + Math.sin(t * 2.4) * 3 * S; c.spot = [x, fy - 14 * S];
        sleigh(c, x, fy, p, t, stop, t < t2 - .5, stop ? { r: k, l: !k } : { dir: 1 }); return;
      }
      c.spot = [x, top - 14 * S];
      const tilt = stop ? 0 : .07 + Math.sin(t * 5) * .03, push = stop ? 0 : Math.sin(t * 5), y0 = top - (stop ? 0 : Math.abs(Math.sin(t * 2.5)) * 2.5 * S);
      const tr = c.createLinearGradient(x - 95 * S, 0, x, 0); tr.addColorStop(0, 'rgba(255,255,255,0)'); tr.addColorStop(1, 'rgba(255,255,255,.9)');
      c.strokeStyle = tr; c.lineWidth = 1.6 * S; for (const d of [1.5, 5]) { c.beginPath(); c.moveTo(x - 95 * S, top + d * S); c.lineTo(x - 8 * S, top + d * S); c.stroke(); }
      c.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const a = (t * 2.2 + i / 7) % 1, d = stop ? Math.max(0, 1 - (t - t1) * 1.6) : .8; c.globalAlpha = d * (1 - a); c.beginPath(); c.arc(x + (stop ? 14 + a * 16 : -16 - a * 26) * S, top + (2 - Math.sin(a * 3) * (stop ? 13 : 7) * (.5 + i % 3 * .3)) * S, (2.6 - a * 1.4) * S, 0, 7); c.fill(); } c.globalAlpha = 1;
      c.save(); c.translate(x, y0); c.rotate(tilt); c.lineCap = c.lineJoin = 'round';
      if (t < t2 - .5) { c.fillStyle = '#b5652b'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(-13 * S, -15 * S, 9 * S, 0, 7); c.fill(); c.stroke(); }
      for (const [w1, col] of [[5.4, '#fff'], [3, '#2a7de1']]) for (const d of [[-3, -1], [2, 2.6]]) { c.strokeStyle = col; c.lineWidth = w1 * S; c.beginPath(); c.moveTo((-19 + d[0]) * S, d[1] * S); c.lineTo((17 + d[0]) * S, d[1] * S); c.quadraticCurveTo((23 + d[0]) * S, d[1] * S, (24 + d[0]) * S, (d[1] - 6) * S); c.stroke(); }
      hero(c, 0, -1.5 * S, p, stop ? { r: k, l: !k } : { dir: 1 });
      if (!stop) for (const [w1, col] of [[3.4, '#fff'], [1.6, '#4a3425']]) { c.strokeStyle = col; c.lineWidth = w1 * S; c.beginPath(); c.moveTo(12.5 * S, -11 * S); c.lineTo((6 - push * 9) * S, 3 * S); c.stroke(); }
      c.restore(); return;
    }
    // 2) pastda uchta qor to'pini yumalatib, qorbobo yasaydi
    const q = t - t3 - .3; if (q < 0) return;
    const y1 = gy, y2 = gy - R1 * 1.72, y3 = y2 - R2 * 1.72;
    let o = { dir: 1 }, x = home, y = gy, say = '';
    const roll = (u, from, R, r0) => { const r = lerp(r0, R, u), bx = lerp(from, sx, u); ball(c, bx, gy, r, bx / 9); x = bx - r - 8.5 * S; o = { walk: t, dir: 1, push: 1 }; };
    const lift = (u, R, Y) => { ball(c, sx - Math.sin(u * 3.1416) * 5 * S, lerp(gy - R1 * .9, Y, u), R); x = home; o = { dir: 1, l: 1, r: 1 }; y = gy - Math.sin(u * 3.1416) * 9 * S; };
    if (q >= at[1]) ball(c, sx, y1, R1);
    if (q >= at[4]) ball(c, sx, y2, R2);
    if (q >= at[7]) ball(c, sx, y3, R3);
    const st = at.findIndex((a, i) => q >= a && q < at[i + 1]), u = st < 0 ? 1 : (q - at[st]) / A[st];
    if (st === 0) roll(u, -16, R1, 2.5 * S);
    else if (st === 1 || st === 4) { x = lerp(home, back - 10 * S, u); o = { walk: t, dir: -1 }; }
    else if (st === 2) roll(u, back, R2, 2.5 * S);
    else if (st === 5) roll(u, back, R3, 2.5 * S);
    else if (st === 3) lift(u, R2, y2);
    else if (st === 6) lift(u, R3, y3);
    else {
      const f = q - at[7], z = Math.min(1, f * 1.6), hy = y3 - R3;
      c.save(); c.globalAlpha *= z; c.strokeStyle = '#6b4423'; c.lineWidth = 1.6 * S; c.lineCap = 'round';
      for (const k of [-1, 1]) { c.beginPath(); c.moveTo(sx + k * R2 * .85, y2 - R2 * 1.1); c.lineTo(sx + k * R2 * 1.9, y2 - R2 * 1.9); c.stroke(); }
      c.fillStyle = '#17120e'; for (const k of [-1, 1]) { c.beginPath(); c.arc(sx + k * 2.4 * S, hy - 1.6 * S, 1 * S, 0, 7); c.fill(); }
      for (const k of [.7, 1.2]) { c.beginPath(); c.arc(sx, y2 - R2 * k, .95 * S, 0, 7); c.fill(); }
      c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(sx, hy - .8 * S); c.lineTo(sx + 7 * S, hy + .9 * S); c.lineTo(sx, hy + 1.6 * S); c.fill();
      c.fillStyle = '#e0263c'; c.fillRect(sx - R3 * .8, y3 - 2.6 * S, R3 * 1.6, 2.4 * S);
      const hy2 = y3 - R3 * 1.8 - (1 - z) * 16 * S; c.fillStyle = '#23262e'; c.fillRect(sx - 6.5 * S, hy2 - 1.6 * S, 13 * S, 2 * S); c.fillRect(sx - 4 * S, hy2 - 8 * S, 8 * S, 7 * S); c.fillStyle = '#e0263c'; c.fillRect(sx - 4 * S, hy2 - 3.4 * S, 8 * S, 1.8 * S);
      c.restore();
      c.globalAlpha = 1;
      const n = gt.findIndex((a, i) => f >= a && f < gt[i + 1]), m = f - gt[n], hop = (k, H) => { y = gy - Math.abs(Math.sin(k)) * H * S; };
      if (n === 0) { if (m < .6) o = { dir: 1, r: 1 }; else { o = { l: 1, r: 1 }; hop((m - .6) * 5.236, 10); } }
      else if (n === 1) { x = lerp(home, out, m / G[1]); o = { walk: t, dir: -1 }; }
      else if (n === 2 || n === 9) x = out * 2;
      else if (n === 3) { x = lerp(out, wait, m / G[3]); o = { walk: t, dir: 1, l: 1, r: 1 }; crate(c, x, gy - 31 * S, S); }
      else {
        x = wait; const u = m / G[n];
        if (n === 4) crate(c, lerp(wait, lx, u), lerp(gy - 31 * S, gy, u * u), S);
        else if (n < 7) crate(c, lx, gy, S, n === 5);
        if (c.away && n > 6) x = out * 2;
        else if (n === 7 && m < 1) { c.globalAlpha = 1 - m; crate(c, lx, gy, S); c.globalAlpha = 1; }
        if (n === 4 || n === 5) o = { dir: 1, push: 1 };
        else if (n === 6) { fire(b, c, w, h, m, lx, gy, S, h > 480); o = { l: 1, r: 1 }; hop(m * 5.5, 9); }
        else if (n === 8 && !c.away) { x = lerp(wait, out, u); o = { walk: t, dir: -1 }; }
        else if (!c.away) {
          c.idle = m; c.pos = [x, y];
          // archa oldida: qo'l silkish, atrofga qarash, raqs, qor to'pi otib o'ynash, sakrash
          const k = m < 2 ? m : (m + (c.seed || 0)) % 15; o = { blink: m % 3.3 < .14 }; if (k >= 2) c.hi = null;
          if (k < 2) { o.r = k % .5 < .25; if (!c.hi) c.hi = SALOM(); say = c.hi; }
          else if (k > 3 && k < 5) o.dir = k < 4 ? -1 : 1;
          else if (k > 6 && k < 9) { const d = Math.sin((k - 6) * 6.283); x += d * 5 * S; o.l = d > 0; o.r = d < 0; hop((k - 6) * 6.283, 3); }
          else if (k > 10 && k < 12.4) { const a = (k - 10) % .8 / .8; o.l = o.r = a < .2 || a > .85; ball(c, x, gy - (29 + 22 * 4 * a * (1 - a)) * S, 3.2 * S); }
          else if (k > 13 && k < 14.2) { o.l = o.r = 1; hop((k - 13) * 5.236, 10); }
        }
      }
    }
    c.spot = x > 0 ? [x, y - 13 * S] : null; hero(c, x, y, p, o); if (say) puff(c, x, y - 34 * S, say);
  }

  // Sayr: qahramon alohida qatlamda sahifadagi bo'lim va qatorlar ustida yuradi. Hech narsani bosmaydi, tegishni to'smaydi
  const SALOM = () => { const h = new Date(now() + 5 * 36e5).getUTCHours(), a = Math.random(); return a < .65 ? (cyr ? 'Салом!' : 'Salom!') : a < .8 ? (cyr ? 'Ассалому алайкум!' : 'Assalomu alaykum!') : h < 5 || h >= 18 ? (cyr ? 'Хайрли кеч!' : 'Xayrli kech!') : h < 11 ? (cyr ? 'Хайрли тонг!' : 'Xayrli tong!') : (cyr ? 'Хайрли кун!' : 'Xayrli kun!'); };
  // Zerikkanda beradigan savollar (savol.js) faqat kerak bo'lganda yuklanadi
  let loadedQ = false; const loadQ = () => { if (loadedQ || !SELF || !document.querySelector('#v-clients')) return; // savollar har ilovaga alohida: hozircha faqat MarketBook
    loadedQ = true; const j = document.createElement('script'); j.src = new URL('savol.js?v=1', SELF).href; document.head.appendChild(j); };
  // Keyingi savol: hammasi bir martadan chiqib bo'lmaguncha takrorlanmaydi (joyi telefonda saqlanadi)
  let near = [];
  function question(where) {
    const D = window.NYQ, qs = plain ? D.all.filter(s => !/yangi yil|bayram|yil yakun/i.test(s)) : D.all, n = qs.length, h = new Date(now() + 5 * 36e5).getUTCHours(), tr = s => cyr ? D.cyr(s) : D.lat(s);
    const own = [...(D.here[where[0] === 'c' ? 'c' : where] || []), ...(h >= 5 && h < 10 ? D.here.tong : h >= 18 && h < 22 ? D.here.kech : h >= 22 || h < 5 ? D.here.tun : [])].filter(s => !near.includes(s));
    if (own.length && Math.random() < .35) { const s = own[Math.floor(Math.random() * own.length)]; near = [s, ...near].slice(0, 12); return [tr(s)]; }
    const gcd = (a, b) => b ? gcd(b, a % b) : a; let st = Math.floor(n * .382); while (gcd(st, n) > 1) st++;
    let i = parseInt(get('ny-q'), 10); i = i >= 0 ? (i + st) % n : Math.floor(Math.random() * n); set('ny-q', String(i));
    const s = qs[i], m = s.match(/^([\d ]+) so'mdan (\d+) ta sotilsa/); return m ? [tr(s), String(m[1].replace(/ /g, '') * m[2]).replace(/\B(?=(\d{3})+$)/g, ' ') + tr(" so'm 👍")] : [tr(s)];
  }
  // Transportlar rasmi. f = 0: qahramon orqasi, f = 1: oldi. Qahramon qancha balandda turishini qaytaradi
  function vehicle(c, n, p, t, f) {
    const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x * p, y * p, w * p, h * p); }, O = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x * p, y * p, r * p, 0, 7); c.fill(); };
    const L = (a, b, d, e, col, w) => { c.strokeStyle = col; c.lineWidth = w || 1; c.beginPath(); c.moveTo(a * p, b * p); c.lineTo(d * p, e * p); c.stroke(); };
    const E = (x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x * p, y * p, a * p, b * p, 0, 0, 7); c.fill(); };
    if (n === 'ski') { if (f) { R(-9.6, -1.4, 20, 2.4, '#fff'); R(-9, -.8, 18, 1.3, '#2a7de1'); R(9, -2, 1.4, 1.8, '#2a7de1'); L(-7, -7, -10, 0, '#6b7280', 1.6); L(7, -7, 5, 0, '#6b7280', 1.6); } return 1; }
    if (n === 'skate') { if (f) { R(-9.6, -4.2, 19.2, 2.6, '#fff'); R(-9, -3.6, 18, 1.5, '#8b3fd9'); for (const w of [-5.5, 5.5]) { O(w, -1.2, 1.5, '#fff'); O(w, -1.2, 1.1, '#ffb020'); } } return 3.6 * p; }
    if (n === 'ball') { if (!f) ball(c, 0, -8 * p, 8 * p, t * 4); return 15.4 * p; }
    if (n === 'plane') {
      if (!f) return 4 * p; E(-1, -4, 16, 5.4, '#fff'); E(-1, -4, 15.3, 4.7, '#e0263c'); R(-17, -11, 4, 7, '#fff'); R(-16.4, -10.4, 2.8, 6.4, '#c4162f'); R(-6, -3.6, 13, 2.4, '#fff'); R(-5.4, -3.1, 11.8, 1.4, '#ffd23f');
      const q = Math.abs(Math.sin(t * 34)) * 6 + 1; R(14, -4.8, 1.8, 1.6, '#333'); R(15.6, -4 - q, .9, q * 2, 'rgba(90,100,115,.75)'); return 4 * p;
    }
    if (n === 'rocket') {
      if (f) return 6 * p; const q = 5 + Math.abs(Math.sin(t * 25)) * 5; for (const [k, col] of [[1, '#ff5a1f'], [.55, '#ffd23f']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-13 * p, -5.6 * p); c.lineTo((-13 - q * k) * p, -3.4 * p); c.lineTo(-13 * p, -1.2 * p); c.fill(); }
      R(-13.6, -7.2, 24, 7.6, '#c9d3df'); R(-13, -6.6, 23, 6.4, '#fff'); R(-13, -3.9, 23, 1.2, '#2a7de1'); c.fillStyle = '#e0263c'; c.beginPath(); c.moveTo(10 * p, -6.6 * p); c.lineTo(17.5 * p, -3.4 * p); c.lineTo(10 * p, -.2 * p); c.fill(); R(-13, -9.4, 4, 3, '#e0263c'); R(-13, -.4, 4, 3, '#e0263c'); return 6 * p;
    }
    if (n === 'hot') {
      if (f) { R(-7.6, -7.6, 15.2, 8.2, '#fff'); R(-7, -7, 14, 7, '#a8622c'); R(-7, -4.8, 14, .8, '#7c431a'); R(-7, -2.4, 14, .8, '#7c431a'); R(-7.6, -7.6, 15.2, 1.5, '#d98a45'); return (plain ? 5 : 2) * p; }
      L(-6.5, -7, -10, -29, '#6b7280', 1.2); L(6.5, -7, 10, -29, '#6b7280', 1.2); O(0, -36, 15.6, '#fff'); O(0, -36, 15, '#e0263c'); E(0, -36, 10, 15, '#ffd23f'); E(0, -36, 5, 15, '#e0263c'); R(-6, -22.6, 12, 1.8, '#fff'); return (plain ? 5 : 2) * p;
    }
    if (n === 'bunch') { if (!f) [[-8, -27, '#4cc9f0'], [8, -27, '#3ddc97'], [-4, -33, '#ffd23f'], [5, -34, '#b98cff'], [0, -27, '#ff5d8f']].forEach(([a, b, col], i) => { const w = Math.sin(t * 2 + i) * .8; L(a + w, b, 0, -12, '#6b7280'); O(a + w, b, 5.3, '#fff'); O(a + w, b, 4.8, col); O(a + w - 1.6, b - 1.6, 1.1, 'rgba(255,255,255,.7)'); }); return 0; }
    if (n === 'umb') { if (!f) { L(6.5, -8, 6.5, -24, '#5b3a1e', 2); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#2a7de1'; c.beginPath(); c.moveTo(6.5 * p, -23 * p); c.arc(6.5 * p, -23 * p, 12 * p, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); c.fill(); } } return 0; }
    if (n === 'para' && !f) {
      const Z = 13 * p, cy = -27 * p; for (const k of [-1, -.4, .4, 1]) L(k * 13, -27, k < 0 ? -6 : 6, -9, '#6b7280');
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#e0263c'; c.beginPath(); c.moveTo(0, cy); c.arc(0, cy, Z, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); c.fill(); } c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.beginPath(); c.arc(0, cy, Z, Math.PI, 0); c.closePath(); c.stroke();
    }
    return 0;
  }
  const FLOOR = 'floor', SNOW = 'snow';
  let acted = Date.now(), greet = false;
  for (const e of ['pointerdown', 'scroll', 'keydown', 'input']) document.addEventListener(e, () => { if (Date.now() - acted > 45000) greet = true; acted = Date.now(); }, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { greet = true; acted = Date.now(); } });
  let typed = 0; for (const e of ['input', 'focusin', 'keydown']) document.addEventListener(e, () => { typed = Date.now(); }, true);
  function roam(host, kind, x, y, p) {
    const lay = document.createElement('div'), cv = document.createElement('canvas'); lay.className = 'ny-m'; lay.setAttribute('aria-hidden', 'true'); const bub = document.createElement('div'); bub.className = 'ny-b'; lay.append(cv, bub); document.body.appendChild(lay); loadQ();
    const [c] = canvas(cv), OX = 80, OY = 165, rnd = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)];
    const root = kind === 'page' ? host : document, doors = kind === 'page' ? '.abox button' : '#tabs button,#filt button,.dhead button,main .bar button', plats = kind === 'page' ? '.abox,.abox input,.abox button' : '#tabs button,main li,main input,main button,main .note,main .ss>div,main .rem';
    const ROOMS = kind === 'page' ? '.abox input,.abox button' : 'main li:not(.empty),main [data-it],main .ss>div'; // kirib o'tiradigan joylar: mijoz, mahsulot, zakaz...
    let seen = [], bag = [], aside = false;
    // Qahramonning o'z manzili bor: bo'lim ('v-shop') yoki mijoz/mahsulot sahifasi ('c:id'). Odam boshqa ekranga o'tsa, u ergashmaydi — o'z joyida qoladi
    const ROW = '[data-c],[data-it]', ids = new Set(), multi = kind !== 'page' && !!document.querySelector('#v-client,#vItem');
    const scr = () => { if (!multi) return 'x'; const s = [...document.querySelectorAll('main>section')].find(e => !e.hidden); return !s ? 'x' : s.id === 'v-client' || s.id === 'vItem' ? 'c:' + s.dataset.id : s.id; };
    let place = scr(), shown = true, awayT = 0, stays = 10 + Math.floor(Math.random() * 6);
    const settle = to => { place = lay.dataset.p = to; shown = false; aside = false; awayT = to === 'off' ? rnd(1, 2.5) : rnd(6, 14); };
    const homes = () => { document.querySelectorAll(ROW).forEach(e => ids.add(e.dataset.c || e.dataset.it)); const tabs = [...document.querySelectorAll('#tabs [data-v]')].map(b => 'v-' + b.dataset.v), c = [...ids].map(i => 'c:' + i).sort(() => Math.random() - .5).slice(0, 4); return (tabs.length ? tabs : ['vList']).concat(c); };
    // So'nggi borgan 6 joyiga darrov qaytmaydi
    const fresh = a => { const f = a.filter(e => !seen.includes(e)), e = any(f.length ? f : a); if (e) seen = [e, ...seen].slice(0, 6); return e; };
    // Odam yozyaptimi: maydon tanlangan va oxirgi 12 soniyada yozilgan
    const typing = () => { const a = document.activeElement; return !!a && a.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]),textarea') && Date.now() - typed < 12000; };
    let asked = Date.now() - 1e4, gap = 0;
    let at = SNOW, queue = [], step = null, el = 0, t = 0, last = 0, leaving = false, dead = false, hist = [], view = {};
    const box = e => e.getBoundingClientRect(), H = () => innerHeight, W = () => document.documentElement.clientWidth;
    const top = e => e === FLOOR ? H() - 3 : e === SNOW ? box(host).bottom - (plain ? 1 : 6) : box(e).top + 1;
    const span = e => { if (e === FLOOR || e === SNOW) return [0, W()]; const b = box(e); return [Math.max(0, b.left), Math.min(W(), b.right)]; };
    const fits = e => { if (e !== FLOOR && e !== SNOW && (!e.isConnected || !e.offsetWidth || e === document.activeElement)) return false; const v = top(e), q = span(e); return v > 46 && v < H() - 1 && q[1] - q[0] > 50; };
    const all = sel => [...root.querySelectorAll(sel)].filter(fits), places = () => [...all(plats), FLOOR, SNOW].filter(e => fits(e) && e !== at), wide = e => { const q = span(e); return q[1] - q[0] > W() * .8; };
    const spot = e => { const q = span(e), m = Math.min(16, (q[1] - q[0]) / 3); return rnd(q[0] + m, q[1] - m); };
    // Har qadam: { d: davomiyligi, g: yerda turibdimi, f(u): holat, end() }
    const walk = (to, run) => () => { const a = x, b = to(), v = (run ? 135 : 52) * rnd(.8, 1.3); return { d: Math.max(.05, Math.abs(b - a) / v), g: 1, f: u => { x = lerp(a, b, u); return { walk: t * (run ? 1.6 : 1), dir: b < a ? -1 : 1 }; } }; };
    const jump = (e, X) => () => { if (!fits(e)) return null; const a = x, b = X == null ? spot(e) : X, y0 = y, hgt = 26 + Math.max(0, y0 - top(e)) * .25 + rnd(0, 16); if (snd.on && snd.a) snd.tone(300, .14, .03, { to: 520, type: 'triangle' }); at = null; return { d: .45 + Math.hypot(b - a, top(e) - y0) / 620, f: u => { x = lerp(a, b, u); y = lerp(y0, top(e), u) - 4 * hgt * u * (1 - u); return { l: 1, r: 1, dir: b < a ? -1 : 1 }; }, end: () => { at = e; } }; };
    const drop = () => { const y0 = y, under = places().filter(e => { const q = span(e); return top(e) > y0 + 4 && x > q[0] && x < q[1]; }).sort((a, b) => top(a) - top(b))[0] || FLOOR; at = null; return { d: .18 + Math.sqrt(Math.max(0, top(under) - y0)) / 24, f: u => { y = lerp(y0, top(under), u * u); return { l: 1, r: 1 }; }, end: () => { at = under; } }; };
    const stay = (d, f) => () => ({ d, g: 1, f: (u, k) => f(k, u) });
    const gone = e => !e.isConnected || !e.offsetWidth || e === document.activeElement;
    const room = e => { const q = span(e); return e.dataset.it ? lerp(q[0], q[1], rnd(.55, .72)) : kind === 'page' || e.tagName !== 'LI' ? lerp(q[0], q[1], rnd(.76, .88)) : lerp(q[0], q[1], rnd(.42, .62)); };
    const rooms = () => { const a = all(ROOMS).filter(e => box(e).bottom < H() - 4), l = a.filter(e => e.tagName === 'LI'); return l.length > 1 || l.length && Math.random() < .7 ? l : a; }; // to'liq ko'rinib turgan qatorlar
    const hide = () => () => ({ d: rnd(.3, .9), f: () => { view.alpha = 0; return {}; } });
    const dive = (e, X) => [() => { if (gone(e)) return null; const a = x, b = y; at = null; return { d: .45 + Math.abs(X - a) / 500, f: u => { if (gone(e)) return null; x = lerp(a, X, u); y = lerp(b, box(e).bottom - 3, u) - Math.sin(u * 3.1416) * 28; return { l: 1, r: 1, dir: X < a ? -1 : 1 }; } }; },
      () => ({ d: .5, f: u => { if (gone(e)) return null; view.clip = box(e).bottom - 2; y = view.clip + u * 17 * p; return { l: 1, r: 1 }; } })];
    const sitIn = (e, X, d, z) => () => ({ d, f: (u, k) => { if (gone(e)) return null; const up = Math.min(1, k * 3, (d - k) * 3); x = X; view.clip = box(e).bottom - 2; y = view.clip + (17 - up * 14.5) * p + (z ? 0 : Math.sin(k * 3) * 1.2); if (z && k > 1) { view.zzz = k; return { blink: 1 }; } return { dir: [1, 0, -1, 0][Math.floor(k * 1.1) % 4] }; } });
    const out = (e, X) => () => { if (gone(e)) return null; at = null; return { d: .5, f: u => { if (gone(e)) return null; x = X; y = box(e).bottom - 2 + (17 - 17 * u) * p - Math.sin(u * 3.1416) * 12; if (u < .7) view.clip = box(e).bottom - 2; else y = lerp(y, top(e), (u - .7) / .3); return { l: 1, r: 1 }; }, end: () => { at = e; y = top(e); } }; };
    // Odam yozayotganda: archa tomondagi chetga o'tib jim o'tiradi, joy bo'lmasa ekrandan chiqib turadi
    function stepAside() {
      const a = document.activeElement, b = box(a), e = kind === 'page' ? root.querySelector('.abox') : SNOW, h = 20 * p, ok = e && fits(e) && !document.querySelector('.ov:not([hidden])') && (top(e) <= b.top || top(e) - h > b.bottom);
      if (ok) return [jump(e, span(e)[0] + 20)];
      return [() => { const x0 = x; at = null; return { d: .1 + Math.abs(x0 + 60) / 420, f: u => { x = lerp(x0, -60, u); return { walk: t * 1.8, dir: -1 }; } }; }];
    }
    const hello = () => { const s = SALOM(); return stay(2.2, k => { view.say = s; return { r: k % .4 < .2 }; }); }; // qo'l silkitib salomlashadi
    // Transport: ekrandan chiqmasdan u chetdan bu chetga o'tadi va qaytadi
    const soft = u => u * u * (3 - 2 * u), EDGE = 40;
    const ride = (n, a, b) => { view.ride = n; view.face = b < a ? -1 : 1; return n === 'ball' ? { walk: t * 1.5 } : n === 'ski' ? { l: t % .7 < .35, r: t % .7 >= .35 } : n === 'skate' ? { l: 1 } : n === 'rocket' ? { r: 1 } : {}; };
    const roll = (n, to, v) => () => { const a = x, b = to(); return { d: Math.max(.1, Math.abs(b - a) / v), g: 1, f: u => { x = lerp(a, b, soft(u)); return ride(n, a, b); } }; };
    const ground = n => { const v = { ski: 150, skate: 135, ball: 75, sled: 160 }[n], l = x < W() / 2, A = () => EDGE, B = () => W() - EDGE, go = [stay(.3, () => ({ l: 1, r: 1 })), roll(n, l ? B : A, v), roll(n, l ? A : B, v), roll(n, () => rnd(.3, .7) * W(), v), stay(.6, () => ({ l: 1, r: 1 }))]; return at && wide(at) ? go : [jump(any(places().filter(wide)) || FLOOR), ...go]; };
    const fly = (n, X, Y, v, wob) => () => { const a = x, b = X(), y0 = y, y1 = Y(); at = null; return { d: Math.max(.6, Math.hypot(b - a, y1 - y0) / v), f: (u, k) => { x = lerp(a, b, soft(u)); y = lerp(y0, y1, soft(u)) + Math.sin(k * 2.2) * wob * Math.sin(u * 3.1416); view.rot = n === 'plane' || n === 'rocket' ? Math.max(-.3, Math.min(.3, (y1 - y0) / (Math.abs(b - a) + 60) * (b < a ? -.4 : .4))) : Math.sin(k * 1.8) * .05; return ride(n, a, b); } }; };
    // Tushadigan joy: X ostidagi biror qator yoki yer
    const land = (n, v) => () => { const a = x, y0 = y, X = (n === 'para' || n === 'umb' ? x < W() / 2 ? rnd(.62, .88) : rnd(.12, .38) : rnd(.2, .8)) * W(), e = any(places().filter(q => { const s = span(q); return s[0] < X - 8 && s[1] > X + 8 && top(q) > y0 + 20; })) || FLOOR; at = null; return { d: Math.max(1, Math.hypot(X - a, top(e) - y0) / v), f: (u, k) => { if (e !== FLOOR && e !== SNOW && gone(e)) return null; const w = Math.sin(k * 1.6) * (1 - u); x = lerp(a, X, soft(u)) + w * (n === 'para' || n === 'umb' ? 12 : 0); y = lerp(y0, top(e), n === 'para' || n === 'umb' ? u : soft(u)); if (n === 'para' || n === 'umb') view.rot = w * .16; const o = ride(n, a, X); return n === 'para' ? { l: 1, r: 1 } : n === 'umb' ? { r: 1 } : o; }, end: () => { at = e; } }; };
    const air = n => { const v = { plane: 150, rocket: 190, hot: 60 }[n], l = x < W() / 2, Y = () => H() * rnd(.2, .6), A = () => EDGE, B = () => W() - EDGE; return [fly(n, l ? B : A, Y, v, 14), fly(n, l ? A : B, Y, v, 14), land(n, v), stay(.6, () => ({ l: 1, r: 1 }))]; };
    // Sharlar bilan ko'tarilib, tepadan parashyut yoki soyabonda tushadi
    const upDown = n => [stay(.4, () => ({ l: 1, r: 1 })), fly('bunch', () => Math.min(W() - EDGE, Math.max(EDGE, x + rnd(-110, 110))), () => 115, 95, 6), land(n, 85), stay(.6, () => ({ r: 1 }))];
    const front = e => box(e).bottom - 4, mid = e => (span(e)[0] + span(e)[1]) / 2;
    const rowKey = e => 'c:' + (e.dataset.c || e.dataset.it);
    // Boshqa joyga ko'chadi: bo'lim tugmasidan yoki mijoz qatoridan ichiga kirib ketadi
    const go = () => {
      const T = all('#tabs [data-v],#back').filter(b => 'v-' + b.dataset.v !== place), R = rooms().filter(e => e.matches(ROW));
      if (R.length && (!T.length || Math.random() < .55)) { const e = fresh(R), X = room(e); return [...dive(e, X), () => ({ d: .1, f: () => { view.alpha = 0; return {}; }, end: () => settle(rowKey(e)) })]; }
      const b = fresh(T); if (!b) return DO.hop();
      return [() => { if (gone(b)) return null; const x0 = x, y0 = y; at = null; return { d: .5 + Math.abs(mid(b) - x0) / 400, f: u => { if (gone(b)) return null; x = lerp(x0, mid(b), u); y = lerp(y0, front(b), u) - Math.sin(u * 3.1416) * 22; return { l: 1, r: 1 }; } }; },
        () => ({ d: .7, f: u => { if (gone(b)) return null; y = front(b); view.scale = 1 - u * .9; view.alpha = 1 - u * u; return { walk: t }; }, end: () => settle(b.dataset.v ? 'v-' + b.dataset.v : document.querySelector('#v-clients') ? 'v-clients' : 'vList') })];
    };
    // Odam turgan ekranga o'zi kirib keladi: qayerdan kelgan bo'lsa, o'sha tugma yoki qatordan chiqadi
    function arrive(from) {
      shown = true; stays = 10 + Math.floor(Math.random() * 6); step = null; at = null; const id = CSS.escape(from.slice(2)), b = from[0] === 'v' && root.querySelector(`#tabs [data-v="${id}"]`), r = from[0] === 'c' && root.querySelector(`[data-c="${id}"],[data-it="${id}"]`);
      if (b && fits(b)) { queue = [() => ({ d: .6, f: u => { x = mid(b); y = front(b); view.scale = .1 + u * .9; view.alpha = u; return { r: 1 }; } }), drop, stay(.8, k => ({ r: k % .4 < .2 }))]; return; }
      if (r && fits(r) && box(r).bottom < H()) { const X = room(r); queue = [sitIn(r, X, 1.6, false), out(r, X), hello()]; return; }
      const L = Math.random() < .5; if (Math.random() < .5) { x = L ? -60 : W() + 60; y = H() * rnd(.25, .5); queue = [...air(any(['plane', 'rocket', 'hot'])), hello()]; return; }
      at = any(places().filter(wide)) || FLOOR; x = L ? -40 : W() + 40; queue = [walk(() => rnd(.2, .8) * W(), Math.random() < .5)];
    }
    // Odam uning ustiga kirib keldi: u shu yerda allaqachon o'z ishi bilan
    function found() {
      shown = true; stays = 10 + Math.floor(Math.random() * 6); step = null; at = null; const R = rooms();
      if (R.length && Math.random() < .5) { const e = fresh(R), X = room(e); x = X; queue = [sitIn(e, X, rnd(2.5, 4), false), out(e, X), hello()]; return; }
      at = fresh(places().filter(e => e !== SNOW)) || FLOOR; x = spot(at); y = top(at); queue = [hello()];
    }
    const DO = {
      wander: () => [walk(() => spot(at)), stay(rnd(.4, 1.4), () => ({}))],
      run: () => [walk(() => spot(at), 1), walk(() => spot(at), 1)],
      hop: () => [jump(fresh(places())), stay(rnd(.4, 1.2), k => ({ dir: k < .5 ? 1 : -1 }))],
      tour: () => places().sort(() => Math.random() - .5).slice(0, 3).map(e => jump(e)),
      wave: () => [hello()],
      ask: () => { asked = Date.now(); gap = rnd(20, 40) * 1000; const Z = question(place); return [stay(.9, k => ({ dir: k < .45 ? -1 : 1 })), ...Z.map((s, i) => stay(i ? 2.5 : 3.2 + s.length * .055, k => { view.say = s; return { r: k < .5 || i && k % .4 < .2, dir: k % 3 < 2.4 ? 0 : 1 }; }))]; },
      look: () => [stay(2.4, k => ({ dir: k < .9 ? -1 : k < 1.8 ? 1 : 0 }))],
      dance: () => [stay(rnd(3, 4.5), k => { const s = Math.sin(k * 6.28); view.dx = s * 5; view.dy = -Math.abs(s) * 4; return { l: s > 0, r: s < 0 }; })],
      flip: () => [stay(.8, (k, u) => { view.dy = -Math.sin(u * 3.1416) * 34; view.rot = u * 6.283; return { l: 1, r: 1 }; }), stay(.6, () => ({ r: 1 }))],
      bounce: () => [stay(1.8, k => { view.dy = -Math.abs(Math.sin(k * 5.236)) * 18; return { l: 1, r: 1 }; })],
      spin: () => [stay(1.6, k => ({ dir: [1, 0, -1, 0][Math.floor(k * 9) % 4], l: 1 }))],
      sit: () => [stay(rnd(4, 7), k => { view.dy = 2 * p; view.swing = k; return { dir: k % 4 < 2 ? 1 : -1 }; })],
      sleep: () => [stay(rnd(4, 7), k => { view.dy = 2 * p; view.zzz = k; return { blink: 1 }; }), stay(.7, k => { view.dy = -Math.abs(Math.sin(k * 4.5)) * 12; return { l: 1, r: 1 }; })],
      // bo'lim tugmasiga osilib, pastga tushadi
      hang: () => { const e = fresh(all(doors)); if (!e) return []; const X = lerp(span(e)[0] + 14, span(e)[1] - 14, Math.random()), low = () => box(e).bottom + 9.4 * p - 1, y0 = () => y;
        return [walk(() => Math.min(W() - 14, Math.max(14, X + rnd(-50, 50))), 1), () => { const a = x, b = y0(); at = null; return { d: .6, f: u => { x = lerp(a, X, u); y = lerp(b, low(), u) - Math.sin(u * 3.1416) * 16; return { l: 1, r: 1 }; } }; },
          () => ({ d: rnd(2.5, 5), f: (u, k) => { if (!e.isConnected || !e.offsetWidth) return null; y = low(); view.rot = Math.sin(k * 3.4) * .34 * Math.min(1, (1 - u) * 4); view.pivot = 1; return { l: 1, r: 1, dir: k % 2.4 < 1.2 ? 1 : -1 }; } }), drop, stay(.5, () => ({}))]; },
      // bo'lim ichiga kirib ketadi, boshqasidan mo'ralaydi va chiqadi (bo'limning o'zi ochilmaydi)
      enter: () => { const D = all(doors); if (!D.length) return []; const a = fresh(D), b = fresh(D), z = fresh(D), front = e => box(e).bottom - 4, mid = e => (span(e)[0] + span(e)[1]) / 2;
        return [() => { const x0 = x, y0 = y; at = null; return { d: .7, f: u => { x = lerp(x0, mid(a), u); y = lerp(y0, front(a), u) - Math.sin(u * 3.1416) * 22; return { l: 1, r: 1 }; } }; },
          () => ({ d: .7, f: u => { y = front(a); view.scale = 1 - u * .9; view.alpha = 1 - u * u; return { walk: t }; } }), () => ({ d: rnd(.5, 1.2), f: () => { view.alpha = 0; return {}; } }),
          () => ({ d: 2.6, f: (u, k) => { x = mid(b); const up = Math.min(1, Math.sin(u * 3.1416) * 1.9); y = box(b).top + (17 - up * 11) * p; view.clip = box(b).top; return { dir: k < 1.2 ? -1 : 1, blink: k > 1.2 && k < 1.35 }; } }), () => ({ d: .4, f: () => { view.alpha = 0; return {}; } }),
          () => ({ d: .6, f: u => { x = mid(z); y = front(z); view.scale = .1 + u * .9; view.alpha = u; return { r: 1 }; } }), drop, stay(.8, k => ({ r: k % .4 < .2 }))]; },
      // mijoz, shapka yoki zakaz qatorining ichiga kirib o'tiradi: faqat boshi ko'rinadi
      into: () => { const R = rooms(); if (!R.length) return DO.hop(); const e = fresh(R), X = room(e), z = Math.random() < .5; return [...dive(e, X), sitIn(e, X, rnd(4, 8), z), hide(), out(e, X), Math.random() < .5 ? drop : stay(.6, k => ({ r: k % .3 < .15 }))]; },
      // bir qatordan kirib, boshqa qatorlardan mo'ralaydi
      mole: () => { const R = rooms(); if (R.length < 2) return DO.hop(); const a = fresh(R), go = dive(a, room(a)); let e = a, X = 0; for (let i = 2 + Math.floor(Math.random() * 3); i--;) { e = fresh(R); X = room(e); go.push(sitIn(e, X, rnd(1.2, 2.4), false), hide()); } return [...go, out(e, X), stay(.5, () => ({ l: 1, r: 1 }))]; },
      ski: () => ground('ski'), skate: () => ground('skate'), ball: () => ground('ball'), sled: () => ground('sled'),
      plane: () => air('plane'), rocket: () => air('rocket'), hot: () => air('hot'), para: () => upDown('para'), umb: () => upDown('umb')
    };
    const only = Q.get('nya'), fast = +Q.get('nyx') || 1, names = Object.keys(DO).concat('wave', 'wave', 'into', 'into', 'mole', 'hang', 'enter', 'hop').filter(n => !(plain && ['ski', 'sled', 'ball'].includes(n)) && n !== 'ask' && (!multi || n !== 'enter'));
    function plan() {
      if (leaving) { const go = [walk(() => x > W() / 2 ? W() + 40 : -40, 1), () => { kill(); return null; }]; return at && wide(at) ? go : [jump(FLOOR), ...go]; }
      if (only === 'ask' && !window.NYQ) return [stay(.5, () => ({}))];
      if (!only && greet) { greet = false; lay.dataset.m = 'wave'; return [hello()]; }
      if (!only && window.NYQ && Date.now() - acted > 12000 && Date.now() - asked > gap) { lay.dataset.m = 'ask'; return DO.ask(); } // hech kim tegmayapti: zerikdi, savol beradi
      if (multi && (only === 'go' || !only && --stays < 0)) { lay.dataset.m = 'go'; return go(); }
      // Aralashtirilgan "xalta": hamma harakat navbat bilan chiqadi, oxirgi 4 tasi takrorlanmaydi
      let n = only; if (!(only in DO)) { if (!bag.length) bag = names.slice().sort(() => Math.random() - .5); let i = bag.findIndex(q => !hist.includes(q)); if (i < 0) { bag = names.slice().sort(() => Math.random() - .5); i = bag.findIndex(q => !hist.includes(q)); } n = bag.splice(i, 1)[0]; }
      hist = [n, ...hist].slice(0, 4); lay.dataset.m = n; return DO[n]();
    }
    function kill() { dead = true; lay.remove(); }
    // Turgan joyi yo'qolsa (bo'lim almashdi, sahifa surildi) — tushib ketadi yoki tepadan qaytib keladi
    function lost() { step = null; queue = []; if (aside) { at = null; x = -60; return; } if (at === SNOW || at && at.isConnected && at.offsetWidth) settle('off'); // sahifa surilsa, orqadan quvmaydi: o'sha yerda qoladi, keyin o'zi keladi
      else { if (y < -20 || y > H()) y = 60; at = null; queue = [drop]; } }
    // Kichik gap pufagi: bosh tepasida, ekrandan chiqmaydi, joy bo'lmasa oyoq tagida
    let said = null, bw = 0, bh = 0;
    const speak = s => {
      if (s !== said) { said = s; bub.style.opacity = s ? 1 : 0; if (s) { bub.textContent = s; bw = bub.offsetWidth; bh = bub.offsetHeight; } }
      if (!s) return; const X = Math.max(6, Math.min(W() - bw - 6, x - bw / 2)), up = y - (plain ? 11 : 17) * p - bh - 8, dn = up < 6;
      bub.classList.toggle('dn', dn); bub.style.setProperty('--tx', Math.max(12, Math.min(bw - 12, x - X)) + 'px'); bub.style.transform = `translate(${X}px,${dn ? y + 10 : up}px)`;
    };
    const draw = ts => { frame(ts); if (!dead) speak(shown && view.alpha !== 0 && view.say || null); };
    const frame = ts => {
      if (dead) return; requestAnimationFrame(draw); if (last && ts - last < 30) return; const dt = Math.min(.1, (ts - (last || ts)) / 1000); last = ts;
      if (!host.clientWidth || isOff()) return kill();
      t += dt * fast; el += dt * fast; view = {}; let o = {};
      const s = scr();
      if (shown && s !== place) { settle(place); step = null; queue = []; }
      if (!shown) {
        if (leaving) return kill(); awayT -= dt * fast;
        if (s === place) found();
        else if (awayT <= 0) { const from = place, all = homes().filter(h => h !== from && h !== s); if (!multi || from === 'off' || !all.length || Math.random() < .6) { place = lay.dataset.p = s; arrive(from); } else settle(any(all)); }
        if (!shown) { c.clearRect(0, 0, 160, 210); return; }
      }
      const busyNow = typing();
      if (busyNow && !aside && !leaving) { aside = true; step = null; queue = stepAside(); lay.dataset.m = 'aside'; }
      else if (aside && (!busyNow || leaving)) { aside = false; step = null; queue = []; if (!at) { if (x > -20) queue = [drop]; else { at = FLOOR; x = -40; queue = [walk(() => rnd(.2, .8) * W())]; } } }
      if (step && step.g && at && !fits(at)) lost();
      for (let i = 0; i < 12 && !dead && shown; i++) {
        if (!step) { if (!queue.length) queue = aside ? [stay(1, k => { view.dy = 2 * p; view.swing = 0; return { dir: 1 }; })] : plan(); const f = queue.shift(); step = f ? f() : null; el = 0; if (!step) continue; }
        if (el >= step.d) { step.f(1, step.d); view = {}; if (step.end) step.end(); step = null; continue; }
        o = step.f(el / step.d, el); if (!o) { step = null; at = null; queue = [drop]; view = {}; o = {}; continue; } break;
      }
      if (dead) return; if (!shown) { step = null; queue = []; c.clearRect(0, 0, 160, 210); return; } if (step && step.g && at) y = top(at);
      p = Math.max(2, p - dt * 1.5); const v = view;
      cv.style.transform = `translate(${x - OX + (v.dx || 0)}px,${y - OY + (v.dy || 0)}px)`; c.clearRect(0, 0, 160, 210); if (v.alpha === 0) return;
      c.save(); if (v.clip != null) { c.beginPath(); c.rect(0, 0, 160, v.clip - y + OY); c.clip(); } c.globalAlpha = v.alpha == null ? 1 : v.alpha; c.translate(OX, OY); if (v.scale) c.scale(v.scale, v.scale);
      if (v.rot) { const k = v.pivot ? -9.4 * p : v.ride === 'para' || v.ride === 'umb' ? -30 * p : -7 * p; c.translate(0, k); c.rotate(v.rot); c.translate(0, -k); }
      if (v.ride) { c.scale(v.face, 1); o.dir = o.dir == null && v.ride !== 'para' && v.ride !== 'umb' ? 1 : o.dir; }
      const lift = v.ride ? vehicle(c, v.ride, p, t, 0) : 0;
      if (t % 3.3 < .14) o.blink = 1; if (v.swing != null) o.walk = v.swing * .35; if (v.ride === 'sled') sleigh(c, 0, 0, p, t, false, true, {}); else hero(c, 0, -lift, p, o); if (v.ride) vehicle(c, v.ride, p, t, 1);
      if (v.zzz != null) { c.font = '800 13px sans-serif'; for (let i = 0; i < 3; i++) { const a = (v.zzz * .5 + i / 3) % 1; c.globalAlpha = 1 - a; c.lineWidth = 3; c.strokeStyle = '#fff'; c.fillStyle = '#2a7de1'; c.strokeText('z', 12 + a * 14, -30 - a * 26); c.fillText('z', 12 + a * 14, -30 - a * 26); } }
      c.restore();
    };
    lay.dataset.p = place; queue = plain ? [walk(() => rnd(.2, .6) * W()), hello()] : [stay(.3, () => ({ dir: -1 }))]; requestAnimationFrame(draw);
    return { leave() { if (!leaving) { leaving = true; queue = []; } }, kill, get dead() { return dead; } };
  }

  // Bitta joy (ilova tepasi yoki butun sahifa) uchun bezak
  const scenes = [], labels = [], isOff = () => plain ? get('bot-off') === '1' : get('ny-off') === String(year);
  const V0 = Q.get('nyv') != null ? +Q.get('nyv') : +(get('ny-v') || 0); set('ny-v', V0 ? '0' : '1'); // har ochilganda almashadi: chang'i yoki chana
  function scene(host, kind) {
    let raf = 0, box, tree, front, size = '', time = +Q.get('nyt') || 0, V = V0, C = null, dark = null, rover = null, seed = Math.random() * 15;
    const home = () => { if (rover) rover.kill(); rover = null; seed = Math.random() * 15; };
    const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'ny-c';
    if (kind === 'adm') { const row = document.createElement('div'); row.className = 'wrap ny-r'; row.append(chip); host.firstElementChild.after(row); }
    else host.querySelector(kind === 'page' ? '.abox' : '.hero').prepend(chip);
    const bs = document.createElement('button'); bs.type = 'button'; bs.className = 'ny-c ny-s'; chip.after(bs);
    host.classList.add('ny-h');
    function snow() {
      cancelAnimationFrame(raf); if (!box || !host.clientWidth) return;
      const [x, w, h] = canvas(box.querySelector('canvas')), fl = Array.from({ length: Math.min(70, Math.round(w * h / 3600)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.2, v: 10 + Math.random() * 20, s: Math.random() * 6 }));
      const [c] = canvas(front); C = c; const S = kind === 'page' ? 1.5 : 1, tw = tree.offsetWidth, tx = tree.offsetLeft + tw / 2;
      let last = 0;
      const draw = t => {
        if (!host.clientWidth) return; // yashirilgan sahifada ishlamaydi, qayta ochilsa ResizeObserver yoqadi
        if (!calm) raf = requestAnimationFrame(draw);
        if (last && t - last < 32) return;
        if (document.hidden || (last && !rover && host.getBoundingClientRect().bottom < 0)) { last = t; return; } // ko'rinmasa to'xtab turadi
        const dt = Math.min(.1, (t - last) / 1000 || 0); last = t;
        const [R, G, B] = (getComputedStyle(host).backgroundColor.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
        const light = R * .3 + G * .59 + B * .11 > 200, nt = night(); x.globalAlpha = 1; x.clearRect(0, 0, w, h); if (nt) sky(x, w, h, t / 1000, light); if (nt !== dark || !tree.nyDone) { dark = nt; tree.nyDone = 1; tree.classList.toggle('nyt', nt); }
        x.fillStyle = light ? '#8fc1ee' : '#fff'; x.globalAlpha = .6;
        for (const f of fl) { f.y += f.v * dt; if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; } x.beginPath(); x.arc(f.x + Math.sin(t / 1400 + f.s) * 7, f.y, f.r, 0, 7); x.fill(); }
        c.was = time; time += dt; c.v = V; c.away = !!rover; c.seed = seed; c.idle = -1; if (c.thr > 0) c.thr -= dt; c.clearRect(0, 0, w, h); x.globalAlpha = 1; if (play(c, x, w, h, time, tx, tw, S)) { time = 0; V = V ? 0 : 1; home(); }
        if (!calm) {
          if (!rover && c.idle > NEAR && c.idle < IDLE - 25) { const b = host.getBoundingClientRect(); if (b.bottom > 80) { rover = roam(host, kind, b.left + c.pos[0], b.top + c.pos[1], 2 * S); rover.until = time + IDLE - 16 - c.idle; } }
          else if (rover && !rover.dead && time > rover.until + 15.5) rover.kill();
          else if (rover && !rover.dead && time > rover.until) rover.leave();
        }
      };
      raf = requestAnimationFrame(draw);
    }
    function paint() {
      const on = !isOff();
      if (!on) home(); if (box) { box.remove(); tree.remove(); front.remove(); box = tree = front = null; } cancelAnimationFrame(raf);
      host.classList.toggle('ny', on); chip.textContent = on ? label() : T.on; chip.classList.toggle('ny-big', on && dec && NEW - now() <= 36e5); chip.setAttribute('aria-label', on ? chip.textContent + '. ' + T.off : T.on);
      const name = cyr ? 'Овоз' : 'Ovoz'; bs.hidden = !on || calm; bs.textContent = (snd.on ? '🔊 ' : '🔇 ') + name; bs.setAttribute('aria-pressed', snd.on); bs.setAttribute('aria-label', name);
      if (!on) return;
      box = document.createElement('div'); box.className = 'ny-in'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<canvas></canvas>' + garland(host); host.prepend(box);
      const tot = kind === 'app' && host.querySelector('.hero .tot');
      tree = document.createElement('button'); tree.type = 'button'; tree.setAttribute('aria-label', T.tree); tree.innerHTML = TREE; tree.onclick = () => wish(() => { time = 0; home(); });
      tree.className = 'ny-t ' + (kind === 'page' ? 'big' : kind === 'adm' || tot ? 'sm' : ''); host.appendChild(tree);
      front = document.createElement('canvas'); front.className = 'ny-f'; front.setAttribute('aria-hidden', 'true'); host.appendChild(front);
      snow();
    }
    scenes.push(paint); paint();
    labels.push(() => { if (!isOff() && host.clientWidth) { const s = label(); if (chip.textContent !== s) chip.textContent = s; chip.classList.toggle('ny-big', dec && NEW - now() <= 36e5); } });
    // Qahramonni bossang, qor to'pi otadi
    host.addEventListener('click', e => {
      if (!C || !C.spot || calm || e.target.closest('button,a,input,select,textarea,label,.abox')) return;
      const r = host.getBoundingClientRect(), z = kind === 'page' ? 48 : 36; if (Math.hypot(e.clientX - r.left - C.spot[0], e.clientY - r.top - C.spot[1]) > z) return;
      C.thr = .5; splat(r.left + C.spot[0] + 10, r.top + C.spot[1]);
    });
    bs.onclick = () => { snd.on = !snd.on; set('ny-snd', snd.on ? '1' : ''); if (snd.on) { snd.open(); if (snd.a) snd.chime(.05); } else if (snd.a) snd.a.suspend().catch(() => {}); scenes.forEach(f => f()); };
    chip.onclick = () => { set('ny-off', isOff() ? '' : String(year)); scenes.forEach(f => f()); };
    // Sahifa ochilganda yoki o'lchami o'zgarganda qor va girlyanda qayta chiziladi
    new ResizeObserver(() => {
      const w = host.clientWidth, z = w + 'x' + host.clientHeight; if (z === size) return; size = z; if (!w) return;
      if (box) { box.querySelector('.ny-g').outerHTML = garland(host); snow(); }
      // 1–3-yanvar: ilova birinchi ochilganda bir marta tabrik
      if (kind === 'app' && md <= '01-03' && get(SEEN) !== String(year) && !isOff()) { set(SEEN, String(year)); setTimeout(() => wish(), 500); }
    }).observe(host);
  }
  // Bayramdan tashqari: faqat qahramon va uni o'chirib-yoqadigan tugma
  function pal(host, kind) {
    if (calm) return; let rover = null, wait = 0; const name = cyr ? 'Ёрдамчи' : 'Yordamchi', chip = document.createElement('button'); chip.type = 'button'; chip.className = 'ny-c';
    if (kind === 'adm') { const row = document.createElement('div'); row.className = 'wrap ny-r'; row.append(chip); host.firstElementChild.after(row); }
    else host.querySelector(kind === 'page' ? '.abox' : '.hero').prepend(chip);
    const paint = () => { const on = !isOff(); chip.textContent = on ? '🙂 ' + name : '😴 ' + name; chip.setAttribute('aria-label', name); chip.setAttribute('aria-pressed', on); chip.style.opacity = on ? '' : '.65'; wake(on ? 300 : 0); };
    const wake = ms => { clearTimeout(wait); if (rover && !rover.dead && isOff()) rover.kill(); if (!ms) return; wait = setTimeout(() => { if (isOff() || !host.clientWidth || rover && !rover.dead) return; rover = roam(host, kind, -30, host.getBoundingClientRect().bottom, 2); }, ms); };
    scenes.push(paint); paint(); chip.onclick = () => { set('bot-off', isOff() ? '' : '1'); scenes.forEach(f => f()); };
    new ResizeObserver(() => { if (host.clientWidth) wake(1200); }).observe(host);
  }
  const start1 = plain ? pal : scene; if (plain) snd.on = false;
  document.querySelectorAll('#auth,#lock,#blank,#deny').forEach(h => { if (h.querySelector('.abox')) start1(h, 'page'); });
  // 31-dekabr: oxirgi soatda sanoq, oxirgi 10 soniyada katta raqamlar, 00:00 da katta salyut
  let big = null, shown = null;
  function clock() {
    const ms = NEW - now(), sec = Math.ceil(ms / 1000), d = dayOf(now());
    if (dec && ms > 0) {
      if (d !== day) day = d;
      if (sec <= 10 && !isOff() && !document.hidden) {
        if (!big) { big = document.createElement('div'); big.className = 'ny-z'; big.setAttribute('role', 'timer'); document.body.appendChild(big); }
        if (shown !== sec) { shown = sec; big.innerHTML = `<b>${sec}</b>`; if (snd.on && snd.a) snd.bell(sec > 3 ? 523 : 784, .3, 0, .5); }
      }
    } else if (dec) { // yangi yil kirdi
      dec = false; day = d; md = d.slice(5); if (big) { big.remove(); big = null; }
      if (!isOff() && ms > -864e5 && get(SEEN) !== String(year)) { set(SEEN, String(year)); const old = document.querySelector('.ny-w'); if (old) old.remove(); wish(null, true); if (snd.on && snd.a) snd.chime(); }
    }
    labels.forEach(f => f());
  }
  if (!plain) setInterval(clock, 200);
  const head = document.querySelector('header');
  if (head) { if (head.classList.contains('adm')) start1(head, 'adm'); else if (head.querySelector('.hero')) start1(head, 'app'); }
})();
