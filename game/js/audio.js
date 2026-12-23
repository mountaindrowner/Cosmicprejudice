// audio.js: Web Audio for voice, music, ambience and sfx
'use strict';
const AU = (() => {
  const AC = new (window.AudioContext || window.webkitAudioContext)();
  const master = AC.createGain(); master.connect(AC.destination);
  const musicBus = AC.createGain(); musicBus.gain.value = .55; musicBus.connect(master);
  const sfxBus = AC.createGain(); sfxBus.gain.value = .9; sfxBus.connect(master);
  const voiceBus = AC.createGain(); voiceBus.gain.value = 1; voiceBus.connect(master);
  const ambBus = AC.createGain(); ambBus.gain.value = .45; ambBus.connect(master);
  const duck = AC.createGain(); duck.connect(musicBus);
  const cache = {};
  let muted = STORE.getItem('tnso_mute') === '1';
  master.gain.value = muted ? 0 : 1;
  let cur = null, curName = 'none', amb = null, ambName = 'none', voice = null;

  const packs = {}; // small sounds lie together in one file: DATA.pack says where
  function bytes(url) {
    const p = DATA.pack[url]; if (!p) return fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); });
    if (!packs[p[0]]) { packs[p[0]] = fetch(`assets/pack/${p[0]}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }); packs[p[0]].catch(() => delete packs[p[0]]); }
    return packs[p[0]].then(b => b.slice(p[1], p[1] + p[2]));
  }
  function load(url) {
    if (!cache[url]) cache[url] = bytes(url).then(b => new Promise((res) => AC.decodeAudioData(b, res, () => res(null)))).catch(() => null).then(b => { if (!b) delete cache[url]; return b; }); // a download that failed may be tried again
    return cache[url];
  }
  const got = {}; // url -> buffer when ready
  function preload(urls) { return Promise.all(urls.map(u => load(u).then(b => { got[u] = b; return b; }))); }
  const sfxUrl = n => `assets/sfx/${n}.mp3`, musUrl = n => `assets/music/${n}.mp3`, voUrl = n => `assets/vo/${n}.mp3`;

  let used = false; // has the player touched anything yet
  function unlock() { used = true; if (AC.state !== 'running') AC.resume(); }
  function sfx(n, vol = 1, rate = 1) {
    const b = got[sfxUrl(n)]; if (!b) { load(sfxUrl(n)).then(x => got[sfxUrl(n)] = x); return; }
    const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
    const g = AC.createGain(); g.gain.value = vol; s.connect(g); g.connect(sfxBus); s.start(); return s;
  }
  function music(n, fade = 1.5) {
    if (n === curName) { if (cur && cur.low) musicVol(1, .3); return; } curName = n; // the same tune goes on, at its proper loudness
    const t = AC.currentTime;
    if (cur) { const c = cur; c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(0, t + fade); setTimeout(() => { try { c.s.stop(); } catch (e) { } }, fade * 1000 + 100); cur = null; }
    if (!n || n === 'none') return;
    load(musUrl(n)).then(b => {
      if (!b || curName !== n) return;
      const s = AC.createBufferSource(); s.buffer = b; s.loop = true;
      const g = AC.createGain(); g.gain.value = 0; s.connect(g); g.connect(duck);
      const t2 = AC.currentTime; g.gain.linearRampToValueAtTime(1, t2 + fade); s.start();
      cur = { s, g, t0: t2, n };
    });
  }
  function ambience(n, vol = 1) {
    if (n === ambName) { ambVol(vol); return; } ambName = n; const t = AC.currentTime;
    if (amb) { const a = amb; a.g.gain.cancelScheduledValues(t); a.g.gain.setValueAtTime(a.g.gain.value, t); a.g.gain.linearRampToValueAtTime(0, t + 1); setTimeout(() => { try { a.s.stop(); } catch (e) { } }, 1100); amb = null; }
    if (!n || n === 'none') return;
    load(sfxUrl(n)).then(b => {
      if (!b || ambName !== n) return;
      const s = AC.createBufferSource(); s.buffer = b; s.loop = true;
      const g = AC.createGain(); g.gain.value = 0; s.connect(g); g.connect(ambBus);
      g.gain.linearRampToValueAtTime(vol, AC.currentTime + 1); s.start(); amb = { s, g };
    });
  }
  function ambVol(v) { if (amb) amb.g.gain.setTargetAtTime(v, AC.currentTime, .25); } // the rain, when it is not raining here
  function setDuck(on) {
    const t = AC.currentTime; duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(duck.gain.value, t);
    duck.gain.linearRampToValueAtTime(on ? .32 : 1, t + (on ? .25 : .8));
  }
  // voice: returns a handle with time() in seconds since start
  function say(id) {
    stopVoice();
    const u = voUrl(id), b = got[u];
    const h = { id, t0: AC.currentTime, dur: (DATA.vo[id] || {}).d || 2, ended: false, src: null };
    if (b) {
      const s = AC.createBufferSource(); s.buffer = b; s.connect(voiceBus); s.start();
      h.src = s; h.dur = b.duration; s.onended = () => { h.ended = true; if (voice === h) setDuck(false); };
      setDuck(true);
    } else { if (DATA.vo[id]) load(u).then(x => got[u] = x); h.silent = true; h.t0 = AC.currentTime; }
    h.time = () => AC.currentTime - h.t0;
    h.done = () => h.ended || (h.silent && h.time() > h.dur) || (!h.src && !h.silent);
    voice = h; return h;
  }
  function stopVoice() { if (voice && voice.src) { try { voice.src.onended = null; voice.src.stop(); } catch (e) { } } if (voice) { voice.ended = true; setDuck(false); } voice = null; }
  function setMuted(m) { muted = m; STORE.setItem('tnso_mute', m ? '1' : '0'); master.gain.setValueAtTime(m ? 0 : 1, AC.currentTime); }
  // how far into the tune we are (for keeping step with it), and how loud it is
  const musicAt = n => cur && cur.n === n ? (AC.currentTime - cur.t0) % cur.s.buffer.duration : null, musicVol = (v, T = .2) => { if (cur) { cur.low = v < 1; const t = AC.currentTime; cur.g.gain.cancelScheduledValues(t); cur.g.gain.setTargetAtTime(v, t, T); } };
  return { AC, musicAt, musicVol, load, preload, unlock, sfx, music, ambience, ambVol, say, stopVoice, setMuted, get voice() { return voice && !voice.done() ? voice : null; }, get used() { return used; }, get muted() { return muted; }, get musicName() { return curName; }, sfxUrl, musUrl, voUrl };
})();
window.AU = AU;
