// ===== 키움월드 소리: 직접 작곡한 배경 음악 + 효과음 (Web Audio로 실시간 합성) =====
window.AU = (() => {
"use strict";
let ac = null, master, mus, sfxB, noise = null, cur = null, curName = "", timer = 0, nextT = 0, step = 0, duck = 1;
const opt = { music: true, sfx: true, vol: 0.8 };
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freq = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); if (!m) return 0; const k = NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12; return 440 * Math.pow(2, (k - 69) / 12); };
function init() {
  if (ac) { if (ac.state === "suspended") ac.resume(); return true; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
  master = ac.createGain(); master.gain.value = opt.vol; master.connect(ac.destination);
  const comp = ac.createDynamicsCompressor(); comp.connect(master);
  mus = ac.createGain(); mus.gain.value = opt.music ? 0.32 : 0; mus.connect(comp);
  sfxB = ac.createGain(); sfxB.gain.value = opt.sfx ? 0.55 : 0; sfxB.connect(comp);
  const len = ac.sampleRate; noise = ac.createBuffer(1, len, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return true;
}
function tone(dest, f, t, dur, type = "square", vol = 0.2, o = {}) {
  if (!f) return;
  const os = ac.createOscillator(), g = ac.createGain();
  os.type = type; os.frequency.setValueAtTime(f, t);
  if (o.slide) os.frequency.exponentialRampToValueAtTime(Math.max(30, o.slide), t + dur);
  if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.5; lg.gain.value = f * 0.012; l.connect(lg); lg.connect(os.frequency); l.start(t + 0.12); l.stop(t + dur + 0.1); }
  const a = o.a || 0.008, r = o.r || Math.min(0.12, dur * 0.5);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a);
  g.gain.setValueAtTime(vol * (o.sus || 0.8), t + Math.max(a, dur - r)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.02);
  let node = g;
  if (o.lp) { const fl = ac.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = o.lp; g.connect(fl); node = fl; }
  os.connect(g); node.connect(dest); os.start(t); os.stop(t + dur + 0.05);
}
function nz(dest, t, dur, vol, fType, fFreq, q = 1) {
  const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
  s.buffer = noise; f.type = fType; f.frequency.value = fFreq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
const DR = {
  k: (d, t) => { tone(d, 140, t, 0.16, "sine", 0.55, { slide: 45, a: 0.002, r: 0.12 }); },
  s: (d, t) => { nz(d, t, 0.14, 0.22, "bandpass", 1800, 0.8); tone(d, 220, t, 0.06, "triangle", 0.1, { slide: 120 }); },
  h: (d, t) => { nz(d, t, 0.04, 0.07, "highpass", 7000); },
  o: (d, t) => { nz(d, t, 0.18, 0.06, "highpass", 6000); },
  D: (d, t) => { tone(d, 95, t, 0.22, "sine", 0.45, { slide: 60, a: 0.002 }); },             // 둠 (북 낮은 소리)
  T: (d, t) => { nz(d, t, 0.05, 0.16, "bandpass", 3200, 2); tone(d, 600, t, 0.03, "sine", 0.06); }, // 텍
  m: (d, t) => { tone(d, 110, t, 0.35, "sine", 0.4, { slide: 70, a: 0.003 }); nz(d, t, 0.2, 0.05, "lowpass", 400); }, // 팀파니
  c: (d, t) => { nz(d, t, 0.9, 0.08, "highpass", 5000); }
};
const CH = { // 화음 표
  C: ["C", "E", "G"], Cm: ["C", "Eb", "G"], D: ["D", "F#", "A"], Dm: ["D", "F", "A"], E: ["E", "G#", "B"], Em: ["E", "G", "B"], F: ["F", "A", "C"], Fm: ["F", "Ab", "C"],
  G: ["G", "B", "D"], Gm: ["G", "Bb", "D"], A: ["A", "C#", "E"], Am: ["A", "C", "E"], Bb: ["Bb", "D", "F"], B: ["B", "D#", "F#"], Eb: ["Eb", "G", "Bb"], Ab: ["Ab", "C", "Eb"]
};
const bars = s => s.trim().split(/\s*\|\s*/).join(" ").split(/\s+/);
// 곡: bpm, 화음(마디당 1개), 멜로디(16분음표 칸), 베이스·반주·북 스타일
const SONGS = {
  title: { bpm: 92, chords: "D Gm D D D Gm Cm D", bass: "half", arp: "slow", drum: "epic", lead: { type: "sawtooth", vol: 0.09, lp: 2600, vib: 1 },
    mel: `D5 - - - A4 - - - Bb4 - A4 - G4 - F#4 - | G4 - - - A4 - - - - - - - . . . . | D5 - - - C5 - Bb4 - A4 - G4 - A4 - Bb4 - | A4 - - - - - - - - - - - . . . . |
          F#4 - G4 - A4 - - - D5 - - - C5 - Bb4 - | A4 - - - G4 - F#4 - G4 - - - - - . . | Eb5 - - - D5 - - - C5 - Bb4 - A4 - G4 - | F#4 - - - G4 - A4 - D4 - - - - - . .` },
  town: { bpm: 112, chords: "G C D G Em C D G", bass: "bounce", arp: "pluck", drum: "light", lead: { type: "square", vol: 0.07, lp: 3200 },
    mel: `G4 - B4 - D5 - B4 - A4 - G4 - E4 - G4 - | A4 - - - - - . . C5 - B4 - A4 - G4 - | E4 - G4 - A4 - B4 - D5 - - - B4 - A4 - | G4 - - - - - - - . . . . . . . . |
          B4 - D5 - E5 - D5 - B4 - A4 - G4 - A4 - | B4 - - - G4 - - - E4 - - - D4 - - - | E4 - G4 - A4 - B4 - A4 - G4 - E4 - D4 - | G4 - - - - - - - . . . . . . . .` },
  desert: { bpm: 120, chords: "E E F E Dm F E E", bass: "drive", arp: "pluck", drum: "darbuka", lead: { type: "square", vol: 0.065, lp: 2800, vib: 1 },
    mel: `E4 - F4 G#4 A4 - G#4 F4 E4 - - - B4 - A4 - | G#4 - A4 - B4 - C5 - B4 - A4 - G#4 - - - | E5 - D5 C5 B4 - C5 - D5 - C5 B4 A4 - - - | G#4 - F4 - E4 - - - - - - - . . . . |
          A4 - B4 C5 D5 - C5 B4 C5 - B4 A4 G#4 - - - | F4 - G#4 - A4 - - - . . A4 - B4 - C5 - | B4 - A4 - G#4 - F4 - E4 - F4 - G#4 - A4 - | E4 - - - - - - - . . . . . . . .` },
  sea: { bpm: 100, chords: "Dm Bb C Dm Dm Bb A A", bass: "half", arp: "fast", drum: "epic", lead: { type: "sawtooth", vol: 0.08, lp: 2400, vib: 1 },
    mel: `A4 - - - D5 - - - F5 - E5 - D5 - C5 - | D5 - - - Bb4 - - - - - - - . . . . | C5 - - - E5 - - - G5 - F5 - E5 - D5 - | E5 - - - A4 - - - - - - - . . . . |
          A4 - D5 - F5 - A5 - G5 - F5 - E5 - D5 - | F5 - - - D5 - - - Bb4 - - - D5 - - - | C#5 - D5 - E5 - F5 - E5 - D5 - C#5 - A4 - | D5 - - - - - - - - - - - . . . .` },
  sinai: { bpm: 72, chords: "Dm Gm Bb A Dm Gm A Dm", bass: "half", arp: "slow", drum: "tymp", lead: { type: "triangle", vol: 0.16, vib: 1 },
    mel: `D5 - - - - - - - F5 - E5 - D5 - - - | Bb4 - - - - - - - . . . . . . . . | D5 - - - F5 - - - G5 - F5 - E5 - D5 - | E5 - - - - - - - . . . . . . . . |
          A5 - - - G5 - F5 - E5 - - - D5 - - - | Bb4 - - - D5 - - - G4 - - - . . . . | C#5 - - - E5 - - - A4 - - - - - - - | D5 - - - - - - - - - - - . . . .` },
  wild: { bpm: 104, chords: "Dm C Bb A Dm C Bb A", bass: "drive", arp: "pluck", drum: "darbuka", lead: { type: "square", vol: 0.065, lp: 2600 },
    mel: `D4 - F4 - A4 - - - G4 - F4 - E4 - D4 - | E4 - - - C4 - - - . . E4 - F4 - G4 - | F4 - - - D4 - - - Bb3 - D4 - F4 - Bb4 - | A4 - - - - - - - . . . . . . . . |
          A4 - - - D5 - - - C5 - Bb4 - A4 - G4 - | G4 - - - E4 - - - C4 - E4 - G4 - - - | F4 - G4 - A4 - Bb4 - A4 - G4 - F4 - D4 - | C#4 - - - E4 - - - A4 - - - - - . .` },
  night: { bpm: 84, chords: "F Dm Bb C F Dm Bb C", bass: "waltz", arp: "slow", drum: "none", lead: { type: "triangle", vol: 0.15, vib: 1 },
    mel: `C5 - - - A4 - - - F4 - - - G4 - A4 - | A4 - - - - - - - . . . . . . . . | Bb4 - - - D5 - - - C5 - - - Bb4 - A4 - | G4 - - - - - - - . . . . . . . . |
          C5 - - - F5 - - - E5 - - - D5 - C5 - | D5 - - - A4 - - - . . A4 - Bb4 - C5 - | D5 - - - Bb4 - - - G4 - - - A4 - Bb4 - | A4 - - - G4 - - - F4 - - - - - . .` },
  battle: { bpm: 150, chords: "Am Am F G Am Am F E", bass: "drive", arp: "fast", drum: "battle", lead: { type: "square", vol: 0.07, lp: 3400 },
    mel: `A4 - A4 - C5 - A4 - E5 - D5 - C5 - B4 - | A4 - - - E4 - - - A4 - B4 - C5 - D5 - | E5 - - - F5 - E5 - D5 - C5 - D5 - E5 - | D5 - - - B4 - - - G4 - - - B4 - - - |
          A4 - C5 - E5 - A5 - G5 - E5 - C5 - E5 - | A4 - - - - - - - . . A4 - B4 - C5 - | F5 - - - E5 - - - D5 - - - C5 - B4 - | G#4 - - - B4 - - - E5 - - - E4 - - -` }
};
const DRUMS = {
  none: "", light: "k . h . . . h . k . h . . . h .", epic: "m . . . . . h . s . . . m . h . ", tymp: "m . . . . . . . . . . . m . . .",
  darbuka: "D . T . T . D . D . T . T T T .", battle: "k . h . s . h . k k h . s . h o"
};
function build(name) {
  const S = SONGS[name]; const ch = S.chords.split(" "); const mel = bars(S.mel); const n = ch.length * 16;
  const bass = [], arp = [];
  for (let b = 0; b < ch.length; b++) {
    const c = CH[ch[b]], r2 = c[0] + "2", r3 = c[0] + "3", f2 = c[2] + (["A", "B", "Bb", "G#", "Ab"].includes(c[2]) ? "2" : "3");
    for (let i = 0; i < 16; i++) {
      let bn = "."; if (S.bass === "half") bn = i === 0 ? r2 : i === 8 ? r2 : "-";
      else if (S.bass === "drive") bn = i % 2 === 0 ? (i % 8 === 6 ? r3 : r2) : ".";
      else if (S.bass === "bounce") bn = i % 4 === 0 ? (i % 8 === 0 ? r2 : f2) : ".";
      else if (S.bass === "waltz") bn = i === 0 ? r2 : i === 6 ? f2 : i === 10 ? f2 : ".";
      bass.push(bn);
      const tones = [c[0] + "4", c[1] + "4", c[2] + "4", c[0] + "5"];
      let an = "."; if (S.arp === "pluck") an = i % 2 === 0 ? tones[(i / 2) % 4] : ".";
      else if (S.arp === "fast") an = tones[i % 4];
      else if (S.arp === "slow") an = i % 4 === 0 ? tones[(i / 4) % 3] : ".";
      arp.push(an);
    }
  }
  return { S, n, mel, bass, arp, drum: DRUMS[S.drum].split(/\s+/).filter(Boolean) };
}
const CACHE = {};
function len(arr, i) { let k = 1; while (arr[(i + k) % arr.length] === "-" && k < 32) k++; return k; }
function sched() {
  if (!cur) return;
  const sp = 60 / cur.S.bpm / 4;
  while (nextT < ac.currentTime + 0.15) {
    const i = step % cur.n, t = nextT, L = cur.S.lead;
    const m = cur.mel[i % cur.mel.length]; if (m && m !== "." && m !== "-") tone(mus, freq(m), t, len(cur.mel, i % cur.mel.length) * sp * 0.95, L.type, L.vol, { lp: L.lp, vib: L.vib && len(cur.mel, i % cur.mel.length) > 3, a: 0.01 });
    const b = cur.bass[i]; if (b && b !== "." && b !== "-") tone(mus, freq(b), t, len(cur.bass, i) * sp * 0.9, "triangle", 0.28, { a: 0.005 });
    const a = cur.arp[i]; if (a && a !== ".") tone(mus, freq(a), t, sp * 0.9, "square", 0.025, { lp: 1800, r: 0.05 });
    if (cur.drum.length) { const d = cur.drum[i % cur.drum.length]; if (DR[d]) DR[d](mus, t); }
    nextT += sp; step++;
  }
}
// ===== 오케스트라 배경 음악 (저작권 없는 클래식 녹음: Musopen 등, 퍼블릭 도메인/CC0) =====
// 지역(node id)마다 다른 곡. 파일이 없으면 아래 합성 음악으로 대신해요.
const FILES = {"title":"title", "camp":"town", "town":"town", "sea":"sea", "marah":"wild", "elim":"oasis", "sin":"journey", "rephidim":"judges", "sinai":"sinai", "cloud":"cloud", "jordan":"river", "jericho":"jericho", "tabor":"canaan", "gaza":"gaza", "battle":"battle"};
let el = null, elName = "";
function playFile(name) {
  const f = FILES[name]; curName = name;
  clearInterval(timer); cur = null; // 합성 음악 멈춤
  if (elName === f && el) { if (opt.music && el.paused) el.play().catch(() => {}); return true; }
  if (el) { const old = el; let v = old.volume; const fd = setInterval(() => { v -= 0.08; if (v <= 0) { clearInterval(fd); old.pause(); } else old.volume = v; }, 60); }
  el = new Audio(`music/${f}.mp3`); elName = f; el.loop = true; el.preload = "auto"; el.volume = Math.min(1, 0.7 * opt.vol + 0.1);
  if (opt.music) el.play().catch(() => {});
  return true;
}
function has(name) { return !!FILES[name]; }
function play(name) {
  if (FILES[name]) { if (curName === name && el && (!opt.music || !el.paused)) return; return playFile(name); }
  if (el) { el.pause(); el = null; elName = ""; }
  if (!SONGS[name] || curName === name) return;
  curName = name;
  if (!init()) return;
  cur = CACHE[name] = CACHE[name] || build(name);
  step = 0; nextT = ac.currentTime + 0.08;
  mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setValueAtTime(0.0001, ac.currentTime); mus.gain.exponentialRampToValueAtTime(opt.music ? 0.32 * duck : 0.0001, ac.currentTime + 0.6);
  clearInterval(timer); timer = setInterval(sched, 30);
}
function stop() { curName = ""; cur = null; clearInterval(timer); if (el) { el.pause(); el = null; elName = ""; } }
const JING = {
  clear: { bpm: 140, n: "G4 C5 E5 G5 - - E5 G5 C6 - - - - - - -", h: "C4 - - - - - - - E4 - - - G4 - - -" },
  level: { bpm: 220, n: "C5 E5 G5 C6 E6 G6 C7 - - -", h: "" },
  death: { bpm: 110, n: "E5 - D5 - C5 - B4 - A4 - - - - -", h: "A3 - - - - - - - E3 - - - - -" },
  quest: { bpm: 200, n: "G5 B5 D6 - -", h: "" },
  portal: { bpm: 240, n: "C5 G5 C6 E6 G6 - -", h: "" },
  boss: { bpm: 120, n: "A3 - A3 - A3 - F3 - - - G3 - - - E3 - - - - -", h: "" }
};
function jingle(k) {
  if (!opt.sfx || !init()) return;
  const J = JING[k]; if (!J) return; const sp = 60 / J.bpm / 2, t0 = ac.currentTime + 0.02;
  const play1 = (s, type, vol) => { const a = s.split(" "); a.forEach((x, i) => { if (x !== "-" && x !== ".") tone(sfxB, freq(x), t0 + i * sp, len(a, i) * sp, type, vol, { a: 0.005 }); }); return a.length * sp; };
  const d = play1(J.n, "square", 0.12); if (J.h) play1(J.h, "triangle", 0.2);
  if (k === "clear" || k === "level") DR.c(sfxB, t0);
  // 배경음 잠깐 줄이기
  if (mus && opt.music) { duck = 0.35; mus.gain.setTargetAtTime(0.32 * duck, ac.currentTime, 0.05); setTimeout(() => { duck = 1; if (opt.music) mus.gain.setTargetAtTime(0.32, ac.currentTime, 0.3); }, d * 1000 + 200); }
}
function sfx(k) {
  if (!opt.sfx || !init()) return;
  const t = ac.currentTime + 0.005, B = sfxB;
  switch (k) {
    case "jump": tone(B, 300, t, 0.14, "square", 0.08, { slide: 700, lp: 2500 }); break;
    case "swing": nz(B, t, 0.12, 0.25, "bandpass", 1400, 0.7); tone(B, 500, t, 0.08, "sine", 0.05, { slide: 200 }); break;
    case "stab": nz(B, t, 0.08, 0.25, "highpass", 2500); break;
    case "arrow": nz(B, t, 0.15, 0.15, "bandpass", 2400, 4); tone(B, 900, t, 0.1, "sine", 0.04, { slide: 400 }); break;
    case "magic": tone(B, 600, t, 0.25, "sine", 0.1, { slide: 1400 }); tone(B, 900, t + 0.05, 0.2, "triangle", 0.06, { slide: 1800 }); break;
    case "fire": nz(B, t, 0.6, 0.3, "lowpass", 900); tone(B, 120, t, 0.5, "sawtooth", 0.08, { slide: 60, lp: 600 }); break;
    case "hit": nz(B, t, 0.1, 0.35, "lowpass", 1500); tone(B, 160, t, 0.1, "square", 0.08, { slide: 70, lp: 900 }); break;
    case "crit": nz(B, t, 0.18, 0.4, "lowpass", 2500); tone(B, 220, t, 0.18, "sawtooth", 0.1, { slide: 60, lp: 1200 }); tone(B, 1200, t, 0.12, "square", 0.04, { slide: 2400 }); break;
    case "hurt": tone(B, 300, t, 0.2, "sawtooth", 0.1, { slide: 90, lp: 1200 }); break;
    case "block": tone(B, 1500, t, 0.15, "square", 0.05, { slide: 900 }); tone(B, 2200, t, 0.1, "sine", 0.05); break;
    case "die": tone(B, 400, t, 0.4, "square", 0.08, { slide: 80, lp: 1500 }); break;
    case "coin": tone(B, 988, t, 0.06, "square", 0.06); tone(B, 1319, t + 0.06, 0.12, "square", 0.06); break;
    case "buy": tone(B, 1319, t, 0.08, "square", 0.06); tone(B, 1568, t + 0.08, 0.08, "square", 0.06); tone(B, 2093, t + 0.16, 0.18, "square", 0.06); break;
    case "heal": [523, 659, 784, 1047].forEach((f, i) => tone(B, f, t + i * 0.06, 0.2, "sine", 0.08)); break;
    case "pray": tone(B, 392, t, 0.8, "sine", 0.06, { a: 0.2 }); tone(B, 587, t, 0.8, "sine", 0.04, { a: 0.25 }); break;
    case "equip": nz(B, t, 0.08, 0.2, "bandpass", 3000, 3); tone(B, 700, t + 0.05, 0.1, "square", 0.04); break;
    case "pop": tone(B, 700, t, 0.1, "sine", 0.08, { slide: 420 }); break;
    case "no": tone(B, 220, t, 0.15, "square", 0.06); tone(B, 180, t + 0.12, 0.18, "square", 0.06); break;
    case "word": tone(B, 784, t, 0.15, "sine", 0.08); tone(B, 1175, t + 0.08, 0.2, "sine", 0.07); break;
    case "step": nz(B, t, 0.03, 0.04, "lowpass", 800); break;
    case "water": nz(B, t, 0.9, 0.12, "bandpass", 700, 0.6); break;
    case "quake": tone(B, 60, t, 0.8, "sawtooth", 0.15, { slide: 35, lp: 200 }); nz(B, t, 0.8, 0.2, "lowpass", 300); break;
    case "horn": tone(B, 233, t, 0.9, "sawtooth", 0.08, { lp: 1200, a: 0.08, vib: 1 }); tone(B, 349, t + 0.3, 0.7, "sawtooth", 0.06, { lp: 1200, a: 0.05 }); break;
    case "boss": jingle("boss"); break;
    case "big": tone(B, 660, t, 0.18, "triangle", 0.08, { slide: 1320 }); break;
    case "lvl": jingle("level"); break;
    case "clear": jingle("clear"); break;
    default: tone(B, 700, t, 0.1, "sine", 0.06, { slide: 420 });
  }
}
function setOpt(o) {
  Object.assign(opt, o);
  if (el) { el.volume = Math.min(1, 0.7 * opt.vol + 0.1); if (opt.music) el.play().catch(() => {}); else el.pause(); }
  if (!ac) return;
  master.gain.value = opt.vol;
  mus.gain.setTargetAtTime(opt.music ? 0.32 : 0.0001, ac.currentTime, 0.1);
  sfxB.gain.value = opt.sfx ? 0.55 : 0;
}
// 탭이 숨으면 소리 멈춤
document.addEventListener("visibilitychange", () => { if (el) { if (document.hidden) el.pause(); else if (opt.music) el.play().catch(() => {}); } if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });
// 휴대폰은 첫 터치 전에는 소리를 막아요: 첫 터치 때 바로 이어서 재생
["pointerdown", "touchstart", "keydown"].forEach(ev => addEventListener(ev, () => { if (el && opt.music && el.paused) el.play().catch(() => {}); }, { capture: true, passive: true }));
return { has, init, play, stop, sfx, jingle, setOpt, opt, get song() { return curName; }, SONGS: Object.keys(SONGS) };
})();
