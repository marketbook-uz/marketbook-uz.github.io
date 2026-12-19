"""Instagram Reels yasovchi: topishmoq va fakt videolari (1080x1920, 30fps).
Ishlatish: python3 make.py spec.json chiqish.mp4
spec: {"type": "riddle", "hook": "...", "lines": [...], "answer": "...", "seed": 1}
      {"type": "facts", "hook": "...", "facts": ["...", "...", "..."], "seed": 2}
Musiqa ham shu yerda kod bilan yasaladi (mualliflik huquqi muammosi yo'q).
"""
import json, sys, math, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS, SR = 1080, 1920, 30, 44100
FB = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
FS = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
FX = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'

PALETTES = [
    ((20, 12, 60), (120, 30, 160), (255, 214, 10)),
    ((5, 40, 60), (10, 120, 140), (255, 120, 80)),
    ((40, 8, 30), (170, 30, 90), (120, 230, 255)),
    ((10, 25, 20), (20, 120, 80), (255, 230, 90)),
    ((25, 20, 10), (190, 90, 20), (90, 220, 255)),
]

def font(p, s):
    return ImageFont.truetype(p, s)

def ease(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3

def back(x):  # biroz "sakrab" chiqish
    x = min(max(x, 0.0), 1.0)
    c = 1.70158
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2

def wrap(draw, text, f, maxw):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=f) <= maxw:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines

class BG:
    def __init__(self, pal, seed):
        self.c0, self.c1, self.acc = [np.array(c, np.float32) for c in pal]
        rng = np.random.default_rng(seed)
        yy, xx = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32)
        self.yy, self.xx = yy / (H // 4), xx / (W // 4)
        self.blobs = [(rng.uniform(0, 1), rng.uniform(0, 1), rng.uniform(0.2, 0.45), rng.uniform(0.2, 0.6), rng.uniform(0, 6.28)) for _ in range(4)]
        self.dots = rng.uniform(0, 1, (40, 3))

    def frame(self, t):
        g = self.yy[..., None]
        img = self.c0 * (1 - g) + self.c1 * g * 0.55 + self.c0 * g * 0.45
        for (bx, by, r, sp, ph) in self.blobs:
            cx = bx + 0.12 * math.sin(t * sp + ph)
            cy = by + 0.08 * math.cos(t * sp * 0.8 + ph)
            d = ((self.xx - cx) ** 2 + ((self.yy - cy) * 1.7) ** 2) / (r * r)
            img = img + (self.c1 * 0.9)[None, None, :] * np.exp(-d)[..., None] * 0.6
        img = np.clip(img, 0, 255).astype(np.uint8)
        im = Image.fromarray(img).resize((W, H), Image.BILINEAR)
        d = ImageDraw.Draw(im, 'RGBA')
        for (x, y, s) in self.dots:  # suzib yuruvchi nuqtalar
            yy = (y - t * 0.02 * (0.5 + s)) % 1.0
            r = 2 + 5 * s
            d.ellipse([x * W - r, yy * H - r, x * W + r, yy * H + r], fill=(255, 255, 255, int(40 + 60 * s)))
        return im

def text_center(im, txt, f, y, fill, scale=1.0, alpha=1.0, stroke=0, sfill=(0, 0, 0)):
    if alpha <= 0 or scale <= 0.01:
        return
    d0 = ImageDraw.Draw(im)
    tw = d0.textlength(txt, font=f)
    asc, desc = f.getmetrics()
    pad = 30 + stroke
    layer = Image.new('RGBA', (int(tw) + pad * 2, asc + desc + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.text((pad, pad), txt, font=f, fill=fill + (255,), stroke_width=stroke, stroke_fill=sfill + (255,))
    if scale != 1.0:
        layer = layer.resize((max(1, int(layer.width * scale)), max(1, int(layer.height * scale))), Image.LANCZOS)
    if alpha < 1:
        a = layer.split()[3].point(lambda v: int(v * alpha))
        layer.putalpha(a)
    im.alpha_composite(layer, (int(W / 2 - layer.width / 2), int(y - layer.height / 2)))

def shadow_box(im, box, r, fill, sh=26):
    x0, y0, x1, y1 = box
    s = Image.new('RGBA', im.size, (0, 0, 0, 0))
    ImageDraw.Draw(s).rounded_rectangle((x0 + 6, y0 + 16, x1 + 6, y1 + 16), r, fill=(0, 0, 0, 120))
    im.alpha_composite(s.filter(ImageFilter.GaussianBlur(sh)))
    ImageDraw.Draw(im).rounded_rectangle(box, r, fill=fill)

# ---------------- musiqa ----------------
def synth(dur, bpm, seed, events):
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    out = np.zeros(n, np.float32)
    t = np.arange(n) / SR
    beat = 60.0 / bpm
    roots = [57, 53, 60, 55] if seed % 2 else [55, 52, 57, 50]
    def note(m):
        return 440.0 * 2 ** ((m - 69) / 12)
    bar = beat * 4
    # pad akkordlar
    for i in range(int(dur / bar) + 1):
        r = roots[i % 4]
        for iv in (0, 3 if seed % 3 else 4, 7, 12):
            f = note(r + iv)
            st = int(i * bar * SR); en = min(n, int((i + 1) * bar * SR))
            if st >= n:
                break
            tt = np.arange(en - st) / SR
            env = np.minimum(1, tt / 0.4) * np.minimum(1, (bar - tt) / 0.3)
            out[st:en] += 0.045 * env * (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.003 * tt))
    # pluck arpeggio
    k = 0
    tb = 0.0
    while tb < dur:
        r = roots[int(tb / bar) % 4]
        m = r + 12 + [0, 7, 12, 3 if seed % 3 else 4, 7, 12, 15, 7][k % 8]
        st = int(tb * SR); ln = int(0.35 * SR); en = min(n, st + ln)
        tt = np.arange(en - st) / SR
        f = note(m)
        out[st:en] += 0.07 * np.exp(-tt * 9) * np.sign(np.sin(2 * np.pi * f * tt)) * 0.5 + 0.06 * np.exp(-tt * 7) * np.sin(2 * np.pi * f * tt)
        tb += beat / 2; k += 1
    # baraban
    tb = 0.0; k = 0
    while tb < dur:
        st = int(tb * SR)
        if k % 2 == 0:  # kik
            ln = int(0.25 * SR); en = min(n, st + ln); tt = np.arange(en - st) / SR
            out[st:en] += 0.5 * np.exp(-tt * 18) * np.sin(2 * np.pi * (50 + 90 * np.exp(-tt * 30)) * tt)
        else:  # klap
            ln = int(0.15 * SR); en = min(n, st + ln); tt = np.arange(en - st) / SR
            out[st:en] += 0.16 * np.exp(-tt * 28) * rng.uniform(-1, 1, en - st)
        hs = int((tb + beat / 2) * SR); he = min(n, hs + int(0.05 * SR))  # hat
        if hs < n:
            out[hs:he] += 0.05 * np.exp(-np.arange(he - hs) / SR * 80) * rng.uniform(-1, 1, he - hs)
        tb += beat; k += 1
    # effekt tovushlari
    for (et, kind) in events:
        st = int(et * SR)
        if st >= n:
            continue
        if kind == 'tick':
            ln = int(0.06 * SR); en = min(n, st + ln); tt = np.arange(en - st) / SR
            out[st:en] += 0.35 * np.exp(-tt * 70) * np.sin(2 * np.pi * 1800 * tt)
        elif kind == 'whoosh':
            ln = int(0.7 * SR); st2 = max(0, st - ln); tt = np.arange(st - st2) / SR
            nz = rng.uniform(-1, 1, st - st2)
            nz = np.convolve(nz, np.ones(8) / 8, 'same')
            out[st2:st] += 0.35 * (tt / tt[-1]) ** 2 * nz
        elif kind == 'ding':
            ln = int(1.2 * SR); en = min(n, st + ln); tt = np.arange(en - st) / SR
            for f, a in ((1318.5, 0.25), (1975.5, 0.15), (2637, 0.08)):
                out[st:en] += a * np.exp(-tt * 3) * np.sin(2 * np.pi * f * tt)
        elif kind == 'pop':
            ln = int(0.08 * SR); en = min(n, st + ln); tt = np.arange(en - st) / SR
            out[st:en] += 0.3 * np.exp(-tt * 50) * np.sin(2 * np.pi * (300 + 900 * tt * 10) * tt)
    # oxirida pasayish
    fade = np.minimum(1, (dur - t) / 0.8)
    out *= np.minimum(1, t / 0.15) * fade
    out = np.tanh(out * 1.3) * 0.8
    return out

def write_wav(path, x):
    s = (np.stack([x, x], 1) * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(s.tobytes())

# ---------------- sahnalar ----------------
def footer(im, t, acc):
    f = font(FS, 34)
    text_center(im, '@bachira_2k', f, H - 170, (255, 255, 255), alpha=0.75)

def riddle(spec, out):
    pal = PALETTES[spec.get('seed', 0) % len(PALETTES)]
    bg = BG(pal, spec.get('seed', 0))
    acc = pal[2]
    fH, fL, fN, fA = font(FB, 92), font(FX, 70), font(FB, 300), font(FB, 150)
    d0 = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    hook = wrap(d0, spec['hook'].upper(), fH, W - 140)
    lines = []
    for l in spec['lines']:
        lines += wrap(d0, l, fL, W - 220)
    T_H, T_L = 0.0, 1.6
    T_C = T_L + 0.55 * len(lines) + 0.6
    T_A = T_C + 5.0
    T_E = T_A + 2.6
    DUR = T_E + 2.6
    ev = [(T_H + 0.05, 'pop')] + [(T_L + 0.55 * i, 'pop') for i in range(len(lines))]
    ev += [(T_C + i, 'tick') for i in range(5)] + [(T_A, 'whoosh'), (T_A, 'ding'), (T_E, 'pop')]
    wav = out + '.wav'
    write_wav(wav, synth(DUR, 100 + spec.get('seed', 0) % 5 * 4, spec.get('seed', 0), ev))
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
                          '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for n in range(int(DUR * FPS)):
        t = n / FPS
        im = bg.frame(t).convert('RGBA')
        # sarlavha: tepaga ko'chadi
        up = ease((t - (T_L - 0.4)) / 0.5)
        hy0 = H * 0.42 - (len(hook) - 1) * 55
        hy = hy0 + (330 - hy0) * up
        hs = back((t - T_H) / 0.45) * (1 - 0.25 * up)
        for i, l in enumerate(hook):
            text_center(im, l, fH, hy + i * 108 * (1 - 0.25 * up), acc, scale=hs, stroke=6, sfill=(0, 0, 0))
        # topishmoq kartasi
        if t >= T_L - 0.1:
            k = ease((t - T_L + 0.1) / 0.4)
            top = 560; bh = 90 * len(lines) + 120
            box = (70, top + 60 * (1 - k), W - 70, top + bh + 60 * (1 - k))
            if t < T_A:
                shadow_box(im, box, 46, (255, 255, 255, int(235 * k)))
                for i, l in enumerate(lines):
                    lt = T_L + 0.55 * i
                    if t >= lt:
                        a = ease((t - lt) / 0.3)
                        text_center(im, l, fL, top + 100 + i * 90 + 20 * (1 - a), (20, 20, 30), alpha=a)
        # sanoq
        if T_C <= t < T_A:
            sec = int(t - T_C); fr = (t - T_C) - sec
            num = str(5 - sec)
            cy = 1340
            d = ImageDraw.Draw(im)
            r = 190
            d.ellipse((W / 2 - r, cy - r, W / 2 + r, cy + r), outline=(255, 255, 255, 90), width=16)
            d.arc((W / 2 - r, cy - r, W / 2 + r, cy + r), -90, -90 + 360 * (1 - fr), fill=acc + (255,), width=16)
            text_center(im, num, fN, cy - 20, (255, 255, 255), scale=1.25 - 0.25 * ease(fr / 0.25), stroke=4)
        # javob
        if t >= T_A:
            a = ease((t - T_A) / 0.25)
            if t - T_A < 0.12:  # chaqnash
                fl = Image.new('RGBA', im.size, (255, 255, 255, int(200 * (1 - (t - T_A) / 0.12))))
                im.alpha_composite(fl)
            text_center(im, 'JAVOB:', font(FX, 80), 760, (255, 255, 255), alpha=a)
            text_center(im, spec['answer'].upper(), fA, 960, acc, scale=back((t - T_A) / 0.5), stroke=8)
        if t >= T_E:
            a = ease((t - T_E) / 0.35)
            box_y = 1250 + 40 * (1 - a)
            shadow_box(im, (110, box_y, W - 110, box_y + 300), 40, (255, 255, 255, int(240 * a)))
            text_center(im, 'Topdingizmi?', font(FB, 76), box_y + 95, (20, 20, 30), alpha=a)
            text_center(im, 'Kommentga "+" yozing', font(FX, 58), box_y + 195, (20, 20, 30), alpha=a)
            text_center(im, 'Har kuni yangi topishmoq — obuna boʻling', font(FS, 40), box_y + 390, (255, 255, 255), alpha=a)
        footer(im, t, acc)
        p.stdin.write(im.convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    return DUR

def facts(spec, out):
    pal = PALETTES[spec.get('seed', 0) % len(PALETTES)]
    bg = BG(pal, spec.get('seed', 0))
    acc = pal[2]
    fH, fT, fNum = font(FB, 96), font(FX, 64), font(FB, 120)
    d0 = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    hook = wrap(d0, spec['hook'].upper(), fH, W - 140)
    F = [wrap(d0, x, fT, W - 240) for x in spec['facts']]
    T0 = 2.2
    durs = [max(3.2, 0.9 + 0.33 * len(' '.join(f).split())) for f in F]
    starts = [T0 + sum(durs[:i]) for i in range(len(F))]
    T_E = T0 + sum(durs)
    DUR = T_E + 3.0
    ev = [(0.05, 'pop')] + [(s, 'whoosh') for s in starts] + [(s, 'pop') for s in starts] + [(T_E, 'ding')]
    wav = out + '.wav'
    write_wav(wav, synth(DUR, 96 + spec.get('seed', 0) % 5 * 4, spec.get('seed', 0), ev))
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
                          '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for n in range(int(DUR * FPS)):
        t = n / FPS
        im = bg.frame(t).convert('RGBA')
        if t < T0:
            hs = back(t / 0.45)
            y0 = H * 0.45 - (len(hook) - 1) * 56
            a = 1 - ease((t - (T0 - 0.3)) / 0.3)
            for i, l in enumerate(hook):
                text_center(im, l, fH, y0 + i * 112, acc, scale=hs, alpha=a, stroke=6)
        else:
            small = wrap(d0, spec['hook'], font(FX, 50), W - 160)
            for i, l in enumerate(small):
                text_center(im, l, font(FX, 50), 300 + i * 64, (255, 255, 255), alpha=0.9)
        for i, f in enumerate(F):
            s, e = starts[i], starts[i] + durs[i]
            if s <= t < e:
                k = ease((t - s) / 0.35); ko = ease((t - (e - 0.25)) / 0.25)
                x_off = int(-W * ko * 0.0)
                bh = 80 * len(f) + 260
                top = 720 + 50 * (1 - k)
                al = k * (1 - ko)
                shadow_box(im, (70, top, W - 70, top + bh), 46, (255, 255, 255, int(240 * al)))
                text_center(im, f'{i + 1}', fNum, top - 10, acc, scale=back((t - s) / 0.4), alpha=al, stroke=8)
                for j, l in enumerate(f):
                    text_center(im, l, fT, top + 170 + j * 80, (20, 20, 30), alpha=al)
        if t >= T_E:
            a = ease((t - T_E) / 0.35)
            box_y = 900 + 40 * (1 - a)
            shadow_box(im, (110, box_y, W - 110, box_y + 300), 40, (255, 255, 255, int(240 * a)))
            text_center(im, 'Qaysi biri hayron qoldirdi?', font(FB, 58), box_y + 100, (20, 20, 30), alpha=a)
            text_center(im, 'Kommentda 1, 2 yoki 3 deb yozing', font(FX, 46), box_y + 195, (20, 20, 30), alpha=a)
            text_center(im, 'Har kuni yangi faktlar — obuna boʻling', font(FS, 40), box_y + 390, (255, 255, 255), alpha=a)
        footer(im, t, acc)
        p.stdin.write(im.convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    return DUR

if __name__ == '__main__':
    spec = json.load(open(sys.argv[1]))
    out = sys.argv[2]
    d = (riddle if spec['type'] == 'riddle' else facts)(spec, out)
    import os
    os.remove(out + '.wav')
    print('tayyor', out, round(d, 1), 's')
