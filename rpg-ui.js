// ===== 언쉐이커블 RPG 화면 (타이틀, 프롤로그, 캐릭터, 지도, 상점, 가방, 대화) =====
window.UI = (() => {
"use strict";
const R = window.RPG, A = window.AU, V = window.AV, M = window.GM;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const OPTK = "unshakable-rpg-opt";
let opt = { music: true, sfx: true }; try { Object.assign(opt, JSON.parse(localStorage.getItem(OPTK) || "{}")); } catch (e) {}
const saveOpt = () => { try { localStorage.setItem(OPTK, JSON.stringify(opt)); } catch (e) {} A.setOpt(opt); };
A.setOpt(opt);
const show = (id, on = true) => { $(id).hidden = !on; };
let prevMode = "play";
function pause() { if (M.mode === "play") { prevMode = "play"; M.mode = "ui"; } Object.keys(M.keys).forEach(k => M.keys[k] = false); document.querySelectorAll(".pad button.on").forEach(b => b.classList.remove("on")); }
function resume() { if (M.mode === "ui") M.mode = "play"; }

// ---------- 알림 ----------
let toT = 0, bnT = 0;
function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toT); toT = setTimeout(() => el.classList.remove("on"), 2600); }
function banner(a, b, cls = "") { const el = $("banner"); el.className = cls; el.innerHTML = esc(a) + (b ? `<small>${esc(b)}</small>` : ""); void el.offsetWidth; el.classList.add("on"); clearTimeout(bnT); bnT = setTimeout(() => el.classList.remove("on"), 2300); }
function place(a, b) { banner(a, b, "place"); }

// ---------- HUD ----------
let faceKey = "";
function drawFace(cv, s = 1.15, y = 1.32) {
  const S = M.S; if (!S) return; const c = cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  V.draw(c, cv.width / 2, cv.height * y, { look: S.look, eq: { head: S.eq.head }, s: s * cv.width / 96, t: 0, pose: "idle" });
}
// ---------- 빠른 칸 5개 (가방에서 '빠른 칸에 놓기') ----------
function qbFix(S) { if (!Array.isArray(S.qb)) S.qb = [null, null, null, null, null]; while (S.qb.length < 5) S.qb.push(null); return S.qb; }
let qbKey = "";
function qbar() {
  const S = M.S, el = $("qbar"); if (!S || !el) return; const qb = qbFix(S);
  const k = JSON.stringify(qb.map(id => id ? [id, S.inv[id] || 0, S.eq[(R.ITEMS[id] || {}).slot] === id] : 0)); if (k === qbKey) return; qbKey = k;
  el.innerHTML = qb.map((id, i) => { const it = id && R.ITEMS[id]; if (!it) return `<button class="qs0" data-q="${i}" aria-label="빈 칸"></button>`;
    const n = S.inv[id] || 0, on = S.eq[it.slot] === id; return `<button class="qs1 ${!n && !on ? "dim" : ""} ${on ? "on" : ""}" data-q="${i}" aria-label="${esc(it.name)}"><img src="img/e_${id}.png" alt=""><small>${on ? "입음" : n}</small></button>`; }).join("");
  el.querySelectorAll("[data-q]").forEach(b => b.onclick = () => {
    const id = qbFix(M.S)[+b.dataset.q]; if (!id) { toast("가방에서 '빠른 칸에 놓기'를 눌러 채워요"); return; }
    const it = R.ITEMS[id]; if (!it) return;
    if (it.slot === "food") { if (!M.S.inv[id]) { A.sfx("no"); toast(it.name + "이(가) 없어요"); } else M.eat(id); }
    else if (M.S.eq[it.slot] === id) toast(it.name + "을(를) 입고 있어요");
    else if (!M.S.inv[id]) { A.sfx("no"); toast(it.name + "이(가) 가방에 없어요"); }
    else if (!M.canUse(id)) { A.sfx("no"); toast("아직 쓸 수 없는 물건이에요"); }
    else { M.equip(id); A.sfx("pop"); toast(it.name + "(으)로 바꿨어요"); }
    qbKey = ""; hud();
  });
}
function qbPut(id) { const qb = qbFix(M.S); if (qb.includes(id)) { toast("이미 빠른 칸에 있어요"); return; } let i = qb.indexOf(null); if (i < 0) i = 4; qb[i] = id; M.save(); qbKey = ""; hud(); toast(R.ITEMS[id].name + "을(를) 빠른 칸 " + (i + 1) + "번에 놓았어요"); }
function hud() {
  const S = M.S, SS = M.SS; if (!S || !SS) return; qbar();
  $("lvT").textContent = `Lv.${M.showLv()}`; $("nmT").textContent = S.name;
  $("hpB").style.width = (100 * Math.max(0, S.hp) / SS.hp) + "%"; $("hpT").textContent = `HP ${Math.ceil(Math.max(0, S.hp))}/${SS.hp}`;
  $("hpB").classList.toggle("poison", M.P && M.P.poison > 0);
  $("fpB").style.width = (100 * S.fp / SS.fp) + "%"; $("fpT").textContent = `신앙심 ${Math.floor(S.fp)}/${SS.fp} · 힘 +${Math.round(M.fb() * 100)}%`;
  $("xpB").style.width = (100 * S.exp / M.need(S.lv)) + "%"; $("xpT").textContent = `EXP ${S.exp}/${M.need(S.lv)}`;
  $("coinT").innerHTML = `${S.coin}${S.gold || S.silver ? `<small> · 은${S.silver || 0} · 금${S.gold || 0}</small>` : ""}`;
  const food = ["bread", "figs", "pomegranate", "honey"].reduce((a, k) => a + (S.inv[k] || 0), 0); $("eatT").textContent = food; 
  const fk = JSON.stringify([S.look, S.eq.head]); if (fk !== faceKey) { faceKey = fk; drawFace($("faceC")); }
}
let tk = 0;
function tick() {
  if (++tk % 5) return; hud();
  const sk = M.CLS().skill; $("skB").classList.toggle("dim", M.S.fp < sk.cost); $("skB").textContent = sk.name.length > 4 ? "기술" : sk.name;
  const s2 = M.CLS().skill2, b2 = $("sk2B"); if (b2 && s2) { b2.classList.toggle("dim", M.S.fp < s2.cost || M.S.lv < (s2.lv || 4)); b2.textContent = M.S.lv < (s2.lv || 4) ? `Lv.${s2.lv || 4}` : "기술2"; }
  $("actB").textContent = M.actLabel();
}
function quest() {
  if (!M.node) return; const t = M.target();
  $("qt").innerHTML = t.title ? `<b>${esc(t.title)}</b> · ${esc(t.label)}` : esc(t.label || `${M.node.name}`);
  let d = "";
  if (t.z != null && t.z !== M.zi) d = t.z > M.zi ? "다음 맵 ▶" : "◀ 이전 맵";
  else if (t.x != null && M.P) { const dx = t.x - M.P.x; d = Math.abs(dx) < 80 ? "여기!" : dx < 0 ? "◀" : "▶"; }
  $("qd").textContent = d;
}
setInterval(() => { if (M.mode === "play") quest(); }, 400);
function boss(b, h) {
  if (!b) { show("boss", false); return; } show("boss");
  $("bossN").textContent = `Lv.${b.lv} ${b.d.name}`; $("bossB").style.width = (100 * Math.max(0, b.hp) / b.max) + "%";
  const hd = document.querySelector("#boss .hand"); if (hd) hd.style.display = h < 0 ? "none" : "";
  if (h >= 0) { $("handB").style.width = (100 * h) + "%"; hd && hd.classList.toggle("low", h < 0.25); }
}

// ---------- 대화 ----------
let dlgCb = null;
function face(id) {
  const N = R.NPCS[id]; if (!N) return "";
  return `<img src="img/${N.img}.png" alt="">`;
}
function openDlg(id) { pause(); show("dlg"); $("face").innerHTML = face(id); $("dn").textContent = (R.NPCS[id] || {}).name || ""; $("dq").innerHTML = ""; }
function closeDlg() { show("dlg", false); resume(); }
function say(id, lines, cb, o = {}) {
  lines = (lines || []).filter(Boolean); if (!lines.length) lines = ["…"];
  openDlg(id); let i = 0;
  const step = () => {
    $("dx").innerHTML = esc(lines[i]).replace(/\((?=[가-힣]+기? ?\d|[가-힣]+서 ?\d|[가-힣]+ \d+장)/g, "<br><small style='opacity:.6'>(") ;
    const last = i === lines.length - 1, bt = $("db"); bt.innerHTML = "";
    if (o.title && i === 0) $("dn").textContent = `${(R.NPCS[id] || {}).name} · 퀘스트 「${o.title}」`;
    if (!last) { bt.append(btn("다음 ▶", () => { i++; A.sfx("pop"); step(); })); }
    else if (o.yes) { bt.append(btn("나중에", () => closeDlg(), "g"), btn(o.yes, () => { closeDlg(); cb && cb(); })); }
    else bt.append(btn("확인", () => { closeDlg(); cb && cb(); }));
    setTimeout(() => bt.querySelector("button:last-child")?.focus(), 30);
  };
  step();
}
function btn(t, f, cls) { const b = document.createElement("button"); b.textContent = t; if (cls) b.className = cls; b.onclick = f; return b; }
// 성경 문제: 질문이 한 글자씩 다 써진 뒤에 정답 버튼이 나와요 (읽고 풀도록)
function typeQ(el, text, done, speed = 65) {
  let i = 0; el.textContent = ""; el.classList.add("typing"); clearInterval(el._tm);
  el._tm = setInterval(() => { if (!el.isConnected) return clearInterval(el._tm); i++; el.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(el._tm); el.classList.remove("typing"); setTimeout(() => el.isConnected && done && done(), 400); } }, speed);
}
function quiz(q, cb) {
  openDlg(q.giver); let i = 0;
  const step = () => {
    const Q = q.questions[i]; $("dx").innerHTML = `<div class="prog">말씀 퀴즈 ${i + 1}/${q.questions.length}</div><div class="q" id="qTx"></div><div class="qwait" id="qWait">문제를 끝까지 읽어 보세요…</div>`;
    const box = document.createElement("div"); box.className = "opts";
    Q.a.forEach((a, k) => box.append(btn(a, e => {
      if (k === Q.c) { e.target.classList.add("ok"); A.sfx("word"); M.S.fp = Math.min(M.SS.fp, M.S.fp + 10); hud(); setTimeout(() => { i++; if (i < q.questions.length) step(); else { closeDlg(); cb(); } }, 550); }
      else { e.target.classList.remove("no"); void e.target.offsetWidth; e.target.classList.add("no"); A.sfx("no"); }
    })));
    box.classList.add("hideopts");
    $("dq").innerHTML = ""; $("dq").append(box); $("db").innerHTML = ""; $("db").append(btn("나중에", closeDlg, "g"));
    typeQ($("qTx"), Q.q, () => { box.classList.remove("hideopts"); const w = $("qWait"); if (w) w.remove(); });
  };
  step();
}
window.UI_TYPEQ = (el, t, d, s) => typeQ(el, t, d, s);
function choice(q, cb) {
  openDlg(q.giver); const sel = new Set();
  $("dx").innerHTML = `<div class="q">${esc(q.intro[q.intro.length - 1])}</div>`;
  const box = document.createElement("div"); box.className = "opts";
  q.options.forEach((o, k) => box.append(btn(o, e => { if (sel.has(k)) { sel.delete(k); e.target.classList.remove("on"); } else { sel.add(k); e.target.classList.add("on"); } A.sfx("pop"); })));
  $("dq").innerHTML = ""; $("dq").append(box); $("db").innerHTML = "";
  $("db").append(btn("다 골랐어요", () => { if (!sel.size) { A.sfx("no"); toast("하나 이상 골라 주세요"); return; } closeDlg(); cb([...sel]); }));
}

// ---------- 카드(상점·가방·메뉴) ----------
function card(html, wide) { pause(); $("cd").className = "card" + (wide ? " wide" : ""); $("cd").innerHTML = html; show("ov"); }
function closeCard() { show("ov", false); resume(); }
$("ov").addEventListener("click", e => { if (e.target.id === "ov" && M.mode !== "dead") closeCard(); });
function statTxt(it) {
  const a = [];
  if (it.atk) a.push(`공격 +${it.atk}`); if (it.def) a.push(`방어 +${it.def}`); if (it.hp) a.push(`HP +${it.hp}`); if (it.fp) a.push(`신앙심 +${it.fp}`);
  if (it.spd) a.push(`속도 +${Math.round(it.spd * 100)}%`); if (it.fpr) a.push("신앙심 회복 2배"); if (it.coin) a.push(`세겔 +${Math.round(it.coin * 100)}%`); if (it.exp) a.push(`경험치 +${Math.round(it.exp * 100)}%`);
  return a.join(" · ");
}
function reqTxt(id) { const it = R.ITEMS[id], S = M.S, out = []; if (it.slot === "weapon") { out.push(R.WT_NAME[it.wt]); if (!M.CLS().wt.includes(it.wt)) out.push(`<b style="color:#d62828">${M.CLS().name}은(는) 못 씀</b>`); } if (it.lv) out.push(S.lv < it.lv ? `<b style="color:#d62828">Lv.${it.lv} 필요</b>` : `Lv.${it.lv}`); return out.join(" · "); }
const SHOPS = { arms: [["무기", "weapon"], ["방패", "shield"]], wear: [["옷·갑옷", "body"], ["머리", "head"], ["신발", "feet"], ["장신구", "acc"]], food: [["음식", "food"]] };
function tierNow() { return Math.max(0, ...R.NODES.filter(n => n.tier != null && M.unlocked(n.id)).map(n => n.tier)); }
function shop(kind, npc) {
  let tab = 0; const tabs = SHOPS[kind].concat([["팔기", "sell"]]);
  const N = R.NPCS[npc]; A.sfx("pop");
  const render = () => {
    const S = M.S, slot = tabs[tab][1];
    let list = "";
    if (slot === "sell") {
      const ids = Object.keys(S.inv).filter(id => R.ITEMS[id]);
      list = ids.length ? ids.map(id => { const it = R.ITEMS[id]; return `<div class="it"><img src="img/e_${id}.png" alt=""><div><b>${esc(it.name)}</b> ×${S.inv[id]}<small>${statTxt(it)}</small></div><button data-sell="${id}">${Math.max(1, Math.floor(it.price * 0.4))}세겔에 팔기</button></div>`; }).join("") : `<p class="small">가방이 비어 있어요. 입고 있는 장비는 가방에서 벗은 뒤에 팔 수 있어요.</p>`;
    } else {
      const ids = Object.keys(R.ITEMS).filter(id => R.ITEMS[id].slot === slot && R.ITEMS[id].tier <= tierNow());
      list = ids.map(id => {
        const it = R.ITEMS[id], c = M.cost(id), have = M.owned(id), can = M.canUse(id) || slot === "food";
        const cn = c.cur === "coin" ? `${c.n}세겔` : c.cur === "silver" ? `🥈 은화 ${c.n}` : `🥇 금화 ${c.n}`;
        const buyB = `<button data-buy="${id}" ${M.afford(id) ? "" : "disabled"}>사기</button>`;
        const other = it.slot === "weapon" && !M.CLS().wt.includes(it.wt);
        const b = slot === "food" ? buyB : [
          S.eq[it.slot] === id ? `<button class="g" disabled>입는 중</button>` : S.inv[id] && can ? `<button data-eq="${id}">입기</button>` : "",
          have >= 3 ? `<button class="g" disabled>최대 3개</button>` : buyB].join("");
        return `<div class="it ${S.eq[it.slot] === id ? "eq" : ""} ${can ? "" : "no"}"><img src="img/e_${id}.png" alt=""><div><b>${esc(it.name)}</b>${have ? ` <span class="tag">가짐 ${have}${slot === "food" ? "" : "/3"}</span>` : ""}<small>${statTxt(it)}${it.desc ? " · " + esc(it.desc) : ""}</small><small>${reqTxt(id)}${other ? " · 선물용으로 살 수 있어요" : ""}</small></div><div style="text-align:right"><div class="pr">${cn}</div>${b}</div></div>`;
      }).join("");
      if (tierNow() < 2 && slot !== "food") list += `<p class="small">더 좋은 물건은 다음 마을에서 팔아요.</p>`;
    }
    card(`<button class="x" id="cx">✕</button><div class="shead"><img src="img/${N.img}.png" alt=""><div><h2 style="margin:0">${esc(N.name)}</h2><div class="small">${esc(N.idle)}</div></div><div class="mny"><img src="img/i_coin.png" alt="">${S.coin} · 🥈${S.silver || 0} · 🥇${S.gold || 0}</div></div>
      <div class="tabs">${tabs.map((t, i) => `<button data-tab="${i}" class="${i === tab ? "on" : ""}">${t[0]}</button>`).join("")}</div><div class="ilist">${list}</div>
      ${M.SS.disc ? `<p class="small">귀족 할인 ${Math.round(M.SS.disc * 100)}% 적용 중</p>` : ""}`, true);
    $("cx").onclick = closeCard;
    $("cd").querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { tab = +b.dataset.tab; render(); });
    $("cd").querySelectorAll("[data-buy]").forEach(b => b.onclick = () => { const id = b.dataset.buy; const r = M.buy(id); if (r === true) { toast(`${R.ITEMS[id].name}을(를) 샀어요!`); if (R.ITEMS[id].slot !== "food" && M.canUse(id) && !M.S.eq[R.ITEMS[id].slot]) M.equip(id); } else if (r === "max") toast("같은 물건은 3개까지만 가질 수 있어요"); else toast({ coin: "세겔", silver: "은화", gold: "금화" }[M.cost(id).cur] + "이(가) 모자라요. 마을 환전상에게 바꿔 보세요"); render(); });
    $("cd").querySelectorAll("[data-eq]").forEach(b => b.onclick = () => { M.equip(b.dataset.eq); render(); });
    $("cd").querySelectorAll("[data-sell]").forEach(b => b.onclick = () => { const v = M.sell(b.dataset.sell); if (v) toast(`${v}세겔을 받았어요`); render(); });
  };
  render();
}
let pvRAF = 0;
function preview(cv, getO) {
  cancelAnimationFrame(pvRAF); const c = cv.getContext("2d"); let t = 0, last = performance.now();
  const fr = now => {
    if (!cv.isConnected) return; t += (now - last) / 1000; last = now;
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); const w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    const o = getO(); const s = h / 175;
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(w / 2, h * 0.86, 40 * s, 9 * s, 0, 0, 7); c.fill();
    const ph = t % 6; const pose = ph < 2.2 ? "idle" : ph < 4.4 ? "walk" : "idle"; const atk = ph > 4.6 && ph < 5.1 ? (ph - 4.6) / 0.5 : -1;
    V.draw(c, w / 2, h * 0.86, Object.assign({ s, t, pose, atk, dir: 1 }, o));
    pvRAF = requestAnimationFrame(fr);
  };
  pvRAF = requestAnimationFrame(fr);
}
function bag() {
  A.sfx("pop");
  const render = () => {
    const S = M.S, SS = M.SS, C = M.CLS();
    const slots = [["weapon", "무기"], ["shield", "방패"], ["body", "옷·갑옷"], ["head", "머리"], ["feet", "신발"], ["acc", "장신구"]];
    const inv = Object.keys(S.inv).filter(id => R.ITEMS[id]);
    card(`<button class="x" id="cx">✕</button><h2>가방 <small style="font-size:15px">세겔 ${S.coin} · 은화 ${S.silver || 0} · 금화 ${S.gold || 0}</small></h2>
      <div class="ilist">${inv.length ? inv.map(id => { const it = R.ITEMS[id], food = it.slot === "food", can = M.canUse(id);
        return `<div class="it ${!food && !can ? "no" : ""}"><img src="img/e_${id}.png" alt=""><div><b>${esc(it.name)}</b> ×${S.inv[id]}<small>${statTxt(it)}</small>${food ? "" : `<small>${reqTxt(id)}</small>`}</div><div class="itb"><div class="row2b">${food ? `<button data-eat="${id}">먹기</button>` : `<button data-eq="${id}" ${can ? "" : "disabled"}>입기</button>`}<button class="drop" data-drop="${id}">버리기</button></div>${qbFix(S).includes(id) ? "" : `<button class="qput" data-qb="${id}">빠른 칸에 놓기</button>`}</div></div>`; }).join("") : `<p class="small">가방이 비어 있어요.</p>`}</div>
      <h3 class="cth" style="margin-top:12px">입은 장비</h3><div class="slots">${slots.map(([k, n]) => S.eq[k] ? `<button class="slot on" data-un="${k}" title="${esc(R.ITEMS[S.eq[k]].name)}"><img src="img/e_${S.eq[k]}.png" alt="${esc(R.ITEMS[S.eq[k]].name)}"></button>` : `<div class="slot">${n}</div>`).join("")}</div>
      <p class="small" style="margin:0 0 6px">입은 장비를 누르면 벗어요 (무기는 바꾸기만 가능).</p>
      <div class="qbedit"><b>빠른 칸</b>${qbFix(S).map((id, i) => id && R.ITEMS[id] ? `<button data-qx="${i}" title="빼기"><img src="img/e_${id}.png" alt=""><i>✕</i></button>` : `<span>${i + 1}</span>`).join("")}</div>
      
      <button class="btn g" id="myB">👤 마이캐릭터 (능력치·꾸미기)</button>`, true);
    $("cx").onclick = closeCard; $("myB").onclick = myChar;
    $("cd").querySelectorAll("[data-eat]").forEach(b => b.onclick = () => { M.eat(b.dataset.eat); render(); });
    $("cd").querySelectorAll("[data-drop]").forEach(b => b.onclick = async () => {
      const id = b.dataset.drop, nm = R.ITEMS[id].name, net = window.NET && NET.joined;
      if (!confirm(net ? `${nm} 1개를 바닥에 버릴까요?\n(같은 방 친구가 주울 수 있어요)` : `${nm} 1개를 버릴까요?\n(혼자 할 때는 그냥 사라져요)`)) return;
      if (net) await NET.dropOut(id, 1); else if (M.giftOut(id, 1)) toast(nm + "을(를) 버렸어요");
      render();
    });
    $("cd").querySelectorAll("[data-qb]").forEach(b => b.onclick = () => { qbPut(b.dataset.qb); render(); });
    $("cd").querySelectorAll("[data-qx]").forEach(b => b.onclick = () => { qbFix(M.S)[+b.dataset.qx] = null; M.save(); qbKey = ""; hud(); render(); });
    $("cd").querySelectorAll("[data-eq]").forEach(b => b.onclick = () => { M.equip(b.dataset.eq); render(); });
    $("cd").querySelectorAll("[data-un]").forEach(b => b.onclick = () => { if (!M.unequip(b.dataset.un)) toast("무기는 다른 무기로 바꿀 수만 있어요"); render(); });
  };
  render();
}
// 마이캐릭터: 이력서(능력치)와 꾸미기
function myChar() {
  A.sfx("pop");
  const S = M.S, SS = M.SS, C = M.CLS();
  card(`<button class="x" id="cx">✕</button><h2>마이캐릭터</h2>
    <div class="bag"><div><div class="pv"><canvas id="bpv"></canvas></div><button class="btn y" id="lookB" style="font-size:18px;padding:10px">꾸미기</button></div>
    <div><div class="st2"><span>직업</span><b>${C.name}</b><span>레벨</span><b>Lv.${M.showLv()} (EXP ${M.showExp()}/${M.need(M.showLv())})${S.admin ? " <small>· 실제 Lv.999 (나만 보임)</small>" : ""}</b><span>HP</span><b>${Math.ceil(S.hp)}/${SS.hp}</b><span>신앙심</span><b>${Math.floor(S.fp)}/${SS.fp}</b>
      <span>공격</span><b>${SS.atk} <small>(신앙심 +${Math.round(M.fb() * 100)}%)</small></b><span>방어</span><b>${SS.def}</b><span>기술</span><b>${C.skill.name} (신앙심 ${C.skill.cost})</b>${C.skill2 ? `<span>기술2</span><b>${C.skill2.name} (Lv.${C.skill2.lv || 4}부터, 신앙심 ${C.skill2.cost})<br><small>${esc(C.skill2.desc)}</small></b>` : ""}<span>돈</span><b>세겔 ${S.coin} · 은화 ${S.silver || 0} · 금화 ${S.gold || 0}</b><span>특성</span><b>${C.passive}</b></div>
      </div></div>`, true);
  $("cx").onclick = closeCard;
  preview($("bpv"), () => ({ look: M.S.look, eq: M.S.eq, wtype: M.SS.wt }));
  $("lookB").onclick = () => looks(M.S.look, () => { hud(); myChar(); });
}
// 환전하기: 세겔 500 = 은화 1, 세겔 1000 = 금화 1 (금화 1 = 은화 2)
const EXR = [
  ["c2s", "세겔 500 → 은화 1", "coin", 500, "silver", 1], ["c2g", "세겔 1000 → 금화 1", "coin", 1000, "gold", 1],
  ["s2g", "은화 2 → 금화 1", "silver", 2, "gold", 1], ["g2s", "금화 1 → 은화 2", "gold", 1, "silver", 2],
  ["s2c", "은화 1 → 세겔 500", "silver", 1, "coin", 500], ["g2c", "금화 1 → 세겔 1000", "gold", 1, "coin", 1000]
];
let exN = 1;
function exchange(back) {
  const S = M.S; S.silver = S.silver || 0; S.gold = S.gold || 0;
  A.sfx("pop");
  const row = r => `<button class="btn${r[2] === "coin" ? "" : " g"}" data-x="${r[0]}">${r[1]}</button>`;
  card(`<button class="x" id="cx">✕</button><h2>환전하기</h2>
    <div class="exw"><span><img src="img/i_coin.png" alt="">세겔 <b>${S.coin}</b></span><span>🥈 은화 <b>${S.silver}</b></span><span>🥇 금화 <b>${S.gold}</b></span></div>
    <div class="help">세겔 500개 = 은화 1개 · 세겔 1000개 = 금화 1개 · 금화 1개 = 은화 2개<br>물건을 살 때 돈이 모자라면 가진 은화·금화·세겔을 자동으로 맞춰 내요.</div>
    <div class="exn">몇 번 바꿀까요? ${[1, 5, 10].map(n => `<button class="${exN === n ? "on" : ""}" data-n="${n}">${n}번</button>`).join("")}<button class="${exN === 0 ? "on" : ""}" data-n="0">모두</button></div>
    <div class="row2" style="margin-top:8px">${row(EXR[0])}${row(EXR[1])}</div>
    <div class="row2">${row(EXR[2])}${row(EXR[3])}</div>
    <div class="row2">${row(EXR[4])}${row(EXR[5])}</div>
    <button class="btn g" id="exBack">${back ? "돌아가기" : "닫기"}</button>`);
  $("cx").onclick = closeCard; $("exBack").onclick = () => back ? back() : closeCard();
  $("cd").querySelectorAll("[data-n]").forEach(b => b.onclick = () => { exN = +b.dataset.n; exchange(back); });
  $("cd").querySelectorAll("[data-x]").forEach(b => b.onclick = () => {
    const r = EXR.find(r => r[0] === b.dataset.x); const [, , from, fn, to, tn] = r;
    const can = Math.floor((S[from] || 0) / fn), n = exN === 0 ? can : Math.min(exN, can);
    if (n <= 0) { A.sfx("no"); toast("바꿀 돈이 모자라요."); return; }
    S[from] -= fn * n; S[to] = (S[to] || 0) + tn * n;
    A.sfx("coin"); toast(`${r[1].split(" → ")[1].replace(/\d+/, m => +m * n)}(으)로 바꿨어요!`); M.save(); hud(); exchange(back);
  });
}
// 지역을 마치면: 말씀 정리 · 빈칸 채우기 · 기도 제목
const PKEY = "unshakable-prayers";
function loadPr() { try { return JSON.parse(localStorage.getItem(PKEY) || "[]"); } catch (e) { return []; } }
function review(node) {
  if (!node || !node.ref || !node.ref.t) return;
  const words = node.ref.t.split(" "), cand = words.map((w, i) => [w, i]).filter(([w, i]) => i > 0 && w.replace(/[^가-힣]/g, "").length >= 2);
  const [ans, ai] = cand.length ? cand[Math.floor(Math.random() * cand.length)] : [words[0], 0];
  const pool = R.NODES.filter(n => n.ref && n.ref.t && n !== node).flatMap(n => n.ref.t.split(" ")).filter(w => w.replace(/[^가-힣]/g, "").length >= 2 && w !== ans);
  const opts = [ans]; while (opts.length < 3 && pool.length) { const w = pool[Math.floor(Math.random() * pool.length)]; if (!opts.includes(w)) opts.push(w); }
  opts.sort(() => Math.random() - 0.5);
  const blank = words.map((w, i) => i === ai ? "<u>＿＿＿</u>" : esc(w)).join(" ");
  const step2 = (got) => {
    card(`<h2>기도 제목 쓰기</h2><p>"${esc(node.ref.t)}" <small>(${esc(node.ref.r)})</small></p><p>이 말씀을 생각하며 기도 제목을 적어 봐요.</p>
      <textarea id="prT" maxlength="300" rows="4" placeholder="예) 두려울 때 하나님을 믿게 해 주세요."></textarea>
      ${window.NET && NET.joined && !NET.isHost() ? '<label class="nq"><input type="checkbox" id="prS"> 방장(선생님)에게도 보내기 <small>(다른 친구는 못 봐요)</small></label>' : ""}
      <div class="row2"><button class="btn g" id="prNo">다음에 쓸게요</button><button class="btn" id="prOk">기도 노트에 저장</button></div>`);
    $("prNo").onclick = closeCard;
    $("prOk").onclick = async () => {
      const t = $("prT").value.trim(); if (!t) { toast("기도 제목을 적어 주세요."); return; }
      const L = loadPr(); L.unshift({ t, r: node.ref.r, v: node.ref.t, n: node.name, d: new Date().toLocaleDateString("ko-KR") }); try { localStorage.setItem(PKEY, JSON.stringify(L.slice(0, 100))); } catch (e) {}
      if ($("prS") && $("prS").checked) { const ok = await NET.sendPrayer(t); toast(ok ? "기도 노트에 저장하고 선생님께 보냈어요." : "저장했어요. (선생님께는 못 보냈어요)"); } else toast("기도 노트에 저장했어요. (메뉴 > 기도 노트)");
      A.sfx("word"); closeCard();
    };
  };
  card(`<h2>말씀 정리 · ${esc(node.name)}</h2><p class="small">${esc(node.desc || "")}</p>
    <div class="help" style="font-size:19px;line-height:1.7">${blank}<br><small>(${esc(node.ref.r)})</small></div><p>빈칸에 들어갈 말씀은?</p>
    <div class="qo">${opts.map(o => `<button class="btn g" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div><p id="rvM"></p>`);
  $("cd").querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
    const ok = b.dataset.o === ans; A.sfx(ok ? "word" : "no");
    $("cd").querySelectorAll("[data-o]").forEach(x => { x.disabled = true; x.className = "btn " + (x.dataset.o === ans ? "ok" : x === b ? "no" : "g"); });
    if (ok) M.reward(Math.round(M.need(M.S.lv) * 0.08), 20);
    $("rvM").innerHTML = (ok ? "정답! 경험치와 20세겔을 받았어요." : `정답은 '${esc(ans)}'이에요.`) + ` <button class="btn" id="rvN" style="margin-top:8px">기도 제목 쓰기 ▶</button>`;
    $("rvN").onclick = () => step2(ok);
  });
}
function prayerNote() {
  const L = loadPr();
  card(`<button class="x" id="cx">✕</button><h2>기도 노트</h2>${L.length ? `<div class="nlist">${L.map((p, i) => `<div class="nm pr"><span><b>${esc(p.t)}</b><small>${esc(p.n || "")} · ${esc(p.r || "")} · ${esc(p.d || "")}</small></span><button data-d="${i}">지우기</button></div>`).join("")}</div>` : "<p>아직 적은 기도 제목이 없어요. 지역을 마치면 말씀과 함께 기도 제목을 적을 수 있어요.</p>"}<button class="btn" id="pnB">돌아가기</button>`);
  $("cx").onclick = $("pnB").onclick = closeCard;
  $("cd").querySelectorAll("[data-d]").forEach(b => b.onclick = () => { const L2 = loadPr(); L2.splice(+b.dataset.d, 1); try { localStorage.setItem(PKEY, JSON.stringify(L2)); } catch (e) {} prayerNote(); });
}
// 꾸미기 (만들 때와 가방에서 같이 씀)
function lookEditor(look, eqFn) {
  const sw = (key, arr, label, isColor) => `<div class="opt"><b>${label}</b><div class="sw">${arr.map((v, i) => `<button class="${isColor ? "c" : ""} ${look[key] === i ? "on" : ""}" data-k="${key}" data-v="${i}" ${isColor ? `style="background:${v}" aria-label="${label} ${i + 1}"` : ""}>${isColor ? "" : esc(v)}</button>`).join("")}</div></div>`;
  return sw("skin", V.SKIN, "피부", 1) + sw("hair", V.HAIRN, "머리 모양") + sw("hairC", V.HAIRC, "머리 색", 1) + sw("eye", V.EYEN, "눈") + sw("beard", V.BEARDN, "수염") + sw("outfit", V.OUTFIT, "옷 색", 1) + sw("accent", V.OUTFIT, "띠 색", 1);
}
function bindLook(root, look, after) {
  root.querySelectorAll(".sw button").forEach(b => b.onclick = () => { look[b.dataset.k] = +b.dataset.v; root.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x => x.classList.toggle("on", x === b)); A.sfx("pop"); after && after(); });
}
function looks(look, done) {
  const L = Object.assign({}, look);
  card(`<h2>꾸미기</h2><div class="look"><div class="pv" style="background:radial-gradient(circle at 50% 70%,#fff3cf,#e8d29a 70%)"><canvas id="lpv"></canvas></div><div id="lopts" style="color:#2b2340">${lookEditor(L)}</div></div><div class="row2"><button class="btn g" id="lc">취소</button><button class="btn" id="lk">이대로 할래요</button></div>`, true);
  $("lopts").querySelectorAll(".opt>b").forEach(b => b.style.color = "#5b3fd6");
  $("lopts").querySelectorAll(".sw button:not(.c)").forEach(b => { b.style.color = "#2b2340"; b.style.borderColor = "#ddd"; });
  preview($("lpv"), () => ({ look: L, eq: M.S.eq, wtype: M.SS.wt }));
  bindLook($("lopts"), L);
  $("lc").onclick = () => done(); $("lk").onclick = () => { M.S.look = L; M.save(); A.sfx("equip"); done(); };
}
function menu() {
  A.sfx("pop");
  card(`<button class="x" id="cx">✕</button><h2>메뉴</h2>
    <button class="btn" id="m1">계속하기</button>
    <button class="btn y" id="mS">⚙️ 화면·조작 설정</button>
    <div class="row2"><button class="btn g" id="m2">음악 ${opt.music ? "끄기" : "켜기"}</button><button class="btn g" id="m3">효과음 ${opt.sfx ? "끄기" : "켜기"}</button></div>
    <div class="help" style="margin-top:10px"><b>←</b><b>→</b> 이동 · <b>↑</b> 밧줄·문 · <b>Space</b> 점프 · <b>Z</b> 공격 · <b>C</b> 기술 · <b>F</b> 기술2 · <b>Enter</b> 채팅 · <b>V</b> 대화/기도(꾹) · <b>Q</b> 먹기 · <b>M</b> 지도 · <b>I</b> 가방<br>
    신앙심이 높을수록 공격과 방어가 강해져요(최대 +20%). 쓰러지면 이번 레벨에서 모은 경험치를 잃어요(레벨은 그대로).</div>
    <div class="row2"><button class="btn g" id="m7">함께하기</button></div>
    <div class="row2"><button class="btn g" id="m8">기도 노트</button><button class="btn g" id="m9">랭킹</button></div>
    <button class="btn g" id="m4">처음 화면</button>
    <button class="btn g" id="m6" style="font-size:16px;padding:8px">기록 지우고 새로 시작</button>`);
  $("cx").onclick = $("m1").onclick = closeCard;
  $("m2").onclick = () => { opt.music = !opt.music; saveOpt(); menu(); };
  $("m3").onclick = () => { opt.sfx = !opt.sfx; saveOpt(); menu(); };
  $("m4").onclick = () => { M.save(); show("ov", false); M.mode = "off"; show("app", false); title(true); };
  $("m7").onclick = () => { closeCard(); window.NET && NET.panel(); };
  $("m8").onclick = prayerNote;
  $("mS").onclick = settings;

  $("m9").onclick = () => window.NET && NET.ranking();
  $("m6").onclick = () => { if (confirm("지금까지의 기록을 모두 지울까요? 되돌릴 수 없어요.")) { M.wipe(); location.reload(); } };
}
function dead(lost) {
  card(`<div class="dead"><h2>쓰러졌어요</h2><div class="lossbox">이번 레벨에서 모은 경험치 ${lost}을(를) 잃었어요.<br><small>레벨(Lv.${M.showLv()})과 장비, 세겔은 그대로예요.</small></div>
    <div class="verse">강하고 담대하라 두려워하지 말며 놀라지 말라 네가 어디로 가든지 네 하나님 여호와가 너와 함께 하느니라<span class="r">여호수아 1장 9절 일부</span></div>
    <button class="btn y" id="rs">마지막 쉼터에서 다시 일어나기</button></div>`);
  $("rs").onclick = () => { show("ov", false); M.respawn(); };
}

// ---------- 지도 ----------
let mapSel = null, mapFromTitle = false;
let mapPg = null;
function map(fromTitle) {
  mapFromTitle = !!fromTitle; pause(); M.save && M.save();
  const S = M.S; show("mapv"); A.sfx("pop");
  $("mSub").textContent = `Lv.${M.showLv()} ${S.name} · ${S.coin}세겔`;
  const fc = document.createElement("canvas"); fc.width = fc.height = 96; drawFace(fc, 1.1, 1.3);
  document.documentElement.style.setProperty("--me", `url(${fc.toDataURL()})`);
  // 지도 두 장: 출애굽(여리고까지) · 가나안(여리고 이후, 여리고를 클리어하면 보임)
  const JI = R.NODES.findIndex(n => n.id === "jericho");
  const curI = R.NODES.findIndex(n => n.id === (mapSel || S.node));
  const KI = R.NODES.findIndex(n => n.ch === 5);
  const XI = R.NODES.findIndex(n => n.ch === 6), RI = R.NODES.findIndex(n => n.ch === 7);
  if (mapPg == null) mapPg = RI >= 0 && curI >= RI ? 4 : XI >= 0 && curI >= XI ? 3 : KI >= 0 && curI >= KI ? 2 : curI > JI ? 1 : 0;
  const cnOpen = !!S.clear.jericho || !!S.admin, kgOpen = !!S.clear.gaza || !!S.admin, exOpen = !!S.clear.zion || !!S.admin, rmOpen = !!S.clear.nehwall || !!S.admin;
  const later = mapPg >= 5;
  const shut = (mapPg === 1 && !cnOpen) || (mapPg === 2 && !kgOpen) || (mapPg === 3 && !exOpen) || (mapPg === 4 && !rmOpen);
  const NS = later ? [] : mapPg === 4 ? R.NODES.filter(n => n.ch === 7) : mapPg === 3 ? R.NODES.filter(n => n.ch === 6) : mapPg === 2 ? R.NODES.filter(n => n.ch === 5) : mapPg ? R.NODES.filter((n, i) => i >= JI && n.ch <= 4) : R.NODES.slice(0, JI + 1);
  const XY = n => mapPg ? [(n.x - 0.5) * 2, n.y * 2] : [n.x, n.y];
  $("mbox").classList.toggle("cn", mapPg >= 1);
  let tb = $("mTabs"); if (!tb) { tb = document.createElement("div"); tb.id = "mTabs"; tb.className = "mtabs"; $("mbox").parentNode.insertBefore(tb, $("mbox")); }
  tb.innerHTML = [["출애굽", 1], ["가나안", cnOpen], ["왕국", kgOpen], ["포로·귀환", exOpen], ["로마", rmOpen]].map(([t, op], i) => `<button class="${mapPg === i ? "on" : ""}" data-pg="${i}">${t}${op ? "" : " 🔒"}</button>`).join("");
  tb.querySelectorAll("[data-pg]").forEach(b => b.onclick = () => { mapPg = +b.dataset.pg; A.sfx("pop"); map(mapFromTitle); });
  let cover = $("mCover"); if (!cover) { cover = document.createElement("div"); cover.id = "mCover"; cover.className = "mcover"; $("mbox").append(cover); }
  cover.hidden = !(later || shut);
  cover.innerHTML = mapPg === 2 ? "<b>🔒</b><p>이스라엘 왕국 지도</p><p class='mlast'>가나안의 마지막 정벌<br><b class='mq'>블레셋 가사 · 삼손의 마지막 싸움</b><br>\"이번만 나를 강하게 하사\"<br><small>(사사기 16장 28절 일부)</small><br>을 이기면 열려요<br><b>Lv.40 이상 · 연합 전용</b></p>" : mapPg === 3 ? "<b>🔒</b><p>포로와 귀환 지도</p><p class='mlast'>왕국의 마지막 정벌<br><b class='mq'>예루살렘 · 앗수르 군대를 물리침</b><br>\"이 밤에 여호와의 사자가 나와서<br>앗수르 진영에서 군사 십팔만 오천 명을 친지라\"<br><small>(열왕기하 19장 35절 일부)</small><br>을 이기면 열려요<br><b>Lv.50 이상 · 연합 전용</b></p>" : mapPg === 4 ? "<b>🔒</b><p>로마 제국 지도</p><p class='mlast'>포로와 귀환의 마지막 이야기<br><b class='mq'>성벽 재건 · 오십이 일 만에</b><br>\"여호와로 인하여 기뻐하는 것이 너희의 힘이니라\"<br><small>(느헤미야 8장 10절 일부)</small><br>을 이기면 열려요<br><b>Lv.60 이상 · 연합 전용</b></p>" : "<b>🔒</b><p>여리고 성을 무너뜨리면<br>가나안 지도가 열려요</p>";
  const svg = $("msvg"); let lines = "";
  [1, 2, 3].forEach(ch => { const ns = R.NODES.filter(n => n.ch === ch); const all = R.NODES; 
    for (let i = 0; i < all.length - 1; i++) { const a = all[i], b = all[i + 1]; const open = M.unlocked(b.id); lines += `<line x1="${a.x * 1000}" y1="${a.y * 1000}" x2="${b.x * 1000}" y2="${b.y * 1000}" stroke="${open ? "#fff3c4" : "rgba(60,40,20,.55)"}" stroke-width="${open ? 6 : 4}" stroke-dasharray="${open ? "14 10" : "6 10"}" stroke-linecap="round"/>`; } });
  svg.innerHTML = lines.split("</line>").slice(0, R.NODES.length - 1).join("");
  svg.innerHTML = !NS.length || shut ? "" : (() => { let s = ""; for (let i = 0; i < NS.length - 1; i++) { const a = NS[i], b = NS[i + 1], open = M.unlocked(b.id), [ax, ay] = XY(a), [bx, by] = XY(b); s += `<line x1="${ax * 1000}" y1="${ay * 1000}" x2="${bx * 1000}" y2="${by * 1000}" stroke="${open ? "#fff3c4" : "rgba(60,40,20,.6)"}" stroke-width="${open ? 6 : 4}" stroke-dasharray="${open ? "14 10" : "6 10"}" stroke-linecap="round"/>`; } return s; })();
  const pins = $("mpins"); pins.innerHTML = "";
  (shut ? [] : NS).forEach(n => {
    const b = document.createElement("button"); const un = M.unlocked(n.id), cl = S.clear[n.id], here = M.node && M.node.id === n.id && !fromTitle || (fromTitle && S.node === n.id);
    b.className = `pin ${n.kind === "town" ? "town" : ""} ${cl ? "clear" : ""} ${un ? "" : "lock"} ${here ? "here" : ""}`;
    { const [px, py] = XY(n); b.style.left = px * 100 + "%"; b.style.top = py * 100 + "%"; }
    b.innerHTML = `<i>${!un ? '<img src="img/u_lock.png" alt="잠김">' : cl ? "✓" : n.kind === "town" ? "⌂" : "!"}</i><span>${esc(n.name)}</span>`;
    b.onclick = () => { mapSel = n.id; A.sfx("pop"); info(); pins.querySelectorAll(".pin").forEach(p => p.classList.toggle("sel", p === b)); };
    if (n.id === (mapSel || S.node)) b.classList.add("sel");
    pins.append(b);
  });
  mapSel = mapSel || S.node; if (NS.length && !NS.some(n => n.id === mapSel)) mapSel = NS[0].id; info();
  $("mClose").onclick = () => { mapPg = null; show("mapv", false); if (mapFromTitle) { M.enter(S.node, S.zone, S.x || null); show("app"); M.resize(); } else resume(); };
}
function info() {
  const S = M.S, n = M.NODE(mapSel); const ch = R.CH.find(c => c.id === n.ch); const un = M.unlocked(n.id);
  const qs = (n.quests || []), done = qs.filter(q => M.qs(q.id) >= 3).length;
  const here = M.node && M.node.id === n.id && !mapFromTitle;
  let btnH = "";
  if (n.kind === "locked") btnH = `<button disabled>아직 오픈 안 됨</button>`;
  else if (!un) btnH = `<button disabled>잠김</button>`;
  else if (here) btnH = `<button id="goB">돌아가기</button>`;
  else btnH = `<button id="goB">여기로 이동</button>`;
  $("minfo").innerHTML = `<div><h4>${esc(n.name)}<small>${esc(ch.name)}${n.kind === "town" ? " · 마을" : n.kind === "field" ? " · 사냥터" : ""}${n.rec ? ` · 추천 Lv.${n.rec}` : ""}</small></h4>
    <p>${n.kind === "locked" ? "요단을 건너 약속의 땅으로! 이 장은 곧 열려요." : un ? esc(n.desc || "") : M.ownUnlocked && M.ownUnlocked(n.id) ? "연합 친구가 아직 여기까지 오지 않았어요. 앞 지역을 함께 깨면 열려요!" : n.minLv && !S.admin && S.lv < n.minLv ? `Lv.${n.minLv} 이상만 들어갈 수 있어요 (지금 Lv.${S.lv}). 왕국의 적은 아주 강해서 연합 친구와 함께 가야 해요.` : "앞 지역의 퀘스트를 모두 마치면 열려요."}</p>
    ${n.party && un ? `<p class="v">⚔ 연합 전용 지역: 혼자서는 이길 수 없어요. 연합 친구와 함께!</p>` : ""}
    ${n.sermon && un ? `<p class="v">대림절 말씀: ${esc(n.sermon)}</p>` : ""}
    ${n.ref && un ? `<p class="v">"${esc(n.ref.t)}" (${esc(n.ref.r)})</p>` : ""}
    ${qs.length && un ? `<p class="v">퀘스트 ${done}/${qs.length}${S.clear[n.id] ? " · 클리어!" : ""}</p>` : ""}</div>${btnH}`;
  const go = $("goB"); if (go) go.onclick = () => {
    show("mapv", false); show("app"); M.resize();
    if (here) { resume(); return; }
    M.travel(n.id);
  };
}

// ---------- 타이틀 ----------
let tRAF = 0, tParts = [];
function title(back) {
  show("title"); show("pro", false); show("cre", false); show("mapv", false); show("app", false);
  const cv = $("tcv"), c = cv.getContext("2d"); const mapI = M.img("map"), cl = M.img("i_cloud");
  tParts = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * 1.5 + 0.5, p: Math.random() * 6 }));
  let t0 = performance.now();
  cancelAnimationFrame(tRAF);
  const fr = now => {
    if ($("title").hidden) return; const t = (now - t0) / 1000;
    const d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, 0, 0);
    c.fillStyle = "#120f2e"; c.fillRect(0, 0, W, H);
    if (M.ok(mapI)) { const z = 1.5 + Math.sin(t * 0.05) * 0.15, s = Math.max(W, H) * z; const cx = 0.55 + Math.sin(t * 0.04) * 0.12, cy = 0.55 + Math.cos(t * 0.03) * 0.12; c.globalAlpha = 0.9; c.drawImage(mapI, W / 2 - s * cx, H / 2 - s * cy, s, s); c.globalAlpha = 1; }
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(18,15,46,.55)"); g.addColorStop(0.5, "rgba(18,15,46,.25)"); g.addColorStop(1, "rgba(18,15,46,.85)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // 빛줄기
    c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 4; i++) { const a = -0.5 + i * 0.25 + Math.sin(t * 0.3 + i) * 0.05; c.save(); c.translate(W * 0.5, -40); c.rotate(a); const lg = c.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, "rgba(255,230,160,.18)"); lg.addColorStop(1, "rgba(255,230,160,0)"); c.fillStyle = lg; c.fillRect(-30 - i * 8, 0, 60 + i * 16, H * 1.2); c.restore(); } c.restore();
    // 구름
    if (M.ok(cl)) for (let i = 0; i < 5; i++) { const x = ((t * (12 + i * 5) + i * 400) % (W + 600)) - 300, y = H * (0.12 + i * 0.16); c.globalAlpha = 0.25; c.drawImage(cl, x, y, 260, 130); } c.globalAlpha = 1;
    // 빛가루
    tParts.forEach(p => { p.y -= 0.0007 * p.s; if (p.y < -0.02) p.y = 1.02; const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + p.p)); c.globalAlpha = a; c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(p.x * W + Math.sin(t + p.p) * 10, p.y * H, 1.6 * p.s, 0, 7); c.fill(); }); c.globalAlpha = 1;
    tRAF = requestAnimationFrame(fr);
  };
  tRAF = requestAnimationFrame(fr);
  const start = () => { A.init(); A.setOpt(opt); A.play("title"); show("press", false); titleMenu(); $("title").onclick = null; };
  if (back) start(); else { show("press"); show("tmenu", false); $("title").onclick = start; try { A.setOpt(opt); A.play("title"); } catch (e) {} }
}
function titleMenu() {
  const m = $("tmenu"); show("tmenu");
  const SV = R.SERVERS || [{ id: "", name: "언쉐이커블", sub: "", open: 1 }];
  const saveOf = (id, slot) => { try { const s = JSON.parse(localStorage.getItem("unshakable-rpg-v1" + (id ? "@" + id : "") + (slot === 2 ? "#2" : "")) || "null"); return s && s.cls ? s : null; } catch (e) { return null; } };
  const lvOf = sv => sv ? (sv.admin ? (sv.vlv || 1) : sv.lv) : 0;
  // 1) 서버 비밀번호
  const askPw = s => {
    m.innerHTML = `<div class="tsv">${esc(s.name)} 비밀번호</div><div class="pwbox"><input id="pwI" type="password" inputmode="text" maxlength="20" placeholder="비밀번호" autocomplete="off"><button id="pwOk">들어가기</button></div><p class="pwmsg" id="pwM">선생님께 받은 서버 비밀번호를 넣어 주세요.</p><div class="row"><button id="pwBk">◀ 서버 고르기</button></div>`;
    const go = async () => { const v = $("pwI").value; $("pwM").textContent = "확인하는 중…"; const ok = window.NET ? await NET.checkPw(s, v).catch(() => false) : true; if (ok) { A.sfx("buy"); pickSlot(s); } else { A.sfx("no"); $("pwM").textContent = "비밀번호가 틀렸어요. 다시 넣어 주세요."; } };
    $("pwOk").onclick = go; $("pwI").onkeydown = e => { if (e.key === "Enter") go(); }; $("pwBk").onclick = titleMenu; setTimeout(() => $("pwI") && $("pwI").focus(), 50);
  };
  // 2) 캐릭터 2개 중 고르기
  const pickSlot = s => {
    m.innerHTML = `<div class="tsv">${esc(s.name)} · 키울 캐릭터를 골라요</div><div class="slots2">${[1, 2].map(k => { const sv = saveOf(s.id, k); return `<button class="srv" data-k="${k}"><b>캐릭터 ${k}</b><small>${sv ? `Lv.${lvOf(sv)} ${esc(sv.name)}` : "새로 만들기"}</small></button>`; }).join("")}</div><div class="row"><button id="slBk">◀ 서버 고르기</button></div>`;
    $("slBk").onclick = titleMenu;
    m.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      const k = +b.dataset.k; A.sfx("buy");
      M.setServer(s.id, k); if (window.NET) NET.useServer(s);
      pickMode(s, k);
    });
  };
  const startGame = k => {
    const sv = M.load();
    if (sv) { M.cont(); show("title", false); show("app"); M.resize(); M.enter(M.S.node, M.S.zone, M.S.x || null); }
    else { toast(`캐릭터 ${k}: Lv.1부터 새로 시작해요!`); prologue(); }
  };
  // 3) 혼자 / 함께
  const pickMode = (s, k) => {
    m.innerHTML = `<div class="tsv">${esc(s.name)} · 어떻게 플레이할까요?</div><div class="slots2"><button class="srv" id="mdS"><b>🙋 혼자 플레이하기</b><small>나 혼자 탐험해요</small></button><button class="srv" id="mdT"><b>🤝 함께 플레이하기</b><small>열린 방에 들어가거나 새 방을 만들어요</small></button></div><div class="row"><button id="mdBk">◀ 캐릭터 고르기</button></div>`;
    $("mdBk").onclick = () => pickSlot(s);
    $("mdS").onclick = () => { A.sfx("pop"); if (window.NET) NET.solo(); startGame(k); };
    $("mdT").onclick = () => { A.sfx("pop"); if (!window.NET) return startGame(k); NET.together(); pickRoom(s, k); };
  };
  // 4) 방 목록
  const pickRoom = (s, k) => {
    const mx = NET.maxp || 7;
    m.innerHTML = `<div class="tsv">${esc(s.name)} · 방을 골라요 (한 방 최대 ${mx}명)</div><div class="srvs" id="rmL"><p class="small" style="color:#fff">방 목록을 불러오는 중…</p></div><div class="pwbox"><input id="rmN" maxlength="12" placeholder="새 방 이름" autocomplete="off"><button id="rmC">새 방 만들기</button></div><p class="pwmsg" id="rmM">2명 이상 모이면 게임 화면에서 '연합게임 시작'을 모두 눌러요.</p><div class="row"><button id="rmR">↻ 새로고침</button><button id="rmBk">◀ 뒤로</button></div>`;
    $("rmBk").onclick = () => pickMode(s, k); $("rmR").onclick = () => pickRoom(s, k);
    $("rmC").onclick = async () => { const nm = $("rmN").value, sv = M.load(); $("rmM").textContent = "방을 만드는 중…"; try { await NET.makeRoom(nm, sv && sv.name); A.sfx("buy"); pickRoom(s, k); setTimeout(() => { const e = $("rmM"); if (e) e.textContent = "방을 만들었어요! 방 이름을 눌러 들어가요."; }, 300); } catch (e) { A.sfx("no"); $("rmM").textContent = e.message || "방을 만들지 못했어요."; } };
    NET.listRooms().then(list => { const el = $("rmL"); if (!el) return; el.innerHTML = NET.roomListHtml(list); el.querySelectorAll("[data-rc]").forEach(b => b.onclick = () => { A.sfx("pop"); NET.setPending({ j: b.dataset.rc }); startGame(k); }); })
      .catch(() => { const el = $("rmL"); if (el) el.innerHTML = '<p class="small" style="color:#fff">방 목록을 불러오지 못했어요. 새로고침을 눌러 주세요.</p>'; });
  };
  m.innerHTML = `<div class="tsv">서버를 골라 주세요</div><div class="srvs">${SV.map(s => { const sv = s.open && saveOf(s.id); const lv = sv ? (sv.admin ? (sv.vlv || 1) : sv.lv) : 0;
      const sv2 = s.open && saveOf(s.id, 2);
      return `<button class="srv${s.open ? "" : " off"}" data-s="${s.id}" ${s.open ? "" : "disabled"}><b>${esc(s.name)}</b><small>${s.open ? (sv || sv2 ? [sv, sv2].filter(Boolean).map(x => `Lv.${lvOf(x)} ${esc(x.name)}`).join(" · ") : esc(s.sub || "새로 시작")) : "오픈 준비중"}</small>${s.open ? '<i>OPEN</i>' : ""}</button>`; }).join("")}</div>
    <div class="row"><button id="t3">소리 ${opt.music ? "켜짐" : "꺼짐"}</button></div>`;
  m.onclick = e => e.stopPropagation();
  m.querySelectorAll(".srv:not(.off)").forEach(b => b.onclick = () => {
    const s = SV.find(x => x.id === b.dataset.s); A.sfx("pop");
    if (window.NET && s.room && !NET.hasPw(s)) askPw(s); else pickSlot(s);
  });
  $("t3").onclick = () => { opt.music = opt.sfx = !opt.music; saveOpt(); if (opt.music) A.play("title"); titleMenu(); };
}

// ---------- 프롤로그 ----------
let pRAF = 0;
function prologue() {
  show("title", false); show("pro"); A.play("night");
  const cv = $("pcv"), c = cv.getContext("2d"); let i = 0, t0 = performance.now(), typeT = 0;
  const IMGS = { eden: "bg_elim", promise: "bg4", abraham: "bg4", egypt: "map", moses: "bg2", pillar: "bg1", you: "bg_sea" };
  const setSlide = () => {
    const s = R.PROLOGUE[i]; t0 = performance.now(); $("pT").textContent = s.title; $("pV").innerHTML = s.v ? `"${esc(s.v)}"<small>${esc(s.r)}</small>` : "";
    const el = $("pX"); el.textContent = ""; let k = 0; clearInterval(typeT); typeT = setInterval(() => { k++; el.textContent = s.text.slice(0, k); if (k >= s.text.length) clearInterval(typeT); }, 38);
    $("pNext").textContent = i === R.PROLOGUE.length - 1 ? "나를 만들기 ▶" : "다음 ▶"; A.sfx("pop");
  };
  const fr = now => {
    if ($("pro").hidden) return; const s = R.PROLOGUE[i], t = (now - t0) / 1000;
    const d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
    const im = M.img(IMGS[s.scene]); const fade = Math.min(1, t / 0.8);
    if (M.ok(im)) {
      c.globalAlpha = fade; let sx = 0, sy = 0, sw = im.naturalWidth, sh = im.naturalHeight;
      if (s.scene === "egypt") { sx = sw * 0.0; sy = sh * 0.42; sw = sw * 0.36; sh = sh * 0.28; }
      const z = 1.08 + t * 0.012, ar = sw / sh; let dw = Math.max(W, H * ar) * z, dh = dw / ar; if (dh < H * z) { dh = H * z; dw = dh * ar; }
      c.drawImage(im, sx, sy, sw, sh, W / 2 - dw / 2 - t * 6, H * 0.42 - dh / 2, dw, dh);
      c.globalAlpha = 1;
    }
    const tint = { eden: "rgba(60,0,20,.45)", promise: "rgba(5,5,30,.55)", abraham: "rgba(0,0,20,.15)", egypt: "rgba(60,30,0,.35)", moses: "rgba(40,10,0,.25)", pillar: "rgba(0,0,0,.15)", you: "rgba(0,10,40,.4)" }[s.scene];
    c.fillStyle = tint; c.fillRect(0, 0, W, H);
    if (s.scene === "eden") { // 두루 도는 불 칼
      c.save(); c.translate(W * 0.72, H * 0.38); c.rotate(t * 1.4); c.globalCompositeOperation = "lighter"; for (let k = 0; k < 3; k++) { const g = c.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, "rgba(255,80,0,0)"); g.addColorStop(0.5, "rgba(255,200,80,.9)"); g.addColorStop(1, "rgba(255,80,0,0)"); c.fillStyle = g; c.rotate(Math.PI / 3); c.fillRect(-100, -6, 200, 12); } c.restore();
      c.save(); c.globalCompositeOperation = "lighter"; const rg = c.createRadialGradient(W * 0.72, H * 0.38, 5, W * 0.72, H * 0.38, 160); rg.addColorStop(0, "rgba(255,170,60,.6)"); rg.addColorStop(1, "rgba(255,80,0,0)"); c.fillStyle = rg; c.fillRect(0, 0, W, H); c.restore();
    }
    if (s.scene === "promise") { const a = Math.min(1, t / 3); c.save(); c.globalCompositeOperation = "lighter"; const rg = c.createRadialGradient(W * 0.5, H * 0.22, 2, W * 0.5, H * 0.22, 120 * a); rg.addColorStop(0, "rgba(255,250,220,1)"); rg.addColorStop(1, "rgba(255,240,180,0)"); c.fillStyle = rg; c.fillRect(0, 0, W, H); c.restore(); }
    if (s.scene === "pillar") { const cl = M.img("i_cloud"); if (M.ok(cl)) { c.globalAlpha = 0.9; c.drawImage(cl, W * 0.55, H * 0.05, 240, 120); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.moveTo(W * 0.55 + 70, H * 0.15); c.lineTo(W * 0.55 + 170, H * 0.15); c.lineTo(W * 0.55 + 150, H * 0.75); c.lineTo(W * 0.55 + 90, H * 0.75); c.fill(); c.globalAlpha = 1; } }
    if (s.scene === "you") { c.save(); c.globalAlpha = Math.min(1, t / 2); for (let k = 0; k < 14; k++) { const x = W * (0.1 + k * 0.06), y = H * 0.7 + Math.sin(k * 3) * 6; c.fillStyle = "rgba(10,10,30,.85)"; c.beginPath(); c.arc(x, y - 52, 11, 0, 7); c.fill(); c.fillRect(x - 10, y - 42, 20, 42); } c.fillStyle = "#ffe27a"; const x = W * 0.1 + 6 * W * 0.06; c.beginPath(); c.arc(x, H * 0.7 - 52 + Math.sin(6 * 3) * 6, 13, 0, 7); c.fill(); c.restore(); }
    pRAF = requestAnimationFrame(fr);
  };
  setSlide(); cancelAnimationFrame(pRAF); pRAF = requestAnimationFrame(fr);
  $("pNext").onclick = () => { const s = R.PROLOGUE[i], el = $("pX"); if (el.textContent.length < s.text.length) { clearInterval(typeT); el.textContent = s.text; return; } i++; if (i >= R.PROLOGUE.length) { clearInterval(typeT); create(); } else setSlide(); };
  $("pSkip").onclick = () => { clearInterval(typeT); create(); };
}

// ---------- 캐릭터 만들기 ----------
function create() {
  show("pro", false); show("title", false); show("cre"); A.play("town");
  let ci = -1, look = null, name = "";
  const stepClass = () => {
    const C = ci >= 0 ? R.CLASSES[ci] : null;
    const bar = (l, v, mx) => `<div class="sbar"><span>${l}</span><i><b style="width:${Math.min(100, 100 * v / mx)}%"></b></i></div>`;
    $("cre").innerHTML = `<div class="cwrap"><h2>나는 누구일까?</h2><p class="lead">출애굽 행렬 속의 한 사람. 직업을 골라 주세요. (직업마다 쓰는 무기와 기술이 달라요)</p>
      <div class="cgrid">${R.CLASSES.map((c, i) => `<button class="cc ${i === ci ? "on" : ""}" data-i="${i}"><img src="img/${c.img}.png" alt=""><b>${c.name}</b><small>${esc(c.desc)}</small></button>`).join("")}</div>
      ${C ? `<div class="cdet"><img src="img/${C.img}.png" alt=""><div><h3>${C.name}</h3><p>${esc(C.desc)}</p>
        ${bar("체력", C.base.hp, 130)}${bar("신앙심", C.base.fp, 140)}${bar("공격", C.base.atk, 12)}${bar("방어", C.base.def, 6)}
        <div class="chips"><span>무기: ${C.wt.map(w => R.WT_NAME[w]).join(", ")}</span><span>기술: ${C.skill.name} (${esc(C.skill.desc)})</span><span>특성: ${C.passive}</span></div></div></div>` : ""}
      <div class="cbtns"><button class="g" id="cBack">처음으로</button><button id="cNext" ${C ? "" : "disabled"}>다음: 꾸미기 ▶</button></div></div>`;
    $("cre").querySelectorAll(".cc").forEach(b => b.onclick = () => { ci = +b.dataset.i; A.sfx("equip"); look = Object.assign({}, R.CLASSES[ci].look); stepClass(); $("cre").querySelector(".cdet")?.scrollIntoView({ behavior: "smooth", block: "nearest" }); });
    $("cBack").onclick = () => { show("cre", false); title(true); };
    $("cNext").onclick = () => { A.sfx("buy"); stepLook(); };
  };
  const stepLook = () => {
    const C = R.CLASSES[ci], eq = Object.assign({ body: "tunic" }, C.start), wt = R.ITEMS[C.start.weapon].wt;
    $("cre").innerHTML = `<div class="cwrap"><h2>나를 꾸며요</h2><p class="lead">${C.name} · 장비는 상점에서 사서 바꿀 수 있어요. 꾸미기는 가방에서 언제든 다시 할 수 있어요.</p>
      <div class="look"><div><div class="pv"><canvas id="cpv"></canvas></div></div>
      <div><div class="opt"><b>이름</b><input class="nmIn" id="nmI" maxlength="8" placeholder="이름 (8자까지)" value="${esc(name)}"></div><div id="copts">${lookEditor(look)}</div></div></div>
      <div class="cbtns"><button class="g" id="cPrev">◀ 직업 다시 고르기</button><button id="cGo">출발!</button></div></div>`;
    preview($("cpv"), () => ({ look, eq, wtype: wt }));
    bindLook($("copts"), look);
    $("nmI").oninput = e => name = e.target.value.trim();
    $("cPrev").onclick = () => stepClass();
    $("cGo").onclick = () => {
      name = ($("nmI").value || "").trim(); if (!name) { $("nmI").focus(); toast("이름을 써 주세요"); $("nmI").style.borderColor = "#ff5c7a"; return; }
      A.jingle("portal"); M.newGame({ name, cls: C.id, look });
      show("cre", false); show("app"); M.resize(); M.enter("camp", 0, 150);
      setTimeout(() => say("moses", [`${name}, 잘 왔다! 나는 모세야.`, "위쪽에 [지도]와 [가방], 아래쪽에 지금 할 일이 보일 거야.", "머리 위에 노란 ! 가 있는 사람에게 [대화]를 걸어 봐."]), 900);
    };
  };
  stepClass();
}

// ---------- 버튼 연결 ----------
function bindPads() {
  const touch = "ontouchstart" in window || matchMedia("(pointer:coarse)").matches; document.body.classList.toggle("touch", touch);
  addEventListener("touchstart", () => { if (!document.body.classList.contains("touch")) { document.body.classList.add("touch"); M.resize(); } }, { once: true, passive: true });
  document.querySelectorAll(".pad button").forEach(b => {
    const k = b.dataset.k;
    b.addEventListener("pointerdown", e => { e.preventDefault(); if (layEdit) return; b.setPointerCapture?.(e.pointerId); b.classList.add("on"); A.init(); if (k === "eat") { if (M.mode === "play") M.eat(); return; } M.press(k, true); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => b.addEventListener(ev, () => { b.classList.remove("on"); if (k !== "eat") M.press(k, false); }));
    b.addEventListener("contextmenu", e => e.preventDefault());
  });
  $("mapB").onclick = () => { if (M.mode === "play") map(); };
  $("bagB").onclick = () => { if (M.mode === "play") bag(); };
  $("myC").onclick = () => { if (M.mode === "play") myChar(); };
  $("eatB").onclick = () => { if (M.mode === "play") M.eat(); };
  $("giftB").onclick = () => { if (M.mode === "play" && window.NET) NET.giftNear(); };
  $("menuB").onclick = () => { if (M.mode === "play") menu(); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) M.save(); });
}

// ---------- 화면·조작 설정 (버튼 크기, 글자 크기, 화면 크기, 버튼 위치) ----------
const LAYK = "unshakable-layout2";
let layEdit = false;
const MOVABLE = () => [];
function loadLay() { try { return JSON.parse(localStorage.getItem(LAYK) || "{}"); } catch (e) { return {}; } }
function applyView() {
  const r = document.documentElement.style;
  r.setProperty("--bs", opt.bs || 1); r.setProperty("--fs", opt.fs || 1);
  window.VIEWZ = opt.view || 1;
  document.body.classList.toggle("padswap", opt.pads === 2);
  const L = loadLay();
  MOVABLE().forEach(([k, el]) => { const p = L[k]; el.classList.toggle("moved", !!p); if (p) { el.style.left = p.x + "%"; el.style.top = p.y + "%"; } else { el.style.left = el.style.top = ""; } });
  const cbn = $("chatBtn"), hud = $("hud"); if (cbn && hud && cbn.parentNode !== hud) hud.insertBefore(cbn, $("menuB"));
  M.resize && M.resize();
}
function settings() {
  A.sfx("pop");
  const row = (label, key, vals) => `<div class="setr"><span>${label}</span><div>${vals.map(([v, t]) => `<button class="${(opt[key] || 1) === v ? "on" : ""}" data-o="${key}" data-v="${v}">${t}</button>`).join("")}</div></div>`;
  card(`<button class="x" id="cx">✕</button><h2>화면·조작 설정</h2>
    ${row("버튼 크기", "bs", [[0.85, "작게"], [1, "보통"], [1.2, "크게"], [1.4, "아주 크게"]])}
    ${row("글자 크기", "fs", [[0.9, "작게"], [1, "보통"], [1.15, "크게"], [1.3, "아주 크게"]])}
    ${row("화면 크기", "view", [[0.85, "넓게 보기"], [1, "보통"], [1.15, "크게 보기"], [1.3, "아주 크게"]])}
    ${row("방향키 위치", "pads", [[1, "왼쪽"], [2, "오른쪽"]])}
    <p class="small">왼손잡이는 방향키를 오른쪽으로 바꿔 보세요. 설정은 이 기기에만 저장돼요.</p>
    <button class="btn g" id="setBack">돌아가기</button>`);
  $("cx").onclick = closeCard; $("setBack").onclick = menu;
  $("cd").querySelectorAll("[data-o]").forEach(b => b.onclick = () => { opt[b.dataset.o] = +b.dataset.v; saveOpt(); applyView(); settings(); });

}
function layoutEdit() {
  if (!document.body.classList.contains("touch")) { document.body.classList.add("touch"); M.resize(); }
  layEdit = true; pause(); document.body.classList.add("layedit");
  const bar = document.createElement("div"); bar.id = "layBar"; bar.innerHTML = `<span>버튼을 끌어서 옮겨요</span><button id="layDone">완료</button>`; document.body.append(bar);
  const L = loadLay(); const cb = null;
  const offs = [];
  MOVABLE().forEach(([k, el]) => {
    const down = e => { e.preventDefault(); e.stopPropagation(); const r = el.getBoundingClientRect(); const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const box = $("rpad").getBoundingClientRect(), hw = r.width / 2 / box.width * 100, hh = r.height / 2 / box.height * 100;
      const mv = ev => { const x = Math.max(hw, Math.min(100 - hw, (ev.clientX - dx - box.left) / box.width * 100)), y = Math.max(hh, Math.min(100 - hh, (ev.clientY - dy - box.top) / box.height * 100)); L[k] = { x: +x.toFixed(1), y: +y.toFixed(1) }; el.classList.add("moved"); el.style.left = L[k].x + "%"; el.style.top = L[k].y + "%"; };
      const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); };
      addEventListener("pointermove", mv); addEventListener("pointerup", up); };
    el.addEventListener("pointerdown", down, true); offs.push(() => el.removeEventListener("pointerdown", down, true));
  });
  $("layDone").onclick = () => { try { localStorage.setItem(LAYK, JSON.stringify(L)); } catch (e) {} offs.forEach(f => f()); bar.remove(); document.body.classList.remove("layedit"); layEdit = false; if (cb && cb.dataset.wasHidden) cb.hidden = true; applyView(); resume(); toast("버튼 위치를 저장했어요"); };
}

function start() {
  if (window.PHONE_OK === false) return; // 휴대폰 전용
  M.boot(); bindPads(); applyView(); addEventListener("resize", () => setTimeout(applyView, 50));
  const cb = document.querySelector("#hud .coin, .coin"); if (cb) { cb.style.cursor = ""; cb.title = ""; cb.onclick = () => { if (M.mode === "play") toast("은화·금화 환전은 마을의 환전상에게 가요"); }; }
  ["map", "i_cloud", "bg_elim", "bg4", "bg2", "bg1", "bg_sea"].forEach(n => M.img(n));
  title();
}
const api = { exchange, settings, toast, banner, place, hud, tick, quest, boss, say, quiz, choice, shop, bag, menu, dead, map, title, closeCard, looks, card, review, prayerNote, exchange };
setTimeout(start, 0);
return api;
})();
