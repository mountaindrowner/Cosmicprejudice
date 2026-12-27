// dev.js: for whoever is trying the game. A way to any chapter, and to any scene or game in it, without playing up to it.
// To take it out: remove its line from index.html. Nothing else knows about it.
'use strict';
{
  let c = 0, rows = [], page = 0; const PER = 9;
  const gameName = id => (GAME_LIST.find(g => g && g[0] === id) || [0, 0, id])[2];
  // everything in a chapter, in order: its card, every room of every scene, and its games
  function list(ch) {
    const out = []; for (let i = cardStep(ch); i < FLOW.length && !(FLOW[i].card !== undefined && FLOW[i].card !== ch) && !FLOW[i].end; i++) {
      const s = FLOW[i];
      if (s.card !== undefined) out.push({ i, k: 'From the start of the chapter' });
      else if (s.game) out.push({ i, k: gameName(s.game), game: true });
      else if (s.ask) out.push({ i, k: gameName(s.ask), game: true });
      else (DATA.script.cuts[s.cut] || []).forEach((p, n) => { if (!p.lines.length) return; const at = LOC[p.bg] || LOC[p.bg.replace(/_(low|e|b)$/, '')] || out.at(-1) && out.at(-1).at || CHAPTERS[ch].title; out.push({ i, from: n ? p.lines[0][0] : undefined, k: at, at }); });
    }
    // two scenes together in one room are told apart by a number
    out.forEach((r, i) => { if (r.game || !i) return; const n = out.slice(0, i).filter(q => q.at === r.at).length; if (n) r.k += ` (${n + 1})`; }); return out;
  }
  const show = n => { c = (n + CHAPTERS.length) % CHAPTERS.length; rows = list(c); page = 0; };
  function jump(r) {
    AU.unlock(); SAVE.max = c;
    go(() => { const s = FLOW[r.i]; if (!s.ask) return stepMode(r.i, r.from); FREE = false; SAVE.put(r.i); return GAMES[s.ask](() => go(() => stepMode(r.i + 1))); }); // a bonus game is gone to, not asked about
  }
  function Skip() {
    let t = 0; const at = SAVE.step; show(at >= 0 ? chapterOf(at) : c);
    const arrow = (x, d) => { const r = { x, y: 34, w: 34, h: 34 }, hit = button(r, '', {}); ctx.save(); ctx.fillStyle = '#e8dabc'; ctx.beginPath(); ctx.moveTo(x + 17 + d * 6, 51); ctx.lineTo(x + 17 - d * 5, 44); ctx.lineTo(x + 17 - d * 5, 58); ctx.fill(); ctx.restore(); return hit; };
    return { dev: () => rows, update(dt) { t += dt; }, draw() {
      drawScene('title', t); rect(0, 0, W, H, '#000', .84); box(6, 6, W - 12, H - 12); txt('Dev skip', W / 2, 26, { align: 'center', size: 13, sc: true, color: DIM });
      if (arrow(13, -1)) show(c - 1); if (arrow(W - 47, 1)) show(c + 1);
      const TS = { size: 14, italic: true }, name = CHAPTERS[c].title; txt('Chapter ' + (ROMAN[c] || c + 1), W / 2, 47, { align: 'center', size: 14, sc: true, color: GOLD }); txt(name, W / 2, 63, { align: 'center', ...TS, size: Math.min(14, 14 * 116 / measure(name, TS)), color: INK });
      const pages = Math.ceil(rows.length / PER);
      rows.slice(page * PER, page * PER + PER).forEach((r, i) => {
        const y = 76 + i * 29.5, b = { x: 13, y, w: W - 26, h: 26 }, hit = button(b, '', {}), S = { size: 13, italic: !r.game }; txt(r.game ? 'Game' : i + page ? 'Scene' : 'Card', 20, y + 17, { size: 10, sc: true, color: r.game ? '#ffd890' : DIM });
        txt(r.k, 54, y + 17.5, { ...S, size: Math.min(13, 13 * 140 / measure(r.k, S)), color: INK }); if (hit && !FX.fadeCb) jump(r); });
      if (button({ x: 13, y: 345, w: 80, h: 26 }, 'BACK', { size: 12, color: '#d0c2a4' })) go(Title);
      if (pages > 1 && button({ x: W - 93, y: 345, w: 80, h: 26 }, 'MORE', { size: 12 })) page = (page + 1) % pages;
    } };
  }
  const title = Title; Title = open => {
    const M = title(open), draw = M.draw; let t = 0; const up = M.update; M.update = dt => { t += dt; up(dt); };
    M.draw = () => { const plain = !open; draw(); if (plain && t > 1.2 && !(M.sub && M.sub()) && !(typeof Door !== 'undefined' && Door.busy) && button({ x: W - 78, y: 5, w: 73, h: 24 }, 'DEV SKIP', { size: 11, pad: 4, fill: 'rgba(20,12,8,.8)' })) { AU.unlock(); go(Skip); } }; return M;
  };
}
