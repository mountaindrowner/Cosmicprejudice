#!/usr/bin/env python3
"""What "Shutting Up the House" (Nacht, Chapter XIX) is made of, out of pictures the project has:
 n_stubble  Mr. Bingley's field, by night
 n_runner   the tall gentleman coming on: six steps of a walk, and under them six of a run. His arms take no part in either
 n_planks   the kitchen door from the inside, the whole height of it, its slot open and its bolt taken off
 n_bolt     that bolt, longer, by itself; n_staple the two irons it runs through
 n_escut    the brass round a keyhole, with the hole cut out; n_key the key, and n_keyend the same seen from the end of it"""
import math, os
import numpy as np
from PIL import Image, ImageEnhance, ImageDraw, ImageOps
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = os.path.join(R, "game/assets/nacht"); G = os.path.join(R, "game/assets/img")
op = lambda n: Image.open(os.path.join(G if os.path.exists(os.path.join(G, n + ".png")) else O, n + ".png")).convert("RGBA")
def save(im, n):
    im.save(os.path.join(O, n + ".png"), optimize=True); print(n, im.size)

def stubble():
    a = np.asarray(op("sg_field").convert("RGB")).astype(float) / 255; g = a @ [.3, .59, .11]
    out = np.zeros_like(a); H = a.shape[0]
    for y in range(H):
        k = max(0, min(1, (y - 222) / 40))                                   # 0 is sky and trees, 1 is stubble
        v = g[y] ** 1.25; col = np.array([.60, .74, .98]) * (1 - k) + np.array([.70, .80, .90]) * k
        lum = v * (.34 * (1 - k) + .60 * k) + .01
        out[y] = lum[:, None] * col * .86 + a[y] * lum[:, None] * .30
    sky = (g > .62) & (np.arange(H)[:, None] < 232); f = np.clip(np.arange(H) / 232, 0, 1)
    for y in range(232): out[y][sky[y]] = out[y][sky[y]] * .55 + np.array([.035, .05, .10]) + f[y] ** 2 * np.array([.05, .08, .12])
    X, Y = np.meshgrid(np.arange(216), np.arange(H)); m = np.exp(-((X - 107) / 40.) ** 2 - ((Y - 243) / 11.) ** 2)[..., None]                    # mist in the gateway, with the moon on it: he is seen against it
    ground = np.clip((np.arange(H) - 246) / 12, 0, 1)[:, None, None]; out = out * (1 + .34 * ground); out = out * (1 - .55 * m) + m * np.array([.30, .37, .50]) * .92
    save(Image.fromarray((np.clip(out, 0, 1) * 255).astype("uint8")).quantize(96, dither=0).convert("RGB"), "n_stubble")

def runner():
    CW, CH = 80, 268; e = op("n_edge"); OX, OY = 8, 10; out = Image.new("RGBA", (CW * 6, CH * 2))
    hip = 130; dark = Image.new("RGBA", (CW, CH))
    legs = [e.crop((16, hip, 32, 256)), e.crop((32, hip, 50, 256))]
    coat = e.copy(); p = coat.load(); s = e.load()
    for y in range(hip, 256):                                                # the legs are taken out of him, and put back one at a time
        for x in range(64):
            inside = 17 <= x <= 45 if y < 218 else True
            if inside: p[x, y] = (0, 0, 0, 0)
    for row, (lift, bob, sway, flare) in enumerate(((13, 2, 1.0, 1), (46, 7, 2.2, 5))):
        for f in range(6):
            a = f / 6 * 2 * math.pi; im = Image.new("RGBA", (CW, CH)); d = ImageDraw.Draw(im); up = round(bob * abs(math.sin(a))); sx = round(sway * math.sin(a)); bx, by = OX + sx, OY - up
            d.rectangle((bx + 18, by + hip - 2, bx + 45, by + 206 - (f % 3) * flare // 2), fill=(12, 12, 14, 255))   # the lining
            order = [0, 1] if math.sin(a) > 0 else [1, 0]
            for i in order:                                                  # the lifted one is nearer, and shorter, being bent
                L = lift * max(0, math.sin(a + (math.pi if i else 0))); g = legs[i]; h = round(g.height - L + up); q = g.resize((g.width, h), Image.NEAREST)
                im.alpha_composite(q, (OX + (16 if i == 0 else 32) + sx + round((1 if i == 0 else -1) * L * .05), by + hip))
            c = coat.crop((0, 140, 64, 256)); w = 64 + round(flare * abs(math.sin(a)) * 1.4) + (flare if row else 0); c = c.resize((w, 116 - (round(6 * abs(math.sin(a))) if row else 0)), Image.NEAREST)
            im.alpha_composite(c, (bx - (w - 64) // 2, by + 140)); im.alpha_composite(coat.crop((0, 0, 64, 140)), (bx, by))
            # hands hang where they hang; the head is held level
            out.alpha_composite(im, (f * CW, row * CH))
    b = np.asarray(out).astype(float); pale = b[..., :3].max(-1) > 118; k = np.where(pale, .82, .40)[..., None]; b[..., :3] = b[..., :3] * k * np.array([.92, .98, 1.12]); b[..., 3] = np.where(b[..., 3] > 120, 255, 0)
    save(Image.fromarray(np.clip(b, 0, 255).astype("uint8")), "n_runner")

def door():
    d = op("mc_door"); W = 216; out = Image.new("RGBA", (W, 384))
    clean = d.crop((160, 130, 216, 166)); rows = ImageOps.flip(clean)        # the wood beneath the bolt, laid over where the bolt was
    d2 = d.copy(); d2.paste(rows, (160, 94)); 
    out.paste(d2.crop((0, 0, W, 158)), (0, 0)); y = 158; band = d2.crop((0, 200, W, 210)); body = d2.crop((0, 122, W, 158)); flip = True
    strap = d2.crop((0, 156, W, 200)); out.paste(strap, (0, 156)); y = 200
    # below that there was no more of it: the planks go on, each from a clean length of itself
    strip = Image.new("RGBA", (W, 184)); low = d2.crop((0, 134, W, 156)); hi = d2.crop((0, 50, W, 108))
    for i in range(9): strip.paste(ImageOps.flip(low) if i % 2 else low, (0, i * 22))
    for i in range(4):
        t = ImageOps.flip(hi) if i % 2 == 0 else hi
        strip.paste(t.crop((19, 0, 58, 58)), (19, i * 58)); strip.paste(t.crop((160, 0, W, 58)), (160, i * 58))
        strip.paste(t.crop((24, 0, 36, 58)), (7, i * 58)); strip.paste(t.crop((24, 0, 31, 58)), (0, i * 58))
    strip.paste(ImageEnhance.Brightness(strip.crop((90, 0, 124, 184))).enhance(.95).transpose(Image.ROTATE_180), (90, 0))
    lit = np.asarray(strip).astype(float); fall = np.clip(np.arange(W) / 70, 0, 1); lit[..., :3] *= (.47 + .42 * fall)[None, :, None] * (1 - .12 * np.arange(184) / 184)[:, None, None]; strip = Image.fromarray(lit.astype("uint8"))
    lo = np.asarray(d2.crop((0, 186, W, 200)).convert('RGB')).astype(float).mean(axis=(0)); mean = np.asarray(strip.crop((0, 0, W, 14)).convert('RGB')).astype(float).mean(axis=0); gain = np.clip((lo.mean(-1) + 4) / (mean.mean(-1) + 4), .5, 1.6); gain = np.convolve(np.pad(gain, 20, 'edge'), np.ones(41) / 41, 'valid'); q = np.asarray(strip).astype(float); fade = np.clip(np.arange(184) / 60, 0, 1)[:, None]; q[..., :3] *= (gain[None, :] * (1 - fade) + fade)[..., None]; strip = Image.fromarray(np.clip(q, 0, 255).astype('uint8')); out.paste(strip, (0, 200)); st2 = np.asarray(strap).astype(float); st2[..., :3] *= (.72 + .2 * fall)[None, :, None]; out.paste(Image.fromarray(st2.astype('uint8')), (0, 318))
    led = d.crop((64, 119, 154, 129)).convert("RGB"); bat = Image.new("RGBA", (W, 12), (6, 4, 4, 255)); x = 0; f = False                    # a batten across it, where the lengths meet; of the same wood as the shelf of the slot
    while x < W: bat.paste(ImageOps.mirror(led) if f else led, (x, 1)); x += 90; f = not f
    q = np.asarray(bat).astype(float); q[..., :3] *= (1.0 - .5 * np.arange(W) / W)[None, :, None] * 1.05; bat = Image.fromarray(np.clip(q, 0, 255).astype("uint8")); save(bat, "n_batten")
    for y in (195, 312, 360): out.alpha_composite(bat, (0, y))
    a = np.asarray(out).astype(float); hole = a[..., 3] < 10
    yy = np.arange(384)[:, None]; dim = np.clip(1.02 - np.clip(yy - 150, 0, 240) / 520, .3, 1); a[..., :3] *= dim[..., None]; im = Image.fromarray(np.clip(a, 0, 255).astype("uint8")); save(im, "n_planks")
    # the bolt: its bar made longer, its knob kept, the irons by themselves
    src = d.crop((158, 86, 216, 136)); bar = src.crop((6, 20, 45, 32)); n = 90; long = Image.new("RGBA", (n, 12)); long.paste(bar.crop((0, 0, 7, 12)), (0, 0)); piece = src.crop((21, 20, 31, 32)); x = 7
    k = 0
    while x < n: long.paste(piece if k % 2 == 0 else ImageOps.mirror(piece), (x, 0)); x += 10; k += 1
    end = ImageDraw.Draw(long); end.line((n - 1, 0, n - 1, 11), fill=(4, 3, 4, 255)); knob = src.crop((31, 22, 42, 33)); long2 = Image.new("RGBA", (n, 16)); long2.paste(long, (0, 2)); kk = knob.resize((14, 14), Image.NEAREST); m = Image.new("L", (14, 14), 0); ImageDraw.Draw(m).ellipse((0, 0, 13, 13), fill=255); long2.paste(kk, (12, 1), m)
    b = ImageEnhance.Brightness(ImageEnhance.Contrast(long2).enhance(1.15)).enhance(1.75); save(b, "n_bolt")
    st = src.crop((10, 8, 40, 42)); q = Image.new("RGBA", (44, 34)); left = src.crop((10, 8, 22, 42)); mid = src.crop((26, 8, 32, 42)); right = src.crop((43, 8, 54, 42))
    save(ImageEnhance.Brightness(src.crop((43, 8, 54, 42))).enhance(1.6), "n_staple"); save(ImageEnhance.Brightness(src.crop((12, 17, 20, 35))).enhance(1.6), "n_loop")

def lock():
    a = op("k_lock"); p = a.load(); s = a.copy().load()
    for y in range(30, 66):                                                  # the eight slots filled from the brass between them
        for x in range(20, 168):
            r, g, b, al = p[x, y]
            if r + g + b < 130:
                for k in range(1, 12):
                    q = s[x - k, y] if sum(s[max(0, x - k), y][:3]) > 200 else s[min(187, x + k), y]
                    if sum(q[:3]) > 200: p[x, y] = q; break
    a = a.rotate(90, expand=True); d = ImageDraw.Draw(a); cx = 48; 
    def hole(o, col):
        d.ellipse((cx - 19 - o, 54 - o, cx + 19 + o, 92 + o), fill=col); d.polygon([(cx - 11 - o, 84), (cx + 11 + o, 84), (cx + 17 + o, 136 + o), (cx - 17 - o, 136 + o)], fill=col)
    hole(3, (58, 36, 14, 255)); hole(2, (214, 172, 84, 255)); hole(1, (24, 14, 8, 255)); hole(0, (0, 0, 0, 0))
    b = np.asarray(a).astype(float); b[..., :3] *= np.array([.74, .70, .72]); save(Image.fromarray(b.astype("uint8")), "n_escut")
    k = op("qs_key").crop((9, 8, 52, 90)); q = k.load(); w, h = k.size                                      # off its card: the pale goes, from the edge inward and inside the bow
    seen = set(); st = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (21, 14), (21, 10), (31, 57), (15, 12), (27, 12)]
    pale = lambda c: c[0] > 190 and c[1] > 170 and c[2] > 130
    while st:
        x, y = st.pop()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < h) or not pale(q[x, y]): continue
        seen.add((x, y)); q[x, y] = (0, 0, 0, 0); st += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    k = k.crop(k.getbbox()); save(k, "n_key"); print("key", k.size)
    m = Image.new("RGBA", (104, 104)); big = k.rotate(-38, expand=True, resample=Image.NEAREST); m.alpha_composite(big, ((104 - big.width) // 2, (104 - big.height) // 2)); save(m, "k_shutup")
    cx = 15; sh = k.crop((cx - 4, 34, cx + 5, 50)); col = k.crop((cx - 5, 26, cx + 6, 33)); H2 = 50; end = Image.new("RGBA", (11, H2))
    for y in range(0, H2, 16): end.paste(sh.crop((0, 0, 9, min(16, H2 - y))), (1, y))
    end.alpha_composite(col, (0, H2 // 2 - 4))
    for y, n in ((0, 3), (1, 2), (2, 1), (H2 - 1, 3), (H2 - 2, 2), (H2 - 3, 1)):          # round at the ends, as the bow is
        for x in range(n): end.putpixel((1 + x, y), (0, 0, 0, 0)); end.putpixel((9 - x, y), (0, 0, 0, 0))
    save(end, "n_keyend")
stubble(); runner(); door(); lock()
