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
  // three levels the player sets, from 0 to 5; 5 is the mix as it was made
  const LEVEL = [0, .12, .28, .5, .75, 1], MIX = { voice: [[voiceBus, 1]], music: [[musicBus, .55]], sfx: [[sfxBus, .9], [ambBus, .45]] };
  const levels = { voice: 5, music: 5, sfx: 5 };
  try { const s = JSON.parse(STORE.getItem('tnso_vol') || '{}') || {}; for (const k in levels) if (Number.isInteger(s[k]) && s[k] >= 0 && s[k] <= 5) levels[k] = s[k]; } catch (e) { }
  const applyLevel = k => MIX[k].forEach(([bus, full]) => { bus.gain.value = full * LEVEL[levels[k]]; });
  Object.keys(levels).forEach(applyLevel);
  function setLevel(k, v) { levels[k] = v; STORE.setItem('tnso_vol', JSON.stringify(levels)); applyLevel(k); }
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
  function play(h, b, from) {
    const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = h.rate || 1; s.connect(voiceBus); s.start(0, from);
    h.src = s; h.t0 = AC.currentTime - from; s.onended = () => { h.ended = true; if (voice === h) setDuck(false); };
    setDuck(true);
  }
  // stop in the middle of a word, and go on from it later: other lines may be heard in between
  function hold() {
    const h = voice; if (!h || h.done()) return null;
    h.at = h.time(); h.held = true; if (h.src) { h.src.onended = null; try { h.src.stop(); } catch (e) { } } voice = null; setDuck(false); return h;
  }
  function release(h) {
    if (!h || !h.held) return; stopVoice(); h.held = false; voice = h; const b = got[voUrl(h.id)];
    if (h.src && b) play(h, b, Math.max(0, h.at - .15)); else h.t0 = AC.currentTime - h.at;
  }
  // voice: returns a handle with time() in seconds since start
  // back: the same words from the end to the beginning, in a voice let down a little
  const turned = {}; function backwards(u, b) { if (turned[u]) return turned[u]; const c = AC.createBuffer(b.numberOfChannels, b.length, b.sampleRate); for (let i = 0; i < b.numberOfChannels; i++) c.copyToChannel(b.getChannelData(i).slice().reverse(), i); return turned[u] = c; }
  function say(id, o = {}) {
    stopVoice();
    const u = voUrl(id), b0 = got[u], b = b0 && o.back ? backwards(u, b0) : b0;
    const h = { id, t0: AC.currentTime, dur: (DATA.vo[id] || {}).d || 2, ended: false, src: null };
    h.rate = o.rate; if (b) { h.dur = b.duration / (o.rate || 1); play(h, b, 0); } else { if (DATA.vo[id]) load(u).then(x => got[u] = x); h.silent = true; h.t0 = AC.currentTime; }
    h.time = () => h.held ? h.at : AC.currentTime - h.t0;
    h.done = () => h.held ? false : h.ended || (h.silent && h.time() > h.dur) || (!h.src && !h.silent);
    voice = h; return h;
  }
  function stopVoice() { if (voice && voice.src) { try { voice.src.onended = null; voice.src.stop(); } catch (e) { } } if (voice) { voice.ended = true; setDuck(false); } voice = null; }
  function setMuted(m) { muted = m; STORE.setItem('tnso_mute', m ? '1' : '0'); master.gain.setValueAtTime(m ? 0 : 1, AC.currentTime); }
  // how far into the tune we are (for keeping step with it), and how loud it is
  const musicAt = n => cur && cur.n === n ? (AC.currentTime - cur.t0) % cur.s.buffer.duration : null, musicVol = (v, T = .2) => { if (cur) { cur.low = v < 1; const t = AC.currentTime; cur.g.gain.cancelScheduledValues(t); cur.g.gain.setTargetAtTime(v, t, T); } };
  return { AC, musicAt, musicVol, load, preload, unlock, sfx, music, ambience, ambVol, say, stopVoice, hold, release, setMuted, setLevel, level: k => levels[k], get voice() { return voice && !voice.done() ? voice : null; }, get used() { return used; }, get muted() { return muted; }, get musicName() { return curName; }, sfxUrl, musUrl, voUrl };
})();
window.AU = AU;
