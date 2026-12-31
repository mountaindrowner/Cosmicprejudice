// Chapter 1: Tea or Coffee. Keep breakfast pleasant; answer the knocking with civility; never look under the table.
'use strict';
GAMES.teacoffee = onWin => {
  const ITEMS = [
    { k: 'tea', img: 'teapot', label: 'Tea' }, { k: 'coffee', img: 'coffeepot', label: 'Coffee' },
    { k: 'cream', img: 'creamjug', label: 'Cream' }, { k: 'sugar', img: 'sugarbowl', label: 'Sugar' }];
  // each has four ways of asking: every one is heard before any is heard again
  const ASKS = [
    { who: 'MRSB', item: 'cream', vo: 'g_mrsb_cream' }, { who: 'MRB', item: 'coffee', vo: 'g_mrb_coffee' },
    { who: 'KITTY', item: 'sugar', vo: 'g_kitty_sugar' }, { who: 'JANE', item: 'tea', vo: 'g_jane_tea' }];
  const said = {}; let before = {}; try { before = JSON.parse(localStorage.getItem('tnso_asked')) || {}; } catch (e) { }
  // late in breakfast they ask quickly, and only the shorter ones will fit
  function saying(a, room) {
    const all = ['', 2, 3, 4].map(n => a.vo + n), long = id => (DATA.vo[id] || { d: 2 }).d, had = said[a.who] = said[a.who] || [];
    const fits = all.filter((id, i) => long(id) <= room || [...all].sort((x, y) => long(x) - long(y)).indexOf(id) < 2), lately = had.length ? had[had.length - 1] : before[a.who];
    let left = fits.filter(id => !had.includes(id) && id !== lately); if (!left.length) left = fits.filter(id => id !== lately);
    const id = pick(left); if (all.every(x => x === id || had.includes(x))) had.length = 0; had.push(id);
    before[a.who] = id; try { localStorage.setItem('tnso_asked', JSON.stringify(before)); } catch (e) { }
    return id;
  }
  const KNOCKS = [8, 20, 32], LEN = 42;
  const beneath = () => ({ x: CAM.x + 48 * CAM.z, y: CAM.y + 281 * CAM.z, w: 76 * CAM.z, h: 31 * CAM.z }); // the dark beneath the near chair, wherever the picture has drifted to; // stops short of the tray, so a careless reach for the teapot is not a look
  const slots = [{ y: 32 }, { y: 70 }], SAID = 212; // what is said of it: clear of the next request, and of the knocking and its question
  let asks = [], nextAsk = 1.5, knock = null, ki = 0, served = 0, streak = 0, tilt = 0, dark = 0, last = null, warned = false;
  // where each thing stands on the tray; after the second knock, somebody rearranges it
  let place = [0, 1, 2, 3], px = [0, 1, 2, 3];
  function rearrange() {
    let p; do p = [0, 1, 2, 3].sort(() => Math.random() - .5); while (p.filter((v, i) => v !== place[i]).length < 3);
    place = p; AU.sfx('chairscrape', .4, 1.5); AU.sfx('clink', .6, .7); pop('Somebody has rearranged the tray.', W / 2, 318, INK);
  }

  const cfg = {
    id: 'teacoffee', title: 'Tea or Coffee', music: 'none', amb: 'clock',
    how: { goal: 'Something is under the breakfast-table. You are Elizabeth. Keep everybody from noticing.', rows: [
      [(x, y, t) => { headIcon('MRSB', x - 23, y - 20, 22); img('creamjug', x - 7, y - 8, { s: .27 }); tapping(x + 12, y + 8, t); }, 'Somebody asks for something. TAP it on the tray.'],
      [(x, y, t) => { const n = Math.floor(t * 2.4) % 5; ['Knock.', 'Knock.', 'Knock.'].forEach((s, i) => { if (i < n) txt(s, x - 8 + i * 8, y - 8 + i * 12, { align: 'center', size: 11, italic: true, color: '#ffd890' }); }); }, 'Knocking under a chair? Tap the question, QUICKLY.'],
      [(x, y) => { const im = IMG.longbourn_breakfast; if (im) { const k = im.width / 216; ctx.drawImage(im, 42 * k, 270 * k, 60 * k, 53 * k, x - 25, y - 22, 50, 44); } txt('\u2717', x, y + 12, { align: 'center', size: 34, color: '#e0603c' }); }, 'NEVER look under the table.'],
    ] },
    hint: 'When it KNOCKS, tap the question first. Everything else can wait.',
    winText: 'The knocking ceased. Mr. Bennet asked for the marmalade.', composureFail: 'She could not keep her eyes on the table, and the toast went cold.', pauseAt: [W / 2 + 2, 5],
    score: { hi: true, marks: [.7, .92], how: 'serve everybody promptly, and answer every knock at once.',
      get: G => ({ v: G.composure, text: `${served} served. Composure ${Math.round(G.composure * 100)} out of 100` }) },
    near: G => G.t > LEN * .6 ? G.t > LEN - 2 ? 'Breakfast was all but over.' : `Breakfast would have been over in ${Math.ceil(LEN - G.t)} seconds.` : '',
    init(G) { G.dbg = () => ({ asks: asks.map(a => a.item), said: asks.map(a => a.vo), knock: knock && !knock.answered, tray: ITEMS.map((it, i) => [it.k, trayRect(i)]), PROMPT, served }); },
    start(G) { AU.music('longbourn'); },
    update(G, dt) {
      const t = G.t;
      px = px.map((x, i) => lerp(x, place[i], 1 - Math.pow(.004, dt)));
      // knocking
      if (!knock && ki < KNOCKS.length && t >= KNOCKS[ki]) {
        knock = { t: 0, next: 1.6, answered: false }; ki++;
        AU.sfx('knock3', 1); shake(.8, .3); AU.music('none', .4);
      }
      if (knock) {
        knock.t += dt;
        if (!knock.answered) {
          dark = Math.min(1, dark + dt * .35);
          if (knock.t > 3) { G.composure -= dt * .16 / G.kind; tilt = Math.min(1, tilt + dt * .25); knock.next -= dt; if (knock.next <= 0) { AU.sfx('knock3', 1); shake(1, .3); knock.next = 1.5; } }
          if (tapIn(PROMPT)) {
            knock.answered = true; knock.t = 0; AU.say('g_teacoffee');
            cheer('', W / 2, 200, 3); G.after(1.4, () => pop('Mr. Bennet is delighted.', W / 2, 200, GOLD));
            if (ki >= 2) G.after(2.5, rearrange);
          } else if (tapIn(beneath())) { G.fail('She looked under the table. Something there looked back, and Mrs. Bennet said it was very ill-bred of her.'); return; }
        } else {
          dark = Math.max(0, dark - dt * .8); tilt = Math.max(0, tilt - dt * .8);
          if (knock.t > 2.4) { knock = null; AU.music('longbourn', 1); }
        }
        return; // family is silent while it knocks
      }
      // requests
      nextAsk -= dt;
      const rate = lerp(2.9, 1.6, t / LEN), timeout = lerp(5.6, 3.7, t / LEN) * G.kind;
      if (nextAsk <= 0 && asks.length < 2 && t < LEN - 2 && (!AU.voice || nextAsk < -1.2)) { // nobody is talked over, if it can be helped
        const free = slots.findIndex(s => !asks.some(a => a.slot === slots.indexOf(s)));
        let a = pick(ASKS.filter(x => x !== last && !asks.some(y => y.who === x.who)));
        if (a && free >= 0) { const vo = saying(a, rate + .7); last = a; asks.push({ ...a, vo, text: DATA.script.game_lines[vo][1], slot: free, t: 0, max: timeout }); AU.say(vo); }
        nextAsk = rate;
      }
      for (const a of asks) a.t += dt;
      for (const a of asks.filter(a => a.t > a.max)) { G.composure -= .12 / G.kind; streak = 0; pop(a.who === 'MRSB' ? 'Mrs. Bennet sighs.' : 'Nobody is served.', W / 2, SAID, '#ffb09a'); }
      asks = asks.filter(a => a.t <= a.max);
      // tray taps
      // one tap, one thing: the nearest, even while they are changing places
      const under = i => Math.abs(inp.x - trayRect(i).x - 23), at = [0, 1, 2, 3].filter(i => tapIn(trayRect(i))).sort((a, b) => under(a) - under(b))[0];
      ITEMS.forEach((it, i) => {
        if (i === at) {
          const a = asks.find(a => a.item === it.k);
          if (a) { asks.splice(asks.indexOf(a), 1); served++; streak++; G.learned();
            AU.sfx(it.k === 'tea' || it.k === 'coffee' ? 'pour' : 'clink', .8, .94 + Math.min(streak, 8) * .03);
            const r = trayRect(i); burst(r.x + r.w / 2, r.y + 12, 7);
            cheer('', inp.x, inp.y, Math.min(streak - 1, 9)); pop(streak === 5 ? 'How well you manage, Lizzy.' : streak === 9 ? 'Even Mrs. Bennet had nothing to add.' : 'Thank you.', W / 2, SAID, GOLD); }
          else { G.composure -= .08 / G.kind; streak = 0; AU.sfx('wrong', .5); pop('Not that, Lizzy!', W / 2, 160, '#d08a70'); }
        }
      });
      if (tapIn(beneath())) { if (warned) { G.fail('She looked under the table. Something there looked back, and Mrs. Bennet said it was very ill-bred of her.'); return; } warned = true; streak = 0; G.composure -= .1 / G.kind; AU.sfx('creakstep', .6); pop('Eyes on the table, Lizzy!', W / 2, 262, '#ffb09a'); }
      if (t >= LEN && !knock) G.win();
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      ctx.save(); ctx.translate(0, -tilt * 26);
      drawScene('longbourn_breakfast', t, { z: tilt * .08 });
      // something under Jane's chair
      if (dark > 0) {
        const U = beneath(), cx = U.x + U.w / 2, cy = U.y + U.h / 2;
        const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 46 + dark * 20); g.addColorStop(0, `rgba(0,0,0,${.75 * dark})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(cx - 80, cy - 80, 160, 160);
      }
      ctx.restore();
      if (knock && !knock.answered) rect(0, 0, W, H, '#000', .25 * dark);
      // requests
      for (const a of asks) { const q = bubble(a.who, a.text, 6, slots[a.slot].y, { w: 168, size: 11.5, timer: 1 - a.t / a.max }), it = ITEMS.find(i => i.k === a.item); img(it.img, q.x + q.w - 29, q.y + q.h / 2 - 15, { s: .23 }); }
      // tray
      box(4, 326, W - 8, 52, { fill: 'rgba(12,9,7,.82)' });
      ITEMS.forEach((it, i) => {
        const r = trayRect(i), hot = inp.down && inRect(inp.x, inp.y, r);
        img(it.img, r.x + r.w / 2 - 17, r.y + 1 + (hot ? 1 : 0), { s: .27 });
        txt(it.label, r.x + r.w / 2, r.y + r.h - 1, { align: 'center', size: 10.5, sc: true, color: '#f0e2c4' });
      });
      if (knock && !knock.answered) {
        const a = clamp(knock.t * 3, 0, 1);
        alarm(knock.t > 3 ? 'It is still knocking.' : 'Something is knocking.', 108);
        button(PROMPT, 'Will you take tea or coffee?', { pulse: true, size: 13, a, sc: false });
        if (G.teach || knock.t > 2.4) coach('tap', W / 2 + 74, PROMPT.y + 26); // upon the button, and the only hand there is
      }
      if (G.state === 'play') {
        meter(W - 78, 12, 70, 1 - G.t / LEN, 'Breakfast', { color: GOLD, labelColor: '#e0d2b4', back: true });
        if (G.teach && asks.length && !(knock && !knock.answered)) { const r = trayRect(ITEMS.findIndex(it => it.k === asks[0].item)); coach('tap', r.x + r.w / 2, r.y + 14); }
      }
    }
  };
  const PROMPT = { x: 14, y: 144, w: W - 28, h: 36 };
  function trayRect(i) { return { x: 10 + px[i] * 50, y: 330, w: 46, h: 44 }; }
  return MiniGame(cfg, onWin);
};
