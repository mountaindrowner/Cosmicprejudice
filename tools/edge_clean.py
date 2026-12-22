"""Sprites must not show anything cut off at the edge of their own image.

A sprite is an object on a transparent background. If a piece of it touches the edge of the image,
that piece was cut off when it was generated (half a spoon, the rim of a plate from the next place
setting). clean() removes every separate piece that touches the edge, keeps the main object (the
largest piece), and reports when the main object itself touches the edge, which needs fixing by hand.
"""
from PIL import Image

def pieces(im, thresh=24):
    a = im.getchannel("A").load(); w, h = im.size; seen = bytearray(w * h); out = []
    for y0 in range(h):
        for x0 in range(w):
            if seen[y0 * w + x0] or a[x0, y0] < thresh: continue
            stack = [(x0, y0)]; seen[y0 * w + x0] = 1; px = []; edge = False
            while stack:
                x, y = stack.pop(); px.append((x, y))
                if x == 0 or y == 0 or x == w - 1 or y == h - 1: edge = True
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and a[nx, ny] >= thresh:
                            seen[ny * w + nx] = 1; stack.append((nx, ny))
            out.append((px, edge))
    return out

def clean(src, dst, name="", allow_edge=False):
    """Copy src to dst with cut-off pieces removed. Returns a list of problems to report."""
    im = Image.open(src).convert("RGBA"); ps = pieces(im); notes = []
    if not ps: im.save(dst); return notes
    main = max(ps, key=lambda p: len(p[0]))
    px = im.load(); removed = 0
    for p, edge in ps:
        if p is main[0] or not edge: continue
        for x, y in p: px[x, y] = (0, 0, 0, 0)
        removed += len(p)
    # faint fringe left at the very border (alpha below the piece threshold) goes too
    w, h = im.size
    for x in range(w):
        for y in (0, h - 1):
            if px[x, y][3] < 24: px[x, y] = (0, 0, 0, 0)
    for y in range(h):
        for x in (0, w - 1):
            if px[x, y][3] < 24: px[x, y] = (0, 0, 0, 0)
    im.save(dst)
    if removed: notes.append(f"{name}: removed {removed}px of cut-off pieces at the edge")
    if main[1] and not allow_edge: notes.append(f"{name}: WARNING the main object touches the edge of its image (cut off?)")
    return notes

def extend_diagonal(src, dst, ext=260, lo=36, period=8):
    """For a sprite whose arm/sleeve leaves the image up and to the right at 45 degrees (the bread hand):
    carry the sleeve on for `ext` more pixels by repeating its cross-section, so it never ends in mid-air.
    The sprite sits at (0, ext) in the new image. Pixels with x - y >= lo + period are copied back along
    the arm from the cross-section lo <= x - y < lo + period."""
    im = Image.open(src).convert("RGBA"); w, h = im.size
    out = Image.new("RGBA", (w + ext, h + ext)); out.paste(im, (0, ext))
    s = im.load(); o = out.load()
    for Y in range(h + ext):
        for X in range(w + ext):
            x, y = X, Y - ext
            if x - y < lo + period: continue
            k = ((x - y) - lo) // 2 // (period // 2) * (period // 2)   # step back along (-1, +1) in whole periods
            sx, sy = x - k, y + k
            o[X, Y] = s[sx, sy] if 0 <= sx < w and 0 <= sy < h else (0, 0, 0, 0)
    out.save(dst)
