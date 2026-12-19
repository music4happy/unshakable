// ===== 키움월드 (중고등부) · 퀘스트 탐험 =====
(() => {
const D = window.UNS, S = U.S, $ = id => document.getElementById(id), esc = U.esc;
const cv = $("cv"), c = cv.getContext("2d");
let K = 1, W = 800, VH = 480, dpr = 1;
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  const iw = innerWidth, ih = innerHeight;
  K = Math.min(ih / 470, iw / 560);
  W = iw / K; VH = ih / K;
  cv.width = Math.round(iw * dpr); cv.height = Math.round(ih * dpr);
  cv.style.width = iw + "px"; cv.style.height = ih + "px";
}
addEventListener("resize", resize); resize();

// ---------- 맵 ----------
const GYM = 940;
const NPCS = {
  dad: { name: "진영의 아버지", col: "#8d6e63", hat: 3, beard: "#4a3426", idle: "아침마다 하늘부터 보는 게 우리 진영의 습관이야." },
  watch: { name: "구름 파수꾼", col: "#457b9d", hat: 3, idle: "구름이 움직이면 제일 먼저 진영에 알리는 게 내 일이야." },
  kid: { name: "꼬마 하나", col: "#ffb703", s: 0.82, idle: "구름아, 언제 떠오를 거야?" },
  grandma: { name: "기다리는 할머니", col: "#9d4edd", hair: "#d9d9d9", hat: 3, long: true, idle: "기다리는 날에도 하나님은 여기 계시단다." },
  moses: { name: "모세", col: "#6d597a", robe: true, beard: "#eeeeee", hair: "#e6e6e6", staff: true, idle: "하나님이 앞서 가신다. 우리는 따라가면 돼." },
  hobab: { name: "호밥", col: "#2a9d8f", hat: 3, beard: "#5a3d2b", idle: "광야 길은 내가 좀 알지." },
  eli: { name: "고핫 자손 엘리", col: "#c9a227", hat: 3, idle: "언약궤를 메는 건 우리 집안의 일이야." },
  student: { name: "수험생 준", col: "#3a86ff", hat: 5, mood: "sad", idle: "시험이 일주일 남았어…" },
  worker: { name: "지친 아빠", col: "#555b6e", mood: "sad", idle: "내년에도 일이 있을까…" },
  mom: { name: "바쁜 엄마", col: "#ef476f", long: true, mood: "sad", idle: "오늘도 하루가 너무 길었어." },
  bitten: { name: "물린 아저씨", col: "#90a4ae", mood: "sad", idle: "으윽…" },
  guide: { name: "길잡이 별이", col: "#ffd23f", hat: 1, idle: "궁금한 건 언제든 물어봐! 퀘스트 창은 오른쪽 위에 있어." },
  balak: { name: "모압 왕 발락", col: "#9b2226", hat: 4, beard: "#222222", idle: "저주하라니까! 왜 자꾸 축복만 하는 거야!" },
  balaam: { name: "발람", col: "#5e548e", robe: true, beard: "#8a8a8a", hair: "#8a8a8a", staff: true, idle: "나는 하나님이 주시는 말만 할 수 있어." },
  donkey: { name: "발람의 나귀", donkey: true, idle: "히힝. 하나님은 내 입도 여실 수 있는 분이야." },
  magi: { name: "동방 박사", col: "#7b2cbf", hat: 4, robe: true, beard: "#333333", idle: "별이 멈춘 곳이 바로 여기야." }
};
const MAPS = {
  1: { w: 2600, h: 1000, theme: "day", spawn: [300, GYM],
    plats: [[260, 820, 200], [520, 720, 180], [800, 820, 220], [1060, 720, 170], [1720, 820, 220], [1960, 720, 180], [2180, 620, 150], [2280, 450, 250]],
    ropes: [[2400, 450, GYM], [1145, 720, GYM]],
    npcs: [["dad", 430, GYM], ["kid", 960, GYM], ["grandma", 1880, GYM], ["watch", 2470, 450]],
    items: { manna: [[340, 800], [600, 700], [880, 800], [1120, 700], [700, GYM - 20], [1250, GYM - 20], [1780, 800], [2030, 700], [2240, 600], [2000, GYM - 20], [2200, GYM - 20], [480, GYM - 20]] },
    deco: [["tent", 200], ["tent", 640], ["palm", 900], ["tabernacle", 1450], ["pillar", 1450], ["tent", 1650], ["tent", 2100], ["tower", 2280, 450, 250], ["palm", 2560]] },
  2: { w: 3200, h: 1000, theme: "dusk", spawn: [480, GYM],
    plats: [[420, 830, 200], [700, 730, 200], [980, 820, 200], [1450, 830, 180], [1600, 720, 160], [1760, 610, 260], [2200, 820, 200], [2460, 720, 200], [2720, 820, 160]],
    ropes: [[1990, 610, GYM]],
    npcs: [["moses", 230, GYM], ["hobab", 340, GYM], ["student", 1080, 820], ["worker", 2290, 820], ["mom", 2620, GYM], ["eli", 3020, GYM]],
    rests: [[1180, GYM], [1890, 610], [2900, GYM]],
    mobs: [["tumble", 1300, 1700], ["tumble", 2050, 2850], ["tumble", 600, 1000]],
    deco: [["tent", 160], ["tent", 480], ["palm", 860], ["rock", 1350], ["palm", 2100], ["rock", 2400], ["tent", 3100]] },
  3: { w: 3000, h: 1000, theme: "red", spawn: [320, GYM],
    plats: [[300, 830, 200], [600, 730, 200], [1180, 830, 180], [1400, 740, 170], [1200, 650, 170], [1400, 560, 170], [1330, 450, 260], [2000, 830, 200], [2300, 730, 200], [2600, 830, 200]],
    ropes: [[1565, 450, 740]],
    npcs: [["bitten", 520, GYM], ["moses", 1060, GYM], ["guide", 2820, GYM]],
    objs: [["pole", 1440, 450]],
    mobs: [["snake", 750, 1000, GYM], ["snake", 1700, 1950, GYM], ["snake", 2200, 2500, GYM], ["snake", 610, 790, 730], ["snake", 2310, 2490, 730], ["grumble"], ["grumble"], ["grumble"], ["grumble"], ["grumble"], ["grumble"], ["grumble"], ["grumble"]],
    deco: [["tent", 180], ["tent", 420], ["rock", 900], ["tent", 1800], ["rock", 2150], ["tent", 2500], ["tent", 2900]] },
  4: { w: 3400, h: 1000, theme: "night", spawn: [760, GYM],
    plats: [[60, 840, 220], [260, 740, 190], [80, 640, 190], [280, 540, 190], [100, 440, 200], [300, 330, 280], [2280, 830, 200], [2530, 730, 200]],
    ropes: [[560, 330, GYM]],
    npcs: [["balak", 360, 330], ["balaam", 500, 330], ["donkey", 820, GYM], ["guide", 2120, GYM], ["magi", 2860, GYM]],
    curse: { from: [520, 300], x1: 1150, x2: 1950 },
    deco: [["mountain", 0, 700], ["tent", 1150], ["tent", 1330], ["tent", 1500], ["tent", 1680], ["tent", 1860], ["house", 3050], ["magi2", 2780], ["magi2", 2940]] }
};
const THEME = {
  day: { sky: ["#86ccff", "#fff2cf"], far: "#efcf98", mid: "#e0b274", gr: "#f0c27e", gr2: "#c98f4f", plat: "#d9a066", plat2: "#f3d39a" },
  dusk: { sky: ["#ff9a6b", "#ffe1a6"], far: "#e2a676", mid: "#cf8a57", gr: "#e2ac70", gr2: "#b77a43", plat: "#c98b55", plat2: "#f0c88b" },
  red: { sky: ["#ff8763", "#ffd39c"], far: "#c47454", mid: "#a65a40", gr: "#cf8257", gr2: "#9d5536", plat: "#b5694a", plat2: "#e4a179" },
  night: { sky: ["#0b1040", "#3d2b72"], far: "#2b2c62", mid: "#22245a", gr: "#3c3870", gr2: "#29265a", plat: "#4b4688", plat2: "#7b74c4", night: true }
};

// ---------- 상태 ----------
let WK = null, M = null, Q = null, P = null, mobs = [], items = [], shots = [], parts = [], floats = [], ark = null;
let mode = "menu", last = 0, cam = { x: 0, y: 0 }, dlgOpen = false;
const keys = { left: false, right: false, up: false, down: false, jump: false, act: false };

function qstate(id) { return Q.q[id] || 0; }
function setQ(id, v) { Q.q[id] = v; U.save(); }
function questsOf() { return WK.world.quests; }
function available(q) { const qs = questsOf(), i = qs.indexOf(q); return qstate(q.id) === 0 && qs.slice(0, i).every(x => qstate(x.id) === 3); }

function load(wk) {
  WK = wk; M = MAPS[wk.id];
  S.world.w[wk.id] = S.world.w[wk.id] || { q: {}, p: {}, picks: {}, clear: false };
  Q = S.world.w[wk.id];
  P = { x: M.spawn[0], y: M.spawn[1], vx: 0, vy: 0, dir: 1, ground: true, climb: null, drop: 0, hp: 100, inv: 0, hurt: 0, poison: 0, look: 0, t: 0 };
  items = []; mobs = []; shots = []; parts = []; floats = [];
  (M.items?.manna || []).forEach(([x, y]) => items.push({ t: "manna", x, y, home: [x, y], got: false, back: 0 }));
  const R = U.rng(wk.id * 31 + 5);
  (M.mobs || []).forEach(m => {
    if (m[0] === "tumble") mobs.push({ t: "tumble", x: m[2], y: GYM, x1: m[1], x2: m[2], vx: -140, r: 17, a: 0 });
    else if (m[0] === "snake") mobs.push({ t: "snake", x: (m[1] + m[2]) / 2, y: m[3], x1: m[1], x2: m[2], vx: 45 + R() * 25 });
    else if (m[0] === "grumble") { const x = 250 + R() * (M.w - 500); const by = GYM - 40 - R() * 25; mobs.push({ t: "grumble", x, y: by, bx: x, by, ph: R() * 6, alive: true, back: 0 }); }
  });
  if (M.rests) { const done = Q.p.w2q2 || 0; const r = M.rests[Math.min(done, M.rests.length - 1)]; ark = { x: r[0], y: r[1] - 70, tx: r[0], ty: r[1] - 70, moving: false }; } else ark = null;
  // 4주: 이미 모은 두루마리 수 반영은 진행도에만 남김
  cam.x = Math.max(0, P.x - W / 2); cam.y = Math.max(0, Math.min(M.h - VH, P.y - VH * 0.62));
}

// ---------- 입력 ----------
const KEYMAP = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", Space: "jump", KeyX: "jump", KeyK: "jump", AltLeft: "jump", KeyZ: "act", Enter: "act", KeyJ: "act", ControlLeft: "act" };
addEventListener("keydown", e => {
  if (dlgOpen) { if ((e.code === "Enter" || e.code === "Space" || e.code === "KeyZ") && !e.repeat) { const b = $("db").querySelector("button:not(.g)"); if (b && !$("dq").querySelector(".opts")) { e.preventDefault(); b.click(); } } return; }
  const k = KEYMAP[e.code]; if (!k || mode !== "play") { if (e.code === "Escape") openMenu(); return; }
  e.preventDefault(); if (e.repeat && (k === "jump" || k === "act")) return;
  keys[k] = true; if (k === "jump") doJump(); if (k === "act") doAct();
});
addEventListener("keyup", e => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
document.querySelectorAll(".pad button").forEach(b => {
  const k = b.dataset.k;
  b.addEventListener("pointerdown", e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); keys[k] = true; b.classList.add("on"); if (k === "jump") doJump(); if (k === "act") doAct(); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => b.addEventListener(ev, () => { keys[k] = false; b.classList.remove("on"); }));
});
$("menuB").onclick = () => openMenu();
document.addEventListener("visibilitychange", () => { if (document.hidden) Object.keys(keys).forEach(k => keys[k] = false); });

let toastT = 0;
function toast(msg, ms = 2600) { const t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), ms); }
function floatText(x, y, txt, col = "#fff") { floats.push({ x, y, txt, col, life: 1.2 }); }
function sparkle(x, y, col, n = 8) { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 240, vy: (Math.random() - 0.9) * 240, life: 0.7, col, sz: 2 + Math.random() * 3 }); }

// ---------- 몸 ----------
function surfaces() { return M.plats; }
function doJump() {
  if (mode !== "play" || dlgOpen) return;
  if (P.climb) { if (keys.left || keys.right) { P.climb = null; P.vy = -420; P.vx = keys.left ? -200 : 200; U.sfx("jump"); } return; }
  if (!P.ground) return;
  if (keys.down && P.onPlat) { P.drop = 0.28; P.ground = false; P.vy = 60; return; }
  P.vy = -640; P.ground = false; U.sfx("jump");
}
function nearNpc() { let best = null, bd = 80; M.npcs.forEach(([id, x, y]) => { const d = Math.hypot(P.x - x, (P.y - y) * 0.7); if (d < bd) { bd = d; best = { id, x, y }; } }); return best; }
function nearObj() { return (M.objs || []).map(([id, x, y]) => ({ id, x, y })).find(o => Math.abs(P.x - o.x) < 90 && Math.abs(P.y - o.y) < 60); }
function doAct() {
  if (mode !== "play" || dlgOpen) return;
  const n = nearNpc(); if (n) return talk(n.id);
  const o = nearObj(); if (o) return useObj(o);
  // 기도 빛
  if (shots.length < 3) { shots.push({ x: P.x + P.dir * 20, y: P.y - 34, vx: P.dir * 560, life: 0.55 }); U.sfx("pop"); }
}
function actLabel() { if (nearNpc()) return "대화"; const o = nearObj(); if (o) return o.id === "pole" ? "바라보기" : "보기"; return "기도"; }

function update(dt) {
  P.t += dt; P.inv -= dt; P.hurt -= dt; P.look -= dt; P.drop -= dt;
  if (P.poison > 0) { P.poison -= dt; P.hp -= dt * 2.2; if (Math.random() < dt * 4) parts.push({ x: P.x + (Math.random() - 0.5) * 20, y: P.y - 50, vx: 0, vy: -40, life: 0.8, col: "#7dff86", sz: 3 }); }
  const sp = 220;
  if (dlgOpen) { P.vx = 0; }
  // 밧줄
  const rope = M.ropes.find(([rx, y1, y2]) => Math.abs(P.x - rx) < 16 && P.y > y1 - 2 && P.y - 20 < y2);
  if (!P.climb && rope && !dlgOpen) {
    if (keys.up && P.y > rope[1] + 4) { P.climb = rope; }
    else if (keys.down && Math.abs(P.y - rope[1]) < 3 && P.ground) { P.climb = rope; P.y = rope[1] + 6; }
  }
  if (P.climb) {
    const [rx, y1, y2] = P.climb; P.x = rx; P.vx = 0; P.vy = 0; P.ground = false;
    if (keys.up && !dlgOpen) P.y -= 160 * dt; if (keys.down && !dlgOpen) P.y += 160 * dt;
    if (P.y <= y1) { P.y = y1; P.climb = null; P.ground = true; P.onPlat = true; }
    else if (P.y >= y2) { P.y = y2; P.climb = null; }
  } else {
    let ax = 0; if (!dlgOpen) { if (keys.left) ax -= 1; if (keys.right) ax += 1; }
    if (ax) P.dir = ax;
    const target = ax * sp;
    P.vx += (target - P.vx) * Math.min(1, dt * (P.ground ? 14 : 5));
    if (P.hurt > 0.2) P.vx *= 0.98;
    P.vy += 1600 * dt; if (P.vy > 900) P.vy = 900;
    const py = P.y; P.x += P.vx * dt; P.y += P.vy * dt;
    P.x = Math.max(16, Math.min(M.w - 16, P.x));
    P.ground = false; P.onPlat = false;
    if (P.y >= GYM) { P.y = GYM; P.vy = 0; P.ground = true; }
    else if (P.vy >= 0 && P.drop <= 0) {
      for (const [x, y, w] of M.plats) if (P.x > x - 4 && P.x < x + w + 4 && py <= y + 1 && P.y >= y) { P.y = y; P.vy = 0; P.ground = true; P.onPlat = true; break; }
    }
  }
  if (P.hp <= 0 && mode === "play") return down();

  // 물건
  items.forEach(it => {
    if (it.got) { if (it.home && (it.back -= dt) <= 0) { it.got = false; } return; }
    if (it.vy != null && it.y < GYM - 16) { it.vy += 500 * dt; it.y = Math.min(GYM - 16, it.y + it.vy * dt); }
    if (Math.abs(P.x - it.x) < 24 && P.y - 60 < it.y + 12 && P.y > it.y - 12) {
      it.got = true; it.back = 14; U.sfx("coin"); sparkle(it.x, it.y, it.t === "scroll" ? "#ffe27a" : "#fff");
      progress(it.t, 1);
    }
  });
  items = items.filter(it => !it.got || it.home);

  // 몹
  const R = Math.random;
  mobs.forEach(m => {
    if (m.t === "tumble") { m.x += m.vx * dt; m.a -= dt * 6; if (m.x < m.x1) m.x = m.x2; }
    else if (m.t === "snake") { m.x += m.vx * dt; if (m.x < m.x1 || m.x > m.x2) { m.vx *= -1; m.x = Math.max(m.x1, Math.min(m.x2, m.x)); } }
    else if (m.t === "grumble") { if (!m.alive) { if ((m.back -= dt) <= 0) { m.alive = true; m.bx = 250 + R() * (M.w - 500); m.by = GYM - 40 - R() * 25; } return; } m.ph += dt; m.x = m.bx + Math.sin(m.ph * 0.7) * 60; m.y = m.by + Math.sin(m.ph * 1.6) * 14; }
    else if (m.t === "curse") {
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.y >= 735) { m.dead = true; sparkle(m.x, m.y, "#ffe27a", 18); U.sfx("big"); items.push({ t: "scroll", x: m.x, y: m.y, vy: 0, got: false }); if (!Q.cursed) { Q.cursed = 1; toast("천막에 닿기 전에 저주가 복으로 바뀌었어요!", 2600); } }
    }
    if ((m.t === "tumble" || m.t === "snake") && P.inv <= 0) {
      const my = m.t === "tumble" ? m.y - 17 : m.y - 12;
      if (Math.abs(P.x - m.x) < 24 && P.y > my - 14 && P.y - 56 < my + 10) {
        P.hp -= m.t === "snake" ? 8 : 10; P.inv = 1.3; P.hurt = 0.5; P.vx = (P.x < m.x ? -1 : 1) * 260; P.vy = -330; P.climb = null; U.sfx("hit");
        floatText(P.x, P.y - 70, m.t === "snake" ? "물렸다!" : "-10", "#ff6b6b");
        if (m.t === "snake") { P.poison = 5; if (!P.warned) { P.warned = 1; toast("불뱀에 물렸어요! 언덕 위 놋뱀을 바라보면 살아요.", 3000); } }
      }
    }
  });
  mobs = mobs.filter(m => !m.dead);
  if (M.curse && mobs.filter(m => m.t === "curse").length < 3 && items.filter(i => i.t === "scroll" && !i.got).length < 7 && R() < dt * 0.35) {
    const [fx, fy] = M.curse.from, tx = M.curse.x1 + R() * (M.curse.x2 - M.curse.x1), ty = 740, tt = 5 + R() * 2;
    mobs.push({ t: "curse", x: fx, y: fy, tx, vx: (tx - fx) / tt, vy: (ty - fy) / tt });
  }

  // 기도 빛
  shots.forEach(s => {
    s.x += s.vx * dt; s.life -= dt;
    mobs.forEach(m => { if (m.t === "grumble" && m.alive && Math.hypot(m.x - s.x, m.y - s.y) < 42) { m.alive = false; m.back = 18; s.life = 0; sparkle(m.x, m.y, "#fff6a8", 16); U.sfx("word"); floatText(m.x, m.y - 30, "원망 → 기도", "#fff6a8"); gainExp(4, true); progress("grumble", 1); } });
  });
  shots = shots.filter(s => s.life > 0);

  // 언약궤 (2주)
  if (ark) {
    if (ark.moving) { const dx = ark.tx - ark.x, dy = ark.ty - ark.y, dd = Math.hypot(dx, dy); if (dd < 6) { ark.x = ark.tx; ark.y = ark.ty; ark.moving = false; } else { ark.x += dx / dd * 300 * dt; ark.y += dy / dd * 300 * dt; } }
    else if (qstate("w2q2") === 1 && Math.hypot(P.x - ark.x, P.y - 40 - ark.y) < 110) {
      const n = (Q.p.w2q2 || 0) + 1; Q.p.w2q2 = n; U.save();
      P.hp = 100; P.poison = 0; U.sfx("heal"); sparkle(ark.x, ark.y, "#ffe27a", 20);
      toast(`언약궤가 찾아 둔 쉴 곳! (${n}/${M.rests.length}) 힘이 가득 찼어요`, 2600);
      if (n >= M.rests.length) finishObjective(questsOf().find(q => q.id === "w2q2"));
      else { const r = M.rests[n]; ark.tx = r[0]; ark.ty = r[1] - 70; ark.moving = true; }
    }
  }

  parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.life -= dt; }); parts = parts.filter(p => p.life > 0);
  floats.forEach(f => { f.y -= 40 * dt; f.life -= dt; }); floats = floats.filter(f => f.life > 0);

  // 카메라
  const tx = Math.max(0, Math.min(M.w - W, P.x - W / 2)), ty = Math.min(M.h - VH, Math.max(0, P.y - VH * 0.7));
  cam.x += (tx - cam.x) * Math.min(1, dt * 6); cam.y += ((M.h - VH < 0 ? M.h - VH : ty) - cam.y) * Math.min(1, dt * 6);
  if (M.w < W) cam.x = (M.w - W) / 2;
  $("actB").textContent = actLabel();
}

// ---------- 퀘스트 ----------
function progress(kind, n) {
  questsOf().forEach(q => {
    if (qstate(q.id) !== 1) return;
    if ((q.type === "collect" && q.item === kind) || (q.type === "mob" && q.mob === kind)) {
      Q.p[q.id] = Math.min(q.n, (Q.p[q.id] || 0) + n); U.save();
      const label = q.type === "mob" ? "투덜 구름" : ITEMNAME[kind];
      floatText(P.x, P.y - 80, `${label} ${Q.p[q.id]}/${q.n}`, "#ffe27a");
      if (Q.p[q.id] >= q.n) finishObjective(q);
    }
  });
}
const ITEMNAME = { manna: "만나", scroll: "축복 두루마리" };
function finishObjective(q) {
  if (q.turnIn) { setQ(q.id, 2); toast(`목표 완료! ${NPCS[q.turnIn].name}에게 돌아가요`, 2800); U.sfx("big"); }
  else { setQ(q.id, 2); openDlg(q.giver, q.doneLines || ["잘했어!"], [{ t: "완료", f: () => complete(q) }]); }
}
function complete(q) {
  closeDlg(); setQ(q.id, 3); U.sfx("clear");
  floatText(P.x, P.y - 90, `퀘스트 완료! EXP +${q.exp}`, "#ffe27a"); gainExp(q.exp);
  if (questsOf().every(x => qstate(x.id) === 3)) setTimeout(clearWeek, 700);
  else { const nx = questsOf().find(available); if (nx) toast(`다음: ${NPCS[nx.giver].name}에게 말을 걸어 보세요 (!)`, 2800); }
}
function gainExp(n, quiet) {
  S.world.exp += n;
  let need = 60 + S.world.lv * 40;
  while (S.world.exp >= need) { S.world.exp -= need; S.world.lv++; need = 60 + S.world.lv * 40; U.sfx("lvl"); floatText(P.x, P.y - 110, "LEVEL UP!", "#ffd23f"); sparkle(P.x, P.y - 40, "#ffd23f", 30); P.hp = 100; if (!quiet) toast(`레벨 업! Lv.${S.world.lv}`, 2000); }
  U.save();
}
function marker(id) {
  const qs = questsOf();
  if (qs.some(q => qstate(q.id) === 2 && (q.turnIn || q.giver) === id)) return "?";
  if (qs.some(q => available(q) && q.giver === id)) return "!";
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
    Q.p[q.id + "_" + id] = 1; Q.p[q.id] = (Q.p[q.id] || 0) + 1; U.save(); U.sfx("word"); floatText(P.x, P.y - 80, `쉼 배달 ${Q.p[q.id]}/${q.targets.length}`, "#ffe27a");
    if (Q.p[q.id] >= q.targets.length) finishObjective(q); closeDlg(); } }]);
  q = qs.find(q => available(q) && q.giver === id);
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
  toast(`퀘스트 시작: ${q.title}`, 2200);
}
function goalText(q) {
  const st = qstate(q.id), p = Q.p[q.id] || 0;
  if (st === 2) return `${NPCS[q.turnIn || q.giver].name}에게 돌아가기`;
  switch (q.type) {
    case "talk": return `${NPCS[q.target].name}와 이야기하기`;
    case "collect": return `${ITEMNAME[q.item]} 모으기 ${p}/${q.n}`;
    case "mob": return `투덜 구름을 기도로 바꾸기 ${p}/${q.n}`;
    case "look": return "언덕 위 놋뱀 바라보기";
    case "ark": return `언약궤 따라가기 ${p}/${q.n}`;
    case "deliver": return `말씀 카드 전하기 ${p}/${q.targets.length}`;
  }
  return "";
}
function useObj(o) {
  if (o.id === "pole") {
    P.look = 2; P.hp = 100; const cured = P.poison > 0; P.poison = 0; U.sfx("heal"); sparkle(o.x, o.y - 200, "#fff6a8", 24);
    const q = questsOf().find(q => q.id === "w3q1");
    const lines = (q && q.lookLines) || ["고개를 들어 놋뱀을 바라보았다."];
    if (q && qstate(q.id) === 1) { setQ(q.id, 2); openDlg("pole", lines.concat(["목표 완료! 물린 아저씨에게 돌아가요."]), [{ t: "확인", f: closeDlg }]); }
    else openDlg("pole", cured ? ["독이 사라졌다!", lines[1]] : lines, [{ t: "확인", f: closeDlg }]);
  }
}

// ---------- 대화창 ----------
const dlg = $("dlg");
function drawFace(id) {
  const f = $("face"), g = f.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, f.width, f.height);
  if (id === "pole") { g.save(); g.translate(96, 200); g.scale(0.9, 0.9); poleArt(g, 0, 0); g.restore(); return; }
  const n = NPCS[id]; if (!n) return;
  if (n.donkey) { g.save(); g.translate(96, 200); g.scale(2.1, 2.1); donkeyArt(g, 0, 0, 0); g.restore(); return; }
  U.hero(g, 96, 205, Object.assign({ dir: 1, pose: "idle", t: 0 }, n, { s: 2.4 * (n.s || 1) }));
}
let dlgSteps = null;
function openDlg(id, lines, btns, title) {
  dlgOpen = true; Object.keys(keys).forEach(k => keys[k] = false);
  document.querySelectorAll(".pad button").forEach(b => b.classList.remove("on"));
  drawFace(id);
  $("dn").textContent = id === "pole" ? "장대 위의 놋뱀" : NPCS[id].name;
  let i = 0;
  const render = () => {
    $("dx").innerHTML = (i === 0 && title ? `<b style="font-family:Jua;font-weight:400;color:#7c5cff">「${esc(title)}」</b><br>` : "") + esc(lines[i]);
    $("dq").innerHTML = "";
    const bt = $("db"); bt.innerHTML = "";
    if (i < lines.length - 1) { const b = document.createElement("button"); b.textContent = "다음 ▸"; b.onclick = () => { i++; render(); }; bt.appendChild(b); }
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
    const k = +b.dataset.k;
    if (!q.multi) picked.clear();
    picked.has(k) ? picked.delete(k) : picked.add(k);
    $("ch").querySelectorAll("button").forEach(x => x.classList.toggle("on", picked.has(+x.dataset.k)));
    $("chok").disabled = !picked.size;
  });
  $("chok").onclick = () => { Q.picks[q.id] = [...picked]; if (cr != null) Q.picks[q.id + "_cross"] = cr; setQ(q.id, 2); openDlg(q.giver, q.doneLines || ["좋아!"], [{ t: "완료", f: () => { closeDlg(); complete(q); } }]); };
}

// ---------- 화면 ----------
const ov = $("ov"), cd = $("cd");
function show(html) { cd.innerHTML = html; ov.hidden = false; cd.scrollTop = 0; pads(false); }
function hide() { ov.hidden = true; pads(true); }
function pads(on) { ["lpad", "rpad", "menuB"].forEach(id => $(id).hidden = !on); }
function menu() {
  mode = "menu"; closeDlg();
  const now = U.currentWeek();
  show(`<a class="x" href="index.html" aria-label="처음으로" style="display:grid;place-items:center;text-decoration:none;color:#333">‹</a>
  <h2>키움월드</h2><p class="sub">중고등부 · 퀘스트로 떠나는 성경 탐험 · ${esc(S.name || "탐험가")} Lv.${S.world.lv}</p>
  <div class="weeks">${D.weeks.map(w => { const r = S.world.w[w.id] || {}; const qd = (w.world.quests || []).filter(q => (r.q || {})[q.id] === 3).length; return `<button class="wk ${w.id === now ? "now" : ""}" data-w="${w.id}">
    <span class="n">${w.day.replace(" ", "<br>")}</span>
    <span><b>${esc(w.world.name)}${w.id === now ? '<span class="tag">이번 주</span>' : ""}</b>${esc(w.title)} · ${esc(w.text)}</span>
    <span class="st ${r.clear ? "on" : ""}">${r.clear ? "★<br>클리어" : `퀘스트<br>${qd}/${w.world.quests.length}`}</span></button>`; }).join("")}</div>
  <p class="small">진행 기록은 이 기기에만 저장돼요.</p>`);
  cd.querySelectorAll(".wk").forEach(b => b.onclick = () => intro(D.weeks[+b.dataset.w - 1]));
}
function intro(wk) {
  load(wk); mode = "intro";
  show(`<button class="x" aria-label="뒤로">‹</button>
  <p class="sub">${esc(wk.label)} · ${esc(wk.day)} · ${esc(wk.title)} · ${esc(wk.text)}</p>
  <h2>${esc(wk.world.name)}</h2>
  <div class="story">${esc(wk.world.intro)}</div>
  <div class="keys"><b>이동</b> ◀ ▶ · <b>밧줄</b> ▲ ▼ · <b>점프</b> · <b>대화/기도</b> 버튼<br>컴퓨터: 방향키 이동, <b>스페이스</b> 점프, <b>Z</b> 대화·기도, ↓+점프로 발판 아래로</div>
  <p class="small">머리 위에 <b style="color:#e0a100">!</b> 가 뜬 사람에게 말을 걸면 퀘스트가 시작돼요. <b style="color:#e0a100">?</b> 는 퀘스트를 마치러 돌아갈 사람이에요.</p>
  <button class="btn y" id="go">${Object.keys(Q.q).length ? "이어서 탐험하기" : "탐험 시작!"}</button>
  ${Object.keys(Q.q).length ? '<button class="btn g" id="reset">이 주 처음부터 다시</button>' : ""}`);
  cd.querySelector(".x").onclick = menu;
  $("go").onclick = () => { hide(); mode = "play"; last = performance.now(); toast(wk.world.name, 1800); };
  if ($("reset")) $("reset").onclick = () => { S.world.w[wk.id] = { q: {}, p: {}, picks: {}, clear: false }; U.save(); intro(wk); };
}
function openMenu() {
  if (mode !== "play") return;
  mode = "pause"; closeDlg();
  const qs = questsOf();
  show(`<h2>${esc(WK.world.name)}</h2><p class="sub">${esc(WK.title)} · Lv.${S.world.lv}</p>
  <div class="verse">${esc(WK.world.verse.t)}<span class="r">${esc(WK.world.verse.r)}</span></div>
  <div class="keys">${qs.map(q => { const s = qstate(q.id); return `${s === 3 ? "✔" : s ? "▶" : "·"} ${esc(q.title)} <span class="small">${s === 3 ? "완료" : s ? esc(goalText(q)) : available(q) ? NPCS[q.giver].name + "에게 받기" : ""}</span>`; }).join("<br>")}</div>
  <button class="btn y" id="m1">계속하기</button>
  <div class="row2"><button class="btn g" id="m2">맵 고르기</button><a class="btn g" href="index.html" style="text-align:center;text-decoration:none">처음 화면</a></div>
  <label class="small" style="display:block;margin-top:10px"><input type="checkbox" id="snd" ${S.snd ? "checked" : ""}> 효과음 켜기</label>`);
  $("m1").onclick = () => { hide(); mode = "play"; last = performance.now(); };
  $("m2").onclick = menu;
  $("snd").onchange = e => { S.snd = e.target.checked; U.save(); };
}
function down() {
  mode = "down"; U.sfx("no");
  show(`<p class="big">쓰러졌어요</p><p style="text-align:center">괜찮아요. 다시 일어나서 가 봐요! 퀘스트 진행은 그대로 남아 있어요.</p><button class="btn y" id="up">다시 일어나기</button>`);
  $("up").onclick = () => { P.hp = 100; P.poison = 0; P.x = M.spawn[0]; P.y = M.spawn[1]; P.vx = P.vy = 0; P.climb = null; P.inv = 2; hide(); mode = "play"; last = performance.now(); };
}
function clearWeek() {
  const first = !Q.clear; Q.clear = true; U.save(); if (first) gainExp(100, true);
  mode = "clear"; closeDlg(); U.sfx("clear");
  const L = WK.world.declare;
  show(`<p class="big">QUEST CLEAR</p><p class="sub" style="text-align:center">${esc(WK.world.name)}${first ? " · 보너스 EXP +100" : ""}</p>
  <div class="verse">${esc(WK.world.verse.t)}<span class="r">${esc(WK.world.verse.r)}</span></div>
  <p class="q" style="text-align:center">함께 선포해요 · 한 줄씩 읽고 눌러요</p>
  ${L.map((l, i) => `<button class="line" data-i="${i}">${esc(l)}</button>`).join("")}
  <button class="btn" id="fin" disabled>클리어 도장 받기</button>`);
  const got = new Set();
  cd.querySelectorAll(".line").forEach(b => b.onclick = () => { b.classList.add("on"); got.add(b.dataset.i); U.sfx("word"); $("fin").disabled = got.size < L.length; });
  $("fin").onclick = () => {
    const n = D.weeks.filter(w => (S.world.w[w.id] || {}).clear).length;
    show(`<div class="stamp">${WK.id}주<br>클리어</div><p class="big" style="font-size:28px">${esc(WK.title)}</p><p style="text-align:center">대림절 맵 ${n} / ${D.weeks.length} · Lv.${S.world.lv}</p>
    <div class="row2"><button class="btn y" id="f1">다른 맵 가기</button><button class="btn g" id="f2">이 맵 둘러보기</button></div>`);
    $("f1").onclick = menu; $("f2").onclick = () => { hide(); mode = "play"; last = performance.now(); };
  };
}

// ---------- 그리기 ----------
function draw() {
  const th = THEME[M ? M.theme : "night"], t = performance.now() / 1000;
  c.setTransform(dpr * K, 0, 0, dpr * K, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]); c.fillStyle = g; c.fillRect(0, 0, W, VH);
  if (!M) return;
  const cx = cam.x, cy = cam.y;
  if (th.night) { for (let i = 0; i < 90; i++) { const x = ((i * 151.3 - cx * 0.05) % (W + 20) + W + 20) % (W + 20), y = (i * 67) % (VH * 0.7); c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i)); c.fillStyle = "#fff"; c.fillRect(x, y, 2, 2); } c.globalAlpha = 1; }
  else for (let i = 0; i < 6; i++) { const x = ((i * 300 - cx * 0.1) % (W + 300) + W + 300) % (W + 300) - 150; cloudArt(x, 50 + (i % 3) * 40 - cy * 0.05, 0.9 + (i % 2) * 0.3, "rgba(255,255,255,.85)"); }
  // 먼 산
  layer(cx * 0.25, th.far, VH * 0.62 - (cy - (M.h - VH)) * 0.15, 46, 0.004);
  layer(cx * 0.5, th.mid, VH * 0.75 - (cy - (M.h - VH)) * 0.35, 30, 0.008);
  c.save(); c.translate(-Math.round(cx), -Math.round(cy));
  // 장식
  M.deco.forEach(d => deco(d, t));
  if (WK.id === 4) { starArt(3150, 420 + Math.sin(t * 1.4) * 6, 30); c.strokeStyle = "rgba(255,246,196,.25)"; c.lineWidth = 18; c.beginPath(); c.moveTo(3150, 450); c.lineTo(3150, 820); c.stroke(); }
  // 땅
  c.fillStyle = th.gr2; c.fillRect(-50, GYM, M.w + 100, M.h - GYM + 200);
  c.fillStyle = th.gr; c.fillRect(-50, GYM, M.w + 100, 14); c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(-50, GYM, M.w + 100, 4);
  // 발판
  M.plats.forEach(([x, y, w]) => { c.fillStyle = "rgba(0,0,0,.15)"; U.rr(c, x + 4, y + 6, w, 26, 10); c.fill(); c.fillStyle = th.plat; U.rr(c, x, y, w, 26, 10); c.fill(); c.fillStyle = th.plat2; U.rr(c, x, y - 2, w, 9, 5); c.fill(); });
  // 밧줄
  M.ropes.forEach(([x, y1, y2]) => { c.strokeStyle = "#8a5a2b"; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke(); c.fillStyle = "#6b4423"; for (let y = y1 + 10; y < y2; y += 22) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } });
  // 물체
  (M.objs || []).forEach(([id, x, y]) => { if (id === "pole") { c.save(); c.globalAlpha = 0.3 + 0.2 * Math.sin(t * 3); c.fillStyle = "#fff6a8"; c.beginPath(); c.arc(x, y - 190, 80, 0, 7); c.fill(); c.restore(); poleArt(c, x, y); } });
  // 쉴 곳 표시 (2주)
  if (M.rests && qstate("w2q2") === 1) M.rests.forEach(([x, y], i) => { if (i < (Q.p.w2q2 || 0)) return; c.save(); c.globalAlpha = 0.35; c.fillStyle = "#fff1a8"; c.beginPath(); c.ellipse(x, y, 60, 12, 0, 0, 7); c.fill(); c.restore(); });
  if (ark) arkArt(ark.x, ark.y + Math.sin(t * 2) * 6, 1);
  // 아이템
  items.forEach(it => { if (it.got) return; const y = it.y + Math.sin(t * 3 + it.x) * 3; if (it.t === "manna") { c.fillStyle = "#fffdf2"; c.strokeStyle = "#e5d3a1"; c.lineWidth = 2; c.beginPath(); c.arc(it.x, y, 10, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#f1e3b8"; c.beginPath(); c.arc(it.x - 3, y - 3, 3, 0, 7); c.fill(); } else { c.save(); c.shadowColor = "#fff3a0"; c.shadowBlur = 14; c.fillStyle = "#fff4c2"; U.rr(c, it.x - 14, y - 10, 28, 20, 6); c.fill(); c.restore(); c.fillStyle = "#c98b2b"; c.fillRect(it.x - 17, y - 10, 5, 20); c.fillRect(it.x + 12, y - 10, 5, 20); c.fillStyle = "#7a4b00"; c.font = "11px Jua"; c.textAlign = "center"; c.fillText("복", it.x, y + 4); } });
  // NPC
  M.npcs.forEach(([id, x, y]) => {
    const n = NPCS[id];
    if (n.donkey) donkeyArt(c, x, y, t); else U.hero(c, x, y, Object.assign({ dir: x > P.x ? -1 : 1, pose: "idle", t: t + x }, n, { s: n.s || 1 }));
    U.nameTag(c, x, y + 14, n.name, "rgba(255,248,220,.95)", "#3b2f63");
    const mk = marker(id);
    if (mk) { const my = y - (n.donkey ? 70 : 82) + Math.sin(t * 4) * 4; if (mk === "v") { c.fillStyle = "#4cc9f0"; c.beginPath(); c.moveTo(x - 9, my - 6); c.lineTo(x + 9, my - 6); c.lineTo(x, my + 6); c.fill(); } else { c.font = "30px Jua"; c.textAlign = "center"; c.lineWidth = 5; c.strokeStyle = "#5a3d00"; c.strokeText(mk, x, my); c.fillStyle = mk === "…" ? "#cfcfcf" : "#ffd23f"; c.fillText(mk, x, my); } }
  });
  // 몹
  mobs.forEach(m => {
    if (m.t === "tumble") { c.save(); c.translate(m.x, m.y - 17); c.rotate(m.a); c.strokeStyle = "#a47148"; c.lineWidth = 2.5; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, 0, 17 - i * 2.5, i, i + 4.5); c.stroke(); } c.restore(); }
    else if (m.t === "snake") snakeArt(m.x, m.y, m.vx < 0 ? 1 : -1, t);
    else if (m.t === "grumble" && m.alive) grumbleArt(m.x, m.y, t);
    else if (m.t === "curse") curseArt(m.x, m.y, t);
  });
  // 플레이어
  const pose = P.hurt > 0 ? "hurt" : P.climb ? "climb" : !P.ground ? "jump" : Math.abs(P.vx) > 20 ? "walk" : "idle";
  if (P.poison > 0) { c.fillStyle = "rgba(120,255,120,.3)"; c.beginPath(); c.arc(P.x, P.y - 32, 38, 0, 7); c.fill(); }
  U.hero(c, P.x, P.y, { col: S.col, hat: S.hat, dir: P.climb ? 1 : P.dir, pose, t: P.t, s: 1, look: P.look > 0 ? "up" : "", alpha: P.inv > 0 && Math.floor(P.inv * 12) % 2 ? 0.4 : 1, mood: P.poison > 0 ? "sad" : "" });
  U.nameTag(c, P.x, P.y + 14, S.name || "탐험가");
  shots.forEach(s => { c.save(); c.shadowColor = "#fff6a8"; c.shadowBlur = 14; c.fillStyle = "#fffbe0"; c.beginPath(); c.arc(s.x, s.y, 9, 0, 7); c.fill(); c.restore(); c.fillStyle = "rgba(255,246,168,.5)"; c.beginPath(); c.arc(s.x - s.vx * 0.03, s.y, 6, 0, 7); c.fill(); });
  parts.forEach(p => { c.globalAlpha = Math.max(0, p.life * 1.6); c.fillStyle = p.col; U.star(c, p.x, p.y, p.sz * 1.4); c.fill(); }); c.globalAlpha = 1;
  floats.forEach(f => { c.globalAlpha = Math.min(1, f.life * 1.5); c.font = "18px Jua"; c.textAlign = "center"; c.lineWidth = 4; c.strokeStyle = "rgba(0,0,0,.55)"; c.strokeText(f.txt, f.x, f.y); c.fillStyle = f.col; c.fillText(f.txt, f.x, f.y); }); c.globalAlpha = 1;
  c.restore();
  hud();
}
function layer(off, col, base, amp, f) { c.fillStyle = col; c.beginPath(); c.moveTo(0, VH); for (let x = 0; x <= W + 20; x += 20) { const X = x + off; c.lineTo(x, base - amp * (Math.sin(X * f) * 0.6 + Math.sin(X * f * 2.3 + 1) * 0.4)); } c.lineTo(W + 20, VH); c.closePath(); c.fill(); }
function cloudArt(x, y, s, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, 22 * s, 0, 7); c.arc(x + 26 * s, y - 10 * s, 26 * s, 0, 7); c.arc(x + 54 * s, y, 20 * s, 0, 7); c.arc(x + 26 * s, y + 8 * s, 22 * s, 0, 7); c.fill(); }
function deco(d, t) {
  const [k, x] = d, night = THEME[M.theme].night;
  if (k === "tent") { const s = 1.1; c.save(); c.translate(x, GYM); c.scale(s, s); c.fillStyle = night ? "#6b5f9e" : "#f3e3c2"; c.beginPath(); c.moveTo(-60, 0); c.lineTo(0, -66); c.lineTo(60, 0); c.fill(); c.fillStyle = night ? "#4d437e" : "#c9a56f"; c.beginPath(); c.moveTo(-10, 0); c.lineTo(0, -48); c.lineTo(10, 0); c.fill(); if (night) { c.fillStyle = "rgba(255,210,90,.8)"; c.beginPath(); c.moveTo(-7, 0); c.lineTo(0, -32); c.lineTo(7, 0); c.fill(); } c.restore(); }
  else if (k === "palm") { c.save(); c.translate(x, GYM); c.strokeStyle = "#8a5a2b"; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -60, 0, -110); c.stroke(); c.fillStyle = "#3f9a4a"; for (let i = 0; i < 5; i++) { c.save(); c.translate(0, -110); c.rotate(-2.6 + i * 0.55); c.beginPath(); c.ellipse(30, 0, 34, 9, 0, 0, 7); c.fill(); c.restore(); } c.restore(); }
  else if (k === "rock") { c.fillStyle = "rgba(90,60,40,.4)"; c.beginPath(); c.ellipse(x, GYM, 50, 28, 0, Math.PI, 0); c.fill(); }
  else if (k === "tabernacle") { c.save(); c.translate(x, GYM); c.fillStyle = "#fff8e8"; c.fillRect(-170, -60, 340, 60); c.fillStyle = "#e9dcc0"; for (let i = -170; i < 170; i += 34) c.fillRect(i, -64, 4, 64); c.fillStyle = "#8d5bd1"; c.fillRect(-70, -120, 140, 120); c.fillStyle = "#c0392b"; c.fillRect(-70, -120, 140, 14); c.fillStyle = "#3a86ff"; c.fillRect(-16, -90, 32, 90); c.restore(); }
  else if (k === "pillar") { const lift = Q && Q.clear ? 260 : 0; c.save(); c.globalAlpha = 0.92; cloudArt(x - 90, 640 - lift + Math.sin(t) * 5, 2.2, "#ffffff"); cloudArt(x - 40, 600 - lift, 1.7, "#f4f4ff"); c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.moveTo(x - 50, 660 - lift); c.lineTo(x + 50, 660 - lift); c.lineTo(x + 40, GYM - 120); c.lineTo(x - 40, GYM - 120); c.fill(); c.restore(); }
  else if (k === "tower") { const [, tx, ty, tw] = d; c.strokeStyle = "#7a5230"; c.lineWidth = 7; c.beginPath(); c.moveTo(tx + 20, ty + 20); c.lineTo(tx + 10, GYM); c.moveTo(tx + tw - 20, ty + 20); c.lineTo(tx + tw - 10, GYM); c.moveTo(tx + 15, ty + 200); c.lineTo(tx + tw - 15, ty + 320); c.moveTo(tx + tw - 15, ty + 200); c.lineTo(tx + 15, ty + 320); c.stroke(); }
  else if (k === "mountain") { const [, x1, x2] = d; c.fillStyle = night ? "#2d2a5c" : "#b07a50"; c.beginPath(); c.moveTo(x1 - 40, GYM); c.lineTo(x1 + 10, 360); c.lineTo(330, 280); c.lineTo(600, 300); c.lineTo(x2, GYM); c.fill(); c.fillStyle = "rgba(255,255,255,.06)"; c.beginPath(); c.moveTo(330, 280); c.lineTo(600, 300); c.lineTo(500, 520); c.fill(); }
  else if (k === "house") { c.save(); c.translate(x, GYM); c.fillStyle = "#c9a06a"; c.fillRect(-110, -150, 220, 150); c.fillStyle = "#8a5a2b"; c.beginPath(); c.moveTo(-130, -146); c.lineTo(0, -230); c.lineTo(130, -146); c.fill(); c.fillStyle = "#ffd27a"; c.fillRect(-26, -96, 52, 96); c.fillRect(-90, -116, 36, 30); c.fillRect(54, -116, 36, 30); c.restore(); c.fillStyle = "#fff"; c.font = "16px Jua"; c.textAlign = "center"; c.fillText("베들레헴 작은 집", x, GYM - 250); }
  else if (k === "magi2") { U.hero(c, x, GYM, { col: x % 2 ? "#e76f51" : "#2a9d8f", hat: 4, robe: true, beard: "#555", dir: 1, pose: "idle", t: t + x }); }
}
function poleArt(g, x, y) {
  g.save(); g.translate(x, y);
  g.fillStyle = "#7a5230"; g.fillRect(-5, -260, 10, 260); g.fillRect(-56, -250, 112, 8);
  g.strokeStyle = "#c98b2b"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -170); for (let i = 0; i < 6; i++) g.quadraticCurveTo(i % 2 ? -26 : 26, -182 - i * 13, 0, -192 - i * 13); g.stroke();
  g.fillStyle = "#d9a441"; g.beginPath(); g.ellipse(0, -262, 14, 9, 0, 0, 7); g.fill(); g.fillStyle = "#222"; g.beginPath(); g.arc(5, -264, 2.2, 0, 7); g.fill();
  g.restore();
}
function arkArt(x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = "rgba(255,230,120,.3)"; c.beginPath(); c.arc(0, 0, 62, 0, 7); c.fill();
  c.strokeStyle = "#8a5a2b"; c.lineWidth = 5; c.beginPath(); c.moveTo(-62, 14); c.lineTo(62, 14); c.stroke();
  c.fillStyle = "#e9b949"; c.strokeStyle = "#b07d12"; c.lineWidth = 2; U.rr(c, -36, -6, 72, 34, 4); c.fill(); c.stroke();
  c.fillStyle = "#f6d36b"; c.fillRect(-38, -10, 76, 6);
  c.beginPath(); c.moveTo(-30, -10); c.quadraticCurveTo(-34, -34, -8, -22); c.lineTo(-10, -10); c.fill(); c.beginPath(); c.moveTo(30, -10); c.quadraticCurveTo(34, -34, 8, -22); c.lineTo(10, -10); c.fill();
  c.restore(); U.nameTag(c, x, y + 46, "언약궤", "rgba(255,248,220,.95)", "#7a4b00");
}
function snakeArt(x, y, d, t) {
  c.save(); c.translate(x, y); c.scale(d, 1);
  c.fillStyle = "#e8562a"; c.beginPath(); c.ellipse(4, -7, 22, 8, 0, 0, 7); c.fill();
  const hy = -20 + Math.sin(t * 6 + x) * 3; c.strokeStyle = "#e8562a"; c.lineWidth = 9; c.beginPath(); c.moveTo(-8, -10); c.quadraticCurveTo(-14, -18, -8, hy); c.stroke();
  c.fillStyle = "#e8562a"; c.beginPath(); c.ellipse(-12, hy - 3, 10, 8, 0, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(-16, hy - 5, 2.6, 0, 7); c.fill(); c.fillStyle = "#222"; c.beginPath(); c.arc(-16.6, hy - 5, 1.3, 0, 7); c.fill();
  c.fillStyle = "#ffb703"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-4 + i * 11, -9, 2.4, 0, 7); c.fill(); }
  c.restore();
}
function grumbleArt(x, y, t) {
  c.save(); c.fillStyle = "#8d8aa6"; c.beginPath(); c.arc(x - 18, y + 4, 16, 0, 7); c.arc(x, y - 8, 21, 0, 7); c.arc(x + 19, y + 4, 16, 0, 7); c.arc(x, y + 10, 18, 0, 7); c.fill();
  c.strokeStyle = "#2b2340"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 12, y - 6); c.lineTo(x - 4, y - 2); c.moveTo(x + 12, y - 6); c.lineTo(x + 4, y - 2); c.stroke();
  c.beginPath(); c.arc(x, y + 12, 6, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  c.fillStyle = "#2b2340"; c.font = "11px Jua"; c.textAlign = "center"; c.fillText("투덜", x, y - 30 + Math.sin(t * 5) * 2); c.restore();
}
function curseArt(x, y, t) {
  c.save(); c.fillStyle = "#2c2147"; c.beginPath(); c.arc(x - 16, y + 4, 14, 0, 7); c.arc(x, y - 6, 18, 0, 7); c.arc(x + 16, y + 4, 14, 0, 7); c.fill();
  c.fillStyle = "#ff5c7a"; c.beginPath(); c.arc(x - 6, y, 2.5, 0, 7); c.arc(x + 6, y, 2.5, 0, 7); c.fill();
  c.fillStyle = "#c9b8ff"; c.font = "10px Jua"; c.textAlign = "center"; c.fillText("저주", x, y - 26); c.restore();
}
function donkeyArt(g, x, y, t) {
  g.save(); g.translate(x, y);
  g.fillStyle = "#9e9e9e"; g.beginPath(); g.ellipse(0, -30, 30, 16, 0, 0, 7); g.fill();
  g.fillStyle = "#7d7d7d"; [-20, -8, 10, 22].forEach(lx => g.fillRect(lx - 3, -20, 6, 20));
  g.fillStyle = "#9e9e9e"; g.beginPath(); g.ellipse(32, -48, 11, 17, 0.5, 0, 7); g.fill();
  g.beginPath(); g.ellipse(25, -66, 4, 12, -0.3, 0, 7); g.ellipse(33, -68, 4, 12, 0.2, 0, 7); g.fill();
  g.fillStyle = "#d6d6d6"; g.beginPath(); g.ellipse(39, -40, 7, 6, 0.4, 0, 7); g.fill();
  g.fillStyle = "#222"; g.beginPath(); g.arc(34, -52, 2.2, 0, 7); g.fill();
  g.strokeStyle = "#555"; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, -32); g.quadraticCurveTo(-40, -22, -36, -12); g.stroke();
  g.restore();
}
function starArt(x, y, r) { c.save(); c.shadowColor = "#fff3a0"; c.shadowBlur = 40; c.fillStyle = "#fff6c4"; U.star(c, x, y, r, 0.42); c.fill(); c.restore(); }

function hud() {
  c.setTransform(dpr * K, 0, 0, dpr * K, 0, 0);
  // 상태
  const x = 10, y = 10, bw = 150;
  c.fillStyle = "rgba(20,16,40,.6)"; U.rr(c, x, y, bw + 20, 64, 12); c.fill();
  c.fillStyle = "#ffd23f"; c.font = "15px Jua"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(`Lv.${S.world.lv}  ${S.name || "탐험가"}`, x + 10, y + 14);
  c.fillStyle = "rgba(255,255,255,.2)"; U.rr(c, x + 10, y + 28, bw, 11, 5); c.fill(); c.fillStyle = P.poison > 0 ? "#79e07a" : "#ff5c7a"; U.rr(c, x + 10, y + 28, Math.max(5, bw * Math.max(0, P.hp) / 100), 11, 5); c.fill();
  c.fillStyle = "#fff"; c.font = "10px Jua"; c.fillText("HP", x + 13, y + 34);
  const need = 60 + S.world.lv * 40;
  c.fillStyle = "rgba(255,255,255,.2)"; U.rr(c, x + 10, y + 45, bw, 9, 4); c.fill(); c.fillStyle = "#ffd23f"; U.rr(c, x + 10, y + 45, Math.max(4, bw * S.world.exp / need), 9, 4); c.fill();
  c.fillStyle = "#3b2f63"; c.font = "9px Jua"; c.fillText("EXP", x + 13, y + 50);
  // 미니맵
  const mw = 150, ms = mw / M.w, mh = M.h * ms * 0.7, my = y + 70;
  c.fillStyle = "rgba(20,16,40,.45)"; U.rr(c, x, my, mw + 20, mh + 12, 10); c.fill();
  const mx = x + 10, oy = my + 6 - 300 * ms * 0.7;
  const MY = v => oy + v * ms * 0.7;
  c.fillStyle = "rgba(255,255,255,.55)"; M.plats.forEach(([px, py, pw]) => c.fillRect(mx + px * ms, MY(py), Math.max(2, pw * ms), 2)); c.fillRect(mx, MY(GYM), mw, 2);
  M.npcs.forEach(([id, nx, ny]) => { const mk = marker(id); c.fillStyle = mk === "!" || mk === "?" ? "#ffd23f" : mk === "v" ? "#4cc9f0" : "#aaa"; c.beginPath(); c.arc(mx + nx * ms, MY(ny) - 3, mk ? 3.2 : 2, 0, 7); c.fill(); });
  c.fillStyle = "#ff5c7a"; c.beginPath(); c.arc(mx + P.x * ms, MY(P.y) - 3, 3.5, 0, 7); c.fill();
  // 퀘스트 알림
  const qs = questsOf(), act = qs.filter(q => qstate(q.id) === 1 || qstate(q.id) === 2), nx = qs.find(available);
  const lines = act.length ? act.map(q => [q.title, goalText(q)]) : nx ? [["다음 퀘스트", `${NPCS[nx.giver].name}에게 말 걸기 (!)`]] : Q.clear ? [["탐험 완료", "다른 주 맵도 가 봐요"]] : [];
  if (lines.length) {
    const mw2 = s => { c.font = '13px "Gowun Dodum"'; return c.measureText(s).width; }; c.font = "13px Jua"; const qw = Math.min(280, Math.max(...lines.map(l => Math.max(c.measureText(l[0]).width, mw2(l[1])))) + 26);
    const qx = W - qw - 62, qh = lines.length * 40 + 8;
    c.fillStyle = "rgba(20,16,40,.6)"; U.rr(c, qx, 10, qw, qh, 10); c.fill();
    lines.forEach(([a, b], i) => { c.fillStyle = "#ffd23f"; c.font = "13px Jua"; c.fillText(a, qx + 10, 26 + i * 40); c.fillStyle = "#fff"; c.font = '13px "Gowun Dodum"'; c.fillText(b, qx + 10, 43 + i * 40); });
  }
  c.textBaseline = "alphabetic";
}

// ---------- 루프 ----------
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (mode === "play" && M) update(dt);
  else if (M && mode !== "menu") { /* 멈춤 */ }
  draw();
  requestAnimationFrame(loop);
}
const qw = new URLSearchParams(location.search).get("w");
(document.fonts ? document.fonts.load("20px Jua") : Promise.resolve()).finally(() => {
  pads(false);
  load(D.weeks[U.currentWeek() - 1]);
  if (qw && D.weeks[+qw - 1]) intro(D.weeks[+qw - 1]); else menu();
  last = performance.now(); requestAnimationFrame(loop);
});
window.__world = { sim(sec, cb) { for (let i = 0; i < sec * 60 && mode === "play"; i++) { if (cb) cb(); update(1 / 60); } draw(); }, setMode(m) { mode = m; }, get P() { return P; }, get Q() { return Q; }, get mode() { return mode; }, talk, keys, load, intro, get mobs() { return mobs; }, get items() { return items; } };
})();
