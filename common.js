// ===== 언쉐이커블 공통: 저장, 캐릭터 그리기, 소리 =====
(() => {
const KEY = "unshakable-v1";
const S = { name: "", col: "#ff6b8b", hat: 1, snd: true, land: {}, world: { lv: 1, exp: 0, w: {} } };
try {
  const s = JSON.parse(localStorage.getItem(KEY) || "{}");
  Object.assign(S, s);
  S.land = S.land || {};
  S.world = Object.assign({ lv: 1, exp: 0, w: {} }, S.world || {});
} catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

const COLORS = ["#ff6b8b", "#ff9f1c", "#ffd23f", "#2ec4b6", "#3a86ff", "#8338ec", "#06d6a0", "#f4f1ea"];
const HATS = ["없음", "별 머리핀", "성탄 모자", "목자 두건", "작은 왕관", "헤드폰"];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function star(c, x, y, r, inner = 0.48, n = 5, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r * inner : r, a = rot + i * Math.PI / n;
    c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  c.closePath();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
}

// 캐릭터: (x, y)는 발 위치. o = {col, hat, dir, pose, t, s, look, hair, beard, skin, staff, robe}
function hero(c, x, y, o = {}) {
  const s = o.s || 1, d = o.dir || 1, t = o.t || 0, pose = o.pose || "idle";
  const col = o.col || "#ff6b8b", skin = o.skin || "#ffe0c2", hair = o.hair || "#4a3426";
  c.save(); c.translate(x, y); c.scale(s * d, s);
  if (o.alpha != null) c.globalAlpha = o.alpha;
  const slide = pose === "slide";
  if (slide) c.scale(1.15, 0.62);
  const bob = pose === "idle" ? Math.sin(t * 3) * 1 : (pose === "run" || pose === "walk") ? Math.abs(Math.sin(t * 14)) * -2 : 0;
  // 그림자 없이, 다리
  const sw = (pose === "run" || pose === "walk") ? Math.sin(t * (pose === "run" ? 20 : 13)) : 0;
  c.fillStyle = "#3b3355";
  if (pose === "jump" || pose === "fall") {
    rr(c, -8, -13, 7, 9, 3); c.fill(); rr(c, 2, -11, 7, 9, 3); c.fill();
  } else if (pose === "climb") {
    const k = Math.sin(t * 10) * 3;
    rr(c, -8, -12 + k, 7, 11, 3); c.fill(); rr(c, 2, -12 - k, 7, 11, 3); c.fill();
  } else {
    rr(c, -8 + sw * 4, -11, 7, 11, 3); c.fill(); rr(c, 2 - sw * 4, -11, 7, 11, 3); c.fill();
  }
  c.translate(0, bob);
  // 몸
  if (o.robe) { c.fillStyle = col; c.beginPath(); c.moveTo(-12, -27); c.lineTo(12, -27); c.lineTo(15, -6); c.lineTo(-15, -6); c.closePath(); c.fill(); }
  c.fillStyle = col; rr(c, -12, -29, 24, 20, 8); c.fill();
  c.fillStyle = shade(col, -0.18); rr(c, -12, -14, 24, 5, 2); c.fill();
  // 가슴 별
  if (!o.robe) { c.fillStyle = "rgba(255,255,255,.85)"; star(c, 3, -21, 4.2); c.fill(); }
  // 팔
  const arm = pose === "climb" ? -1 : (pose === "jump" ? -0.8 : sw);
  c.fillStyle = shade(col, -0.08);
  c.beginPath(); c.arc(-12 - arm * 2, -20 + (pose === "climb" ? -8 : 0), 4.2, 0, 7); c.fill();
  c.beginPath(); c.arc(12 + arm * 2, -20 + (pose === "climb" || pose === "jump" ? -8 : 0), 4.2, 0, 7); c.fill();
  if (o.staff) { c.strokeStyle = "#8a5a2b"; c.lineWidth = 3; c.beginPath(); c.moveTo(16, -60); c.lineTo(16, 0); c.stroke(); c.beginPath(); c.arc(12, -60, 4, -0.2, Math.PI, true); c.stroke(); }
  // 머리
  const hy = -43;
  c.fillStyle = skin; c.beginPath(); c.arc(0, hy, 16, 0, 7); c.fill();
  // 머리카락
  c.fillStyle = hair;
  c.beginPath(); c.arc(0, hy - 1, 16.6, Math.PI * 1.02, Math.PI * 1.98); c.fill();
  c.beginPath(); c.moveTo(-16, hy - 2); c.quadraticCurveTo(-6, hy - 6, 2, hy - 11); c.quadraticCurveTo(8, hy - 4, 16, hy - 3); c.lineTo(16, hy - 9); c.lineTo(-16, hy - 9); c.fill();
  if (o.long) { c.beginPath(); c.ellipse(-12, hy + 6, 5, 11, 0.2, 0, 7); c.fill(); }
  // 얼굴
  const ly = o.look === "up" ? -3 : 0;
  if (pose === "hurt") {
    c.strokeStyle = "#3b2a2a"; c.lineWidth = 1.8;
    [[3, hy + 1], [10, hy + 1]].forEach(([ex, ey]) => { c.beginPath(); c.moveTo(ex - 2.5, ey - 2.5); c.lineTo(ex + 2.5, ey + 2.5); c.moveTo(ex + 2.5, ey - 2.5); c.lineTo(ex - 2.5, ey + 2.5); c.stroke(); });
  } else {
    c.fillStyle = "#2b2233";
    c.beginPath(); c.ellipse(3, hy + 1 + ly, 2.3, 3, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(10.5, hy + 1 + ly, 2.3, 3, 0, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(3.8, hy + ly, 0.9, 0, 7); c.arc(11.3, hy + ly, 0.9, 0, 7); c.fill();
  }
  c.fillStyle = "rgba(255,120,140,.45)"; c.beginPath(); c.arc(0, hy + 7, 2.8, 0, 7); c.arc(14, hy + 7, 2.6, 0, 7); c.fill();
  c.strokeStyle = "#7a3b3b"; c.lineWidth = 1.4; c.beginPath();
  if (o.mood === "sad") c.arc(7, hy + 11, 2.6, Math.PI * 1.15, Math.PI * 1.85); else c.arc(7, hy + 7, 2.8, 0.2, Math.PI - 0.2);
  c.stroke();
  if (o.beard) { c.fillStyle = o.beard; c.beginPath(); c.moveTo(-6, hy + 6); c.quadraticCurveTo(6, hy + 26, 16, hy + 6); c.quadraticCurveTo(8, hy + 12, 6, hy + 11); c.quadraticCurveTo(2, hy + 12, -6, hy + 6); c.fill(); }
  // 모자
  drawHat(c, o.hat || 0, hy, t);
  c.restore();
}
function drawHat(c, h, hy, t) {
  if (h === 1) { c.fillStyle = "#ffd23f"; star(c, -9, hy - 12, 6.5); c.fill(); c.strokeStyle = "#e0a100"; c.lineWidth = 1; c.stroke(); }
  else if (h === 2) {
    c.fillStyle = "#e63946"; c.beginPath(); c.moveTo(-17, hy - 8); c.quadraticCurveTo(2, hy - 34, 18, hy - 22); c.lineTo(15, hy - 8); c.closePath(); c.fill();
    c.fillStyle = "#fff"; rr(c, -18, hy - 11, 35, 6, 3); c.fill(); c.beginPath(); c.arc(19, hy - 22, 4.5, 0, 7); c.fill();
  } else if (h === 3) {
    c.fillStyle = "#e9d8a6"; c.beginPath(); c.arc(0, hy - 2, 17.5, Math.PI, 0); c.lineTo(17.5, hy + 4); c.lineTo(13, hy - 2); c.lineTo(-13, hy - 2); c.lineTo(-17.5, hy + 4); c.fill();
    c.fillStyle = "#c08552"; rr(c, -17, hy - 8, 34, 4, 2); c.fill();
  } else if (h === 4) {
    c.fillStyle = "#ffcf3f"; c.beginPath(); c.moveTo(-11, hy - 12); c.lineTo(-11, hy - 24); c.lineTo(-5, hy - 17); c.lineTo(0, hy - 27); c.lineTo(5, hy - 17); c.lineTo(11, hy - 24); c.lineTo(11, hy - 12); c.closePath(); c.fill();
    c.fillStyle = "#e63946"; c.beginPath(); c.arc(0, hy - 15, 2, 0, 7); c.fill();
  } else if (h === 5) {
    c.strokeStyle = "#333"; c.lineWidth = 3.5; c.beginPath(); c.arc(0, hy - 2, 18, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    c.fillStyle = "#3a86ff"; rr(c, -21, hy - 6, 8, 13, 4); c.fill(); rr(c, 14, hy - 6, 8, 13, 4); c.fill();
  }
}
function nameTag(c, x, y, txt, bg = "rgba(20,20,40,.78)", fg = "#fff") {
  c.save(); c.font = "13px Jua, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  const w = c.measureText(txt).width + 12;
  c.fillStyle = bg; rr(c, x - w / 2, y - 9, w, 18, 6); c.fill();
  c.fillStyle = fg; c.fillText(txt, x, y + 1); c.restore();
}

// 소리 (짧은 효과음만)
let AC = null;
const SFX = { jump: [520, 800, 0.12, "square", 0.04], coin: [900, 1400, 0.07, "triangle", 0.05], big: [660, 1320, 0.18, "triangle", 0.06],
  hit: [220, 80, 0.25, "sawtooth", 0.05], heal: [523, 1046, 0.35, "sine", 0.07], clear: [660, 1320, 0.6, "triangle", 0.07],
  pop: [700, 420, 0.12, "sine", 0.06], lvl: [523, 1568, 0.7, "triangle", 0.07], word: [784, 1175, 0.22, "sine", 0.07], no: [300, 200, 0.18, "square", 0.04] };
function sfx(k) {
  if (!S.snd) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === "suspended") AC.resume();
    const p = SFX[k] || SFX.pop, o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.type = p[3]; o.frequency.setValueAtTime(p[0], t); o.frequency.exponentialRampToValueAtTime(p[1], t + p[2]);
    g.gain.setValueAtTime(p[4], t); g.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + p[2] + 0.03);
  } catch (e) {}
}

// 이번 주 (한국 시간 기준)
function currentWeek() {
  const now = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  let w = 1;
  (window.UNS?.weeks || []).forEach(x => { if (x.date <= now) w = x.id; });
  return w;
}
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[ch]));

window.U = { S, save, COLORS, HATS, rr, star, shade, hero, nameTag, sfx, currentWeek, rng, esc };
})();
