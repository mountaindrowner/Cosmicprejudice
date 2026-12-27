// node tools/itch/pictures.js <out dir> [ids]: the pictures for the itch.io page, drawn by the game itself from its own paintings (a server must be giving out game/ on 8765).
// Everything is written as frames (<id>/000.png ...); tools/itch/make_kit.py puts them together.
const { chromium } = require('playwright'), fs = require('fs'), OUT = process.argv[2], WANT = process.argv.slice(3);
const inPage = () => {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  const P = (n, t) => Live.get(n, t) || IMG[n], ez = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const words = (g, s, x, y, size, col, o = {}) => { g.save(); g.font = `${o.italic ? 'italic ' : ''}${size}px ${o.sc ? 'FellSC' : 'Fell'}, "IM Fell English", serif`; g.textAlign = o.align || 'center'; if (o.space) g.letterSpacing = o.space + 'px'; if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = size * .35; for (let i = 0; i < 3; i++) { g.fillStyle = col; g.fillText(s, x, y); } } g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
  // Pemberley across the lake. up: how far the hill has risen; gone: it is not there; deep: how much is seen of what stands under it
  function lake(w, h, s, o) {
    const [c, g] = mk(w * s, h * s); g.scale(s, s); const t = o.t, wy = o.wy, z = o.z, cut = o.cut - (o.up || 0) / z, x0 = w / 2 - 150 * z + (o.dx || 0), kk = w / 384 * 1.1;
    const over = q => { q.imageSmoothingEnabled = false; q.drawImage(P('co_sky', t), w / 2 - 192 * kk, wy - 688 * kk + 16 * kk, 384 * kk, 688 * kk); if (!o.gone) { q.save(); q.beginPath(); q.rect(0, 0, w, wy); q.clip(); q.drawImage(P('co_hat', t), x0, wy - (o.cut + (o.up || 0) / z) * z, 300 * z, 212 * z); q.restore(); } };
    over(g); const [m, mg] = mk(w, wy); over(mg);
    if (o.birds >= 0) for (let i = 0; i < 9; i++) { const u = o.birds - i * .22; if (u < 0) continue; const X = w * .58 + Math.sin(i * 7) * 26 + u * (i % 2 ? 9 : -12), Y = wy - 74 * z - (i % 4) * 6 - u * 15; const f = Math.floor(u * 9 + i) % 6; g.drawImage(IMG.co_birds, f * 64, 0, 64, 64, X, Y, 15, 15); }
    for (let y = 0; y < h - wy; y++) { const dx = Math.round(Math.sin(y * .5 - t * 2.6) * (.4 + y / 40) + Math.sin(y * .17 + t) * y / 45), sy = Math.max(0, wy - 1 - y * 1.12); g.drawImage(m, 0, sy, w, 1, dx - 4, wy + y, w + 8, 1); }
    const q = g.createLinearGradient(0, wy, 0, h); q.addColorStop(0, 'rgba(18,48,52,.25)'); q.addColorStop(1, 'rgba(8,26,32,.7)'); g.fillStyle = q; g.fillRect(0, wy, w, h - wy);
    if (o.deep > 0) { const [d, dg] = mk(w, h - wy), sq = o.sq; dg.drawImage(IMG.co_head, x0 - 106 * z, (-67 - o.cut) * z * sq, 512 * z, 560 * z * sq); dg.drawImage(IMG.co_hat, 0, o.cut, 300, 212 - o.cut, x0, 0, 300 * z, (212 - o.cut) * z * sq); dg.globalCompositeOperation = 'source-atop'; dg.fillStyle = 'rgba(16,52,56,.42)'; dg.fillRect(0, 0, w, h); g.fillStyle = `rgba(12,34,38,${o.deep * .8})`; g.fillRect(0, wy, w, h - wy); g.save(); g.globalAlpha = o.deep; for (let y = 0; y < h - wy; y++) g.drawImage(d, 0, y, w, 1, Math.round(Math.sin(y * .33 - t * 1.7) * 1.3), wy + y, w, 1); g.restore(); }
    return [c, g];
  }
  // a card: the picture, and under it what is said of it
  const W0 = 216, H0 = 384; let CARD = { s: 2, band: 45 };
  function card(draw, lines, plate) { const { s, band } = CARD, [c, g] = mk((W0 + 16) * s, (H0 + 16 + band) * s); g.scale(s, s); g.fillStyle = '#f1e8d2'; g.fillRect(0, 0, 400, 600); g.strokeStyle = '#8a7650'; g.lineWidth = .5; g.strokeRect(4.5, 4.5, W0 + 7, H0 + band + 7); g.save(); g.translate(8, 8); g.beginPath(); g.rect(0, 0, W0, H0); g.clip(); draw(g); g.restore(); g.strokeRect(7.75, 7.75, W0 + .5, H0 + .5);
    const y = H0 + 8 + (lines.length > 1 ? 18 : 25); lines.forEach((l, i) => words(g, l, W0 / 2 + 8, y + i * 14, 12.5, '#3a2c1c', { italic: true })); return c; }
  const still = n => (g, t) => g.drawImage(P(n, t), 0, 0, W0, H0);
  const play = (g, id, i) => { const im = window.SHOTS && SHOTS[id + '_' + i]; if (im) g.drawImage(im, 0, 0, W0, H0); };
  const N = { // id: [frames, seconds between, how it is drawn]
    cover: [48, 1 / 6, (i, t) => { const u = i / 48 * 8, b = ez((u - 3) / 1.6) * (1 - ez((u - 5.6) / 1.8)); const [c, g] = lake(315, 250, 2, { t, wy: 158, z: 1.1, cut: 84, up: b * 7, birds: u > 3.7 ? u - 3.7 : -1 }); return coverTop(c, g); }],
    cover_out: [1, 1, (i, t) => { const [c, g] = lake(315, 250, 2, { t: 2, wy: 158, z: 1.1, cut: 84, gone: true }); return coverTop(c, g); }],
    banner: [48, 1 / 4, (i, t) => { const u = i / 48, d = ez((u - .52) / .2) * (1 - ez((u - .82) / .17)) * .72; const [c, g] = lake(480, 340, 2, { t, wy: 200, z: 1.66, cut: 82, sq: .37, deep: d }); words(g, 'Things Not Spoken Of', 240, 44, 40, '#fff3d2', { glow: 'rgba(20,16,30,.8)' }); words(g, 'after Pride & Prejudice', 240, 62, 13, '#f7e6bd', { italic: true, glow: 'rgba(20,16,30,.8)' }); return c; }],
    // the views
    v1_yes: [40, 1 / 5, (i, t) => card(g => { g.drawImage(P('pr_yes', t), 0, 0); hatGone(g, ez((i - 22) / 3) * (1 - ez((i - 37) / 3))); }, ['They are very happy.'])],
    v2_home: [30, 1 / 6, (i, t) => card(g => still('lb_spring')(g, t), ['Longbourn in the spring.', 'Everybody has just stepped out.'])],
    v3_ball: [30, 1 / 6, (i, t) => card(g => still('nf_ball')(g, t), ['The ball at Netherfield.', 'A most respectable number.'])],
    v4_smile: [36, 1 / 5, (i, t) => card(g => { const u = i / 36, n = ez((u - .28) / .22) * (1 - ez((u - .8) / .19)); still('i_smile2')(g, t); g.globalAlpha = n; still('i_smile')(g, t); }, ['Mr. Darcy smiles.', 'He has been smiling since the morning.'])],
    v5_lake: [40, 1 / 6, (i, t) => card(g => { const u = i / 40 * 6.6; SHORE = u > 1.6 && u < 5.9 ? u - 1.6 : -1; ctx.save(); ctx.setTransform(K, 0, 0, K, OX, OY); drawScene('pem_water', t, { at: t }); ctx.restore(); g.drawImage(cv, OX, OY, W0 * K, H0 * K, 0, 0, W0, H0); }, ['Mr. Darcy and friends, by the lake.', 'An excellent likeness of three of them.'])],
    v6_view: [30, 1 / 6, (i, t) => card(g => still('pem_window')(g, t), ['Every room at Pemberley', 'has a view of the lake.'])],
    v7_dinner: [30, 1 / 6, (i, t) => card(g => still('rosings_table')(g, t), ['Dinner at Rosings.', 'Do sit down.'])],
    v8_after: [1, 1, (i, t) => card(g => still('pem_after')(g, 1), ['The evening was a great success.'])],
    p1_tea: [3, 2.5, i => card(g => play(g, 'corner', i), ['Tea with an old friend of the family.', 'She has been no trouble at all.'])],
    p2_fish: [3, 2.5, i => card(g => play(g, 'fishing', i), ['The fishing is excellent.', 'Mr. Gardiner has not asked what they are.'])],
    p3_dance: [3, 2.5, i => card(g => play(g, 'reel', i), ['A dance with Mr. Darcy.', 'The looking-glass is for the guests.'])],
    p4_count: [3, 2.5, i => card(g => play(g, 'everybody', i), ['Twenty-nine persons were invited.', 'There is no need to count them.'])],
    p5_soup: [3, 2.5, i => card(g => play(g, 'soup', i), ['A little soup for Lady Catherine.', 'At Rosings one stirs it clockwise.'])],
    door: [1, 1, () => { const [c, g] = mk(864, 1536); g.drawImage(IMG.pem_door, 0, 0, 864, 1536); return c; }],
  };
  function coverTop(c, g) { const im = P('co_party', 1), k = .82; g.drawImage(im, 0, 128, 384 * k, 372 * k); words(g, 'Things Not Spoken Of', 157.5, 34, 30, '#fff3d2', { glow: 'rgba(20,16,30,.85)' }); words(g, 'a Regency romance', 157.5, 50, 12.5, '#f7e6bd', { italic: true, glow: 'rgba(20,16,30,.85)' }); return c; }
  const GRASS = (() => { const [c, g] = mk(216, 384); g.drawImage(IMG.pr_yes, 0, 0); const a = g.getImageData(0, 0, 216, 384), out = g.createImageData(216, 384), q = (x, y) => (y * 216 + x) * 4;
    for (let y = 262; y < 300; y++) for (let x = 168; x < 206; x++) { const u = (x - 186.5) / 17.5, v = (y - 279) / 17, n = Live.noise(x * 9, y * 11) * .35 - .17; if (Math.max(Math.abs(u), Math.abs(v)) > 1 || u * u * .9 + v * v * .7 > 1.05 + n) continue; const from = q(x < 178 ? x + 9 : x - 2, y + 32 > 326 ? y + 20 : y + 32), to = q(x, y); for (let k = 0; k < 4; k++) out.data[to + k] = a.data[from + k]; }
    g.clearRect(0, 0, 216, 384); g.putImageData(out, 0, 0); return c; })();
  function hatGone(g, a) { g.save(); g.globalAlpha = a; g.drawImage(GRASS, 0, 0); g.restore(); }
  // the walls at either side of the page: ladies and gentlemen in ovals, looking away; further down, the same ladies and gentlemen
  N.walls = [1, 1, () => {
    const [c, g] = mk(1920, 2160), H = 2160, bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#5d7466'); bg.addColorStop(.45, '#3f5349'); bg.addColorStop(.8, '#1c2823'); bg.addColorStop(1, '#0d1211'); g.fillStyle = bg; g.fillRect(0, 0, 1920, H);
    g.fillStyle = 'rgba(0,0,0,.09)'; for (let x = 0; x < 1920; x += 48) { g.fillRect(x, 0, 20, H); g.fillRect(x + 24, 0, 2, H); }
    const y0 = (r, far) => 170 + r * ROW + far * 200; const L = ['ELIZ', 'JANE', 'MRB', 'CHAR'], R = ['DARCY', 'BINGLEY', 'MRSB', 'WICK'], ROW = 400;
    for (let r = 0; r < 6; r++) for (const side of [0, 1]) for (const far of [0, 1]) {
      const who = y0(r, far) > 1660 ? null : (side ? R : L)[(r + far * 2) % 4], x = side ? 1440 + 98 + far * 240 : 480 - 98 - far * 240, y = y0(r, far), turned = y > 860; if (y > H - 110) continue;
      g.save(); g.translate(x, y); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 14; g.shadowOffsetY = 7; const gd = g.createLinearGradient(-70, -90, 70, 90); gd.addColorStop(0, '#c9a868'); gd.addColorStop(.5, '#8a6a34'); gd.addColorStop(1, '#5b431f'); g.fillStyle = gd; g.beginPath(); g.ellipse(0, 0, 80, 96, 0, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#e3c98c'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 76, 92, 0, 0, 7); g.stroke();
      const ig = g.createRadialGradient(-10, -20, 8, 0, 0, 90); ig.addColorStop(0, '#6d6350'); ig.addColorStop(1, '#2c2822'); g.fillStyle = ig; g.beginPath(); g.ellipse(0, 0, 68, 84, 0, 0, 7); g.fill(); g.save(); g.clip();
      if (who) { const im = IMG['port/' + who] || IMG[who], face = side ? !turned : turned; if (!im) window.NOPORT = who; else { if (face) g.scale(-1, 1); g.drawImage(im, 0, 0, 128, 128, -66, -40, 128, 128); } }
      const k = Math.min(.6, y / H * .7); g.fillStyle = `rgba(8,14,13,${k})`; g.fillRect(-90, -100, 180, 200); g.restore(); g.fillStyle = `rgba(8,14,13,${k * .7})`; g.beginPath(); g.ellipse(0, 0, 81, 97, 0, 0, 7); g.fill(); g.restore();
    }
    return c; }];
  window.KIT = { N, frame: (id, i) => N[id][2](i, 3 + i * N[id][1]).toDataURL('image/png'), size: v => { CARD = v; } };
  return Object.keys(N).map(k => [k, N[k][0]]);
};
(async () => {
  const b = await chromium.launch(); const open = async () => { const p = await b.newPage({ viewport: { width: 432, height: 768 } }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('http://localhost:8765/'); await p.waitForFunction(() => typeof MODE !== 'undefined' && MODE); await p.mouse.click(216, 440); await p.waitForFunction(() => typeof Stock === 'undefined' || Stock.all, null, { timeout: 60000 }); return p; };
  const pages = await Promise.all([1, 2, 3].map(open)); let L; for (const p of pages) { L = await p.evaluate(inPage); }
  const SH = process.env.SHOTS; if (SH) for (const p of pages) await p.evaluate(async l => { window.SHOTS = {}; for (const [k, d] of l) { const i = new Image(); i.src = d; await i.decode(); SHOTS[k] = i; } }, fs.readdirSync(SH).filter(f => /^(corner|fishing|reel|everybody|soup)_\d\.png$/.test(f)).map(f => [f.slice(0, -4), 'data:image/png;base64,' + fs.readFileSync(SH + '/' + f).toString('base64')]));
  const jobs = L.filter(([k]) => !WANT.length || WANT.includes(k)); await Promise.all(pages.map(async p => { while (jobs.length) { const [k, n] = jobs.shift(); fs.mkdirSync(`${OUT}/${k}`, { recursive: true }); for (let i = 0; i < n; i++) fs.writeFileSync(`${OUT}/${k}/${String(i).padStart(3, '0')}.png`, Buffer.from((await p.evaluate(([k, i]) => KIT.frame(k, i), [k, i])).split(',')[1], 'base64')); console.log(k, n); } })); await b.close();
})();
