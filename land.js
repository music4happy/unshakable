// ===== 키움랜드 (초등부) · 말씀 런 =====
(() => {
const D = window.UNS, S = U.S, $ = id => document.getElementById(id), esc = U.esc;
const cv = $("cv"), c = cv.getContext("2d");
const GY = 380, PX = 230, GRAV = 2300, J1 = -780, J2 = -690;
let K = 1, W = 800, H = 450, OFF = 0, dpr = 1, portrait = false;

function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  const iw = innerWidth, ih = innerHeight;
  portrait = ih > iw;
  K = Math.min(ih / 450, iw / 560);
  W = iw / K; H = ih / K;
  OFF = portrait ? (H - 450) * 0.45 : H - 450;
  cv.width = Math.round(iw * dpr); cv.height = Math.round(ih * dpr);
  cv.style.width = iw + "px"; cv.style.height = ih + "px";
}
addEventListener("resize", resize); resize();

const TH = {
  1: { sky: ["#7cc8ff", "#fff0c8"], far: "#efcf98", mid: "#e0b274", gr: "#f0c27e", gr2: "#c98f4f", night: false },
  2: { sky: ["#ff9f6e", "#ffe0a3"], far: "#e2a676", mid: "#cf8a57", gr: "#e2ac70", gr2: "#b77a43", night: false },
  3: { sky: ["#ff8a65", "#ffd29a"], far: "#c47454", mid: "#a65a40", gr: "#cf8257", gr2: "#9d5536", night: false },
  4: { sky: ["#0b1040", "#3d2b72"], far: "#2b2c62", mid: "#22245a", gr: "#3c3870", gr2: "#29265a", night: true }
};

// ---------- 코스 만들기 ----------
function build(wk) {
  const w = wk.id, R = U.rng(w * 1013 + 7), L = 17500, E = [], gaps = [];
  const kind = { 1: "cloud", 2: "rest", 3: "pole", 4: "" }[w];
  const trig = ({ 1: [0.3, 0.64], 2: [0.27, 0.55, 0.81], 3: [0.29, 0.57, 0.83], 4: [] }[w]).map(f => ({ x: Math.round(L * f), t: kind, done: false }));
  const J = (x, y, big) => E.push({ t: big ? "J" : "j", x, y });
  const arc = (x1, x2, yb, yt) => { const n = Math.max(4, Math.round((x2 - x1) / 40)); for (let i = 0; i <= n; i++) { const f = i / n; J(x1 + (x2 - x1) * f, yb + (yt - yb) * 4 * f * (1 - f)); } };
  const low = () => (w === 3 && R() < 0.65) ? "snake" : (R() < 0.5 ? "rock" : "thorn");
  let x = 900, lastHeal = 0;
  while (x < L - 1000) {
    const s = trig.find(o => o.x >= x - 80 && o.x < x + 650);
    if (s) { for (let i = 0; i < 14; i++) J(s.x - 260 + i * 45, GY - 26); x = s.x + 700; continue; }
    const d = x / L, p = R();
    if (x - lastHeal > 2700) { E.push({ t: "heal", x: x + 140, y: GY - 75 }); for (let i = 0; i < 6; i++) J(x + 230 + i * 42, GY - 26); lastHeal = x; x += 520; continue; }
    if (p < 0.2) { const big = R() < 0.3; for (let i = 0; i < 9; i++) J(x + i * 42, GY - 26, big && i === 4); x += 9 * 42 + 150; }
    else if (p < 0.42) { const t = low(); E.push({ t, x: x + 200, y: GY, w: 40, h: t === "snake" ? 30 : 44 }); arc(x + 80, x + 330, GY - 26, GY - 160); x += 500 - d * 60; }
    else if (p < 0.56) { const gw = 125 + Math.round(R() * 45 + d * 30); gaps.push({ x: x + 170, w: gw }); arc(x + 100, x + 170 + gw + 80, GY - 26, GY - 160); x += 320 + gw + 130; }
    else if (p < 0.72) { E.push({ t: (w === 4 && R() < 0.75) ? "curse" : "high", x: x + 210, y: GY - 42, w: 74 }); for (let i = 0; i < 6; i++) J(x + 150 + i * 38, GY - 15); x += 490; }
    else if (p < 0.84 && d > 0.15) { E.push({ t: "tall", x: x + 230, y: GY, w: 46, h: 135 }); arc(x + 80, x + 400, GY - 30, GY - 260); x += 590; }
    else { const g2 = 260 - d * 40; E.push({ t: low(), x: x + 180, y: GY, w: 40, h: 44 }, { t: low(), x: x + 180 + g2, y: GY, w: 40, h: 44 }); arc(x + 70, x + 300, GY - 26, GY - 160); arc(x + 70 + g2, x + 300 + g2, GY - 26, GY - 160); x += 400 + g2; }
  }
  // 특별 구간과 말씀 조각 주변은 비워 두기
  const words = wk.land.words, clear = [];
  trig.forEach(s => clear.push([s.x - 280, s.x + 680]));
  const wx = words.map((_, i) => Math.round(L * (0.07 + 0.86 * (i + 0.5) / words.length)));
  wx.forEach(X => clear.push([X - 190, X + 190]));
  const inClear = (a, b) => clear.some(([l, r]) => b > l && a < r);
  for (let i = E.length - 1; i >= 0; i--) { const e = E[i]; if (e.t !== "j" && e.t !== "J" && e.t !== "heal" && inClear(e.x - 40, e.x + 40)) E.splice(i, 1); }
  for (let i = gaps.length - 1; i >= 0; i--) if (inClear(gaps[i].x, gaps[i].x + gaps[i].w)) gaps.splice(i, 1);
  wx.forEach((X, i) => { for (let k = E.length - 1; k >= 0; k--) if ((E[k].t === "j" || E[k].t === "J") && Math.abs(E[k].x - X) < 50) E.splice(k, 1); E.push({ t: "word", x: X, y: GY - 110, i, txt: words[i] }); });
  // 저주 구름 구간 추가 (4주)
  E.sort((a, b) => a.x - b.x);
  return { L, E, gaps, trig, kind };
}

// ---------- 상태 ----------
let WK = null, CO = null, G = null, mode = "menu", last = 0, parts = [], shake = 0;
function newRun() {
  G = { x: 0, y: GY, vy: 0, jumps: 0, ground: true, slide: false, slideHeld: false, speed: 0, en: 100, score: 0, jel: 0,
    words: new Set(), inv: 0, hurt: 0, poison: 0, stopT: 0, look: 0, t: 0, done: 0, revive: 1, hits: 0, firstCurse: true, firstSnake: true, manna: [] };
  CO.E.forEach(e => { e.got = false; if (e.orig) { e.t = e.orig; delete e.orig; } });
  CO.trig.forEach(s => s.done = false);
  parts = [];
}

// ---------- 입력 ----------
function jump() {
  if (mode !== "run" || !G || G.done) return;
  if (G.ground) { G.vy = J1; G.jumps = 1; G.ground = false; U.sfx("jump"); }
  else if (G.jumps < 2) { G.vy = J2; G.jumps = 2; U.sfx("jump"); puff(PX, G.y - 10, "#fff", 6); }
}
const setSlide = v => { if (G) G.slideHeld = v; $("slideB").classList.toggle("on", v); };
addEventListener("keydown", e => {
  if (e.repeat) return;
  if (["Space", "ArrowUp", "KeyW"].includes(e.code)) { e.preventDefault(); jump(); }
  else if (["ArrowDown", "KeyS"].includes(e.code)) { e.preventDefault(); setSlide(true); }
  else if (["KeyP", "Escape"].includes(e.code)) togglePause();
});
addEventListener("keyup", e => { if (["ArrowDown", "KeyS"].includes(e.code)) setSlide(false); });
$("jumpB").addEventListener("pointerdown", e => { e.preventDefault(); $("jumpB").classList.add("on"); jump(); });
["pointerup", "pointerleave", "pointercancel"].forEach(ev => $("jumpB").addEventListener(ev, () => $("jumpB").classList.remove("on")));
$("slideB").addEventListener("pointerdown", e => { e.preventDefault(); setSlide(true); });
["pointerup", "pointerleave", "pointercancel"].forEach(ev => $("slideB").addEventListener(ev, () => setSlide(false)));
cv.addEventListener("pointerdown", e => { e.preventDefault(); jump(); });
$("pauseB").onclick = () => togglePause();
document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "run") togglePause(); });

let toastT = 0;
function toast(msg, ms = 2600) { const t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), ms); }
function puff(x, y, col, n = 8) { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.8) * 260, life: 0.6, col, sz: 3 + Math.random() * 3, screen: true }); }

// ---------- 진행 ----------
function step(dt) {
  G.t += dt;
  const d = Math.min(1, G.x / CO.L);
  let target = 330 + 70 * d;
  if (G.stopT > 0) { G.stopT -= dt; target = 0; if (G.stopT <= 0) { toast("구름이 떠올랐어요! 다시 출발!"); U.sfx("big"); } }
  if (G.done) target = 0;
  G.speed += (target - G.speed) * Math.min(1, dt * (G.stopT > 0 || G.done ? 3 : 2.2));
  G.x += G.speed * dt;
  const fx = G.x + PX;

  // 몸
  G.vy += GRAV * dt; const py = G.y; G.y += G.vy * dt;
  const overGap = CO.gaps.some(g => fx > g.x + 10 && fx < g.x + g.w - 10);
  if (!overGap && G.vy >= 0 && G.y >= GY && py <= GY + 6) { G.y = GY; G.vy = 0; G.jumps = 0; G.ground = true; }
  else if (G.y < GY - 1 || overGap) G.ground = false;
  if (G.y > 560 || (G.y > GY + 12 && !overGap)) { // 구덩이에 빠짐
    const g = CO.gaps.find(g => fx > g.x - 40 && fx < g.x + g.w + 60);
    if (g) G.x = g.x + g.w + 40 - PX;
    G.y = GY - 170; G.vy = 0; G.inv = 1.6; G.en -= 15; G.hurt = 0.4; shake = 0.3; U.sfx("hit");
    toast("앗, 구덩이! 다시 일어나요");
  }
  G.slide = G.slideHeld && G.ground;
  G.inv -= dt; G.hurt -= dt; G.look -= dt;
  if (G.poison > 0) G.poison -= dt;

  // 힘
  if (!G.done) G.en -= dt * (1.45 + d * 0.8 + (G.poison > 0 ? 2.6 : 0) + (G.stopT > 0 ? -1.45 : 0));
  if (G.en > 100) G.en = 100;
  if (G.en <= 0 && !G.done) { G.en = 0; return fail(); }

  // 특별 구간
  CO.trig.forEach(s => {
    if (s.done || fx < s.x) return;
    s.done = true;
    if (s.t === "cloud") {
      G.stopT = 3.6; toast("구름이 머물러요. 우리도 머물러요! (민수기 9장 18절)", 3400);
      for (let i = 0; i < 12; i++) G.manna.push({ x: fx - 60 + Math.random() * 420, y: GY - 420 - Math.random() * 300, vy: 0, got: false });
    } else if (s.t === "rest") {
      G.en = Math.min(100, G.en + 35); U.sfx("heal"); puff(PX, G.y - 40, "#ffe27a", 14);
      toast("언약궤가 앞서 가며 쉴 곳을 찾았어요 (민수기 10장 33절)", 3000);
    } else if (s.t === "pole") {
      const was = G.poison > 0; G.poison = 0; G.en = Math.min(100, G.en + 35); G.look = 1.3; U.sfx("heal"); puff(PX, G.y - 60, "#b6ffb0", 16);
      toast((was ? "살았다! " : "") + "놋뱀을 쳐다본즉 모두 살더라 (민수기 21장 9절)", 3200);
    }
  });

  // 만나 (1주)
  G.manna.forEach(m => {
    if (m.got) return;
    if (m.y < GY - 14) { m.vy += 500 * dt; m.y = Math.min(GY - 14, m.y + m.vy * dt); }
    if (hitBox(m.x - 12, m.y - 12, 24, 24, fx)) { m.got = true; G.score += 30; G.jel++; G.en = Math.min(100, G.en + 2); U.sfx("coin"); sparkle(m.x, m.y, "#fff"); }
  });

  // 물건과 장애물
  for (const e of CO.E) {
    if (e.got || e.x < G.x - 120) continue;
    if (e.x > G.x + W + 200) break;
    if (e.t === "curse" && e.x - fx < 320) {
      e.orig = "curse"; e.t = "J"; e.y = GY - 60; sparkle(e.x, GY - 90, "#ffe27a", 18); U.sfx("big");
      if (G.firstCurse) { G.firstCurse = false; toast("하나님이 저주를 복으로 바꾸셨어요! (신명기 23장 5절)", 3200); }
      continue;
    }
    if (e.t === "j" || e.t === "J") {
      const r = e.t === "J" ? 18 : 11;
      if (hitBox(e.x - r, e.y - r, r * 2, r * 2, fx)) { e.got = true; G.score += e.t === "J" ? 100 : 10; G.jel++; U.sfx(e.t === "J" ? "big" : "coin"); sparkle(e.x, e.y, "#ffd23f", e.t === "J" ? 10 : 3); }
    } else if (e.t === "heal") {
      if (hitBox(e.x - 16, e.y - 20, 32, 40, fx)) { e.got = true; G.en = Math.min(100, G.en + 22); U.sfx("heal"); sparkle(e.x, e.y, "#ff8fb1", 10); toast("힘이 났어요!", 1200); }
    } else if (e.t === "word") {
      if (hitBox(e.x - 50, e.y - 17, 100, 34, fx)) { e.got = true; G.words.add(e.i); G.score += 200; U.sfx("word"); sparkle(e.x, e.y, "#fff3a0", 16); toast("말씀 조각: \"" + e.txt + "\"", 1800); }
    } else if (G.inv <= 0) {
      let hx, hy, hw, hh;
      if (e.t === "high") { hx = e.x - e.w / 2; hy = -900; hw = e.w; hh = e.y + 900; }
      else { hx = e.x - e.w / 2; hy = e.y - e.h; hw = e.w; hh = e.h; }
      if (hitBox(hx + 6, hy + 4, hw - 12, hh - 4, fx)) {
        G.en -= 12; G.inv = 1.3; G.hurt = 0.45; G.hits++; shake = 0.25; U.sfx("hit");
        if (e.t === "snake") { G.poison = 6; if (G.firstSnake) { G.firstSnake = false; toast("불뱀에 물렸어요! 장대 위 놋뱀을 찾아가요!", 3000); } }
      }
    }
  }

  // 도착
  if (!G.done && fx >= CO.L) { G.done = 0.001; U.sfx("clear"); toast("도착!", 1500); }
  if (G.done) { G.done += dt; if (G.done > 1.6) return finish(); }

  parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.life -= dt; });
  parts = parts.filter(p => p.life > 0);
  if (shake > 0) shake -= dt;
}
function hitBox(x, y, w, h, fx) {
  const ph = G.slide ? 30 : 62, px = fx - 14, pw = 28, ptop = G.y - ph;
  return px < x + w && px + pw > x && ptop < y + h && G.y > y;
}
function sparkle(wx, wy, col, n = 5) { for (let i = 0; i < n; i++) parts.push({ x: wx, y: wy, vx: (Math.random() - 0.5) * 220, vy: (Math.random() - 0.9) * 220, life: 0.5, col, sz: 2 + Math.random() * 3 }); }

// ---------- 그리기 ----------
function draw() {
  const th = TH[WK ? WK.id : 1];
  c.setTransform(dpr * K, 0, 0, dpr * K, 0, 0);
  // 하늘
  const g = c.createLinearGradient(0, 0, 0, OFF + GY);
  g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const sx0 = G ? G.x : performance.now() / 10;
  const tt = performance.now() / 1000;
  c.save();
  if (shake > 0) c.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6);
  c.translate(0, OFF);
  if (th.night) {
    for (let i = 0; i < 70; i++) { const x = ((i * 137.5 - sx0 * 0.02) % (W + 40) + W + 40) % (W + 40) - 20, y = -OFF + ((i * 71) % (OFF + 260)); c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(tt * 1.5 + i)); c.fillStyle = "#fff"; c.fillRect(x, y, 2, 2); }
    c.globalAlpha = 1;
  } else {
    for (let i = 0; i < 6; i++) { const x = ((i * 260 - sx0 * 0.06) % (W + 300) + W + 300) % (W + 300) - 150; cloud(x, 40 + (i % 3) * 38 - Math.min(OFF, 120) * 0.5, 0.8 + (i % 2) * 0.3, "rgba(255,255,255,.9)"); }
  }
  // 이끄는 별 (4주) / 앞서 가는 언약궤 (2주)
  if (WK && WK.id === 4) guideStar(W - 150, 70 + Math.sin(tt * 1.4) * 6, 26);
  if (WK && WK.id === 2) ark(W - 170, 150 + Math.sin(tt * 2) * 8, 1);
  // 먼 언덕
  hills(sx0 * 0.12, th.far, 300, 40, 0.004);
  hills(sx0 * 0.3, th.mid, 335, 26, 0.009);
  // 중간 장식
  if (WK) midDeco(sx0 * 0.3);
  // 땅
  ground(th);
  if (G && CO) {
    // 특별 구간 장식
    CO.trig.forEach(s => trigDeco(s, s.x - G.x));
    finishDeco(CO.L - G.x);
    for (const e of CO.E) { const x = e.x - G.x; if (x < -120) continue; if (x > W + 150) break; if (!e.got) ent(e, x); }
    G.manna.forEach(m => { if (!m.got) manna(m.x - G.x, m.y); });
    // 플레이어
    const pose = G.hurt > 0 ? "hurt" : G.slide ? "slide" : !G.ground ? "jump" : G.speed < 25 ? "idle" : "run";
    const alpha = G.inv > 0 && Math.floor(G.inv * 12) % 2 ? 0.35 : 1;
    if (G.ground) { c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(PX, GY + 2, 22, 5, 0, 0, 7); c.fill(); }
    if (G.poison > 0) { c.fillStyle = "rgba(120,255,120,.35)"; c.beginPath(); c.arc(PX, G.y - 38, 44 + Math.sin(G.t * 10) * 3, 0, 7); c.fill(); }
    U.hero(c, PX, G.y, { col: S.col, hat: S.hat, dir: 1, pose, t: G.t, s: 1.28, look: G.look > 0 ? "up" : "", alpha, mood: G.poison > 0 ? "sad" : "" });
    if (G.look > 0) { c.save(); c.globalAlpha = Math.min(1, G.look); c.strokeStyle = "#fff6a8"; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.25; c.beginPath(); c.moveTo(PX + Math.cos(a) * 60, G.y - 90 + Math.sin(a) * 60); c.lineTo(PX + Math.cos(a) * 90, G.y - 90 + Math.sin(a) * 90); c.stroke(); } c.restore(); }
    parts.forEach(p => { c.globalAlpha = Math.max(0, p.life * 2); c.fillStyle = p.col; const x = p.screen ? p.x : p.x - G.x; U.star(c, x, p.y, p.sz * 1.4); c.fill(); });
    c.globalAlpha = 1;
  }
  c.restore();
  if (G && mode !== "menu") hud();
}
function cloud(x, y, s, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, 22 * s, 0, 7); c.arc(x + 26 * s, y - 10 * s, 26 * s, 0, 7); c.arc(x + 54 * s, y, 20 * s, 0, 7); c.arc(x + 26 * s, y + 8 * s, 22 * s, 0, 7); c.fill(); }
function hills(off, col, base, amp, f) {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, GY + 10);
  for (let x = 0; x <= W + 20; x += 20) { const X = x + off; c.lineTo(x, base - amp * (Math.sin(X * f) * 0.6 + Math.sin(X * f * 2.3 + 1) * 0.4) - amp); }
  c.lineTo(W + 20, GY + 10); c.closePath(); c.fill();
}
function midDeco(off) {
  const step = 520;
  for (let k = Math.floor(off / step) - 1; k < (off + W) / step + 1; k++) {
    const x = k * step - off + 80, r = (k * 7919) % 5;
    if (WK.id === 4) { tent(x, 352, 0.7, "#6b5f9e", "#4d437e", r % 2 === 0); }
    else if (r < 2) tent(x, 352, 0.75, "#f3e3c2", "#c9a56f");
    else if (r === 2) palm(x, 352, 0.8);
    else if (r === 3 && WK.id === 1) { tabernacle(x, 352, 0.5); }
    else rockDeco(x, 352);
  }
}
function tent(x, y, s, col, col2, lit) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = col; c.beginPath(); c.moveTo(-50, 0); c.lineTo(0, -55); c.lineTo(50, 0); c.closePath(); c.fill();
  c.fillStyle = col2; c.beginPath(); c.moveTo(-8, 0); c.lineTo(0, -40); c.lineTo(8, 0); c.closePath(); c.fill();
  c.strokeStyle = col2; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, -22); c.lineTo(-20, -32); c.moveTo(30, -22); c.lineTo(20, -32); c.stroke();
  if (lit) { c.fillStyle = "rgba(255,210,90,.8)"; c.beginPath(); c.moveTo(-6, 0); c.lineTo(0, -28); c.lineTo(6, 0); c.fill(); }
  c.restore();
}
function palm(x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = "#8a5a2b"; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(8, -50, 0, -90); c.stroke();
  c.fillStyle = "#3f9a4a"; for (let i = 0; i < 5; i++) { c.save(); c.translate(0, -90); c.rotate(-2.6 + i * 0.55); c.beginPath(); c.ellipse(26, 0, 30, 8, 0, 0, 7); c.fill(); c.restore(); }
  c.restore();
}
function rockDeco(x, y) { c.fillStyle = "rgba(90,60,40,.35)"; c.beginPath(); c.ellipse(x, y, 34, 18, 0, Math.PI, 0); c.fill(); }
function tabernacle(x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "#fff8e8"; c.fillRect(-110, -40, 220, 40);
  c.fillStyle = "#8d5bd1"; c.fillRect(-50, -75, 100, 75);
  c.fillStyle = "#c0392b"; c.fillRect(-50, -75, 100, 10);
  c.fillStyle = "#3a86ff"; c.fillRect(-12, -55, 24, 55);
  c.restore();
}
function ground(th) {
  const gx = G ? G.x : 0;
  const segs = []; let cur = -100;
  const gl = (G && CO) ? CO.gaps.filter(gp => gp.x + gp.w > gx - 50 && gp.x < gx + W + 50) : [];
  gl.forEach(gp => { segs.push([cur, gp.x - gx]); cur = gp.x + gp.w - gx; });
  segs.push([cur, W + 100]);
  segs.forEach(([a, b]) => {
    if (b <= a) return;
    c.fillStyle = th.gr2; c.fillRect(a, GY, b - a, 450 + 600 - GY);
    c.fillStyle = th.gr; c.fillRect(a, GY, b - a, 16);
    c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(a, GY, b - a, 4);
    c.fillStyle = "rgba(0,0,0,.08)";
    for (let x = Math.floor((a + gx) / 46) * 46; x < b + gx; x += 46) { const X = x - gx; if (X > a && X < b - 20) c.fillRect(X, GY + 28 + ((x / 46) % 3) * 12, 20, 6); }
  });
  gl.forEach(gp => { const x = gp.x - gx; c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(x, GY + 16, gp.w, 450); });
}
function ent(e, x) {
  const t = performance.now() / 1000;
  if (e.t === "j") { c.fillStyle = WK.id === 1 ? "#fffbe6" : "#ffd23f"; c.strokeStyle = WK.id === 1 ? "#e5c98a" : "#e09b00"; c.lineWidth = 2; if (WK.id === 1) { c.beginPath(); c.arc(x, e.y, 8, 0, 7); c.fill(); c.stroke(); } else { U.star(c, x, e.y, 10); c.fill(); c.stroke(); } }
  else if (e.t === "J") { c.save(); c.shadowColor = "#fff3a0"; c.shadowBlur = 18; c.fillStyle = "#ffd23f"; c.strokeStyle = "#e09b00"; c.lineWidth = 3; U.star(c, x, e.y + Math.sin(t * 4 + e.x) * 3, 19); c.fill(); c.stroke(); c.restore(); }
  else if (e.t === "heal") { const y = e.y + Math.sin(t * 3 + e.x) * 4; c.fillStyle = "#ff8fb1"; U.rr(c, x - 13, y - 12, 26, 26, 9); c.fill(); c.fillStyle = "#fff"; U.rr(c, x - 6, y - 22, 12, 11, 3); c.fill(); c.fillStyle = "#fff"; c.font = "16px Jua"; c.textAlign = "center"; c.fillText("힘", x, y + 7); }
  else if (e.t === "word") {
    const y = e.y + Math.sin(t * 3 + e.i) * 4; c.font = "17px Jua"; const w = Math.max(80, c.measureText(e.txt).width + 22);
    c.save(); c.shadowColor = "#fff6b0"; c.shadowBlur = 16; c.fillStyle = "#fff4c2"; U.rr(c, x - w / 2, y - 17, w, 34, 12); c.fill(); c.restore();
    c.strokeStyle = "#e0a100"; c.lineWidth = 3; U.rr(c, x - w / 2, y - 17, w, 34, 12); c.stroke();
    c.fillStyle = "#7a4b00"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(e.txt, x, y + 1); c.textBaseline = "alphabetic";
  }
  else if (e.t === "rock") { c.fillStyle = "#8c7a6b"; c.beginPath(); c.moveTo(x - 22, GY); c.lineTo(x - 16, GY - 34); c.lineTo(x + 2, GY - 44); c.lineTo(x + 20, GY - 30); c.lineTo(x + 22, GY); c.closePath(); c.fill(); c.fillStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.moveTo(x - 12, GY - 30); c.lineTo(x + 2, GY - 40); c.lineTo(x, GY - 24); c.fill(); }
  else if (e.t === "thorn") { c.fillStyle = "#4f8a3c"; U.rr(c, x - 9, GY - 44, 18, 44, 9); c.fill(); U.rr(c, x - 22, GY - 30, 10, 18, 5); c.fill(); U.rr(c, x + 12, GY - 36, 10, 18, 5); c.fill(); c.strokeStyle = "#2f5e22"; c.lineWidth = 1.5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x - 9, GY - 38 + i * 8); c.lineTo(x - 13, GY - 40 + i * 8); c.moveTo(x + 9, GY - 36 + i * 8); c.lineTo(x + 13, GY - 38 + i * 8); c.stroke(); } }
  else if (e.t === "snake") { snake(x, GY, t); }
  else if (e.t === "tall") { c.fillStyle = "#7d6a5b"; for (let i = 0; i < 3; i++) { U.rr(c, x - 23 + (i % 2) * 3, GY - 45 * (i + 1), 46 - (i % 2) * 6, 46, 10); c.fill(); } c.fillStyle = "rgba(255,255,255,.15)"; c.fillRect(x - 16, GY - 130, 8, 120); }
  else if (e.t === "high" || e.t === "curse") {
    if (e.t === "curse") { c.fillStyle = "#2a1f45"; cloudDark(x, e.y - 30, t); }
    else { c.strokeStyle = "#6b4a2b"; c.lineWidth = 4; c.beginPath(); c.moveTo(x, -OFF); c.lineTo(x, e.y - 30); c.stroke(); c.fillStyle = "#6b4a2b"; U.rr(c, x - e.w / 2, e.y - 34, e.w, 30, 10); c.fill(); c.fillStyle = "#4f8a3c"; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x - e.w / 2 + 6 + i * 15, e.y - 6); c.lineTo(x - e.w / 2 + 13 + i * 15, e.y + 6); c.lineTo(x - e.w / 2 + 20 + i * 15, e.y - 6); c.fill(); } }
  }
}
function cloudDark(x, y, t) {
  c.save(); c.fillStyle = "#3a2b5e"; c.strokeStyle = "#1a1230"; c.lineWidth = 2;
  c.beginPath(); c.arc(x - 24, y + 8, 20, 0, 7); c.arc(x, y - 6, 26, 0, 7); c.arc(x + 26, y + 8, 20, 0, 7); c.arc(x, y + 14, 22, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 9, y + 4, 4, 0, 7); c.arc(x + 9, y + 4, 4, 0, 7); c.fill();
  c.strokeStyle = "#fff"; c.beginPath(); c.moveTo(x - 15, y - 4); c.lineTo(x - 5, y); c.moveTo(x + 15, y - 4); c.lineTo(x + 5, y); c.stroke();
  c.strokeStyle = "#ffd23f"; c.beginPath(); c.moveTo(x - 6, y + 34); c.lineTo(x - 12, y + 46); c.lineTo(x - 4, y + 46); c.lineTo(x - 10, y + 58); c.stroke();
  c.restore();
}
function snake(x, y, t) {
  c.save(); c.translate(x, y);
  c.fillStyle = "#e8562a"; c.strokeStyle = "#a8321a"; c.lineWidth = 2;
  c.beginPath(); c.ellipse(0, -8, 22, 9, 0, 0, 7); c.fill(); c.stroke();
  const hy = -22 + Math.sin(t * 6 + x) * 3;
  c.beginPath(); c.moveTo(8, -12); c.quadraticCurveTo(14, -20, 6, hy); c.lineWidth = 9; c.strokeStyle = "#e8562a"; c.stroke();
  c.fillStyle = "#e8562a"; c.beginPath(); c.ellipse(2, hy - 3, 10, 8, 0, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(-2, hy - 5, 2.6, 0, 7); c.fill(); c.fillStyle = "#222"; c.beginPath(); c.arc(-2.6, hy - 5, 1.3, 0, 7); c.fill();
  c.strokeStyle = "#c0392b"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-8, hy - 1); c.lineTo(-14, hy - 2); c.lineTo(-17, hy - 5); c.moveTo(-14, hy - 2); c.lineTo(-17, hy + 1); c.stroke();
  c.fillStyle = "#ffb703"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-14 + i * 12, -10, 2.4, 0, 7); c.fill(); }
  c.restore();
}
function manna(x, y) { c.fillStyle = "#fffdf2"; c.strokeStyle = "#e5d3a1"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#f1e3b8"; c.beginPath(); c.arc(x - 2, y - 2, 3, 0, 7); c.fill(); }
function ark(x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "rgba(255,230,120,.35)"; c.beginPath(); c.arc(0, 0, 58, 0, 7); c.fill();
  c.strokeStyle = "#8a5a2b"; c.lineWidth = 5; c.beginPath(); c.moveTo(-60, 14); c.lineTo(60, 14); c.stroke();
  c.fillStyle = "#e9b949"; c.strokeStyle = "#b07d12"; c.lineWidth = 2; U.rr(c, -36, -6, 72, 34, 4); c.fill(); c.stroke();
  c.fillStyle = "#f6d36b"; c.fillRect(-38, -10, 76, 6);
  c.beginPath(); c.moveTo(-30, -10); c.quadraticCurveTo(-34, -34, -8, -22); c.lineTo(-10, -10); c.fill(); c.beginPath(); c.moveTo(30, -10); c.quadraticCurveTo(34, -34, 8, -22); c.lineTo(10, -10); c.fill();
  c.fillStyle = "#fff"; c.font = "13px Jua"; c.textAlign = "center"; c.fillText("언약궤", 0, 48);
  c.restore();
}
function guideStar(x, y, r) {
  c.save(); c.shadowColor = "#fff3a0"; c.shadowBlur = 40; c.fillStyle = "#fff6c4"; U.star(c, x, y, r, 0.42); c.fill();
  c.strokeStyle = "rgba(255,246,196,.6)"; c.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); c.lineTo(x + Math.cos(a) * r * 2.2, y + Math.sin(a) * r * 2.2); c.stroke(); }
  c.restore();
}
function brazenPole(x, s = 1) {
  c.save(); c.translate(x, GY); c.scale(s, s);
  c.fillStyle = "#7a5230"; c.fillRect(-4, -230, 8, 230); c.fillRect(-46, -222, 92, 7);
  c.strokeStyle = "#c98b2b"; c.lineWidth = 9; c.lineCap = "round";
  c.beginPath(); c.moveTo(0, -150); for (let i = 0; i < 6; i++) c.quadraticCurveTo(i % 2 ? -22 : 22, -160 - i * 12, 0, -168 - i * 12); c.stroke();
  c.fillStyle = "#d9a441"; c.beginPath(); c.ellipse(0, -232, 12, 8, 0, 0, 7); c.fill();
  c.fillStyle = "#222"; c.beginPath(); c.arc(4, -234, 2, 0, 7); c.fill();
  c.restore();
}
function trigDeco(s, x) {
  if (x < -500 || x > W + 500) return;
  const t = performance.now() / 1000;
  if (s.t === "cloud") {
    tabernacle(x + 230, GY, 0.9);
    const lift = s.done && G.stopT <= 0 ? Math.min(300, (G.x + PX - s.x) * 0.25) : 0;
    c.globalAlpha = 0.95; cloud(x + 130, 120 - lift + Math.sin(t) * 4, 1.6, "#ffffff"); cloud(x + 200, 150 - lift, 1.3, "#f4f4ff"); c.globalAlpha = 1;
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.moveTo(x + 170, 170 - lift); c.lineTo(x + 280, 170 - lift); c.lineTo(x + 260, GY - 70); c.lineTo(x + 200, GY - 70); c.fill();
  } else if (s.t === "rest") {
    c.save(); c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 3); c.fillStyle = "#fff1a8"; c.beginPath(); c.arc(x + 60, GY - 50, 90, 0, 7); c.fill(); c.restore();
    tent(x + 60, GY, 1.4, "#fff6e0", "#e0a35a", true);
    ark(x + 60, GY - 150, 0.8);
    c.fillStyle = "#7a4b00"; c.font = "18px Jua"; c.textAlign = "center"; c.fillText("쉼터", x + 60, GY - 92);
  } else if (s.t === "pole") {
    c.save(); c.globalAlpha = 0.35 + 0.2 * Math.sin(t * 3); c.fillStyle = "#fff6a8"; c.beginPath(); c.arc(x, GY - 200, 70, 0, 7); c.fill(); c.restore();
    brazenPole(x);
    c.fillStyle = "#fff"; c.font = "16px Jua"; c.textAlign = "center"; c.fillText("보면 살리라", x, GY - 262);
  }
}
function finishDeco(x) {
  if (x < -400 || x > W + 400) return;
  const id = WK.id;
  if (id === 1) { tabernacle(x + 140, GY, 1.2); cloud(x + 60, 60, 1.8, "#fff"); }
  else if (id === 2) { tent(x + 80, GY, 1.6, "#fff6e0", "#e0a35a", true); tent(x + 260, GY, 1.2, "#f3e3c2", "#c9a56f"); ark(x + 170, GY - 160, 1); }
  else if (id === 3) { brazenPole(x + 160, 1.3); }
  else {
    c.fillStyle = "#c9a06a"; c.fillRect(x + 80, GY - 110, 160, 110); c.fillStyle = "#8a5a2b"; c.beginPath(); c.moveTo(x + 66, GY - 108); c.lineTo(x + 160, GY - 170); c.lineTo(x + 254, GY - 108); c.fill();
    c.fillStyle = "#ffd27a"; c.fillRect(x + 140, GY - 70, 40, 70); c.fillRect(x + 100, GY - 86, 26, 22);
    guideStar(x + 160, GY - 260, 30);
  }
  c.fillStyle = "#fff"; c.strokeStyle = "#e0a100"; c.lineWidth = 3; U.rr(c, x - 40, GY - 200, 80, 30, 10); c.fill(); c.stroke();
  c.fillStyle = "#7a4b00"; c.font = "18px Jua"; c.textAlign = "center"; c.fillText("도착", x, GY - 179);
  c.fillStyle = "#fff"; c.fillRect(x - 3, GY - 170, 6, 170);
}
function hud() {
  c.setTransform(dpr * K, 0, 0, dpr * K, 0, 0);
  const bw = Math.min(260, W * 0.36), x = 14, y = 14;
  c.fillStyle = "rgba(20,16,40,.55)"; U.rr(c, x, y, bw + 52, 30, 15); c.fill();
  c.fillStyle = "#ff5c7a"; c.beginPath(); const hx = x + 22, hy = y + 15; c.moveTo(hx, hy + 9); c.bezierCurveTo(hx - 16, hy - 2, hx - 7, hy - 14, hx, hy - 5); c.bezierCurveTo(hx + 7, hy - 14, hx + 16, hy - 2, hx, hy + 9); c.fill();
  c.fillStyle = "rgba(255,255,255,.25)"; U.rr(c, x + 40, y + 8, bw, 14, 7); c.fill();
  const f = Math.max(0, G.en / 100);
  c.fillStyle = G.poison > 0 ? "#79e07a" : f < 0.25 ? "#ff7a7a" : "#ffd23f"; U.rr(c, x + 40, y + 8, Math.max(8, bw * f), 14, 7); c.fill();
  // 점수와 진행
  c.fillStyle = "#fff"; c.font = "20px Jua"; c.textAlign = "left"; c.textBaseline = "middle";
  c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 4; const sc = "★ " + G.score.toLocaleString(); c.strokeText(sc, x + 4, y + 50); c.fillText(sc, x + 4, y + 50);
  const pw = Math.min(260, W * 0.36), pf = Math.min(1, (G.x + PX) / CO.L);
  c.fillStyle = "rgba(20,16,40,.45)"; U.rr(c, x + 110, y + 44, pw - 58, 10, 5); c.fill();
  c.fillStyle = "#8be9ff"; U.rr(c, x + 110, y + 44, Math.max(6, (pw - 58) * pf), 10, 5); c.fill();
  // 말씀 조각
  const n = WK.land.words.length, bx = W < 700 ? x + 4 : W / 2 - n * 15, ty2 = W < 700 ? 84 : 66, lx = W < 700 ? x + 4 + n * 15 : W / 2;
  for (let i = 0; i < n; i++) { const on = G.words.has(i); c.fillStyle = on ? "#ffd23f" : "rgba(255,255,255,.35)"; U.rr(c, bx + i * 30, ty2, 24, 18, 6); c.fill(); if (on) { c.fillStyle = "#7a4b00"; c.font = "12px Jua"; c.textAlign = "center"; c.fillText(String(i + 1), bx + i * 30 + 12, ty2 + 10); } }
  c.fillStyle = "#fff"; c.font = "13px Jua"; c.textAlign = "center"; c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 3; if (W >= 700) { c.strokeText("말씀 조각", lx, 56); c.fillText("말씀 조각", lx, 56); }
  c.textBaseline = "alphabetic";
}

// ---------- 화면들 ----------
const ov = $("ov"), cd = $("cd");
function show(html) { cd.innerHTML = html; ov.hidden = false; cd.scrollTop = 0; setCtl(false); }
function hide() { ov.hidden = true; }
function setCtl(on) { ["jumpB", "slideB", "pauseB"].forEach(id => $(id).hidden = !on); }

function menu() {
  mode = "menu"; G = null; WK = WK || D.weeks[U.currentWeek() - 1];
  const now = U.currentWeek();
  show(`<a class="x" href="index.html" aria-label="처음으로" style="display:grid;place-items:center;text-decoration:none;color:#333">‹</a>
  <h2>키움랜드</h2><p class="sub">초등부 · 달리며 모으는 말씀 런 · ${esc(S.name || "친구")}</p>
  <div class="weeks">${D.weeks.map(w => { const r = S.land[w.id] || {}; return `<button class="wk ${w.id === now ? "now" : ""}" data-w="${w.id}">
    <span class="n">${w.day.replace(" ", "<br>")}</span>
    <span><b>${esc(w.title)}${w.id === now ? '<span class="tag">이번 주</span>' : ""}</b>${esc(w.land.place)} · ${esc(w.text)}</span>
    <span class="st ${r.stamp ? "on" : ""}">${r.stamp ? "★<br>도장" : "☆"}${r.best ? `<br><span class="small">${r.best.toLocaleString()}점</span>` : ""}</span></button>`; }).join("")}</div>
  <p class="small">완주하고 말씀 퀴즈와 선포까지 마치면 도장을 받아요. 기록은 이 기기에만 저장돼요.</p>`);
  cd.querySelectorAll(".wk").forEach(b => b.onclick = () => intro(D.weeks[+b.dataset.w - 1]));
}
function intro(wk) {
  WK = wk; CO = build(wk); G = null;
  show(`<button class="x" aria-label="뒤로">‹</button>
  <p class="sub">${esc(wk.label)} · ${esc(wk.day)} · ${esc(wk.text)}</p>
  <h2>${esc(wk.title)}</h2>
  <div class="story">${esc(wk.land.story)}</div>
  <p><b style="font-family:Jua;font-weight:400;color:var(--ui)">이번 길:</b> ${esc(wk.land.tip)}</p>
  <div class="keys"><b>점프</b> 버튼 또는 화면 톡 (두 번 누르면 더 높이!) · <b>슬라이드</b> 버튼을 꾹 · 컴퓨터는 <b>스페이스·↑</b> 점프, <b>↓</b> 슬라이드</div>
  <p class="small">길에 숨은 <b>말씀 조각 ${wk.land.words.length}개</b>를 모으면 ${esc(wk.land.ref)} 말씀이 완성돼요.</p>
  ${portrait ? '<p class="small" style="color:#e0457a">휴대폰을 가로로 돌리면 더 넓게 볼 수 있어요.</p>' : ""}
  <button class="btn y" id="go">달리기 시작!</button>`);
  cd.querySelector(".x").onclick = menu;
  $("go").onclick = start;
}
function start() { newRun(); hide(); setCtl(true); mode = "run"; last = performance.now(); toast(WK.land.place, 1800); }
function togglePause() {
  if (mode === "run") {
    mode = "pause";
    show(`<h2>잠시 멈춤</h2><p class="sub">${esc(WK.title)}</p>
      <button class="btn y" id="c1">계속 달리기</button><div class="row2"><button class="btn g" id="c2">처음부터</button><button class="btn g" id="c3">주차 고르기</button></div>
      <label class="small" style="display:block;margin-top:10px"><input type="checkbox" id="snd" ${S.snd ? "checked" : ""}> 효과음 켜기</label>`);
    $("c1").onclick = () => { hide(); setCtl(true); mode = "run"; last = performance.now(); };
    $("c2").onclick = () => intro(WK);
    $("c3").onclick = menu;
    $("snd").onchange = e => { S.snd = e.target.checked; U.save(); };
  } else if (mode === "pause") { hide(); setCtl(true); mode = "run"; last = performance.now(); }
}
function fail() {
  mode = "over"; U.sfx("no");
  saveBest();
  show(`<p class="big">힘이 다 떨어졌어요</p>
  <p style="text-align:center">괜찮아요! 하나님은 넘어진 날에도 함께 계세요. 다시 달려 볼까요?</p>
  <div class="stats"><span>★ ${G.score.toLocaleString()}</span><span>말씀 ${G.words.size}/${WK.land.words.length}</span></div>
  ${G.revive > 0 ? '<button class="btn y" id="r1">이어 달리기 (1번)</button>' : ""}
  <div class="row2"><button class="btn g" id="r2">처음부터</button><button class="btn g" id="r3">주차 고르기</button></div>`);
  if ($("r1")) $("r1").onclick = () => { G.revive--; G.en = 60; G.poison = 0; G.inv = 2; hide(); setCtl(true); mode = "run"; last = performance.now(); };
  $("r2").onclick = () => intro(WK);
  $("r3").onclick = menu;
}
function saveBest() { const r = S.land[WK.id] = S.land[WK.id] || {}; const total = G.score + Math.round(G.en) * 5; r.best = Math.max(r.best || 0, total); U.save(); return total; }
function finish() {
  mode = "result";
  const bonus = Math.round(G.en) * 5; G.score += 0; const total = saveBest();
  const words = WK.land.words;
  show(`<p class="big">완주!</p>
  <div class="stats"><span>★ ${total.toLocaleString()}</span><span>젤리 ${G.jel}</span><span>남은 힘 +${bonus}</span></div>
  <div class="verse">${words.map((w, i) => G.words.has(i) ? esc(w) : `<span style="color:#c9c4d8">${"○".repeat(Math.min(4, w.length))}</span>`).join(" ")}<span class="r">${esc(WK.land.ref)} · 말씀 조각 ${G.words.size}/${words.length}</span></div>
  ${G.words.size < words.length ? `<p class="small">빠진 조각까지 채우면 이렇게 돼요: "${esc(words.join(" "))}"</p>` : '<p class="small" style="color:#06a77d">말씀 조각을 모두 모았어요!</p>'}
  <button class="btn y" id="q">말씀 퀴즈 풀기</button>`);
  $("q").onclick = () => quiz(0);
}
function quiz(i) {
  const qs = WK.land.quiz;
  if (i >= qs.length) return declare();
  const q = qs[i];
  show(`<p class="prog">말씀 퀴즈 ${i + 1} / ${qs.length}</p><p class="q">${esc(q.q)}</p>
  <div class="opts">${q.a.map((a, k) => `<button data-k="${k}">${esc(a)}</button>`).join("")}</div><p class="small" id="hint"></p>`);
  cd.querySelectorAll(".opts button").forEach(b => b.onclick = () => {
    if (+b.dataset.k === q.c) { b.classList.add("ok"); U.sfx("coin"); setTimeout(() => quiz(i + 1), 650); }
    else { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); U.sfx("no"); $("hint").textContent = "다시 골라 볼까요?"; }
  });
}
function declare() {
  const L = WK.land.declare;
  show(`<h2>함께 외쳐요!</h2><p class="sub">한 줄씩 소리 내어 읽고 눌러 주세요.</p>
  ${L.map((l, i) => `<button class="line" data-i="${i}">${esc(l)}</button>`).join("")}
  <button class="btn" id="fin" disabled>도장 받기</button>`);
  const got = new Set();
  cd.querySelectorAll(".line").forEach(b => b.onclick = () => { b.classList.add("on"); got.add(b.dataset.i); U.sfx("word"); $("fin").disabled = got.size < L.length; });
  $("fin").onclick = stamp;
}
function stamp() {
  const r = S.land[WK.id] = S.land[WK.id] || {}; r.stamp = true; U.save(); U.sfx("clear");
  const all = D.weeks.filter(w => (S.land[w.id] || {}).stamp).length;
  show(`<div class="stamp">${WK.id}주<br>완주</div>
  <p class="big" style="font-size:30px">${esc(WK.title)}</p>
  <p style="text-align:center">대림절 도장 ${all} / ${D.weeks.length}</p>
  <div class="row2"><button class="btn y" id="s1">다른 주 달리기</button><a class="btn g" href="index.html" style="text-align:center;text-decoration:none">처음 화면</a></div>`);
  $("s1").onclick = menu;
}

// ---------- 루프 ----------
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (mode === "run" && G) step(dt);
  draw();
  requestAnimationFrame(loop);
}
const qw = new URLSearchParams(location.search).get("w");
document.fonts && document.fonts.load("20px Jua").finally(() => {
  setCtl(false);
  if (qw && D.weeks[+qw - 1]) intro(D.weeks[+qw - 1]); else menu();
  last = performance.now(); requestAnimationFrame(loop);
});
// 테스트용
window.__land = { get G() { return G; }, get CO() { return CO; }, get mode() { return mode; }, jump, setSlide, sim(sec, cb) { for (let i = 0; i < sec * 60 && mode === "run"; i++) { if (cb) cb(); step(1 / 60); } draw(); } };
})();
