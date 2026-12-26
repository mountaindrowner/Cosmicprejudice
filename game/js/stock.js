// stock.js: what is fetched, and when. The title and Chapter I come first, and the player may begin at once; everything else follows while they play.
// Whoever gets ahead of it (another chapter, the parlour games) is shown a short wait, never a room without its picture.
// Only the main page has this file. Without it, main.js fetches everything before the first touch, as Nacht does.
'use strict';
const Stock = (() => {
  // the pictures with a file of their own that the title and Chapter I use (the small ones are in imgpack.js already). tools/qa/first.js checks this list by playing without the rest
  const PICS = new Set('title tt_sky tt_lawn tt_tree tt_house longbourn_ext longbourn_drawing longbourn_breakfast chaise k_drawer coffeepot'.split(' '));
  const PORTS = new Set('MRSB MRB KITTY LYDIA JANE MARY LONG ELIZ'.split(' '));
  const first = n => PICS.has(n) || (typeof IMGPACK !== 'undefined' && !!IMGPACK[`assets/img/${n}.png`]);
  const S = { first, firstPort: c => PORTS.has(c), all: false, done: 0, of: 1 }, packs = {};
  // the recordings of a story scene lie in one file
  const packOf = i => { const s = FLOW[i], l = s && s.cut && (DATA.script.cuts[s.cut] || [{ lines: [] }])[0].lines[0], p = l && DATA.pack[AU.voUrl(l[0])]; return p && p[0]; };
  const fetchPack = n => packs[n] || (packs[n] = { ok: false, p: AU.pack(n).then(() => { packs[n].ok = true; }, () => { delete packs[n]; }) });
  const chapterOne = i => typeof i === 'number' && i < cardStep(1);
  S.ready = need => { if (!S.all && !chapterOne(need)) return false; const n = typeof need === 'number' && packOf(need); return !n || !!(packs[n] && packs[n].ok); };

  // after the title is up: first the voices of the next scene, then the rest, eight at a time
  S.rest = async (pics, ports, sounds) => {
    const at = SAVE.step, far = at >= cardStep(1), near = packOf(far ? at : 1), room = pics.concat(ports);
    S.of = room.length;
    if (near) await fetchPack(near).p; // the voices of the scene that comes next, by themselves
    const jobs = [...(far ? [] : sounds), ...room.map(f => () => f().then(() => { S.done++; })), ...(far ? sounds : [])]; let left = room.length;
    await Promise.all(Array.from({ length: 8 }, async () => { for (let j; j = jobs.shift();) { await j().catch(() => 0); if (S.done >= left) S.all = true; } }));
    S.all = true;
    for (const n of new Set(Object.keys(DATA.script.game_lines).map(k => (DATA.pack[AU.voUrl(k)] || [])[0]).filter(Boolean))) await AU.pack(n).catch(() => 0); // what is said in the games
  };

  // about to go somewhere: null if everything for it is here, otherwise the wait
  S.wait = (make, need) => {
    if (typeof need === 'number') { const n = packOf(need); if (n) fetchPack(n); const ahead = [1, 2, 3].map(k => packOf(need + k)).find(Boolean); if (ahead) setTimeout(() => S.all && fetchPack(ahead), 4000); }
    if (S.ready(need)) return null;
    let t = 0, gone = false; const n = typeof need === 'number' && packOf(need);
    return {
      update(dt) { t += dt; if (n && !packs[n] && Math.floor(t / 3) !== Math.floor((t - dt) / 3)) fetchPack(n); // it failed: asked for again
        if (!gone && (S.ready(need) || t > (S.all || chapterOne(need) ? 15 : 90))) { gone = true; if (t < .3) setMode(make()); else go(make, true); } }, // hardly a wait at all: straight in, out of the dark // rather without a voice than not at all
      draw() {
        rect(0, 0, W, H, '#0b0907'); const a = clamp(t * 1.5 - .3, 0, 1);
        txt('A candle is being lit...', W / 2, H / 2 - 12, { align: 'center', size: 14, italic: true, color: INK, a });
        rect(W / 2 - 50, H / 2 + 4, 100, 1, 'rgba(201,164,106,.25)'); rect(W / 2 - 50, H / 2 + 4, 100 * (S.all || chapterOne(need) ? 1 - 1 / (1 + t) : S.done / S.of), 1, GOLD, a);
        drawPost();
      },
    };
  };
  return S;
})();
