"""Chapter XVIII, Above a Quarter of an Hour: the front parlour and the things in it, out of pictures we already have.  python3 tools/make_g3_quarter.py"""
import os
from PIL import Image, ImageOps, ImageDraw, ImageFilter, ImageEnhance
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = R + '/assets/raw/art/'; G = R + '/game/assets/img/'
def small(im, w, sharp=1.4):  # a large painting of a small thing, made the size it is in the room
    im = im.convert('RGBA'); b = im.getbbox(); im = im.crop(b); h = max(1, round(im.height * w / im.width)); q = im.resize((w, h), Image.LANCZOS)
    a = q.split()[3].point(lambda v: 255 if v > 110 else 0); q = ImageEnhance.Sharpness(q).enhance(sharp); q.putalpha(a); return q
def edge(im, c=(34, 22, 14, 255)):  # a dark line round it, as the other things have
    a = im.split()[3]; o = Image.new('RGBA', (im.width + 2, im.height + 2), (0, 0, 0, 0)); m = Image.new('L', o.size, 0)
    for dx, dy in ((0, 1), (2, 1), (1, 0), (1, 2)): m.paste(255, (dx, dy), a)
    o.paste(Image.new('RGBA', o.size, c), (0, 0), m); o.paste(im, (1, 1), im); return o
# the room: Lucas Lodge's parlour the other way about, and a little dingier: lodgings
room = ImageOps.mirror(Image.open(G + 'lucas_room.png').convert('RGB'))
room = Image.blend(room, Image.new('RGB', room.size, (120, 104, 84)), .16); room = ImageEnhance.Color(room).enhance(.9)
room.save(G + 'qu_room.png')
# what stands in front of anybody who is behind the table
fg = Image.new('RGBA', room.size, (0, 0, 0, 0)); m = Image.new('L', room.size, 0)
ImageDraw.Draw(m).polygon([(0, 228), (30, 225), (64, 221), (67, 206), (70, 194), (76, 188), (88, 185), (99, 188), (106, 196), (109, 208), (111, 217), (146, 220), (147, 228), (163, 228), (163, 330), (0, 345)], fill=255)
fg.paste(room, (0, 0), m); fg.save(G + 'qu_fg.png')
# the window by itself, for the picture over her head
win = room.crop((166, 34, 214, 150)); win = win.resize((14, 32), Image.LANCZOS).convert('RGBA'); edge(win).save(G + 'qu_i_window.png')
# things: [raw picture, width over her head, width in the room]
T = {'glass': ('k_glassb_0', 24, 13), 'fan': ('k_fan_0', 28, 19)}
for k, (src, wi, wr) in T.items():
    im = Image.open(A + src + '.png'); edge(small(im, wi)).save(G + f'qu_i_{k}.png'); edge(small(im, wr, 1.2)).save(G + f'qu_{k}.png')
def tea(wpot, wcup):
    pot = small(Image.open(A + 'props_tea_0.png'), wpot); cup = small(Image.open(A + 'k_cupb_0.png'), wcup)
    o = Image.new('RGBA', (wpot + wcup - 2, max(pot.height, cup.height)), (0, 0, 0, 0)); o.paste(pot, (0, o.height - pot.height), pot); o.paste(cup, (wpot - 2, o.height - cup.height), cup); return edge(o)
tea(20, 12).save(G + 'qu_i_tea.png'); tea(15, 9).save(G + 'qu_tea.png'); edge(small(Image.open(A + 'k_cupb_0.png'), 9)).save(G + 'qu_cup.png')
back = Image.open(A + 'k_pack_0.png').convert('RGBA')  # the blue of the backs made stronger, or so small they are only grey
_a = back.split()[3]; back = ImageEnhance.Contrast(ImageEnhance.Color(back.convert('RGB')).enhance(2.1)).enhance(1.15).convert('RGBA'); back.putalpha(_a)
def hand(n, w, spread):  # n cards, held out
    c = small(back, w, 1.2); o = Image.new('RGBA', (w * 3 + n * 3, int(c.height * 1.5)), (0, 0, 0, 0))
    for i in range(n):
        r = c.rotate(spread * (n / 2 - i - .5), expand=True, resample=Image.BICUBIC); a = r.split()[3].point(lambda v: 255 if v > 120 else 0); r.putalpha(a); o.paste(r, (i * 3, o.height // 2 - r.height // 2), r)
    return edge(o.crop(o.getbbox()))
hand(3, 12, 20).save(G + 'qu_i_cards.png'); edge(small(back, 8, 1.2)).save(G + 'qu_cards.png'); hand(3, 7, 16).save(G + 'qu_hand.png')
# her bonnet, till there is a painting of one: the work-basket turned over, and a ribbon to it
lr = Image.open(G + 'lucas_room.png').convert('RGBA'); bk = ImageOps.mirror(lr).crop((69, 196, 108, 216)); mk = Image.new('L', bk.size, 0); ImageDraw.Draw(mk).ellipse((0, -18, 38, 19), fill=255); bk.putalpha(mk)
bon = Image.new('RGBA', (44, 30), (0, 0, 0, 0)); bon.paste(ImageOps.flip(bk), (2, 2), ImageOps.flip(bk)); brim = bk.crop((0, 12, 39, 20)).resize((44, 7)); bon.paste(brim, (0, 19), brim)
bow = Image.open(G + 'lu_ribbon.png').convert('RGBA').resize((15, 15), Image.LANCZOS); bon.paste(bow, (27, 13), bow); bon = bon.crop(bon.getbbox())
edge(bon).save(G + 'qu_i_bonnet.png'); edge(small(bon, 22, 1.1)).save(G + 'qu_bonnet.png')
# the clock on the chimney-piece, large, for the corner of the picture
ck = ImageOps.mirror(lr).crop((8, 108, 31, 130)).resize((46, 44), Image.NEAREST); ImageDraw.Draw(ck).ellipse((16, 17, 32, 33), fill=(226, 218, 196, 255)); ck.save(G + 'qu_clock.png')  # the face without its hands: they are put on as it goes
print('made', sorted(f for f in os.listdir(G) if f.startswith('qu_')))
