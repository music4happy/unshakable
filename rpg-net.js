// ===== 언쉐이커블 함께하기: 방 코드 · 채팅 · 연합(파티) · 함께 싸우기 =====
// 서버: Firebase Realtime Database (익명 로그인). 대화는 30초 뒤 지워지고 저장하지 않습니다.
window.NET = (() => {
"use strict";
const CFG = {
  apiKey: "AIzaSyAOmhhgKD6iq8WOBs6297WcpH6Whby_MDw",
  authDomain: "unshakable-kium.firebaseapp.com",
  databaseURL: "https://unshakable-kium-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "unshakable-kium",
  appId: "1:712709109702:web:adee38a121acac8ecea4c7"
};
const M = () => window.GM, U = () => window.UI, V = () => window.AV;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const QUICK = ["안녕!", "같이 가자!", "도와줘!", "고마워!", "잘했어!", "여기로 와!", "보스 잡자!", "힐 해 줄게!", "잠깐만!", "아멘!", "화이팅!", "미안해", "잘 가!"];
const CODE_CH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAXP = 7;
let HOME = "AMEN7", SRVID = "chak", SRVNAME = "착한이웃 서버"; // 서버(교회)마다 늘 열려 있는 방
function useServer(s) { if (!s) return; HOME = s.room; SRVID = s.id; SRVNAME = s.name; }
let homeTried = false;
const homeOff = () => { try { return localStorage.getItem("unshakable-home") === "off"; } catch (e) { return false; } };
const setHome = v => { try { localStorage.setItem("unshakable-home", v); } catch (e) {} };

// ---------- 말 거르기 ----------
const BAD = ["시발", "씨발", "씨바", "시바", "ㅅㅂ", "ㅆㅂ", "ㅅㅃ", "병신", "븅신", "ㅂㅅ", "개새", "새끼", "색기", "새기", "존나", "졸라", "ㅈㄴ", "지랄", "ㅈㄹ", "미친", "미췬", "ㅁㅊ", "닥쳐", "꺼져", "좆", "엿먹", "느금", "니애미", "니엄마", "애미", "애비", "섹스", "야동", "등신", "멍청이", "찐따", "죽어", "죽을래", "fuck", "shit", "bitch", "sex", "porn", "damn"];
const SEP = "[\\s\\d!@#$%^&*()_+=\\-.,~`'\"?/\\\\|<>:;\\[\\]{}ㆍ·]*";
const BADRE = BAD.map(w => new RegExp(w.split("").map(ch => ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(SEP), "gi"));
const PII = /((\d[\s\-.]*){7,})|(https?:|www\.|\.com|\.kr|\.net|\.me|@)|(카톡|카카오|오픈채팅|오픈톡|인스타|아이디|전화번호|폰번호|핸드폰|집주소|사는곳|사는 곳)/i;
function clean(s) {
  s = String(s || "").replace(/[\u0000-\u001f\u200b-\u200f]/g, "").trim().slice(0, 60);
  if (!s) return { text: "" };
  if (PII.test(s)) return { blocked: true, text: "" };
  let out = s; BADRE.forEach(re => { out = out.replace(re, m => "♡".repeat(Math.min(3, m.length))); });
  return { text: out };
}
function cleanName(n) { const r = clean(n); const t = (r.text || "").slice(0, 10); return !t || r.blocked || /♡/.test(t) ? "친구" : t; }

// ---------- Firebase ----------
let fb = null, app = null, db = null, uid = null, offset = 0, initP = null;
const now = () => Date.now() + offset;
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("인터넷 연결을 확인해 주세요.")); document.head.appendChild(s); }); }
function init() {
  if (initP) return initP;
  initP = (async () => {
    const b = "https://www.gstatic.com/firebasejs/10.12.2/";
    if (!window.firebase) await loadScript(b + "firebase-app-compat.js");
    await loadScript(b + "firebase-auth-compat.js"); await loadScript(b + "firebase-database-compat.js");
    fb = window.firebase; const t2 = /[?&]t2=1/.test(location.search);
    app = fb.apps.find(a => a.name === (t2 ? "t2" : "[DEFAULT]")) || (t2 ? fb.initializeApp(CFG, "t2") : fb.initializeApp(CFG));
    const cr = await app.auth().signInAnonymously(); uid = cr.user.uid; db = app.database();
  })().catch(e => { initP = null; throw e; });
  return initP;
}
const TS = () => fb.database.ServerValue.TIMESTAMP;

// ---------- 방 상태 ----------
let code = null, room = null, joined = false, host = null, members = {}, muted = {}, qonly = false;
let zone = null, zpos = {}, others = {}, posRef = null, zRefs = [], lastPos = "", lastMem = "", role = "solo";
let chat = [], bubbles = {}, lastChat = 0, lastText = "", chatOpen = false, chatTab = "all";
let netMobT = 0, lastSnap = 0, pendingRoom = null, panelOpen = false, myChat = [];
const myPt = () => (members[uid] && members[uid].pt) || "";
const ptOf = u => (members[u] && members[u].pt) || "";
function sameParty(a, b) { if (a === b) return true; const pa = ptOf(a) || null, pb = ptOf(b) || null; return (pa && (pa === pb || pa === b)) || (pb && pb === a) || false; }
const partyIds = () => Object.keys(members).filter(u => u !== uid && sameParty(uid, u) && (myPt() || ptOf(u)));
function zoneKey() { const g = M(); return g && g.node ? g.node.id + "_" + g.zi : null; }
function genCode() { let c = ""; for (let i = 0; i < 5; i++) c += CODE_CH[Math.floor(Math.random() * CODE_CH.length)]; return c; }
function lookStr() { const g = M(); return JSON.stringify({ l: g.S.look, e: g.S.eq, w: g.SS.wt, c: g.S.cls }); }
function memData() { const g = M(); const d = { n: g.S.admin ? "주빌리" : cleanName(g.S.name), z: zoneKey() || "-", lv: g.showLv ? g.showLv() : g.S.lv, lk: lookStr(), h: Math.round(100 * g.S.hp / g.SS.hp), pt: myPt(), pg: g.reach ? g.reach() : 0, rd: !!myReady, t: TS() }; const k = getPw(SRVROOM()); if (k && code === HOME) d.k = k; return d; }
// ---------- 서버 비밀번호 ----------
const SRVROOM = () => HOME;
const pwKey = room => "unshakable-pw@" + room;
function getPw(room) { try { return localStorage.getItem(pwKey(room)) || ""; } catch (e) { return ""; } }
function hasPw(s) { return !!getPw(s.room); }
async function checkPw(s, pw) {
  pw = String(pw || "").trim(); if (!pw) return false;
  await init();
  try { await db.ref("pwchk/" + s.room + "/" + uid).set(pw); try { localStorage.setItem(pwKey(s.room), pw); } catch (e) {} return true; }
  catch (e) { return false; }
}
async function setSrvPw(pw) {
  pw = String(pw || "").trim(); if (pw.length < 2 || pw.length > 20) { U().toast("비밀번호는 2~20글자로 해 주세요."); return false; }
  await init();
  try { await db.ref("srvpw/" + HOME).set(pw); try { localStorage.setItem(pwKey(HOME), pw); } catch (e) {} if (joined && code === HOME) await room.child("members/" + uid + "/k").set(pw); U().toast("서버 비밀번호를 바꿨어요. 친구들에게 새 비밀번호를 알려 주세요."); return true; }
  catch (e) { U().toast("비밀번호를 바꿀 수 없어요 (주빌리만 바꿀 수 있어요)."); return false; }
}
// ---------- 연합 진도 맞추기 ----------
// 연합게임: 연합 친구 모두가 '연합게임 시작'을 눌러야 시작돼요
let myReady = false, pStarted = false;
// 방에 들어오면 모두 비하히롯 진영으로 모여요
function gather() { const g = M(); if (!g || !g.node || g.node.id === "camp" || !g.travel) return; U().toast("친구들과 비하히롯 진영에 모여요!"); setTimeout(() => g.travel("camp"), 800); }
function partyStarted() { if (!joined || !myReady) return false; const ids = partyIds(); return ids.length > 0 && ids.every(u => members[u] && members[u].rd); }
function mobScale() { if (!partyStarted()) return 1; return Math.min(7, 1 + partyIds().filter(u => zpos[u]).length); }
function setReady(v) { myReady = !!v; memUpdate(true); }
function partyCap() {
  if (!joined || !partyStarted()) return null; const ids = partyIds(); if (!ids.length) return null;
  const vals = ids.map(u => members[u] && members[u].pg).filter(v => typeof v === "number"); if (!vals.length) return null;
  const own = M().reach ? M().reach() : 999; return Math.min(own, ...vals);
}
let lastCap = null;
// 아직 연합이 없는 사람들(free)이 2명 이상이고 모두 준비하면 연합이 돼요
function freeIds() { return Object.keys(members).filter(u => !ptOf(u)); }
function tryStart() {
  if (!joined || myPt() || !myReady) return;
  const free = freeIds(); if (!free.includes(uid)) return;
  if (free.length >= 2 && free.every(u => u === uid ? myReady : members[u] && members[u].rd)) {
    const pt = free.slice().sort()[0]; room.child("members/" + uid).update({ pt, rd: true, t: TS() }).catch(() => {});
  }
}
// 연합원 추가: 연합원이 아닌 친구를 초대 (비하히롯 진영에서 만나면 물어봐요)
function invite(u) { if (!partyStarted() || ptOf(u)) return; if (partyCount(myPt()) >= MAXP) return U().toast(`연합은 ${MAXP}명까지예요.`); sendEv(u, { k: "pinv" }); U().toast(`${cleanName((members[u] || {}).n || "친구")}을(를) 연합원으로 추가했어요!`); }
const asked = {};
function askInvite() {
  const g = M(); if (!partyStarted() || !g || !g.node || g.node.id !== "camp" || $("pinvC")) return;
  const u = Object.keys(members).find(x => x !== uid && !ptOf(x) && zpos[x] && !asked[x]); if (!u) return; asked[u] = true;
  const nm = cleanName((members[u] || {}).n || "친구");
  const d = document.createElement("div"); d.id = "pinvC"; d.className = "pinv";
  d.innerHTML = `<p><b>${esc(nm)}</b>을(를) 연합원에 추가하시겠습니까?</p><div class="row2"><button class="btn g" data-v="0">나중에</button><button class="btn" data-v="1">추가하기</button></div>`;
  d.querySelectorAll("button").forEach(b => b.onclick = () => { if (b.dataset.v === "1") invite(u); d.remove(); });
  ($("stage") || document.body).appendChild(d); setTimeout(() => d.remove(), 20000);
}
// 경험치 나누기: 같은 지역 연합원 수(N)로 나누고 30% 더 줘요
function partyShare(base, isNet) {
  if (!partyStarted()) return null;
  if (isNet) return 0; // 다른 친구가 몹 주인: 그 친구가 나눠 줘요
  const mates = partyIds().filter(u => zpos[u]), each = Math.max(1, Math.round(base * 1.3 / (mates.length + 1)));
  if (!mates.length) return null;
  mates.forEach(u => sendEv(u, { k: "xp", v: each })); return each;
}
function readyBtn() {
  let b = $("pstart"); const ids = joined ? partyIds() : [];
  if (myPt() && !ids.length) { myReady = false; pStarted = false; room.child("members/" + uid).update({ pt: "", rd: false, t: TS() }).catch(() => {}); }
  tryStart(); askInvite();
  const free = joined ? freeIds() : [];
  const show = joined && !myPt() && M() && M().mode === "play";
  if (!show) { if (b) b.hidden = true; return; }
  if (!b) { b = document.createElement("button"); b.id = "pstart"; b.onclick = () => { setReady(!myReady); readyBtn(); }; const st = $("stage"); if (!st) return; st.appendChild(b); }
  const ready = free.filter(u => u === uid ? myReady : members[u] && members[u].rd).length;
  const pill = $("netPill"); if (pill && !pill.hidden) { b.style.left = (pill.offsetLeft + pill.offsetWidth + 6) + "px"; b.style.top = pill.offsetTop + "px"; }
  if (free.length < 2) { b.textContent = "👋 친구를 기다려요"; b.disabled = true; b.classList.remove("on"); b.hidden = false; return; }
  b.disabled = false;
  b.textContent = myReady ? `⏳ 기다리는 중 ${ready}/${free.length} · 취소` : `▶ 플레이하기 ${ready}/${free.length}`;
  b.classList.toggle("on", myReady); b.hidden = false;
}
setInterval(() => {
  if (!joined || !M() || !M().S) return;
  readyBtn();
  const st = partyStarted();
  if (st && !pStarted) { pStarted = true;
    const R = window.RPG, ids = partyIds(), cap = partyCap(), nd = R.NODES[cap];
    const lv = [`${cleanName(M().S.name)} Lv.${M().showLv ? M().showLv() : M().S.lv}`, ...ids.map(u => `${(members[u] || {}).n || "친구"} Lv.${(members[u] || {}).lv || 1}`)].join(" · ");
    U().banner("연합게임 시작!", `${lv} → 함께 갈 수 있는 곳: '${nd.name}'까지`);
    if (M().node && R.NODES.indexOf(M().node) !== cap && M().travel) setTimeout(() => M().travel(nd.id), 1800);
  } else if (!st && pStarted) { pStarted = false; U().toast("연합 인원이 바뀌었어요. 지금 접속한 친구 모두 '연합게임 시작'을 눌러 주세요."); }
  const cap = partyCap();
  if (cap !== lastCap) { const was = lastCap; lastCap = cap; const own = M().reach();
    if (cap != null && cap < own) { const nd = window.RPG.NODES[cap]; U().banner("연합 진도 맞추기", `가장 늦게 시작한 친구에 맞춰 '${nd.name}'까지만 갈 수 있어요. 함께 깨면 다시 열려요!`); }
    else if (cap == null && was != null) U().toast("연합이 끝나서 내 진도대로 다시 열렸어요."); }
}, 1500);

async function create(name) {
  await init();
  name = cleanName(String(name || "").trim() || (M().S.name + "의 방")).slice(0, 12);
  if (name === "친구") name = cleanName(M().S.name) + "의 방";
  for (let i = 0; i < 8; i++) {
    const c = genCode();
    try { await db.ref("rooms/" + c).update({ host: uid, created: TS() }); await db.ref("lobby/" + HOME + "/" + c).set({ n: name, h: uid, t: TS() }).catch(() => {}); await join(c); return c; }
    catch (e) { if (joined) throw e; }
  }
  throw new Error("방을 만들지 못했어요. 잠시 후 다시 해 보세요.");
}
async function join(c) {
  await init();
  c = String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (c.length !== 5) throw new Error("방 코드는 5글자예요.");
  if (joined) await leave(true);
  let h = null, mem = {};
  try { h = (await db.ref("rooms/" + c + "/host").get()).val(); mem = (await db.ref("rooms/" + c + "/members").get()).val() || {}; }
  catch (e) { if (c !== HOME) throw new Error("방을 찾을 수 없어요. 코드를 확인해 주세요."); }
  if (!h && c === HOME) { try { await db.ref("rooms/" + c).update({ host: uid, created: TS() }); h = uid; } catch (e) { throw new Error("교회 방에 들어갈 수 없어요."); } }
  if (!h) throw new Error("방을 찾을 수 없어요. 코드를 확인해 주세요.");
  if (Object.keys(mem).length >= MAXP && !mem[uid]) throw new Error(`방이 꽉 찼어요 (최대 ${MAXP}명)`);
  code = c; room = db.ref("rooms/" + c); host = h; members = mem;
  db.ref(".info/serverTimeOffset").on("value", s => { offset = s.val() || 0; });
  const me = room.child("members/" + uid);
  await me.onDisconnect().remove();
  try { await me.set(memData()); }
  catch (e) { if (c === HOME) { try { localStorage.removeItem(pwKey(HOME)); } catch (x) {} throw new Error("서버 비밀번호가 맞지 않아요. 처음 화면에서 서버를 다시 골라 비밀번호를 넣어 주세요."); } throw e; }
  joined = true; lastMem = ""; try { localStorage.setItem("unshakable-room", c); } catch (e) {}
  if (c === HOME) setHome("on");
  if (c === HOME && M().S.admin && h !== uid) { try { await room.child("host").set(uid); host = uid; } catch (e) {} }
  room.child("host").on("value", s => { host = s.val(); if (joined && !host) gone("방장이 방을 닫았어요."); }, () => gone("방에서 나오게 되었어요."));
  myReady = false; pStarted = false; let seen = null;
  room.child("members").on("value", s => { members = s.val() || {}; if (joined && !members[uid]) return gone("방에서 나오게 되었어요.");
    const ks = Object.keys(members);
    if (seen) ks.filter(k => !seen.includes(k) && k !== uid).forEach(k => U().banner("새 친구", `${cleanName((members[k] || {}).n || "친구")}님이 방에 들어왔습니다`));
    else if (ks.some(k => k !== uid && ptOf(k))) setTimeout(() => U().toast("이미 함께 게임 중인 친구들이 있어요. 채팅으로 인사하고 비하히롯 진영에서 만나면 연합원으로 초대받을 수 있어요!"), 2500);
    seen = ks; ui(); }, () => gone("방에서 나오게 되었어요."));
  roomName = ""; db.ref("lobby/" + HOME + "/" + c + "/n").get().then(s => { roomName = cleanName(s.val() || ""); if (roomName === "친구") roomName = ""; }).catch(() => {});
  room.child("muted").on("value", s => { muted = s.val() || {}; ui(); });
  room.child("qonly").on("value", s => { qonly = !!s.val(); ui(); });
  const cq = room.child("chat").limitToLast(40);
  cq.on("child_added", s => onChat(s));
  cq.on("child_removed", s => { chat = chat.filter(m => m.id !== s.key); drawLog(); });
  room.child("ev/" + uid).on("child_added", s => { const v = s.val() || {}; s.ref.remove(); onEv(v); });
  room.child("match").on("value", s => onMatch(s.val()));
  room.child("quiz").on("value", s => onQuiz(s.val()));
  if (window.UI_NET_JOINED) window.UI_NET_JOINED();
  setZone(true); ui(); U().toast(`방 ${c}에 들어왔어요!`);
  return c;
}
// ---------- 방 목록 (서버마다) ----------
async function listRooms() {
  await init();
  const v = (await db.ref("lobby/" + HOME).get()).val() || {};
  const out = await Promise.all(Object.entries(v).map(async ([c, r]) => {
    let cnt = 0; try { cnt = Object.keys((await db.ref("rooms/" + c + "/members").get()).val() || {}).length; } catch (e) { cnt = -1; }
    if (cnt === 0 && Date.now() - (r.t || 0) > 1800000) { db.ref("lobby/" + HOME + "/" + c).remove().catch(() => {}); return null; }
    if (cnt < 0) { db.ref("lobby/" + HOME + "/" + c).remove().catch(() => {}); return null; }
    return { c, n: cleanName(r.n || "방"), cnt, t: r.t || 0 };
  }));
  return out.filter(Boolean).sort((a, b) => b.t - a.t);
}
let pend = null, roomName = "";
async function makeRoom(name, who) {
  await init();
  name = cleanName(String(name || "").trim()).slice(0, 12); if (name === "친구") name = cleanName(who || "친구") + "의 방";
  for (let i = 0; i < 8; i++) { const c = genCode();
    try { await db.ref("rooms/" + c).update({ host: uid, created: TS() }); }
    catch (e) { continue; }
    await db.ref("lobby/" + HOME + "/" + c).set({ n: name, h: uid, t: TS() });
    return c; }
  throw new Error("방을 만들지 못했어요. 잠시 후 다시 해 보세요.");
} // 처음 화면에서 고른 방: { j: 코드 } 또는 { c: 새 방 이름 }
function setPending(p) { pend = p; }
function roomListHtml(list) {
  return (list.length ? list.map(r => `<button class="srv room1" data-rc="${r.c}" ${r.cnt >= MAXP ? "disabled" : ""}><b>${esc(r.n)}</b><small>${r.cnt}/${MAXP}명${r.cnt >= MAXP ? " · 꽉 찼어요" : ""}</small></button>`).join("") : '<p class="small">아직 열린 방이 없어요. 새 방을 만들어 보세요!</p>');
}
function gone(msg) {
  if (!joined) return; cleanup(); U().toast(msg); ui(); if (panelOpen) panel();
}
function cleanup() {
  if (inArena) { inArena = null; try { M().leaveArena(); } catch (e) {} }
  match = null; quiz = null;
  joined = false;
  try { room && room.off(); room && room.child("members").off(); room && room.child("host").off(); room && room.child("muted").off(); room && room.child("qonly").off(); room && room.child("chat").off(); room && room.child("ev/" + uid).off(); } catch (e) {}
  zRefs.forEach(r => { try { r.off(); } catch (e) {} }); zRefs = [];
  if (posRef) { try { posRef.onDisconnect().cancel(); posRef.remove().catch(() => {}); } catch (e) {} posRef = null; }
  zone = null; zpos = {}; others = {}; floor = {}; chat = []; bubbles = {}; members = {}; muted = {}; qonly = false;
  setRole("solo"); drawLog(); closeChat();
}
async function leave(silent) {
  if (!joined) return;
  const r = room, u = uid, mine = myChat.slice(); myChat = [];
  cleanup();
  const lastOne = Object.keys(members).filter(x => x !== u).length === 0, rc = r.key;
  try { const up = {}; up["members/" + u] = null; mine.forEach(id => up["chat/" + id] = null); await r.update(up); } catch (e) {}
  try { await r.child("members/" + u).onDisconnect().cancel(); } catch (e) {}
  if (lastOne && rc !== HOME) { try { await db.ref("lobby/" + HOME + "/" + rc).remove(); } catch (e) {} }
  if (!silent) { U().toast("방에서 나왔어요."); setHome("off"); }
  ui();
}
async function closeRoom() { if (!joined || host !== uid) return; const r = room; cleanup(); try { await r.remove(); } catch (e) {} U().toast("방을 닫았어요."); ui(); }
async function kick(u) { if (host !== uid || u === uid) return; const m = members[u]; const up = {}; up["members/" + u] = null; up["kicked/" + u] = true; if (m && m.z) up["pos/" + m.z + "/" + u] = null; try { await room.update(up); } catch (e) { U().toast("내보내지 못했어요."); } }
async function mute(u, on) { if (host !== uid) return; try { await room.child("muted/" + u).set(on ? true : null); } catch (e) {} }
async function setQonly(on) { if (host !== uid) return; try { await room.child("qonly").set(!!on); } catch (e) {} }
async function setParty(pt) { if (!joined) return; try { await room.child("members/" + uid).update({ pt: pt || "", t: TS() }); } catch (e) {} }
function partyCount(pt) { return Object.keys(members).filter(u => u === pt || ptOf(u) === pt).length; }

// ---------- 지역(존) ----------
function setZone(force) {
  const z = zoneKey(); if (!joined || (!force && z === zone)) return;
  zRefs.forEach(r => { try { r.off(); } catch (e) {} }); zRefs = [];
  if (posRef) { try { posRef.onDisconnect().cancel(); posRef.remove().catch(() => {}); } catch (e) {} posRef = null; }
  zone = z; zpos = {}; others = {}; floor = {}; lastPos = ""; setRole("solo");
  if (!z) return;
  posRef = room.child("pos/" + z + "/" + uid); posRef.onDisconnect().remove();
  const pr = room.child("pos/" + z); pr.on("value", s => { zpos = s.val() || {}; syncOthers(); });
  const mr = room.child("mob/" + z); mr.on("value", s => { const v = s.val(); if (v && v.o !== uid && role === "guest") { lastSnap = Date.now(); try { const d = JSON.parse(v.m); M().netApply(d.m || [], d.s || []); } catch (e) {} } });
  const hr = room.child("hit/" + z); hr.on("child_added", s => { const v = s.val(); if (role === "owner" && v && v.u !== uid) { M().netHit(v.i, v.d, v.r || 1); s.ref.remove().catch(() => {}); } else if (v && Date.now() - (v.c || 0) > 4000 && role === "owner") s.ref.remove().catch(() => {}); });
  const fr = room.child("drops/" + z); fr.on("value", s => { floor = s.val() || {}; });
  zRefs = [pr, mr, hr, fr];
  memUpdate(true);
}
function syncOthers() {
  const seen = {};
  for (const [u, p] of Object.entries(zpos)) {
    if (u === uid || !members[u]) continue; seen[u] = 1;
    let o = others[u]; if (!o) { o = others[u] = { x: p.x, y: p.y, t: Math.random() * 5 }; }
    o.tx = p.x; o.ty = p.y; o.d = p.d || 1; o.a = p.a != null ? p.a : -1; o.p = p.p || "i"; o.h = p.h; o.q = p.q;
  }
  for (const u in others) if (!seen[u]) delete others[u];
  computeRole();
}
function computeRole() {
  if (!joined || !zone) return setRole("solo");
  const ids = Object.keys(zpos).filter(u => members[u]); if (!ids.includes(uid)) ids.push(uid);
  if (ids.length < 2) return setRole("solo");
  ids.sort(); setRole(ids[0] === uid ? "owner" : "guest");
}
function setRole(r) { if (r === role) return; role = r; try { M() && M().netRole && M().netRole(r); } catch (e) {} }

// ---------- 보내기 (1초에 5번) ----------
function myPose() { const P = M().P; if (!P) return "i"; if (P.dead) return "d"; if (P.pray) return "p"; if (P.climb) return "c"; if (!P.ground) return "j"; return Math.abs(P.vx) > 30 ? "w" : "i"; }
function tick() {
  if (!joined) return; const g = M(); if (!g || !g.S || !g.P) return;
  if (zoneKey() !== zone) setZone();
  if (!posRef) return;
  const P = g.P, q = g.curQ && g.curQ();
  const pos = { x: Math.round(P.x), y: Math.round(P.y), d: P.dir, a: P.atkT > 0 ? Math.round(100 * P.atkT / P.atkDur) / 100 : -1, p: myPose(), h: Math.max(0, Math.round(100 * g.S.hp / g.SS.hp)), q: q && q.type === "boss" && g.qs(q.id) === 1 ? 1 : 0 };
  const s = JSON.stringify(pos); if (s !== lastPos) { lastPos = s; posRef.set(pos).catch(() => {}); }
  if (role === "owner" && Date.now() - netMobT > 190) { netMobT = Date.now(); const d = g.netMobs(); room.child("mob/" + zone).set({ o: uid, m: JSON.stringify(d), t: TS() }).catch(() => {}); }
  if (role === "guest" && lastSnap && Date.now() - lastSnap > 3000) { lastSnap = 0; computeRole(); }
  floorTick(P);
}
// ---------- 바닥에 떨구기 · 줍기 ----------
let floor = {}; const picking = {};
const FLOOR_LIFE = 600000; // 10분 뒤 사라짐
function dropName(c, v) { const R = window.RPG; return c === "coin" ? v + "세겔" : c === "silver" ? "은화 " + v : c === "gold" ? "금화 " + v : (R.ITEMS[c] ? R.ITEMS[c].name : "물건") + (v > 1 ? " " + v + "개" : ""); }
async function dropOut(kind, n) {
  if (!joined || !zone) { U().toast("방에 들어가 있을 때만 떨굴 수 있어요."); return false; }
  if (Object.keys(floor).length >= 30) { U().toast("바닥에 물건이 너무 많아요. 조금 뒤에 해 주세요."); return false; }
  const g = M(), P = g.P; if (!g.giftOut(kind, n)) { U().toast("가진 것이 모자라요."); return false; }
  try { await room.child("drops/" + zone).push({ u: uid, n: cleanName(g.S.name).slice(0, 10) || "친구", c: kind, v: n, x: Math.round(P.x + (P.dir || 1) * 50), y: Math.round(P.y), t: TS() }); }
  catch (e) { g.giftIn(kind, n); U().toast("떨구지 못했어요. 다시 해 주세요."); return false; }
  U().toast(dropName(kind, n) + "을(를) 바닥에 떨궜어요. 누구나 주울 수 있어요."); return true;
}
function floorTick(P) {
  const z = zone; if (!z) return;
  for (const [id, d] of Object.entries(floor)) {
    if (!d || picking[id]) continue;
    if (now() - (d.t || 0) > FLOOR_LIFE) { picking[id] = 1; room.child("drops/" + z + "/" + id).remove().catch(() => {}); continue; }
  }
}
// 바닥 물건 앞에 서면 '대화' 버튼이 '줍기'로 바뀌어요
function floorNear() {
  if (!joined || !zone) return null; const P = M().P; if (!P) return null; let best = null, bd = 80;
  for (const [id, d] of Object.entries(floor)) { if (!d || picking[id]) continue; const dx = Math.abs(d.x - P.x); if (dx < bd && Math.abs(d.y - P.y) < 120) { bd = dx; best = id; } }
  return best;
}
function pickNear() {
  const id = floorNear(); if (!id) return false; const d = floor[id], z = zone; picking[id] = 1;
  room.child("drops/" + z + "/" + id).transaction(cur => cur ? null : undefined).then(r => {
    if (!r.committed) { U().toast("다른 친구가 먼저 주웠어요."); return; } const what = M().giftIn(String(d.c || ""), +d.v || 0);
    if (what) U().toast(d.u === uid ? what + "을(를) 다시 주웠어요." : cleanName(d.n) + "이(가) 떨군 " + what + "을(를) 주웠어요!");
  }).catch(() => { delete picking[id]; });
  return true;
}
// 위쪽 '선물' 버튼: 가장 가까운 친구에게
function giftNear() {
  if (!joined) { U().toast("함께하기 방에 들어가 있어야 선물할 수 있어요."); return; }
  const P = M().P; let best = null, bd = 450;
  for (const [u, o] of Object.entries(others)) { if (!members[u]) continue; const dd = Math.abs(o.tx - P.x); if (dd < bd) { bd = dd; best = u; } }
  if (!best) { U().toast("선물은 가까이 있는 친구에게만 줄 수 있어요. 친구 옆으로 가 보세요."); return; }
  giftCard(best);
}
function drawFloor(c) {
  const g = M(), tt = performance.now() / 1000;
  for (const d of Object.values(floor)) {
    if (!d) continue; const bob = Math.sin(tt * 3 + d.x) * 4, y = d.y - 22 + bob;
    c.save(); c.fillStyle = "rgba(255,246,196,.45)"; c.beginPath(); c.arc(d.x, y, 24, 0, 7); c.fill();
    c.font = "30px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(d.c === "coin" ? "💰" : d.c === "silver" || d.c === "gold" ? "🪙" : "🎁", d.x, y); c.restore();
    g.tag(d.x, d.y + 4, dropName(d.c, d.v), "rgba(120,80,20,.9)", "#fff", 13);
  }
}
function dropCard() {
  const g = M(), S = g.S, R = window.RPG;
  const items = Object.keys(S.inv).filter(id => R.ITEMS[id] && S.inv[id] > 0);
  U().card(`<button class="x" id="dfX">✕</button><h2>바닥에 떨구기</h2><p>떨군 물건은 <b>지금 있는 곳 바닥</b>에 놓이고, 같은 방의 누구나 그 위로 걸어가면 주울 수 있어요. 10분이 지나면 사라져요.</p><p>세겔 ${S.coin} · 은화 ${S.silver || 0} · 금화 ${S.gold || 0}</p>
    <div class="ctm">${[10, 50, 100, 500].map(n => `<button data-k="coin" data-n="${n}" ${S.coin < n ? "disabled" : ""}>${n}세겔</button>`).join("")}${[1, 5].map(n => `<button data-k="silver" data-n="${n}" ${(S.silver || 0) < n ? "disabled" : ""}>은화 ${n}</button>`).join("")}${[1, 5].map(n => `<button data-k="gold" data-n="${n}" ${(S.gold || 0) < n ? "disabled" : ""}>금화 ${n}</button>`).join("")}</div>
    <div class="nlist">${items.map(id => `<div class="nm"><span><b>${esc(R.ITEMS[id].name)}</b> ×${S.inv[id]}</span><button data-k="${id}" data-n="1">1개</button>${S.inv[id] >= 5 ? `<button data-k="${id}" data-n="5">5개</button>` : ""}${S.inv[id] > 1 ? `<button data-k="${id}" data-n="${S.inv[id]}">모두(${S.inv[id]})</button>` : ""}</div>`).join("") || "<p>떨굴 아이템이 없어요.</p>"}</div><button class="btn g" id="dfB">돌아가기</button>`);
  $("dfX").onclick = () => U().closeCard(); $("dfB").onclick = () => panel();
  document.querySelectorAll("#cd [data-k]").forEach(b => b.onclick = async () => { if (await dropOut(b.dataset.k, +b.dataset.n)) U().closeCard(); });
}
// ---------- 가까이 있는 친구에게 선물 버튼 ----------
let nearU = null;
function nearTick(P) {
  let best = null, bd = 160;
  for (const [u, o] of Object.entries(others)) { if (!members[u] || o.p === "d") continue; const dd = Math.abs(o.tx - P.x); if (dd < bd && Math.abs(o.ty - P.y) < 160) { bd = dd; best = u; } }
  let b = $("nearG");
  if (!best || (M().mode && M().mode !== "play")) { if (b) b.hidden = true; nearU = null; return; }
  if (!b) { b = document.createElement("button"); b.id = "nearG"; b.className = "nearG"; b.onclick = () => { if (nearU) giftCard(nearU); }; const st = $("stage"); if (!st) return; st.appendChild(b); }
  if (nearU !== best) { nearU = best; b.textContent = "🎁 " + ((members[best] || {}).n || "친구") + "에게 선물"; }
  b.hidden = false;
}
function memUpdate(force) {
  if (!joined) return; const d = memData(); const k = JSON.stringify([d.z, d.lv, d.lk, Math.round(d.h / 10), d.n, d.pg, d.rd]);
  if (!force && k === lastMem) return; lastMem = k; delete d.pt;
  room.child("members/" + uid).update(d).catch(() => {});
}
setInterval(tick, 200);
setInterval(() => { memUpdate(); pruneChat(); if (pendingRoom && M() && M().mode === "play") { const c = pendingRoom; pendingRoom = null; if (!joined) join(c).then(() => gather()).catch(e => U().toast(e.message)); }
  else if (!joined && pend && M() && M().mode === "play" && M().S && M().S.cls) { const p = pend; pend = null; (p.c != null ? create(p.c) : join(p.j)).then(() => gather()).catch(e => { U().toast(e.message || "방에 들어가지 못했어요."); panel(); }); } }, 2000);
// ---------- 함께하기 화면 (대회·친구·채팅을 한눈에) ----------
let wantHub = false;
function together() { setHome("on"); homeTried = true; wantHub = false; }
function solo() { setHome("off"); homeTried = true; wantHub = false; pend = null; if (joined) leave(true); }
function hub() {
  if (!joined) { panel(); return; }
  const n = Math.max(1, Object.keys(members).length);
  U().card(`<button class="x" id="hbX">✕</button><h2>함께하기</h2><p><b>${esc(roomName || "우리 방")}</b> · 지금 <b>${n}명</b>이 함께 있어요</p>
    <div class="hub">
      <button class="hb1" id="hbQ"><b>📖 신앙대회</b><small>말씀 퀴즈 5문제 · 1~3등 상금</small></button>
      <button class="hb1" id="hbM"><b>⚔️ 무술대회</b><small>1:1 · 2:2 · 3:3 · 시합장 5곳</small></button>
      <button class="hb1 g" id="hbF"><b>👥 친구 · 연합</b><small>누가 있는지 보고 연합 맺기 · 선물</small></button>
      <button class="hb1 g" id="hbC"><b>💬 채팅</b><small>대화는 30초 뒤 사라져요</small></button>
    </div>
    <button class="btn" id="hbG">함께 탐험하기</button>`);
  $("hbX").onclick = $("hbG").onclick = () => U().closeCard();
  $("hbQ").onclick = () => contest(); $("hbM").onclick = () => contest();
  $("hbF").onclick = () => panel(); $("hbC").onclick = () => { U().closeCard(); openChat(); };
}

// ---------- 함께 싸우기 ----------
function hit(id, d, r) { if (!joined || role !== "guest") return; room.child("hit/" + zone).push({ u: uid, i: String(id), d: Math.round(d), r: r || 1, c: TS() }).catch(() => {}); }
function others4ai() { return Object.values(others).filter(o => o.p !== "d").map(o => ({ x: o.tx, y: o.ty })); }
function count() { return joined ? Object.keys(zpos).filter(u => members[u] && u !== uid).length + 1 : 1; }
function nearby() { const P = M().P; return Object.values(others).some(o => Math.abs(o.tx - P.x) < 900); }
function bossWant(ax) { return Object.values(others).some(o => o.q === 1 && o.tx > ax - 40); }
function sendEv(u, ev) { if (!joined) return; room.child("ev/" + u).push(Object.assign({ f: uid, n: cleanName(M().S.name) }, ev)).catch(() => {}); }
// 근처 친구에게 회복·축복 (연합원은 1.5배)
function support(kind, v, range = 650) {
  if (!joined) return 0; const P = M().P; let n = 0;
  for (const [u, o] of Object.entries(others)) { if (o.p === "d" || Math.abs(o.tx - P.x) > range) continue; if (inArena && match && teamOf(u) !== teamOf(uid)) continue; const pv = sameParty(uid, u) && (myPt() || ptOf(u)) ? v * 1.5 : v; sendEv(u, { k: kind, v: Math.round(pv * 100) / 100 }); n++; }
  return n;
}
// 연합: 내가 퀘스트를 끝내면 연합 친구에게 알림
function partyDone(qid) { if (!joined || !partyStarted()) return; partyIds().forEach(u => sendEv(u, { k: "qdone", c: String(qid).slice(0, 16) })); }
function onEv(v) {
  const g = M(); if (!g || !g.netEv) return;
  if (v.k === "qdone") { if (partyStarted() && v.f && sameParty(uid, v.f) && (myPt() || ptOf(v.f)) && g.partyDone) g.partyDone(String(v.c || ""), cleanName(v.n)); return; }
  if (v.k === "xp") { if (partyStarted() && v.f && sameParty(uid, v.f) && g.shareExp) g.shareExp(Math.min(100000, +v.v || 0)); return; }
  if (v.k === "pinv") { if (!myPt() && v.f && ptOf(v.f)) { myReady = true; room.child("members/" + uid).update({ pt: ptOf(v.f), rd: true, t: TS() }).catch(() => {}); U().banner("연합에 들어왔어요!", `${cleanName(v.n)}이(가) 연합원으로 추가해 줬어요. 함께 가요!`); } return; }
  if (v.k === "gift") { const what = g.giftIn(String(v.c || ""), +v.v || 0); if (what) U().banner("선물 도착!", `${cleanName(v.n)}이(가) ${what}을(를) 보냈어요`); return; }
  g.netEv(v.k, +v.v || 0, cleanName(v.n));
}
async function gift(u, kind, n) {
  if (!joined || !members[u]) return false; const o = others[u], P = M().P;
  if (!o || Math.abs(o.tx - P.x) > 450) { U().toast("선물은 가까이 있는 친구에게만 줄 수 있어요."); return false; }
  if (!M().giftOut(kind, n)) { U().toast("가진 것이 모자라요."); return false; }
  sendEv(u, { k: "gift", c: kind, v: n }); U().toast(`${(members[u] || {}).n || "친구"}에게 선물을 보냈어요!`); return true;
}
function giftCard(u) {
  const g = M(), S = g.S, R = window.RPG; const nm = (members[u] || {}).n || "친구";
  const items = Object.keys(S.inv).filter(id => R.ITEMS[id] && S.inv[id] > 0);
  U().card(`<button class="x" id="gfX">✕</button><h2>${esc(nm)}에게 선물하기</h2><p>세겔 ${S.coin} · 은화 ${S.silver || 0} · 금화 ${S.gold || 0}</p>
    <div class="ctm">${[10, 50, 100, 500].map(n => `<button data-k="coin" data-n="${n}" ${S.coin < n ? "disabled" : ""}>${n}세겔</button>`).join("")}${[1, 5].map(n => `<button data-k="silver" data-n="${n}" ${(S.silver || 0) < n ? "disabled" : ""}>은화 ${n}</button>`).join("")}${[1, 5].map(n => `<button data-k="gold" data-n="${n}" ${(S.gold || 0) < n ? "disabled" : ""}>금화 ${n}</button>`).join("")}</div>
    <div class="nlist">${items.map(id => `<div class="nm"><span><b>${esc(R.ITEMS[id].name)}</b> ×${S.inv[id]}</span><button data-k="${id}" data-n="1">1개</button>${S.inv[id] >= 5 ? `<button data-k="${id}" data-n="5">5개</button>` : ""}${S.inv[id] > 1 ? `<button data-k="${id}" data-n="${S.inv[id]}">모두(${S.inv[id]})</button>` : ""}</div>`).join("") || "<p>줄 수 있는 아이템이 없어요.</p>"}</div><button class="btn g" id="gfB">돌아가기</button>`);
  $("gfX").onclick = () => U().closeCard(); $("gfB").onclick = () => panel();
  document.querySelectorAll("#cd [data-k]").forEach(b => b.onclick = async () => { if (await gift(u, b.dataset.k, +b.dataset.n)) giftCard(u); });
}
async function claimJubilee() {
  try { await init(); await db.ref("jubilee").set({ u: uid, t: TS() }); return true; } catch (e) { return false; }
}

// ---------- 채팅 ----------
function onChat(s) {
  const v = s.val(); if (!v || !v.m) return;
  if (now() - (v.t || 0) > 30000) { s.ref.remove().catch(() => {}); return; }
  if (v.p && !(v.u === uid || v.p === uid || (myPt() && v.p === myPt()))) return;
  const r = clean(v.m); const text = v.q ? v.m : r.text; if (!text) return;
  const m = { id: s.key, u: v.u, n: cleanName(v.n), m: text, t: v.t, p: !!v.p, at: Date.now() };
  chat.push(m); if (chat.length > 40) chat.shift();
  bubbles[v.u] = { m: text, until: Date.now() + 5000, p: !!v.p };
  drawLog();
}
function pruneChat() {
  if (!joined) return; const lim = now() - 30000;
  chat.forEach(m => { if (m.t && m.t < lim) room.child("chat/" + m.id).remove().catch(() => {}); });
  chat = chat.filter(m => !m.t || m.t >= lim); myChat = myChat.filter(id => chat.some(m => m.id === id)); drawLog();
}
async function send(text, isQuick) {
  if (!joined) return;
  if (muted[uid]) { U().toast("방장이 채팅을 잠시 막았어요."); return; }
  if (Date.now() - lastChat < 1500) { U().toast("조금 천천히 보내요."); return; }
  let m = String(text || "").trim(); if (!m) return;
  if (!isQuick) {
    if (qonly) { U().toast("지금은 정해진 말만 보낼 수 있어요."); return; }
    const r = clean(m); if (r.blocked) { U().toast("전화번호, 주소, 링크, 아이디는 보낼 수 없어요."); return; }
    m = r.text; if (!m) return;
  }
  if (m === lastText && Date.now() - lastChat < 6000) { U().toast("같은 말을 여러 번 보내지 않아요."); return; }
  lastChat = Date.now(); lastText = m;
  const key = room.child("chat").push().key, up = {};
  const msg = { u: uid, n: cleanName(M().S.name), m: m.slice(0, 60), t: TS(), q: !!isQuick };
  if (chatTab === "party" && (myPt() || partyIds().length)) msg.p = myPt() || uid;
  up["chat/" + key] = msg; up["last/" + uid] = TS();
  try { await room.update(up); myChat.push(key); room.child("chat/" + key).onDisconnect().remove();
    // 치트키: "하나님 감사합니다" → 금화 1개
    // 주일(한국 시간 일요일)에는 금화 1개, 다른 날에는 100세겔
    if (m.replace(/[\s.!~,]/g, "") === "하나님감사합니다") {
      const sunday = new Date(now() + 9 * 3600000).getUTCDay() === 0;
      if (sunday) { M().giftIn("gold", 1); U().toast("주일 감사의 고백! 금화 1개를 받았어요."); }
      else { M().giftIn("coin", 100); U().toast("감사의 고백! 100세겔을 받았어요."); }
    }
    // 치트키: "예수님이 가라사대 클리어" → 지금 미션 완료, "예수님이 가라사대 레벨업" → 레벨 1 올림
    { const mk = m.replace(/[\s.!~,]/g, ""); if (mk === "예수님이가라사대클리어") M().cheatClear(); if (mk === "예수님이가라사대레벨업") M().cheatLv(); if (M().cheat) M().cheat(mk); }
    // 치트키: "여호와를 기뻐하라" (시편 37편 4절) → 은화 1개
    if (m.replace(/[\s.!~,]/g, "") === "여호와를기뻐하라") { M().giftIn("silver", 1); U().toast("여호와를 기뻐하라! 은화 1개를 받았어요."); }
  }
  catch (e) { U().toast(muted[uid] ? "방장이 채팅을 잠시 막았어요." : "보내지 못했어요. 잠시 후 다시 해 보세요."); }
}

// ---------- 그리기 ----------
const LK = {};
function look(u) { const s = members[u] && members[u].lk; if (!s) return null; if (!LK[s]) { try { LK[s] = JSON.parse(s); } catch (e) { LK[s] = {}; } } return LK[s]; }
let lastDraw = performance.now();
function drawOthers(c) {
  const t0 = performance.now(), dt = Math.min(0.1, (t0 - lastDraw) / 1000); lastDraw = t0;
  if (!joined) return; const g = M(); drawFloor(c);
  for (const [u, o] of Object.entries(others)) {
    const mem = members[u]; if (!mem) continue; const L = look(u) || {};
    o.x += (o.tx - o.x) * Math.min(1, dt * 10); o.y += (o.ty - o.y) * Math.min(1, dt * 10); o.t += dt;
    const pose = { w: "walk", j: "jump", c: "climb" }[o.p] || "idle";
    if (o.p === "p") { c.save(); const gr = c.createLinearGradient(o.x, o.y - 260, o.x, o.y); gr.addColorStop(0, "rgba(255,240,170,0)"); gr.addColorStop(1, "rgba(255,240,170,.4)"); c.fillStyle = gr; c.fillRect(o.x - 46, o.y - 260, 92, 260); c.restore(); }
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(o.x, Math.min(940, o.y), 28, 6, 0, 0, 7); c.fill();
    V().draw(c, o.x, o.y, { look: L.l, eq: L.e || {}, wtype: L.w, pose, t: o.t, atk: o.a, s: 0.92, dir: o.d, hurt: o.p === "d", alpha: o.p === "d" ? 0.5 : 1 });
    const pty = sameParty(uid, u) && (myPt() || ptOf(u));
    g.tag(o.x, o.y + 22, `${u === host ? "★ " : ""}Lv.${mem.lv || 1} ${mem.n}`, pty ? "rgba(40,170,90,.95)" : "rgba(30,130,160,.92)", "#fff", 15);
    if (o.h != null && o.h < 100) { c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(o.x - 30, o.y + 36, 60, 6); c.fillStyle = o.h > 30 ? "#5be37d" : "#ff5c6c"; c.fillRect(o.x - 30, o.y + 36, 60 * Math.max(0, o.h) / 100, 6); }
  }
}
function bubble(c, x, y, text, party) {
  c.save(); c.font = "17px Jua"; c.textAlign = "center"; c.textBaseline = "middle";
  const w = Math.min(260, c.measureText(text).width + 22), h = 32, by = y - 196;
  c.fillStyle = party ? "#eaffef" : "#fff"; c.strokeStyle = party ? "#2e9a5a" : "#2b2140"; c.lineWidth = 2;
  V().rr(c, x - w / 2, by - h / 2, w, h, 12); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(x - 7, by + h / 2 - 1); c.lineTo(x, by + h / 2 + 9); c.lineTo(x + 7, by + h / 2 - 1); c.fill();
  c.fillStyle = "#2b2140"; let t = text; while (c.measureText(t).width > 240 && t.length > 2) t = t.slice(0, -2); if (t !== text) t += "…";
  c.fillText(t, x, by + 1); c.restore();
}
function drawBubbles(c) {
  if (!joined) return; const n = Date.now(), P = M().P;
  for (const [u, b] of Object.entries(bubbles)) {
    if (b.until < n) { delete bubbles[u]; continue; }
    if (u === uid) bubble(c, P.x, P.y, b.m, b.p); else if (others[u]) bubble(c, others[u].x, others[u].y, b.m, b.p);
  }
}

// ---------- 화면(채팅창·방 표시·연합 창) ----------
function el(id, tag, parent, cls) { let e = $(id); if (!e) { e = document.createElement(tag || "div"); e.id = id; if (cls) e.className = cls; (parent || $("stage")).appendChild(e); } return e; }
function ui() {
  const st = $("stage"); if (!st) return;
  const pill = el("netPill", "button"); pill.hidden = !joined;
  if (joined) { pill.innerHTML = `${code === HOME ? esc(SRVNAME) : "<b>" + esc(roomName || "우리 방") + "</b>"} · ${Math.max(1, Object.keys(members).length)}/${MAXP}명${muted[uid] ? " · 채팅 막힘" : ""}`; pill.onclick = () => panel(); }
  const cb = el("chatBtn", "button"); cb.hidden = !joined || chatOpen; cb.innerHTML = "💬<small>채팅</small>"; { const hud = $("hud"); if (hud && cb.parentNode !== hud) hud.insertBefore(cb, $("menuB")); } cb.onclick = openChat;
  const pf = el("partyF"); const ids = joined ? partyIds() : [];
  pf.hidden = !ids.length;
  if (ids.length) {
    const g = M();
    pf.innerHTML = `<b>연합</b>` + ids.slice(0, 6).map(u => { const m = members[u] || {}, o = others[u]; const h = o && o.h != null ? o.h : (m.h != null ? m.h : 100); const z = (m.z || "").split("_")[0]; const nd = g.NODE && g.NODE(z); return `<div><span>${esc(m.n || "친구")} <small>Lv.${m.lv || 1}${o ? "" : " · " + esc(nd ? nd.name : "?")}</small></span><i><em style="width:${Math.max(0, Math.min(100, h))}%"></em></i></div>`; }).join("");
  }
  const nb = $("netB"); if (nb) nb.classList.toggle("on", joined);
  if (chatOpen) renderBar();
  if (panelOpen && $("netPanel")) panel(null, true);
}
function drawLog() {
  const lg = el("chatLog"); if (!joined) { lg.innerHTML = ""; return; }
  const n = Date.now(); const list = chatOpen ? chat.slice(-8) : chat.filter(m => n - m.at < 15000).slice(-4);
  lg.innerHTML = list.map(m => `<div class="${m.p ? "p" : ""}${m.u === uid ? " me" : ""}"><b>${m.p ? "[연합] " : ""}${esc(m.n)}</b> ${esc(m.m)}</div>`).join("");
  lg.classList.toggle("open", chatOpen);
}
setInterval(() => { if (joined && !chatOpen) drawLog(); }, 3000);
function openChat() { if (!joined) return; chatOpen = true; renderBar(); drawLog(); ui(); setTimeout(() => { const i = $("chatIn"); if (i && !document.body.classList.contains("touch")) i.focus(); }, 30); }
function closeChat() { chatOpen = false; const b = $("chatBar"); if (b) b.hidden = true; drawLog(); const cb = $("chatBtn"); if (cb) cb.hidden = !joined; }
function renderBar() {
  const b = el("chatBar"); b.hidden = false;
  const hasP = !!(myPt() || partyIds().length); if (!hasP && chatTab === "party") chatTab = "all";
  const keep = $("chatIn") ? $("chatIn").value : "";
  b.innerHTML = `<div class="ct"><button data-t="all" class="${chatTab === "all" ? "on" : ""}">전체</button>${hasP ? `<button data-t="party" class="${chatTab === "party" ? "on" : ""}">연합</button>` : ""}<span>${muted[uid] ? "방장이 채팅을 잠시 막았어요" : qonly ? "지금은 정해진 말만 보낼 수 있어요" : "욕설은 가려지고, 대화는 30초 뒤 사라져요"}</span><button class="x" id="chatX">닫기</button></div>
    <div class="qp">${QUICK.map(q => `<button>${esc(q)}</button>`).join("")}</div>
    ${qonly ? "" : `<form id="chatF"><input id="chatIn" maxlength="60" autocomplete="off" placeholder="하고 싶은 말 (60자)" value="${esc(keep)}"><button>보내기</button></form>`}`;
  b.querySelectorAll(".qp button").forEach(x => x.onclick = () => send(x.textContent, true));
  b.querySelectorAll(".ct [data-t]").forEach(x => x.onclick = () => { chatTab = x.dataset.t; renderBar(); });
  $("chatX").onclick = closeChat;
  const f = $("chatF"); if (f) f.onsubmit = e => { e.preventDefault(); const i = $("chatIn"); send(i.value, false); i.value = ""; };
}
// 방 창
function panel(prefill, refresh) {
  const g = M(); if (!g || !g.S) return;
  if (!refresh) { panelOpen = true; }
  let h = `<button class="x" id="npX">✕</button><h2>친구와 함께하기</h2><div id="netPanel">`;
  if (!joined) {
    h += `<p style="margin:4px 0 10px"><b>${esc(SRVNAME)}</b>에 열린 방이에요. 방 이름을 누르면 들어가요. (한 방 최대 ${MAXP}명)</p>
      <div id="npList" class="srvs"><p class="small">방 목록을 불러오는 중…</p></div>
      <div class="ncode"><input id="npNm" maxlength="12" placeholder="새 방 이름 (예: ${esc(cleanName(g.S.name))}의 방)" autocomplete="off"><button class="btn" id="npN">새 방 만들기</button></div>
      <div class="help" style="margin-top:10px">· 누구나 방을 만들 수 있어요. 2명 이상 모이면 '연합게임 시작'을 눌러요.<br>· 이름은 게임 속 이름만 보여요. 진짜 이름이나 전화번호는 쓰지 않아요.<br>· 욕설은 자동으로 가려지고, 대화는 30초 뒤 사라져요(저장 안 함).<br>· 방을 만든 사람은 친구를 음소거하거나 내보낼 수 있어요.</div>
      <button class="btn g" id="npR">랭킹 보기</button>
      <p id="npE" class="nerr"></p>`;
  } else {
    const isH = host === uid, ids = Object.keys(members);
    const link = location.origin + location.pathname + "?room=" + code;
    h += `<div class="nroom"><div><small>지금 있는 방</small><b>${esc(roomName || code)}</b></div><small>${ids.length}/${MAXP}명</small></div>
      ${isH ? `<label class="nq"><input type="checkbox" id="npQ" ${qonly ? "checked" : ""}> 정해진 말만 쓰게 하기</label>` : ""}
      <div class="nlist">${ids.map(u => { const m = members[u] || {}; const z = (m.z || "").split("_")[0]; const nd = g.NODE && g.NODE(z); const pty = u !== uid && sameParty(uid, u) && (myPt() || ptOf(u));
        return `<div class="nm${u === uid ? " me" : ""}"><span><b>${u === host ? "★ " : ""}${esc(m.n || "친구")}</b> Lv.${m.lv || 1}<small>${esc(nd ? nd.name : "")}${muted[u] ? " · 음소거" : ""}${pty ? " · 연합" : ""}</small></span>
          ${u !== uid ? `${!pty && partyStarted() && !ptOf(u) ? `<button data-a="party" data-u="${u}">연합원에 추가</button>` : ""}${others[u] ? `<button data-a="gift" data-u="${u}">선물</button>` : ""}${isH ? `<button data-a="mute" data-u="${u}">${muted[u] ? "음소거 풀기" : "음소거"}</button><button data-a="kick" data-u="${u}" class="r">내보내기</button>` : ""}` : ""}</div>`; }).join("")}</div>
      ${myPt() || partyIds().length ? `<button class="btn g" id="npP">연합 나가기</button>` : `<p class="nhint">방에 2명 이상 모이면 게임 화면의 '연합게임 시작'을 모두 눌러요. 그러면 연합(파티)이 되어 경험치를 나눠 갖고, 같은 퀘스트를 함께 완료해요.</p>`}
      <button class="btn g" id="npD">🎒 바닥에 떨구기</button>
      <div class="row3"><button class="btn g" id="npC2">대회</button><button class="btn g" id="npR">랭킹</button>${isH ? '<button class="btn g" id="npPr">기도 제목</button>' : ""}</div>${M().S.admin ? '<button class="btn g" id="npPw">🔑 서버 비밀번호 바꾸기 (주빌리)</button>' : ""}
      <div class="row2"><button class="btn g" id="npO">방 나가기</button><button class="btn" id="npB">게임으로</button></div>
      <input id="npLink" value="${esc(link)}" readonly style="position:absolute;left:-9999px">`;
  }
  h += `</div>`;
  if (refresh && $("netPanel")) { const keep = $("npC") ? $("npC").value : null; $("cd").innerHTML = h; if (keep != null && $("npC")) $("npC").value = keep; }
  else U().card(h);
  bindPanel();
}
function bindPanel() {
  const close = () => { panelOpen = false; U().closeCard(); };
  $("npX").onclick = close;
  const err = t => { const e = $("npE"); if (e) e.textContent = t; };
  if (!joined) {
    const go = async fn => { err("연결하는 중…"); try { await fn(); close(); gather(); } catch (e) { err(e.message || "연결하지 못했어요."); } };
    $("npN").onclick = async () => { err("방을 만드는 중…"); try { await makeRoom($("npNm").value, M().S.name); err("방을 만들었어요! 아래 목록에서 방 이름을 눌러 들어가요."); panel(null, true); } catch (e) { err(e.message || "방을 만들지 못했어요."); } };
    listRooms().then(list => { const el = $("npList"); if (!el) return; el.innerHTML = roomListHtml(list); el.querySelectorAll("[data-rc]").forEach(b => b.onclick = () => go(() => join(b.dataset.rc))); }).catch(() => { const el = $("npList"); if (el) el.innerHTML = '<p class="small">방 목록을 불러오지 못했어요.</p>'; });
    $("npR").onclick = () => { panelOpen = false; ranking(); };
    return;
  }
  $("npB").onclick = close;
  $("npC2").onclick = () => { panelOpen = false; contest(); };
  if ($("npD")) $("npD").onclick = () => { panelOpen = false; dropCard(); };
  $("npR").onclick = () => { panelOpen = false; ranking(); };
  if ($("npPr")) $("npPr").onclick = () => { panelOpen = false; prayers(); };
  if ($("npPw")) $("npPw").onclick = async () => { const v = prompt("새 서버 비밀번호 (2~20글자)"); if (v) await setSrvPw(v); };
  $("npO").onclick = () => { leave(); close(); };
  const q = $("npQ"); if (q) q.onchange = () => setQonly(q.checked);
  const p = $("npP"); if (p) p.onclick = () => { myReady = false; pStarted = false; room.child("members/" + uid).update({ pt: "", rd: false, t: TS() }).catch(() => {}); };
  document.querySelectorAll("#netPanel [data-a]").forEach(b => b.onclick = () => {
    const u = b.dataset.u, a = b.dataset.a;
    if (a === "kick") { if (confirm(`${(members[u] || {}).n || "친구"}을(를) 방에서 내보낼까요?`)) kick(u); }
    if (a === "mute") mute(u, !muted[u]);
    if (a === "gift") { panelOpen = false; giftCard(u); }
    if (a === "party") invite(u);
  });
}

// 시작할 때: 버튼, 단축키, 방 링크
function boot() {
  const nb = $("netB"); if (nb) nb.onclick = () => { if (M().mode === "play") { if (joined) hub(); else panel(); } };
  addEventListener("keydown", e => {
    if (!joined || M().mode !== "play") return;
    if (e.key === "Enter" && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) { e.preventDefault(); e.stopImmediatePropagation(); openChat(); }
    if (e.key === "Escape" && chatOpen) closeChat();
  }, true);
  const r = new URLSearchParams(location.search).get("room"); if (r) pendingRoom = r.toUpperCase();
  addEventListener("pagehide", () => { if (joined) leave(true); });
}
if (document.readyState === "loading") addEventListener("DOMContentLoaded", boot); else setTimeout(boot, 0);

// ---------- 무술대회 (1:1 · 2:2 · 3:3) ----------
let match = null, inArena = null, arenaEndShown = null;
const teamOf = u => !match ? null : match.r && match.r[u] ? "r" : match.b && match.b[u] ? "b" : null;
function enemies() {
  if (!inArena || !match) return []; const my = teamOf(uid);
  return Object.entries(others).filter(([u]) => teamOf(u) && teamOf(u) !== my).map(([u, o]) => ({ u, x: o.x, y: o.y, h: o.h != null ? o.h : 100, dead: o.p === "d" || (match.dead && match.dead[u]), n: (members[u] || {}).n || "" }));
}
function pvpHit(u, d, fromX) { if (inArena) sendEv(u, { k: "pvp", v: d }); }
function arenaDead() { if (inArena && match) room.child("match/dead/" + uid).set(true).catch(() => {}); }
function onMatch(m) {
  const prev = match; match = m; const g = M(); if (!g || !g.S) return;
  const my = teamOf(uid);
  if (m && m.st === "fight" && my && inArena !== m.id && arenaEndShown !== m.id) { inArena = m.id; const a = window.RPG.ARENAS[m.map] || window.RPG.ARENAS[0]; U().closeCard && U().closeCard(); g.enterArena(a, my === "r" ? -1 : 1); }
  if (m && m.st === "end" && inArena === m.id && arenaEndShown !== m.id) {
    arenaEndShown = m.id; const win = m.win === my;
    if (win) { const lv = g.S.lv, exp = Math.round(g.need(lv) * (m.mode === 3 ? 0.35 : m.mode === 2 ? 0.3 : 0.25)); const it = ["pomegranate", "honey", "necklace", "bracelet", "figs"][Math.floor(Math.random() * 5)]; g.reward(exp, 60 * m.mode, it); U().banner("우리 팀 승리!", `경험치 +${exp} · ${window.RPG.ITEMS[it].name} 받음`); }
    else U().banner(m.win === "draw" ? "무승부" : "아쉽게 졌어요", "다음 대회에서 다시 도전해요!");
    setTimeout(() => { inArena = null; g.leaveArena(); }, 4500);
  }
  if (!m && inArena) { inArena = null; g.leaveArena(); }
  if (m && m.by === uid && m.st === "fight") hostWatch();
}
let hw = null;
function hostWatch() {
  if (hw) return;
  hw = setInterval(async () => {
    if (!joined || !match || match.by !== uid || match.st !== "fight") { clearInterval(hw); hw = null; return; }
    const alive = t => Object.keys(match[t] || {}).filter(u => members[u] && !(match.dead && match.dead[u])).length;
    const ar = alive("r"), ab = alive("b"), over = now() - (match.t0 || now()) > 150000;
    if (!ar || !ab || over) { const win = ar && !ab ? "r" : ab && !ar ? "b" : over ? (ar > ab ? "r" : ab > ar ? "b" : "draw") : "draw"; try { await room.child("match").update({ st: "end", win }); } catch (e) {} setTimeout(() => { if (match && match.st === "end") room.child("match").remove().catch(() => {}); }, 8000); }
  }, 1000);
}
async function startMatch(mode, map, r, b) { if (!joined || !mStale(match)) return; if (!inTown()) { U().toast(TOWN_MSG); return; } const id = Math.random().toString(36).slice(2, 8); try { await room.child("match").set({ id, by: uid, mode, map, r, b, st: "fight", t0: TS() }); } catch (e) { U().toast("지금은 대회를 열 수 없어요. 잠시 후 다시 해 봐요."); } }

// ---------- 신앙대회 (말씀 퀴즈) ----------
let quiz = null, qShown = null, qAns = {}, qw = null;
// 문제 은행: 각 문제가 어느 지역에서 나왔는지(ni)도 기억해요
const BANK = () => { if (!BANK.v) { BANK.v = []; BANK.ni = []; window.RPG.NODES.forEach((n, ni) => (n.quests || []).filter(q => Array.isArray(q.questions)).forEach(q => q.questions.forEach(x => { if (x && x.q && Array.isArray(x.a) && x.c != null) { BANK.v.push(x); BANK.ni.push(ni); } }))); } return BANK.v; };
// 안전한 마을(⌂)에서만 대회를 열 수 있어요
const inTown = () => { const nd = M() && M().node; return !!(nd && nd.kind === "town" && !nd.arena); };
const TOWN_MSG = "대회는 안전한 마을(⌂ 비하히롯 진영·엘림·시내산·요단강 등)에서만 열 수 있어요.";
// 이 마을까지 오며 겪은 이야기에서만 문제를 내요
function quizPool() {
  BANK(); const R = window.RPG, nd = M().node, here = R.NODES.indexOf(nd);
  let upTo = here, pool = [];
  while (upTo < R.NODES.length) { pool = BANK.ni.map((ni, i) => ni <= upTo ? i : -1).filter(i => i >= 0); if (pool.length >= 5) break; upTo++; }
  return pool;
}
const QT = 15000;
async function startQuiz(n = 5) {
  if (!joined || !qStale(quiz)) return;
  if (!inTown()) { U().toast(TOWN_MSG); return; }
  const pool = quizPool(); const idx = pool.sort(() => Math.random() - 0.5).slice(0, Math.min(n, pool.length));
  try { await room.child("quiz").set({ id: Math.random().toString(36).slice(2, 8), by: uid, qs: idx.join(","), i: 0, t: TS(), st: "run", sc: {} }); } catch (e) { U().toast("지금은 대회를 열 수 없어요. 잠시 후 다시 해 봐요."); return; }
  await room.child("qa").remove().catch(() => {});
}
function onQuiz(q) {
  quiz = q; const g = M(); if (!g || !g.S) return;
  if (!q) { qShown = null; return; }
  const key = q.id + ":" + q.i + ":" + q.st;
  if (key === qShown) return; qShown = key;
  if (q.st === "run") showQ(q); else if (q.st === "end") showQEnd(q);
  if (q.by === uid && q.st === "run" && !qw) qw = setInterval(quizHost, 700);
}
function qList(q) { return String(q.qs || "").split(",").map(Number).map(i => BANK()[i]).filter(Boolean); }
function showQ(q) {
  const Q = qList(q)[q.i]; if (!Q) return; const total = qList(q).length;
  const my = qAns[q.id + ":" + q.i];
  const key = q.id + ":" + q.i, typed = showQ.done === key;
  U().card(`<h2>신앙대회 ${q.i + 1}/${total}</h2><div class="qz"><p class="qq" id="qqT">${typed ? esc(Q.q) : ""}</p><div class="qo${typed ? "" : " hideopts"}" id="qoB">${Q.a.map((a, i) => `<button class="btn ${my != null ? (i === Q.c ? "ok" : i === my ? "no" : "g") : ""}" data-i="${i}" ${my != null ? "disabled" : ""}>${esc(a)}</button>`).join("")}</div><div class="qt"><i id="qTime"></i></div><p id="qMsg">${my != null ? (my === Q.c ? "정답! 다음 문제를 기다려요." : "아쉬워요. 다음 문제를 기다려요.") : "빨리 맞힐수록 점수가 높아요!"}</p></div>`);
  document.querySelectorAll(".qo button").forEach(b => b.onclick = () => {
    const a = +b.dataset.i; if (qAns[q.id + ":" + q.i] != null) return; qAns[q.id + ":" + q.i] = a;
    room.child(`qa/${q.id}/${q.i}/${uid}`).set({ a, t: TS() }).catch(() => {});
    const A = window.AU; A && A.sfx(a === Q.c ? "word" : "no"); showQ(q);
  });
  if (!typed && window.UI_TYPEQ) window.UI_TYPEQ($("qqT"), Q.q, () => { showQ.done = key; const b = $("qoB"); if (b) b.classList.remove("hideopts"); }, 50);
  else if (!typed) { showQ.done = key; const b = $("qoB"); if (b) b.classList.remove("hideopts"); }
  const t0 = q.t || now(); clearInterval(showQ.tm); showQ.tm = setInterval(() => { const el = $("qTime"); if (!el) return clearInterval(showQ.tm); el.style.width = Math.max(0, 100 - 100 * (now() - t0) / QT) + "%"; }, 200);
}
async function quizHost() {
  if (!joined || !quiz || quiz.by !== uid || quiz.st !== "run") { clearInterval(qw); qw = null; return; }
  if (now() - (quiz.t || now()) < QT + 800) return;
  const q = quiz, Q = qList(q)[q.i]; if (!Q) return;
  clearInterval(qw); qw = null;
  let ans = {}; try { ans = (await room.child(`qa/${q.id}/${q.i}`).get()).val() || {}; } catch (e) {}
  const sc = Object.assign({}, q.sc || {});
  for (const [u, v] of Object.entries(ans)) if (v && v.a === Q.c) { const left = Math.max(0, QT - ((v.t || q.t) - q.t)); sc[u] = (sc[u] || 0) + 100 + Math.round(left / 150); }
  const last = q.i + 1 >= qList(q).length;
  try { await room.child("quiz").update(last ? { st: "end", sc } : { i: q.i + 1, t: TS(), sc }); } catch (e) {}
  if (last) setTimeout(() => { room.child("quiz").remove().catch(() => {}); room.child("qa").remove().catch(() => {}); }, 20000);
}
function showQEnd(q) {
  const g = M(); const sc = q.sc || {}; const rank = Object.entries(sc).sort((a, b) => b[1] - a[1]);
  const my = rank.findIndex(([u]) => u === uid);
  const PR = [[300, "bracelet", "금 팔찌"], [200, "pomegranate", "석류"], [100, "honey", "꿀"]];
  const doneKey = "qz:" + q.id;
  if (!onQuiz[doneKey]) { onQuiz[doneKey] = 1; if (my >= 0 && my < 3) g.reward(Math.round(g.need(g.S.lv) * 0.1), PR[my][0], PR[my][1]); else if (Object.keys(qAns).some(k => k.indexOf(q.id + ":") === 0) || my >= 0) g.reward(20, 30); }
  const joinedQ = my >= 0 || Object.keys(qAns).some(k => k.indexOf(q.id + ":") === 0);
  U().card(`<button class="x" id="qzX">✕</button><h2>신앙대회 결과</h2><div class="nlist">${rank.slice(0, 10).map(([u, s], i) => `<div class="nm${u === uid ? " me" : ""}"><span><b>${i + 1}등 ${esc((members[u] || {}).n || "친구")}</b><small>${s}점${i < 3 ? " · 상금 " + PR[i][0] + "세겔 + " + PR[i][2] : ""}</small></span></div>`).join("") || "<p>맞힌 친구가 없어요.</p>"}</div>
    <p style="margin-top:8px">${my >= 0 && my < 3 ? `축하해요! ${my + 1}등 상을 받았어요.` : joinedQ ? "참가 상으로 30세겔을 받았어요. 말씀을 다시 읽고 또 도전해요!" : "다음 대회에 함께 도전해요!"}</p><button class="btn" id="qzOk">확인</button>`);
  $("qzX").onclick = $("qzOk").onclick = () => U().closeCard();
}

// ---------- 대회 창 (누구나 열 수 있음) ----------
const mStale = m => !m || m.st === "end" || now() - (m.t0 || 0) > 200000;
const qStale = q => !q || q.st === "end" || now() - (q.t || 0) > 60000;
function contest() {
  const isH = true; let mode = contest.mode || 1, map = contest.map || 0; const T = contest.T || (contest.T = {});
  const ids = Object.keys(members);
  const names = window.RPG.ARENAS.map(a => a.name);
  let h = `<button class="x" id="ctX">✕</button><h2>대회</h2>${inTown() ? "" : `<p class="small" style="color:#d62828;margin:4px 0 8px">🏠 ${TOWN_MSG}</p>`}`;
  if (!isH) h += `<p>대회는 방장(선생님)이 열어요. 시작되면 자동으로 시합장이나 퀴즈 화면으로 가요.</p><div class="help">· <b>무술대회</b> 1:1 · 2:2 · 3:3. 시합용 체력으로 겨루고, 진짜 HP와 경험치는 잃지 않아요. 이긴 팀은 경험치와 아이템을 받아요.<br>· <b>신앙대회</b> 말씀 퀴즈 5문제. 빨리, 정확히 맞힌 1~3등은 상금과 아이템을 받아요.</div>`;
  else {
    const cnt = t => ids.filter(u => T[u] === t).length;
    h += `<h3 class="cth">신앙대회 (말씀 퀴즈)</h3><p class="small" style="margin:2px 0 6px">누구나 대회를 열 수 있어요. 대회를 연 친구가 진행을 맡아요(끝날 때까지 방에 있어 주세요).</p><p class="small" style="margin:2px 0 6px">문제는 지금 마을까지 지나온 이야기에서 나와요.</p><button class="btn" id="ctQ" ${inTown() ? "" : "disabled"}>${!qStale(quiz) ? "진행 중…" : inTown() ? "퀴즈 5문제 시작" : "마을에서 열 수 있어요"}</button>
      <h3 class="cth">무술대회</h3><div class="ctm">${[1, 2, 3].map(n => `<button class="${mode === n ? "on" : ""}" data-m="${n}">${n}:${n}</button>`).join("")}</div>
      <div class="ctm">${names.map((n, i) => `<button class="${map === i ? "on" : ""}" data-p="${i}">${esc(n)}</button>`).join("")}</div>
      <div class="nlist">${ids.map(u => `<div class="nm"><span><b>${esc((members[u] || {}).n || "친구")}</b> Lv.${(members[u] || {}).lv || 1}</span><button data-t="r" data-u="${u}" class="${T[u] === "r" ? "tr" : ""}">빨강</button><button data-t="b" data-u="${u}" class="${T[u] === "b" ? "tb" : ""}">파랑</button></div>`).join("")}</div>
      <p>빨강 ${cnt("r")}/${mode} · 파랑 ${cnt("b")}/${mode}</p><button class="btn" id="ctS" ${inTown() && cnt("r") === mode && cnt("b") === mode && mStale(match) ? "" : "disabled"}>${!mStale(match) ? "경기 중…" : "무술대회 시작"}</button>`;
  }
  U().card(h);
  $("ctX").onclick = () => U().closeCard();
  if (!isH) return;
  $("ctQ").onclick = () => { if (qStale(quiz)) { startQuiz(5); U().closeCard(); } };
  document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { contest.mode = +b.dataset.m; contest(); });
  document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { contest.map = +b.dataset.p; contest(); });
  document.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { const u = b.dataset.u; T[u] = T[u] === b.dataset.t ? null : b.dataset.t; contest(); });
  const s = $("ctS"); if (s) s.onclick = () => { const r = {}, bb = {}; ids.forEach(u => { if (T[u] === "r") r[u] = true; if (T[u] === "b") bb[u] = true; }); startMatch(mode, map, r, bb); U().closeCard(); };
}

// ---------- 랭킹 (모두가 봄 · 게임 속 이름과 레벨만) ----------
let rankT = 0;
async function pushRank() {
  try { await init(); const g = M(); if (!g || !g.S || !g.S.cls || g.S.admin) return; const tok = await app.auth().currentUser.getIdToken();
    const sc = g.S.lv * 100000 + Math.min(99999, Math.floor(g.S.exp));
    await fetch(`${CFG.databaseURL}/srank/${SRVID}/${uid}.json?auth=${tok}`, { method: "PUT", body: JSON.stringify({ n: cleanName(g.S.name), lv: g.S.lv, c: g.S.cls, sc, t: { ".sv": "timestamp" } }) });
  } catch (e) {}
}
setInterval(() => { const g = M(); if (g && g.S && g.S.cls && g.mode === "play" && Date.now() - rankT > 120000) { rankT = Date.now(); pushRank(); } }, 10000);
async function ranking() {
  U().card(`<button class="x" id="rkX">✕</button><h2>랭킹</h2><p>불러오는 중…</p>`); $("rkX").onclick = () => U().closeCard();
  try { await init(); await pushRank(); const tok = await app.auth().currentUser.getIdToken();
    const r = await (await fetch(`${CFG.databaseURL}/srank/${SRVID}.json?orderBy="sc"&limitToLast=50&auth=${tok}`)).json();
    const list = Object.entries(r || {}).sort((a, b) => b[1].sc - a[1].sc); const CN = Object.fromEntries(window.RPG.CLASSES.map(c => [c.id, c.name]));
    const me = list.findIndex(([u]) => u === uid);
    U().card(`<button class="x" id="rkX">✕</button><h2>${esc(SRVNAME)} 랭킹 TOP 50</h2><p>${me >= 0 ? `나는 <b>${me + 1}등</b>이에요!` : "50등 안에 들도록 힘내요!"}</p><div class="nlist rk">${list.map(([u, v], i) => `<div class="nm${u === uid ? " me" : ""}"><span><b>${i + 1}. ${esc(cleanName(v.n))}</b> Lv.${v.lv}<small>${esc(CN[v.c] || "")}</small></span></div>`).join("")}</div>`);
    $("rkX").onclick = () => U().closeCard();
  } catch (e) { U().card(`<button class="x" id="rkX">✕</button><h2>랭킹</h2><p>랭킹을 불러오지 못했어요. 인터넷을 확인해 주세요.</p>`); $("rkX").onclick = () => U().closeCard(); }
}

// ---------- 기도 제목: 방장(선생님)에게만 ----------
async function sendPrayer(text) {
  if (!joined) return false; const t = String(text || "").trim().slice(0, 300); if (!t) return false;
  try { await db.ref("prayers/" + code).push({ u: uid, n: cleanName(M().S.name), m: t, t: TS() }); return true; } catch (e) { return false; }
}
async function prayers() {
  if (!joined || host !== uid) return;
  let list = []; try { const v = (await db.ref("prayers/" + code).get()).val() || {}; list = Object.entries(v).sort((a, b) => a[1].t - b[1].t); } catch (e) {}
  U().card(`<button class="x" id="prX">✕</button><h2>받은 기도 제목</h2><p style="margin:0 0 8px">방장에게만 보여요. 친구들을 위해 함께 기도해 주세요.</p><div class="nlist">${list.map(([k, v]) => `<div class="nm pr"><span><b>${esc(v.n)}</b><small>${esc(v.m)}</small></span></div>`).join("") || "<p>아직 받은 기도 제목이 없어요.</p>"}</div>${list.length ? '<button class="btn g" id="prD">모두 지우기</button>' : ""}`);
  $("prX").onclick = () => U().closeCard();
  const d = $("prD"); if (d) d.onclick = async () => { try { await db.ref("prayers/" + code).remove(); } catch (e) {} U().closeCard(); };
}

return {
  mobScale, partyStarted, setReady, partyShare, makeRoom, listRooms, roomListHtml, setPending, get maxp() { return MAXP; }, create, join, leave, panel, gift, floorNear, pickNear, giftNear, dropOut, partyDone, partyCap, hasPw, checkPw, setSrvPw, claimJubilee, hub, together, solo, useServer, get serverName() { return SRVNAME; }, send, clean, hit, support, enemies, pvpHit, arenaDead, contest, ranking, sendPrayer, prayers, isHost: () => joined && host === uid, count, nearby, bossWant, drawOthers, drawBubbles,
  role: () => role, others: others4ai, get joined() { return joined; }, get code() { return code; }, get uid() { return uid; }
};
})();
