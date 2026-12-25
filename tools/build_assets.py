#!/usr/bin/env python3
"""Pack raw assets into game/assets and write game/js/data.js."""
import json, os, shutil, subprocess, glob
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(R, "assets/raw"); G = os.path.join(R, "game/assets")
E = os.path.join(A, "enc")  # made here one by one, then packed together for the game (an artifact may hold 512 files)
for d in ("img", "port", "music", "pack"): os.makedirs(os.path.join(G, d), exist_ok=True)
for d in ("port", "vo", "sfx"): os.makedirs(os.path.join(E, d), exist_ok=True)
S = json.load(open(os.path.join(R, "design/script.json"))); S2 = json.load(open(os.path.join(R, "design/script_11_15.json")))
for k in ("voices", "game_lines"): S[k].update(S2[k])  # Chapters XI to XV: what is said in their games. Their story is in data2.js
picks = json.load(open(os.path.join(R, "assets/picks.json")))

def cp(src, dst):
    if not os.path.exists(dst) or os.path.getmtime(src) > os.path.getmtime(dst): shutil.copy(src, dst)

# scenes (single images)
scenes = ["title", "longbourn_ext", "longbourn_drawing", "longbourn_breakfast", "assembly", "assembly_carpet",
          "lucas_room", "lucas_party", "north_parlour2", "netherfield_drawing", "netherfield_window",
          "lawn_piece", "longbourn_dining", "mary_desk", "meadow",
          "ballroom_top", "cardroom", "desk_top", "chaise", "dollhouse",
          "assembly_wide", "baize_top", "kitchen_top", "mc_desk", "baize_plain", "kitchen_close",
          "g_spoon", "g_hand", "g_rooms", "g_seat", "g_place",
          "meryton", "phillips_party", "nf_ball", "library", "char_room", "grosvenor", "gracechurch", "hunsford", "phaeton",
          "g_eye", "g_glass", "g_sill", "g_aunt", "g_lane", "nd_street", "rl_glass", "st_room", "gr_corner", "lm_lane",
          "i_letter", "i_book", "i_fire", "i_shop", "i_compass", "i_riders", "i_watch", "i_mary", "i_jane", "i_ribbon", "i_jletter", "i_lamp", "i_anne", "i_parcel", "i_tied", "i_silk", "x_hens", "x_hens_b", "s_teabell", "k_drawer",
          "cr_candle", "cr_picture", "cr_sitter", "cr_cards", "cr_stick"]  # made by make_parlour_patches.py
# the Lower Meadows (made by make_runner.py)
scenes += ["run_" + n for n in ("eliz", "ground", "sky", "house", "rail", "rail2", "log", "log2", "arch", "bough", "sheep0", "sheep1", "sheep2", "sheepdry", "sheepup",
           "bush0", "bush1", "reeds0", "reeds1", "reedarm", "willow", "elm", "gent", "hat", "hand", "scare", "scaref", "shadow", "gateL", "gateR", "eye")]
# The Sash (made by make_sash.py)
scenes += ["sash_" + n for n in ("frame", "upper", "lower", "sky", "elm", "lawn", "darcy", "eliz", "root", "plate", "lever", "keeper", "handle", "close2", "prints", "mist")]
# the company, at five sizes (made by make_cast.py), and the kitchen, card-table and night-house props (made by make_props.py)
made = ["moon_room", "moon_sash", "sash_rootarm"] + ["cast_%d" % n for n in (36, 44, 52, 62, 80)] + [os.path.basename(f)[:-4] for g in ("so_", "lu_", "mm_", "hs_", "mc_", "mcp_", "tb_", "pr_", "nd_", "rl_", "st_", "gr_", "lm_") for f in sorted(glob.glob(os.path.join(G, "img", g + "*.png")))]
made = [m for m in made if m not in scenes and os.path.exists(os.path.join(G, "img", m + ".png"))]
for s in scenes:
    src = os.path.join(A, "art", s + ".png") if s != "longbourn_breakfast" else os.path.join(A, "style_anchor.png")
    red = os.path.join(A, "art", s + "_red.png")  # Mr. Wickham's coat (made by make_inserts.py)
    if os.path.exists(red): src = red
    cp(src, os.path.join(G, "img", s + ".png"))
# sprites: name -> raw file
sprites = {"eliz_seated": "eliz_seated_3", "lady_lucas": "lady_lucas_0", "charlotte_seated": "charlotte_seated_7",
           "chair_empty": "chair_empty_2", "chair_over": "chair_over_1", "teapot": "props_tea_0", "coffeepot": "props_tea_1",
           "creamjug": "props_tea_2", "sugarbowl": "props_tea_3",
           "candle": "candle_3",
           "s_harrington": "s_harrington_0", "s_partner": "s_partner_1", "s_sirw": "s_sirw_0", "s_darcy": "s_darcy_3",
           "s_bingley": "s_bingley_0", "s_footmen": "s_footmen_0", "s_mrslong": "s_mrslong_2", "s_bread": "s_bread_3", "s_stone": "s_stone_4",
           "t_curate": "t_curate_3", "t_officer": "t_officer_0", "t_attorney": "t_attorney_7", "t_squire": "t_squire_1"}
for i in range(8): sprites[f"dry{i}"] = f"meadow_dry_{i}"
# bonus games: the assembly crowd, the kitchen, the footstool
for i, v in enumerate([0, 1, 2, 5, 7, 9, 13, 15]): sprites[f"crowd_l{i}"] = f"crowd_lady_{v}"
for i, v in enumerate([0, 1, 3, 4, 5, 9, 11, 15]): sprites[f"crowd_g{i}"] = f"crowd_gent_{v}"
sprites.update({"crowd_l_jane": "crowd_lady_12", "s_footstool": "s_footstool_5", "s_tureen": "s_tureen_0",
                "s_fish": "s_fish_1", "s_dish": "s_dish_0", "s_cloche": "s_cloche_0", "lucas_bust": "lucas_bust_3"})
# the keepsakes, one from every game (tools/make_keeps.py)
for k in "teacoffee yesmama matchmaking tableau parlour meadow sash devotions needle reel sitting corner lamp everybody lucas soup ceremonies list".split(): sprites["k_" + k] = "keep_" + k
# Rule: a sprite never shows anything cut off at the edge of its own image (see tools/edge_clean.py).
# Separate pieces touching the edge are removed; a main object touching it is reported unless listed here.
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edge_clean import clean, extend_diagonal
EDGE_OK = {"t_curate", "t_officer", "t_attorney", "t_squire",        # head-and-shoulders, always drawn inside a frame
           "s_darcy", "s_partner", "charlotte_seated",               # only feet or hat touch: nothing missing
           "s_bread"}                                                # the arm is carried off the page: s_bread_arm
for k, v in sprites.items():
    src, dst = os.path.join(A, "art", v + ".png"), os.path.join(G, "img", k + ".png")
    if os.path.exists(dst) and os.path.getmtime(dst) > max(os.path.getmtime(src), os.path.getmtime(sys.modules["edge_clean"].__file__)): continue
    for n in clean(src, dst, k, allow_edge=k in EDGE_OK): print(n)
extend_diagonal(os.path.join(G, "img", "s_bread.png"), os.path.join(G, "img", "s_bread_arm.png"))
sprites["s_bread_arm"] = "s_bread"
# portraits + visemes
VIS = ("rest", "open", "round", "teeth", "smile")
ports = []
for key, idx in picks.items():
    ch = key[2:]; ports.append(ch)
    base = os.path.join(A, "art", f"{key}_{idx}.png"); row = [base]  # one strip a person: the portrait, then the five mouths
    for v in VIS:
        f = os.path.join(A, "art", f"v_{ch}_{v}.png"); row.append(f if os.path.exists(f) else base)
    im = Image.new("RGBA", (128 * len(row), 128))
    for n, f in enumerate(row): im.paste(Image.open(f).convert("RGBA").resize((128, 128), Image.NEAREST), (128 * n, 0))
    im.save(os.path.join(G, "port", f"{ch}.png"), optimize=True)
# audio
def enc(src, dst, args):
    if os.path.exists(dst) and os.path.getmtime(dst) > os.path.getmtime(src): return
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src] + args + [dst], check=True)
vo = {}; LIFT = {"g_run_after": 5, "g_run_after2": 8, "g_missbennet": 18, "g_ditch": 17}  # spoken softly, and it is raining
LIFT = {**json.load(open(os.path.join(R, "assets/vo_lift.json"))), **LIFT}  # lines that came out a good deal quieter than the rest
USED = os.path.join(E, "vo_lift_used.json"); was = json.load(open(USED)) if os.path.exists(USED) else {}  # a line whose lift has changed is made again
for f in sorted(glob.glob(os.path.join(A, "vo/*.json"))):
    j = json.load(open(f)); i = j["id"]
    if not os.path.exists(os.path.join(A, "vo", i + ".mp3")): continue
    if was.get(i) != LIFT.get(i) and os.path.exists(os.path.join(E, "vo", i + ".mp3")): os.remove(os.path.join(E, "vo", i + ".mp3"))
    enc(os.path.join(A, "vo", i + ".mp3"), os.path.join(E, "vo", i + ".mp3"), (["-af", f"volume={LIFT[i]}dB,alimiter=limit=0.9:level=false"] if i in LIFT else []) + ["-ac", "1", "-b:a", "64k"])
    said, aside = [], False  # what is in square brackets is for the actor, and is not one of the words
    for w in j["words"]:
        aside = aside or w[0].startswith("[")
        if not aside: said.append([w[0], round(w[1], 2), round(w[2], 2)])
        if "]" in w[0]: aside = False
    vo[i] = {"d": round(j["dur"], 2), "w": said}
json.dump(LIFT, open(USED, "w"))
music = [os.path.basename(f)[:-7] for f in glob.glob(os.path.join(A, "music/*_t1.mp3"))]
for m in music:
    enc(os.path.join(A, "music", m + "_t1.mp3"), os.path.join(G, "music", m + ".mp3"),
        ["-af", "loudnorm=I=-20:TP=-2", "-ac", "2", "-b:a", "96k"])
sfx = [os.path.basename(f)[:-4] for f in glob.glob(os.path.join(A, "sfx/*.wav"))]
for s in sfx:
    enc(os.path.join(A, "sfx", s + ".wav"), os.path.join(E, "sfx", s + ".mp3"), ["-ac", "1", "-b:a", "80k"])
scenes += made
# packs: the sound effects in one file, and what is said in the games in one file a game. where each lies: address -> [pack, first byte, length]
groups = {"sfx": [("sfx", s) for s in sorted(sfx)]}; pack = {}
heads = [i.split("_")[1] for i in vo if i.startswith("g_")]
for i in sorted(vo):
    if not i.startswith("g_"): groups.setdefault("st_" + i.split("_")[0], []).append(("vo", i)); continue  # the story: one file a scene
    if i.startswith("g_"): h = i.split("_")[1]; groups.setdefault("vo_" + (h if heads.count(h) > 2 else "misc"), []).append(("vo", i))
for g, items in groups.items():
    with open(os.path.join(G, "pack", g + ".mp3"), "wb") as out:
        for d, i in items:
            b = open(os.path.join(E, d, i + ".mp3"), "rb").read(); pack[f"assets/{d}/{i}.mp3"] = [g, out.tell(), len(b)]; out.write(b)
data = {"script": S, "vo": vo, "scenes": scenes, "sprites": list(sprites),
        "ports": ports, "music": sorted(music), "sfx": sorted(sfx), "vis": VIS, "pack": pack}
open(os.path.join(R, "game/js/data.js"), "w").write("window.DATA=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("vo", len(vo), "music", len(music), "sfx", len(sfx))
