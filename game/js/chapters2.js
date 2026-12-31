// chapters2.js: Chapters XI to XV, added to the story after flow.js. The words are in data2.js; here is where they are said, what is seen, and what is to be touched.
'use strict';
Object.assign(DATA.script.cuts, DATA2);
DATA.scenes.push('pem_water', 'pem_water2', 'mn_table', 'mn_hand', 'mn_fan', 'mn_slip', 'mn_window', 'mn_arm', 'mn_lake', 'mn_chair', 'pn_window', 'pl_hold', 'pl_thumb', 'se_town1', 'se_town2', 'se_road', 'se_shore', 'se_wave', 'sl_lady', 'sl_hand', 'sl_long', 'se_lamp', 'se_tea', 'se_rider', 'se_hat', 'se_ship', 'i_sea0', 'i_coach', 'i_yellow2', 'fi_rod', 'fi_trout', 'fi_trout2', 'fi_hat', 'fi_odd', 'fi_house', 'fi_shore', 'fi_bank', 'fi_gard', 'rosings_room', 'rosings_table', 'i_lake', 'i_slip', 'i_music_r', 'hunsford_e', 'hunsford_b', 'i_pane', 'i_pane2', 'i_pane3', 'lt_darcy', 'lt_plan', 'lt_back', 'lt_lydia', 'lb_evening', 'lb_hand', 'i_sea', 'i_yellow', 'i_fishes', 'pemberley', 'pem_hall', 'pem_door', 'pem_breakfast', 'i_bread', 'i_gallery', 'pem_music', 'i_music', 'i_fly', 'pw_shore', 'i_smile', 'i_smile2', 'k_manners', 'k_pane', 'k_plan', 'k_sea', 'k_fishing');
DATA.ports.push('ANNE', 'REYN', 'GEORG', 'GARD');
Object.assign(NAMES, { ANNE: 'Miss de Bourgh', REYN: 'Mrs. Reynolds', GEORG: 'Georgiana', GARD: 'Mr. Gardiner' });

// ---------- lines nobody has recorded yet: up for as long as they take to read ----------
{
  const quiet = {};
  for (const c of Object.values(DATA2)) for (const p of c) for (const l of p.lines) if (!DATA.vo[l[0]]) {
    const ws = l[2].split(' '), dur = l[2].length / 16.5 + .3, cost = ws.map(w => w.length + 1 + (/[.!?;]$/.test(w) ? 7 : /,$/.test(w) ? 3 : 0)), all = cost.reduce((a, b) => a + b, 0); let t = 0;
    DATA.vo[l[0]] = quiet[l[0]] = { d: dur, w: ws.map((w, i) => { const a = t, len = (w.length + 1) / all * dur * .9; t += cost[i] / all * dur * .9; return [w, a, a + len]; }) };
  }
  const say = AU.say, urls = cutAudioUrls, load = AU.preload, none = u => !!quiet[u.replace(/.*\/|\.mp3$/g, '')];
  AU.preload = us => load(us.filter(u => !none(u)));
  AU.say = id => { const q = quiet[id]; if (!q) return say(id); delete DATA.vo[id]; const h = say(id); DATA.vo[id] = q; h.dur = q.d; return h; }; // and no recording is asked for
  cutAudioUrls = id => urls(id).filter(u => !none(u));
}

// ---------- the rooms ----------
Object.assign(LOC, {
  rosings_room: 'The drawing-room at Rosings', rosings_table: 'The dining-room at Rosings', hs_grove: 'The grove, near the parsonage', hunsford_b: 'The parsonage, Hunsford', hunsford_e: 'The little back room, Hunsford',
  pemberley: 'Pemberley, Derbyshire', pem_hall: 'Pemberley: the great stairs', pem_door: 'Pemberley: the breakfast-room', i_gallery: 'Pemberley: the gallery', pem_water: 'By the water at Pemberley', pem_music: 'The music-room at Pemberley',
  i_sea: 'Brighton, by Lydia\u2019s account', i_rise: 'Brighton, by Lydia\u2019s account', i_yard: 'The yard of the inn', i_coach: 'Brighton, by Lydia\u2019s account', i_yellow2: '', i_yellow: 'Brighton, by Lydia\u2019s account', i_fishes: 'Brighton, by Lydia\u2019s account',
});
LOC.longbourn_evening = LOC.longbourn_drawing; LOC.lt_lydia = '';
Object.assign(SCN, {
  rosings_room: { motes: true, push: true }, rosings_table: { candle: true, push: true }, hs_grove: { mist: true }, hunsford_b: { motes: true }, pemberley: { mist: true }, pem_hall: { motes: true },
  pem_door: { candle: true }, pem_breakfast: { candle: true }, i_gallery: { candle: true }, pem_music: { candle: true }, i_music: { candle: true }, i_music_r: { candle: true }, i_sea: {}, i_rise: {}, i_yard: {}, i_coach: { push: true }, i_yellow: {}, i_yellow2: { push: true }, i_fishes: {},
  i_slip: {}, lt_darcy: { mist: true }, lt_plan: { mist: true }, lt_back: { mist: true }, lt_lydia: { motes: true }, longbourn_evening: { img: 'lb_evening' }, pem_water: {}, i_fly: {}, i_lake: {},
});
{ // what moves in them: the rooms these were made from move so, and two of them are the other way about
  const X = 215, turn = f => { const g = { ...f }, box = b => b.length === 4 ? [X - b[2], b[1], X - b[0], b[3]] : [X - b[0], ...b.slice(1)]; if (f.poly) g.poly = f.poly.map(([x, y]) => [X - x, y]); if (f.box) g.box = f.fx === 'sparks' ? [X - f.box[1], X - f.box[0], f.box[2], f.box[3]] : box(f.box); if (f.at) g.at = Array.isArray(f.at[0]) ? f.at.map(a => f.fx === 'flame' ? box(a) : [X - a[0], ...a.slice(1)]) : [X - f.at[0], ...f.at.slice(1)]; return g; };
  const still = f => !['fog', 'snow', 'bob'].includes(f.fx) && f !== HER_EYES;
  LIVE.rosings_room = LIVE.grosvenor.filter(still).map(turn); LIVE.pem_music = [{ fx: 'dust', poly: [[4, 60], [50, 60], [130, 340], [20, 350]], n: 30, col: [255, 250, 230], beam: .03 }];
  LIVE.hs_grove = [{ fx: 'sway', poly: [[0, 0], [124, 0], [124, 60], [100, 120], [60, 130], [0, 176]], amp: 1.5, sp: .9, up: .5 }, { fx: 'sway', poly: [[126, 0], [216, 0], [216, 160], [170, 150], [130, 90]], amp: 1.5, sp: 1, up: .5, ph: 1 }, { fx: 'sway', poly: [[188, 260], [216, 256], [216, 384], [188, 372]], amp: 1.2, sp: 1.2, ph: 2 },
    { fx: 'shade', poly: [[0, 300], [130, 250], [150, 300], [60, 384], [0, 384]], a: .26, sp: 5, on: (v, l) => l > 80 }];
  LIVE.lb_evening = [{ fx: 'flame', at: [[31, 100, 33, 104], [89, 100, 91, 104], [83, 168, 85, 173], [6, 181, 9, 189], [32, 220, 35, 227], [103, 240, 105, 246]] }, { fx: 'flame', fire: true, at: [[58, 162, 67, 181]] }, { fx: 'glow', at: [[62, 172, 44], [32, 103, 24], [90, 103, 24], [84, 172, 26], [8, 186, 26], [33, 224, 26], [104, 244, 30]], a: .24 }, { fx: 'sparks', box: [59, 74, 176, 16], n: 4 }];
  LIVE.lt_darcy = [{ fx: 'leaves', n: 5 }, { fx: 'sway', poly: [[170, 268], [216, 262], [216, 300], [150, 296]], amp: 1.2, sp: 1.2 }]; LIVE.lt_plan = LIVE.lt_back = [{ fx: 'sway', poly: [[0, 0], [70, 0], [60, 34], [12, 34], [12, 120], [0, 130]], amp: 1.2, sp: 1.1 }, { fx: 'sway', poly: [[152, 0], [216, 0], [216, 130], [204, 120], [204, 34], [158, 34]], amp: 1.2, sp: 1.2, ph: 1 }];
  LIVE.lt_lydia = [{ fx: 'dust', poly: [[20, 0], [120, 0], [216, 240], [80, 260]], n: 20, col: [255, 252, 236] }, { fx: 'glint', box: [70, 150, 130, 215], n: 7, lum: 190 }];
  LIVE.hunsford_b = [{ fx: 'dust', poly: [[10, 60], [66, 50], [170, 270], [180, 384], [40, 384], [8, 200]], n: 42, beam: .1 }, { fx: 'glint', box: [6, 216, 110, 304], n: 6, lum: 170 }];
  LIVE.pemberley = [{ fx: 'sway', poly: [[0, 0], [62, 0], [62, 70], [30, 110], [0, 140]], amp: 1.3, sp: .9, up: .5 }, { fx: 'sway', poly: [[104, 0], [216, 0], [216, 176], [170, 150], [106, 90]], amp: 1.5, sp: 1, up: .5, ph: 1 }, { fx: 'birds', y: [92, 112], every: 17, takes: 12, n: 5, col: [84, 92, 88], on: (v, l) => l > 170, ph: .8 },
    { fx: 'glint', box: [20, 190, 200, 246], n: 9, lum: 110 }, { fx: 'shade', poly: [[0, 262], [216, 262], [216, 384], [0, 384]], a: .3, sp: 5, on: (v, l) => l > 90 }];
  LIVE.pem_hall = [{ fx: 'dust', poly: [[78, 84], [138, 84], [182, 340], [34, 340]], n: 40, col: [255, 246, 220], beam: .04 }]; LIVE.pem_breakfast = [{ fx: 'dust', poly: [[44, 60], [72, 60], [140, 310], [50, 310]], n: 24, col: [255, 240, 190], beam: .04 }];
  LIVE.i_gallery = [{ fx: 'dust', poly: [[0, 170], [22, 170], [150, 350], [20, 360]], n: 22, col: [255, 236, 200], beam: .04 }]; LIVE.i_bread = [{ fx: 'dust', poly: [[10, 40], [44, 40], [120, 210], [40, 240]], n: 20, col: [255, 244, 210] }];
  LIVE.i_music = [{ fx: 'dust', poly: [[4, 60], [50, 60], [130, 340], [20, 350]], n: 30, col: [255, 250, 230], beam: .03 }]; LIVE.i_music_r = [{ fx: 'glow', at: [[80, 40, 44], [172, 77, 26], [130, 110, 24], [10, 112, 28], [13, 280, 34], [174, 172, 34]], a: .24 }];
  LIVE.i_smile = [{ fx: 'glow', at: [[52, 166, 30], [74, 164, 26], [146, 204, 34], [168, 90, 30]], a: .28 }]; LIVE.i_smile2 = [{ fx: 'dust', poly: [[6, 60], [46, 60], [120, 330], [20, 350]], n: 26, col: [255, 248, 224], beam: .03 }]; LIVE.hunsford_e = [{ fx: 'glow', at: [[50, 146, 60]], a: .3 }, { fx: 'moth', at: [50, 140, 11] }];
  // the sea, on end: it is never quite still, and the light goes about in it. The fish at the assembly had not all been taken out by supper
  const WATER = (v, l) => (v >> 8 & 255) > (v >> 16 & 255) + 12, tide = (poly, amp = 1.5) => [{ fx: 'sway', poly, amp, sp: .5, kx: .02, ky: .05, on: WATER }, { fx: 'shade', poly, a: .16, sp: 5, on: WATER }];
  LIVE.i_sea = [...tide([[0, 46], [216, 46], [216, 214], [0, 214]]), { fx: 'birds', y: [10, 34], every: 11, takes: 9, n: 4, col: [250, 250, 250], on: (v, l) => l > 120, ph: .4 }, { fx: 'bob', at: [[20, 312, 50, 364, 0], [66, 308, 72, 344, .4], [184, 322, 208, 376, .5], [140, 326, 164, 378, .2]], sp: .35 }];
  LIVE.i_coach = [...tide([[60, 36], [172, 36], [150, 150], [70, 150]]), { fx: 'bob', at: [[92, 214, 138, 272, 0], [97, 250, 113, 326, .25], [122, 250, 140, 326, .6]], sp: 3.2 }, { fx: 'glint', box: [36, 300, 190, 366], n: 8, lum: 150 }, { fx: 'drip', at: [[54, 74, 250, 0], [168, 96, 260, 1.7], [40, 200, 300, 3]], every: 4.4, col: [220, 238, 236] }];
  LIVE.i_yellow = [...tide([[104, 20], [216, 20], [216, 110], [150, 150], [104, 120]]), { fx: 'glow', at: [[71, 150, 26]], a: .3 }, { fx: 'glint', box: [36, 330, 110, 366], n: 5, lum: 120 }, { fx: 'drip', at: [[118, 160, 270, 0], [196, 150, 270, 2.1], [18, 116, 280, 3.3]], every: 5, col: [210, 232, 226] }];
  LIVE.i_yellow2 = [...tide([[104, 20], [216, 20], [216, 110], [150, 150], [104, 120]]), { fx: 'glow', at: [[71, 80, 30], [71, 150, 30], [50, 236, 26], [78, 262, 34]], a: .3 }, { fx: 'glint', box: [36, 330, 110, 366], n: 5, lum: 120 }];
  LIVE.i_fishes = [{ fx: 'glow', at: [[69, 34, 60], [122, 60, 24]], a: .22 }, { fx: 'bob', at: [[60, 190, 104, 292, 0], [22, 184, 44, 304, .5], [116, 194, 146, 292, .5], [148, 184, 176, 300, 0]], sp: 1.1 }, { fx: 'sway', poly: [[84, 296], [116, 294], [120, 334], [80, 332]], amp: 1.6, sp: 3 }, { fx: 'sway', poly: [[116, 312], [146, 310], [148, 350], [112, 350]], amp: 1.6, sp: 3.4, ph: 1 }, { fx: 'glint', box: [10, 180, 206, 376], n: 14, lum: 150 }, { fx: 'drip', at: [[38, 72, 300, 0], [88, 70, 280, 1.4], [140, 24, 230, 2.6]], every: 4, col: [214, 232, 232] }];
}

// ---------- two scenes that are not one painting ----------
let SHORE = -1, LAKE = -1; // seconds since he took off his hat; since she curtseyed
{
  const scene = drawScene;
  drawScene = (name, t, o = {}) => { if (name === 'pem_water') byTheWater(o.at === undefined ? t : o.at); else if (name === 'i_yard') Yard.story(o.at === undefined ? t : o.at, o.lt === undefined ? 9 : o.lt); else if (name === 'i_rise') rise(o.lt === undefined ? 0 : o.lt, o.at === undefined ? t : o.at, scene, t, o); else { scene(name, t, o); if (name === 'i_fly') fly(o.lt === undefined ? 0 : o.lt); } };
  // An ordinary morning; and then it gets up. The water at the shore draws off, the whole of the rest goes up on end with the ship upon the top of it, and there are the houses
  const word = (id, w) => { const v = DATA.vo[id], q = v && v.w.find(x => x[0].toLowerCase().startsWith(w)); return q ? q[1] : 0; };
  function rise(lt, at, scene, t, o) {
    const up = word('c14a_13', 'up') || 1.5, far = word('c14a_13', 'coach') || 8, k = ease(clamp((lt - up) / 2.6, 0, 1)), u = clamp((lt - far + .35) / .5, 0, 1);
    if (u >= 1) return scene('i_coach', t, o); const a = IMG.i_sea0, b = Live.get('i_sea', at); if (!a || !b) return; CAM.x = CAM.y = 0; CAM.z = 1;
    if (k >= 1) ctx.drawImage(b, 0, 0, W, H); else {
      const top = lerp(192, 46, k), foot = lerp(284, 192, clamp(k * 2.2, 0, 1)), dry = clamp(k * 1.5 - .25, 0, 1); ctx.drawImage(a, 0, 0, W, H);
      for (let r = 194; r < 284; r += 2) ctx.drawImage(a, 0, r, W, 2, Math.sin(r * .3 + at * 1.8) * (.6 + (r - 194) / 60) - 2, r, W + 4, 2.4);
      if (k > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 190, W, H); ctx.clip(); ctx.globalAlpha = dry; ctx.drawImage(b, 0, 0, W, H); ctx.restore(); // what it leaves
        ctx.save(); ctx.beginPath(); ctx.rect(0, top - 40, W, 222 - top + 40); ctx.clip(); const h = 222 - top; ctx.drawImage(b, 0, 46, W, 176, 0, top, W, h); ctx.restore();
        for (let x = 0; x < W; x += 3) { const n = Math.abs(Math.sin(x * 12.9898) * 43758.5) % 1, w = Math.sin(k * Math.PI); rect(x, top - 3 - n * 8 * w - Math.sin(at * 9 + x) * 1.4, 3.2, 5 + n * 10 * w, '#f6fdfb', .94); rect(x, top + 8 + ((at * (60 + n * 80) + n * 200) % Math.max(20, h)), 1.6, 8 + n * 26, '#eefaf6', .55 * w); if (k < .5) rect(x, foot - n * 5, 3.2, 3 + n * 5, '#f6fdfb', .8 * (1 - k * 2)); } const m = IMG.se_ship; if (m) turned(m, 107, top + 1, { ay: 1, rot: Math.sin(at * 5) * .12 * Math.sin(k * Math.PI) }); }
    }
    if (u > 0) { ctx.save(); ctx.globalAlpha = u; scene('i_coach', t, o); ctx.restore(); }
  }
  // Uncle, aunt, and somebody between them; and in the water uncle, aunt, the little dog, and nobody between them. When he takes off his
  // hat, it is the shore in the water that moves: it draws off a little way, and swings, and does not quite come back to where it was
  function byTheWater(t) {
    CAM.x = CAM.y = 0; CAM.z = 1; const s = SHORE, on = s >= 0, a = IMG.pem_water, b = IMG.pem_water2, k = on ? ease(clamp((s - .7) / 1.7, 0, 1)) : 0, swing = on && s > .7 ? Math.sin((s - .7) * 5) * Math.exp(-(s - .7) * .8) * 9 : 0, TOP = 212; SHORE = -1; if (!a) return;
    ctx.drawImage(a, 0, 0); if (on && b) { ctx.save(); ctx.globalAlpha = clamp(s * 5, 0, 1); ctx.drawImage(b, 0, 0, W, TOP, 0, 0, W, TOP); ctx.restore(); }
    for (let y = TOP; y < H; y++) { const d = (y - TOP) / (H - TOP), q = clamp(y - k * 13 * clamp(d * 5, 0, 1) - swing * .4 * d, TOP, H - 1), x = Math.sin(y * .34 - t * 1.9) * (.3 + d * 1.5) * (1 + k * .5) + Math.sin(y * .09 + t * .8) * d + (swing + k * 7) * clamp(d * 4, 0, 1); ctx.drawImage(a, 0, Math.floor(q), W, 1, Math.min(0, x - 11), y, W + 22, 1); }
    if (k) softly(106, 268, 30, 66, '12,28,28', .42 * k); // where he should be
    if (on) for (const r of [s - .5, s - 1.1]) if (r > 0 && r < 3) { ctx.save(); ctx.globalAlpha = (1 - r / 3) * .5; ctx.strokeStyle = '#dfe8e0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(106, 226, 8 + r * 40, 2 + r * 9, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  }
  function fly(lt) { // up the glass, stopping now and then, as they do
    const u = Math.floor(lt * 1.1), go_ = clamp(lt * 1.1 - u, 0, .4) / .4, y = 246 - (u + go_) * 13, x = 128 + Math.sin(u * 2.3) * 5 + (go_ < 1 ? Math.round(TIME * 20) % 2 * .4 : 0); if (y < 60) return;
    ctx.save(); ctx.translate(CAM.x + x * CAM.z, CAM.y + y * CAM.z); rect(-1.5, -2.5, 3, 5, '#17130f'); rect(-1, -4, 2, 1.5, '#3a1d16'); rect(-3, -1, 1.5, 4, '#5d625c', .8); rect(1.5, -1, 1.5, 4, '#5d625c', .8); for (const [a, b] of [[-3, -3], [2.4, -3], [-3.4, 0], [2.8, 0], [-3, 3], [2.4, 3]]) rect(a, b, .8, .8, '#17130f'); ctx.restore();
  }
}

// ---------- how each line is staged ----------
{
  const of = {}; for (const c of Object.values(DATA2)) for (const p of c) for (const l of p.lines) of[l[0]] = l;
  const at = (s, w, v = .7, r) => ({ s, at: w, v, r }), stage = (id, ex) => Object.assign(of[id][4], ex), run = (c, a, b, ex) => { for (let i = a; i <= b; i++) stage(c + '_' + String(i).padStart(2, '0'), ex); };
  stage('c11a_08', { fx: [at('clink', 'long', .4, 1.4)] }); stage('c11a_09', { fx: [at('clink', 'handed', .6), at('clink', 'pass', .5, 1.1), at('clink', 'hand', .35, 1.2), at('clink', 'sooner', .2, 1.35)], dark: .12 });
  stage('c11a_10', { pic: 'i_slip', fx: [at('clink', 'salt', .8, .8), at('page', 'slip', .5)] }); stage('c11a_11', { pic: 'i_slip' }); stage('c11a_12', { fx: [at('rustle', 'folded', .6), at('rustle', 'glove', .4, 1.3)] });
  run('c11b', 2, 6, { pic: 'i_music_r' }); stage('c11b_04', { mus: 'none', fx: [{ ...at('piano_ill', 'ill', 1.25), wait: .55, own: 1 }], linger: 4.6 }); /* the tune stops, and is not begun again till he has smiled: she is to be heard */ stage('c11b_07', { pic: 'i_smile', mus: 'moon' }); stage('c11b_08', { pic: 'i_music_r', mus: 'none' });
  stage('c11b_11', { dark: .2 });
  stage('c12a_01', { fx: [at('clink', 'bell', .6, 1.7)] }); stage('c12a_02', { fx: [at('creakstep', 'entrance', .6)] }); stage('c12a_03', { fx: [at('chairscrape', 'sat', .4), at('creakstep', 'walking', .5), at('creakstep', 'towards', .6, .9)] });
  stage('c12a_05', { pic: 'i_pane', fx: [at('drycrack', 'star', .9)] }); run('c12a', 6, 9, { mus: undefined }); stage('c12a_08', { fx: [at('drycrack', 'distinction', .35, 1.3)] });
  run('c12q', 1, 4, {}); stage('c12q_05', { pic: 'i_pane2', fx: 'crack' }); run('c12q', 6, 13, { pic: 'i_pane2' }); stage('c12q_10', { fx: [at('drycrack', 'contempt', .7)] }); stage('c12q_12', { fx: [at('creakstep', 'aside', .7)] });
  stage('c12b_01', { pic: 'i_pane3', fx: [at('shatter', 'fell', .45), { ...at('shatter', 'fell', .3, .86), wait: .16 }] }); stage('c12b_02', { fx: [at('creakstep', 'left', .6, .9)] });
  stage('c13a_01', { fx: [at('page', 'letter', .6)] }); stage('c13a_02', { pic: 'lt_darcy', fx: [at('page', 'sheets', .6)] }); stage('c13a_03', { pic: 'lt_plan', fx: [at('rustle', 'plan', .5)] }); stage('c13a_04', { pic: 'lt_darcy', fx: [at('page', 'beginning', .7)] });
  run('c13a', 5, 8, { pic: 'lt_darcy' }); run('c13a', 10, 16, { pic: 'lt_darcy' }); stage('c13a_12', { dark: .28, mus: 'tension' }); stage('c13a_13', { mus: 'moon' }); stage('c13a_10', { fx: [at('page', 'Wickham', .5)] });
  stage('c13a_17', { pic: 'lt_plan', fx: [at('deep', 'down', .8)], dark: .15 });
  run('c13b', 1, 3, { pic: 'lt_plan' }); stage('c13b_01', { fx: [at('plop', 'wet', .6, .8)] }); run('c13b', 4, 6, { pic: 'lt_darcy' }); stage('c13b_03', { fx: [at('rumble', 'asleep', .35)], dark: .2 }); stage('c13b_07', { pic: 'lt_back', fx: [at('page', 'turned', .7)] }); stage('c13b_08', { mus: 'moon' });
  stage('c13a_07', { pic: 'nf_ball', dark: .22 }); stage('c13b_09', { pic: 'phillips_party', dark: .22 }); stage('c13b_10', { pic: 'lucas_party', dark: .22 }); // what she remembers
  stage('c14a_11', { fx: [at('creakstep', 'away', .5)] }); stage('c14a_12', { pic: 'lt_lydia', fx: [at('page', 'letters', .6)] }); stage('c14a_13', { pic: 'i_rise', fx: [at('rumble', 'up', .8), at('splash2', 'up', .6, .6), { ...at('grand', 'up', .35, .7), wait: .5 }, at('stamp', 'coach', .4, 1.3), { ...at('stamp', 'coach', .4, 1.4), wait: .5 }], mus: 'moon' });
  stage('c14a_13B', { pic: 'i_sea', mus: 'moon' }); stage('c14a_13D', { linger: .6 });
  stage('c14b_01', { pic: 'i_yellow' }); stage('c14b_02', { pic: 'i_yellow2', fx: [at('creakstep', 'lived', .4, .7)] }); stage('c14b_01', { mus: 'moon' }); stage('c14b_03', { pic: 'i_fishes', mus: 'assembly', fx: [at('plop', 'fish', .5)] }); stage('c14b_04', { mus: 'longbourn' });
  stage('c15a_07', { fx: [at('dog', 'dogs', .4)] });
  stage('c15a_13', { pic: 'pem_breakfast', fx: [at('clink', 'tea-tray', .5), at('doorshut', 'shut', .8)] }); stage('c15a_17', { pic: 'i_bread', near: [216, 0, 1.24], fx: [at('creakstep', 'passage', .4), at('clink', 'bread', .5, 1.3)] }); stage('c15a_18', { bg: 'i_gallery', mus: 'moon' });
  stage('c15a_23', { fx: [at('rumble', 'whole', .45), at('deep', 'moved', .4)] }); stage('c15b_02', { pic: 'i_music' }); run('c15b', 3, 6, { pic: 'i_music' }); stage('c15b_07', { pic: 'i_smile2', near: [150, 134, 1.8], fx: [at('laugh', 'laughed', .3)] }); stage('c15b_08', { pic: 'i_fly', mus: 'none' });
  for (const id of ['c13a_09', 'c14b_04', 'c15a_18']) of[id][4].bare = true; // whoever was speaking is not in the room
  { const p = DATA2.c13b[0], n = p.lines.findIndex(l => l[0] === 'c13b_08'); DATA2.c13b.push({ ...p, mus: 'moon', cast: ['ELIZ'], lines: p.lines.splice(n) }); } // the letter is finished
  const pan = (id, bg) => { for (const p of Object.values(DATA2).flat()) if (p.lines[0][0] === id) p.bg = bg; }; pan('c12b_01', 'hunsford_b'); pan('c12a_01', 'hunsford_e'); pan('c15a_13', 'pem_door'); pan('c14a_01', 'longbourn_evening');
  for (const p of Object.values(DATA2).flat()) { if (p.amb === 'birds') p.amb = 'none'; for (const l of p.lines) if (l[4].mus === undefined) delete l[4].mus; }
}

// ---------- the small things to be touched ----------
Object.assign(TOUCH, {
  c11a_04: { say: 'Curtsey to the lake', pic: 'i_lake', at: [108, 236], r: 80, dur: 3, fx: [['curtsey', 0, .8], ['hush', 1, .5, .8], ['plop', 1.7, .5, .7]], // it was brought up properly
    draw(t) { if (t < .9) return; const c = cutout('lake', 'i_lake', [53, 197, 112, 130], (r, g, b, x, y) => y > 220 && (y < 259 || y > 264) && Math.abs(x - 108) > 3); if (!c) return; const u = clamp((t - .9) / 1.7, 0, 1), d = Math.sin(u * Math.PI) * 6; ctx.save(); ctx.beginPath(); for (const [x, y, w, h] of [[53, 220, 52, 38], [111, 220, 52, 38], [53, 266, 52, 58], [111, 266, 52, 58]]) ctx.rect(x, y, w, h); ctx.clip(); rect(50, 218, 118, d + 2, '#66705c'); ctx.drawImage(c, 53, 197 + d); ctx.restore(); } },
  c11b_08: { say: 'Play the bar again', at: [174, 236], r: 54, dur: 3, push: 1.5, fx: [['piano_ill2', 0, 1.25]] },
  c12a_05: { say: 'Touch the star', at: [134, 82], r: 44, dur: 1.4, push: 1.8, fx: [['drycrack', .1, .8, 1.2]], draw(t) { if (t < .1) return; const n = Math.min(1, (t - .1) * 7); ctx.save(); ctx.strokeStyle = '#ecf6fa'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(134, 82); [[131, 88], [134, 94], [130, 101]].forEach(([x, y], i) => { if (n > i / 3) ctx.lineTo(x, y); }); ctx.stroke(); ctx.restore(); } },
  c13a_07: { say: 'Turn the page', pic: 'lt_darcy', at: [142, 150], tip: [10, 16], r: 80, dur: 1, fx: [['page', 0, .9]], draw: leafOver },
  c13a_16: { say: 'Unfold it', at: [108, 150], tip: [10, 16], r: 80, dur: 1.5, fx: [['rustle', 0, .8], ['rustle', .4, .6, .8]], draw(t) { if (t < 0) return; ctx.save(); ctx.globalAlpha = ease(clamp(t / .8, 0, 1)); ctx.drawImage(IMG.lt_plan, 0, 0); ctx.restore(); } }, // she has sat down to it
  c13b_07: { say: 'Feel for the stairs', at: [108, 134], r: 80, dur: 2.6, push: 1.7, fx: [0, .35, .7, 1.05, 1.4].map((t, i) => ['bootstep', t + .1, .5 - i * .08, .9 - i * .07]), // one, and one, and one, going down
    draw(t) { if (t < 0) return; for (let i = 0; i < 5; i++) { const a = clamp((t - .1 - i * .35) * 5, 0, 1); if (!a) continue; const x = 88 + i * 5, y = 110 + i * 10, w = 38 - i * 4; ctx.save(); ctx.translate(x, y); ctx.transform(1, -.23, .3, 1, 0, 0); rect(0, 0, w, 1.2, '#fff8e4', a); rect(0, 1.2, w, 3, '#a8916e', a * .5); ctx.restore(); } } },
  c14a_05: { say: 'Embrace Jane', face: 'JANE', vis: 'smile', dur: 1.6, fx: [['rustle', 0, .5]] },
  c14a_11: { say: 'Take his hand', at: [122, 176], tip: [-6, 6], r: 60, dur: 2.6, fx: [['creakstep', .5, .5], ['creakstep', 1.3, .4, .9]], // it is a little too far off, and she is going
    draw(t) { const im = IMG.lb_hand; if (!im) return; const a = t < 0 ? 1 : 1 - .24 * ease(clamp((t - .3) / 2, 0, 1)), k = t < 0 ? 0 : ease(clamp((t - .3) / 2, 0, 1)); ctx.save(); ctx.translate(lerp(108, 158, k), lerp(146, 160, k)); ctx.scale(a, a); ctx.drawImage(im, 0, 0); ctx.restore(); } },
  c15a_04: { say: 'Count the three windows', at: [137, 150], r: 46, dur: 3, push: 3.2, fx: [['candle', .8, .5], ['candle', 1.3, .5, 1.1], ['candle', 1.8, .5, .92]], draw(t) { [129, 140, 146].forEach((x, i) => { const a = clamp((t - .8 - i * .5) * 5, 0, 1); if (a > 0) { rect(x, 151, 2, 5, '#ffd98a', a); glowAt(x + 1, 153.5, 7, .4 * a); } }); /* the glass of three windows on the first floor of the painting */ } },
  c15a_12: { say: 'Open the door', pic: 'pem_door', at: [54, 220], tip: [2, 4], r: 60, dur: 1.5, fx: [['creakstep', 0, .6], ['doorshut', .06, .25, 1.6]], // the leaf goes in, and there is a room
    draw(t) { if (t < 0) return; const k = ease(clamp(t / .8, 0, 1)), im = IMG.pem_door, b = IMG.pem_breakfast, x0 = 44, y0 = 38, w = 127, h = 316, lw = w * (1 - k); ctx.save(); ctx.globalAlpha = clamp(t * 6, 0, 1); ctx.drawImage(b, 0, 0); ctx.restore(); if (k < .98) { ctx.drawImage(im, x0, y0, w, h, x0 + w - lw, y0, lw, h); rect(x0 + w - lw, y0, lw, h, '#000', .3 * k); } } },
  c15a_22: { say: 'Watch him take off his hat', at: [110, 112], tip: [4, 6], r: 60, dur: 2.4, stays: true, fx: [['curtsey', .1, .5], ['plop', .5, .4, .7]], draw(t) { SHORE = t; } },
  c15b_06: { say: 'Turn the page for Georgiana', at: [118, 200], r: 44, dur: 1.3, fx: [['page', 0, .9]], draw(t) { if (t < 0 || t > .62) return; const im = IMG.i_music, th = ease(clamp(t / .55, 0, 1)) * Math.PI, c = Math.cos(th), s = Math.sin(th); if (!im) return; ctx.save(); ctx.translate(121, 188); ctx.transform(c, -s * .5 + (1 - Math.abs(c)) * .1, 0, 1, 0, 0); ctx.drawImage(im, 121, 189, 15, 26, 0, 1, 15, 26); rect(0, 1, 15, 26, c < 0 ? '#e8dcc0' : '#fff', c < 0 ? .5 : .08); ctx.restore(); } },
});
function leafOver(t) { // the right-hand leaf lifts at the fold and goes over on to the left; the one under it is as closely written
  if (t < 0 || t > .9) return;
  const within = (x, y, e) => { let c = false; for (let i = 0, j = e.length - 1; i < e.length; j = i++) if ((e[i][1] > y) !== (e[j][1] > y) && x < (e[j][0] - e[i][0]) * (y - e[i][1]) / (e[j][1] - e[i][1]) + e[i][0]) c = !c; return c; };
  // a leaf is the whole of its side, written on under the thumb as well; the thumb stays where it is, over it
  const side = (key, box, all, seen) => { const bare = (r, b, x, y) => within(x, y, seen) && !((key === 'R' ? x > 148 && y > 134 : x < 68 && y > 170) && (r - b > 44 || r < 95)); return [cutout('leaf' + key, 'lt_darcy', box, (r, g, b, x, y) => within(x, y, all) && (bare(r, b, x, y) || (y % 5 < 1 && (x * 7 + y * 3) % 5 > 1 ? [146, 124, 106] : [236, 228, 210]))), cutout('thumb' + key, 'lt_darcy', box, (r, g, b, x, y) => within(x, y, all) && !bare(r, b, x, y))]; };
  const [right, thumbR] = side('R', [100, 56, 84, 196], [[103, 71], [169, 59], [181, 245], [120, 251]], [[103, 71], [169, 59], [175, 138], [163, 142], [157, 150], [160, 160], [171, 180], [178, 205], [181, 245], [120, 251]]), [left, thumbL] = side('L', [30, 68, 92, 196], [[34, 72], [103, 71], [120, 251], [52, 259]], [[34, 72], [103, 71], [120, 251], [52, 259], [54, 232], [58, 205], [64, 190], [62, 176], [53, 178], [42, 186]]); if (!right || !left) return;
  const c = Math.cos(ease(t / .9) * Math.PI), s = Math.abs(c), over = c < 0, m = 12 / 166, lift = (1 - s) * (over ? .22 : -.22); // x is squeezed towards the fold, which leans; the free edge rises
  ctx.save(); ctx.transform(s, lift, (1 - s) * m, 1, (1 - s) * (103 - 71 * m), -lift * 110); if (over) ctx.drawImage(left, 30, 68); else ctx.drawImage(right, 100, 56);
  ctx.restore(); ctx.drawImage(thumbR, 100, 56); ctx.drawImage(thumbL, 30, 68);
}

// ---------- the drawer ----------
{
  if (Keep.n('list')) STORE.setItem('tnso_list', '1'); const list = KEEPS.list; delete KEEPS.list;
  Object.assign(KEEPS, {
    manners: ['A Slip of Paper', 'Folded twice. Anne asked her not to read it.', 'She has not read it. It has been folded a third time.'],
    pane: ['A Splinter of Glass', 'From the parsonage window. It was in her sleeve.', 'It still has a little of that evening in it.'],
    plan: ['A Small Key', 'It is only drawn, on the corner of the third sheet.', 'The ink has worn away where one would hold it.'],
    sea: ['A House-Bell', 'Kitty had it from Lydia, who had it from the yellow house.', 'It has been answered.'],
    fishing: ['A Hat', 'Mr. Gardiner caught it. It was returned to nobody.', 'It is still wet. It was put away in June.'],
    list,
  });
  KEEP_IDS.splice(KEEP_IDS.indexOf('list'), 0, 'manners', 'pane', 'plan', 'sea', 'fishing'); KEEP_GAMES.push('manners', 'pane', 'plan', 'sea', 'fishing'); layKeeps();
}

// ---------- the order of it ----------
const VOL2 = 'Volume the Second';
CHAPTERS.push(
  { n: 'Chapter the Eleventh', title: 'Two Hundred Feet', line: 'In which Elizabeth passes the salt.', vol: VOL2 },
  { n: 'Chapter the Twelfth', title: 'Come Away from the Glass', line: 'In which Mr. Darcy explains himself.', vol: VOL2 },
  { n: 'Chapter the Thirteenth', title: 'The Plan of Pemberley', line: 'In which there is a third sheet.', vol: VOL2 },
  { n: 'Chapter the Fourteenth', title: 'Kitty Was Not There', line: 'In which Lydia writes from Brighton.', vol: VOL2 },
  { n: 'Chapter the Fifteenth', title: 'The Old Family', line: 'In which the family is away.', vol: VOL2 });
ROMAN.push('XI', 'XII', 'XIII', 'XIV', 'XV');
FLOW.splice(FLOW.length - 1, 0,
  { card: 10 }, { cut: 'c11a' }, { game: 'manners' }, { cut: 'c11b' },
  { card: 11 }, { cut: 'c12a' }, { game: 'pane' }, { cut: 'c12q', only: () => !SAID }, { cut: 'c12b' },
  { card: 12 }, { cut: 'c13a' }, { game: 'plan' }, { cut: 'c13b' },
  { card: 13 }, { cut: 'c14a' }, { game: 'sea' }, { cut: 'c14b' },
  { card: 14 }, { cut: 'c15a' }, { game: 'fishing' }, { cut: 'c15b' });
GAME_LIST.splice(GAME_LIST.indexOf(null), 0, ['manners', 'XI', 'Manners at Rosings'], ['pane', 'XII', 'The Pane'], ['plan', 'XIII', 'The Third Sheet'], ['sea', 'XIV', 'The Sea Stood Up'], ['fishing', 'XV', 'Mr. Gardiner Goes Fishing']);
GAME_IDS.length = 0; GAME_IDS.push(...GAME_LIST.filter(Boolean).map(g => g[0])); { const v = GAME_LIST.findIndex(g => g && g[1] === 'VI'), x = GAME_LIST.findIndex(g => g && g[1] === 'XI'); GAMES_PER.splice(0, 9, GAME_LIST.slice(0, v), GAME_LIST.slice(v, x), GAME_LIST.slice(x)); }
// somebody who had come to the end when the end was Chapter X goes on from there
if (!STORE.getItem('tnso_save') && STORE.getItem('tnso_max') === '9') { SAVE.max = 10; SAVE.put(cardStep(10)); }
else if (STORE.getItem('tnso_max') === '9' && BEST.get('lamp')) SAVE.max = 10; // or had come to the end, and begun again
let SAID = false; // the quarrel was heard through in the game; if the game was skipped, it is a scene
{
  const step = stepMode; stepMode = (i, from) => { const s = FLOW[i]; if (s.only && !from && !s.only()) return stepMode(i + 1); if (s.game === 'pane') SAID = false; return step(i, from); };
  const pane = GAMES.pane; GAMES.pane = onWin => pane(() => { SAID = window.__G.result !== null; onWin(); });
}
