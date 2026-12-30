// only upon the page that shows every moment (tools/build_gallery.py): plays one moment, when the page round it asks for one
'use strict';
{
  let asked = null, now = null, poke = 0; const tell = m => { try { parent.postMessage(m, '*'); } catch (e) { } };
  Object.assign(KNOWN, { warned: true, asked: true, soft: false, touches: Math.max(60, KNOWN.touches | 0), right: Math.max(50, KNOWN.right | 0), minutes: Math.max(3, KNOWN.minutes | 0), visits: 2, invited: 1 });
  const find = id => FIXED.list.concat(LOOSE).find(m => (LOOSE.includes(m) ? 'l_' : 'f_') + m.id === id);
  addEventListener('message', e => { const d = e.data; if (!d || typeof d !== 'object') return; if (d.show) asked = d; if (d.stop) { asked = null; now = null; HA.D.on = false; if (HA.clear) HA.clear(); FX.fadeCb = null; go(Blank); } });
  const Blank = () => ({ draw() { rect(0, 0, W, H, '#050403'); }, update() { } });
  const begin = d => { const m = find(d.show); if (!m) return; KNOWN.name = String(d.name || 'Reader').replace(/[^\p{L} '-]/gu, '').slice(0, 10) || 'Reader'; HA.D.on = false; HA.D.last = null; HA.D.shocks = {}; HA.often = false; if (HA.clear) HA.clear(); KNOWN.msgs = KNOWN.pics = KNOWN.calls = +d.n || 0; now = { m, t: 0, loose: LOOSE.includes(m) }; FX.fadeCb = null; showMoment(m); tell({ playing: d.show }); };
  // whatever a moment waits for (that somebody has touched the screen; that the game is being played; that it is over) is seen to
  setInterval(() => {
    if (!HA.ready) return; if (asked && started_) { const d = asked; asked = null; begin(d); } if (!now) return; now.t += .05; const m = now.m, G = window.__G; if (HA.D.last && HA.D.last.id === m.id) now.met = true; if (!now.loose || now.met) return;
    if (!HA.touch) HA.touch = { x: 150, y: 300, t: HA.t }; HA.touch.t = HA.t; if (HA.mode !== 'game' || !G || HA.modeT < .6) return;
    if (m.event === 'pause') { if (!now.p && now.t > 2.5) { now.p = 1; G.state = 'play'; MODE.pause(); } return; }
    if (G.state === 'intro' && !m.where.includes('howto')) { G.state = 'play'; if (G.cfg.start) G.cfg.start(G); } if (m.where.includes('result') && !m.where.includes('play') && G.state === 'play' && G.t > .3 && !now.w) { now.w = 1; G.t = 9; G.win(); }
  }, 50);
  let started_ = false; const first = () => { AU.unlock(); started_ = true; const v = document.getElementById('veil'); if (v) v.remove(); };
  const wait = setInterval(() => { if (!HA.ready) return; clearInterval(wait); const v = document.getElementById('veil'); v.textContent = 'Touch to begin. There is sound.'; v.addEventListener('click', first, { once: true }); tell({ ready: true }); }, 100);
}
