// ===== 언쉐이커블 RPG 엔진 (움직임, 싸움, 퀘스트, 그리기) =====
window.GM = (() => {
"use strict";
const R = window.RPG, A = window.AU, V = window.AV, G = R.G;
const $ = id => document.getElementById(id);
let KEY = "unshakable-rpg-v1", SRV = "";
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1));
const UI = () => window.UI;

// ---------- 저장 ----------
let S = null;
function fresh() {
  return { v: 1, name: "", cls: "", look: {}, lv: 1, exp: 0, hp: 1, fp: 1, coin: 30, inv: {}, eq: {}, node: "camp", zone: 0, x: 0,
    cp: { node: "camp", zone: 0, x: 300 }, clear: {}, q: {}, qp: {}, choices: {}, opt: { music: true, sfx: true }, seen: false, play: 0, made: Date.now() };
}
function load() { try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.cls) { if (s.eq && s.eq.acc === "sandals" && !s.eq.feet) { s.eq.feet = "sandals"; delete s.eq.acc; } return Object.assign(fresh(), s); } } catch (e) {} return null; }
function save() { if (!S || !S.cls) return; if (node && node.arena) return; if (P && Z) { S.x = Math.round(P.x); } try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
let SLOT = 1;
function setServer(id, slot) { SRV = id || ""; SLOT = slot === 2 ? 2 : 1; KEY = "unshakable-rpg-v1" + (SRV ? "@" + SRV : "") + (SLOT === 2 ? "#2" : ""); try { localStorage.setItem("unshakable-server", SRV); } catch (e) {} }
function wipe() { try { localStorage.removeItem(KEY); } catch (e) {} S = null; }

// ---------- 능력치 ----------
const CLS = () => R.CLASSES.find(c => c.id === S.cls) || R.CLASSES[5];
const need = lv => Math.round(30 * Math.pow(lv, 1.6) + 20);
let SS = null;
function calc() {
  const c = CLS(), L = S.lv - 1, e = Object.values(S.eq).filter(Boolean).map(id => R.ITEMS[id]).filter(Boolean);
  const sum = k => e.reduce((a, i) => a + (i[k] || 0), 0);
  let atk = c.base.atk + c.grow.atk * L + sum("atk"), def = c.base.def + c.grow.def * L + sum("def");
  if (c.id === "sword") atk *= 1.1; if (c.id === "judge") { atk *= 1.05; def *= 1.05; }
  const w = R.ITEMS[S.eq.weapon];
  return { hp: Math.round(c.base.hp + c.grow.hp * L), fp: Math.round(c.base.fp + c.grow.fp * L + sum("fp") + (c.id === "prophet" ? 30 : 0)),
    atk: Math.round(atk), def: Math.round(def), spd: sum("spd"), crit: 0.1 + (c.id === "archer" ? 0.1 : 0), coin: 1 + sum("coin") + (c.id === "royal" ? 0.2 : 0),
    exp: 1 + sum("exp") + (c.id === "common" ? 0.15 : 0), disc: c.id === "noble" ? 0.1 : 0, fpr: 1 + sum("fpr") + (c.id === "elder" ? 1 : 0), food: c.id === "priest" ? 1.5 : 1,
    wt: w ? w.wt : "melee", reach: c.id === "spear" ? 1.2 : 1 };
}
function recalc() { SS = calc(); S.hp = Math.min(S.hp, SS.hp); S.fp = Math.min(S.fp, SS.fp); }
const fb = () => 0.2 * clamp(S.fp / SS.fp, 0, 1); // 신앙심 보너스(최대 20%)

// ---------- 그림 ----------
const IM = {};
function img(n) { if (!IM[n]) { const i = new Image(); i.src = `img/${n}.${/^(bg|map)/.test(n) ? "jpg" : "png"}`; IM[n] = i; } return IM[n]; }
const ok = i => i && i.complete && i.naturalWidth > 0;
function spr(c, n, x, yb, h, o = {}) {
  const i = img(n); if (!ok(i)) return 0; const w = i.naturalWidth * h / i.naturalHeight;
  c.save(); c.translate(x, yb); if (o.flip) c.scale(-1, 1); if (o.rot) c.rotate(o.rot); if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.sy) c.scale(1 / o.sy, o.sy);
  c.drawImage(i, -w / 2, o.center ? -h / 2 : -h, w, h);
  if (o.flash) { c.globalCompositeOperation = "lighter"; c.globalAlpha *= o.flash; c.drawImage(i, -w / 2, o.center ? -h / 2 : -h, w, h); }
  c.restore(); return w;
}

// ---------- 화면 ----------
let cv, c, K = 1, VW = 800, VH = 460, dpr = 1;
function resize() {
  const pt = innerHeight > innerWidth;
  document.body.classList.toggle("pt", pt); document.body.classList.toggle("ls", !pt);
  if (!cv) return;
  dpr = Math.min(2, devicePixelRatio || 1);
  const r = $("stage").getBoundingClientRect(); const w = Math.max(100, r.width), h = Math.max(100, r.height);
  K = Math.min(h / 440, w / (w < h ? 430 : 500)) * (window.VIEWZ || 1); VW = w / K; VH = h / K;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
}

// ---------- 입력 ----------
const keys = {};
const KMAP = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
  Space: "jump", KeyX: "jump", KeyK: "jump", KeyZ: "atk", KeyJ: "atk", KeyC: "skill", KeyL: "skill", KeyF: "skill2", KeyR: "skill2", KeyV: "act", KeyE: "act", Enter: "act" };
function press(k, on) {
  if (on && !keys[k]) {
    keys[k] = true;
    if (mode !== "play") return;
    if (k === "jump") jump(); if (k === "atk") attack(); if (k === "skill") skill(); if (k === "skill2") skill(2); if (k === "act") act(); if (k === "up") tryPortal();
  } else if (!on) keys[k] = false;
}

// ---------- 상태 ----------
let mode = "off", node = null, zi = 0, Z = null, T = 0, hitstop = 0, flashW = 0, saveT = 0;
let P = null, mobs = [], shots = [], drops = [], parts = [], nums = [], amb = [], npcs = [], objs = [], plats = [], ropes = [], spawners = [];
let cam = { x: 0, y: 0, sh: 0 }, chariot = null, ark = null, boss = null, hands = 1, handCd = 0, mannaT = 0, bolt = 0;
function newP() { return { x: 150, y: G, vx: 0, vy: 0, kb: 0, dir: 1, ground: true, climb: null, drop: 0, inv: 0, atkT: 0, atkDur: 0.3, atkCd: 0, hit: null, skCd: 0, pray: false, poison: 0, brave: 0, guard: 0, hot: 0, dash: 0, portalCd: 0, step: 0, t: 0, dead: false }; }

// ---------- 지역 들어가기 ----------
const NODE = id => R.NODES.find(n => n.id === id);
const nq = () => (node && node.quests) || [];
const qs = id => S.q[id] || 0;
function curQ() { return nq().find(q => qs(q.id) < 3); }
// 내 진도로 열린 곳
function ownUnlocked(id) {
  const i = R.NODES.findIndex(n => n.id === id), n = R.NODES[i];
  if (!n || n.kind === "locked") return false; if (i === 0) return true;
  if (n.minLv && !S.admin && S.lv < n.minLv) return false; // 왕국: Lv.40 이상
  return !!S.clear[R.NODES[i - 1].id];
}
// 내가 갈 수 있는 가장 먼 곳 (번호)
function reach() { let p = 0; R.NODES.forEach((n, i) => { if (ownUnlocked(n.id)) p = i; }); return p; }
// 연합 중이면 가장 늦은 친구의 진도까지만 열려요 (함께하는 재미)
function unlocked(id) {
  if (!ownUnlocked(id)) return false;
  const cap = window.NET && NET.partyCap ? NET.partyCap() : null;
  if (cap == null) return true;
  return R.NODES.findIndex(n => n.id === id) <= cap;
}
function enter(id, zone = 0, x = null, opt = {}) {
  node = id && typeof id === "object" ? id : (NODE(id) || R.NODES[0]); zi = clamp(zone, 0, node.zones.length - 1); Z = node.zones[zi];
  if (!node.arena) { S.node = node.id; S.zone = zi; }
  if (!P) P = newP();
  Object.assign(P, { vx: 0, vy: 0, kb: 0, climb: null, atkT: 0, pray: false, dash: 0, dead: false, inv: 1, portalCd: 0.6 });
  P.x = x != null ? x : (Z.spawn || 150); P.y = G;
  plats = (Z.plats || []).slice(); if (Z.hill) plats.push([Z.hill.x, Z.hill.y, Z.hill.w]);
  // 시작 위치가 높은 발판 위면 그 위에
  if (Z.spawn && x == null) { const pl = plats.find(([px, py, pw]) => P.x > px && P.x < px + pw && py < G); if (pl) P.y = pl[1]; }
  ropes = Z.ropes || [];
  npcs = (Z.npcs || []).map(([id, x, y]) => ({ id, x, y, t: Math.random() * 6 }));
  objs = (Z.objs || []).map(([id, x, y]) => ({ id, x, y, t: 0 }));
  mobs = []; shots = []; drops = []; parts = []; nums = []; boss = null; chariot = null; hands = 1; try { UI().boss(null); } catch (e) {}
  spawners = (Z.mobs || []).map(([k, lv, x1, x2, n]) => ({ k, lv, x1, x2, n, cd: 0 }));
  spawners.forEach(sp => { for (let i = 0; i < sp.n; i++) spawnMob(sp, true); });
  (Z.coins || []).forEach(([x, y]) => drops.push({ k: "coin", x, y, v: 3, fixed: 1, t: Math.random() * 6 }));
  if (Z.items) Object.entries(Z.items).forEach(([k, arr]) => arr.forEach(([x, y]) => drops.push({ k, x, y, fixed: 1, t: Math.random() * 6 })));
  const well = !node.arena && npcs.find(n => n.id === "well"); if (well) S.cp = { node: node.id, zone: zi, x: well.x + 60 };
  setupArk();
  initAmb();
  recalc();
  cam.x = clamp(P.x - VW * 0.42, 0, Math.max(0, Z.w - VW)); cam.y = camY(true);
  mode = "play";
  if (A) { A.play(A.has && A.has(node.id) ? node.id : (node.song || "desert")); }
  if (!opt.quiet) UI().place(Z.name, node.zones.length > 1 ? `${node.name} ${zi + 1}/${node.zones.length}` : (R.CH.find(ch => ch.id === node.ch) || {}).name || "");
  if (node.party && !opt.quiet && (Z.mobs || []).length) setTimeout(() => { if (soloK()) toast("이 지역의 적은 아주 강해요! 혼자서는 이길 수 없어요. 연합 친구와 함께 오세요."); }, 1800);
  UI().quest(); UI().hud(); save();
}
function travel(id) { if (!unlocked(id)) return false; const n = NODE(id); enter(id, 0, null); return true; }

// ---------- 몬스터 ----------
function mkMob(k, lv, x, y) {
  const d = R.MOBS[k], L = lv - 1;
  // 연합 인원이 많을수록 몹이 강해져요 (같은 지역 연합원 1명당 체력 +45%, 공격 +10%)
  const pn = window.NET && NET.mobScale ? NET.mobScale() : 1, hpX = 1 + 0.45 * (pn - 1), atX = 1 + 0.1 * (pn - 1);
  const hp = Math.round((d.fixed ? d.hp : d.hp * (1 + 0.25 * L) * 1.5) * hpX);
  const m = { id: Math.random().toString(36).slice(2, 8), k, d, lv, x, y: y != null ? y : G, vx: 0, vy: 0, hp, max: hp, atk: (d.fixed ? d.atk : d.atk * (1 + 0.2 * L) * 1.25) * atX, df: d.def + lv * 0.6, dir: Math.random() < 0.5 ? -1 : 1,
    t: Math.random() * 9, h: d.h, w: d.h * 0.9, flash: 0, stun: 0, kbv: 0, hitCd: 0, act: 0, actT: 0, dead: false, fade: 0, by: 0, cd: rnd(1, 3), ground: true };
  if (d.move === "fly") { m.by = G - (d.swoop ? rnd(170, 230) : rnd(30, 100)); m.y = m.by; }
  if (k === "grumble") { m.by = G - 60 - rnd(0, 160); m.y = m.by; }
  return m;
}
function spawnMob(sp, init) {
  let x = rnd(sp.x1, sp.x2);
  if (!init && P && Math.abs(x - P.x) < 320) x = P.x < (sp.x1 + sp.x2) / 2 ? sp.x2 - rnd(0, 120) : sp.x1 + rnd(0, 120);
  if (!init && P && Math.abs(x - P.x) < 260) return false;
  const m = mkMob(sp.k, sp.lv, x); m.x1 = sp.x1; m.x2 = sp.x2; m.sp = sp; m.spawnA = init ? 1 : 0; mobs.push(m); return true;
}
const NETR = () => window.NET ? NET.role() : "solo";
function upMobs(dt) {
  if (node && node.arena && window.NET) pvpSync(NET.enemies());
  const guest = NETR() === "guest";
  if (!guest) spawners.forEach(sp => {
    const alive = mobs.filter(m => m.sp === sp && !m.dead).length;
    if (alive < sp.n) { sp.cd -= dt; if (sp.cd <= 0) { if (spawnMob(sp)) sp.cd = R.MOBS[sp.k].mid ? 45 : 6; else sp.cd = 1; } }
  });
  const oth = window.NET && NET.joined ? NET.others() : [];
  for (const m of mobs) {
    if (m.net) { upNetMob(m, dt); continue; }
    if (m.pvp) continue;
    m.t += dt; m.flash -= dt; m.hitCd -= dt; m.spawnA = Math.min(1, (m.spawnA || 0) + dt * 2);
    if (m.dead) { m.fade += dt; if (m.d.flee) { m.x += m.dir * 260 * dt; } continue; }
    if (m.horn > 0) { m.horn -= dt; continue; }
    let TG = P.dead ? null : P; for (const o of oth) if (!TG || Math.abs(o.x - m.x) < Math.abs(TG.x - m.x)) TG = o; if (!TG) TG = P;
    const d = m.d, dx = TG.x - m.x, adx = Math.abs(dx), near = adx < 380 && Math.abs(TG.y - m.y) < 220 && (TG !== P || !P.dead);
    if (m.stun > 0) { m.stun -= dt; m.x += m.kbv * dt; m.kbv *= 0.88; if (d.move === "fly") m.y += (m.by - m.y) * dt * 2; else gravMob(m, dt); clampMob(m); continue; }
    if (m === boss) { upBoss(m, dt, dx); continue; }
    if (d.move === "walk") {
      let sp = d.spd;
      if (d.ranged) {
        if (near) { m.dir = Math.sign(dx) || 1; const want = adx < 260 ? -m.dir : adx > 440 ? m.dir : 0; m.vx = want * sp; m.cd -= dt;
          if (m.cd <= 0) { m.cd = 2.2; m.act = 0.35; shots.push({ k: "earrow", x: m.x + m.dir * 40, y: m.y - m.h * 0.6, vx: m.dir * 520, vy: -30, g: 120, life: 2, dmg: m.atk, foe: 1 }); A && A.sfx("arrow"); } }
        else patrol(m, sp * 0.5);
      } else if (near && m.k !== "tumble") {
        m.dir = Math.sign(dx) || 1; m.vx = m.dir * sp;
        if (d.lunge && m.ground) { m.cd -= dt; if (m.cd <= 0 && adx < 230) { m.cd = 2.4; m.vy = -560; m.vx = m.dir * 420; m.ground = false; m.lunge = 0.6; } }
      } else if (m.k === "tumble") { if (!m.vx) m.vx = -sp; m.dir = Math.sign(m.vx); if (m.x < m.x1 + 10) m.vx = sp; if (m.x > m.x2 - 10) m.vx = -sp; }
      else patrol(m, sp * 0.45);
      if (m.lunge > 0) m.lunge -= dt; else if (!m.ground) {} 
      m.x += (m.lunge > 0 ? m.vx : m.vx) * dt; gravMob(m, dt);
    } else if (d.move === "fly") {
      if (d.swoop && near && m.cd <= 0 && !m.sw) { m.sw = { t: 0, tx: TG.x, ty: TG.y - 40 }; m.cd = 3.2; }
      m.cd -= dt;
      if (m.sw) { m.sw.t += dt; const k = m.sw.t; if (k < 0.5) { m.x += (m.sw.tx - m.x) * dt * 3; m.y += (m.sw.ty - m.y) * dt * 3.2; } else { m.y += (m.by - m.y) * dt * 2.5; if (k > 1.4) m.sw = null; } m.dir = Math.sign(m.sw ? m.sw.tx - m.x : dx) || m.dir; }
      else {
        if (near && m.k !== "grumble") { m.dir = Math.sign(dx) || 1; m.x += m.dir * d.spd * 0.6 * dt; }
        else patrol(m, d.spd * 0.5), m.x += m.vx * dt;
        m.y = m.by + Math.sin(m.t * (m.k === "locust" ? 5 : 1.6)) * (m.k === "locust" ? 24 : 14);
        if (m.k === "locust") m.x += Math.sin(m.t * 3.7) * 40 * dt;
      }
    }
    clampMob(m);
    // 몸에 닿으면 피해
    if (!P.dead && m.hitCd <= 0 && m.k !== "grumble" && touching(m)) { m.hitCd = 0.9; hurtP(m.atk * (d.kb ? 1.1 : 1), m.x, { kb: d.kb ? 2 : 1, poison: d.poison }); }
    if (m.k === "grumble" && !P.dead && m.hitCd <= 0 && touching(m)) { m.hitCd = 1.4; hurtP(m.atk, m.x, { kb: 0.6 }); }
  }
  mobs = mobs.filter(m => !(m.dead && m.fade > 1.3));
}
function upNetMob(m, dt) {
  m.t += dt; m.flash -= dt; m.hitCd -= dt; m.spawnA = Math.min(1, (m.spawnA || 0) + dt * 2);
  if (m.dead) { m.fade += dt; return; }
  const k = Math.min(1, dt * 10); m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; if (m.stun > 0) m.stun -= dt;
  if (P.dead || m.k === "grumble") return;
  if (m.hitCd <= 0 && touching(m)) { m.hitCd = 0.9; hurtP(m.atk * (m.boss ? (m.st === 3 ? 1.2 : 0.6) * bossMul() : m.d.kb ? 1.1 : 1) * (m.rage ? 1.8 : 1), m.x, { kb: m.boss ? 2 : m.d.kb ? 2 : 1, poison: m.d.poison }); }
  if (m.boss && m.st === 2) { if (!m.gHit && Math.abs(P.x - (m.x + m.dir * 90)) < 120 && P.y > m.y - 200) { m.gHit = 1; hurtP(m.atk * bossMul() * (m.rage ? 1.8 : 1), m.x, { kb: 2 }); } } else m.gHit = 0;
}
function patrol(m, sp) {
  if (!m.vx || Math.random() < 0.004) m.vx = (Math.random() < 0.5 ? -1 : 1) * sp;
  if (m.x < m.x1 + 10) m.vx = Math.abs(sp); if (m.x > m.x2 - 10) m.vx = -Math.abs(sp);
  m.vx = Math.sign(m.vx) * sp; m.dir = Math.sign(m.vx) || m.dir;
}
function gravMob(m, dt) { if (m.d.move === "fly" || m.k === "grumble") return; m.vy += 1900 * dt; m.y += m.vy * dt; if (m.y >= G) { m.y = G; m.vy = 0; m.ground = true; m.lunge = 0; } }
function clampMob(m) { const a = (m.x1 != null ? m.x1 - 200 : 40), b = (m.x2 != null ? m.x2 + 200 : Z.w - 40); m.x = clamp(m.x, Math.max(40, a), Math.min(Z.w - 40, b)); if (boss && m === boss) m.x = clamp(m.x, Z.boss.arena[0] + 60, Z.boss.arena[1] - 60); }
function touching(m) { return Math.abs(P.x - m.x) < m.w * 0.36 + 18 && P.y > m.y - m.h * 0.85 && P.y - 100 < m.y - 6; }

// ---------- 보스: 아말렉 대장 ----------
function upBoss(m, dt, dx) {
  const adx = Math.abs(dx); m.age = (m.age || 0) + dt;
  if (!m.rage && m.age > 90) { m.rage = 1; m.atk *= 1.8; m.d = Object.assign({}, m.d, { spd: m.d.spd * 1.3 }); toast(`${m.d.name}이(가) 크게 화를 낸다! 친구들과 힘을 모아요!`); quake(10); A && A.sfx("horn"); } m.cd -= dt; m.cd2 = (m.cd2 || 3) - dt; m.cd3 = (m.cd3 || 6) - dt;
  if (m.st === "wind") { m.actT -= dt; if (m.actT <= 0) { m.st = m.next; m.actT = m.next === "charge" ? 0.8 : 0.25; if (m.next === "swing") A && A.sfx("swing"); if (m.next === "charge") A && A.sfx("horn"); } return gravMob(m, dt); }
  if (m.st === "swing") { m.actT -= dt; if (!m.didHit && Math.abs(P.x - (m.x + m.dir * 90)) < 120 && P.y > m.y - 200) { m.didHit = true; hurtP(m.atk * bossMul(), m.x, { kb: 2 }); } if (m.actT <= 0) { m.st = "walk"; m.cd = 1.0; } return gravMob(m, dt); }
  if (m.st === "charge") { m.actT -= dt; m.x += m.dir * 560 * dt; if (Math.random() < 0.5) dust(m.x - m.dir * 40, G, 2); if (!m.didHit && touching(m)) { m.didHit = true; hurtP(m.atk * 1.2 * bossMul(), m.x, { kb: 2.4 }); } if (m.actT <= 0 || m.x <= Z.boss.arena[0] + 70 || m.x >= Z.boss.arena[1] - 70) { m.st = "walk"; m.cd = 1; } clampMob(m); return gravMob(m, dt); }
  if (m.st === "slam") { m.vy += 1900 * dt; m.y += m.vy * dt; m.x += m.dir * 160 * dt; if (m.y >= G) { m.y = G; m.vy = 0; m.st = "walk"; m.cd = 1.2; quake(10); A && A.sfx("quake");
      [-1, 1].forEach(s => shots.push({ k: "wave", x: m.x + s * 60, y: G, vx: s * 460, vy: 0, g: 0, life: 1.6, dmg: m.atk * 0.9, foe: 1 })); } clampMob(m); return; }
  // 걷기
  m.didHit = false; m.dir = Math.sign(dx) || 1;
  if (m.hp < m.max * 0.5 && !m.summoned) { m.summoned = true; toast(`${m.d.name}이(가) 부하들을 불렀다!`); for (let i = 0; i < 2; i++) { const r = mkMob(m.d.minion || "raider", m.d.minion ? m.lv : 9, Z.boss.arena[1] - 60 - i * 80); r.x1 = Z.boss.arena[0]; r.x2 = Z.boss.arena[1]; mobs.push(r); } }
  if (m.cd3 <= 0) { m.cd3 = rnd(6, 8.5); m.st = "slam"; m.vy = -980; m.y -= 2; telegraph(m); return; }
  if (m.cd2 <= 0 && adx > 200) { m.cd2 = rnd(3.5, 5.5); m.st = "wind"; m.next = "charge"; m.actT = 0.6; telegraph(m); return; }
  if (adx < 170 && m.cd <= 0) { m.st = "wind"; m.next = "swing"; m.actT = 0.55; telegraph(m); return; }
  m.x += m.dir * Math.max(120, m.d.spd) * (m.hp < m.max * 0.5 ? 1.3 : 1) * dt; clampMob(m); gravMob(m, dt);
  if (!P.dead && m.hitCd <= 0 && touching(m)) { m.hitCd = 1; hurtP(m.atk * 0.6 * bossMul(), m.x, { kb: 1.6 }); }
}
function telegraph(m) { m.warn = 0.5; }
// 왕국(연합 전용 지역)에서 같은 지역에 연합 친구가 없으면 true
function soloK() { return !!(node && node.party && !node.arena && !S.admin && !(window.NET && NET.mobScale && NET.mobScale() >= 2)); }
const bossMul = () => hands > 0.5 ? 0.75 : hands < 0.25 ? 1.4 : 1;
const handMul = () => !boss ? 1 : hands > 0.5 ? 1.4 : hands < 0.25 ? 0.6 : 1;
function startBoss() {
  const b = Z.boss; boss = mkMob(b.k, b.lv, b.x); boss.age = 0; boss.x1 = b.arena[0]; boss.x2 = b.arena[1]; boss.boss = 1; boss.st = "walk"; boss.cd = 2; mobs.push(boss);
  hands = 1; A && A.play("battle"); A && A.jingle("boss"); UI().banner(`${boss.d.name}`, Z.hill ? "혼자서는 이기기 어려워요. 친구들과 함께! · 모세의 손이 내려가면 [기도]" : "혼자서는 이기기 어려워요. 친구들과 함께 무찔러요!"); if (!Z.hill) hands = 0.4; UI().boss(boss, Z.hill ? hands : -1); quake(6);
}

// ---------- 플레이어 ----------
function jump() {
  if (P.dead || P.pray) return;
  if (P.climb) { P.climb = null; P.vy = -620; P.vx = (keys.left ? -1 : keys.right ? 1 : 0) * 300; A && A.sfx("jump"); return; }
  if (keys.down && P.ground && P.y < G - 1) { P.drop = 0.25; P.ground = false; P.y += 2; return; }
  if (P.ground) { P.vy = -900; P.ground = false; A && A.sfx("jump"); dust(P.x, P.y, 5); }
}
function hurtP(raw, fromX, o = {}) {
  if (P.dead || P.inv > 0 || P.dash > 0) return;
  if (soloK()) raw *= 2.5; // 왕국: 혼자면 훨씬 아프게
  if (P.guard > 0) { A && A.sfx("block"); spark(P.x, P.y - 60, "#bfe6ff", 8); P.inv = 0.4; return; }
  const def = SS.def * (1 + fb()) * (P.brave > 0 ? 1.3 : 1) * (P.buffD > 0 ? 1.35 : 1);
  let d = Math.max(1, Math.round(raw * 60 / (60 + def * 3) * rnd(0.9, 1.1)));
  S.hp -= d; P.inv = node && node.arena ? 0.35 : 1; P.hurtT = 0.35; P.pray = false; P.atkT = 0;
  const s = Math.sign(P.x - fromX) || -P.dir; P.kb = s * 340 * (o.kb || 1); P.vy = -380; P.ground = false; P.climb = null;
  nums.push({ x: P.x, y: P.y - 120, v: d, t: 0, col: "#ff5c6c" }); A && A.sfx("hurt"); quake(5);
  if (o.poison && Math.random() < o.poison) { P.poison = 6; toast("독에 걸렸다! 음식을 먹거나 기도로 버텨요."); }
  if (S.hp <= 0) die();
}
function heal(n, col = "#7dff9a") { const before = S.hp; S.hp = Math.min(SS.hp, S.hp + n); const g = Math.round(S.hp - before); if (g > 0) nums.push({ x: P.x, y: P.y - 130, v: "+" + g, t: 0, col }); spark(P.x, P.y - 60, col, 10); }
function gainFP(n) { S.fp = Math.min(SS.fp, S.fp + n); }
function die() {
  if (node && node.arena) { S.hp = 0; P.dead = true; mode = "dead"; P.pray = false; A && A.jingle("death"); toast("탈락! 우리 팀을 응원해요."); if (window.NET) NET.arenaDead(); return; }
  S.hp = 0; P.dead = true; mode = "dead"; P.pray = false; const lost = Math.round(S.exp); S.exp = 0;
  if (boss) { mobs = mobs.filter(m => m !== boss); boss = null; UI().boss(null); }
  A && A.stop(); A && A.jingle("death"); save();
  setTimeout(() => UI().dead(lost), 900);
}
function respawn() {
  recalc(); S.hp = SS.hp; S.fp = Math.max(S.fp, Math.round(SS.fp * 0.5)); if (P) { P.poison = 0; P.brave = P.guard = P.hot = 0; }
  const cp = S.cp && NODE(S.cp.node) ? S.cp : { node: "camp", zone: 0, x: 300 };
  enter(cp.node, cp.zone, cp.x);
}
function upP(dt) {
  P.t += dt; P.inv -= dt; P.hurtT = (P.hurtT || 0) - dt; P.drop -= dt; P.atkCd -= dt; P.skCd -= dt; P.portalCd -= dt;
  if (P.dead) { P.vy += 1900 * dt; P.y = Math.min(G, P.y + P.vy * dt); return; }
  if (P.brave > 0) P.brave -= dt; if (P.guard > 0) P.guard -= dt; if (P.buffA > 0) P.buffA -= dt; if (P.buffD > 0) P.buffD -= dt; if (P.buffS > 0) P.buffS -= dt;
  if (P.buffA > 0 && Math.random() < dt * 5) parts.push({ x: P.x + rnd(-24, 24), y: P.y - rnd(20, 110), vx: 0, vy: -60, life: 0.7, max: 0.7, col: "#ffb347", sz: 4, ty: "glow" });
  if (P.buffD > 0 && Math.random() < dt * 5) parts.push({ x: P.x + rnd(-24, 24), y: P.y - rnd(20, 110), vx: 0, vy: -60, life: 0.7, max: 0.7, col: "#9fd8ff", sz: 4, ty: "glow" });
  if (P.hot > 0) { P.hot -= dt; S.hp = Math.min(SS.hp, S.hp + SS.hp * 0.4 / 6 * dt); if (Math.random() < dt * 8) parts.push({ x: P.x + rnd(-24, 24), y: P.y - rnd(20, 90), vx: 0, vy: -50, life: 0.8, max: 0.8, col: "#9dffb0", sz: 5, ty: "plus" }); }
  if (P.poison > 0) { P.poison -= dt; S.hp = Math.max(1, S.hp - SS.hp * 0.02 * dt); if (Math.random() < dt * 4) parts.push({ x: P.x + rnd(-14, 14), y: P.y - 70, vx: 0, vy: -40, life: 0.8, max: 0.8, col: "#7dff86", sz: 4 }); }
  // 평소 신앙심 조금씩
  gainFP(0.4 * SS.fpr * dt);
  // 기도
  if (P.pray) {
    if (!keys.act || keys.left || keys.right || !P.ground) P.pray = false;
    else { gainFP(11 * SS.fpr * dt); if (Math.random() < dt * 14) parts.push({ x: P.x + rnd(-40, 40), y: P.y - rnd(0, 30), vx: 0, vy: -rnd(60, 120), life: 1.2, max: 1.2, col: "#ffe9a0", sz: rnd(3, 6), ty: "glow" }); }
  }
  if (P.dash > 0) {
    P.dash -= dt; P.x += P.dir * 1100 * dt; P.vy = 0;
    mobs.forEach(m => { if (!m.dead && !P.dhit.has(m) && Math.abs(m.x - P.x) < 70 && m.y - m.h < P.y && m.y > P.y - 120) { P.dhit.add(m); dmgMob(m, 2.0, { dir: P.dir, kb: 1.5 }); } });
    P.x = clamp(P.x, 40, Z.w - 40); if (Math.random() < 0.7) parts.push({ x: P.x - P.dir * 30, y: P.y - rnd(20, 90), vx: -P.dir * 200, vy: 0, life: 0.3, max: 0.3, col: "#fff", sz: 3 });
    arena(); return;
  }
  const sp = 300 * (1 + SS.spd) * (P.buffS > 0 ? 1.3 : 1);
  const rope = ropes.find(([rx, y1, y2]) => Math.abs(P.x - rx) < 22 && P.y > y1 - 2 && P.y - 30 < y2);
  if (!P.climb && rope && !P.pray) {
    if (keys.up && P.y > rope[1] + 4) P.climb = rope;
    else if (keys.down && Math.abs(P.y - rope[1]) < 3 && P.ground) { P.climb = rope; P.y = rope[1] + 8; }
  }
  if (P.climb) {
    const [rx, y1, y2] = P.climb; P.x = rx; P.vx = 0; P.vy = 0; P.ground = false; P.kb = 0;
    if (keys.up) P.y -= 230 * dt; if (keys.down) P.y += 230 * dt;
    if (P.y <= y1) { P.y = y1; P.climb = null; P.ground = true; } else if (P.y >= y2) { P.y = y2; P.climb = null; }
    return;
  }
  let ax = 0; if (!P.pray) { if (keys.left) ax -= 1; if (keys.right) ax += 1; }
  if (ax && P.atkT <= 0) P.dir = ax;
  const slow = P.atkT > 0 && P.ground ? 0.35 : 1;
  P.vx += (ax * sp * slow - P.vx) * Math.min(1, dt * (P.ground ? 14 : 6));
  P.kb *= Math.pow(0.02, dt);
  P.vy += 1900 * dt; if (P.vy > 1000) P.vy = 1000;
  const py = P.y; P.x += (P.vx + P.kb) * dt; P.y += P.vy * dt;
  P.x = clamp(P.x, 30, Z.w - 30); arena();
  const was = P.ground; P.ground = false;
  if (P.y >= G) { P.y = G; P.vy = 0; P.ground = true; }
  else if (P.vy >= 0 && P.drop <= 0) { for (const [x, y, w] of plats) if (P.x > x - 6 && P.x < x + w + 6 && py <= y + 1 && P.y >= y) { P.y = y; P.vy = 0; P.ground = true; break; } }
  if (P.ground && !was) dust(P.x, P.y, 4);
  if (P.ground && Math.abs(P.vx) > 60) { P.step += dt; if (P.step > 0.28) { P.step = 0; A && A.sfx("step"); } }
  // 공격 진행
  if (P.atkT > 0) {
    P.atkT += dt; const k = P.atkT / P.atkDur;
    if (!P.hit && k > 0.3) { P.hit = true; meleeHit(); }
    if (k >= 1) { P.atkT = 0; if (keys.atk) attack(); }
  }
  // 줍기
  for (const d of drops) {
    if (d.got) continue;
    const dx = P.x - d.x, dy = (P.y - 50) - d.y, dist = Math.hypot(dx, dy);
    if (d.k === "coin" && dist < 150 && !d.fixed) { d.x += dx * dt * 6; d.y += dy * dt * 6; }
    if (dist < 56) pick(d);
  }
  drops = drops.filter(d => !d.got);
}
function arena() { if (boss && !boss.dead) P.x = clamp(P.x, Z.boss.arena[0] + 20, Z.boss.arena[1] - 20); }
function pick(d) {
  d.got = true;
  if (d.k === "coin") { const v = Math.max(1, Math.round(d.v * SS.coin)); S.coin += v; A && A.sfx("coin"); nums.push({ x: d.x, y: d.y - 20, v: "+" + v, t: 0, col: "#ffd23f", sm: 1 }); }
  else if (d.k === "manna") { A && A.sfx("word"); gainFP(14); heal(10, "#fff6c4"); spark(d.x, d.y, "#fff", 10); progress("collect", "manna"); }
  else if (d.k === "scroll") { A && A.sfx("word"); spark(d.x, d.y, "#ffe27a", 14); progress("collect", "scroll"); }
  else if (R.ITEMS[d.k]) { S.inv[d.k] = (S.inv[d.k] || 0) + 1; A && A.sfx("pop"); toast(`${R.ITEMS[d.k].name}을(를) 주웠다!`); }
  UI().hud();
}

// ---------- 공격 ----------
const WCD = { melee: 0.36, spear: 0.46, bow: 0.5, sling: 0.54, magic: 0.6 };
function attack() {
  if (P.dead || P.atkCd > 0 || P.pray || P.climb || P.dash > 0) return;
  const wt = SS.wt; P.atkCd = WCD[wt]; P.atkDur = WCD[wt] * 0.85; P.atkT = 0.0001; P.hit = false; P.wt = wt;
  const hx = P.x + P.dir * 40, hy = P.y - 70;
  if (wt === "melee") A && A.sfx("swing");
  if (wt === "spear") A && A.sfx("stab");
  if (wt === "bow") { shots.push({ k: "arrow", x: hx, y: hy, vx: P.dir * 950, vy: -20, g: 60, life: 0.8, mult: 0.95, dir: P.dir }); A && A.sfx("arrow"); P.hit = true; }
  if (wt === "sling") { shots.push({ k: "stone", x: hx, y: hy - 20, vx: P.dir * 760, vy: -260, g: 1100, life: 1.2, mult: 0.9, dir: P.dir }); A && A.sfx("swing"); P.hit = true; }
  if (wt === "magic") { shots.push({ k: "orb", x: hx, y: hy, vx: P.dir * 540, vy: 0, g: 0, life: 1.2, mult: 1.15, dir: P.dir, home: 1 }); A && A.sfx("magic"); P.hit = true; }
}
function meleeHit() {
  const wt = P.wt; if (wt !== "melee" && wt !== "spear") return;
  const reach = wt === "spear" ? 150 * SS.reach : 105, y1 = P.y - 150, y2 = P.y + 10;
  parts.push({ ty: "arc", x: P.x + P.dir * 20, y: P.y - 62, dir: P.dir, life: 0.18, max: 0.18, r: reach * (wt === "spear" ? 0.9 : 0.75), sp: wt === "spear" });
  let any = false;
  for (const m of mobs) {
    if (m.dead) continue; const dx = (m.x - P.x) * P.dir;
    if (dx > -30 && dx < reach + m.w * 0.3 && m.y > y1 && m.y - m.h < y2) { dmgMob(m, wt === "spear" ? 1.1 : 1, { dir: P.dir }); any = true; }
  }
  if (!any) hitObjs(P.x + P.dir * 60);
}
function dmgMob(m, mult, o = {}) {
  if (m.dead) return;
  if (m.pvp) { if (m.pcd > T) return; m.pcd = T + 0.12; let d = SS.atk * mult * (1 + fb()) * (P.brave > 0 ? 1.3 : 1) * (P.buffA > 0 ? 1.3 : 1) * rnd(0.9, 1.1) * 50 / 66; const crit = Math.random() < SS.crit; if (crit) d *= 1.6; d = Math.max(1, Math.round(d));
    nums.push({ x: m.x + rnd(-10, 10), y: m.y - 150, v: d, t: 0, col: crit ? "#ffd23f" : "#fff", crit }); spark(m.x, m.y - 70, "#fff", 8); A && A.sfx(crit ? "crit" : "hit"); quake(2); if (window.NET) NET.pvpHit(m.pvp, d, P.x); return; }
  if (m.d.prayOnly && !o.pray) { if (!m.tip || T - m.tip > 1.5) { m.tip = T; nums.push({ x: m.x, y: m.y - m.h - 10, v: "기도로!", t: 0, col: "#ffe27a", sm: 1 }); } return; }
  let d = SS.atk * mult * (1 + fb()) * (P.brave > 0 ? 1.3 : 1) * (P.buffA > 0 ? 1.3 : 1) * rnd(0.9, 1.1) * (m === boss ? handMul() : 1);
  d *= 50 / (50 + m.df * 2);
  if (soloK()) { d *= 0.2; if (!m.tipS || T - m.tipS > 2.5) { m.tipS = T; nums.push({ x: m.x, y: m.y - m.h - 40, v: "혼자서는 역부족! 연합 친구와 함께", t: 0, col: "#ffb3b3", sm: 1 }); } }
  const crit = !o.pray && Math.random() < SS.crit; if (crit) d *= 1.6;
  d = Math.max(1, Math.round(d)); if (o.pray) d = m.hp;
  m.hp -= d; m.flash = 0.14; m.stun = Math.max(m.stun, m === boss ? 0.04 : 0.28); m.kbv = (o.dir || 1) * (m === boss ? 40 : 300) * (o.kb || 1);
  if (m.d.move !== "fly" && m !== boss && (o.kb || 1) > 1.2) { m.vy = -300; m.ground = false; }
  nums.push({ x: m.x + rnd(-10, 10), y: m.y - m.h - 6, v: d, t: 0, col: crit ? "#ffd23f" : "#fff", crit });
  spark(m.x - (o.dir || 1) * 10, m.y - m.h * 0.5, crit ? "#ffd23f" : "#fff", crit ? 14 : 7);
  hitstop = crit ? 0.07 : 0.035; quake(crit ? 7 : 2.5); A && A.sfx(crit ? "crit" : "hit");
  m.hitBy = 1; if (m.net && window.NET) NET.hit(m.id, d, o.dir || 1);
  if (m.hp <= 0) kill(m);
}
let bossDownAt = 0;
function kill(m, silent) {
  if (m === boss || m.boss) bossDownAt = Date.now();
  if (silent && (m === boss || m.boss) && Z.boss && P.x > Z.boss.arena[0] - 120 && !P.dead) silent = false;
  m.dead = true; m.fade = 0; m.dir = Math.sign(m.x - P.x) || 1;
  const d = m.d;
  // 연합게임: 경험치를 같은 지역 연합원과 N분의 1로 나누고 30% 더 줘요
  const xpBase = Math.round(d.exp * (1 + 0.3 * (m.lv - 1)));
  const xpShare = m.k !== "grumble" && window.NET && NET.partyShare ? NET.partyShare(xpBase, !!m.net) : null;
  if (xpShare) gainExp(xpShare, true);
  if (silent) { for (let i = 0; i < 10; i++) parts.push({ x: m.x, y: m.y - m.h * 0.4, vx: rnd(-160, 160), vy: rnd(-260, -40), g: 500, life: 0.7, max: 0.7, col: "#f3e2c0", sz: rnd(4, 9) }); if (m === boss) { boss = null; UI().boss(null); setTimeout(() => { A && A.play(A.has && A.has(node.id) ? node.id : node.song); }, 1500); } return; }
  if (m.k === "grumble") { for (let i = 0; i < 16; i++) parts.push({ x: m.x, y: m.y - 40, vx: rnd(-120, 120), vy: rnd(-200, -40), life: 1, max: 1, col: "#fff3b0", sz: rnd(3, 7), ty: "glow" }); toast("원망이 기도로 바뀌었다!"); }
  else if (!d.flee) { for (let i = 0; i < 12; i++) parts.push({ x: m.x, y: m.y - m.h * 0.4, vx: rnd(-160, 160), vy: rnd(-260, -40), g: 500, life: 0.7, max: 0.7, col: "#f3e2c0", sz: rnd(4, 9) }); A && A.sfx("die"); }
  else { nums.push({ x: m.x, y: m.y - m.h - 30, v: "도망쳤다!", t: 0, col: "#ffd0a0", sm: 1 }); A && A.sfx("die"); }
  if (xpShare == null) gainExp(xpBase);
  const n = ri(d.coin[0], d.coin[1]); const pieces = Math.min(5, Math.ceil(n / 4));
  for (let i = 0; i < pieces; i++) drops.push({ k: "coin", x: m.x, y: m.y - 40, vx: rnd(-160, 160), vy: rnd(-420, -220), v: Math.ceil(n / pieces), t: 0, phys: 1 });
  if (d.drop === "scroll") { const q = curQ(); if ((q && q.type === "collect" && q.item === "scroll" && qs(q.id) === 1) || Math.random() < 0.3) drops.push({ k: "scroll", x: m.x, y: m.y - 40, vx: 0, vy: -200, phys: 1, t: 0 }); }
  if (Math.random() < 0.07) drops.push({ k: Math.random() < 0.7 ? "bread" : "figs", x: m.x, y: m.y - 40, vx: rnd(-80, 80), vy: -300, phys: 1, t: 0 });
  if (m === boss) bossDown(m);
  progress("kill", m.k);
}
function bossDown(m) {
  boss = null; UI().boss(null); A && A.jingle("clear"); quake(12); flashW = 0.6;
  for (let i = 0; i < 6; i++) drops.push({ k: "coin", x: m.x, y: m.y - 80, vx: rnd(-300, 300), vy: rnd(-600, -300), v: 30, phys: 1, t: 0 });
  drops.push({ k: "pomegranate", x: m.x, y: m.y - 60, vx: 0, vy: -400, phys: 1, t: 0 });
  setTimeout(() => { A && A.play(A.has && A.has(node.id) ? node.id : node.song); }, 2500);
  UI().banner("승리!", "여호와 닛시 · 여호와는 나의 깃발");
  const q = nq().find(q => q.type === "boss" && qs(q.id) === 1); if (q) { setQ(q.id, 2); }
}
function hitObjs(x) {}
function gainExp(n, raw) {
  n = Math.round(n * SS.exp * (!raw && window.NET && NET.joined && NET.nearby() ? 1.1 : 1)); S.exp += n;
  nums.push({ x: P.x, y: P.y - 150, v: `+${n} EXP`, t: 0, col: "#ffe680", sm: 1 });
  let up = false;
  if (S.admin) { // 주빌리: 진짜 레벨(999)은 그대로, 보이는 레벨만 보통처럼 오름
    S.exp = 0; S.vlv = S.vlv || 1; S.vexp = (S.vexp || 0) + n;
    while (S.vexp >= need(S.vlv)) { S.vexp -= need(S.vlv); S.vlv++; up = true; }
  } else while (S.exp >= need(S.lv)) { S.exp -= need(S.lv); S.lv++; up = true; }
  if (up) {
    recalc(); S.hp = SS.hp; S.fp = SS.fp; A && A.jingle("level"); UI().banner(`LEVEL UP!`, `Lv.${showLv()} · 체력과 힘이 자랐다`);
    { const nl = showLv(), news = Object.values(R.ITEMS).filter(it => it.slot !== "food" && it.lv === nl); if (news.length) setTimeout(() => UI().toast(`이제 ${news.slice(0, 3).map(it => it.name).join(", ")}을(를) 입을 수 있어요!`), 2200); }
    for (let i = 0; i < 40; i++) parts.push({ x: P.x + rnd(-50, 50), y: P.y - rnd(0, 20), vx: rnd(-30, 30), vy: -rnd(200, 520), life: 1.3, max: 1.3, col: i % 2 ? "#fff6b0" : "#ffd23f", sz: rnd(3, 8), ty: "glow" });
    parts.push({ ty: "beam", x: P.x, y: P.y, life: 1.2, max: 1.2 });
    save();
  }
  UI().hud();
}

// ---------- 기술 ----------
function skill(n) {
  if (P.dead || P.pray || P.climb || P.skCd > 0) return;
  const sk = n === 2 ? CLS().skill2 : CLS().skill;
  if (!sk) return;
  if (n === 2 && S.lv < (sk.lv || 4)) { A && A.sfx("no"); toast(`'${sk.name}'은(는) Lv.${sk.lv || 4}에 배워요.`); return; }
  if (S.fp < sk.cost) { A && A.sfx("no"); toast(`신앙심이 부족해요 (${sk.cost} 필요). [기도]로 채워요!`); return; }
  S.fp -= sk.cost; P.skCd = 1.2; const d = P.dir;
  nums.push({ x: P.x, y: P.y - 150, v: sk.name, t: 0, col: "#d9c8ff", sm: 1 });
  switch (sk.k) {
    case "pillar": { const x = P.x + d * 170; parts.push({ ty: "pillar", x, y: G, life: 1, max: 1 }); A && A.sfx("fire"); quake(6);
      [0, 0.3, 0.6].forEach(t => setTimeout(() => mobs.forEach(m => { if (!m.dead && Math.abs(m.x - x) < 110) dmgMob(m, 1.3, { dir: d }); }), t * 1000)); break; }
    case "incense": { const nn = window.NET ? NET.support("heal", 0.3) : 0; if (nn) toast(`친구 ${nn}명도 함께 회복했어요!`); }
      heal(SS.hp * 0.35); P.poison = 0; A && A.sfx("heal"); for (let i = 0; i < 24; i++) parts.push({ x: P.x + rnd(-40, 40), y: P.y - rnd(0, 100), vx: 0, vy: -rnd(30, 90), life: 1.4, max: 1.4, col: "#f0e6ff", sz: rnd(4, 10), ty: "glow" }); break;
    case "triple": [-0.13, 0, 0.13].forEach(a => shots.push({ k: "arrow", x: P.x + d * 40, y: P.y - 70, vx: Math.cos(a) * d * 980, vy: Math.sin(a) * 980 - 20, g: 60, life: 0.8, mult: 1.1, dir: d, pierce: 1 })); A && A.sfx("arrow"); break;
    case "dash": P.dash = 0.24; P.dhit = new Set(); P.inv = 0.4; A && A.sfx("stab"); break;
    case "spin": parts.push({ ty: "spin", x: P.x, y: P.y - 60, life: 0.4, max: 0.4 }); A && A.sfx("swing"); setTimeout(() => A && A.sfx("swing"), 150);
      [0, 0.18].forEach(t => setTimeout(() => mobs.forEach(m => { if (!m.dead && Math.abs(m.x - P.x) < 165 && Math.abs((m.y - m.h / 2) - (P.y - 60)) < 140) dmgMob(m, 1.6, { dir: Math.sign(m.x - P.x) || 1, kb: 1.4 }); }), t * 1000)); break;
    case "brave": P.brave = 12; A && A.sfx("horn"); toast("\"강하고 담대하라\" (여호수아 1장 9절) · 12초 동안 공격·방어 +30%"); parts.push({ ty: "ring", x: P.x, y: P.y - 60, life: 0.6, max: 0.6, col: "#ffd23f" }); break;
    case "horn": A && A.sfx("horn"); flashW = 0.25; parts.push({ ty: "ring", x: P.x, y: P.y - 60, life: 0.8, max: 0.8, col: "#ffb347", big: 1 });
      mobs.forEach(m => { if (!m.dead && Math.abs(m.x - P.x) < 460) { dmgMob(m, 1.0, { dir: Math.sign(m.x - P.x) || 1 }); if (m !== boss) m.horn = 3; } }); break;
    case "roar": A && A.sfx("quake"); quake(10); parts.push({ ty: "wave", x: P.x, y: P.y - 50, dir: d, life: 0.5, max: 0.5 });
      mobs.forEach(m => { const dx = (m.x - P.x) * d; if (!m.dead && dx > -20 && dx < 420 && Math.abs(m.y - P.y) < 200) dmgMob(m, 1.8, { dir: d, kb: 2.4 }); }); break;
    case "guard": P.guard = 4; A && A.sfx("block"); break;
    case "intercede": P.hot = 6; A && A.sfx("pray"); if (window.NET) NET.support("hot", 1); break;
    // ----- 두 번째 기술 -----
    case "firefall": A && A.sfx("fire"); quake(8); flashW = 0.3; mobs.forEach(m => { if (!m.dead && Math.abs(m.x - P.x) < 520) { parts.push({ ty: "pillar", x: m.x, y: G, life: 0.8, max: 0.8 }); dmgMob(m, 1.5, { dir: Math.sign(m.x - P.x) || 1 }); } }); break;
    case "bless": P.buffD = 10; heal(SS.hp * 0.15); A && A.sfx("heal"); parts.push({ ty: "ring", x: P.x, y: P.y - 60, life: 0.8, max: 0.8, col: "#9fd8ff", big: 1 });
      { const nn = window.NET ? NET.support("buffD", 0.15) : 0; toast(`"여호와는 네게 복을 주시고 너를 지키시기를 원하며" (민수기 6장 24절)${nn ? ` · 친구 ${nn}명 방어 +35%` : " · 방어 +35%"}`); } break;
    case "rain": A && A.sfx("arrow"); for (let i = 0; i < 9; i++) { const x = P.x + d * (140 + i * 45); setTimeout(() => shots.push({ k: "arrow", x: x - d * 60, y: P.y - 420, vx: d * 120, vy: 900, g: 0, life: 0.8, mult: 0.9, dir: d, pierce: 1 }), i * 60); } break;
    case "multi": A && A.sfx("stab"); for (let i = 0; i < 5; i++) setTimeout(() => { parts.push({ ty: "arc", x: P.x + P.dir * 20, y: P.y - 62, dir: P.dir, life: 0.12, max: 0.12, r: 170, sp: 1 }); mobs.forEach(m => { const dx = (m.x - P.x) * P.dir; if (!m.dead && dx > -20 && dx < 200 && Math.abs(m.y - P.y) < 160) dmgMob(m, 0.75, { dir: P.dir }); }); }, i * 110); break;
    case "cross": A && A.sfx("swing"); parts.push({ ty: "spin", x: P.x + d * 80, y: P.y - 60, life: 0.4, max: 0.4 }); quake(6);
      mobs.forEach(m => { const dx = (m.x - P.x) * d; if (!m.dead && dx > -20 && dx < 240 && Math.abs(m.y - P.y) < 180) dmgMob(m, 2.4, { dir: d, kb: 2 }); }); break;
    case "five": A && A.sfx("arrow"); [-0.24, -0.12, 0, 0.12, 0.24].forEach((a, i) => setTimeout(() => shots.push({ k: "stone", x: P.x + d * 40, y: P.y - 70, vx: Math.cos(a) * d * 900, vy: Math.sin(a) * 900 - 60, g: 300, life: 1, mult: 1.0, dir: d }), i * 70)); break;
    case "samson": A && A.sfx("quake"); quake(14); parts.push({ ty: "ring", x: P.x, y: P.y - 20, life: 0.7, max: 0.7, col: "#e8c27a", big: 1 });
      mobs.forEach(m => { if (!m.dead && Math.abs(m.x - P.x) < 320) { dmgMob(m, 2.0, { dir: Math.sign(m.x - P.x) || 1, kb: 1.8 }); if (m !== boss) m.stun = 1.5; } }); break;
    case "victory": P.buffA = 10; A && A.jingle("level"); parts.push({ ty: "ring", x: P.x, y: P.y - 60, life: 0.8, max: 0.8, col: "#ffb347", big: 1 });
      { const nn = window.NET ? NET.support("buffA", 1) : 0; toast(`"다윗이 어디로 가든지 여호와께서 이기게 하셨더라" (사무엘하 8장 14절 일부) · 공격 +30%${nn ? ` · 친구 ${nn}명도` : ""}`); } break;
    case "wall": A && A.sfx("block"); quake(6); parts.push({ ty: "ring", x: P.x, y: P.y - 60, life: 0.8, max: 0.8, col: "#d8d0c0", big: 1 }); P.buffD = 8;
      mobs.forEach(m => { if (!m.dead && Math.abs(m.x - P.x) < 400) { dmgMob(m, 0.8, { dir: Math.sign(m.x - P.x) || 1, kb: 3 }); if (m !== boss) m.stun = 2; } }); if (window.NET) NET.support("buffD", 1); break;
    case "hands": P.buffA = 10; A && A.sfx("pray"); if (boss && Z.hill) hands = 1; parts.push({ ty: "beam", x: P.x, y: P.y, life: 1, max: 1 });
      { const nn = window.NET ? NET.support("buffA", 1) : 0; toast(`함께 손을 들어 올려요! 공격 +30%${nn ? ` · 친구 ${nn}명도` : ""}`); } break;
  }
  UI().hud();
}

// ---------- 투사체 ----------
function upShots(dt) {
  for (const s of shots) {
    s.life -= dt; s.vy += (s.g || 0) * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.k === "orb" && s.home) { const t = mobs.filter(m => !m.dead && (m.x - s.x) * Math.sign(s.vx) > 0 && Math.abs(m.x - s.x) < 420).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0]; if (t) s.vy += ((t.y - t.h * 0.5) - s.y) * dt * 6; s.vy *= 0.96; if (Math.random() < 0.6) parts.push({ x: s.x, y: s.y, vx: rnd(-20, 20), vy: rnd(-20, 20), life: 0.4, max: 0.4, col: "#cfe7ff", sz: rnd(2, 5), ty: "glow" }); }
    if (s.k === "pray") { if (Math.random() < 0.8) parts.push({ x: s.x, y: s.y, vx: 0, vy: 0, life: 0.5, max: 0.5, col: "#fff3b0", sz: rnd(3, 6), ty: "glow" }); }
    if (s.y > G + 10 && s.k !== "wave") { s.life = 0; if (s.k === "stone") dust(s.x, G, 2); }
    if (s.foe) {
      if (!P.dead && Math.abs(s.x - P.x) < 30 && s.y > P.y - 110 && s.y < P.y + 5 && (s.k !== "wave" || P.ground)) { if (s.net) netHitShots.add(s.id); hurtP(s.dmg * (s.k === "wave" ? bossMul() : 1), s.x, { kb: s.k === "wave" ? 1.6 : 1 }); s.life = 0; }
      if (s.k === "wave" && Math.random() < 0.8) dust(s.x, G, 1);
      continue;
    }
    s.hits = s.hits || new Set();
    for (const m of mobs) {
      if (m.dead || s.hits.has(m)) continue;
      if (Math.abs(s.x - m.x) < m.w * 0.4 + 10 && s.y > m.y - m.h - 6 && s.y < m.y + 6) {
        if (s.k === "pray") { if (m.k === "grumble") { dmgMob(m, 1, { pray: 1 }); s.life = 0; break; } continue; }
        s.hits.add(m); dmgMob(m, s.mult, { dir: s.dir }); if (!s.pierce) { s.life = 0; break; }
      }
    }
  }
  shots = shots.filter(s => s.life > 0 && s.x > -50 && s.x < Z.w + 50);
}

// ---------- 대화·조사 ----------
function nearNpc() { let best = null, bd = 90; for (const n of npcs) { const d = Math.abs(n.x - P.x); if (d < bd && Math.abs(n.y - P.y) < 90) { bd = d; best = n; } } return best; }
function nearObj() { return objs.find(o => !o.gone && Math.abs(o.x - P.x) < 95 && Math.abs(o.y - P.y) < 110); }
function portalAt() {
  if (P.x < 110) return "L"; if (P.x > Z.w - 110) return "R"; return null;
}
function tryPortal() {
  if (node.arena) return false;
  if (P.portalCd > 0 || P.climb || boss) return false; const p = portalAt(); if (!p) return false;
  P.portalCd = 1; A && A.jingle("portal");
  if (p === "R") { if (zi < node.zones.length - 1) enter(node.id, zi + 1, 160); else UI().map(); }
  else { if (zi > 0) enter(node.id, zi - 1, node.zones[zi - 1].w - 160); else UI().map(); }
  return true;
}
function actLabel() {
  if (!P || P.dead) return "기도";
  if (boss) return "기도";
  if (window.NET && NET.floorNear && NET.floorNear()) return "줍기";
  if (nearNpc()) return "대화"; if (nearObj()) return "살펴보기"; if (portalAt()) return "이동";
  if (mobs.some(m => m.k === "grumble" && !m.dead && Math.abs(m.x - P.x) < 420)) return "기도";
  return "기도";
}
function act() {
  if (P.dead) return;
  if (boss && Z.hill) { if (handCd <= 0) { handCd = 0.22; hands = Math.min(1, hands + 0.2); A && A.sfx("pray"); const h = Z.hill; parts.push({ x: h.x + h.w / 2, y: h.y - 150, vx: 0, vy: -60, life: 0.8, max: 0.8, col: "#fff3b0", sz: 10, ty: "glow" }); } return; }
  if (window.NET && NET.floorNear && NET.floorNear()) { NET.pickNear(); return; }
  const n = nearNpc(); if (n) { P.vx = 0; P.dir = Math.sign(n.x - P.x) || P.dir; return talkTo(n.id); }
  const o = nearObj(); if (o) return useObj(o);
  if (portalAt()) return tryPortal();
  const g = mobs.filter(m => m.k === "grumble" && !m.dead && Math.abs(m.x - P.x) < 460).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
  if (g) { const dx = g.x - P.x, dy = (g.y - 40) - (P.y - 80), L = Math.hypot(dx, dy) || 1; P.dir = Math.sign(dx) || P.dir; shots.push({ k: "pray", x: P.x, y: P.y - 80, vx: dx / L * 620, vy: dy / L * 620, g: 0, life: 1.2, dir: P.dir }); A && A.sfx("pray"); return; }
  if (P.ground && !P.climb) { P.pray = true; A && A.sfx("pray"); }
}

// ---------- 퀘스트 ----------
function setQ(id, v) { S.q[id] = v; save(); UI().quest(); if (v === 2) { const q = nq().find(q => q.id === id); if (q && (q.turnIn === null || q.type === "pray" || q.type === "ark")) setTimeout(() => complete(q), 350); else if (q) toast(`목표 완료! ${R.NPCS[q.turnIn || q.giver].name}에게 가요.`); } }
function talkTo(id) {
  const q = curQ(), N = R.NPCS[id];
  if (q) {
    const st = qs(q.id);
    if (st === 0 && q.giver === id) return offer(q);
    if (st === 1) {
      if (q.type === "talk" && q.target === id) {
        return UI().say(id, q.targetLines, () => { if (!q.turnIn || q.turnIn === id) complete(q, true); else setQ(q.id, 2); });
      }
      if (q.type === "deliver" && q.targets.includes(id) && !S.qp[q.id + "_" + id]) {
        return UI().say(id, (q.targetLines && q.targetLines[id]) || ["고마워!"], () => { S.qp[q.id + "_" + id] = 1; S.qp[q.id] = (S.qp[q.id] || 0) + 1; A && A.sfx("word"); if (S.qp[q.id] >= q.targets.length) setQ(q.id, 2); else { save(); UI().quest(); } });
      }
      if ((q.type === "quiz" || q.type === "choice") && q.giver === id) return runQ(q);
    }
    if (st === 2 && (q.turnIn || q.giver) === id) return complete(q);
  }
  if (N.shop) return UI().shop(N.shop, id);
  if (N.exchange) return UI().exchange();
  if (N.well) { recalc(); S.hp = SS.hp; S.fp = SS.fp; P.poison = 0; S.cp = { node: node.id, zone: zi, x: npcs.find(n => n.id === id).x + 60 }; save(); A && A.sfx("heal"); heal(0); return UI().say(id, [N.idle, "HP와 신앙심이 모두 찼어요. 여기까지 저장했어요!"]); }
  UI().say(id, [N.idle || "…"]);
}
function offer(q) {
  UI().say(q.giver, q.intro, () => accept(q), { title: q.title, yes: "할게요!" });
}
function accept(q) {
  setQ(q.id, 1); A && A.jingle("quest");
  if (q.type === "steps") S.qp[q.id] = 0;
  if (q.type === "talk" && q.target === q.giver) return UI().say(q.giver, q.targetLines, () => complete(q, true));
  if (q.type === "quiz" || q.type === "choice") return runQ(q);
  if (q.type === "pray" && S.fp >= SS.fp - 0.5) S.fp = Math.round(SS.fp * 0.4);
  if (q.type === "ark") setupArk();
  toast(`새 퀘스트: ${q.title}`);
}
function runQ(q) {
  if (q.type === "quiz") UI().quiz(q, () => complete(q, true));
  else UI().choice(q, sel => { S.choices[q.id] = sel; complete(q, true); });
}
function complete(q, skipLines) {
  const fin = () => {
    if (qs(q.id) === 3) return;
    S.q[q.id] = 3; const coin = q.coin || Math.round(q.exp / 3);
    if (q.gift) Object.entries(q.gift).forEach(([k, n]) => S.inv[k] = (S.inv[k] || 0) + n);
    S.coin += coin; A && A.jingle("quest");
    toast(`퀘스트 완료! 「${q.title}」 EXP +${Math.round(q.exp * SS.exp)} · ${coin}세겔${q.gift ? " · 선물: " + Object.entries(q.gift).map(([k, n]) => `${R.ITEMS[k].name} ${n}개`).join(", ") : ""}`);
    gainExp(q.exp); checkClear(); save(); UI().quest(); UI().hud();
    if (window.NET && NET.partyDone) NET.partyDone(q.id); // 연합 친구도 함께 완료
  };
  if (skipLines || !q.doneLines) { if (q.doneLines && skipLines && q.type !== "talk") return UI().say(q.turnIn || q.giver, q.doneLines, fin); return fin(); }
  UI().say(q.turnIn || q.giver, q.doneLines, fin);
}
// 말씀 치트키 10가지 (각각 하루 3번까지)
const CHEATS = {
  "여호와는나의목자시니": ["시편 23편 1절", () => { heal(SS.hp); return "HP가 가득 찼어요"; }],
  "강하고담대하라": ["여호수아 1장 9절", () => { P.buffA = 60; return "1분 동안 공격 +30%"; }],
  "여호와이레": ["창세기 22장 14절", () => { const f = ["bread", "figs", "pomegranate", "honey", "grain", "raisin"].filter(k => R.ITEMS[k]); const k = f[Math.floor(Math.random() * f.length)]; S.inv[k] = (S.inv[k] || 0) + 1; return R.ITEMS[k].name + " 1개를 받았어요"; }],
  "여호와는나의빛이요": ["시편 27편 1절", () => { P.buffD = 60; return "1분 동안 방어 +35%"; }],
  "주의말씀은내발에등이요": ["시편 119편 105절", () => { S.fp = SS.fp; return "신앙심이 가득 찼어요"; }],
  "여호와를앙망하는자는새힘을얻으리니": ["이사야 40장 31절", () => { P.buffS = 60; return "1분 동안 이동 속도 +30%"; }],
  "나와내집은여호와를섬기겠노라": ["여호수아 24장 15절", () => { gainExp(100); return "경험치를 받았어요"; }],
  "할렐루야": ["시편 150편 6절", () => { S.inv.bread = (S.inv.bread || 0) + 1; return "떡 1개를 받았어요"; }],
  "여호와로인하여기뻐하는것이너희의힘이니라": ["느헤미야 8장 10절", () => { heal(SS.hp / 2); gainFP(SS.fp / 2); return "HP와 신앙심이 절반 찼어요"; }],
  "하나님은우리의피난처시요": ["시편 46편 1절", () => { P.inv = 10; return "10초 동안 아무도 나를 다치게 못해요"; }]
};
function cheat(key) {
  const c = CHEATS[key]; if (!c || !S || !P) return false;
  if (node && node.arena) { toast("대회 중에는 말씀 치트키를 쓸 수 없어요."); return true; }
  const day = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  if (!S.cheat || S.cheat.d !== day) S.cheat = { d: day, n: {} };
  const used = S.cheat.n[key] || 0; if (used >= 3) { toast("이 말씀 치트키는 오늘 3번 다 썼어요. 내일 또 만나요!"); return true; }
  S.cheat.n[key] = used + 1; const msg = c[1](); A && A.sfx("heal");
  UI().banner("말씀의 힘! (" + c[0] + ")", msg + " · 오늘 " + (3 - used - 1) + "번 남음"); save(); UI().hud(); return true;
}
// 치트키: 지금 미션 클리어, 레벨 업
function cheatClear() { const q = curQ(); if (!q) { toast("이곳의 미션은 이미 다 끝났어요."); return false; } return partyDone(q.id, "예수님 말씀"); }
function cheatLv() { if (!S || !P) return false; if (S.admin) S.vexp = Math.max(S.vexp || 0, need(S.vlv || 1)); else S.exp = Math.max(S.exp, need(S.lv)); gainExp(0); save(); UI().hud(); return true; }
// 연합 친구가 같은 퀘스트를 끝내면 나도 완료 (지금 하고 있는 퀘스트가 같을 때만)
function partyDone(id, from) {
  if (!S || !P) return false; const q = curQ(); if (!q || q.id !== id || qs(id) === 3) return false;
  S.q[id] = 3; const coin = q.coin || Math.round(q.exp / 3);
  if (q.gift) Object.entries(q.gift).forEach(([k, n]) => S.inv[k] = (S.inv[k] || 0) + n);
  S.coin += coin; A && A.jingle("quest");
  UI().banner("연합 퀘스트 완료!", `${from} 덕분에 「${q.title}」 완료 · EXP +${Math.round(q.exp * SS.exp)} · ${coin}세겔`);
  gainExp(q.exp); checkClear(); save(); UI().quest(); UI().hud(); return true;
}
function checkClear() {
  if (S.clear[node.id] || nq().some(q => qs(q.id) < 3)) return;
  S.clear[node.id] = 1; save();
  const i = R.NODES.indexOf(node), nx = R.NODES[i + 1];
  setTimeout(() => {
    A && A.jingle("clear"); UI().banner(`${node.name} 클리어!`, nx && nx.minLv && !S.admin && S.lv < nx.minLv ? `Lv.${nx.minLv}이 되면 '${nx.name}'에 갈 수 있어요 (연합 전용)` : nx && nx.kind !== "locked" ? `지도에 '${nx.name}'이(가) 열렸어요` : nx ? "다음 장은 곧 열려요" : "");
    for (let k = 0; k < 50; k++) parts.push({ x: P.x + rnd(-300, 300), y: P.y - rnd(200, 400), vx: rnd(-60, 60), vy: rnd(40, 160), life: 2, max: 2, col: ["#ffd23f", "#ff6b8b", "#7fd4ff", "#9dffb0"][k % 4], sz: rnd(4, 8), g: 80, ty: "conf" });
  }, 600);
  const nd = node; setTimeout(() => { if (UI().review) UI().review(nd); }, 3200);
}
function progress(kind, k) {
  const q = curQ(); if (!q || qs(q.id) !== 1) return;
  if ((kind === "kill" && q.type === "mob" && q.mob === k) || (kind === "collect" && q.type === "collect" && q.item === k)) {
    S.qp[q.id] = (S.qp[q.id] || 0) + 1; UI().quest();
    if (S.qp[q.id] >= q.n) setQ(q.id, 2);
  }
}
function useObj(o) {
  const q = curQ(), st = q ? qs(q.id) : 0;
  if (q && st === 1 && q.type === "steps" && q.steps[S.qp[q.id] || 0] === o.id) {
    const lines = (q.stepLines && q.stepLines[o.id]) || ["…"];
    S.qp[q.id] = (S.qp[q.id] || 0) + 1;
    if (o.id === "tree") { o.gone = true; A && A.sfx("equip"); }
    if (o.id === "pool") { S.sweet = 1; A && A.sfx("water"); for (let i = 0; i < 30; i++) parts.push({ x: o.x + rnd(-120, 120), y: o.y - 10, vx: rnd(-40, 40), vy: -rnd(100, 300), g: 500, life: 1, max: 1, col: "#bfe9ff", sz: rnd(3, 7) }); heal(SS.hp); }
    if (o.id === "rock") { o.water = 1; A && A.sfx("quake"); quake(10); setTimeout(() => A && A.sfx("water"), 300); recalc(); heal(SS.hp); S.fp = SS.fp; }
    UI().say(o.id, lines, () => { if (S.qp[q.id] >= q.steps.length) setQ(q.id, 2); else { save(); UI().quest(); } });
    return;
  }
  if (o.id === "pole") {
    const lq = nq().find(x => x.type === "look");
    const lines = (lq && lq.lookLines) || ["고개를 들어 놋뱀을 바라보았다."];
    P.poison = 0; heal(SS.hp, "#fff6a8"); A && A.sfx("heal"); spark(o.x, o.y - 220, "#fff6a8", 24);
    return UI().say("pole", lines, () => { if (lq && qs(lq.id) === 1) setQ(lq.id, 2); });
  }
  const say = { tree: ["가지가 곧게 뻗은 나무 한 그루가 서 있다."], pool: [S.sweet ? "맑고 단 물이 고여 있다. 한 모금 마시니 힘이 난다." : "물이 써서 마실 수가 없다…"], rock: [o.water ? "바위에서 맑은 물이 흘러나온다." : "커다란 바위가 있다."] };
  if (o.id === "pool" && S.sweet) heal(SS.hp * 0.3);
  UI().say(o.id, say[o.id] || ["…"]);
}
// 언약궤(사흘 길)
function setupArk() {
  ark = null; if (!Z || !Z.rests) return;
  const q = nq().find(q => q.type === "ark"); if (!q) return;
  const st = qs(q.id), i = Math.min(S.qp[q.id] || 0, Z.rests.length - 1);
  if (st === 0) return;
  const r = st >= 2 ? Z.rests[Z.rests.length - 1] : Z.rests[i];
  ark = { q, x: r[0], y: r[1], tx: r[0], ty: r[1], i, done: st >= 2 };
}
function upArk(dt) {
  if (!ark) return; ark.x += (ark.tx - ark.x) * Math.min(1, dt * 1.2); ark.y += (ark.ty - ark.y) * Math.min(1, dt * 1.2);
  if (ark.done || qs(ark.q.id) !== 1) return;
  if (Math.abs(ark.x - ark.tx) < 8 && Math.abs(P.x - ark.x) < 90 && Math.abs(P.y - ark.y) < 100) {
    S.qp[ark.q.id] = (S.qp[ark.q.id] || 0) + 1; heal(SS.hp * 0.3, "#fff6c4"); A && A.sfx("heal");
    toast(`언약궤가 찾은 쉴 곳에 닿았다! (${S.qp[ark.q.id]}/${ark.q.n})`); UI().quest();
    if (S.qp[ark.q.id] >= ark.q.n) { ark.done = true; setQ(ark.q.id, 2); }
    else { const r = Z.rests[Math.min(S.qp[ark.q.id], Z.rests.length - 1)]; ark.tx = r[0]; ark.ty = r[1]; }
  }
}
// 길 안내
function npcZone(id, pref) {
  const order = [zi, pref != null ? pref : zi, ...node.zones.map((_, i) => i)];
  for (const z of order) { const n = (node.zones[z].npcs || []).find(n => n[0] === id); if (n) return { z, x: n[1], y: n[2], npc: 1 }; }
  return null;
}
function target() {
  const q = curQ(); if (!q) return { label: S.clear[node.id] ? "이 지역을 모두 마쳤어요! [지도]에서 다음 지역으로" : "" };
  const st = qs(q.id), nm = id => R.NPCS[id].name, base = { title: q.title };
  if (st === 0) return { ...base, ...npcZone(q.giver, q.zone), label: `${nm(q.giver)}에게 말 걸기` };
  if (st === 2) { const id = q.turnIn || q.giver; return { ...base, ...npcZone(id, q.zone), label: `${nm(id)}에게 돌아가기` }; }
  const p = S.qp[q.id] || 0;
  switch (q.type) {
    case "talk": return { ...base, ...npcZone(q.target, q.zone), label: `${nm(q.target)}와(과) 이야기하기` };
    case "deliver": { const id = q.targets.find(t => !S.qp[q.id + "_" + t]); return { ...base, ...npcZone(id, q.zone), label: `${nm(id)}에게 말씀 카드 전하기 (${p}/${q.targets.length})` }; }
    case "quiz": case "choice": return { ...base, ...npcZone(q.giver, q.zone), label: `${nm(q.giver)}에게 말 걸기` };
    case "pray": return { ...base, label: `[기도]를 꾹 눌러 신앙심 채우기 (${Math.floor(S.fp)}/${SS.fp})` };
    case "mob": { const m = mobs.filter(m => m.k === q.mob && !m.dead).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; const lab = q.mob === "grumble" ? `투덜 구름 가까이에서 [기도] ${p}/${q.n}` : `${R.MOBS[q.mob].name} 물리치기 ${p}/${q.n}`; return { ...base, ...(m ? { z: zi, x: m.x, y: m.y } : { z: q.zone != null ? q.zone : zi, x: null }), label: lab }; }
    case "boss": return { ...base, z: 0, x: Z.boss ? Z.boss.x : null, y: G, label: boss ? "아말렉 대장 물리치기 · 모세의 손이 내려가면 [기도]" : "오른쪽 끝에서 아말렉 대장과 싸우기" };
    case "collect": { const d = drops.filter(d => d.k === q.item).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; const lab = `${R.ITEMNAME[q.item]} 모으기 ${p}/${q.n}${q.item === "scroll" ? " (저주 구름을 쳐요)" : ""}`; return { ...base, ...(d ? { z: zi, x: d.x, y: d.y } : { z: q.zone != null ? q.zone : zi }), label: lab }; }
    case "steps": { const id = q.steps[Math.min(p, q.steps.length - 1)]; const z = node.zones.findIndex(zz => (zz.objs || []).some(o => o[0] === id)); const o = node.zones[z].objs.find(o => o[0] === id); return { ...base, z, x: o[1], y: o[2], label: id === "tree" ? "언덕 위의 나무 가져오기" : id === "pool" ? "나무를 샘에 던지기 [살펴보기]" : id === "rock" ? "큰 바위 앞에서 [살펴보기]" : "살펴보기" }; }
    case "look": { const z = node.zones.findIndex(zz => (zz.objs || []).some(o => o[0] === q.obj)); const o = node.zones[z].objs.find(o => o[0] === q.obj); return { ...base, z, x: o[1], y: o[2], label: "언덕 위 놋뱀 앞에서 [살펴보기]" }; }
    case "reach": return { ...base, z: 0, x: q.x, y: G, label: "멈추지 말고 오른쪽 끝 바닷가까지!" };
    case "ark": return { ...base, z: 1, x: ark ? ark.tx : null, y: ark ? ark.ty : G, label: `언약궤 따라가기 ${p}/${q.n}` };
  }
  return { ...base, label: "" };
}

// ---------- 효과 ----------
function quake(n) { cam.sh = Math.max(cam.sh, n); }
function spark(x, y, col, n) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), s = rnd(120, 360); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.35, max: 0.35, col, sz: rnd(2, 5), ty: "line" }); } }
function dust(x, y, n) { for (let i = 0; i < n; i++) parts.push({ x: x + rnd(-14, 14), y: y - 4, vx: rnd(-80, 80), vy: -rnd(20, 80), life: 0.5, max: 0.5, col: "rgba(230,210,170,.8)", sz: rnd(5, 11), ty: "puff" }); }
let toastT = 0;
function toast(t) { UI().toast(t); }
function initAmb() { amb = []; const n = { dust: 26, spray: 40, leaf: 18, manna: 30, ember: 34, star: 40 }[Z.fx] || 0; for (let i = 0; i < n; i++) amb.push(newAmb(true)); }
function newAmb(init) { return { x: Math.random(), y: init ? Math.random() : (Z.fx === "ember" ? 1.05 : -0.05), s: rnd(0.5, 1.4), p: Math.random() * 6, r: Math.random() * 6 }; }

// ---------- 업데이트 ----------
function update(dt) {
  T += dt;
  if (mode !== "play" && mode !== "dead") { upFx(dt); return; }
  if (hitstop > 0) { hitstop -= dt; upFx(dt * 0.3); return; }
  upP(dt); upMobs(dt); upShots(dt); upArk(dt); upFx(dt);
  handCd -= dt;
  // 떨어지는 동전·아이템
  for (const d of drops) { d.t = (d.t || 0) + dt; if (d.phys) { d.vy += 1400 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.98; if (d.y >= G - 14) { d.y = G - 14; d.vy *= -0.35; d.vx *= 0.7; if (Math.abs(d.vy) < 40) { d.vy = 0; d.phys = 0; } } } if (d.fall) { d.y += 70 * dt; d.x += Math.sin(d.t * 2) * 20 * dt; if (d.y >= G - 14) { d.y = G - 14; d.fall = 0; } } if (d.life != null) { d.life -= dt; if (d.life <= 0) d.got = true; } }
  // 만나 비
  if (Z.mannaRain) { mannaT -= dt; if (mannaT <= 0 && drops.filter(d => d.k === "manna").length < 14) { mannaT = 1.5; drops.push({ k: "manna", x: clamp(cam.x + rnd(60, VW - 60), 60, Z.w - 60), y: cam.y - 20, fall: 1, life: 30, t: 0 }); } }
  // 병거
  const q = curQ();
  if (Z.chariot && q && q.chariot && qs(q.id) === 1) {
    if (!chariot && P.x > Z.chariot.from) { chariot = { x: P.x - Math.min(760, VW * 0.5 + 120), t: 0 }; quake(6); A && A.sfx("horn"); toast("병거가 쫓아온다! 오른쪽으로 달려요!"); }
    if (chariot) {
      chariot.t += dt; chariot.x += 265 * dt; const lag = Math.min(820, VW * 0.5 - 10); if (P.x - chariot.x > lag) chariot.x = P.x - lag; if (Math.random() < 0.04) quake(3); // 화면 왼쪽 끝에서 바짝 쫓아와요
      if (Math.random() < 0.6) dust(chariot.x - 60, G, 1);
      if (!P.dead && P.inv <= 0 && Math.abs(chariot.x + 70 - P.x) < 90 && P.y > G - 110) { hurtP(SS.hp * 0.22 * 60 / 40, chariot.x - 200, { kb: 2.2 }); chariot.x -= 420; }
      if (P.x >= q.x) { // 바다가 덮인다
        for (let i = 0; i < 60; i++) parts.push({ x: chariot.x + rnd(-200, 200), y: G - rnd(0, 300), vx: rnd(-200, 200), vy: -rnd(100, 500), g: 700, life: 1.4, max: 1.4, col: i % 2 ? "#bfe9ff" : "#5fb8ff", sz: rnd(6, 16) });
        parts.push({ ty: "flood", x: chariot.x, life: 2.2, max: 2.2 }); A && A.sfx("water"); quake(10); chariot = null; setQ(q.id, 2);
      }
    }
  } else chariot = null;
  if (q && q.type === "reach" && qs(q.id) === 1 && !Z.chariot && P.x >= q.x) setQ(q.id, 2);
  if (q && q.type === "pray" && qs(q.id) === 1 && S.fp >= SS.fp - 0.5) setQ(q.id, 2);
  // 보스
  if (Z.boss && !boss && NETR() !== "guest" && Date.now() - bossDownAt > 15000 && ((q && q.type === "boss" && qs(q.id) === 1 && P.x > Z.boss.arena[0] - 40 && !P.dead) || (window.NET && NET.joined && NET.bossWant(Z.boss.arena[0])))) startBoss();
  if (boss) { if (Z.hill) hands = Math.max(0, hands - dt * (boss.hp < boss.max * 0.5 ? 0.085 : 0.06)); else hands = 0.4; UI().boss(boss, Z.hill ? hands : -1); }
  // 카메라
  const tx = clamp(P.x - VW * 0.45 + P.dir * 60, 0, Math.max(0, Z.w - VW));
  cam.x += (tx - cam.x) * Math.min(1, dt * 5); cam.y += (camY() - cam.y) * Math.min(1, dt * 4);
  cam.sh = Math.max(0, cam.sh - dt * 30);
  saveT += dt; S.play += dt; if (saveT > 20) { saveT = 0; save(); }
  UI().tick();
}
function camY(snap) { const bottom = G + 70 - VH; const want = P.y - VH * 0.66; return clamp(want, Math.min(bottom, 0 - 40), bottom); }
function upFx(dt) {
  flashW = Math.max(0, flashW - dt * 1.5);
  for (const p of parts) { p.life -= dt; if (p.vx != null) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; if (p.ty === "puff") { p.vx *= 0.92; p.vy *= 0.92; } } }
  parts = parts.filter(p => p.life > 0);
  for (const n of nums) n.t += dt; nums = nums.filter(n => n.t < 1.1);
  for (const n of npcs) n.t += dt;
  if (Z && Z.tint === "storm") { bolt -= dt; if (bolt <= 0) { bolt = rnd(4, 9); flashW = 0.45; setTimeout(() => A && A.sfx("quake"), 200); } }
}

// ---------- 그리기 ----------
const PAL = {
  sand: { top: "#f6d58f", edge: "#c99a52", a: "#e7bd74", b: "#b4834a", sp: "#d0a25d", mid: "#e2b06c" },
  seabed: { top: "#e3d3a6", edge: "#a99266", a: "#cdb98a", b: "#8f7a52", sp: "#bba77a", mid: null },
  grass: { top: "#93d36c", edge: "#4f9a3a", a: "#cfa66c", b: "#8a6a3e", sp: "#b98d55", mid: "#6fae58" },
  rock: { top: "#d49a6a", edge: "#8d5a3a", a: "#b77b55", b: "#6e4630", sp: "#9c6a48", mid: "#b06f4d" },
  night: { top: "#8b7cc4", edge: "#4a3f7a", a: "#5b4f93", b: "#2a2350", sp: "#4a4080", mid: "#3a2f6b" }
};
function draw() {
  if (!c || !Z) return;
  const W = VW, H = VH, pal = PAL[Z.ground] || PAL.sand;
  c.setTransform(dpr * K, 0, 0, dpr * K, 0, 0);
  const sx = (Math.random() - 0.5) * cam.sh, sy = (Math.random() - 0.5) * cam.sh;
  // 배경 그림
  const bg = img(Z.bg);
  c.fillStyle = "#1a1440"; c.fillRect(0, 0, W, H);
  if (ok(bg)) {
    const bh = H * 1.16, bw = bg.naturalWidth * bh / bg.naturalHeight;
    const bottomY = G + 70 - H; const oy = -(bh - H) * 0.5 + (bottomY - cam.y) * 0.12 - H * 0.06;
    let ox = -((cam.x * 0.22) % (bw * 2));
    for (let x = ox, i = 0; x < W; x += bw, i++) { c.save(); if (i % 2) { c.translate(x + bw + 0.5, oy); c.scale(-1, 1); c.drawImage(bg, -0.5, 0, bw + 1.5, bh); } else c.drawImage(bg, x - 0.5, oy, bw + 1.5, bh); c.restore(); }
  }
  if (Z.tint) { const tc = { dusk: "rgba(255,120,60,.16)", night: "rgba(20,30,90,.28)", storm: "rgba(60,20,90,.18)" }[Z.tint]; if (tc) { c.fillStyle = tc; c.fillRect(0, 0, W, H); } }
  // 먼 언덕 (패럴랙스)
  if (pal.mid) {
    const base = G - cam.y; c.fillStyle = pal.mid; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + 20; x += 20) { const wx = x + cam.x * 0.5; c.lineTo(x, base - 70 - Math.sin(wx * 0.004) * 40 - Math.sin(wx * 0.011 + 1) * 18); }
    c.lineTo(W, H); c.fill(); c.globalAlpha = 1;
  }
  c.save(); c.translate(-Math.round(cam.x) + sx, -Math.round(cam.y) + sy);
  // 장식(뒤)
  (Z.deco || []).forEach(d => deco(d));
  if (Z.hill) hill(Z.hill);
  // 밧줄
  c.lineCap = "round";
  ropes.forEach(([x, y1, y2]) => { c.strokeStyle = "#7a5230"; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y1 - 6); c.lineTo(x, y2); c.stroke(); c.strokeStyle = "#a8794a"; c.lineWidth = 3; for (let y = y1 + 10; y < y2; y += 26) { c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x + 5, y + 8); c.stroke(); } });
  plats.forEach(([x, y, w]) => plat(x, y, w, pal));
  ground(pal);
  // 포털
  if (!node.arena) portal(70, zi > 0 ? "◀ 이전" : "◀ 지도"); if (!node.arena) portal(Z.w - 70, zi < node.zones.length - 1 ? "다음 ▶" : "지도 ▶");
  objs.forEach(drawObj);
  if (ark) drawArk();
  npcs.forEach(drawNpc);
  drops.forEach(drawDrop);
  if (chariot) { spr(c, "m_chariot", chariot.x, G + 6, 170, { flip: true, sy: 1 + Math.sin(chariot.t * 20) * 0.02 }); }
  mobs.forEach(drawMob);
  if (window.NET) NET.drawOthers(c);
  drawP();
  if (window.NET) NET.drawBubbles(c);
  shots.forEach(drawShot);
  parts.forEach(drawPart);
  guide();
  nums.forEach(drawNum);
  c.restore();
  // 화면 효과
  drawAmb(W, H);
  if (flashW > 0) { c.fillStyle = `rgba(255,255,255,${flashW * 0.6})`; c.fillRect(0, 0, W, H); }
  if (S.hp < SS.hp * 0.25 && !P.dead) { c.fillStyle = `rgba(255,0,40,${0.1 + 0.08 * Math.sin(T * 6)})`; c.fillRect(0, 0, W, H); }
  const vg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.35)"); c.fillStyle = vg; c.fillRect(0, 0, W, H);
}
function plat(x, y, w, p) {
  c.fillStyle = "rgba(0,0,0,.16)"; V.rr(c, x + 6, y + 12, w, 30, 12); c.fill();
  c.fillStyle = p.a; V.rr(c, x, y + 4, w, 32, 12); c.fill();
  c.fillStyle = p.sp; for (let k = x + 22; k < x + w - 10; k += 44) { c.beginPath(); c.ellipse(k, y + 23, 9, 5, 0, 0, 7); c.fill(); }
  c.fillStyle = p.top; V.rr(c, x - 4, y - 4, w + 8, 16, 8); c.fill();
  c.strokeStyle = p.edge; c.lineWidth = 3; V.rr(c, x - 4, y - 4, w + 8, 16, 8); c.stroke();
  c.fillStyle = "rgba(255,255,255,.32)"; c.fillRect(x + 6, y - 2, w - 12, 3);
}
function ground(p) {
  const x0 = Math.floor(cam.x / 40) * 40 - 40, x1 = cam.x + VW + 40;
  const gr = c.createLinearGradient(0, G, 0, G + 160); gr.addColorStop(0, p.a); gr.addColorStop(1, p.b);
  c.fillStyle = gr; c.fillRect(x0, G, x1 - x0, 200);
  c.fillStyle = p.sp; for (let x = x0; x < x1; x += 40) { const h = ((x * 9301 + 49297) % 233280) / 233280; c.beginPath(); c.ellipse(x + h * 30, G + 30 + h * 50, 7 + h * 8, 4 + h * 3, 0, 0, 7); c.fill(); }
  c.fillStyle = p.top; c.fillRect(x0, G - 6, x1 - x0, 14);
  c.fillStyle = p.edge; c.fillRect(x0, G + 8, x1 - x0, 3);
  if (Z.ground === "grass") { c.fillStyle = "#6fbf4f"; for (let x = x0; x < x1; x += 18) { c.beginPath(); c.moveTo(x, G - 4); c.lineTo(x + 5, G - 14 - (x % 3) * 3); c.lineTo(x + 10, G - 4); c.fill(); } }
  if (Z.ground === "seabed") { c.fillStyle = "#f6efe0"; for (let x = x0; x < x1; x += 140) { const h = (x * 7) % 90; c.beginPath(); c.arc(x + h, G + 40 + h * 0.3, 5, Math.PI, 0); c.fill(); } }
}
function hill(h) {
  c.fillStyle = "#9c6a48"; c.beginPath(); c.moveTo(h.x - 120, G); c.quadraticCurveTo(h.x - 20, h.y - 10, h.x + 20, h.y + 6); c.lineTo(h.x + h.w - 20, h.y + 6); c.quadraticCurveTo(h.x + h.w + 20, h.y - 10, h.x + h.w + 120, G); c.closePath(); c.fill();
  c.fillStyle = "rgba(0,0,0,.12)"; c.beginPath(); c.moveTo(h.x + h.w / 2, h.y + 20); c.lineTo(h.x + h.w + 100, G); c.lineTo(h.x + h.w / 2, G); c.fill();
  // 모세 (손을 든 모습)
  const mx = h.x + h.w / 2, up = boss ? hands : 1;
  c.save(); c.globalAlpha = 1; spr(c, "o_rock", mx, h.y + 2, 46); spr(c, "n_moses", mx, h.y - 26, 112);
  c.strokeStyle = "#6b4a2a"; c.lineWidth = 6; c.lineCap = "round";
  const a = -Math.PI / 2 - (1 - up) * 1.1;
  [[-1, a], [1, -Math.PI - a]].forEach(([s, ang]) => { c.beginPath(); c.moveTo(mx + s * 12, h.y - 100); c.lineTo(mx + s * 12 + Math.cos(s < 0 ? ang : ang) * 0 + s * Math.cos(a) * -40 * s, h.y - 100 + Math.sin(a) * 40); c.stroke(); });
  if (up > 0.5) { c.globalAlpha = 0.25 + 0.15 * Math.sin(T * 5); c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(mx, h.y - 150, 40, 0, 7); c.fill(); c.globalAlpha = 1; }
  c.restore();
  if (boss) { c.font = "16px Jua"; c.textAlign = "center"; c.fillStyle = up < 0.25 ? "#ff8a8a" : "#fff6c4"; c.fillText(up < 0.25 ? "모세의 팔이 내려간다!" : "손을 들고 있다", mx, h.y - 196); }
}
function deco(d) {
  const [k, x, h, a] = d;
  if (k === "cloudpillar" || k === "pillar") { const top = k === "pillar" ? 600 : 640; c.save(); c.globalAlpha = 0.85; spr(c, "i_cloud", x, top + Math.sin(T) * 6, 160); c.fillStyle = "rgba(255,255,255,.32)"; c.beginPath(); c.moveTo(x - 60, top - 20); c.lineTo(x + 60, top - 20); c.lineTo(x + 46, G); c.lineTo(x - 46, G); c.fill(); c.restore(); return; }
  if (k === "mountain") { c.fillStyle = "#3b3478"; c.beginPath(); c.moveTo(-40, G); c.lineTo(10, 360); c.lineTo(330, 280); c.lineTo(640, 300); c.lineTo(720, G); c.fill(); c.fillStyle = "rgba(255,255,255,.06)"; c.beginPath(); c.moveTo(330, 280); c.lineTo(640, 300); c.lineTo(520, 560); c.fill(); return; }
  if (k === "bigstar") { const y = G - 330 + Math.sin(T * 1.4) * 8; c.save(); c.globalAlpha = 0.35 + 0.1 * Math.sin(T * 3); c.fillStyle = "#fff6c4"; c.beginPath(); c.arc(x, y, 70, 0, 7); c.fill(); c.restore(); spr(c, "i_star", x, y, 80, { center: 1 }); return; }
  if (k === "tower") { const [, tx, ty, tw] = d; c.save(); c.strokeStyle = "#7a5230"; c.lineCap = "round"; c.lineWidth = 12; c.beginPath(); c.moveTo(tx + 30, ty + 20); c.lineTo(tx + 20, G); c.moveTo(tx + tw - 30, ty + 20); c.lineTo(tx + tw - 20, G); c.stroke(); c.lineWidth = 7; c.beginPath(); for (let yy = ty + 80; yy < G - 40; yy += 130) { c.moveTo(tx + 28, yy); c.lineTo(tx + tw - 28, yy + 110); c.moveTo(tx + tw - 28, yy); c.lineTo(tx + 28, yy + 110); } c.stroke(); c.restore(); return; }
  if (k === "sea") { const gr = c.createLinearGradient(x - 500, 0, x, 0); gr.addColorStop(0, "rgba(60,150,220,0)"); gr.addColorStop(0.4, "rgba(60,150,220,.8)"); gr.addColorStop(1, "#2a6fb5"); c.fillStyle = gr; c.beginPath(); c.moveTo(x - 500, G + 6); for (let xx = x - 500; xx <= x; xx += 20) c.lineTo(xx, G - 10 - Math.sin(xx * 0.03 + T * 2) * 5 - Math.max(0, xx - (x - 300)) * 0.1); c.lineTo(x, G + 120); c.lineTo(x - 500, G + 120); c.fill(); return; }
  spr(c, k, x, G + 6, h || 150, { alpha: a != null ? a + 0.3 : 1 });
}
function portal(x, label) {
  const i = img("i_portal"); c.save(); c.globalAlpha = 0.85 + 0.15 * Math.sin(T * 3);
  if (ok(i)) spr(c, "i_portal", x, G + 4, 150); else { c.fillStyle = "rgba(160,120,255,.5)"; c.beginPath(); c.ellipse(x, G - 70, 40, 70, 0, 0, 7); c.fill(); }
  c.restore(); tag(x, G + 30, label, "rgba(40,30,90,.85)", "#fff", 15);
  if (Math.abs(P.x - x) < 110 && !boss) tag(x, G - 175, "▲ 누르면 이동", "rgba(255,210,63,.95)", "#2b2340", 15);
}
function drawObj(o) {
  if (o.gone) return;
  if (o.id === "tree") { spr(c, "o_branch", o.x, o.y + 4, 120); }
  else if (o.id === "rock") { spr(c, "o_rock", o.x, o.y + 6, 170); if (o.water) { c.fillStyle = "rgba(120,200,255,.75)"; c.beginPath(); c.moveTo(o.x + 30, o.y - 110); c.quadraticCurveTo(o.x + 90, o.y - 60, o.x + 120 + Math.sin(T * 8) * 4, o.y); c.lineTo(o.x + 70, o.y); c.quadraticCurveTo(o.x + 60, o.y - 60, o.x + 20, o.y - 100); c.fill(); if (Math.random() < 0.5) parts.push({ x: o.x + 100, y: o.y - 10, vx: rnd(-40, 80), vy: -rnd(50, 200), g: 600, life: 0.6, max: 0.6, col: "#bfe9ff", sz: rnd(3, 6) }); } }
  else if (o.id === "pool") { c.fillStyle = S.sweet ? "#6fc3ff" : "#7a8f4e"; c.beginPath(); c.ellipse(o.x, o.y + 6, 170, 26, 0, 0, 7); c.fill(); c.fillStyle = S.sweet ? "rgba(255,255,255,.5)" : "rgba(40,50,20,.4)"; c.beginPath(); c.ellipse(o.x - 30 + Math.sin(T) * 20, o.y + 2, 60, 6, 0, 0, 7); c.fill(); }
  else if (o.id === "pole") { c.save(); c.globalAlpha = 0.3 + 0.15 * Math.sin(T * 2); c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(o.x, o.y - 230, 70, 0, 7); c.fill(); c.restore(); spr(c, "i_pole", o.x, o.y + 6, 290); }
  const q = curQ(); const want = q && qs(q.id) === 1 && ((q.type === "steps" && q.steps[S.qp[q.id] || 0] === o.id) || (q.type === "look" && q.obj === o.id));
  const nm = R.NPCS[o.id] ? R.NPCS[o.id].name : o.id;
  tag(o.x, o.y + 28, nm, "rgba(40,30,90,.8)", "#fff", 15);
  if (Math.abs(P.x - o.x) < 95 && Math.abs(P.y - o.y) < 110) tag(o.x, o.y - (o.id === "pole" ? 310 : 150), "[살펴보기]", "rgba(255,210,63,.95)", "#2b2340", 15);
  else if (want) bubble(o.x, o.y - (o.id === "pole" ? 310 : 150), "!");
}
function drawArk() { c.save(); c.globalAlpha = 0.35 + 0.1 * Math.sin(T * 3); c.fillStyle = "#fff6c4"; c.beginPath(); c.arc(ark.x, ark.y - 60, 80, 0, 7); c.fill(); c.restore(); spr(c, "i_ark", ark.x, ark.y + 4 + Math.sin(T * 2) * 3, 110); if (!ark.done) tag(ark.x, ark.y + 26, "언약궤", "rgba(40,30,90,.8)", "#fff", 15); }
function drawTent(x, y, t) { // 환전소 천막 + 돈 깃발
  c.save();
  // 깃대와 깃발 (동전 그림)
  c.strokeStyle = "#5a3a1a"; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y - 196); c.lineTo(x, y - 262); c.stroke();
  const w = Math.sin(t * 3) * 4; c.beginPath(); c.moveTo(x + 2, y - 260); c.quadraticCurveTo(x + 30, y - 266 + w, x + 62, y - 258); c.lineTo(x + 62, y - 222); c.quadraticCurveTo(x + 30, y - 230 + w, x + 2, y - 224); c.closePath(); c.fillStyle = "#2f7d4f"; c.fill(); c.strokeStyle = "#1d4a2f"; c.lineWidth = 2; c.stroke();
  const coin = (cx, cy, r, f, s) => { c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = f; c.fill(); c.strokeStyle = s; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(cx, cy, r * 0.55, 0, 7); c.stroke(); };
  coin(x + 24, y - 241 + w * 0.5, 10, "#c9ced6", "#7c838d"); coin(x + 40, y - 242 + w * 0.5, 11, "#ffd23f", "#b8860b");
  // 천막
  c.beginPath(); c.moveTo(x - 118, y - 2); c.lineTo(x, y - 200); c.lineTo(x + 118, y - 2); c.closePath(); c.fillStyle = "#e9d3a4"; c.fill();
  c.save(); c.clip(); for (let i = -6; i < 7; i++) { c.fillStyle = i % 2 ? "#c0563f" : "#e9d3a4"; c.beginPath(); c.moveTo(x, y - 200); c.lineTo(x + i * 20, y); c.lineTo(x + (i + 1) * 20, y); c.closePath(); if (i % 2) c.fill(); } c.restore();
  c.beginPath(); c.moveTo(x - 118, y - 2); c.lineTo(x, y - 200); c.lineTo(x + 118, y - 2); c.closePath(); c.strokeStyle = "#5a3a1a"; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(x - 40, y - 2); c.lineTo(x, y - 120); c.lineTo(x + 40, y - 2); c.closePath(); c.fillStyle = "rgba(40,22,10,.55)"; c.fill();
  // 간판 '환전소'
  c.fillStyle = "#3a2410"; c.strokeStyle = "#ffd23f"; c.lineWidth = 2.5; c.beginPath(); c.roundRect ? c.roundRect(x - 52, y - 178, 104, 34, 8) : c.rect(x - 52, y - 178, 104, 34); c.fill(); c.stroke();
  c.fillStyle = "#ffe27a"; c.font = "bold 20px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("환전소", x, y - 160);
  c.restore();
}
function drawNpc(n) {
  const N = R.NPCS[n.id]; const h = N.h || 106;
  if (N.exchange) { drawTent(n.x, n.y, n.t || 0); return; } // 환전소: 천막만 (사람 없음)
  c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(n.x, n.y, 28, 7, 0, 0, 7); c.fill();
  spr(c, N.img, n.x, n.y + 4 + Math.sin(n.t * 2) * 1, h, { flip: P.x < n.x - 20 && !/^n_(donkey)$/.test(N.img) ? false : false });
  tag(n.x, n.y + 22, N.name + (N.shop ? { arms: " · 무기", wear: " · 옷", food: " · 음식" }[N.shop] : N.well ? " · 쉼터" : ""), "rgba(30,24,70,.85)", N.shop || N.well ? "#ffe27a" : "#fff", 15);
  const q = curQ(); let mk = null;
  if (q) { const st = qs(q.id);
    if (st === 0 && q.giver === n.id) mk = "!";
    else if (st === 2 && (q.turnIn || q.giver) === n.id) mk = "?";
    else if (st === 1 && ((q.type === "talk" && q.target === n.id) || (q.type === "deliver" && q.targets.includes(n.id) && !S.qp[q.id + "_" + n.id]) || ((q.type === "quiz" || q.type === "choice") && q.giver === n.id))) mk = "…"; }
  if (Math.abs(P.x - n.x) < 90 && Math.abs(P.y - n.y) < 90) tag(n.x, n.y - h - 18, "[대화]", "rgba(255,210,63,.95)", "#2b2340", 15);
  else if (mk) bubble(n.x, n.y - h - 22, mk);
}
function bubble(x, y, t) { const b = Math.sin(T * 5) * 4; c.save(); c.fillStyle = t === "?" ? "#7fd4ff" : "#ffd23f"; c.strokeStyle = "#5a3d12"; c.lineWidth = 3; c.beginPath(); c.arc(x, y + b, 16, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#2b2340"; c.font = "22px Jua"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, x, y + b + 1); c.restore(); }
function drawDrop(d) {
  const bob = d.phys || d.fall ? 0 : Math.sin(d.t * 3) * 4;
  if (d.k === "coin") { const w = Math.abs(Math.cos(d.t * 4)) * 0.8 + 0.2; c.save(); c.translate(d.x, d.y + bob); c.scale(w, 1); spr(c, "i_coin", 0, 14, 28); c.restore(); return; }
  const n = d.k === "manna" ? "i_manna" : d.k === "scroll" ? "i_scroll" : "e_" + d.k;
  c.save(); c.globalAlpha = d.life != null && d.life < 3 ? (Math.floor(d.life * 6) % 2 ? 0.4 : 1) : 1;
  c.fillStyle = "rgba(255,246,196,.35)"; c.beginPath(); c.arc(d.x, d.y + bob, 22, 0, 7); c.fill();
  spr(c, n, d.x, d.y + bob + 18, d.k === "manna" ? 34 : 40); c.restore();
}
function drawMob(m) {
  if (m.pvp) return;
  const d = m.d; if (m.x < cam.x - 200 || m.x > cam.x + VW + 200) return;
  c.save(); c.globalAlpha = (m.dead ? Math.max(0, 1 - m.fade / 1.2) : 1) * (m.spawnA != null ? m.spawnA : 1);
  if (d.move !== "fly") { c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(m.x, G, m.w * 0.35, 7, 0, 0, 7); c.fill(); }
  else { c.fillStyle = "rgba(0,0,0,.1)"; c.beginPath(); c.ellipse(m.x, G, m.w * 0.25, 5, 0, 0, 7); c.fill(); }
  const flip = m.dir !== d.face;
  let sy = 1, rot = 0;
  if (d.move === "walk" && !m.dead) sy = 1 + Math.sin(m.t * 10) * 0.03;
  if (m.k === "tumble") rot = m.x * 0.02;
  if (m.k === "whirl") sy = 1 + Math.sin(m.t * 20) * 0.04;
  if (m.warn > 0) { m.warn -= 1 / 60; c.save(); c.globalAlpha = 0.5; c.fillStyle = "#ff3b3b"; c.beginPath(); c.arc(m.x, m.y - m.h * 0.55, m.h * 0.6, 0, 7); c.fill(); c.restore(); }
  if (m === boss && m.st === "wind") { c.save(); c.globalAlpha = 0.4 + 0.3 * Math.sin(T * 30); c.fillStyle = "#ff3b3b"; c.beginPath(); c.ellipse(m.x + m.dir * 90, G, 120, 16, 0, 0, 7); c.fill(); c.restore(); }
  // 보스 몸짓: 숨쉬기 · 걸음 들썩임 · 기 모으기 떨림 · 돌진 · 내려치기
  let bx = 0, by = 0;
  if (m === boss && !m.dead) {
    const mv = Math.abs(m.x - (m._px == null ? m.x : m._px)); m._px = m.x;
    sy = 1 + Math.sin(T * 3.2) * 0.035;
    if (m.st === "walk" && mv > 0.2) { by = -Math.abs(Math.sin(T * 9)) * 12; rot = Math.sin(T * 9) * 0.05; }
    else if (m.st === "wind") { bx = Math.sin(T * 70) * 4; rot = -0.14 * m.dir; sy = 0.94; }
    else if (m.st === "charge") { rot = 0.2 * m.dir; by = -Math.abs(Math.sin(T * 16)) * 6; }
    else if (m.st === "swing") { rot = 0.32 * m.dir; }
    else if (m.st === "slam") { sy = 1.06; }
  }
  if (d.tint) c.filter = d.tint;
  spr(c, d.img, m.x + bx, (rot ? m.y - m.h / 2 : m.y + 4) + by, m.h, { flip, rot, center: !!rot, sy, flash: m.flash > 0 ? 0.8 : 0 });
  if (d.tint) c.filter = "none";
  if (m.horn > 0 || (m.stun > 0.2 && m !== boss)) { c.fillStyle = "#ffe27a"; for (let i = 0; i < 3; i++) { const a = T * 6 + i * 2.1; c.beginPath(); c.arc(m.x + Math.cos(a) * 24, m.y - m.h - 6 + Math.sin(a) * 6, 4, 0, 7); c.fill(); } }
  c.restore();
  if (!m.dead && m !== boss && m.hp < m.max && m.k !== "grumble") {
    const w = Math.max(50, m.w * 0.7), y = m.y - m.h - 16;
    c.fillStyle = "rgba(0,0,0,.55)"; c.fillRect(m.x - w / 2 - 2, y - 2, w + 4, 10); c.fillStyle = m.hp < m.max * 0.3 ? "#ff5c6c" : "#ffb347"; c.fillRect(m.x - w / 2, y, w * m.hp / m.max, 6);
    c.font = "13px Jua"; c.textAlign = "center"; c.fillStyle = "#fff"; c.strokeStyle = "rgba(0,0,0,.7)"; c.lineWidth = 3; const t = `Lv.${m.lv} ${d.name}`; c.strokeText(t, m.x, y - 6); c.fillText(t, m.x, y - 6);
  }
}
function drawP() {
  const x = P.x, y = P.y;
  c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(x, Math.min(G, groundUnder()), 30, 7, 0, 0, 7); c.fill();
  if (P.pray) { c.save(); const g = c.createLinearGradient(x, y - 260, x, y); g.addColorStop(0, "rgba(255,240,170,0)"); g.addColorStop(1, "rgba(255,240,170,.45)"); c.fillStyle = g; c.fillRect(x - 46, y - 260, 92, 260); c.restore(); }
  if (P.brave > 0) { c.save(); c.globalAlpha = 0.25 + 0.1 * Math.sin(T * 8); c.fillStyle = "#ffb347"; c.beginPath(); c.ellipse(x, y - 55, 48, 70, 0, 0, 7); c.fill(); c.restore(); }
  if (P.guard > 0) { c.save(); c.globalAlpha = 0.35; c.strokeStyle = "#bfe6ff"; c.lineWidth = 6; c.beginPath(); c.arc(x, y - 58, 72, 0, 7); c.stroke(); c.globalAlpha = 0.12; c.fillStyle = "#bfe6ff"; c.fill(); c.restore(); }
  const blink = P.inv > 0 && !P.dead && Math.floor(P.inv * 14) % 2;
  const pose = P.climb ? "climb" : !P.ground ? "jump" : Math.abs(P.vx) > 30 ? "walk" : "idle";
  if (P.dead) { c.save(); c.translate(x, y); c.rotate(-Math.PI / 2 * Math.min(1, (T % 100))); c.restore(); }
  V.draw(c, x, y, { look: S.look, eq: S.eq, wtype: SS.wt, pose: P.pray ? "idle" : pose, t: P.t, atk: P.atkT > 0 ? P.atkT / P.atkDur : -1, s: 0.92, dir: P.dir, hurt: P.hurtT > 0 || P.dead, alpha: blink ? 0.45 : 1 });
  if (P.poison > 0) { c.save(); c.globalAlpha = 0.18; c.fillStyle = "#6fff6f"; c.beginPath(); c.ellipse(x, y - 55, 42, 62, 0, 0, 7); c.fill(); c.restore(); }
  tag(x, y + 22, `Lv.${S.lv} ${S.name || "나"}`, "rgba(124,92,255,.92)", "#fff", 15);
}
function groundUnder() { let g = G; for (const [x, y, w] of plats) if (P.x > x && P.x < x + w && y >= P.y - 2 && y < g) g = y; return g; }
function drawShot(s) {
  c.save(); c.translate(s.x, s.y);
  if (s.k === "arrow" || s.k === "earrow") { c.rotate(Math.atan2(s.vy, s.vx)); c.strokeStyle = s.foe ? "#5a3418" : "#7a5230"; c.lineWidth = 4; c.beginPath(); c.moveTo(-30, 0); c.lineTo(14, 0); c.stroke(); c.fillStyle = "#c9ccd6"; c.beginPath(); c.moveTo(22, 0); c.lineTo(12, -6); c.lineTo(12, 6); c.fill(); c.fillStyle = s.foe ? "#c0392b" : "#fff"; c.fillRect(-32, -4, 8, 8); }
  else if (s.k === "stone") { c.fillStyle = "#9a9a9a"; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.strokeStyle = "#555"; c.lineWidth = 2; c.stroke(); }
  else if (s.k === "orb") { const g = c.createRadialGradient(0, 0, 2, 0, 0, 22); g.addColorStop(0, "#fff"); g.addColorStop(0.4, "#bfe0ff"); g.addColorStop(1, "rgba(120,170,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 22, 0, 7); c.fill(); }
  else if (s.k === "pray") { const g = c.createRadialGradient(0, 0, 2, 0, 0, 24); g.addColorStop(0, "#fff"); g.addColorStop(0.5, "#ffe9a0"); g.addColorStop(1, "rgba(255,230,150,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 24, 0, 7); c.fill(); }
  else if (s.k === "wave") { c.fillStyle = "rgba(210,170,120,.85)"; c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(0, -60, 30, 0); c.fill(); }
  c.restore();
}
function drawPart(p) {
  const k = Math.max(0, p.life / p.max);
  c.save();
  switch (p.ty) {
    case "arc": { c.translate(p.x, p.y); c.scale(p.dir, 1); c.globalAlpha = k; c.strokeStyle = "#fff"; c.lineWidth = 10 * k + 2; c.lineCap = "round"; c.beginPath();
      if (p.sp) { c.moveTo(10, 0); c.lineTo(p.r, 0); } else c.arc(0, 10, p.r, -1.6 + (1 - k) * 0.6, 0.5 + (1 - k) * 0.6); c.stroke(); c.globalAlpha = k * 0.4; c.strokeStyle = "#ffe27a"; c.lineWidth = 20 * k; c.stroke(); break; }
    case "spin": c.translate(p.x, p.y); c.globalAlpha = k; c.strokeStyle = "#fff"; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 150 * (1.2 - k * 0.4), T * 20, T * 20 + 4); c.stroke(); break;
    case "ring": c.globalAlpha = k; c.strokeStyle = p.col; c.lineWidth = 8; c.beginPath(); c.arc(p.x, p.y, (p.big ? 460 : 120) * (1 - k) + 20, 0, 7); c.stroke(); break;
    case "wave": c.globalAlpha = k; c.fillStyle = "rgba(255,230,160,.5)"; c.beginPath(); c.ellipse(p.x + p.dir * 420 * (1 - k), p.y, 50, 90, 0, 0, 7); c.fill(); break;
    case "pillar": { const h = 420; const g = c.createLinearGradient(0, p.y - h, 0, p.y); g.addColorStop(0, "rgba(255,120,30,0)"); g.addColorStop(0.5, "rgba(255,160,40,.85)"); g.addColorStop(1, "rgba(255,240,170,.95)"); c.globalAlpha = Math.min(1, k * 2); c.fillStyle = g; const w = 90 + Math.sin(T * 30) * 8; c.fillRect(p.x - w / 2, p.y - h, w, h); if (Math.random() < 0.9) parts.push({ x: p.x + rnd(-40, 40), y: p.y - rnd(0, 300), vx: rnd(-30, 30), vy: -rnd(100, 300), life: 0.6, max: 0.6, col: "#ffb347", sz: rnd(3, 7), ty: "glow" }); break; }
    case "beam": { const g = c.createLinearGradient(0, p.y - 600, 0, p.y); g.addColorStop(0, "rgba(255,240,170,0)"); g.addColorStop(1, "rgba(255,240,170,.6)"); c.globalAlpha = k; c.fillStyle = g; c.fillRect(p.x - 70, p.y - 600, 140, 600); break; }
    case "flood": { c.globalAlpha = Math.min(1, k * 1.5); c.fillStyle = "rgba(60,150,230,.85)"; const w = 900 * (1 - k * 0.6); c.beginPath(); c.moveTo(p.x - w, G + 40); for (let x = p.x - w; x <= p.x + w; x += 30) c.lineTo(x, G - 220 * Math.min(1, (1 - k) * 3) - Math.sin(x * 0.02 + T * 6) * 20); c.lineTo(p.x + w, G + 40); c.fill(); break; }
    case "glow": c.globalAlpha = k; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.sz * (0.5 + k * 0.5), 0, 7); c.fill(); c.globalAlpha = k * 0.3; c.beginPath(); c.arc(p.x, p.y, p.sz * 2.2, 0, 7); c.fill(); break;
    case "line": c.globalAlpha = k; c.strokeStyle = p.col; c.lineWidth = p.sz; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); c.stroke(); break;
    case "puff": c.globalAlpha = k * 0.7; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.sz * (1.6 - k * 0.6), 0, 7); c.fill(); break;
    case "plus": c.globalAlpha = k; c.fillStyle = p.col; c.fillRect(p.x - 6, p.y - 2, 12, 4); c.fillRect(p.x - 2, p.y - 6, 4, 12); break;
    case "conf": c.globalAlpha = Math.min(1, k * 2); c.fillStyle = p.col; c.translate(p.x, p.y); c.rotate(p.life * 8); c.fillRect(-p.sz / 2, -p.sz / 4, p.sz, p.sz / 2); break;
    default: c.globalAlpha = k; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.sz, 0, 7); c.fill();
  }
  c.restore();
}
function drawNum(n) {
  const k = n.t / 1.1, y = n.y - n.t * 60 - (n.t < 0.15 ? 0 : 0), s = n.crit ? 1.5 - Math.min(0.3, n.t) : n.t < 0.1 ? 1.3 : 1;
  c.save(); c.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4; c.translate(n.x, y); c.scale(s, s);
  c.font = `${n.sm ? 18 : n.crit ? 30 : 24}px Jua`; c.textAlign = "center"; c.lineWidth = 5; c.strokeStyle = "rgba(30,20,50,.9)"; c.strokeText(String(n.v), 0, 0); c.fillStyle = n.col || "#fff"; c.fillText(String(n.v), 0, 0);
  if (n.crit) { c.font = "15px Jua"; c.strokeText("치명타!", 0, -24); c.fillStyle = "#ffe27a"; c.fillText("치명타!", 0, -24); }
  c.restore();
}
function tag(x, y, t, bg, fg, sz = 16) {
  c.save(); c.font = `${sz}px Jua`; c.textAlign = "center"; c.textBaseline = "middle"; const w = c.measureText(t).width + 14;
  c.fillStyle = bg; V.rr(c, x - w / 2, y - sz * 0.7, w, sz * 1.4, sz * 0.5); c.fill(); c.fillStyle = fg; c.fillText(t, x, y + 1); c.restore();
}
function guide() {
  const tg = target(); if (!tg || tg.x == null || P.dead) return;
  if (tg.z != null && tg.z !== zi) return;
  const sx = tg.x - cam.x;
  if (sx > 40 && sx < VW - 40) {
    if (Math.abs(tg.x - P.x) < 70 && Math.abs((tg.y || G) - P.y) < 100) return;
    const y = (tg.y || G) - (tg.npc ? 175 : 120) + Math.sin(T * 5) * 8;
    if (tg.npc) return; // NPC는 머리 위 말풍선으로
    c.save(); c.fillStyle = "#ffd23f"; c.strokeStyle = "#7a4b00"; c.lineWidth = 3; c.beginPath(); c.moveTo(tg.x - 16, y - 22); c.lineTo(tg.x + 16, y - 22); c.lineTo(tg.x, y); c.closePath(); c.fill(); c.stroke(); c.restore();
  } else {
    const left = sx < 0, x = cam.x + (left ? 34 : VW - 34), y = cam.y + VH * 0.5 + Math.sin(T * 5) * 6;
    c.save(); c.fillStyle = "rgba(255,210,63,.95)"; c.strokeStyle = "#7a4b00"; c.lineWidth = 3; c.beginPath();
    if (left) { c.moveTo(x - 20, y); c.lineTo(x + 8, y - 20); c.lineTo(x + 8, y + 20); } else { c.moveTo(x + 20, y); c.lineTo(x - 8, y - 20); c.lineTo(x - 8, y + 20); }
    c.closePath(); c.fill(); c.stroke(); c.restore();
  }
}
function drawAmb(W, H) {
  if (!amb.length) return;
  const fx = Z.fx;
  for (const a of amb) {
    if (mode === "play") {
      if (fx === "dust") { a.x += 0.02 * a.s / 60 * 3; a.y += Math.sin(T + a.p) * 0.0005; }
      else if (fx === "spray") { a.y += 0.012 * a.s; a.x += (a.x < 0.5 ? 0.002 : -0.002); }
      else if (fx === "leaf") { a.y += 0.0025 * a.s; a.x += Math.sin(T * 1.5 + a.p) * 0.002; }
      else if (fx === "manna") { a.y += 0.0015 * a.s; a.x += Math.sin(T + a.p) * 0.0008; }
      else if (fx === "ember") { a.y -= 0.002 * a.s; a.x += Math.sin(T * 2 + a.p) * 0.001; }
      if (a.y > 1.05 || a.y < -0.06 || a.x > 1.05) Object.assign(a, newAmb(false), fx === "dust" ? { x: -0.03, y: Math.random() } : {});
    }
    const x = a.x * W, y = a.y * H;
    c.save();
    if (fx === "dust") { c.globalAlpha = 0.35; c.fillStyle = "#f3dcae"; c.beginPath(); c.arc(x, y, 2 * a.s, 0, 7); c.fill(); }
    else if (fx === "spray") { c.globalAlpha = 0.5; c.strokeStyle = "#dff3ff"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 10 * a.s); c.stroke(); }
    else if (fx === "leaf") { c.translate(x, y); c.rotate(T * 2 + a.p); c.globalAlpha = 0.8; c.fillStyle = "#7cc85a"; c.beginPath(); c.ellipse(0, 0, 6 * a.s, 3 * a.s, 0, 0, 7); c.fill(); }
    else if (fx === "manna") { c.globalAlpha = 0.6 + 0.4 * Math.sin(T * 3 + a.p); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, 2.2 * a.s, 0, 7); c.fill(); }
    else if (fx === "ember") { c.globalAlpha = 0.7; c.fillStyle = a.p > 3 ? "#ffb347" : "#ff7a3c"; c.beginPath(); c.arc(x, y, 2 * a.s, 0, 7); c.fill(); }
    else if (fx === "star") { c.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(T * 1.5 + a.p)); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y * 0.5, 1.4 * a.s, 0, 7); c.fill(); }
    c.restore();
  }
}

// ---------- 고리 ----------
let last = 0, running = false;
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
  if (mode !== "off" && Z) { update(dt); draw(); }
  requestAnimationFrame(loop);
}
function sim(n = 60, dt = 1 / 60) { for (let i = 0; i < n; i++) update(dt); draw(); }
function boot() {
  cv = $("cv"); c = cv.getContext("2d");
  addEventListener("resize", () => setTimeout(resize, 60)); resize();
  addEventListener("keydown", e => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const k = KMAP[e.code]; if (k && mode === "play") { e.preventDefault(); press(k, true); }
    if (mode === "play") { if (e.code === "KeyQ") eat(); if (e.code === "KeyM") UI().map(); if (e.code === "KeyI" || e.code === "KeyB") UI().bag(); if (e.code === "Escape") UI().menu(); }
  });
  addEventListener("keyup", e => { const k = KMAP[e.code]; if (k) press(k, false); });
  addEventListener("blur", () => Object.keys(keys).forEach(k => keys[k] = false));
  requestAnimationFrame(loop);
}
// 음식 먹기
function eat(id) {
  if (!id) { const miss = SS.hp - S.hp; const foods = ["bread", "figs", "pomegranate"].filter(k => S.inv[k] > 0); if (!foods.length) { if (S.inv.honey > 0) id = "honey"; else { A && A.sfx("no"); toast("먹을 것이 없어요. 상점에서 떡을 사요!"); return false; } } else id = foods.find(k => R.ITEMS[k].hp * SS.food >= miss) || foods[foods.length - 1]; }
  const it = R.ITEMS[id]; if (!S.inv[id]) return false;
  S.inv[id]--; if (!S.inv[id]) delete S.inv[id];
  if (it.hp) { heal(it.hp * SS.food); if (id === "pomegranate") P.poison = 0; }
  if (it.fp) { gainFP(it.fp); nums.push({ x: P.x, y: P.y - 150, v: `신앙심 +${it.fp}`, t: 0, col: "#9fd8ff", sm: 1 }); }
  A && A.sfx("heal"); UI().hud(); save(); return true;
}
// 장비
function canUse(id) { const it = R.ITEMS[id]; if (!it) return false; if (S.admin) return true; if (it.lv && S.lv < it.lv) return false; if (it.slot === "weapon" && !CLS().wt.includes(it.wt)) return false; return true; }
function equip(id) { const it = R.ITEMS[id]; if (!it || !S.inv[id] || !canUse(id)) return false; const old = S.eq[it.slot]; S.inv[id]--; if (!S.inv[id]) delete S.inv[id]; if (old) S.inv[old] = (S.inv[old] || 0) + 1; S.eq[it.slot] = id; recalc(); A && A.sfx("equip"); save(); UI().hud(); return true; }
function unequip(slot) { const id = S.eq[slot]; if (!id || slot === "weapon") return false; S.inv[id] = (S.inv[id] || 0) + 1; delete S.eq[slot]; recalc(); A && A.sfx("equip"); save(); UI().hud(); return true; }
const price = id => Math.max(1, Math.round(R.ITEMS[id].price * (R.ITEMS[id].slot === "food" ? 1 : 1.5) * (1 - SS.disc)));
const wealth = () => S.coin + 500 * (S.silver || 0) + 1000 * (S.gold || 0);
// 값: 처음 마을(0단계)·음식은 세겔, 엘림부터 파는 물건(1~2단계)은 은화, 고급(3단계)은 금화
const VAL = { coin: 1, silver: 500, gold: 1000 };
function cost(id) { const it = R.ITEMS[id], p = price(id);
  if (it.slot === "food" || !it.tier) return { cur: "coin", n: p };
  if (it.tier <= 2) return { cur: "silver", n: Math.max(1, Math.ceil(p / 150)) };
  return { cur: "gold", n: Math.max(1, Math.ceil(p / 600)) }; }
const owned = id => (S.inv[id] || 0) + (S.eq[R.ITEMS[id].slot] === id ? 1 : 0);
const afford = (id, n = 1) => { const c = cost(id); return wealth() >= c.n * n * VAL[c.cur]; };
function pay(cur, n) {
  if (cur === "coin") { while (S.coin < n && (S.silver || 0) > 0) { S.silver--; S.coin += 500; } while (S.coin < n && (S.gold || 0) > 0) { S.gold--; S.coin += 1000; } S.coin -= n; return; }
  S.silver = S.silver || 0; S.gold = S.gold || 0;
  if (cur === "silver") { while (S.silver < n && S.gold > 0) { S.gold--; S.silver += 2; } while (S.silver < n) { S.coin -= 500; S.silver++; } S.silver -= n; return; }
  while (S.gold < n && S.silver >= 2) { S.silver -= 2; S.gold++; } while (S.gold < n && S.silver > 0 && S.coin >= 500) { S.silver--; S.coin -= 500; S.gold++; } while (S.gold < n) { S.coin -= 1000; S.gold++; } S.gold -= n;
}
function buy(id, n = 1) { const it = R.ITEMS[id], c = cost(id);
  if (it.slot !== "food" && owned(id) + n > 3) { A && A.sfx("no"); return "max"; }
  if (!afford(id, n)) { A && A.sfx("no"); return false; }
  pay(c.cur, c.n * n); S.inv[id] = (S.inv[id] || 0) + n; A && A.sfx("buy"); save(); UI().hud(); return true; }
function sell(id) { if (!S.inv[id]) return false; S.inv[id]--; if (!S.inv[id]) delete S.inv[id]; const v = Math.max(1, Math.floor(R.ITEMS[id].price * 0.4)); S.coin += v; A && A.sfx("coin"); save(); UI().hud(); return v; }
// ---------- 무술대회 시합장 ----------
let arenaHp = null;
function enterArena(a, side) {
  if (!node || !node.arena) arenaHp = S.hp;
  recalc(); S.hp = SS.hp; P.dead = false; mode = "play";
  enter(a, 0, side < 0 ? 220 : a.zones[0].w - 220); P.dir = side < 0 ? 1 : -1; P.inv = 2;
  UI().banner(a.name, side < 0 ? "빨강 팀 · 상대 팀을 모두 쓰러뜨려요!" : "파랑 팀 · 상대 팀을 모두 쓰러뜨려요!");
}
function leaveArena() {
  if (!node || !node.arena) return; mobs = mobs.filter(m => !m.pvp); P.dead = false; const keepHp = arenaHp; arenaHp = null; mode = "play";
  enter(S.node || "camp", S.zone || 0, S.x || null); recalc(); S.hp = keepHp != null ? Math.max(1, Math.min(SS.hp, keepHp)) : SS.hp; UI().hud();
}
function pvpSync(list) {
  const seen = {};
  for (const e of list) { seen[e.u] = 1; let m = mobs.find(m => m.pvp === e.u);
    if (!m) { m = { id: "p_" + e.u, pvp: e.u, k: "pvp", d: { name: e.n, h: 150, move: "walk", face: 1 }, lv: 1, x: e.x, y: e.y, hp: 100, max: 100, df: 8, w: 80, h: 150, dir: 1, t: 0, flash: 0, stun: 0, kbv: 0, hitCd: 0, dead: false, fade: 0 }; mobs.push(m); }
    m.x = e.x; m.y = e.y; m.dead = !!e.dead; m.hp = e.h; }
  mobs = mobs.filter(m => !m.pvp || seen[m.pvp]);
  if (Math.random() < 1 / 900 && Z && drops.filter(d => d.arena).length < 2) drops.push({ k: Math.random() < 0.6 ? "pomegranate" : "honey", x: Z.w / 2 + rnd(-200, 200), y: G - 300, vx: 0, vy: 0, fall: 1, t: 0, life: 20, arena: 1 });
}
// 선물 주고받기 (세겔·은화·금화·아이템)
function giftOut(kind, n) {
  n = Math.max(1, Math.floor(n)); if (kind === "coin") { if (S.coin < n) return false; S.coin -= n; }
  else if (kind === "silver" || kind === "gold") { if ((S[kind] || 0) < n) return false; S[kind] -= n; }
  else { if (!R.ITEMS[kind] || (S.inv[kind] || 0) < n) return false; S.inv[kind] -= n; if (!S.inv[kind]) delete S.inv[kind]; }
  save(); UI().hud(); return true;
}
function giftIn(kind, n) {
  n = Math.max(1, Math.floor(n)); if (kind === "coin") S.coin += n; else if (kind === "silver" || kind === "gold") S[kind] = (S[kind] || 0) + n; else if (R.ITEMS[kind]) S.inv[kind] = (S.inv[kind] || 0) + n; else return "";
  A && A.sfx("buy"); save(); UI().hud(); return kind === "coin" ? `${n}세겔` : kind === "silver" ? `은화 ${n}개` : kind === "gold" ? `금화 ${n}개` : `${R.ITEMS[kind].name} ${n}개`;
}
// 운영자 히든 캐릭터 (주빌리)
function showLv() { return S && S.admin ? (S.vlv || 1) : S ? S.lv : 1; }
function showExp() { return S && S.admin ? (S.vexp || 0) : S ? S.exp : 0; }
function makeAdmin() {
  S.admin = 1; S.lv = 999; S.exp = 0; S.vlv = 1; S.vexp = 0; S.gold = (S.gold || 0) + 1000;
  Object.keys(R.ITEMS).forEach(id => { if (R.ITEMS[id].slot === "weapon") S.inv[id] = Math.max(1, S.inv[id] || 0); });
  recalc(); S.hp = SS.hp; S.fp = SS.fp; save(); UI().hud(); UI().banner("주빌리", "운영자 캐릭터 · Lv.1부터 보통처럼 레벨이 올라가 보여요");
}
function rename(n) { S.name = n; save(); UI().hud(); }
function reward(exp, coin, item, n = 1) { if (exp) gainExp(exp); if (coin) { S.coin += coin; nums.push({ x: P.x, y: P.y - 180, v: `+${coin} 세겔`, t: 0, col: "#ffd23f", sm: 1 }); } if (item && R.ITEMS[item]) S.inv[item] = (S.inv[item] || 0) + n; save(); UI().hud(); }
// ---------- 함께하기(NET) ----------
const ST = { walk: 0, wind: 1, swing: 2, charge: 3, slam: 4 };
function netMobs() {
  const m = mobs.filter(m => m.k !== "grumble" && !m.pvp && !(m.dead && m.fade > 1)).map(m => [m.id, m.k, m.lv, Math.round(m.x), Math.round(m.y), Math.round(m.hp), Math.round(m.max), m.dir, m.dead ? 1 : 0, ST[m.st] || 0, m === boss ? 1 : 0, m.rage ? 1 : 0]);
  const s = shots.filter(s => s.foe).map(s => { if (!s.id) s.id = Math.random().toString(36).slice(2, 7); return [s.id, s.k, Math.round(s.x), Math.round(s.y), Math.round(s.vx), Math.round(s.vy), s.g || 0, Math.round(s.dmg), Math.round(s.life * 100) / 100]; });
  return { m, s };
}
const netHitShots = new Set();
function netApply(list, sl) {
  const byId = {}; list.forEach(e => byId[e[0]] = e);
  for (const m of mobs) {
    if (!m.net) continue; const e = byId[m.id];
    if (!e) { if (!m.dead) { m.dead = true; m.fade = 1.3; } continue; }
    m.tx = e[3]; m.ty = e[4]; m.hp = Math.min(m.hp, e[5]); m.max = e[6]; m.dir = e[7]; m.st = e[9]; m.rage = e[11];
    if (e[8] && !m.dead) kill(m, !m.hitBy);
    delete byId[m.id];
  }
  for (const e of Object.values(byId)) {
    if (e[8] || !R.MOBS[e[1]]) continue;
    const m = mkMob(e[1], e[2], e[3], e[4]); Object.assign(m, { id: e[0], net: 1, tx: e[3], ty: e[4], hp: e[5], max: e[6], dir: e[7], st: e[9], rage: e[11], spawnA: 0 });
    if (e[10]) { m.boss = 1; boss = m; boss.x1 = Z.boss ? Z.boss.arena[0] : 0; boss.x2 = Z.boss ? Z.boss.arena[1] : Z.w; hands = Z.hill ? 1 : 0.4; A && A.play("battle"); UI().banner(m.d.name, "친구들과 함께 무찔러요!"); }
    mobs.push(m);
  }
  if (boss && boss.net && boss.dead) { boss = null; UI().boss(null); }
  // 적의 화살·충격파
  shots = shots.filter(s => !s.net);
  for (const e of sl) { if (netHitShots.has(e[0])) continue; shots.push({ id: e[0], net: 1, foe: 1, k: e[1], x: e[2], y: e[3], vx: e[4], vy: e[5], g: e[6], dmg: e[7], life: e[8] }); }
  if (netHitShots.size > 300) netHitShots.clear();
}
function netHit(id, d, dir) {
  const m = mobs.find(m => m.id === id && !m.dead); if (!m) return;
  m.hp -= d; m.flash = 0.14; if (m !== boss) { m.stun = Math.max(m.stun, 0.2); m.kbv = dir * 200; }
  nums.push({ x: m.x + rnd(-10, 10), y: m.y - m.h - 6, v: Math.round(d), t: 0, col: "#9fe8ff" });
  if (m.hp <= 0) kill(m, !m.hitBy);
}
function netRole(r) {
  if (r === "guest") { mobs = mobs.filter(m => m.k === "grumble"); if (boss) { boss = null; UI().boss(null); } shots = shots.filter(s => !s.foe); }
  else mobs.forEach(m => { if (!m.net) return; m.net = 0; m.vy = 0; m.by = m.y; m.cd = rnd(1, 3);
    if (m.boss && Z.boss) { boss = m; m.x1 = Z.boss.arena[0]; m.x2 = Z.boss.arena[1]; m.st = "walk"; m.age = 0; return; }
    const sp = spawners.find(s => s.k === m.k && m.x > s.x1 - 260 && m.x < s.x2 + 260) || spawners.find(s => s.k === m.k);
    if (sp) { m.sp = sp; m.x1 = sp.x1; m.x2 = sp.x2; } else { m.x1 = 40; m.x2 = Z.w - 40; } });
}
function netEv(k, v, from) {
  if (!P || P.dead) return;
  if (k === "heal") { heal(SS.hp * Math.min(0.6, v)); P.poison = 0; toast(`${from}의 기도로 회복했어요!`); for (let i = 0; i < 16; i++) parts.push({ x: P.x + rnd(-40, 40), y: P.y - rnd(0, 100), vx: 0, vy: -rnd(30, 90), life: 1.2, max: 1.2, col: "#f0e6ff", sz: rnd(4, 9), ty: "glow" }); }
  if (k === "gift") return;
  if (k === "pvp") { if (node && node.arena && !P.dead) hurtP(v, P.x + (Math.random() < 0.5 ? -40 : 40), { kb: 1 }); return; }
  if (k === "hot") { P.hot = 6; toast(`${from}이(가) 나를 위해 중보 기도해요!`); }
  if (k === "buffA") { P.buffA = 10; toast(`${from} 덕분에 공격 +30%!`); }
  if (k === "buffD") { P.buffD = 10; heal(SS.hp * Math.min(0.3, v || 0)); toast(`${from}의 축복! 방어 +35%`); }
}
function newGame(o) {
  S = fresh(); S.name = o.name; S.cls = o.cls; S.look = o.look; S.seen = true;
  const c0 = CLS(); S.eq = Object.assign({ body: "tunic" }, c0.start); S.inv = { bread: 2 };
  recalc(); S.hp = SS.hp; S.fp = Math.round(SS.fp * 0.5); save();
  if (String(o.name || "").trim() === "주빌리" && window.NET) NET.claimJubilee().then(ok => { if (ok) makeAdmin(); else { rename("새친구"); UI().toast("'주빌리'는 쓸 수 없는 이름이에요. 가방 > 꾸미기에서 이름을 바꿔요."); } });
}
function cont() { S = load(); if (!S) return false; if (!S.eq.weapon) S.eq.weapon = CLS().start.weapon; recalc(); if (S.hp <= 0) S.hp = SS.hp; return true; }

return {
  boot, sim, enter, travel, ownUnlocked, reach, get slot() { return SLOT; }, cheat, cheatClear, cheatLv, partyDone, cost, afford, owned, unlocked, NODE, load, save, wipe, newGame, cont, recalc, need, eat, equip, unequip, buy, sell, price, canUse, keys, press, respawn, target, curQ, qs, CLS,
  get S() { return S; }, get SS() { return SS; }, get P() { return P; }, get node() { return node; }, get zi() { return zi; }, get mode() { return mode; }, set mode(v) { mode = v; },
  get mobs() { return mobs; }, get boss() { return boss; }, get hands() { return hands; }, actLabel, resize, fb, img, ok, setQ, complete, get drops() { return drops; }, get objs() { return objs; }, useObj, talkTo, tag, shareExp: n => gainExp(n, true), netMobs, netApply, netHit, netRole, netEv, skill, enterArena, leaveArena, reward, need, giftOut, giftIn, makeAdmin, rename, showLv, showExp, setServer, get server() { return SRV; }
};
})();
