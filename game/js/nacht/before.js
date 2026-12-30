// before.js: Nacht. The same game, told by something less well-disposed. Loaded straight after core.js, before anything has been read from the store.
// Nothing in the game itself knows of any of this: everything in js/nacht is laid over it from outside. See design/NACHT.md
'use strict';
const NACHT = { name: 'Nacht', last: 23 }; // what it is called, here and nowhere else; and how many chapters of it are made
{ // its own saves, apart from the other game's
  const real = STORE, own = k => 'nacht_' + k;
  STORE = { getItem: k => real.getItem(own(k)), setItem: (k, v) => real.setItem(own(k), v), removeItem: k => real.removeItem(own(k)) };
}
// what it has noticed. Nothing here ever leaves the telephone
const KNOWN = (() => {
  const D = { name: '', used: [], minutes: 0, touches: 0, right: 0, skips: 0, losses: {}, under: 0, sent: 0, away: 0, visits: 0, gone: 0, invited: 0, soft: false, warned: false, seen: 0, ever: [], asked: false, ended: false, falls: 0, after: 0, day: 0, stays: 0, honour: 0, below: 0, phone: 0, msgs: 0, pics: 0, calls: 0 }, S = { ...D };
  try { const o = JSON.parse(STORE.getItem('known') || '{}'); for (const k in D) if (o && typeof o[k] === typeof D[k] && Array.isArray(o[k]) === Array.isArray(D[k]) && o[k] !== null) S[k] = o[k]; } catch (e) { } // a damaged one is forgiven
  S.name = S.name.slice(0, 10);
  S.save = () => { try { STORE.setItem('known', JSON.stringify(S)); } catch (e) { } };
  return S;
})();
