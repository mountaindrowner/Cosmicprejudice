// after.js: rooms that remember what has been said in them. Once the eye has opened over Meryton the clouds go round where it was, in every
// later view of the street; and in the great glass at Netherfield the company dances with us, until the line at which every couple has stopped.
'use strict';
const AFTER = { sky: 0, lid: 1, t: 0, still: 0 };
{
  const SKY = { c6a_07: .95, c6a_08: .8, c6a_11: .5, c6b_01: .42, c6b_02: .42, c6b_03: .42, c6b_04: .42, c6b_05: .42 };
  const STOPPED = /^c7a_1[3-7]$/, GLASS = { x: 31, y: 70, w: 83, h: 126 };
  // [lady, gentleman, x, y of their feet, height of a gentleman there, where in the dance]
  const SET = [['lady1', 'gent1b', 44, 182, 25, .1], ['kitty', 'gent2', 63, 181, 25, 1.4], ['lady3b', 'gent3', 83, 181, 25, 2.6], ['partnerb', 'goulding', 102, 182, 25, 3.7],
    ['jane', 'bingley', 41, 197, 33, .8], ['lady1c', 'gent3b', 105, 197, 33, 2.2]];
  let line = null, at = 0, was = 0;
  const draw = drawScene; drawScene = (n, t, o) => {
    draw(n, t, o); const now = performance.now() / 1000, dt = Math.min(.05, Math.max(0, now - was)); was = now; if (n !== 'meryton' && n !== 'nf_ball') return;
    const l = window.CUT_LINE; if (l !== line) { line = l; at = now; }
    if (n === 'meryton') { AFTER.sky += clamp((SKY[l] || 0) - AFTER.sky, -dt * .5, dt * (SKY[l] ? 1.4 : .5)); const w = now - at - 1.25; AFTER.lid = l === 'c6a_07' && w > 0 && w < .5 ? Math.abs(w - .25) * 4 : 1; return; } // it has winked at Denny
    const stop = STOPPED.test(l || ''); AFTER.still = clamp(AFTER.still + (stop ? dt * 2.2 : -dt), 0, 1); if (!stop) AFTER.t += dt; const u = AFTER.t, q = AFTER.still, g = GLASS;
    ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); ctx.beginPath(); ctx.rect(g.x, g.y, g.w, g.h); ctx.clip();
    const veil = ctx.createLinearGradient(0, 160, 0, 196); veil.addColorStop(0, 'rgba(44,32,24,0)'); veil.addColorStop(.45, 'rgba(44,32,24,.8)'); veil.addColorStop(1, 'rgba(38,27,20,.95)'); ctx.fillStyle = veil; ctx.fillRect(g.x, 160, g.w, 40);
    const light = tall => `brightness(${lerp(tall > 30 ? .82 : .68, tall > 30 ? .6 : .48, q).toFixed(2)}) sepia(${lerp(.45, .1, q).toFixed(2)}) saturate(${lerp(.6, .3, q).toFixed(2)})`;
    for (const [a, b, x, y, tall, ph] of SET) { // a turn about each other, and half a turn, and on; or, both of them, looking out
      const w = u * 1.5 + ph, c = Math.cos(w), s = Math.sin(w), hop = stop ? 0 : -Math.abs(Math.sin(u * 3.67 + ph)) * 1.6;
      const two = [[a, 1], [b, -1]].map(([id, k]) => ({ id, x: x + (stop ? k * -tall * .19 : k * c * tall * .24), y: y + (stop ? 0 : k * s * 2), dir: stop ? 'S' : Guests.quarter(-k * s, k * c * .9), k })).sort((p, r) => p.y - r.y);
      for (const p of two) Guests.draw(p.id, p.x, p.y + hop, { tall, dir: p.dir, walk: stop ? undefined : u * 1.1 + p.k * .25, shadow: false, filter: light(tall) });
    }
    // and nearest of all, their own two selves, when they are spoken of
    const own = clamp(l === 'c7a_14' || l === 'c7a_15' ? (now - at) * 1.6 : l === 'c7a_16' || l === 'c7a_17' ? 1 : 0, 0, 1), turned = l !== 'c7a_14' || now - at > 3.2; if (own) { Guests.draw('eliz', 62, 207, { tall: 52, dir: turned ? 'E' : 'S', a: own, shadow: false, filter: 'brightness(.9) saturate(.75)' }); Guests.draw('darcy', 82, 207, { tall: 52, dir: turned ? 'W' : 'S', a: own, shadow: false, filter: 'brightness(.85) saturate(.75)' }); }
    if (q) { ctx.globalAlpha = q; const cold = ctx.createLinearGradient(g.x, g.y, g.x + g.w, g.y + g.h); cold.addColorStop(0, 'rgba(120,150,170,.24)'); cold.addColorStop(1, 'rgba(40,60,84,.36)'); ctx.fillStyle = cold; ctx.fillRect(g.x, g.y, g.w, g.h); }
    ctx.restore();
  };
}
