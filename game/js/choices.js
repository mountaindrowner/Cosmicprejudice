// choices.js: five places, in the quiet chapters, where one may choose what Elizabeth says. Whoever she says it to answers accordingly, and
// nothing whatever comes of it. The first words of each are the book's own (both lines are in the script already); the others are here.
'use strict';
// line: { reply: the line that answers it, order: how the three are laid out, says: [ [her words, how], [the answer, how] ] for B and for C }
const CHOICES = {
  c3a_02: { reply: 'c3a_03', who: 'CHAR', order: [1, 0, 2], says: { // Lucas Lodge, the morning after
    B: [['Do you mean where I am not handsome enough to tempt him?', 'archly'], ['I mean where he offered to take you to your mother. You have told it three times, and left it out of all of them.', 'drily, fond']],
    C: [['The carpet has quite as good a claim to it as Mr. Darcy.', 'laughing'], ['The carpet did not offer to take you away from Mr. Darcy. It was the other way about.', 'very level, deadpan']] } },
  c9b_06: { reply: 'c9b_07', who: 'MRSG', order: [2, 1, 0], says: { // Gracechurch Street: Mr. Wickham and Miss King
    B: [['Ten thousand pounds have given her freckles a great deal of expression.', 'lightly, a little sharp'], ['A month ago, my dear, you would have told me that it was he who had the expression.', 'gently amused']],
    C: [['I think him exactly as right as he was at Christmas.', 'light, defensive'], ['At Christmas you had not been asked to do without him. I think that you do it very well.', 'warmly, kind']] } },
  c14a_09: { reply: 'c14a_10', who: 'MRB', order: [0, 2, 1], says: { // the library: whether Lydia is to go
    B: [['Then keep her here, papa, because I ask it.', 'quiet, in earnest'], ['My dear, you have never asked me for anything so expensive. Let her go. Colonel Forster is a sensible man, and the sea has had a great deal of practice with young ladies.', 'indolent, affectionate, dry']],
    C: [['There was something in the sky at Meryton, papa, and he was not surprised at it.', 'low, uneasy'], ['Then he is the only man in the regiment who was not. I begin to think her very well protected. Let her go, Lizzy.', 'dry, amused']] } },
  c18b_08: { reply: 'c18b_09', who: 'WICK', order: [1, 2, 0], says: { // the shrubbery: Mr. Wickham, married
    B: [['Very well. She says that you were a long time below stairs.', 'civil, very even'], ['A matter of business. One does not like to be hurried, you know, in going through an old account.', 'easy, charming, a shade too quick']],
    C: [['Very well. She was surprised to find that you had so many friends.', 'civil, dry'], ['I have been uncommonly fortunate in them. I ask myself every morning what I can have done to deserve it.', 'warm, modest, all charm']] } },
  c21b_03: { reply: 'c21b_04', who: 'DARCY', order: [0, 1, 2], says: { // the bridge
    B: [['By the road! We should have been an hour longer about it.', 'laughing, happy'], ['I had hoped for two.', 'low, dry, tender']],
    C: [['Are you more afraid of the bridge, sir, or of me?', 'teasing, tender'], ['The bridge has never refused me.', 'gravely, then a smile in it']] } },
};
const Says = {
  get kept() { try { return JSON.parse(STORE.getItem('tnso_said') || '{}') || {}; } catch (e) { return {}; } },          // what was said last, at each
  get heard() { try { return JSON.parse(STORE.getItem('tnso_heard') || '{}') || {}; } catch (e) { return {}; } },          // and everything that has been tried
  say(id, k) { STORE.setItem('tnso_said', JSON.stringify({ ...Says.kept, [id]: k })); const h = Says.heard; h[id] = [...new Set([...(h[id] || ''), k])].join(''); STORE.setItem('tnso_heard', JSON.stringify(h)); },
  of(id) { const c = CHOICES[id]; return c ? { at: id, n: 0 } : (q => q && { at: q, n: 1 })(Object.keys(CHOICES).find(q => CHOICES[q].reply === id)); },
  line(L) { const o = Says.of(L[0]); if (!o) return L; const k = Says.kept[o.at], s = k && CHOICES[o.at].says[k]; return s ? [L[0] + k, L[1], s[o.n][0], s[o.n][0], L[4]] : L; },    // the line as it is really spoken
  urls(id) { const o = Says.of(id); return o ? Object.keys(CHOICES[o.at].says).map(k => AU.voUrl(id + k)) : []; },
};
// what may be said: the last thing said to her, and three slips to choose from. top: where the panel begins, once it has been drawn
function choicePanel(id, asked, text) {
  const C = CHOICES[id], all = ['', 'B', 'C'].map(k => ({ k, s: k ? C.says[k][0][0] : text })), opts = C.order.map(i => all[i]), heard = Says.heard[id] || '', TS = { size: 14 }, QS = { size: 12.5, italic: true };
  let t = 0, laid = null, sent = -1, st = 0, out = null; const PADX = 11;
  const lay = () => { const q = asked ? even(asked[1], W - 44, QS) : []; let y = 0; const rows = opts.map(o => { const ls = even(o.s, W - 44, TS), h = Math.max(30, ls.length * 16 + 12); const r = { ...o, ls, y, h }; y += h + 5; return r; }); const qh = q.length ? 15 + q.length * 14 + 5 : 0; laid = { q, qh, rows, top: H - 8 - y - 20 - qh }; };
  const pick = i => { if (sent >= 0) return; sent = i; Says.say(id, opts[i].k || 'A'); AU.sfx('page', .6, 1.1); };
  const P = { get top() { if (!laid) lay(); return laid.top; }, get done() { return out; },
    update(dt) { t += dt; if (sent >= 0) { st += dt; if (st > .5) out = opts[sent].k || 'A'; return; } if (t < .45) return; if (inp.hit.Space || inp.hit.Enter) return pick(opts.findIndex(o => !o.k)); if (AUTO && t > 45) pick(opts.findIndex(o => !o.k)); },
    draw() {
      if (!laid) lay(); const { q, qh, rows, top } = laid; box(4, top, W - 8, H - top - 4, { fill: 'rgba(12,9,7,.95)' }); let y = top + 15;
      if (q.length) { txt(asked[0], 13, y, { size: 11, sc: true, color: GOLD }); q.forEach((l, i) => txt(l, 13, y + 15 + i * 14, { ...QS, color: '#cfc2a4' })); y += qh; rect(13, y - 11, W - 26, .7, '#5a4526'); }
      txt('What does Elizabeth say?', W / 2, y + 2, { align: 'center', size: 13.5, italic: true, color: GOLD }); y += 10;
      rows.forEach((r, i) => {
        const a = easeOut(clamp((t - .12 - i * .1) * 4, 0, 1)), chosen = sent === i, gone = sent >= 0 && !chosen ? clamp(1 - st * 4, 0, 1) : 1, R = { x: 11, y: y + r.y, w: W - 22, h: r.h }, down = sent < 0 && inp.down && inRect(inp.x, inp.y, R); ctx.save(); ctx.globalAlpha = a * gone; ctx.translate((1 - a) * 14, down ? 1 : 0);
        const g = ctx.createLinearGradient(0, R.y, 0, R.y + R.h); g.addColorStop(0, chosen || down ? '#fff3d2' : '#efe2c2'); g.addColorStop(1, chosen || down ? '#ecd49a' : '#d8c49a'); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(R.x + 1.5, R.y + 2, R.w, R.h); ctx.fillStyle = g; ctx.fillRect(R.x, R.y, R.w, R.h); ctx.strokeStyle = chosen ? '#ffcf70' : '#8a6a38'; ctx.lineWidth = chosen ? 1.8 : .8; ctx.strokeRect(R.x + .5, R.y + .5, R.w - 1, R.h - 1); ctx.strokeStyle = 'rgba(120,86,40,.4)'; ctx.lineWidth = .6; ctx.strokeRect(R.x + 3, R.y + 3, R.w - 6, R.h - 6);
        r.ls.forEach((l, n) => txt(l, W / 2, R.y + R.h / 2 + 4.6 - (r.ls.length - 1) * 8 + n * 16, { align: 'center', ...TS, color: '#24140a', shadow: false })); if (heard.includes(r.k || 'A')) txt('\u2713', R.x + R.w - 9, R.y + R.h - 6, { align: 'center', size: 9, color: '#8a6428', shadow: false }); ctx.restore(); // it has been tried before
        if (sent < 0 && t > .45 && tapIn(R)) pick(i);
      });
    },
    dbg: () => ({ id, sent, t, opts: opts.map((o, i) => ({ k: o.k || 'A', s: o.s, y: laid ? laid.top + 25 + laid.qh + laid.rows[i].y + laid.rows[i].h / 2 : 0 })) }) };
  return P;
}
