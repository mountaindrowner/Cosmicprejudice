// names.js: it knows how to say some names. It never says one where it ought to be said: there the name is only written, and nobody speaks it.
// Once, a good while afterwards, when there is nothing about names upon the screen, somebody says it, somewhere else in the house; and never again.
'use strict';
const SPOKEN = {'189d0b8': '189d0b8', '1sr1k9w': '189d0b8', '16vur74': '189d0b8', 'ouqho7': '189d0b8', '137nv8n': '189d0b8', '12ioi9b': '12ioi9b', 'e4n7r': '12ioi9b', '1opn2j1': '1opn2j1', '14k2x3r': '1opn2j1', '3dbge7': '3dbge7', '1w5oe45': '3dbge7', '18o8396': '18o8396', '12gsr6q': '18o8396', 'kcvgi2': '18o8396', 'uqbk22': 'uqbk22', 'z6575m': 'uqbk22', '12b8nwd': 'uqbk22', '1ftyvcq': 'uqbk22', '1be5896': 'uqbk22', '1uhbycn': '1uhbycn', '1je3u2r': '1uhbycn', '1jdp0h3': '1uhbycn'}; // the names, not in clear: tools/nacht_names.py
const NAMED = (() => {
  const num = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h.toString(36); }; // the same sum is in nacht_names.py
  const N = { id: '', seen: -99, wait: 0, log: [], num, on: true };
  let of = null, word = null;
  const know = () => { of = KNOWN.name; const s = of.toLowerCase().trim(); N.id = SPOKEN[num(s)] || ''; word = N.id ? new RegExp('\\b' + of + '\\b') : null; N.wait = lerp(100, 190, HA.rand()); if (N.id) for (const k of 'bc') AU.load(HA.url(N.url(k))); };
  N.url = k => `nb_n${N.id}_${k}`;
  // wherever the name is written, by whatever way it came there, that is noticed
  const f0 = ctx.fillText; ctx.fillText = function (s) { if (word && word.test(s)) N.seen = HA.t; return f0.apply(ctx, arguments); };
  // a: close by. b: called, from another room. c: talked of, by people who have not noticed you
  const HOW = {
    a: () => { const side = HA.rand() < .5 ? -1 : 1; return { vol: .42, pan: side * .85, low: 3200, wet: .3, rate: .97 }; },
    b: () => ({ vol: .75, wet: 1, low: 1500, pan: (HA.rand() - .5) * 1.2 }),
    c: () => { const p = HA.rand() < .5 ? -.7 : .7; return { vol: .3, pan: [p, p * .4], low: 1900, wet: .35 }; },
  };
  N.say = k => { if (!N.id) return null; const o = HOW[k](); if (HA.soft()) o.vol *= .7; N.last = k; N.log.push({ k, t: HA.t, where: HA.where(), since: HA.t - N.seen }); return HA.sfx(N.url(k), o); };
  const f1 = fxUpdate; fxUpdate = dt => { // once, some way into the story, when the name has not been upon the screen for a good while; and it is not said again
    f1(dt); if (of !== KNOWN.name) know(); if (!N.id || !N.on || HA.trial || !KNOWN.warned || KNOWN.used.includes('called') || HA.chapter() < 7) return; const w = HA.where(), t = HA.t - N.seen;
    if (w !== 'cut' && w !== 'play') return; N.wait -= dt; if (N.wait > 0 || t < 15 || HA.hush > 0 || HA.busy() || stepped || FX.fade > .05 || HA.t - HA.D.lastT < 12 || w === 'cut' && !HA.idle()) return;
    HA.fire(LOOSE.find(m => m.id === 'called'));
  };
  LOOSE.push({ id: 'called', name: 'Somebody says your name, elsewhere', level: 1, kind: 'voice', event: 'name', deck: 'event', from: 7, to: 23, where: ['cut', 'play', 'title'], run() { if (N.id) N.say(HA.rand() < .5 ? 'b' : 'c'); else HA.remark('It does not yet know how to say you.', 3.4); }, at: { cut: 'c1b', line: 'c1b_01' } });
  return N;
})();
