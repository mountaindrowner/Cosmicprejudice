// door.js: there is somebody else in the house on the title page. If nothing is touched for a while they knock, three little strokes, at the upper window
// on the right; and whoever knocks back upon that window three times is answered, and may go in: to nacht.html, which is a game by itself (see design/NACHT.md).
// To take it out: remove its line from index.html. flow.js asks whether it is there, and nothing else knows about it.
'use strict';
const Door = (() => {
  const GLASS = [192, 149, 199, 167], hit = () => { const x = CAM.x + 196 * CAM.z, y = CAM.y + 158.5 * CAM.z; return { x: x - 19, y: y - 20, w: 38, h: 40 }; }, // the window as it is painted; and where that is upon the page, for the picture is never quite still
    onPic = f => { ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); f(); ctx.restore(); }, PICS = ['n_title', 'n_title1', 'n_title2', 'n_peep'];
  const HOLE = { x: 61, y: 107, w: 95, h: 62 }, UP = 40; // the hole in the door, and how far down the page the door is
  let idle, calls, call, knocks, since, u, step, said, from, face, been, stays, no;
  const known = () => { try { return JSON.parse(STORE.getItem('nacht_known') || '{}') || {}; } catch (e) { return {}; } };
  const D = { get busy() { return u >= 0; },
    begin() { idle = calls = knocks = step = 0; call = since = 99; u = -1; said = ''; face = 0; no = 0; const k = known(); been = !!k.asked; stays = !!k.ended; },
    fetch() { PICS.forEach(n => { if (!IMG[n]) loadImage(`assets/nacht/${n}.png`).then(im => { if (im) IMG[n] = im; }).catch(() => 0); }); },
    update(dt, plain) {
      if (u >= 0) { u += dt; if (no) no += dt; tell(); return; }
      call += dt; since += dt; if (inp.down || !plain || OVER) idle = 0; else idle += dt;
      if (since > 3 && since < 90) { knocks = 0; since = 99; }
      if (idle > (calls ? 42 : 17)) { idle = 0; calls++; call = 0; AU.sfx('knock3', .3, .95); } // it knocks first. It is not loud
    },
    // the window, over the picture and under everything else
    pane(t, plain) {
      if (u >= 0) return; const a = stays ? 1 : Math.max(call < 6 ? clamp(Math.min(call * 4, (6 - call) * .8), 0, 1) : 0, knocks ? 1 : 0), w = GLASS[2] - GLASS[0] + 1, h = GLASS[3] - GLASS[1] + 1;
      if (a > 0 && IMG.title) onPic(() => { ctx.globalAlpha = a; ctx.drawImage(IMG.title, GLASS[0], GLASS[1], w, h, GLASS[0], GLASS[1], w, h); ctx.beginPath(); ctx.rect(GLASS[0], GLASS[1], w, h); ctx.clip(); ctx.globalAlpha = a * (knocks > 1 ? .85 : .6); img('tt_fig', GLASS[0] + (w - 6) / 2, GLASS[1] + 5); });
      if (t > 1.3 && plain && !OVER && !FX.fadeCb && tapIn(hit())) { AU.unlock(); if (!knocks) D.fetch(); knocks++; since = 0; idle = 0; inp.tap = false; AU.sfx('knock1', .8, .94 + knocks * .03); if (knocks === 3) { u = 0; from = TitlePic.now ? TitlePic.now.s : 0; step = 0; } }
    },
    // when it has been knocked at three times, there is no title page any more. True: it has drawn the whole of the screen
    draw(t, words) {
      if (u < 0) return false; const dark = 3.4, near = been ? dark + .9 : dark + 5.2;
      if (u < near) {
        const k = been || !IMG.n_title2 ? -1 : u < dark + .4 ? -1 : u < dark + 1.8 ? 0 : u < dark + 3.4 ? 1 : 2, b = TitlePic.now ? TitlePic.now.b : 0;
        drawScene('title_now', t); if (k < 0) rect(0, 0, W, H, '#0b0907', .25 * (1 - b)); else onPic(() => ctx.drawImage(IMG[['n_title', 'n_title1', 'n_title2'][k]], 0, 0, W, H));
        if (u < .7) { ctx.save(); ctx.globalAlpha = 1 - u / .7; words(); ctx.restore(); } drawPost({ vig: clamp(u / dark, 0, 1) }); return true;
      }
      const v = u - near, a = clamp(v * 1.3 - .5, 0, 1), open = ease(clamp((v - 1.7) / .5, 0, 1)) * (1 - ease(clamp((no - 1.5) * 2.4, 0, 1))); rect(0, 0, W, H, '#050403'); if (!a) return true;
      ctx.save(); ctx.globalAlpha = a; ctx.save(); ctx.beginPath(); ctx.rect(HOLE.x - 1, HOLE.y - 1, HOLE.w + 2, HOLE.h + 2); ctx.clip(); rect(HOLE.x - 1, HOLE.y - 1, HOLE.w + 2, HOLE.h + 2, '#07080d');
      if (open > 0 && IMG.n_peep) { ctx.save(); ctx.filter = 'brightness(.82)'; ctx.drawImage(IMG.n_peep, HOLE.x + HOLE.w / 2 - 64, HOLE.y - 30 + (1 - ease(clamp((v - 1.9) / .7, 0, 1))) * 30 + Math.sin(t * 1.3) * .5, 128, 128); ctx.restore(); }
      { const g = ctx.createLinearGradient(0, HOLE.y, 0, HOLE.y + 16); g.addColorStop(0, 'rgba(4,3,8,.8)'); g.addColorStop(1, 'rgba(4,3,8,0)'); ctx.fillStyle = g; ctx.fillRect(HOLE.x, HOLE.y, HOLE.w, 16); }
      if (open < 1) img('mc_shut', HOLE.x - 6 + open * (HOLE.w + 12), HOLE.y - 1, { w: 108, h: HOLE.h + 3 });
      ctx.restore(); img('mc_door', 0, UP);
      { const g = ctx.createLinearGradient(0, UP, 0, UP + 218); g.addColorStop(0, '#050403'); g.addColorStop(.16, 'rgba(5,4,3,0)'); g.addColorStop(.74, 'rgba(5,4,3,0)'); g.addColorStop(1, '#050403'); ctx.fillStyle = g; ctx.fillRect(0, UP - 1, W, 221); } ctx.restore();
      if (no) { txt('Good night.', W / 2, 282, { align: 'center', size: 22, italic: true, color: INK, a: clamp(Math.min(no * 2, (2 - no) * 3), 0, 1) }); drawPost(); return true; }
      if (v > 2.9) { const c = clamp((v - 2.9) * 1.6, 0, 1); txt(been ? 'You again.' : 'Yes?', W / 2, 282, { align: 'center', size: 24, italic: true, color: INK, a: c }); drawPost();
        if (v > 3.5 && !FX.fadeCb) { if (button({ x: 28, y: 300, w: W - 56, h: 34 }, 'MAY I COME IN?', { size: 14, pulse: true })) { AU.sfx('doorshut', .7, .7); AU.ambience('none'); go(() => { location.href = 'nacht.html#in'; return { update() { }, draw() { rect(0, 0, W, H, '#050403'); } }; }, true); } else if (button({ x: 28, y: 341, w: W - 56, h: 30 }, 'NOTHING. GOOD NIGHT.', { size: 10.5, color: '#d0c2a4' }) || inp.hit.Escape) no = .001; }
      } else drawPost();
      return true;
    },
    dbg: () => ({ at: [CAM.x + 196 * CAM.z, CAM.y + 158.5 * CAM.z], u, knocks, call, been, stays, v: u - (been ? 4.3 : 8.6) }),
  };
  // what happens, in its order
  function tell() {
    const at = (n, when, fn) => { if (step === n && u >= when) { step = n + 1; fn(); } };
    at(0, 0, () => { AU.music('none', .7); AU.ambience('none'); });
    if (u > .8 && u < 3.4) { const s = Math.round(lerp(from, 23, clamp((u - .8) / 2.4, 0, 1))); if (!TitlePic.now || TitlePic.now.s !== s) TitlePic.set(s); } // the whole of the story's daylight, in the time it takes to say so
    if (been) { at(1, 4.5, () => 0); at(2, 5.7, () => AU.sfx('chairscrape', .5, 1.3)); }
    else { // three knocks, given back; and somebody a little nearer at each
      at(1, 5.2, () => AU.sfx('knock1', .9, .74)); at(2, 6.8, () => AU.sfx('knock1', 1, .66)); at(3, 8.6, () => { AU.sfx('knock1', 1, .58); shake(1.6, .25); }); at(4, 10.3, () => AU.sfx('chairscrape', .5, 1.3)); }
    if (no > 1.6 && !said) { said = 'no'; AU.sfx('chairscrape', .4, 1.5); } if (no > 2.4 && said === 'no') { said = 'gone'; go(Title); }
  }
  D.begin(); return D;
})();
