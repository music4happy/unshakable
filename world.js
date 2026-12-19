// ===== 키움월드 v2 (중고등부) · 3단계 퀘스트 탐험 =====
(() => {
"use strict";
const D = window.UNS, S = U.S, $ = id => document.getElementById(id), esc = U.esc;
if (!S.char) S.char = "boy";
const cv = $("cv"), c = cv.getContext("2d");
let K = 1, W = 800, VH = 430, dpr = 1;
const TOUCH = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
document.body.classList.toggle("touch", TOUCH);
function resize() {
  const pt = innerHeight > innerWidth;
  document.body.classList.toggle("pt", pt); document.body.classList.toggle("ls", !pt);
  dpr = Math.min(2, devicePixelRatio || 1);
  const r = $("stage").getBoundingClientRect();
  const w = Math.max(100, r.width), h = Math.max(100, r.height);
  K = Math.min(h / 430, w / 470);
  W = w / K; VH = h / K;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
}
addEventListener("resize", () => setTimeout(resize, 50));

// ---------- 그림 ----------
const IMN = ["hero_boy", "hero_girl", "o_snake", "o_tumble", "o_grumble", "o_curse", "i_ark", "i_pole", "i_tent", "i_tabernacle", "i_house", "i_palm", "i_cloud", "i_portal", "i_scroll", "i_star",
  "n_moses", "n_hobab", "n_dad", "n_watch", "n_kid", "n_grandma", "n_eli", "n_guide", "n_student", "n_worker", "n_mom", "n_bitten", "n_balak", "n_balaam", "n_donkey", "n_magi", "u_lock"];
const IM = {};
const loadAll = () => Promise.all([...IMN.map(n => [n, `img/${n}.png`]), ...[1, 2, 3, 4].map(i => ["bg" + i, `img/bg${i}.jpg`])]
  .map(([n, src]) => new Promise(r => { const i = new Image(); i.onload = () => { IM[n] = i; r(); }; i.onerror = () => r(); i.src = src; })))
  .then(() => { [1, 2, 3, 4].forEach(k => { const i = IM["bg" + k]; if (!i) return; try { const t = document.createElement("canvas"); t.width = t.height = 4; const g = t.getContext("2d"); g.drawImage(i, 20, 1, 4, 4, 0, 0, 4, 4); const d = g.getImageData(1, 1, 1, 1).data; SKYC[k] = `rgb(${d[0]},${d[1]},${d[2]})`; } catch (e) {} }); });
const SKYC = {};
const HERO = { boy: { n: "hero_boy", cw: 171 }, girl: { n: "hero_girl", cw: 174 } };
function spr(n, x, yb, h, o = {}) {
  const i = IM[n]; if (!i) return 0;
  const w = i.width * h / i.height;
  c.save(); c.translate(x, yb); if (o.flip) c.scale(-1, 1); if (o.alpha != null) c.globalAlpha = o.alpha; if (o.rot) c.rotate(o.rot);
  c.drawImage(i, -w / 2, o.center ? -h / 2 : -h, w, h); c.restore(); return w;
}

// ---------- NPC ----------
const GYM = 940;
const NPCS = {
  dad: { name: "진영의 아버지", idle: "아침마다 하늘부터 보는 게 우리 진영의 습관이야." },
  watch: { name: "구름 파수꾼", idle: "구름이 움직이면 제일 먼저 진영에 알리는 게 내 일이야." },
  kid: { name: "꼬마 하나", h: 82, idle: "구름아, 언제 떠오를 거야?" },
  grandma: { name: "기다리는 할머니", idle: "기다리는 날에도 하나님은 여기 계시단다." },
  moses: { name: "모세", idle: "하나님이 앞서 가신다. 우리는 따라가면 돼." },
  hobab: { name: "호밥", idle: "광야 길은 내가 좀 알지." },
  eli: { name: "고핫 자손 엘리", idle: "언약궤를 메는 건 우리 집안의 일이야." },
  student: { name: "수험생 준", idle: "시험이 일주일 남았어…" },
  worker: { name: "지친 아빠", idle: "내년에도 일이 있을까…" },
  mom: { name: "바쁜 엄마", idle: "오늘도 하루가 너무 길었어." },
  bitten: { name: "물린 아저씨", h: 92, idle: "으윽…" },
  guide: { name: "길잡이 별이", idle: "궁금한 건 언제든 물어봐! 아래 '지금 할 일'을 보면 길을 알 수 있어." },
  balak: { name: "모압 왕 발락", idle: "저주하라니까! 왜 자꾸 축복만 하는 거야!" },
  balaam: { name: "발람", idle: "나는 하나님이 주시는 말만 할 수 있어." },
  donkey: { name: "발람의 나귀", h: 96, idle: "히힝. 하나님은 내 입도 여실 수 있는 분이야." },
  magi: { name: "동방 박사", idle: "별이 멈춘 곳이 바로 여기야." }
};

// ---------- 맵: 주마다 3단계 ----------
// plats: [x, y, w] · ropes: [x, 위y, 아래y] · npcs: [id, x, y]
const MAPS = {
  1: [
    { name: "진영의 아침", w: 2000, spawn: 200,
      plats: [[980, 840, 190], [1200, 740, 180], [1420, 640, 170], [1620, 520, 260]],
      ropes: [[1860, 520, GYM]],
      npcs: [["dad", 470, GYM], ["watch", 1760, 520]],
      deco: [["i_tent", 120, 150], ["i_tent", 700, 170], ["i_tabernacle", 1250, 220, 0.5], ["cloudpillar", 1250], ["tower", 1620, 520, 260]] },
    { name: "만나 내리는 들", w: 2400, spawn: 150,
      plats: [[480, 840, 200], [740, 740, 200], [1000, 840, 180], [1280, 760, 200], [1540, 660, 180], [1780, 840, 200], [2030, 740, 180]],
      ropes: [],
      npcs: [["watch", 320, GYM]],
      items: { manna: [[560, 820], [820, 720], [1080, 820], [1360, 740], [1620, 640], [1860, 820], [2110, 720], [640, GYM - 22], [1200, GYM - 22], [1700, GYM - 22], [2000, GYM - 22], [2250, GYM - 22]] },
      deco: [["i_tent", 200, 150], ["i_palm", 900, 210], ["i_tent", 1450, 160], ["i_palm", 2200, 200]] },
    { name: "성막 앞 뜰", w: 2200, spawn: 150,
      plats: [[700, 840, 200], [940, 740, 220], [1200, 840, 200]],
      ropes: [],
      npcs: [["kid", 480, GYM], ["grandma", 1600, GYM]],
      deco: [["i_tent", 260, 160], ["i_tabernacle", 1050, 260, 0.6], ["cloudpillar", 1050], ["i_tent", 1900, 170], ["i_palm", 2100, 210]] }
  ],
  2: [
    { name: "떠나는 날 아침", w: 1800, spawn: 150,
      plats: [[900, 840, 200], [1140, 740, 200]],
      ropes: [],
      npcs: [["moses", 420, GYM], ["hobab", 640, GYM]],
      deco: [["i_tent", 150, 160], ["i_tent", 1000, 150], ["i_palm", 1400, 210], ["i_tent", 1600, 160]] },
    { name: "사흘 길", w: 3000, spawn: 150,
      plats: [[600, 840, 200], [1300, 830, 180], [1460, 720, 160], [1620, 610, 260], [2100, 820, 200], [2360, 720, 200]],
      ropes: [[1860, 610, GYM]],
      npcs: [["moses", 300, GYM]],
      rests: [[950, GYM], [1750, 610], [2700, GYM]],
      mobs: [["tumble", 1050, 1250], ["tumble", 1950, 2600], ["tumble", 450, 850]],
      deco: [["i_palm", 700, 200], ["i_palm", 1200, 190], ["i_tent", 2700, 170], ["i_palm", 2900, 210]] },
    { name: "쉼의 천막촌", w: 2600, spawn: 150,
      plats: [[760, 820, 260], [1960, 760, 240], [1700, 860, 160]],
      ropes: [],
      npcs: [["eli", 380, GYM], ["student", 890, 820], ["worker", 1400, GYM], ["mom", 2080, 760]],
      deco: [["i_tent", 200, 150], ["i_tent", 620, 160], ["i_tent", 1200, 170], ["i_palm", 1580, 200], ["i_tent", 2350, 160]] }
  ],
  3: [
    { name: "투덜 구름 진영", w: 2000, spawn: 150,
      plats: [[500, 840, 200], [760, 740, 200], [1100, 840, 200], [1360, 740, 200], [1620, 840, 200]],
      ropes: [],
      npcs: [["moses", 330, GYM]],
      mobs: [["grumble"], ["grumble"], ["grumble"], ["grumble"], ["grumble"], ["grumble"], ["grumble"], ["grumble"]],
      deco: [["i_tent", 150, 150], ["i_tent", 950, 160], ["i_tent", 1500, 150], ["i_tent", 1880, 160]] },
    { name: "불뱀 광야", w: 2400, spawn: 150,
      plats: [[600, 840, 200], [1300, 840, 180], [1500, 740, 170], [1700, 640, 170], [1500, 540, 170], [1720, 440, 320]],
      ropes: [[2060, 440, GYM]],
      npcs: [["bitten", 330, GYM]],
      objs: [["pole", 1880, 440]],
      mobs: [["snake", 750, 1150, GYM], ["snake", 2150, 2350, GYM], ["snake", 610, 790, 840], ["snake", 1000, 1250, GYM]],
      deco: [["i_tent", 150, 150], ["i_palm", 1100, 200], ["i_tent", 2280, 150]] },
    { name: "높은 언덕길", w: 1600, spawn: 150,
      plats: [[300, 840, 180], [540, 740, 160], [300, 640, 160], [540, 540, 160], [780, 450, 160], [1000, 360, 360]],
      ropes: [[1380, 360, GYM]],
      npcs: [["guide", 1200, 360]],
      deco: [["i_palm", 120, 200], ["i_tent", 900, 160]] }
  ],
  4: [
    { name: "모압 산 위", w: 1500, spawn: 760,
      plats: [[60, 840, 220], [260, 740, 190], [80, 640, 190], [280, 540, 190], [100, 440, 200], [300, 330, 300]],
      ropes: [[620, 330, GYM]],
      npcs: [["donkey", 860, GYM], ["balak", 380, 330], ["balaam", 520, 330]],
      deco: [["mountain"], ["i_tent", 1100, 120, 0.8], ["i_tent", 1250, 130, 0.8]] },
    { name: "천막 마을", w: 2400, spawn: 150,
      plats: [[500, 840, 200], [760, 740, 200], [1600, 840, 200], [1860, 740, 200]],
      ropes: [],
      npcs: [["balaam", 300, GYM]],
      curse: { from: [80, 260], x1: 700, x2: 2200 },
      deco: [["i_tent", 900, 170], ["i_tent", 1150, 160], ["i_tent", 1400, 170], ["i_tent", 2050, 160], ["i_tent", 2300, 170]] },
    { name: "베들레헴 가는 길", w: 2600, spawn: 150,
      plats: [[700, 840, 200], [960, 740, 200], [1220, 840, 200]],
      ropes: [],
      npcs: [["guide", 380, GYM], ["magi", 2050, GYM]],
      deco: [["i_palm", 1500, 210], ["i_house", 2380, 230], ["bigstar", 2380]] }
  ]
};
const THEME = {
  1: { top: "#f7dc9c", edge: "#c8913f", earth: "#dcab62", earth2: "#b98243", stone: "#c3914f" },
  2: { top: "#f6c98a", edge: "#b9763e", earth: "#d08f52", earth2: "#a8683a", stone: "#b87a45" },
  3: { top: "#f0a57c", edge: "#9c4a2c", earth: "#c3653f", earth2: "#93422a", stone: "#a8533a" },
  4: { top: "#9d90dc", edge: "#4b3f8f", earth: "#5c51a0", earth2: "#3e357a", stone: "#4c4290" }
};

// ---------- 상태 ----------
let WK = null, M = null, Q = null, P = null, ST = 1, mobs = [], items = [], shots = [], parts = [], floats = [], ark = null;
let mode = "menu", last = 0, cam = { x: 0, y: 0 }, dlgOpen = false;
const keys = { left: false, right: false, up: false, down: false, jump: false, act: false };
const qstate = id => Q.q[id] || 0;
const setQ = (id, v) => { Q.q[id] = v; U.save(); };
const questsOf = () => WK.world.quests;
const qst = q => q.st || 1;
const jo = (w, a, b) => { const ch = w.charCodeAt(w.length - 1) - 0xAC00; return w + (ch >= 0 && ch < 11172 && ch % 28 ? a : b); };
const available = q => { const qs = questsOf(), i = qs.indexOf(q); return qstate(q.id) === 0 && qs.slice(0, i).every(x => qstate(x.id) === 3); };
const stageDone = s => questsOf().filter(q => qst(q) === s).every(q => qstate(q.id) === 3);
const stageOpen = s => s === 1 || stageDone(s - 1);

function load(wk, st, from) {
  WK = wk; S.world.w[wk.id] = S.world.w[wk.id] || { q: {}, p: {}, picks: {}, clear: false };
  Q = S.world.w[wk.id];
  ST = st || Q.stage || 1; if (!stageOpen(ST)) ST = 1;
  Q.stage = ST; Q.seen = Q.seen || {}; U.save();
  M = MAPS[wk.id][ST - 1]; M.h = 1000;
  const sx = from === "left" ? M.w - 160 : from === "right" ? 150 : M.spawn;
  const keep = P ? { hp: P.hp } : { hp: 100 };
  P = { x: sx, y: GYM, vx: 0, vy: 0, dir: from === "left" ? -1 : 1, ground: true, climb: null, drop: 0, hp: keep.hp, inv: 0, hurt: 0, poison: 0, look: 0, t: 0, portalCd: 0.6 };
  items = []; mobs = []; shots = []; parts = []; floats = [];
  (M.items?.manna || []).forEach(([x, y]) => items.push({ t: "manna", x, y, got: false, back: 0, home: 1 }));
  const R = U.rng(wk.id * 31 + ST * 7 + 5);
  (M.mobs || []).forEach(m => {
    if (m[0] === "tumble") mobs.push({ t: "tumble", x: m[2], y: GYM, x1: m[1], x2: m[2], vx: -150, a: 0 });
    else if (m[0] === "snake") mobs.push({ t: "snake", x: (m[1] + m[2]) / 2, y: m[3], x1: m[1], x2: m[2], vx: 50 + R() * 25 });
    else if (m[0] === "grumble") { const x = 450 + R() * (M.w - 700); const by = GYM - 60 - R() * 140; mobs.push({ t: "grumble", x, y: by, bx: x, by, ph: R() * 6, alive: true, back: 0 }); }
  });
  if (M.rests) { const done = Q.p.w2q2 || 0; const r = M.rests[Math.min(done, M.rests.length - 1)]; ark = { x: r[0], y: r[1] - 10, tx: r[0], ty: r[1] - 10, moving: false }; } else ark = null;
  resize();
  cam.x = Math.max(0, Math.min(M.w - W, P.x - W / 2)); cam.y = Math.max(0, Math.min(M.h - VH, P.y - VH * 0.68));
  stageHud();
}

// ---------- 입력 ----------
const KEYMAP = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", Space: "jump", KeyX: "jump", KeyK: "jump", AltLeft: "jump", KeyZ: "act", Enter: "act", KeyJ: "act", ControlLeft: "act" };
addEventListener("keydown", e => {
  if (dlgOpen) { if ((e.code === "Enter" || e.code === "Space" || e.code === "KeyZ") && !e.repeat) { const b = $("db").querySelector("button:not(.g)"); if (b && !$("dq").querySelector(".opts")) { e.preventDefault(); b.click(); } } return; }
  const k = KEYMAP[e.code]; if (!k || mode !== "play") { if (e.code === "Escape") openMenu(); return; }
  e.preventDefault(); if (e.repeat && (k === "jump" || k === "act" || k === "up")) { keys[k] = true; return; }
  keys[k] = true; if (k === "jump") doJump(); if (k === "act") doAct(); if (k === "up") tryPortal();
});
addEventListener("keyup", e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
document.querySelectorAll(".pad button").forEach(b => {
  const k = b.dataset.k;
  b.addEventListener("pointerdown", e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); keys[k] = true; b.classList.add("on"); if (k === "jump") doJump(); if (k === "act") doAct(); if (k === "up") tryPortal(); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => b.addEventListener(ev, () => { keys[k] = false; b.classList.remove("on"); }));
});
$("menuB").onclick = () => openMenu();
document.addEventListener("visibilitychange", () => { if (document.hidden) Object.keys(keys).forEach(k => keys[k] = false); });

let toastT = 0, banT = 0;
function toast(msg, ms = 2600) { const t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), ms); }
function banner(a, b = "", ms = 2400) { const el = $("banner"); el.innerHTML = esc(a) + (b ? `<small>${esc(b)}</small>` : ""); el.classList.add("on"); clearTimeout(banT); banT = setTimeout(() => el.classList.remove("on"), ms); }
function floatText(x, y, txt, col = "#fff") { floats.push({ x, y, txt, col, life: 1.4 }); }
function sparkle(x, y, col, n = 8) { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.9) * 260, life: 0.8, col, sz: 3 + Math.random() * 4 }); }

// ---------- 포털 ----------
function portals() {
  const L = [];
  if (ST > 1) L.push({ x: 70, to: ST - 1, side: "left", open: true });
  if (ST < 3) L.push({ x: M.w - 70, to: ST + 1, side: "right", open: stageDone(ST) });
  return L;
}
function nearPortal() { return portals().find(p => Math.abs(P.x - p.x) < 60 && Math.abs(P.y - GYM) < 10); }
function tryPortal() {
  if (mode !== "play" || dlgOpen || P.climb) return false;
  const p = nearPortal(); if (!p) return false;
  if (P.portalCd > 0) return true;
  if (!p.open) { toast(`잠겨 있어요. ${ST}단계 퀘스트를 모두 마치면 열려요!`, 2600); U.sfx("no"); return true; }
  U.sfx("lvl"); load(WK, p.to, p.side);
  const first = !Q.seen[ST]; Q.seen[ST] = 1; U.save();
  banner(`${ST}단계 · ${M.name}`, first ? "새 지역에 들어왔어요" : "");
  return true;
}

// ---------- 몸 ----------
function doJump() {
  if (mode !== "play" || dlgOpen) return;
  if (P.climb) { if (keys.left || keys.right) { P.climb = null; P.vy = -430; P.vx = keys.left ? -220 : 220; U.sfx("jump"); } return; }
  if (!P.ground) return;
  if (keys.down && P.onPlat) { P.drop = 0.28; P.ground = false; P.vy = 60; return; }
  P.vy = -680; P.ground = false; U.sfx("jump");
}
function nearNpc() { let best = null, bd = 95; M.npcs.forEach(([id, x, y]) => { const d = Math.hypot(P.x - x, (P.y - y) * 0.7); if (d < bd) { bd = d; best = { id, x, y }; } }); return best; }
function nearObj() { return (M.objs || []).map(([id, x, y]) => ({ id, x, y })).find(o => Math.abs(P.x - o.x) < 100 && Math.abs(P.y - o.y) < 60); }
function doAct() {
  if (mode !== "play" || dlgOpen) return;
  const n = nearNpc(); if (n) return talk(n.id);
  const o = nearObj(); if (o) return useObj(o);
  if (nearPortal()) return tryPortal();
  if (shots.length < 3) { shots.push({ x: P.x + P.dir * 24, y: P.y - 50, vx: P.dir * 620, life: 0.6 }); U.sfx("pop"); }
}
function actLabel() { if (nearNpc()) return "대화"; const o = nearObj(); if (o) return o.id === "pole" ? "바라보기" : "보기"; if (nearPortal()) return "포털"; return "기도"; }

function update(dt) {
  P.t += dt; P.inv -= dt; P.hurt -= dt; P.look -= dt; P.drop -= dt; P.portalCd -= dt;
  if (P.poison > 0) { P.poison -= dt; P.hp -= dt * 2.2; if (Math.random() < dt * 4) parts.push({ x: P.x + (Math.random() - 0.5) * 24, y: P.y - 70, vx: 0, vy: -40, life: 0.8, col: "#7dff86", sz: 4 }); }
  const sp = 250;
  const rope = M.ropes.find(([rx, y1, y2]) => Math.abs(P.x - rx) < 20 && P.y > y1 - 2 && P.y - 30 < y2);
  if (!P.climb && rope && !dlgOpen) {
    if (keys.up && P.y > rope[1] + 4) P.climb = rope;
    else if (keys.down && Math.abs(P.y - rope[1]) < 3 && P.ground) { P.climb = rope; P.y = rope[1] + 8; }
  }
  if (P.climb) {
    const [rx, y1, y2] = P.climb; P.x = rx; P.vx = 0; P.vy = 0; P.ground = false;
    if (keys.up && !dlgOpen) P.y -= 190 * dt; if (keys.down && !dlgOpen) P.y += 190 * dt;
    if (P.y <= y1) { P.y = y1; P.climb = null; P.ground = true; P.onPlat = true; }
    else if (P.y >= y2) { P.y = y2; P.climb = null; }
  } else {
    let ax = 0; if (!dlgOpen) { if (keys.left) ax -= 1; if (keys.right) ax += 1; }
    if (ax) P.dir = ax;
    P.vx += (ax * sp - P.vx) * Math.min(1, dt * (P.ground ? 14 : 5));
    P.vy += 1700 * dt; if (P.vy > 950) P.vy = 950;
    const py = P.y; P.x += P.vx * dt; P.y += P.vy * dt;
    P.x = Math.max(20, Math.min(M.w - 20, P.x));
    P.ground = false; P.onPlat = false;
    if (P.y >= GYM) { P.y = GYM; P.vy = 0; P.ground = true; }
    else if (P.vy >= 0 && P.drop <= 0) {
      for (const [x, y, w] of M.plats) if (P.x > x - 6 && P.x < x + w + 6 && py <= y + 1 && P.y >= y) { P.y = y; P.vy = 0; P.ground = true; P.onPlat = true; break; }
    }
  }
  if (P.hp <= 0 && mode === "play") return down();
  items.forEach(it => {
    if (it.got) { if (it.home && (it.back -= dt) <= 0) it.got = false; return; }
    if (it.vy != null && it.y < GYM - 22) { it.vy += 500 * dt; it.y = Math.min(GYM - 22, it.y + it.vy * dt); }
    if (Math.abs(P.x - it.x) < 34 && P.y - 90 < it.y + 14 && P.y > it.y - 14) {
      it.got = true; it.back = 14; U.sfx("coin"); sparkle(it.x, it.y, it.t === "scroll" ? "#ffe27a" : "#fff"); progress(it.t, 1);
    }
  });
  items = items.filter(it => !it.got || it.home);
  const R = Math.random;
  mobs.forEach(m => {
    if (m.t === "tumble") { m.x += m.vx * dt; m.a -= dt * 6; if (m.x < m.x1) m.x = m.x2; }
    else if (m.t === "snake") { m.x += m.vx * dt; if (m.x < m.x1 || m.x > m.x2) { m.vx *= -1; m.x = Math.max(m.x1, Math.min(m.x2, m.x)); } }
    else if (m.t === "grumble") { if (!m.alive) { if ((m.back -= dt) <= 0) { m.alive = true; m.bx = 450 + R() * (M.w - 700); m.by = GYM - 60 - R() * 140; } return; } m.ph += dt; m.x = m.bx + Math.sin(m.ph * 0.7) * 70; m.y = m.by + Math.sin(m.ph * 1.6) * 16; }
    else if (m.t === "curse") {
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.y >= 760) { m.dead = true; sparkle(m.x, m.y, "#ffe27a", 18); U.sfx("big"); items.push({ t: "scroll", x: m.x, y: m.y, vy: 0, got: false }); floatText(m.x, m.y - 40, "저주 → 복", "#fff3a0"); if (!Q.cursed) { Q.cursed = 1; toast("천막에 닿기 전에 저주가 복으로 바뀌었어요!", 2800); } }
    }
    if ((m.t === "tumble" || m.t === "snake") && P.inv <= 0) {
      const my = m.y - 22;
      if (Math.abs(P.x - m.x) < 34 && P.y > my - 18 && P.y - 90 < my + 14) {
        P.hp -= m.t === "snake" ? 8 : 10; P.inv = 1.3; P.hurt = 0.5; P.vx = (P.x < m.x ? -1 : 1) * 280; P.vy = -360; P.climb = null; U.sfx("hit");
        floatText(P.x, P.y - 110, m.t === "snake" ? "물렸다!" : "-10", "#ff6b6b");
        if (m.t === "snake") { P.poison = 5; if (!P.warned) { P.warned = 1; toast("불뱀에 물렸어요! 언덕 위 놋뱀을 바라보면 살아요.", 3000); } }
      }
    }
  });
  mobs = mobs.filter(m => !m.dead);
  if (M.curse && mobs.filter(m => m.t === "curse").length < 3 && items.filter(i => i.t === "scroll" && !i.got).length < 7 && R() < dt * 0.4) {
    const [fx, fy] = M.curse.from, tx = M.curse.x1 + R() * (M.curse.x2 - M.curse.x1), tt = 5 + R() * 2;
    mobs.push({ t: "curse", x: fx, y: fy, vx: (tx - fx) / tt, vy: (762 - fy) / tt });
  }
  shots.forEach(s => {
    s.x += s.vx * dt; s.life -= dt;
    mobs.forEach(m => { if (m.t === "grumble" && m.alive && Math.hypot(m.x - s.x, m.y - s.y) < 55) { m.alive = false; m.back = 18; s.life = 0; sparkle(m.x, m.y, "#fff6a8", 16); U.sfx("word"); floatText(m.x, m.y - 40, "원망 → 기도", "#fff6a8"); gainExp(4, true); progress("grumble", 1); } });
  });
  shots = shots.filter(s => s.life > 0);
  if (ark) {
    if (ark.moving) { const dx = ark.tx - ark.x, dy = ark.ty - ark.y, dd = Math.hypot(dx, dy); if (dd < 6) { ark.x = ark.tx; ark.y = ark.ty; ark.moving = false; } else { ark.x += dx / dd * 320 * dt; ark.y += dy / dd * 320 * dt; } }
    else if (qstate("w2q2") === 1 && Math.hypot(P.x - ark.x, P.y - ark.y) < 120) {
      const n = (Q.p.w2q2 || 0) + 1; Q.p.w2q2 = n; U.save();
      P.hp = 100; P.poison = 0; U.sfx("heal"); sparkle(ark.x, ark.y - 50, "#ffe27a", 20);
      banner(`쉴 곳 ${n}/${M.rests.length}`, "언약궤가 찾아 둔 쉼! 힘이 가득 찼어요");
      if (n >= M.rests.length) finishObjective(questsOf().find(q => q.id === "w2q2"));
      else { const r = M.rests[n]; ark.tx = r[0]; ark.ty = r[1] - 10; ark.moving = true; }
    }
  }
  if (keys.up && P.ground && !P.climb) { const pp = nearPortal(); if (pp && pp.open && P.portalCd <= 0) tryPortal(); }
  parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.life -= dt; }); parts = parts.filter(p => p.life > 0);
  floats.forEach(f => { f.y -= 45 * dt; f.life -= dt; }); floats = floats.filter(f => f.life > 0);
  const tx = Math.max(0, Math.min(M.w - W, P.x - W / 2)), ty = Math.min(M.h - VH, Math.max(0, P.y - VH * 0.68));
  cam.x += (tx - cam.x) * Math.min(1, dt * 6); cam.y += (ty - cam.y) * Math.min(1, dt * 6);
  if (M.w < W) cam.x = (M.w - W) / 2;
  if (M.h < VH) cam.y = M.h - VH;
}

// ---------- 퀘스트 ----------
const ITEMNAME = { manna: "만나", scroll: "축복 두루마리" };
function progress(kind, n) {
  questsOf().forEach(q => {
    if (qstate(q.id) !== 1) return;
    if ((q.type === "collect" && q.item === kind) || (q.type === "mob" && q.mob === kind)) {
      Q.p[q.id] = Math.min(q.n, (Q.p[q.id] || 0) + n); U.save();
      floatText(P.x, P.y - 120, `${q.type === "mob" ? "투덜 구름" : ITEMNAME[kind]} ${Q.p[q.id]}/${q.n}`, "#ffe27a");
      if (Q.p[q.id] >= q.n) finishObjective(q);
    }
  });
}
function finishObjective(q) {
  if (q.turnIn) { setQ(q.id, 2); banner("목표 완료!", `${NPCS[q.turnIn].name}에게 돌아가요`); U.sfx("big"); }
  else { setQ(q.id, 2); openDlg(q.giver, q.doneLines || ["잘했어!"], [{ t: "완료", f: () => complete(q) }]); }
}
function complete(q) {
  closeDlg(); setQ(q.id, 3); U.sfx("clear");
  floatText(P.x, P.y - 130, `퀘스트 완료! EXP +${q.exp}`, "#ffe27a"); gainExp(q.exp);
  if (questsOf().every(x => qstate(x.id) === 3)) { const wk = WK; setTimeout(() => { if (WK === wk && mode === "play") clearWeek(); }, 700); return; }
  if (stageDone(ST) && ST < 3) { setTimeout(() => { banner(`${ST + 1}단계 포털이 열렸어요!`, "오른쪽 끝 빛나는 포털로 가서 ▲ 를 누르세요", 3600); U.sfx("lvl"); }, 600); }
  stageHud();
}
function gainExp(n, quiet) {
  S.world.exp += n;
  let need = 60 + S.world.lv * 40;
  while (S.world.exp >= need) { S.world.exp -= need; S.world.lv++; need = 60 + S.world.lv * 40; U.sfx("lvl"); floatText(P.x, P.y - 150, "LEVEL UP!", "#ffd23f"); sparkle(P.x, P.y - 60, "#ffd23f", 30); P.hp = 100; if (!quiet) toast(`레벨 업! Lv.${S.world.lv}`, 2000); }
  U.save();
}
function marker(id) {
  const qs = questsOf();
  if (qs.some(q => qstate(q.id) === 2 && (q.turnIn || q.giver) === id)) return "?";
  if (qs.some(q => available(q) && q.giver === id && qst(q) === ST)) return "!";
  if (qs.some(q => qstate(q.id) === 1 && ((q.type === "talk" && q.target === id) || (q.type === "deliver" && q.targets.includes(id) && !(Q.p[q.id + "_" + id]))))) return "v";
  return "";
}
function talk(id) {
  const qs = questsOf(), npc = NPCS[id];
  let q = qs.find(q => qstate(q.id) === 2 && (q.turnIn || q.giver) === id);
  if (q) return openDlg(id, q.doneLines || ["고마워!"], [{ t: "완료", f: () => complete(q) }]);
  q = qs.find(q => qstate(q.id) === 1 && q.type === "talk" && q.target === id);
  if (q) return openDlg(id, q.targetLines, [{ t: "확인", f: () => { closeDlg(); if (q.turnIn === id) { if (q.doneLines) openDlg(id, q.doneLines, [{ t: "완료", f: () => complete(q) }]); else complete(q); } else finishObjective(q); } }]);
  q = qs.find(q => qstate(q.id) === 1 && q.type === "deliver" && q.targets.includes(id) && !Q.p[q.id + "_" + id]);
  if (q) return openDlg(id, ["(말씀 카드를 건넸다) \"수고하고 무거운 짐 진 자들아 다 내게로 오라 내가 너희를 쉬게 하리라\"", ...q.targetLines[id]], [{ t: "확인", f: () => {
    Q.p[q.id + "_" + id] = 1; Q.p[q.id] = (Q.p[q.id] || 0) + 1; U.save(); U.sfx("word"); floatText(P.x, P.y - 120, `쉼 배달 ${Q.p[q.id]}/${q.targets.length}`, "#ffe27a");
    closeDlg(); if (Q.p[q.id] >= q.targets.length) finishObjective(q); } }]);
  q = qs.find(q => available(q) && q.giver === id && qst(q) === ST);
  if (q) return openDlg(id, q.intro, [{ t: "다음에", g: true, f: closeDlg }, { t: q.type === "quiz" ? "풀어 볼게" : q.type === "choice" ? "좋아" : "수락", f: () => accept(q) }], q.title);
  q = qs.find(q => qstate(q.id) === 1 && q.giver === id);
  if (q) return openDlg(id, [`「${q.title}」 ${goalText(q)}`, q.intro[q.intro.length - 1]], [{ t: "확인", f: closeDlg }]);
  if (Q.clear) return openDlg(id, [npc.idle, `「${WK.world.name}」 탐험을 마쳤어! 다른 주 맵도 가 봐.`], [{ t: "확인", f: closeDlg }]);
  openDlg(id, [npc.idle], [{ t: "확인", f: closeDlg }]);
}
function accept(q) {
  if (q.type === "quiz") return runQuiz(q, 0);
  if (q.type === "choice") return runChoice(q);
  setQ(q.id, 1); Q.p[q.id] = Q.p[q.id] || 0; U.save(); closeDlg(); U.sfx("word");
  banner("퀘스트 시작", q.title, 2000); stageHud();
}
function goalText(q) {
  const st = qstate(q.id), p = Q.p[q.id] || 0;
  if (st === 2) return `${NPCS[q.turnIn || q.giver].name}에게 돌아가기`;
  switch (q.type) {
    case "talk": return `${jo(NPCS[q.target].name, "과", "와")} 이야기하기`;
    case "collect": return `${ITEMNAME[q.item]} 모으기 ${p}/${q.n}`;
    case "mob": return `투덜 구름에 [기도] 쏘기 ${p}/${q.n}`;
    case "look": return "언덕 위 놋뱀 앞에서 [바라보기]";
    case "ark": return `언약궤 따라가기 ${p}/${q.n}`;
    case "deliver": return `말씀 카드 전하기 ${p}/${q.targets.length}`;
  }
  return "";
}
function useObj(o) {
  if (o.id === "pole") {
    P.look = 2; P.hp = 100; const cured = P.poison > 0; P.poison = 0; U.sfx("heal"); sparkle(o.x, o.y - 220, "#fff6a8", 24);
    const q = questsOf().find(q => q.type === "look");
    const lines = (q && q.lookLines) || ["고개를 들어 놋뱀을 바라보았다."];
    if (q && qstate(q.id) === 1) { setQ(q.id, 2); openDlg("pole", lines.concat([`목표 완료! ${NPCS[q.turnIn].name}에게 돌아가요.`]), [{ t: "확인", f: closeDlg }]); }
    else openDlg("pole", cured ? ["독이 사라졌다!", lines[1] || lines[0]] : lines, [{ t: "확인", f: closeDlg }]);
  }
}

// ---------- 길 안내 ----------
function npcLoc(id, prefer) {
  const st = MAPS[WK.id];
  const order = prefer ? [prefer, 1, 2, 3] : [ST, 1, 2, 3];
  for (const s of order) { const n = st[s - 1].npcs.find(n => n[0] === id); if (n) return { s, x: n[1], y: n[2], npc: 1 }; }
  return null;
}
function target() {
  const qs = questsOf();
  let q = qs.find(q => qstate(q.id) === 2);
  if (q) { const id = q.turnIn || q.giver; return { ...npcLoc(id, qst(q)), label: `${NPCS[id].name}에게 돌아가기`, title: q.title }; }
  q = qs.find(q => qstate(q.id) === 1);
  if (q) {
    const s = qst(q), base = { title: q.title, label: goalText(q) };
    if (q.type === "talk") return { ...npcLoc(q.target, s), ...base };
    if (q.type === "deliver") { const id = q.targets.find(t => !Q.p[q.id + "_" + t]); return { ...npcLoc(id, s), ...base, label: `${NPCS[id].name}에게 말씀 카드 전하기 (${Q.p[q.id] || 0}/${q.targets.length})` }; }
    if (s !== ST) return { s, x: 0, y: GYM, ...base };
    if (q.type === "collect") { const it = items.filter(i => !i.got && i.t === q.item).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; return it ? { s, x: it.x, y: it.y, ...base } : { s, x: M.w / 2, y: GYM, ...base, label: base.label + " (저주 구름이 내려오면 생겨요)" }; }
    if (q.type === "mob") { const m = mobs.filter(m => m.t === q.mob && m.alive).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; return m ? { s, x: m.x, y: m.y + 40, ...base } : { s, x: P.x, y: P.y, ...base }; }
    if (q.type === "look") { const o = (M.objs || []).find(o => o[0] === "pole"); return { s, x: o[1], y: o[2], ...base }; }
    if (q.type === "ark" && ark) return { s, x: ark.x, y: ark.y, ...base };
  }
  q = qs.find(available);
  if (q) return { ...npcLoc(q.giver, qst(q)), label: `${NPCS[q.giver].name}에게 말 걸기 (머리 위 !)`, title: "새 퀘스트" };
  if (Q.clear) return null;
  return null;
}
function route() {
  const t = target(); if (!t) return null;
  if (t.s === ST) return t;
  const p = portals().find(p => (t.s > ST ? p.side === "right" : p.side === "left"));
  if (!p) return t;
  if (!p.open) return null;
  return { s: ST, x: p.x, y: GYM, label: `${t.s}단계로 가는 포털 (${t.s > ST ? "오른쪽" : "왼쪽"} 끝)에서 ▲`, title: t.title, portal: 1 };
}
let lastQs = "";
function questStrip() {
  let html, dir = "";
  const pr = route();
  if (Q.clear && !pr) html = `<b>클리어!</b> 이 주 탐험을 마쳤어요. 메뉴에서 다른 주로 가 보세요`;
  else if (stageDone(ST) && ST < 3 && (!pr || pr.portal)) html = `<b>${ST}단계 완료!</b> 오른쪽 끝 포털에서 ▲ (위) 를 누르면 ${ST + 1}단계`;
  else if (pr) html = `<b>${esc(pr.title || "지금 할 일")}</b> · ${esc(pr.label)}`;
  else html = `<b>지금 할 일</b> · 주변 사람에게 말을 걸어 보세요`;
  const t = pr || (stageDone(ST) && ST < 3 ? { x: M.w - 70, y: GYM } : null);
  if (t) { const dx = t.x - P.x, dy = t.y - P.y; if (Math.abs(dx) < 70 && Math.abs(dy) < 80) dir = "여기!"; else if (Math.abs(dx) >= 70) dir = (dx > 0 ? "오른쪽 → " : "← 왼쪽 ") + Math.round(Math.abs(dx) / 10) + "m"; else dir = dy < 0 ? "위로 ↑" : "아래로 ↓"; if (Math.abs(dx) >= 70 && dy < -150) dir += " · 위"; }
  const key = html + dir;
  if (key !== lastQs) { $("qt").innerHTML = html; $("qd").textContent = dir; $("qd").hidden = !dir; lastQs = key; }
  return t;
}
function stageHud() {
  if (!WK) return;
  $("stg").innerHTML = `${ST}단계 ` + [1, 2, 3].map(s => `<i class="${stageDone(s) ? "on" : ""} ${s === ST ? "now" : ""}"></i>`).join("");
}

// ---------- 대화창 ----------
const dlg = $("dlg");
let dlgFace = "";
function openDlg(id, lines, btns, title) {
  dlgOpen = true; Object.keys(keys).forEach(k => keys[k] = false);
  document.querySelectorAll(".pad button").forEach(b => b.classList.remove("on"));
  const src = id === "pole" ? "img/i_pole.png" : `img/n_${id}.png`;
  if (dlgFace !== src) { $("face").innerHTML = `<img src="${src}" alt="">`; dlgFace = src; }
  $("dn").textContent = id === "pole" ? "장대 위의 놋뱀" : NPCS[id].name;
  let i = 0;
  const render = () => {
    $("dx").innerHTML = (i === 0 && title ? `<b style="font-family:Jua;font-weight:400;color:#7c5cff">「${esc(title)}」</b><br>` : "") + esc(lines[i]);
    $("dq").innerHTML = "";
    const bt = $("db"); bt.innerHTML = "";
    if (i < lines.length - 1) { const b = document.createElement("button"); b.textContent = `다음 ▸ (${i + 1}/${lines.length})`; b.onclick = () => { i++; render(); }; bt.appendChild(b); }
    else btns.forEach(o => { const b = document.createElement("button"); b.textContent = o.t; if (o.g) b.className = "g"; b.onclick = o.f; bt.appendChild(b); });
  };
  render(); dlg.hidden = false;
}
function closeDlg() { dlg.hidden = true; dlgOpen = false; }
function runQuiz(q, i) {
  if (i >= q.questions.length) { setQ(q.id, 2); return openDlg(q.giver, q.doneLines || ["정답!"], [{ t: "완료", f: () => { closeDlg(); complete(q); } }]); }
  const it = q.questions[i];
  $("dx").innerHTML = `<span class="prog">문제 ${i + 1} / ${q.questions.length}</span>`;
  $("dq").innerHTML = `<p class="q">${esc(it.q)}</p><div class="opts">${it.a.map((a, k) => `<button data-k="${k}">${esc(a)}</button>`).join("")}</div>`;
  $("db").innerHTML = "";
  $("dq").querySelectorAll(".opts button").forEach(b => b.onclick = () => {
    if (+b.dataset.k === it.c) { b.classList.add("ok"); U.sfx("coin"); setTimeout(() => runQuiz(q, i + 1), 600); }
    else { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); U.sfx("no"); }
  });
}
function runChoice(q) {
  const picked = new Set(Q.picks[q.id] || []);
  const cross = q.crossroad ? `<p class="q" style="margin-top:4px">갈림길: 올해 나는 어느 쪽에 더 가까웠을까? (답은 하나님과 나만)</p><div class="opts" id="cr">${["발람처럼 멀리서 보기만 했다", "박사들처럼 따라가 보려고 했다", "솔직히 잘 모르겠다"].map((a, k) => `<button data-k="${k}">${esc(a)}</button>`).join("")}</div>` : "";
  $("dx").innerHTML = `<span class="prog">${q.multi ? "여러 개 골라도 돼요" : "하나를 골라요"}</span>`;
  $("dq").innerHTML = cross + `<div class="opts" id="ch">${q.options.map((a, k) => `<button data-k="${k}" class="${picked.has(k) ? "on" : ""}">${esc(a)}</button>`).join("")}</div>`;
  $("db").innerHTML = `<button id="chok" ${picked.size ? "" : "disabled"}>${q.crossroad ? "보배합 열기" : "정했어요"}</button>`;
  let cr = null;
  if (q.crossroad) $("cr").querySelectorAll("button").forEach(b => b.onclick = () => { cr = +b.dataset.k; $("cr").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); });
  $("ch").querySelectorAll("button").forEach(b => b.onclick = () => {
    const k = +b.dataset.k; if (!q.multi) picked.clear();
    picked.has(k) ? picked.delete(k) : picked.add(k);
    $("ch").querySelectorAll("button").forEach(x => x.classList.toggle("on", picked.has(+x.dataset.k)));
    $("chok").disabled = !picked.size;
  });
  $("chok").onclick = () => { Q.picks[q.id] = [...picked]; if (cr != null) Q.picks[q.id + "_cross"] = cr; setQ(q.id, 2); openDlg(q.giver, q.doneLines || ["좋아!"], [{ t: "완료", f: () => { closeDlg(); complete(q); } }]); };
}

// ---------- 메뉴 화면 ----------
const ov = $("ov"), cd = $("cd");
function show(html) { cd.innerHTML = html; ov.hidden = false; cd.scrollTop = 0; }
function hide() { ov.hidden = true; resize(); }
function stageList(wk) {
  const q = (S.world.w[wk.id] || { q: {} }).q || {};
  return `<div class="stl">${MAPS[wk.id].map((m, i) => { const qs = wk.world.quests.filter(x => (x.st || 1) === i + 1); const done = qs.every(x => q[x.id] === 3);
    return `<div><img src="img/${done ? "u_check" : "u_quest"}.png" alt=""><b>${i + 1}단계</b> ${esc(m.name)} · <span class="small">${qs.map(x => esc(x.title)).join(", ")}</span></div>`; }).join("")}</div>`;
}
function menu() {
  mode = "menu"; closeDlg();
  const now = U.currentWeek();
  show(`<a class="x" href="index.html" aria-label="처음으로" style="display:grid;place-items:center;text-decoration:none;color:#333">‹</a>
  <h2>키움월드</h2><p class="sub">중고등부 · 퀘스트로 떠나는 성경 탐험 · ${esc(S.name || "탐험가")} Lv.${S.world.lv}</p>
  <div class="weeks">${D.weeks.map(w => { const r = S.world.w[w.id] || {}; const q = r.q || {}; const sd = [1, 2, 3].filter(s => w.world.quests.filter(x => (x.st || 1) === s).every(x => q[x.id] === 3)).length; return `<button class="wk ${w.id === now ? "now" : ""}" data-w="${w.id}">
    <span class="n">${w.day.replace(" ", "<br>")}</span>
    <span><b>${esc(w.world.name)}${w.id === now ? '<span class="tag">이번 주</span>' : ""}</b>${esc(w.title)} · ${esc(w.text)}</span>
    <span class="st ${r.clear ? "on" : ""}">${r.clear ? "★<br>클리어" : `단계<br>${sd}/3`}</span></button>`; }).join("")}</div>
  <p class="small">진행 기록은 이 기기에만 저장돼요.</p>`);
  cd.querySelectorAll(".wk").forEach(b => b.onclick = () => intro(D.weeks[+b.dataset.w - 1]));
}
function intro(wk) {
  P = null; load(wk); mode = "intro";
  const started = Object.keys(Q.q).length;
  show(`<button class="x" aria-label="뒤로">‹</button>
  <p class="sub">${esc(wk.label)} · ${esc(wk.day)} · ${esc(wk.title)} · ${esc(wk.text)}</p>
  <h2>${esc(wk.world.name)}</h2>
  <div class="story">${esc(wk.world.intro)}</div>
  ${stageList(wk)}
  <div class="keys"><b>하는 법</b> · 머리 위에 <b style="color:#e0a100">!</b> 가 뜬 사람에게 [대화]. 화면 아래 <b>지금 할 일</b>과 노란 화살표를 따라가요.<br>
  한 단계의 퀘스트를 다 마치면 오른쪽 끝 <b>포털</b>이 열려요. 포털 앞에서 <b>▲</b>.<br>
  ${TOUCH ? "" : "컴퓨터: 방향키 이동, ▲▼ 밧줄·포털, <b>스페이스</b> 점프, <b>Z</b> 대화·기도, ↓+점프 발판 아래로"}</div>
  <button class="btn y" id="go"><img src="img/u_play.png" alt="">${started ? `이어서 탐험하기 (${ST}단계)` : "탐험 시작!"}</button>
  ${started ? '<button class="btn g" id="reset"><img src="img/u_retry.png" alt="">이 주 처음부터 다시</button>' : ""}`);
  cd.querySelector(".x").onclick = menu;
  $("go").onclick = () => { hide(); mode = "play"; last = performance.now(); Q.seen[ST] = 1; banner(`${ST}단계 · ${M.name}`, wk.world.name); };
  if ($("reset")) $("reset").onclick = () => { S.world.w[wk.id] = { q: {}, p: {}, picks: {}, clear: false }; U.save(); P = null; intro(wk); };
}
function openMenu() {
  if (mode !== "play") return;
  mode = "pause"; closeDlg();
  const qs = questsOf();
  show(`<h2>${esc(WK.world.name)}</h2><p class="sub">${esc(WK.title)} · Lv.${S.world.lv} · 지금 ${ST}단계</p>
  <div class="verse">${esc(WK.world.verse.t)}<span class="r">${esc(WK.world.verse.r)}</span></div>
  ${stageList(WK)}
  <div class="keys">${qs.map(q => { const s = qstate(q.id); return `${s === 3 ? "✔" : s ? "▶" : "·"} [${qst(q)}단계] ${esc(q.title)} <span class="small">${s === 3 ? "완료" : s ? esc(goalText(q)) : available(q) ? NPCS[q.giver].name + "에게 받기" : ""}</span>`; }).join("<br>")}</div>
  <button class="btn y" id="m1"><img src="img/u_play.png" alt="">계속하기</button>
  <div class="row2"><button class="btn g" id="m2"><img src="img/u_map.png" alt="">맵 고르기</button><a class="btn g" href="index.html" style="text-decoration:none"><img src="img/u_home.png" alt="">처음 화면</a></div>
  <label class="small" style="display:block;margin-top:10px;font-size:16px"><input type="checkbox" id="snd" ${S.snd ? "checked" : ""}> 효과음 켜기</label>`);
  $("m1").onclick = () => { hide(); mode = "play"; last = performance.now(); };
  $("m2").onclick = menu;
  $("snd").onchange = e => { S.snd = e.target.checked; U.save(); };
}
function down() {
  mode = "down"; U.sfx("no");
  show(`<p class="big">쓰러졌어요</p><p style="text-align:center">괜찮아요. 다시 일어나서 가 봐요! 퀘스트 진행은 그대로 남아 있어요.</p><button class="btn y" id="up"><img src="img/u_retry.png" alt="">다시 일어나기</button>`);
  $("up").onclick = () => { P.hp = 100; P.poison = 0; P.x = M.spawn; P.y = GYM; P.vx = P.vy = 0; P.climb = null; P.inv = 2; hide(); mode = "play"; last = performance.now(); };
}
function clearWeek() {
  const first = !Q.clear; Q.clear = true; U.save(); if (first) gainExp(100, true);
  mode = "clear"; closeDlg(); U.sfx("clear"); stageHud();
  const L = WK.world.declare;
  show(`<p class="big">QUEST CLEAR</p><p class="sub" style="text-align:center">${esc(WK.world.name)} · 3단계 모두 완료${first ? " · 보너스 EXP +100" : ""}</p>
  <div class="verse">${esc(WK.world.verse.t)}<span class="r">${esc(WK.world.verse.r)}</span></div>
  <p class="q" style="text-align:center">함께 선포해요 · 한 줄씩 읽고 눌러요</p>
  ${L.map((l, i) => `<button class="line" data-i="${i}">${esc(l)}</button>`).join("")}
  <button class="btn" id="fin" disabled><img src="img/u_medal.png" alt="">클리어 도장 받기</button>`);
  const got = new Set();
  cd.querySelectorAll(".line").forEach(b => b.onclick = () => { b.classList.add("on"); got.add(b.dataset.i); U.sfx("word"); $("fin").disabled = got.size < L.length; });
  $("fin").onclick = () => {
    const n = D.weeks.filter(w => (S.world.w[w.id] || {}).clear).length;
    show(`<div class="stamp">${WK.id}주<br>클리어</div><p class="big" style="font-size:30px">${esc(WK.title)}</p><p style="text-align:center">대림절 맵 ${n} / ${D.weeks.length} · Lv.${S.world.lv}</p>
    <div class="row2"><button class="btn y" id="f1"><img src="img/u_map.png" alt="">다른 맵 가기</button><button class="btn g" id="f2">이 맵 둘러보기</button></div>`);
    $("f1").onclick = menu; $("f2").onclick = () => { hide(); mode = "play"; last = performance.now(); };
  };
}

// ---------- 그리기 ----------
function draw() {
  c.setTransform(dpr * K, 0, 0, dpr * K, 0, 0);
  if (!M) { c.fillStyle = "#14123a"; c.fillRect(0, 0, W, VH); return; }
  const th = THEME[WK.id], t = performance.now() / 1000, bg = IM["bg" + WK.id];
  const cx = cam.x, cy = cam.y;
  // 배경
  c.fillStyle = "#14123a"; c.fillRect(0, 0, W, VH);
  if (bg) {
    const bh = Math.max(VH * 1.05, 520), bw = bg.width * bh / bg.height;
    const by = (GYM - cy) - bh + 40 + (M.h - VH - cy) * -0.25;
    c.fillStyle = sky(WK.id); c.fillRect(0, 0, W, Math.max(0, by + 4));
    let ox = -((cx * 0.3) % bw); if (ox > 0) ox -= bw;
    for (let x = ox; x < W; x += bw) c.drawImage(bg, x, by, bw + 1, bh);
  }
  c.save(); c.translate(-Math.round(cx), -Math.round(cy));
  M.deco.forEach(d => deco(d, t));
  // 땅
  c.fillStyle = th.earth; c.fillRect(-60, GYM, M.w + 120, M.h - GYM + 300);
  c.fillStyle = th.earth2; for (let x = -40; x < M.w + 60; x += 120) { c.beginPath(); c.ellipse(x + ((x / 120) % 2) * 40, GYM + 52, 20, 9, 0, 0, 7); c.fill(); }
  c.fillStyle = th.top; c.fillRect(-60, GYM - 4, M.w + 120, 22);
  c.fillStyle = th.edge; c.fillRect(-60, GYM + 16, M.w + 120, 5);
  c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(-60, GYM - 4, M.w + 120, 4);
  // 발판
  M.plats.forEach(([x, y, w]) => plat(x, y, w, th));
  // 밧줄
  M.ropes.forEach(([x, y1, y2]) => { c.strokeStyle = "#9a6a35"; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke(); c.strokeStyle = "#6b4423"; c.lineWidth = 2; for (let y = y1 + 8; y < y2; y += 16) { c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 4, y + 7); c.stroke(); } c.fillStyle = "#6b4423"; c.beginPath(); c.arc(x, y1, 7, 0, 7); c.fill(); });
  // 포털
  portals().forEach(p => {
    c.save(); c.globalAlpha = p.open ? 1 : 0.55; if (!p.open) c.filter = "grayscale(1)";
    spr("i_portal", p.x, GYM + 4, 150 + (p.open ? Math.sin(t * 3) * 4 : 0)); c.restore(); c.filter = "none";
    if (p.open) { c.save(); c.globalAlpha = 0.25 + 0.15 * Math.sin(t * 4); c.fillStyle = "#9fe8ff"; c.beginPath(); c.ellipse(p.x, GYM - 70, 70, 90, 0, 0, 7); c.fill(); c.restore(); }
    else spr("u_lock", p.x, GYM - 50, 50, { center: 1 });
    tag(p.x, GYM - 222, p.side === "right" ? `${p.to}단계로 →` : `← ${p.to}단계로`, p.open ? "#ffe27a" : "#ddd", "#2b2340", 20);
  });
  // 놋뱀
  (M.objs || []).forEach(([id, x, y]) => { if (id === "pole") { c.save(); c.globalAlpha = 0.3 + 0.2 * Math.sin(t * 3); c.fillStyle = "#fff6a8"; c.beginPath(); c.arc(x, y - 200, 110, 0, 7); c.fill(); c.restore(); spr("i_pole", x, y + 4, 300); } });
  if (M.rests && qstate("w2q2") === 1) M.rests.forEach(([x, y], i) => { if (i < (Q.p.w2q2 || 0)) return; c.save(); c.globalAlpha = 0.35; c.fillStyle = "#fff1a8"; c.beginPath(); c.ellipse(x, y, 70, 14, 0, 0, 7); c.fill(); c.restore(); });
  if (ark) { const ay = ark.y + Math.sin(t * 2) * 6; c.save(); c.globalAlpha = 0.3; c.fillStyle = "#fff3a0"; c.beginPath(); c.arc(ark.x, ay - 50, 80, 0, 7); c.fill(); c.restore(); spr("i_ark", ark.x, ay, 90); tag(ark.x, ay + 22, "언약궤", "#fff8dc", "#7a4b00", 17); }
  // 아이템
  items.forEach(it => { if (it.got) return; const y = it.y + Math.sin(t * 3 + it.x) * 4;
    if (it.t === "manna") { c.fillStyle = "#fffdf2"; c.strokeStyle = "#d8c89a"; c.lineWidth = 3; c.beginPath(); c.ellipse(it.x, y, 17, 12, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#efe2b8"; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(it.x - 7 + k * 7, y - 1 + (k % 2) * 4, 2, 0, 7); c.fill(); } c.save(); c.globalAlpha = 0.25; c.fillStyle = "#fff"; c.beginPath(); c.arc(it.x, y, 26, 0, 7); c.fill(); c.restore(); }
    else { c.save(); c.globalAlpha = 0.35; c.fillStyle = "#fff3a0"; c.beginPath(); c.arc(it.x, y, 30, 0, 7); c.fill(); c.restore(); spr("i_scroll", it.x, y, 40, { center: 1 }); } });
  // NPC
  M.npcs.forEach(([id, x, y]) => {
    const n = NPCS[id], h = n.h || 106;
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(x, y, 30, 7, 0, 0, 7); c.fill();
    spr("n_" + id, x, y + 2 + Math.sin(t * 2 + x) * 1.2, h, { flip: x > P.x && id !== "donkey" ? 0 : 0 });
    tag(x, y + 22, n.name, "rgba(255,248,220,.96)", "#3b2f63", 17);
    const mk = marker(id);
    if (mk) { const my = y - h - 26 + Math.sin(t * 4) * 5;
      if (mk === "v") { c.fillStyle = "#4cc9f0"; c.strokeStyle = "#0b4a6e"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 14, my - 10); c.lineTo(x + 14, my - 10); c.lineTo(x, my + 8); c.closePath(); c.fill(); c.stroke(); }
      else { c.fillStyle = "#ffd23f"; c.strokeStyle = "#7a4b00"; c.lineWidth = 3; c.beginPath(); c.arc(x, my - 12, 20, 0, 7); c.fill(); c.stroke(); c.font = "30px Jua"; c.textAlign = "center"; c.fillStyle = "#5a3200"; c.fillText(mk, x, my - 1); } }
  });
  // 몹
  mobs.forEach(m => {
    if (m.t === "tumble") { c.save(); c.translate(m.x, m.y - 24); c.rotate(m.a); const i = IM.o_tumble; if (i) c.drawImage(i, -25, -24, 50, 48); c.restore(); }
    else if (m.t === "snake") spr("o_snake", m.x, m.y + 2, 54, { flip: m.vx > 0 });
    else if (m.t === "grumble" && m.alive) { spr("o_grumble", m.x, m.y + 30, 62); tag(m.x, m.y - 40, "투덜", "rgba(60,60,90,.8)", "#fff", 15); }
    else if (m.t === "curse") { spr("o_curse", m.x, m.y + 30, 66); }
  });
  // 플레이어
  drawHero(t);
  shots.forEach(s => { c.save(); c.shadowColor = "#fff6a8"; c.shadowBlur = 16; c.fillStyle = "#fffbe0"; c.beginPath(); c.arc(s.x, s.y, 12, 0, 7); c.fill(); c.restore(); c.fillStyle = "rgba(255,246,168,.5)"; c.beginPath(); c.arc(s.x - s.vx * 0.03, s.y, 8, 0, 7); c.fill(); });
  parts.forEach(p => { c.globalAlpha = Math.max(0, p.life * 1.4); c.fillStyle = p.col; U.star(c, p.x, p.y, p.sz * 1.4); c.fill(); }); c.globalAlpha = 1;
  floats.forEach(f => { c.globalAlpha = Math.min(1, f.life * 1.5); c.font = "24px Jua"; c.textAlign = "center"; c.lineWidth = 5; c.strokeStyle = "rgba(0,0,0,.6)"; c.strokeText(f.txt, f.x, f.y); c.fillStyle = f.col; c.fillText(f.txt, f.x, f.y); }); c.globalAlpha = 1;
  // 안내 화살표
  const tg = mode === "play" ? questStrip() : null;
  if (tg) guideArrow(tg, t, cx, cy);
  c.restore();
  if (P.poison > 0) { c.fillStyle = `rgba(120,220,60,${0.1 + 0.05 * Math.sin(t * 8)})`; c.fillRect(0, 0, W, VH); }
  hud();
}
function sky(w) { return SKYC[w] || { 1: "#3aa0f0", 2: "#f06a6a", 3: "#ff5a12", 4: "#1a1260" }[w]; }
function plat(x, y, w, th) {
  c.fillStyle = "rgba(0,0,0,.15)"; U.rr(c, x + 6, y + 10, w, 30, 12); c.fill();
  c.fillStyle = th.earth; U.rr(c, x, y + 4, w, 30, 12); c.fill();
  c.fillStyle = th.earth2; for (let k = x + 24; k < x + w - 10; k += 46) { c.beginPath(); c.ellipse(k, y + 22, 9, 5, 0, 0, 7); c.fill(); }
  c.fillStyle = th.top; U.rr(c, x - 4, y - 4, w + 8, 16, 8); c.fill();
  c.strokeStyle = th.edge; c.lineWidth = 3; U.rr(c, x - 4, y - 4, w + 8, 16, 8); c.stroke();
  c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(x + 6, y - 2, w - 12, 3);
}
function tag(x, y, txt, bg, fg, sz = 17) {
  c.save(); c.font = `${sz}px Jua`; c.textAlign = "center"; c.textBaseline = "middle";
  const w = c.measureText(txt).width + 16; c.fillStyle = bg; U.rr(c, x - w / 2, y - sz * 0.7, w, sz * 1.4, 8); c.fill();
  c.fillStyle = fg; c.fillText(txt, x, y + 1); c.restore();
}
function deco(d, t) {
  const [k, x, h, a] = d;
  if (k === "cloudpillar") { const lift = Q && Q.clear ? 120 : 0; c.save(); c.globalAlpha = 0.9; spr("i_cloud", x, 640 - lift + Math.sin(t) * 6, 150); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.moveTo(x - 50, 620 - lift); c.lineTo(x + 50, 620 - lift); c.lineTo(x + 40, GYM - 160); c.lineTo(x - 40, GYM - 160); c.fill(); c.restore(); return; }
  if (k === "mountain") { c.fillStyle = "#3b3478"; c.beginPath(); c.moveTo(-40, GYM); c.lineTo(10, 360); c.lineTo(330, 280); c.lineTo(640, 300); c.lineTo(720, GYM); c.fill(); c.fillStyle = "rgba(255,255,255,.06)"; c.beginPath(); c.moveTo(330, 280); c.lineTo(640, 300); c.lineTo(520, 560); c.fill(); return; }
  if (k === "bigstar") { const y = GYM - 330 + Math.sin(t * 1.4) * 8; c.save(); c.globalAlpha = 0.35 + 0.1 * Math.sin(t * 3); c.fillStyle = "#fff6c4"; c.beginPath(); c.arc(x, y, 70, 0, 7); c.fill(); c.restore(); spr("i_star", x, y, 80, { center: 1 }); return; }
  if (k === "tower") { const [, tx, ty, tw] = d; c.save(); c.strokeStyle = "#7a5230"; c.lineCap = "round"; c.lineWidth = 12; c.beginPath(); c.moveTo(tx + 30, ty + 20); c.lineTo(tx + 20, GYM); c.moveTo(tx + tw - 30, ty + 20); c.lineTo(tx + tw - 20, GYM); c.stroke(); c.lineWidth = 7; c.beginPath(); for (let yy = ty + 80; yy < GYM - 40; yy += 130) { c.moveTo(tx + 28, yy); c.lineTo(tx + tw - 28, yy + 110); c.moveTo(tx + tw - 28, yy); c.lineTo(tx + 28, yy + 110); } c.stroke(); c.restore(); return; }
  spr(k, x, GYM + 6, h || 150, { alpha: a != null ? a + 0.3 : 1 });
}
function drawHero(t) {
  const hc = HERO[S.char] || HERO.boy, img = IM[hc.n];
  const x = P.x, y = P.y;
  if (P.inv > 0 && Math.floor(P.inv * 12) % 2) c.globalAlpha = 0.45;
  c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(x, y, 30, 7, 0, 0, 7); c.fill();
  if (P.poison > 0) { c.fillStyle = "rgba(120,255,120,.25)"; c.beginPath(); c.arc(x, y - 50, 56, 0, 7); c.fill(); }
  if (img) {
    let f = 0; if (P.climb || !P.ground) f = 4; else if (Math.abs(P.vx) > 30) f = Math.floor(P.t * 9) % 4;
    const dh = 104, dw = hc.cw * dh / img.height;
    c.save(); c.translate(x, y); if ((P.climb ? 1 : P.dir) < 0) c.scale(-1, 1);
    if (P.poison > 0) c.filter = "hue-rotate(60deg)";
    c.drawImage(img, f * hc.cw, 0, hc.cw, img.height, -dw / 2, -dh + 3, dw, dh); c.restore(); c.filter = "none";
  } else U.hero(c, x, y, { col: S.col, pose: "idle", t, s: 1.4 });
  c.globalAlpha = 1;
  tag(x, y + 22, `Lv.${S.world.lv} ${S.name || "탐험가"}`, "rgba(30,24,70,.85)", "#fff", 17);
}
function guideArrow(tg, t, cx, cy) {
  const sx = tg.x - cx, sy = tg.y - cy;
  const on = sx > 30 && sx < W - 30 && sy > 60 && sy < VH + 40;
  if (on) {
    if (Math.abs(tg.x - P.x) < 60 && Math.abs(tg.y - P.y) < 90) return;
    const ay = tg.y - (tg.npc ? 200 : 140) + Math.sin(t * 5) * 8;
    c.save(); c.fillStyle = "#ffd23f"; c.strokeStyle = "#7a4b00"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(tg.x - 22, ay - 30); c.lineTo(tg.x + 22, ay - 30); c.lineTo(tg.x + 22, ay - 8); c.lineTo(tg.x + 36, ay - 8); c.lineTo(tg.x, ay + 24); c.lineTo(tg.x - 36, ay - 8); c.lineTo(tg.x - 22, ay - 8); c.closePath(); c.fill(); c.stroke(); c.restore();
  } else {
    const ang = Math.atan2(sy - (P.y - cy - 50), sx - (P.x - cx));
    const ex = Math.max(50, Math.min(W - 50, P.x - cx + Math.cos(ang) * 130)), ey = Math.max(70, Math.min(VH - 60, P.y - cy - 50 + Math.sin(ang) * 110));
    const bx = cx + ex, by = cy + ey, pul = 1 + Math.sin(t * 6) * 0.08;
    c.save(); c.translate(bx, by); c.rotate(ang); c.scale(pul, pul);
    c.fillStyle = "#ffd23f"; c.strokeStyle = "#7a4b00"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(34, 0); c.lineTo(0, -26); c.lineTo(0, -12); c.lineTo(-30, -12); c.lineTo(-30, 12); c.lineTo(0, 12); c.lineTo(0, 26); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
}
function hud() {
  const need = 60 + S.world.lv * 40;
  $("lvT").textContent = `Lv.${S.world.lv} ${S.name || "탐험가"}`;
  const hp = $("hpB"); hp.style.width = Math.max(0, P.hp) + "%"; hp.className = P.poison > 0 ? "poison" : "";
  $("xpB").style.width = Math.min(100, S.world.exp / need * 100) + "%";
  const al = actLabel(); if ($("actB").textContent !== al) $("actB").textContent = al;
}

// ---------- 루프 ----------
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (mode === "play" && M) update(dt);
  draw();
  requestAnimationFrame(loop);
}
const qw = new URLSearchParams(location.search).get("w");
(document.fonts ? document.fonts.load("20px Jua") : Promise.resolve()).catch(() => {}).finally(() => loadAll().then(() => {
  resize();
  load(D.weeks[U.currentWeek() - 1]);
  if (qw && D.weeks[+qw - 1]) intro(D.weeks[+qw - 1]); else menu();
  last = performance.now(); requestAnimationFrame(loop);
}));
window.__world = { sim(sec, cb) { for (let i = 0; i < sec * 60 && mode === "play"; i++) { if (cb) cb(); update(1 / 60); } draw(); }, setMode(m) { mode = m; }, get P() { return P; }, get Q() { return Q; }, get ST() { return ST; }, get M() { return M; }, get mode() { return mode; }, talk, keys, load, intro, tryPortal, target, route, doAct, get mobs() { return mobs; }, get items() { return items; }, get ark() { return ark; }, MAPS, menu };
})();
