// ===== 키움랜드 v2 · 초등부 말씀 런 =====
(() => {
"use strict";
const S = U.S, $ = id => document.getElementById(id), esc = U.esc;
const WEEKS = UNS.weeks;
if (!S.char) S.char = "boy";
S.rank = S.rank || {};

// ---------- 난이도 ----------
const DIFF = [null,
  { name: "새싹", sub: "쉬움", icon: "u_easy", v0: 400, v1: 500, len: 22000, gap: [560, 900], drain: 1.1, hit: 18, pit: 0, fly: 0.6, pillar: 0, hearts: 6, mult: 1, cursD: 330 },
  { name: "나무", sub: "보통", icon: "u_normal", v0: 480, v1: 640, len: 30000, gap: [430, 720], drain: 1.7, hit: 24, pit: 1.2, fly: 1.2, pillar: 0.8, hearts: 5, mult: 1.5, cursD: 280 },
  { name: "열매", sub: "어려움", icon: "u_hard", v0: 560, v1: 780, len: 38000, gap: [340, 600], drain: 2.3, hit: 30, pit: 2, fly: 1.8, pillar: 1.4, hearts: 4, mult: 2, cursD: 230 }
];

// ---------- 그림 ----------
const NAMES = ["hero_boy", "hero_girl", "o_rock", "o_thorn", "o_snake", "o_branch", "o_tumble", "o_curse", "o_grumble", "o_crow", "o_pillar",
  "i_coin", "i_star", "i_gem", "i_heart", "i_scroll", "i_shield", "i_magnet", "i_ark", "i_pole", "i_tent", "i_tabernacle", "i_house", "i_palm", "i_cloud", "i_portal"];
const IM = {};
const SKY = {};
const loadAll = () => Promise.all([...NAMES.map(n => [n, `img/${n}.png`]), ...[1, 2, 3, 4].map(i => ["bg" + i, `img/bg${i}.jpg`])]
  .map(([n, src]) => new Promise(r => { const i = new Image(); i.onload = () => { IM[n] = i; r(); }; i.onerror = () => r(); i.src = src; })))
  .then(() => { [1, 2, 3, 4].forEach(k => { const i = IM["bg" + k]; if (!i) return; try { const c = document.createElement("canvas"); c.width = c.height = 4; const g = c.getContext("2d"); g.drawImage(i, 20, 2, 4, 4, 0, 0, 4, 4); const d = g.getImageData(1, 1, 1, 1).data; SKY[k] = `rgb(${d[0]},${d[1]},${d[2]})`; } catch (e) {} }); });
const HERO = { boy: { n: "hero_boy", cw: 171 }, girl: { n: "hero_girl", cw: 174 } };
const CH = { boy: "하늘", girl: "온유" };
const THEME = {
  1: { g1: "#f4d9a2", g2: "#dcae66", lip: "#a8733a", dot: "#c99a55" },
  2: { g1: "#f3c18a", g2: "#cf8a4f", lip: "#96562b", dot: "#b8743f" },
  3: { g1: "#e79a6c", g2: "#bd5d38", lip: "#7f3720", dot: "#a64b2c" },
  4: { g1: "#8574c4", g2: "#5a4b98", lip: "#352a6a", dot: "#4b3e88" }
};
const GOAL = { 1: "i_tabernacle", 2: "i_tent", 3: "i_pole", 4: "i_house" };
const GOALNAME = { 1: "성막", 2: "쉼터", 3: "놋뱀 언덕", 4: "베들레헴" };
const H = { o_rock: 84, o_thorn: 78, o_tumble: 74, o_snake: 88, o_pillar: 168, o_branch: 128, o_crow: 82, o_grumble: 100, o_curse: 116,
  i_coin: 42, i_star: 58, i_gem: 50, i_heart: 54, i_scroll: 60, i_shield: 58, i_magnet: 54 };

// ---------- 화면 ----------
const GY = 450, VT = 50, VH = 470, PH = 112, PW = 52;
const cv = $("cv"), ctx = cv.getContext("2d");
let scale = 1, viewW = 900, viewH = VH, DPR = 1, portrait = false;
function layout() {
  const w = innerWidth, h = innerHeight;
  portrait = h > w * 1.05;
  document.body.classList.toggle("pt", portrait);
  const wrap = $("wrap");
  DPR = Math.min(2, devicePixelRatio || 1);
  if (portrait) {
    const hudH = $("hud").offsetHeight;
    scale = w / 600;
    let ch = Math.round(VH * scale);
    const padH = Math.max(150, Math.min(260, h - hudH - ch));
    ch = Math.max(200, h - hudH - padH);
    wrap.style.top = hudH + "px"; wrap.style.height = ch + "px";
    $("pad").style.height = (h - hudH - ch) + "px";
    $("rot").style.top = (hudH + ch + 6) + "px";
    scale = ch / VH;
    viewW = w / scale;
  } else {
    wrap.style.top = "0"; wrap.style.height = h + "px";
    scale = Math.min(h / VH, w / 760);
    viewW = w / scale;
  }
  cv.width = Math.round(w * DPR); cv.height = Math.round(parseFloat(wrap.style.height) * DPR);
  viewH = parseFloat(wrap.style.height) / scale;
}
addEventListener("resize", () => { layout(); });

// ---------- 상태 ----------
let G = null, sel = { w: U.currentWeek(), d: 1 }, chal = null, last = 0, raf = 0;
const params = new URLSearchParams(location.search);
if (params.get("s")) {
  const w = +params.get("w"), d = +params.get("d");
  if (WEEKS[w - 1] && DIFF[d]) { chal = { w, d, s: Math.max(0, parseInt(params.get("s")) || 0), n: (params.get("n") || "친구").slice(0, 8) }; sel = { w, d }; }
}

function spriteW(n, h) { const i = IM[n]; return i ? i.width * h / i.height : h; }

// ---------- 코스 만들기 (주차·단계마다 항상 같은 코스) ----------
function build(wk, d) {
  const D = DIFF[d], R = U.rng(wk.id * 1000 + d * 17 + 7), L = D.len;
  const E = [], pits = [], plats = [], deco = [], events = [];
  const rnd = (a, b) => a + R() * (b - a);
  const pick = o => { let t = 0; for (const k in o) t += o[k]; let r = R() * t; for (const k in o) { r -= o[k]; if (r <= 0) return k; } return Object.keys(o)[0]; };
  const coin = (x, y) => E.push({ t: "coin", x, y, r: 20 });
  const line = (x, n, y = GY - 36, sp = 54) => { for (let i = 0; i < n; i++) coin(x + i * sp, y); };
  const arc = (xc, n, hgt, y0 = GY - 40) => { for (let i = 0; i < n; i++) { const f = n === 1 ? 0.5 : i / (n - 1); coin(xc + (f - 0.5) * (n - 1) * 56, y0 - Math.sin(f * Math.PI) * hgt); } };
  const ob = (t, x, extra = {}) => { const h = H[t]; const w = spriteW(t, h); E.push(Object.assign({ t, x, y: GY, w, h, ob: 1 }, extra)); return w; };
  // 특별 지점
  const ev = [];
  if (wk.id === 1) ev.push({ k: "cloud", x: L * 0.36 }, { k: "cloud", x: L * 0.7 });
  if (wk.id === 2) ev.push({ k: "tent", x: L * 0.34 }, { k: "tent", x: L * 0.68 });
  if (wk.id === 3) ev.push({ k: "pole", x: L * 0.27 }, { k: "pole", x: L * 0.52 }, { k: "pole", x: L * 0.77 });
  ev.forEach(e => events.push(Object.assign({ done: false }, e)));
  // 말씀 조각 위치
  const words = wk.land.words, wx = words.map((_, i) => Math.round(L * (i + 0.6) / (words.length + 0.4)));
  const near = (a, b, pad) => wx.some(x => x > a - pad && x < b + pad);
  const nearEv = (a, b) => ev.some(e => e.x > a - 700 && e.x < b + 500);
  const W = { rock: 3, double: D.pit ? 2 : 1, branch: 2, tumble: 1.2, coins: 1.2, plat: 1.4, crow: D.fly, pillar: D.pillar, pit: D.pit };
  if (wk.id === 2) W.tumble += 2.2;
  if (wk.id === 3) { W.snake = 3.2; W.grumble = d > 1 ? 1.6 : 0.8; }
  if (wk.id === 4) { W.curse = 2.6; W.crow += 0.8; }
  let x = 1100;
  while (x < L - 700) {
    let p = pick(W);
    const gap = rnd(D.gap[0], D.gap[1]) * (1 + 0.25 * (x / L));
    if (nearEv(x, x + 600)) { line(x, 6); x += 380; continue; }
    if ((p === "branch" || p === "crow" || p === "grumble") && near(x, x + 300, 160)) p = "rock";
    if (p === "pit" && near(x, x + 300, 120)) p = "coins";
    if (p === "rock") { const t = R() < 0.5 ? "o_rock" : "o_thorn"; ob(t, x + 60); arc(x + 60, 5, 150); line(x + 260, 3); x += 340; }
    else if (p === "double") { const sp = d === 1 ? 430 : rnd(250, 330); ob("o_thorn", x); ob("o_rock", x + sp); arc(x, 3, 140); arc(x + sp, 3, 140); x += sp + 200; }
    else if (p === "branch") { const w = ob("o_branch", x + 100, { y: GY - 66, hang: 1 }); line(x + 10, 4, GY - 28, 52); if (d > 1 && R() < 0.5) { ob("o_branch", x + 100 + w * 0.9, { y: GY - 66, hang: 1 }); line(x + 220, 3, GY - 28, 52); x += w; } x += 330; }
    else if (p === "tumble") { ob("o_tumble", x + 300, { vx: -(80 + d * 50 + R() * 50), roll: 1 }); line(x, 4); x += 380; }
    else if (p === "crow") { ob("o_crow", x + 400, { y: GY - 58, vx: -(110 + d * 40), fly: 1 }); line(x + 100, 5, GY - 28); x += 420; }
    else if (p === "pillar") { ob("o_pillar", x + 80); arc(x + 80, 5, 280); x += 360; }
    else if (p === "snake") { ob("o_snake", x + 60, { lunge: d >= 2 ? 1 : 0 }); arc(x + 60, 5, 160); x += 330; }
    else if (p === "grumble") { const gy = GY - 315; ob("o_grumble", x + 120, { y: gy, bob: R() * 6, float: 1 }); ob("o_rock", x + 120); line(x - 40, 2); x += 380; }
    else if (p === "curse") { ob("o_curse", x + 200, { y: GY - 330, curse: 1, y0: GY - 330 }); line(x, 4); x += 360; }
    else if (p === "pit") {
      const pw = d === 2 ? rnd(150, 210) : rnd(190, 270);
      pits.push([x + 80, x + 80 + pw]); arc(x + 80 + pw / 2, 5, 150); x += pw + 260;
      if (d === 3 && R() < 0.4) { ob("o_thorn", x); arc(x, 3, 140); x += 200; }
    }
    else if (p === "plat") {
      const n = 3, hs = [GY - 130, GY - 220, GY - 150];
      for (let i = 0; i < n; i++) { const px = x + i * 300, pw = 210; plats.push({ x: px, y: hs[i], w: pw }); line(px + 30, 3, hs[i] - 34, 60); }
      E.push({ t: R() < 0.5 ? "star" : "gem", x: x + 360, y: GY - 320, r: 26 });
      if (d > 1) ob("o_thorn", x + 440);
      x += n * 300 + 100;
    }
    else { line(x, 7); E.push({ t: "gem", x: x + 200, y: GY - 170, r: 24 }); x += 450; }
    x += gap;
  }
  // 말씀 조각
  words.forEach((t, i) => E.push({ t: "word", x: wx[i], y: GY - 165, r: 34, txt: t, i }));
  // 회복·아이템
  for (let i = 1; i <= D.hearts; i++) E.push({ t: "heart", x: L * i / (D.hearts + 1) + 150, y: GY - 150, r: 26 });
  E.push({ t: "shield", x: L * 0.18, y: GY - 160, r: 28 }, { t: "magnet", x: L * 0.46, y: GY - 160, r: 28 }, { t: "shield", x: L * 0.62, y: GY - 160, r: 28 }, { t: "magnet", x: L * 0.86, y: GY - 160, r: 28 });
  // 배경 소품
  for (let xx = 300; xx < L + 1500; xx += 700 + R() * 900) deco.push({ t: wk.id === 4 ? "i_tent" : (R() < 0.6 ? "i_palm" : "i_tent"), x: xx, h: 120 + R() * 50 });
  E.sort((a, b) => a.x - b.x);
  return { E, pits, plats, deco, events };
}

// ---------- 게임 시작 ----------
function start() {
  const wk = WEEKS[sel.w - 1], D = DIFF[sel.d];
  const c = build(wk, sel.d);
  G = { wk, d: sel.d, D, ...c, x: 0, y: GY, vy: 0, jumps: 0, ground: true, slideHold: false, slide: false, v: D.v0, energy: 100,
    score: 0, coins: 0, combo: 0, maxCombo: 0, got: [], hits: 0, inv: 0, shield: 0, magnet: 0, poison: 0, ev: null,
    t: 0, state: "count", fx: [], txt: [], camY: 0, falls: 0, extra: 0, runT: 0 };
  $("words").innerHTML = wk.land.words.map(w => `<span>${esc(w)}</span>`).join("");
  $("pgG").src = `img/${GOAL[wk.id]}.png`;
  hideOv(); layout(); hud();
  let n = 3; const el = document.createElement("div"); el.className = "cnt"; document.body.appendChild(el);
  const tick = () => { if (n > 0) { el.textContent = n; U.sfx("pop"); n--; setTimeout(tick, 650); } else { el.textContent = "출발!"; U.sfx("big"); setTimeout(() => el.remove(), 500); G.state = "run"; banner(wk.land.place, wk.land.tip.split("!")[0] + "!"); } };
  tick();
  $("hint").style.opacity = 1; setTimeout(() => $("hint").style.opacity = 0, 5000);
  last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
}

function inPit(x) { for (const p of G.pits) if (x > p[0] + 8 && x < p[1] - 8) return true; return false; }
function jump() {
  if (!G || G.state !== "run") return;
  if (G.ground || G.jumps < 2) {
    G.vy = G.jumps === 0 && G.ground ? -980 : -860; G.jumps = G.ground ? 1 : G.jumps + 1; G.ground = false; G.slide = false; U.sfx("jump");
    if (G.jumps === 2) burst(G.x, G.y, "#fff", 8);
  }
}
function setSlide(on) { if (!G) return; G.slideHold = on; if (on && G.state === "run" && !G.ground && G.vy < 900) G.vy = 1100; }

let bannerT = 0;
function banner(a, b = "") { const el = $("banner"); el.innerHTML = esc(a) + (b ? `<small>${esc(b)}</small>` : ""); el.classList.add("on"); clearTimeout(bannerT); bannerT = setTimeout(() => el.classList.remove("on"), 2200); }
function float(x, y, txt, col = "#fff", sz = 30) { G.txt.push({ x, y, txt, col, sz, t: 0 }); }
function burst(x, y, col, n = 10) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 120 + Math.random() * 260; G.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 100, t: 0, col, r: 4 + Math.random() * 5 }); } }
function addScore(n, x, y, col) { const m = 1 + Math.min(4, Math.floor(G.combo / 12)); const v = Math.round(n * m); G.score += v; if (x != null) float(x, y, "+" + v, col || "#fff7a8", 26); }

function hurt(o) {
  if (G.inv > 0) return;
  if (G.shield > 0) { G.shield = 0; G.inv = 1; U.sfx("pop"); burst(G.x, G.y - 60, "#ffe45c", 16); float(G.x, G.y - 140, "방패가 막아 줬어요!", "#fff3a0", 28); if (o) o.dead = 1; return; }
  G.energy -= G.D.hit; G.hits++; G.combo = 0; G.inv = 1.3; U.sfx("hit");
  if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
  float(G.x, G.y - 140, "-" + G.D.hit, "#ff6b6b", 34);
  if (o && o.t === "o_snake") { G.poison = 6; banner("불뱀에 물렸어요!", G.wk.id === 3 ? "장대 위 놋뱀 밑을 지나가면 살아요" : ""); }
}

// ---------- 업데이트 ----------
function update(dt) {
  if (!G || G.state !== "run") return;
  const D = G.D, L = D.len;
  G.t += dt; G.runT += dt;
  const prog = Math.min(1, G.x / L);
  const tv = G.ev && G.ev.k === "cloud" ? 0 : D.v0 + (D.v1 - D.v0) * prog;
  G.v += (tv - G.v) * Math.min(1, dt * (G.ev ? 3 : 1.5));
  const px = G.x;
  G.x += G.v * dt;
  // 플레이어 물리
  const prevY = G.y;
  G.vy += 2700 * dt; G.y += G.vy * dt;
  let land = null;
  if (G.vy >= 0) {
    for (const p of G.plats) if (G.x + PW * 0.35 > p.x && G.x - PW * 0.35 < p.x + p.w && prevY <= p.y + 2 && G.y >= p.y) { land = p.y; break; }
    if (land == null && !inPit(G.x) && prevY <= GY + 6 && G.y >= GY) land = GY;
  }
  if (land != null) { if (!G.ground && G.vy > 300) burst(G.x, land, "rgba(255,255,255,.8)", 4); G.y = land; G.vy = 0; G.ground = true; G.jumps = 0; }
  else if (G.ground && G.vy > 0) {
    // 발판 끝에서 떨어지기
    const onP = G.plats.some(p => G.x > p.x - 10 && G.x < p.x + p.w + 10 && Math.abs(G.y - p.y) < 3);
    const onG = !inPit(G.x) && Math.abs(G.y - GY) < 3;
    if (!onP && !onG) { G.ground = false; G.jumps = Math.max(G.jumps, 1); }
  }
  G.slide = G.slideHold && G.ground;
  if (G.y > GY + 260) { // 구덩이에 빠짐
    const p = G.pits.find(p => G.x > p[0] - 40 && G.x < p[1] + 60) || [G.x, G.x];
    G.x = p[1] + 60; G.y = GY - 260; G.vy = 0; G.energy -= 25; G.falls++; G.hits++; G.combo = 0; G.inv = 1.5; U.sfx("hit");
    float(G.x, GY - 300, "떨어졌어요! -25", "#ff8a8a", 32);
  }
  // 에너지
  G.energy -= D.drain * dt * (G.poison > 0 ? 3 : 1) * (G.ev ? 0 : 1);
  if (G.ev) G.energy = Math.min(100, G.energy + 4 * dt);
  G.inv -= dt; G.shield -= dt; G.magnet -= dt; G.poison -= dt;
  // 특별 지점
  for (const e of G.events) {
    if (!e.done && G.x >= e.x) {
      e.done = true;
      if (e.k === "cloud") {
        G.ev = { k: "cloud", t: 0, dur: 4.2 }; banner("구름이 머물렀어요!", "우리도 머물러요. 하늘에서 만나가 내려요");
        for (let i = 0; i < 12; i++) G.E.push({ t: "manna", x: G.x + 140 + i * 60 + Math.random() * 30, y: VT - 40 - i * 45 - Math.random() * 60, vy: 0, r: 22, fall: 1 });
        G.E.sort((a, b) => a.x - b.x); U.sfx("heal");
      } else if (e.k === "tent") {
        G.energy = Math.min(100, G.energy + 40); addScore(150, G.x, G.y - 160, "#b8ffb0"); banner("쉼터에 왔어요!", "언약궤가 먼저 와서 쉴 곳을 찾아 두었어요"); U.sfx("heal"); burst(G.x, G.y - 60, "#b8ffb0", 18);
      } else if (e.k === "pole") {
        const was = G.poison > 0; G.poison = 0; G.energy = Math.min(100, G.energy + 25); addScore(150, G.x, G.y - 160, "#ffe7a0");
        banner(was ? "놋뱀을 바라보았어요! 살았어요" : "놋뱀을 바라보아요", "보면 살리라 (민수기 21장 8절)"); U.sfx("heal"); burst(G.x, G.y - 60, "#ffd27a", 20);
      }
    }
  }
  if (G.ev) { G.ev.t += dt; if (G.ev.t > G.ev.dur) { G.ev = null; banner("구름이 떠올랐어요!", "출발!"); U.sfx("big"); } }
  // 물체
  const pb = { x: G.x - PW / 2, y: G.y - (G.slide ? PH * 0.48 : PH), w: PW, h: G.slide ? PH * 0.48 : PH };
  const lo = G.x - 400, hi = G.x + viewW + 200;
  for (const o of G.E) {
    if (o.x < lo - 600) continue;
    if (o.x > hi + 800) break;
    if (o.dead) continue;
    if (o.vx && o.x < hi) o.x += o.vx * dt;
    if (o.lunge && !o.jumped && o.x - G.x < 300 && o.x > G.x) { o.jumped = 1; o.vy = -760; o.yy = 0; }
    if (o.vy != null && o.t === "o_snake") { o.vy += 2400 * dt; o.yy = Math.min(0, (o.yy || 0) + o.vy * dt); if (o.yy === 0 && o.vy > 0) o.vy = null; o.y = GY + (o.yy || 0); }
    if (o.fall) { o.vy += 900 * dt; o.y = Math.min(GY - 26, o.y + o.vy * dt); if (o.y >= GY - 26) o.fall = 0; }
    if (o.curse) {
      const dx = o.x - G.x; o.y = o.y0 + Math.min(1, Math.max(0, (900 - dx) / 600)) * 170;
      if (dx < G.D.cursD) { o.dead = 1; G.E.push({ t: "bless", x: o.x, y: o.y + 20, r: 30 }); G.E.sort((a, b) => a.x - b.x); burst(o.x, o.y, "#ffe45c", 18); float(o.x, o.y - 60, "저주가 복으로!", "#fff3a0", 30); U.sfx("word"); continue; }
    }
    if (o.ob) {
      const b = obBox(o);
      if (pb.x < b.x + b.w && pb.x + pb.w > b.x && pb.y < b.y + b.h && pb.y + pb.h > b.y) hurt(o);
    } else {
      // 아이템
      let dx = o.x - G.x, dy = o.y - (G.y - pb.h / 2);
      if (G.magnet > 0 && (o.t === "coin" || o.t === "manna" || o.t === "bless") && Math.abs(dx) < 330 && Math.abs(dy) < 330) { o.x -= dx * Math.min(1, dt * 9); o.y -= dy * Math.min(1, dt * 9); dx = o.x - G.x; dy = o.y - (G.y - pb.h / 2); }
      if (Math.abs(dx) < PW / 2 + o.r && Math.abs(dy) < pb.h / 2 + o.r) collect(o);
    }
  }
  // 효과
  G.fx.forEach(f => { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 700 * dt; }); G.fx = G.fx.filter(f => f.t < 0.7);
  G.txt.forEach(f => { f.t += dt; f.y -= 70 * dt; }); G.txt = G.txt.filter(f => f.t < 1.1);
  if (G.x >= L + 60) return finish(true);
  if (G.energy <= 0) { G.energy = 0; return finish(false); }
  hud();
}
function obBox(o) {
  const w = o.w, h = o.h;
  if (o.hang) return { x: o.x - w * 0.42, y: o.y - h - 40, w: w * 0.84, h: h + 40 - 18 };
  if (o.t === "o_crow") return { x: o.x - w * 0.32, y: o.y - h * 0.8, w: w * 0.6, h: h * 0.6 };
  if (o.t === "o_pillar") return { x: o.x - w * 0.36, y: o.y - h * 0.94, w: w * 0.72, h: h * 0.94 };
  if (o.float || o.curse) return { x: o.x - w * 0.34, y: o.y - h * 0.8, w: w * 0.68, h: h * 0.62 };
  return { x: o.x - w * 0.34, y: o.y - h * 0.78, w: w * 0.68, h: h * 0.78 };
}
function collect(o) {
  o.dead = 1; G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo);
  const t = o.t;
  if (t === "coin") { G.coins++; addScore(10); U.sfx("coin"); burst(o.x, o.y, "#ffe45c", 4); }
  else if (t === "manna") { addScore(30, o.x, o.y - 30, "#ffffff"); G.energy = Math.min(100, G.energy + 3); U.sfx("coin"); burst(o.x, o.y, "#fff", 6); }
  else if (t === "star") { addScore(80, o.x, o.y - 30); U.sfx("big"); burst(o.x, o.y, "#ffe45c", 14); }
  else if (t === "gem") { addScore(120, o.x, o.y - 30, "#b8d8ff"); U.sfx("big"); burst(o.x, o.y, "#9ad0ff", 14); }
  else if (t === "bless") { addScore(200, o.x, o.y - 30, "#fff3a0"); U.sfx("big"); burst(o.x, o.y, "#ffe45c", 16); }
  else if (t === "heart") { G.energy = Math.min(100, G.energy + 25); float(o.x, o.y - 40, "힘 +25", "#ff9ab0", 30); U.sfx("heal"); burst(o.x, o.y, "#ff8fb1", 12); }
  else if (t === "shield") { G.shield = 12; float(o.x, o.y - 40, "방패!", "#fff3a0", 32); U.sfx("lvl"); }
  else if (t === "magnet") { G.magnet = 9; float(o.x, o.y - 40, "자석!", "#ffb0b0", 32); U.sfx("lvl"); }
  else if (t === "word") {
    G.got.push(o.i); G.score += 300; U.sfx("word"); burst(o.x, o.y, "#fff3a0", 20);
    const sp = $("words").children[o.i]; if (sp) sp.classList.add("on");
    banner(o.txt, `말씀 조각 ${G.got.length}/${G.wk.land.words.length}`);
  }
}

// ---------- HUD ----------
let lastScore = -1;
function hud() {
  if (!G) return;
  const e = Math.max(0, G.energy), b = $("enB");
  b.style.width = e + "%"; b.className = G.poison > 0 ? "poison" : (e < 30 ? "low" : "");
  if (G.score !== lastScore) { $("scB").textContent = G.score.toLocaleString(); lastScore = G.score; }
  const m = 1 + Math.min(4, Math.floor(G.combo / 12));
  $("cbB").textContent = m > 1 ? `콤보 x${m}` : (G.shield > 0 ? "방패 ON" : (G.magnet > 0 ? "자석 ON" : ""));
  $("pgB").style.width = Math.min(100, G.x / G.D.len * 100) + "%";
}

// ---------- 그리기 ----------
function spr(n, x, yb, h, o = {}) {
  const i = IM[n]; if (!i) return;
  const w = i.width * h / i.height;
  ctx.save(); ctx.translate(x, yb);
  if (o.rot) ctx.rotate(o.rot);
  if (o.flip) ctx.scale(-1, 1);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.drawImage(i, -w / 2, o.center ? -h / 2 : -h, w, h);
  ctx.restore();
}
function draw() {
  if (!G) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#14123a"; ctx.fillRect(0, 0, cv.width, cv.height);
    const bg = IM["bg" + sel.w]; if (bg) { const sc = Math.max(cv.width / bg.width, cv.height / bg.height); ctx.drawImage(bg, (cv.width - bg.width * sc) / 2, (cv.height - bg.height * sc) / 2, bg.width * sc, bg.height * sc); }
    return;
  }
  const s = scale * DPR, wk = G.wk, th = THEME[wk.id];
  const PX = Math.min(260, viewW * 0.24);
  const cam = G.x - PX;
  // 세로 카메라 (높이 뛰면 따라 올라감)
  const want = Math.min(0, (G.y - PH - 80) - VT);
  G.camY += (want - G.camY) * 0.12;
  const top = VT + G.camY - Math.max(0, viewH - VH) * 0.7;
  ctx.setTransform(s, 0, 0, s, 0, 0);
  // 배경
  const bg = IM["bg" + wk.id];
  ctx.fillStyle = SKY[wk.id] || "#8fd0ff"; ctx.fillRect(0, 0, viewW, viewH + 10);
  if (bg) {
    const bh = GY - VT + 30, bw = bg.width * bh / bg.height, by = GY - top + 30 - bh;
    let ox = -((cam * 0.22) % bw); if (ox > 0) ox -= bw;
    for (let x = ox; x < viewW; x += bw) ctx.drawImage(bg, x, by, bw + 1, bh);
  }
  ctx.save(); ctx.translate(0, -top);
  // 주차별 하늘 안내
  const tt = G.t;
  if (wk.id === 1 && !G.ev) { const cx = viewW * 0.58, cy = VT + 110 + Math.sin(tt * 1.3) * 8; spr("i_cloud", cx, cy + 50, 100); ctx.font = "22px Jua"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.strokeStyle = "rgba(30,60,120,.7)"; ctx.lineWidth = 5; ctx.strokeText("앞서 가는 구름", cx, cy + 82); ctx.fillText("앞서 가는 구름", cx, cy + 82); }
  if (wk.id === 2) { const ax = viewW * 0.8 - (G.ev ? 0 : 0), ay = GY - 6 + Math.sin(tt * 8) * 3; ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = "#fff7c0"; ctx.beginPath(); ctx.arc(ax, ay - 50, 90, 0, 7); ctx.fill(); ctx.restore(); spr("i_ark", ax, ay, 92); ctx.font = "22px Jua"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.strokeStyle = "rgba(60,30,0,.7)"; ctx.lineWidth = 5; ctx.strokeText("앞서 가는 언약궤", ax, ay - 104); ctx.fillText("앞서 가는 언약궤", ax, ay - 104); }
  
  ctx.translate(-cam, 0);
  // 배경 소품 (느리게)
  for (const d of G.deco) {
    const dx = d.x - cam * 0.45 + cam; // 반 속도로 지나감
    if (dx - cam < -200 || dx - cam > viewW + 200) continue;
    spr(d.t, dx, GY + 4, d.h, { alpha: 0.85 });
  }
  // 특별 지점 그림
  for (const e of G.events) {
    if (e.x - cam < -400 || e.x - cam > viewW + 400) continue;
    if (e.k === "cloud") { spr("i_tabernacle", e.x + 260, GY + 4, 170); spr("i_cloud", e.x + 260, GY - 150 + Math.sin(tt * 2) * 6, 110); }
    if (e.k === "tent") { spr("i_tent", e.x, GY + 4, 170); ctx.font = "26px Jua"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.strokeStyle = "rgba(60,30,0,.7)"; ctx.lineWidth = 6; ctx.strokeText("쉼터", e.x, GY - 180); ctx.fillText("쉼터", e.x, GY - 180); }
    if (e.k === "pole") { ctx.save(); ctx.globalAlpha = 0.3 + 0.15 * Math.sin(tt * 4); ctx.fillStyle = "#ffe7a0"; ctx.beginPath(); ctx.arc(e.x, GY - 210, 110, 0, 7); ctx.fill(); ctx.restore(); spr("i_pole", e.x, GY + 4, 300); }
  }
  // 결승점
  const gx = G.D.len + 160;
  if (gx - cam < viewW + 400) {
    spr(GOAL[wk.id], gx, GY + 6, wk.id === 3 ? 320 : 230);
    ctx.fillStyle = "#fff"; ctx.fillRect(G.D.len + 50, GY - 170, 10, 170);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? "#222" : "#fff"; ctx.fillRect(G.D.len + 60 + j * 22, GY - 170 + i * 14, 22, 14); }
  }
  // 땅
  const x0 = cam - 20, x1 = cam + viewW + 20;
  const segs = []; let sx = x0;
  for (const p of G.pits) { if (p[1] < x0 || p[0] > x1) continue; if (p[0] > sx) segs.push([sx, p[0]]); sx = Math.max(sx, p[1]); }
  if (sx < x1) segs.push([sx, x1]);
  const gb = top + viewH + 40;
  for (const [a, b] of segs) {
    const gr = ctx.createLinearGradient(0, GY, 0, gb); gr.addColorStop(0, th.g1); gr.addColorStop(1, th.g2);
    ctx.fillStyle = gr; U.rr(ctx, a, GY, b - a, gb - GY, 10); ctx.fill();
    ctx.fillStyle = th.lip; ctx.fillRect(a + 4, GY, b - a - 8, 8);
    ctx.strokeStyle = th.lip; ctx.lineWidth = 4; U.rr(ctx, a, GY, b - a, gb - GY, 10); ctx.stroke();
    ctx.fillStyle = th.dot;
    for (let k = Math.ceil(a / 90) * 90; k < b - 20; k += 90) { ctx.beginPath(); ctx.ellipse(k + 30, GY + 40 + ((k / 90) % 3) * 18, 14, 6, 0, 0, 7); ctx.fill(); }
  }
  for (const p of G.pits) { if (p[1] < x0 || p[0] > x1) continue; ctx.fillStyle = "rgba(20,10,30,.5)"; ctx.fillRect(p[0], GY + 6, p[1] - p[0], gb - GY); }
  // 발판
  for (const p of G.plats) {
    if (p.x + p.w < x0 || p.x > x1) continue;
    ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(p.x + 10, p.y + 30, p.w - 20, 10);
    const gr = ctx.createLinearGradient(0, p.y, 0, p.y + 34); gr.addColorStop(0, "#c8935a"); gr.addColorStop(1, "#8a5a2b");
    ctx.fillStyle = gr; U.rr(ctx, p.x, p.y, p.w, 34, 12); ctx.fill(); ctx.strokeStyle = "#5a3818"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#7cc85a"; U.rr(ctx, p.x - 4, p.y - 6, p.w + 8, 14, 7); ctx.fill(); ctx.strokeStyle = "#3d7a2a"; ctx.lineWidth = 3; ctx.stroke();
  }
  // 물체
  for (const o of G.E) {
    if (o.x < x0 - 200) continue; if (o.x > x1 + 200) break; if (o.dead) continue;
    if (o.ob) {
      let rot = 0, yb = o.y;
      if (o.roll) rot = -tt * 6 * (o.vx ? 1 : 0), yb = o.y - Math.abs(Math.sin(tt * 6 + o.x)) * 14;
      if (o.float) yb = o.y + Math.sin(tt * 2 + o.x) * 22;
      if (o.t === "o_crow") yb = o.y + Math.sin(tt * 7 + o.x) * 8;
      if (o.hang) { ctx.strokeStyle = "#6b4a2a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(o.x - 30, o.y - o.h + 20); ctx.lineTo(o.x - 30, top - 10); ctx.stroke(); }
      if (o.roll) { ctx.save(); ctx.translate(o.x, yb - o.h / 2); ctx.rotate(rot); const i = IM[o.t]; if (i) ctx.drawImage(i, -o.w / 2, -o.h / 2, o.w, o.h); ctx.restore(); }
      else spr(o.t, o.x, yb, o.h, { flip: o.t === "o_curse" ? 0 : 0 });
      if (o.curse) { ctx.font = "20px Jua"; ctx.textAlign = "center"; ctx.fillStyle = "#e8dcff"; ctx.fillText("저주 구름", o.x, yb - o.h - 6); }
    } else drawItem(o, tt);
  }
  // 플레이어
  drawHero(tt);
  // 효과
  G.fx.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / 0.7); ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  G.txt.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.1); ctx.font = `${f.sz}px Jua`; ctx.lineWidth = 6; ctx.strokeStyle = "rgba(30,20,60,.8)"; ctx.strokeText(f.txt, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, f.y); }); ctx.globalAlpha = 1;
  ctx.restore();
  // 독 화면 테두리
  if (G.poison > 0) { ctx.fillStyle = `rgba(120,200,40,${0.12 + 0.06 * Math.sin(tt * 8)})`; ctx.fillRect(0, 0, viewW, viewH + 10); }
  if (G.state === "pause") { ctx.fillStyle = "rgba(10,8,30,.45)"; ctx.fillRect(0, 0, viewW, 2000); }
}
function drawItem(o, tt) {
  const bob = Math.sin(tt * 4 + o.x * 0.01) * 5;
  if (o.t === "coin") { const sx = Math.abs(Math.cos(tt * 4 + o.x * 0.02)); const i = IM.i_coin; if (i) { const h = H.i_coin, w = i.width * h / i.height; ctx.drawImage(i, o.x - w * sx / 2, o.y - h / 2, w * Math.max(0.15, sx), h); } return; }
  if (o.t === "manna") { ctx.fillStyle = "#fffdf2"; ctx.strokeStyle = "#d8c89a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(o.x, o.y, 22, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#efe2b8"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(o.x - 10 + k * 7, o.y - 2 + (k % 2) * 5, 2.2, 0, 7); ctx.fill(); } return; }
  if (o.t === "word") {
    ctx.save(); ctx.translate(o.x, o.y + bob);
    ctx.globalAlpha = 0.35 + 0.2 * Math.sin(tt * 5); ctx.fillStyle = "#fff6b0"; ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.font = "30px Jua"; const tw = ctx.measureText(o.txt).width + 34;
    ctx.fillStyle = "#fff3c4"; ctx.strokeStyle = "#b5651d"; ctx.lineWidth = 5; U.rr(ctx, -tw / 2, -26, tw, 52, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.arc(-tw / 2, 0, 9, 0, 7); ctx.arc(tw / 2, 0, 9, 0, 7); ctx.fill();
    ctx.fillStyle = "#6b3a00"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.txt, 0, 2); ctx.textBaseline = "alphabetic";
    ctx.restore(); return;
  }
  if (o.t === "bless") { ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = "#fff3a0"; ctx.beginPath(); ctx.arc(o.x, o.y + bob, 46, 0, 7); ctx.fill(); ctx.restore(); spr("i_scroll", o.x, o.y + bob, 56, { center: 1 }); return; }
  const n = "i_" + o.t; const h = H[n] || 50;
  if (o.t === "shield" || o.t === "magnet" || o.t === "heart") { ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(o.x, o.y + bob, h * 0.7, 0, 7); ctx.fill(); ctx.restore(); }
  spr(n, o.x, o.y + bob, h, { center: 1 });
}
function drawHero(tt) {
  const hc = HERO[S.char] || HERO.boy, img = IM[hc.n];
  let f = Math.floor(tt * (8 + G.v / 90)) % 4;
  if (!G.ground) f = 4; if (G.slide) f = 5;
  if (G.ev && G.ground) f = 0;
  if (G.inv > 0 && Math.floor(G.inv * 12) % 2 === 0) return;
  const x = G.x, y = G.y;
  ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(x, G.ground ? y : Math.min(GY, y + 200), 34, 8, 0, 0, 7); if (!inPit(x)) ctx.fill();
  if (G.shield > 0) { ctx.save(); ctx.globalAlpha = 0.35 + 0.1 * Math.sin(tt * 8); ctx.fillStyle = "#ffe45c"; ctx.beginPath(); ctx.arc(x, y - 62, 82, 0, 7); ctx.fill(); ctx.restore(); }
  if (G.magnet > 0) { ctx.save(); ctx.strokeStyle = "rgba(255,90,90,.5)"; ctx.lineWidth = 4; ctx.setLineDash([10, 10]); ctx.lineDashOffset = -tt * 60; ctx.beginPath(); ctx.arc(x, y - 60, 100, 0, 7); ctx.stroke(); ctx.restore(); }
  if (!img) { U.hero(ctx, x, y, { col: S.col, pose: "run", t: tt, s: 2 }); return; }
  const dh = 132, sc = dh / img.height, dw = hc.cw * sc;
  if (G.poison > 0) ctx.filter = "hue-rotate(60deg) saturate(1.3)";
  ctx.drawImage(img, f * hc.cw, 0, hc.cw, img.height, x - dw / 2 - 4, y - dh + 4, dw, dh);
  ctx.filter = "none";
  if (S.name) { ctx.font = "20px Jua"; ctx.textAlign = "center"; const w = ctx.measureText(S.name).width + 16; ctx.fillStyle = "rgba(20,16,50,.7)"; U.rr(ctx, x - w / 2, y + 8, w, 26, 9); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillText(S.name, x, y + 28); }
}

function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt); draw();
  raf = requestAnimationFrame(loop);
}

// ---------- 입력 ----------
addEventListener("keydown", e => {
  if (e.repeat) return;
  if (!$("ov").hidden) return;
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); jump(); }
  if (e.code === "ArrowDown" || e.code === "KeyS") { e.preventDefault(); setSlide(true); }
  if (e.code === "Escape" || e.code === "KeyP") pause();
});
addEventListener("keyup", e => { if (e.code === "ArrowDown" || e.code === "KeyS") setSlide(false); });
const hold = (el, on, off) => {
  el.addEventListener("pointerdown", e => { e.preventDefault(); el.classList.add("on"); on(); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(t => el.addEventListener(t, () => { el.classList.remove("on"); off && off(); }));
};
hold($("jumpB"), jump); hold($("slideB"), () => setSlide(true), () => setSlide(false));
// 가로 화면: 화면 왼쪽 = 점프, 오른쪽 = 슬라이드
const touches = new Map();
$("wrap").addEventListener("pointerdown", e => {
  if (portrait || e.target.closest("button")) return;
  e.preventDefault();
  const right = e.clientX > innerWidth / 2;
  touches.set(e.pointerId, right);
  if (right) setSlide(true); else jump();
});
const up = e => { if (touches.has(e.pointerId)) { if (touches.get(e.pointerId)) setSlide(false); touches.delete(e.pointerId); } };
addEventListener("pointerup", up); addEventListener("pointercancel", up);
$("pauseB").onclick = () => pause();
document.addEventListener("visibilitychange", () => { if (document.hidden && G && G.state === "run") pause(); });

// ---------- 카드 ----------
const ov = $("ov"), cd = $("cd");
function showOv(html) { cd.innerHTML = html; ov.hidden = false; cd.scrollTop = 0; }
function hideOv() { ov.hidden = true; }
const rec = w => { const r = S.land[w] = S.land[w] || {}; r.best = r.best || {}; r.stars = r.stars || {}; return r; };
const starsHtml = n => `<span class="st">${[1, 2, 3].map(i => i <= n ? "★" : "☆").join("")}</span>`;

function pause() {
  if (!G || G.state !== "run") return;
  G.state = "pause";
  showOv(`<h2>잠시 멈춤</h2><p class="sub">${esc(G.wk.title)} · ${DIFF[G.d].name} 단계</p>
  <button class="btn y" id="resB"><img src="img/u_play.png" alt="">계속 달리기</button>
  <div class="row2"><button class="btn g" id="rsB"><img src="img/u_retry.png" alt="">처음부터</button><button class="btn g" id="mnB"><img src="img/u_map.png" alt="">고르기</button></div>
  <button class="btn g" id="sndB"><img src="img/u_sound.png" alt="">효과음 ${S.snd ? "끄기" : "켜기"}</button>`);
  $("resB").onclick = () => { hideOv(); G.state = "run"; last = performance.now(); };
  $("rsB").onclick = () => start();
  $("mnB").onclick = () => { G = null; menu(); };
  $("sndB").onclick = () => { S.snd = !S.snd; U.save(); $("sndB").lastChild.textContent = "효과음 " + (S.snd ? "끄기" : "켜기"); };
}

function menu() {
  G = null; layout();
  const wkBtns = WEEKS.map(w => { const r = rec(w.id); const st = Math.max(0, ...[1, 2, 3].map(d => r.stars[d] || 0)); const nd = [1, 2, 3].filter(d => r.stars[d]).length;
    return `<button data-w="${w.id}" class="${w.id === sel.w ? "on" : ""}">${esc(w.label)} · ${esc(w.day)}<b>${esc(w.title)}</b>${esc(w.land.place)} ${r.stamp ? '<span class="tag">도장</span>' : ""}<br><span class="st">${nd ? `깬 단계 ${nd}/3 · ` : ""}${starsHtml(st)}</span></button>`; }).join("");
  const r = rec(sel.w);
  const dBtns = [1, 2, 3].map(d => `<button data-d="${d}" class="${d === sel.d ? "on" : ""}"><img src="img/${DIFF[d].icon}.png" alt="">${DIFF[d].name}<small>${DIFF[d].sub}${r.best[d] ? ` · 최고 ${r.best[d].toLocaleString()}` : ""}</small><span class="st">${starsHtml(r.stars[d] || 0)}</span></button>`).join("");
  const chars = ["boy", "girl"].map(c => `<button data-c="${c}" class="${S.char === c ? "on" : ""}"><i style="background-image:url(img/${HERO[c].n}.png)"></i>${CH[c]}</button>`).join("");
  showOv(`<h2>키움랜드 · 말씀 런</h2><p class="sub">${esc(S.name || "친구")}, 어느 길을 달려 볼까요? 단계는 처음부터 모두 열려 있어요.</p>
  ${chal ? `<div class="chal"><img src="img/u_trophy.png" alt="">${esc(chal.n)} 친구가 ${chal.w}주 ${DIFF[chal.d].name} 단계에서 ${chal.s.toLocaleString()}점! 이길 수 있을까요?</div>` : ""}
  <div class="sec">1. 누구랑 달릴까요?</div><div class="chars" id="chs">${chars}</div>
  <div class="sec">2. 몇 주 말씀?</div><div class="wks" id="wks">${wkBtns}</div>
  <div class="sec">3. 단계</div><div class="dfs" id="dfs">${dBtns}</div>
  <button class="btn" id="goB" style="margin-top:14px"><img src="img/u_play.png" alt="">출발 준비</button>
  <div class="row2"><a class="btn g" href="index.html" style="text-decoration:none"><img src="img/u_home.png" alt="">처음 화면</a><button class="btn g" id="rkB"><img src="img/u_trophy.png" alt="">기록 보기</button></div>`);
  $("chs").onclick = e => { const b = e.target.closest("button"); if (!b) return; S.char = b.dataset.c; U.save(); menu(); };
  $("wks").onclick = e => { const b = e.target.closest("button"); if (!b) return; sel.w = +b.dataset.w; menu(); };
  $("dfs").onclick = e => { const b = e.target.closest("button"); if (!b) return; sel.d = +b.dataset.d; menu(); };
  $("goB").onclick = intro;
  $("rkB").onclick = ranks;
}
function ranks() {
  const wk = WEEKS[sel.w - 1];
  showOv(`<h2>${esc(wk.label)} 기록</h2><p class="sub">${esc(wk.title)} · 이 기기에 저장된 기록이에요</p>
  ${[1, 2, 3].map(d => { const L = S.rank[`${sel.w}-${d}`] || []; return `<div class="sec"><img src="img/${DIFF[d].icon}.png" alt="" style="width:30px;vertical-align:-8px"> ${DIFF[d].name} 단계</div>${L.length ? `<table class="rank">${L.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.n)}</td><td>${"★".repeat(x.st)}</td><td>${x.s.toLocaleString()}</td></tr>`).join("")}</table>` : '<p class="small">아직 기록이 없어요</p>'}`; }).join("")}
  <button class="btn g" id="bkB">돌아가기</button>`);
  $("bkB").onclick = menu;
}
function intro() {
  const wk = WEEKS[sel.w - 1], D = DIFF[sel.d];
  showOv(`<h2>${esc(wk.land.place)}</h2><p class="sub">${esc(wk.label)} · ${esc(wk.title)} (${esc(wk.text)}) · ${D.name} 단계</p>
  <div class="story">${esc(wk.land.story)}</div>
  <div class="story" style="background:#eef8ff"><b style="font-family:Jua;font-weight:400">이번 길의 비밀</b><br>${esc(wk.land.tip)}</div>
  <div class="keys"><b>조작</b> · 점프 (공중에서 한 번 더 누르면 2단 점프) · 슬라이드 (꾹 누르기, 공중에서 누르면 빨리 내려와요)<br>
  컴퓨터: 스페이스/↑ 점프, ↓ 슬라이드, P 멈춤 · 가로 화면: 왼쪽 누르기 점프, 오른쪽 꾹 슬라이드<br>
  <b>별 3개 받는 법</b> · 끝까지 달리기 ★ · 말씀 조각 ${wk.land.words.length}개 다 모으기 ★ · 부딪힘 2번 이하 ★</div>
  <button class="btn y" id="stB"><img src="img/u_play.png" alt="">출발!</button><button class="btn g" id="bkB">돌아가기</button>`);
  $("stB").onclick = start; $("bkB").onclick = menu;
}

// ---------- 끝 ----------
function finish(ok) {
  G.state = "end"; hud();
  const wk = G.wk, D = G.D, nw = wk.land.words.length;
  const res = { ok, w: wk.id, d: G.d, base: G.score, coins: G.coins, words: G.got.length, nw, hits: G.hits, combo: G.maxCombo, prog: Math.min(100, Math.round(G.x / D.len * 100)), energy: Math.round(G.energy), quiz: 0 };
  res.stars = ok ? 1 + (res.words === nw ? 1 : 0) + (res.words === nw && res.hits <= 2 ? 1 : 0) : 0;
  if (ok) { U.sfx("clear"); banner("도착!", GOALNAME[wk.id]); setTimeout(() => quiz(res, 0), 1200); }
  else { U.sfx("no"); banner("힘이 다 떨어졌어요", "다시 도전!"); setTimeout(() => result(res), 1200); }
}
function quiz(res, i) {
  const wk = WEEKS[res.w - 1], Q = wk.land.quiz;
  if (i >= Q.length) { const r = rec(res.w); if (!r.stamp) return declare(res); return result(res); }
  const q = Q[i]; let tried = false;
  showOv(`<h2>말씀 퀴즈 보너스</h2><p class="prog">${i + 1} / ${Q.length} · 처음에 맞히면 +300점</p><p class="q">${esc(q.q)}</p>
  <div class="opts" id="op">${q.a.map((a, k) => `<button data-k="${k}">${esc(a)}</button>`).join("")}</div>`);
  $("op").onclick = e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    if (+b.dataset.k === q.c) {
      b.classList.add("ok"); U.sfx("word"); if (!tried) res.quiz += 300;
      [...$("op").children].forEach(x => x.disabled = true);
      setTimeout(() => quiz(res, i + 1), 700);
    } else { tried = true; b.classList.add("no"); b.disabled = true; U.sfx("no"); }
  };
}
function declare(res) {
  const wk = WEEKS[res.w - 1], L = wk.land.declare; let n = 0;
  showOv(`<h2>말씀 선포</h2><p class="sub">한 줄씩 누르면서 큰 소리로 읽어요</p>
  ${L.map((l, k) => `<button class="line" data-k="${k}">${esc(l)}</button>`).join("")}
  <div class="verse">${esc(wk.land.words.join(" "))}<span class="r">${esc(wk.land.ref)}</span></div>`);
  cd.querySelectorAll(".line").forEach(b => b.onclick = () => {
    if (b.classList.contains("on")) return; b.classList.add("on"); U.sfx("word"); n++;
    if (n === L.length) { rec(res.w).stamp = true; U.save(); res.stamp = true; setTimeout(() => result(res), 600); }
  });
}
function result(res) {
  const wk = WEEKS[res.w - 1], D = DIFF[res.d], r = rec(res.w);
  const total = Math.round((res.base + res.quiz + (res.ok ? res.energy * 10 : 0)) * (res.ok ? D.mult : 1));
  res.total = total;
  let isBest = false;
  if (res.ok) {
    isBest = !(r.best[res.d] >= total);
    if (isBest) r.best[res.d] = total;
    r.stars[res.d] = Math.max(r.stars[res.d] || 0, res.stars);
    const k = `${res.w}-${res.d}`, L = S.rank[k] = S.rank[k] || [];
    res.t = Date.now(); L.push({ n: S.name || CH[S.char], s: total, st: res.stars, t: res.t }); L.sort((a, b) => b.s - a.s); S.rank[k] = L.slice(0, 5);
    U.save();
  }
  const L = S.rank[`${res.w}-${res.d}`] || [];
  const beat = chal && chal.w === res.w && chal.d === res.d ? (total > chal.s ? `<div class="chal"><img src="img/u_crown.png" alt="">${esc(chal.n)} 친구 기록 ${chal.s.toLocaleString()}점을 이겼어요!</div>` : `<div class="chal"><img src="img/u_trophy.png" alt="">${esc(chal.n)} 친구 기록까지 ${(chal.s - total + 1).toLocaleString()}점 남았어요</div>`) : "";
  showOv(`<h2>${res.ok ? "완주!" : "아쉬워요!"}</h2><p class="sub">${esc(wk.label)} · ${esc(wk.title)} · ${D.name} 단계${res.ok ? "" : ` · ${res.prog}%까지 달렸어요`}</p>
  ${res.ok ? `<div class="stars">${[1, 2, 3].map(i => `<img src="img/i_star.png" class="${i <= res.stars ? "on" : ""}" alt="">`).join("")}</div>` : ""}
  <div class="score">${total.toLocaleString()}</div>
  ${isBest ? `<div class="rec"><img src="img/u_crown.png" alt="">최고 기록!</div>` : (res.ok && r.best[res.d] ? `<div class="rec" style="color:#888">최고 기록 ${r.best[res.d].toLocaleString()}</div>` : "")}
  ${res.stamp ? `<div class="stamp">${esc(wk.day)}<br>선포 완료</div>` : ""}
  ${beat}
  <div class="bd"><div>달리기 점수<b>${res.base.toLocaleString()}</b></div><div>말씀 조각<b>${res.words}/${res.nw}</b></div>
  <div>퀴즈 보너스<b>${res.quiz}</b></div><div>남은 힘 보너스<b>${res.ok ? res.energy * 10 : 0}</b></div>
  <div>최대 콤보<b>${res.combo}</b></div><div>부딪힘<b>${res.hits}번</b></div>
  ${res.ok && D.mult > 1 ? `<div style="grid-column:1/-1">${D.name} 단계 점수 x${D.mult}</div>` : ""}</div>
  ${res.ok ? `<div class="sec">이 기기 순위 · ${D.name} 단계</div><table class="rank">${L.map((x, i) => `<tr class="${x.t === res.t ? "me" : ""}"><td>${i + 1}</td><td>${esc(x.n)}</td><td>${"★".repeat(x.st)}</td><td>${x.s.toLocaleString()}</td></tr>`).join("")}</table>` : ""}
  ${!res.ok ? `<p class="small" style="text-align:center">하트를 먹으면 힘이 채워져요. ${wk.id === 3 ? "불뱀에 물리면 놋뱀 장대 밑을 지나가세요." : ""}</p>` : ""}
  <div class="row3"><button class="btn y" id="rsB"><img src="img/u_retry.png" alt="">다시</button>${res.ok ? `<button class="btn" id="shB"><img src="img/u_share.png" alt="">자랑하기</button>` : ""}<button class="btn g" id="mnB"><img src="img/u_map.png" alt="">고르기</button></div>
  ${res.ok && res.d < 3 ? `<button class="btn g" id="nxB"><img src="img/${DIFF[res.d + 1].icon}.png" alt="">${DIFF[res.d + 1].name} 단계 도전</button>` : ""}`);
  $("rsB").onclick = start;
  $("mnB").onclick = menu;
  if ($("shB")) $("shB").onclick = () => share(res);
  if ($("nxB")) $("nxB").onclick = () => { sel.d = res.d + 1; intro(); };
  window.__land.last = res;
}

// ---------- 공유 ----------
function shareUrl(res) {
  const u = new URL(location.href.split("?")[0]);
  u.searchParams.set("w", res.w); u.searchParams.set("d", res.d); u.searchParams.set("s", res.total); u.searchParams.set("n", (S.name || CH[S.char]).slice(0, 8));
  return u.toString();
}
function makeCard(res) {
  const wk = WEEKS[res.w - 1], D = DIFF[res.d];
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const g = c.getContext("2d");
  const bg = IM["bg" + res.w];
  g.fillStyle = "#2b2366"; g.fillRect(0, 0, 1080, 1350);
  if (bg) { const h = 820, w = bg.width * h / bg.height; g.drawImage(bg, (1080 - w) / 2, 0, w, h); }
  g.fillStyle = THEME[res.w].g1; g.fillRect(0, 780, 1080, 570);
  g.fillStyle = THEME[res.w].lip; g.fillRect(0, 780, 1080, 14);
  const hc = HERO[S.char], hi = IM[hc.n];
  if (hi) { const dh = 360, dw = hc.cw * dh / hi.height; g.drawImage(hi, 4 * hc.cw, 0, hc.cw, hi.height, 120, 800 - dh, dw, dh); }
  if (IM[GOAL[res.w]]) { const i = IM[GOAL[res.w]], h = 300, w = i.width * h / i.height; g.drawImage(i, 1000 - w, 790 - h, w, h); }
  g.textAlign = "center"; g.lineJoin = "round";
  const txt = (t, x, y, sz, fill, stroke = "#2b2340", lw = 14) => { g.font = `${sz}px Jua`; g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); };
  txt("키움랜드 말씀 런", 540, 110, 84, "#ffe45c");
  txt(`${wk.label} · ${wk.title}`, 540, 190, 48, "#fff");
  const di = IM[D.icon] || null;
  txt(`${D.name} 단계`, 540, 262, 44, "#fff");
  for (let i = 0; i < 3; i++) { const si = IM.i_star; if (si) { g.globalAlpha = i < res.stars ? 1 : 0.25; g.drawImage(si, 380 + i * 110, 300, 100, 100); g.globalAlpha = 1; } }
  txt((S.name || CH[S.char]), 540, 900, 64, "#fff", "#2b2340", 12);
  txt(res.total.toLocaleString() + "점", 540, 1030, 130, "#ff5c7a", "#fff", 18);
  g.font = "40px Jua"; g.fillStyle = "#2b2340";
  g.fillText(`말씀 조각 ${res.words}/${res.nw} · 최대 콤보 ${res.combo}`, 540, 1100);
  g.font = "38px 'Gowun Dodum', sans-serif"; g.fillStyle = "#3a2a10";
  const verse = wk.land.words.join(" ");
  wrapText(g, `"${verse}" (${wk.land.ref})`, 540, 1170, 960, 48);
  g.font = "30px Jua"; g.fillStyle = "rgba(43,35,64,.75)"; g.fillText("착한이웃교회 · 언쉐이커블 · music4happy.github.io/unshakable", 540, 1316);
  return c;
}
function wrapText(g, t, x, y, maxW, lh) {
  const words = t.split(" "); let line = "", yy = y;
  for (const w of words) { const test = line ? line + " " + w : w; if (g.measureText(test).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = test; }
  if (line) g.fillText(line, x, yy);
}
async function share(res) {
  const url = shareUrl(res), wk = WEEKS[res.w - 1];
  const text = `키움랜드 ${wk.label} ${DIFF[res.d].name} 단계에서 ${res.total.toLocaleString()}점! 내 기록에 도전해 봐!`;
  const c = makeCard(res);
  const blob = await new Promise(r => c.toBlob(r, "image/png"));
  const file = blob && new File([blob], `kiumland_${res.w}_${res.d}.png`, { type: "image/png" });
  try {
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "키움랜드 기록", text: text + "\n" + url }); return; }
    if (navigator.share) { await navigator.share({ title: "키움랜드 기록", text, url }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  const data = c.toDataURL("image/png");
  const back = cd.innerHTML;
  showOv(`<h2>자랑하기</h2><p class="sub">그림을 저장하고, 도전 링크를 친구에게 보내 보세요</p><img class="sharei" src="${data}" alt="기록 카드">
  <a class="btn y" download="kiumland_${res.w}_${res.d}.png" href="${data}" style="text-decoration:none">그림 저장</a>
  <button class="btn" id="cpB">도전 링크 복사</button><button class="btn g" id="bkB">돌아가기</button>`);
  $("cpB").onclick = async () => { try { await navigator.clipboard.writeText(text + " " + url); $("cpB").textContent = "복사했어요!"; } catch (e) { prompt("이 링크를 복사하세요", url); } };
  $("bkB").onclick = () => result(res);
}

// ---------- 시작 ----------
window.__land = {
  get G() { return G; }, sel, start, jump, setSlide, pause, menu, finish, build, DIFF,
  sim(sec, step = 1 / 60, auto = false) { for (let t = 0; t < sec; t += step) { if (auto) autoplay(); update(step); } draw(); }
};
function autoplay() { // 테스트용: 앞 장애물 보고 점프/슬라이드
  if (!G || G.state !== "run") return;
  const ahead = G.E.find(o => o.ob && !o.dead && o.x > G.x - 20 && o.x < G.x + G.v * 0.42);
  const pit = G.pits.find(p => p[0] > G.x && p[0] < G.x + G.v * 0.2);
  G.slideHold = false;
  if (ahead && (ahead.hang || ahead.t === "o_crow")) G.slideHold = true;
  else if ((ahead && ahead.x - G.x < G.v * 0.28 && !ahead.float && !ahead.curse) || pit) { if (G.ground) jump(); else if (G.vy > 0 && ahead && ahead.t === "o_pillar") jump(); }
}
window.__land.autoplay = autoplay;
layout();
(document.fonts ? document.fonts.load("30px Jua") : Promise.resolve()).catch(() => {}).finally(() => loadAll().then(() => { menu(); raf = requestAnimationFrame(loop); }));
})();
