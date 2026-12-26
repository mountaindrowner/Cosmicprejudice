// chapters2.js: Chapters XI to XV, added to the story after flow.js. The words are in data2.js; here is where they are said, what is seen, and what is to be touched.
'use strict';
Object.assign(DATA.script.cuts, DATA2);
DATA.scenes.push('mn_table', 'mn_hand', 'mn_fan', 'mn_slip', 'mn_window', 'mn_arm', 'mn_lake', 'pn_window', 'pl_hold', 'pl_thumb', 'se_street', 'se_wall', 'se_house', 'fi_rod', 'fi_trout', 'fi_trout2', 'fi_hat', 'fi_odd', 'fi_house', 'fi_shore', 'fi_bank', 'fi_gard', 'rosings_room', 'rosings_table', 'i_lake', 'i_slip', 'i_music_r', 'hunsford_e', 'hunsford_b', 'i_pane', 'i_pane2', 'i_pane3', 'i_dletter', 'i_plan', 'i_back', 'lb_hand', 'i_sea', 'i_yellow', 'i_fishes', 'pemberley', 'pem_hall', 'pem_door', 'pem_breakfast', 'i_bread', 'i_gallery', 'pem_music', 'i_music', 'i_fly', 'pw_uncle', 'pw_aunt', 'pw_darcy', 'pw_hat', 'pw_shore', 'i_smile', 'i_smile2', 'k_manners', 'k_pane', 'k_plan', 'k_sea', 'k_fishing');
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
  i_sea: 'Brighton, by Lydia\u2019s account', i_yellow: 'Brighton, by Lydia\u2019s account', i_fishes: 'Brighton, by Lydia\u2019s account',
});
Object.assign(SCN, {
  rosings_room: { motes: true, push: true }, rosings_table: { candle: true, push: true }, hs_grove: { mist: true }, hunsford_b: { motes: true }, pemberley: { mist: true }, pem_hall: { motes: true },
  pem_door: { candle: true }, pem_breakfast: { candle: true }, i_gallery: { candle: true }, pem_music: { candle: true }, i_music: { candle: true }, i_music_r: { candle: true }, i_sea: { up: 20 }, i_yellow: { up: 20 },
  i_slip: {}, i_dletter: { mist: true }, i_plan: { mist: true }, i_back: { mist: true }, pem_water: {}, i_fly: {}, i_lake: {},
});
{ // what moves in them: the rooms these were made from move so, and two of them are the other way about
  const X = 215, turn = f => { const g = { ...f }, box = b => b.length === 4 ? [X - b[2], b[1], X - b[0], b[3]] : [X - b[0], ...b.slice(1)]; if (f.poly) g.poly = f.poly.map(([x, y]) => [X - x, y]); if (f.box) g.box = f.fx === 'sparks' ? [X - f.box[1], X - f.box[0], f.box[2], f.box[3]] : box(f.box); if (f.at) g.at = Array.isArray(f.at[0]) ? f.at.map(a => f.fx === 'flame' ? box(a) : [X - a[0], ...a.slice(1)]) : [X - f.at[0], ...f.at.slice(1)]; return g; };
  const still = f => !['fog', 'snow', 'bob'].includes(f.fx) && f !== HER_EYES;
  LIVE.rosings_room = LIVE.grosvenor.filter(still).map(turn); LIVE.pem_music = LIVE.netherfield_drawing.filter(still).map(turn);
  LIVE.rosings_table = [{ fx: 'glow', at: [[111, 94, 40]], a: .3 }, { fx: 'glow', at: [[108, 188, 34], [108, 140, 20], [108, 124, 13]], a: .24 }, { fx: 'dust', poly: [[60, 40], [160, 40], [200, 260], [20, 260]], n: 24, col: [255, 214, 150] }];
  LIVE.hs_grove = [{ fx: 'sway', poly: [[0, 0], [124, 0], [124, 60], [100, 120], [60, 130], [0, 176]], amp: 1.5, sp: .9, up: .5 }, { fx: 'sway', poly: [[126, 0], [216, 0], [216, 160], [170, 150], [130, 90]], amp: 1.5, sp: 1, up: .5, ph: 1 }, { fx: 'sway', poly: [[188, 260], [216, 256], [216, 384], [188, 372]], amp: 1.2, sp: 1.2, ph: 2 },
    { fx: 'shade', poly: [[0, 300], [130, 250], [150, 300], [60, 384], [0, 384]], a: .26, sp: 5, on: (v, l) => l > 80 }];
  LIVE.hunsford_b = [{ fx: 'dust', poly: [[10, 60], [66, 50], [170, 270], [180, 384], [40, 384], [8, 200]], n: 42, beam: .1 }, { fx: 'glint', box: [6, 216, 110, 304], n: 6, lum: 170 }];
  LIVE.pemberley = [{ fx: 'sway', poly: [[0, 0], [62, 0], [62, 70], [30, 110], [0, 140]], amp: 1.3, sp: .9, up: .5 }, { fx: 'sway', poly: [[104, 0], [216, 0], [216, 176], [170, 150], [106, 90]], amp: 1.5, sp: 1, up: .5, ph: 1 }, { fx: 'birds', y: [92, 112], every: 17, takes: 12, n: 5, col: [84, 92, 88], on: (v, l) => l > 170, ph: .8 },
    { fx: 'glint', box: [20, 190, 200, 246], n: 9, lum: 110 }, { fx: 'shade', poly: [[0, 262], [216, 262], [216, 384], [0, 384]], a: .3, sp: 5, on: (v, l) => l > 90 }];
  LIVE.pem_hall = [{ fx: 'dust', poly: [[128, 62], [88, 62], [84, 250], [124, 350], [196, 350], [156, 230]], n: 36, col: [255, 246, 220], beam: .05 }];
  LIVE.i_gallery = LIVE.rl_glass; LIVE.i_music = LIVE.i_music_r = LIVE.i_mary.filter(f => !['bob', 'glint'].includes(f.fx)).map(f => f.fx === 'glow' ? { ...f, at: f.at.slice(0, 2) } : f); LIVE.hunsford_e = [{ fx: 'glow', at: [[50, 146, 60]], a: .3 }, { fx: 'moth', at: [50, 140, 11] }];
  LIVE.i_fishes = [{ fx: 'shade', poly: [[0, 0], [216, 0], [216, 300], [0, 300]], a: .34, sp: 9, on: (v, l) => l > 60 }, { fx: 'bob', at: [[43, 262, 61, 322, 0], [78, 257, 97, 322, .5], [126, 259, 147, 322, 0], [165, 265, 182, 322, .5], [56, 208, 72, 246, .3], [85, 208, 98, 246, .8], [128, 211, 140, 246, .3]], sp: .6 }];
  LIVE.i_sea = [{ fx: 'shade', poly: [[0, 0], [216, 0], [216, 150], [0, 150]], a: .4, sp: 9, on: (v, l) => l > 60 }]; LIVE.i_yellow = [{ fx: 'glow', at: [[107, 178, 26]], a: .34 }, { fx: 'shade', poly: [[0, 0], [216, 0], [216, 170], [0, 170]], a: .4, sp: 9, on: (v, l) => l > 60 }];
}

// ---------- two scenes that are not one painting ----------
let SHORE = -1, LAKE = -1; // seconds since he took off his hat; since she curtseyed
{
  const scene = drawScene;
  drawScene = (name, t, o = {}) => { if (name === 'pem_water') byTheWater(o.at === undefined ? t : o.at); else { scene(name, t, o); if (name === 'i_fly') fly(o.lt === undefined ? 0 : o.lt); } };
  // Uncle, aunt, and somebody between them; and in the water uncle, aunt, and the hills
  function byTheWater(t) {
    CAM.x = CAM.y = 0; CAM.z = 1; const s = SHORE, on = s >= 0, k = on ? ease(clamp((s - .5) / 1.5, 0, 1)) : 0, SH = 150, back = on && s < 5 ? Math.sin(s * 9) * Math.exp(-s * 1.1) * 1.5 : 0; SHORE = -1;
    water('pw_shore', 92, t, { near: 1.16 + k * .13, cx: 108 + k * 14, dip: k * 14, sky: '#8f9a90', rings: on ? [[108, 214, s * 1.1], [108, 214, Math.max(0, s - .7)]] : [] });
    const bank = IMG.fi_bank; ctx.drawImage(bank, 0, SH - 12, W, 16); rect(0, SH + 3, W, 1.5, '#1c2a22', .6);
    for (const [n, x, h] of [['pw_uncle', 54, 82], ['pw_darcy', 108, 88], ['pw_aunt', 164, 79]]) {
      const im = IMG[n]; if (!im) continue; const z = h / im.height, w = im.width * z, him = n === 'pw_darcy';
      softly(x, SH - 1, w * .5, 4, '10,18,12', .5); img(im, x - w / 2, SH - h, { s: z }); if (him) { const u = on ? ease(clamp((s - .35) / .5, 0, 1)) : 0, hw = 22, hh = 16, HAND = [27, 45, 7, 8]; img(IMG.pw_hat, lerp(x - 11.5, x - 4, u) + Math.sin(u * Math.PI) * 13, lerp(SH - h - 6, SH - h * .45 - 7, u) - Math.sin(u * Math.PI) * 5, { w: hw, h: hh }); if (u > .9) ctx.drawImage(im, HAND[0], HAND[1], HAND[2], HAND[3], x - w / 2 + HAND[0] * z, SH - h + HAND[1] * z, HAND[2] * z, HAND[3] * z); } // on his head; then before him, with his hand over the brim
      if (!him) for (let j = 0; j < h; j++) { const u = j / h; ctx.save(); ctx.globalAlpha = .62 - u * .22; ctx.drawImage(im, 0, im.height - 1 - Math.floor(j / z), im.width, 1, x - w / 2 + Math.sin(j * .5 - t * 2.2) * (.4 + u * 1.7) + back * u * 3, SH + 5 + j, w, 1.4); ctx.restore(); }
    }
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
  stage('c13a_01', { fx: [at('page', 'letter', .6)] }); stage('c13a_02', { pic: 'i_dletter', fx: [at('page', 'sheets', .6)] }); stage('c13a_03', { pic: 'i_plan', fx: [at('rustle', 'plan', .5)] }); stage('c13a_04', { pic: 'i_dletter', fx: [at('page', 'beginning', .7)] });
  run('c13a', 5, 8, { pic: 'i_dletter' }); run('c13a', 10, 16, { pic: 'i_dletter' }); stage('c13a_12', { dark: .28, mus: 'tension' }); stage('c13a_13', { mus: 'moon' }); stage('c13a_10', { fx: [at('page', 'Wickham', .5)] });
  stage('c13a_17', { pic: 'i_plan', fx: [at('deep', 'down', .8)], dark: .15 });
  run('c13b', 1, 3, { pic: 'i_plan' }); stage('c13b_01', { fx: [at('plop', 'wet', .6, .8)] }); run('c13b', 4, 6, { pic: 'i_dletter' }); stage('c13b_03', { fx: [at('rumble', 'asleep', .35)], dark: .2 }); stage('c13b_07', { pic: 'i_back', fx: [at('page', 'turned', .7)] }); stage('c13b_08', { mus: 'moon' });
  stage('c13a_07', { pic: 'nf_ball', dark: .22 }); stage('c13b_09', { pic: 'phillips_party', dark: .22 }); stage('c13b_10', { pic: 'lucas_party', dark: .22 }); // what she remembers
  stage('c14a_11', { fx: [at('creakstep', 'away', .5)] }); stage('c14a_12', { pic: 'i_letter', fx: [at('page', 'letters', .6)] }); stage('c14a_13', { pic: 'i_sea', fx: [at('grand', 'up', .4, .7)], mus: 'moon' });
  run('c14b', 1, 2, { pic: 'i_yellow' }); stage('c14b_01', { mus: 'moon' }); stage('c14b_03', { pic: 'i_fishes', mus: 'assembly', fx: [at('plop', 'fish', .5)] }); stage('c14b_04', { mus: 'longbourn' });
  stage('c15a_07', { fx: [at('dog', 'dogs', .4)] });
  stage('c15a_13', { pic: 'pem_breakfast', fx: [at('clink', 'tea-tray', .5), at('doorshut', 'shut', .8)] }); stage('c15a_17', { pic: 'i_bread', fx: [at('creakstep', 'passage', .4), at('clink', 'bread', .5, 1.3)] }); stage('c15a_18', { bg: 'i_gallery', mus: 'moon' });
  stage('c15a_23', { fx: [at('rumble', 'whole', .45), at('deep', 'moved', .4)] }); stage('c15b_02', { pic: 'i_music' }); run('c15b', 3, 6, { pic: 'i_music' }); stage('c15b_07', { pic: 'i_smile2', fx: [at('laugh', 'laughed', .3)] }); stage('c15b_08', { pic: 'i_fly', mus: 'none' });
  for (const id of ['c13a_09', 'c14b_04', 'c15a_18']) of[id][4].bare = true; // whoever was speaking is not in the room
  { const p = DATA2.c13b[0], n = p.lines.findIndex(l => l[0] === 'c13b_08'); DATA2.c13b.push({ ...p, mus: 'moon', cast: ['ELIZ'], lines: p.lines.splice(n) }); } // the letter is finished
  const pan = (id, bg) => { for (const p of Object.values(DATA2).flat()) if (p.lines[0][0] === id) p.bg = bg; }; pan('c12b_01', 'hunsford_b'); pan('c12a_01', 'hunsford_e'); pan('c15a_13', 'pem_door');
  for (const p of Object.values(DATA2).flat()) { if (p.amb === 'birds') p.amb = 'none'; for (const l of p.lines) if (l[4].mus === undefined) delete l[4].mus; }
}

// ---------- the small things to be touched ----------
Object.assign(TOUCH, {
  c11a_04: { say: 'Curtsey to the lake', pic: 'i_lake', at: [108, 262], r: 80, dur: 3, fx: [['curtsey', 0, .8], ['hush', 1, .5, .8], ['plop', 1.7, .5, .7]], // it was brought up properly
    draw(t) { if (t < .9) return; const c = cutout('lake', 'i_lake', [53, 197, 112, 130], (r, g, b, x, y) => y > 220 && (y < 259 || y > 264) && Math.abs(x - 108) > 3); if (!c) return; const u = clamp((t - .9) / 1.7, 0, 1), d = Math.sin(u * Math.PI) * 6; ctx.save(); ctx.beginPath(); for (const [x, y, w, h] of [[53, 220, 52, 38], [111, 220, 52, 38], [53, 266, 52, 58], [111, 266, 52, 58]]) ctx.rect(x, y, w, h); ctx.clip(); rect(50, 218, 118, d + 2, '#66705c'); ctx.drawImage(c, 53, 197 + d); ctx.restore(); } },
  c11b_08: { say: 'Play the bar again', at: [72, 214], r: 54, dur: 3, push: 1.5, fx: [['piano_ill2', 0, 1.25]] },
  c12a_05: { say: 'Touch the star', at: [134, 82], r: 44, dur: 1.4, push: 1.8, fx: [['drycrack', .1, .8, 1.2]], draw(t) { if (t < .1) return; const n = Math.min(1, (t - .1) * 7); ctx.save(); ctx.strokeStyle = '#ecf6fa'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(134, 82); [[131, 88], [134, 94], [130, 101]].forEach(([x, y], i) => { if (n > i / 3) ctx.lineTo(x, y); }); ctx.stroke(); ctx.restore(); } },
  c13a_07: { say: 'Turn the page', pic: 'i_dletter', at: [112, 190], tip: [10, 16], r: 80, dur: .9, fx: [['page', 0, .9]], draw(t) { leafOver('i_dletter', t); } },
  c13a_16: { say: 'Unfold it', at: [112, 190], tip: [10, 16], r: 80, dur: 1.7, fx: [['rustle', 0, .8], ['rustle', .4, .6, .8]], draw(t) { if (t < 0) return; const k = ease(clamp(t / 1.1, 0, 1)), im = IMG.i_plan; ctx.save(); ctx.beginPath(); ctx.rect(0, 195 - 100 * k, W, 200 * k); ctx.clip(); ctx.drawImage(im, 0, 0); ctx.restore(); if (k < 1) for (const y of [195 - 100 * k, 195 + 100 * k]) rect(46, y, 126, 1, '#5b4c3c', .5); } },
  c13b_07: { say: 'Feel for the stairs', at: [142, 214], r: 80, dur: 2.6, push: 1.7, fx: [0, .35, .7, 1.05, 1.4].map((t, i) => ['bootstep', t + .1, .5 - i * .08, .9 - i * .07]), // one, and one, and one, going down
    draw(t) { if (t < 0) return; for (let i = 0; i < 5; i++) { const a = clamp((t - .1 - i * .35) * 5, 0, 1); if (!a) continue; const x = 124 + i * 4, y = 194 + i * 9, w = 34 - i * 3; ctx.save(); ctx.translate(x, y); ctx.transform(1, -.23, .3, 1, 0, 0); rect(0, 0, w, 1.2, '#fff8e4', a); rect(0, 1.2, w, 3, '#a8916e', a * .5); ctx.restore(); } } },
  c14a_05: { say: 'Embrace Jane', face: 'JANE', vis: 'smile', dur: 1.6, fx: [['rustle', 0, .5]] },
  c14a_11: { say: 'Take his hand', at: [122, 176], tip: [-6, 6], r: 60, dur: 2.6, fx: [['creakstep', .5, .5], ['creakstep', 1.3, .4, .9]], // it is a little too far off, and she is going
    draw(t) { const im = IMG.lb_hand; if (!im) return; const a = t < 0 ? 1 : 1 - .24 * ease(clamp((t - .3) / 2, 0, 1)), k = t < 0 ? 0 : ease(clamp((t - .3) / 2, 0, 1)); ctx.save(); ctx.translate(lerp(108, 158, k), lerp(146, 160, k)); ctx.scale(a, a); ctx.drawImage(im, 0, 0); ctx.restore(); } },
  c15a_04: { say: 'Count the three windows', at: [137, 150], r: 46, dur: 3, push: 3.2, fx: [['candle', .8, .5], ['candle', 1.3, .5, 1.1], ['candle', 1.8, .5, .92]], draw(t) { [129, 140, 146].forEach((x, i) => { const a = clamp((t - .8 - i * .5) * 5, 0, 1); if (a > 0) { rect(x, 151, 2, 5, '#ffd98a', a); glowAt(x + 1, 153.5, 7, .4 * a); } }); /* the glass of three windows on the first floor of the painting */ } },
  c15a_12: { say: 'Open the door', pic: 'pem_door', at: [150, 188], tip: [2, 4], r: 60, dur: 1.5, fx: [['creakstep', 0, .6], ['doorshut', .06, .25, 1.6]], // the leaf goes in, and there is a room
    draw(t) { if (t < 0) return; const k = ease(clamp(t / .8, 0, 1)), im = IMG.pem_door, b = IMG.pem_breakfast, x0 = 57, y0 = 44, w = 103, h = 240; ctx.drawImage(b, x0, y0, w, h, x0, y0, w, h); const lw = w * (1 - k * .86); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip(); ctx.drawImage(im, x0, y0, w, h, x0, y0, lw, h); rect(x0, y0, lw, h, '#000', .3 * k); ctx.restore(); } },
  c15a_22: { say: 'Watch him take off his hat', at: [108, 200], tip: [4, 6], r: 70, dur: 2.4, stays: true, fx: [['curtsey', .1, .5], ['plop', .5, .4, .7]], draw(t) { SHORE = t; } },
  c15b_06: { say: 'Turn the page for Georgiana', at: [66, 166], r: 44, dur: 1.3, fx: [['page', 0, .9]], draw(t) { if (!IMG.i_mary) IMG.i_mary = IMG.i_music; TOUCH.c7b_09.draw(t); } },
});
function leafOver(name, t) { // the uppermost sheet goes over to the left; the one under it is as closely written
  if (t < 0 || t > .8) return; const im = cutout('sheet' + name, name, [38, 100, 143, 190], (r, g, b, x, y) => { const e = [[56, 121], [141, 102], [180, 207], [154, 269], [84, 288], [77, 262], [56, 212], [38, 160]]; let c = false; for (let i = 0, j = 7; i < 8; j = i++) if ((e[i][1] > y) !== (e[j][1] > y) && x < (e[j][0] - e[i][0]) * (y - e[i][1]) / (e[j][1] - e[i][1]) + e[i][0]) c = !c; return c && r > 60 && !(r - b > 34 && r - g > 26); });
  if (!im) return; const k = ease(t / .8); ctx.save(); ctx.translate(60, 195); ctx.rotate(-.24 - k * .5); ctx.scale(Math.cos(k * Math.PI * .5), 1); ctx.rotate(.24); ctx.globalAlpha = clamp((1 - k) * 4, 0, 1); ctx.drawImage(im, 38 - 60, 100 - 195); ctx.restore();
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
