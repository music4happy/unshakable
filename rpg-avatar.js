// ===== 키움월드 캐릭터 그리기: 꾸미기 + 장비가 보이는 인형 방식 =====
window.AV = (() => {
"use strict";
const SKIN = ["#ffe3c8", "#f8d0a8", "#eab48a", "#cc915f", "#9c6642", "#fff0e0", "#f3c9a0", "#deaa7c", "#b8804f", "#7d4f31"];
const HAIRC = ["#2a1d18", "#4a3426", "#7a4a2a", "#a86b3c", "#d9b26a", "#e8e4dc", "#7b2f2f", "#111111", "#5c4033", "#b5651d", "#f0d58c", "#9e9e9e", "#a0522d", "#3b2f5c"];
const OUTFIT = ["#efe4c8", "#5b8fd6", "#d95a4e", "#3fa36b", "#8a5cc7", "#e2a33b", "#3c4a6b", "#d4708f", "#ffffff", "#2fa4a8", "#8b5a2b", "#c0392b", "#6b8e23", "#f4d03f", "#1f2a44", "#a3a3a3"];
const HAIRN = ["짧은 머리", "곱슬머리", "긴 머리", "묶은 머리", "땋은 머리", "두건", "머리띠 짧은 머리", "머리띠 곱슬머리", "머리띠 긴 머리", "머리띠 묶은 머리", "머리띠 땋은 머리", "띠 두른 두건"];
const EYEN = ["동그란 눈", "웃는 눈", "용감한 눈", "발그레 동그란 눈", "발그레 웃는 눈", "발그레 용감한 눈"];
const BEARDN = ["수염 없음", "짧은 수염", "긴 수염", "콧수염", "짧은 수염+콧수염", "긴 수염+콧수염"];
const IM = {};
const img = n => { if (!IM[n]) { const i = new Image(); i.src = `img/${n}.png`; IM[n] = i; } return IM[n]; };
const OL = "#2b2140";
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } return "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join(""); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function fo(c, col, lw = 2.4) { c.fillStyle = col; c.fill(); c.strokeStyle = OL; c.lineWidth = lw; c.lineJoin = "round"; c.stroke(); }
// 무기 그림 정보: 손잡이 위치(그림 비율 gx, gy), 그림 속 칼끝 방향(ang), 크기
const WI = {
  club: [0.22, 0.8, -0.85, 50], bsword: [0.2, 0.8, -0.79, 56], isword: [0.2, 0.8, -0.79, 58], gsword: [0.22, 0.78, -0.75, 62],
  spear: [0.25, 0.75, -0.79, 96], bspear: [0.25, 0.75, -0.79, 100], bow: [0.5, 0.5, -0.79, 58], gbow: [0.5, 0.5, -0.79, 60],
  sling: [0.42, 0.12, 1.4, 36], crook: [0.42, 0.85, -1.2, 66], rod: [0.25, 0.8, -0.79, 64], pstaff: [0.25, 0.78, -0.79, 68],
  ispear: [0.2, 0.8, -0.79, 100], lbow: [0.5, 0.5, -0.79, 64], gsling: [0.45, 0.2, 1.4, 40], mace: [0.2, 0.8, -0.79, 58], dsword: [0.2, 0.8, -0.79, 62], sstaff: [0.22, 0.8, -0.79, 72],
  kswd: [0.2, 0.8, -0.79, 64], golsw: [0.22, 0.78, -0.75, 72], sspear: [0.2, 0.8, -0.79, 104], jbow: [0.5, 0.5, -0.79, 66], dsling: [0.45, 0.2, 1.4, 40], cstaff: [0.22, 0.8, -0.79, 74],
  nsword: [0.22, 0.78, -0.75, 72], pspear: [0.2, 0.8, -0.79, 106], pbow: [0.5, 0.5, -0.79, 68], hsling: [0.45, 0.2, 1.4, 42], wstaff: [0.22, 0.8, -0.79, 76],
  sword7: [0.22, 0.78, -0.75, 74], spear7: [0.2, 0.8, -0.79, 108], bow7: [0.5, 0.5, -0.79, 70], sling7: [0.45, 0.2, 1.4, 42], staff7: [0.22, 0.8, -0.79, 78]
};
const ANG = a => a; // 각도(라디안): 0 = 앞쪽, -PI/2 = 위
// o = {look, eq, wtype, pose, t, atk(0~1, 없으면 -1), s, dir, hurt, alpha}
function draw(c, x, y, o = {}) {
  const L0 = o.look || {}, xHair = (L0.hair || 0) >= 6, xEye = (L0.eye || 0) >= 3, xBeard = (L0.beard || 0) >= 3;
  const L = Object.assign({}, L0, { hair: (L0.hair || 0) % 6, eye: (L0.eye || 0) % 3, beard: (L0.beard || 0) % 3 }), eq = o.eq || {}, s = o.s || 1, dir = o.dir || 1, t = o.t || 0, pose = o.pose || "idle";
  const skin = SKIN[L.skin || 0], skinD = shade(skin, -0.16), hairC = HAIRC[L.hairC || 0];
  const cloth0 = OUTFIT[L.outfit != null ? L.outfit : 1], acc = OUTFIT[L.accent != null ? L.accent : 5];
  const robe = eq.body === "linen" || eq.body === "ephod" ? "#f8f4ea" : eq.body === "purple" ? "#6c3fb0" : cloth0;
  const longRobe = eq.body === "linen" || eq.body === "purple" || eq.body === "ephod";
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  const walk = pose === "walk" ? Math.sin(t * 12) : 0, air = pose === "jump", climb = pose === "climb";
  const bob = pose === "walk" ? -Math.abs(Math.sin(t * 12)) * 2.5 : pose === "idle" ? Math.sin(t * 2.4) * 1.1 : 0;
  const wt = o.wtype || "melee", a = o.atk != null && o.atk >= 0 ? Math.min(1, o.atk) : -1;
  // ---- 망토 (맨 뒤)
  if (eq.acc === "cloak" || eq.body === "cloak") { const fl = Math.abs(walk) * 8 + (air ? 10 : 0); c.beginPath(); c.moveTo(-10, -60 + bob); c.quadraticCurveTo(-28 - fl, -34 + bob, -26 - fl * 1.4, -12); c.quadraticCurveTo(-12, -8, 6, -14); c.lineTo(8, -58 + bob); c.closePath(); fo(c, "#c43b32"); c.fillStyle = "rgba(0,0,0,.15)"; c.beginPath(); c.moveTo(-12, -56 + bob); c.quadraticCurveTo(-22 - fl, -32, -22 - fl * 1.3, -14); c.lineTo(-14, -12); c.closePath(); c.fill(); }
  // ---- 긴 머리 뒤쪽
  const hx = 3, hy = -90 + bob, HR = 27;
  if (L.hair === 2) { c.beginPath(); c.moveTo(-24, hy - 6); c.quadraticCurveTo(-32, hy + 26, -22, hy + 40); c.lineTo(-2, hy + 36); c.lineTo(4, hy); c.closePath(); fo(c, hairC); }
  if (L.hair === 3) { const sw = Math.sin(t * 5) * 3 + (pose === "walk" ? walk * 4 : 0); c.beginPath(); c.moveTo(-20, hy - 8); c.quadraticCurveTo(-38 - sw, hy + 6, -30 - sw, hy + 30); c.quadraticCurveTo(-24, hy + 18, -16, hy + 2); c.closePath(); fo(c, hairC); rr(c, -24, hy - 10, 9, 9, 3); fo(c, acc, 1.8); }
  // ---- 다리
  const legTop = -28;
  const legs = [[-6, air ? 0.5 : climb ? Math.sin(t * 10) * 0.5 : walk * 0.6], [5, air ? -0.25 : climb ? -Math.sin(t * 10) * 0.5 : -walk * 0.6]];
  legs.forEach(([lx, ang], i) => {
    c.save(); c.translate(lx, legTop + bob * 0.4); c.rotate(ang);
    rr(c, -5, 0, 10, 24, 5); fo(c, i ? skin : skinD, 2.2);
    // 샌들
    const FEET = { sandals: "#8a4f22", lboots: "#6b3f1f", iboots: "#8d96a0", gboots: "#f2c230" }; const sc = FEET[eq.feet] || "#6b4a33";
    if (eq.feet && eq.feet !== "sandals") { rr(c, -6.5, 9, 13, 16, 4); fo(c, sc, 2); if (eq.feet === "gboots") { c.fillStyle = "#fff6b0"; c.beginPath(); c.moveTo(-6, 12); c.lineTo(-14, 8); c.lineTo(-7, 17); c.closePath(); c.fill(); } }
    rr(c, -6, 21, 15, 7, 3.5); fo(c, sc, 2);
    c.strokeStyle = shade(sc, -0.3); c.lineWidth = 2; c.beginPath(); c.moveTo(-4, 16); c.lineTo(5, 21); c.stroke();
    c.restore();
  });
  c.translate(0, bob);
  // ---- 뒤 팔 (+방패)
  const backAng = climb ? 2.6 : air ? -0.7 : -walk * 0.55 + 0.12;
  c.save(); c.translate(-11, -58); c.rotate(backAng);
  if (eq.shield) { const im = img("e_" + eq.shield); if (im.complete && im.naturalWidth) { c.save(); c.translate(0, 18); c.rotate(-backAng); c.drawImage(im, -24, -24, 46, 46); c.restore(); } }
  rr(c, -5, -2, 10, 22, 5); fo(c, shade(robe, -0.2), 2.2); c.beginPath(); c.arc(0, 22, 5, 0, 7); fo(c, skinD, 2);
  c.restore();
  // ---- 몸통 (겉옷)
  const hem = longRobe ? -6 : -22, hw = longRobe ? 22 : 20;
  c.beginPath(); c.moveTo(-13, -62); c.quadraticCurveTo(0, -66, 13, -62); c.lineTo(hw - 1, hem - 2); c.quadraticCurveTo(0, hem + 4, -hw, hem - 2); c.closePath(); fo(c, robe);
  c.save(); c.clip(); c.fillStyle = "rgba(0,0,0,.13)"; c.fillRect(-25, -66, 12, 70); c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(4, -62, 5, 60);
  // 옷 무늬
  if (eq.body === "purple") { c.fillStyle = "#f2c94c"; c.fillRect(-2, -62, 4, 62); c.fillRect(-25, hem - 6, 50, 3); }
  if (eq.body === "linen") { c.fillStyle = "#3b6fd6"; c.fillRect(-25, hem - 7, 50, 3); }
  if (!longRobe) { c.fillStyle = shade(robe, -0.25); c.fillRect(-25, hem - 6, 50, 3); }
  c.restore();
  // 목둘레
  c.beginPath(); c.moveTo(-6, -63); c.lineTo(0, -55); c.lineTo(6, -63); c.strokeStyle = shade(robe, -0.35); c.lineWidth = 2; c.stroke();
  // 갑옷
  if (eq.body === "leather") { rr(c, -14, -61, 28, 30, 8); fo(c, "#8a5530", 2.2); c.strokeStyle = "#5a3418"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-10, -50); c.lineTo(10, -50); c.moveTo(-10, -42); c.lineTo(10, -42); c.stroke(); c.fillStyle = "#c9a36a"; c.beginPath(); c.arc(-7, -56, 1.8, 0, 7); c.arc(7, -56, 1.8, 0, 7); c.fill(); }
  if (eq.body === "scale") { rr(c, -16, -62, 32, 36, 9); fo(c, "#c58a3b", 2.2); c.save(); rr(c, -16, -62, 32, 36, 9); c.clip(); c.strokeStyle = "#7a4f1a"; c.lineWidth = 1.4; for (let yy = -59; yy < -26; yy += 6) for (let xx = -16 + (((yy + 59) / 6) % 2 ? 3 : 0); xx < 17; xx += 6) { c.beginPath(); c.arc(xx, yy, 3.4, 0, Math.PI); c.stroke(); } c.fillStyle = "rgba(255,255,255,.2)"; c.fillRect(2, -62, 6, 36); c.restore(); }
  const ARM = { iarmor: ["#a9b2bd", "#7d8794", "#b9c2cc"], chain: ["#c9d1da", "#8e98a4", "#dfe5eb"], barmor: ["#c58a3b", "#8f5f22", "#d9a45a"], rarmor: ["#f2c230", "#c79a14", "#ffe27a"] };
  if (ARM[eq.body]) { const [m1, m2, m3] = ARM[eq.body]; rr(c, -17, -63, 34, 38, 9); fo(c, m1, 2.4);
    if (eq.body === "chain") { c.strokeStyle = m2; c.lineWidth = 1.2; for (let yy = -58; yy < -28; yy += 5) for (let xx = -13; xx < 14; xx += 6) { c.beginPath(); c.arc(xx + (yy % 10 ? 3 : 0), yy, 2.2, 0, 7); c.stroke(); } }
    if (eq.body === "rarmor") { c.save(); c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 3); c.fillStyle = "#fff6b0"; c.beginPath(); c.ellipse(0, -46, 22, 26, 0, 0, 7); c.fill(); c.restore(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(0, -56); c.lineTo(3, -47); c.lineTo(0, -38); c.lineTo(-3, -47); c.closePath(); c.fill(); }
    c.fillStyle = m2; c.fillRect(-15, -45, 30, 3); c.fillRect(-15, -36, 30, 3); c.beginPath(); c.ellipse(-15, -60, 8, 6, 0, 0, 7); c.ellipse(15, -60, 8, 6, 0, 0, 7); fo(c, m3, 2); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(3, -61, 6, 34); }
  if (false) { c.fillStyle = "#7d8794"; c.fillRect(-15, -45, 30, 3); c.fillRect(-15, -36, 30, 3); c.beginPath(); c.ellipse(-15, -60, 8, 6, 0, 0, 7); c.ellipse(15, -60, 8, 6, 0, 0, 7); fo(c, "#b9c2cc", 2); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(3, -61, 6, 34); }
  if (eq.body === "ephod") { rr(c, -15, -62, 30, 34, 6); fo(c, "#f4ecd6", 2.2); ["#c9a227", "#3b6fd6", "#7b3fb0", "#c43b32"].forEach((col, i) => { c.fillStyle = col; c.fillRect(-13 + i * 7, -62, 3, 34); }); rr(c, -8, -56, 16, 14, 2); fo(c, "#e8c547", 1.6); const gc = ["#e63946", "#3b82f6", "#2bb673", "#f6c230", "#8a5cc7", "#ff8c42"]; for (let i = 0; i < 6; i++) { c.fillStyle = gc[i]; c.beginPath(); c.arc(-4 + (i % 3) * 4, -52 + Math.floor(i / 3) * 5, 1.5, 0, 7); c.fill(); } }
  // 띠
  rr(c, -17, -37, 34, 7, 3.5); fo(c, eq.body === "linen" ? "#3b6fd6" : acc, 2);
  c.beginPath(); c.moveTo(-12, -31); c.lineTo(-15, -22); c.lineTo(-9, -22); c.closePath(); fo(c, shade(eq.body === "linen" ? "#3b6fd6" : acc, -0.1), 1.6);
  if (eq.acc === "tassel") { c.strokeStyle = "#2f5fd0"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(14, -30); c.lineTo(16, -18); c.stroke(); c.fillStyle = "#2f5fd0"; c.beginPath(); c.arc(16, -16, 3, 0, 7); c.fill(); }
  if (eq.acc === "ring") { c.fillStyle = "#f2c230"; c.beginPath(); c.arc(0, -46, 3, 0, 7); c.fill(); }
  if (eq.acc === "necklace") { c.strokeStyle = "#d8dde3"; c.lineWidth = 2; c.beginPath(); c.arc(0, -66, 10, 0.25, Math.PI - 0.25); c.stroke(); c.beginPath(); c.ellipse(0, -55, 3.2, 4, 0, 0, 7); fo(c, "#3b82f6", 1.4); }
  // ---- 머리
  c.beginPath(); c.ellipse(hx - 21, hy + 5, 5.5, 7, 0, 0, 7); fo(c, skin, 2); c.fillStyle = skinD; c.beginPath(); c.ellipse(hx - 21, hy + 5, 2.5, 3.5, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(hx, hy, HR, 0, 7); fo(c, skin, 2.6);
  c.fillStyle = "rgba(0,0,0,.07)"; c.beginPath(); c.arc(hx - 6, hy + 2, HR - 3, Math.PI * 0.55, Math.PI * 1.45); c.fill();
  // 수염
  if (L.beard) {
    const bl = L.beard === 2 ? 34 : 18, bc = L.beard === 2 ? shade(hairC, 0.2) : hairC;
    c.beginPath(); c.moveTo(hx - 14, hy + 6); c.quadraticCurveTo(hx - 10, hy + bl, hx + 6, hy + bl + 2); c.quadraticCurveTo(hx + 22, hy + bl - 6, hx + 25, hy + 6); c.quadraticCurveTo(hx + 18, hy + 16, hx + 12, hy + 13); c.quadraticCurveTo(hx + 4, hy + 17, hx - 4, hy + 13); c.closePath(); fo(c, bc, 2.2);
    c.beginPath(); c.moveTo(hx + 4, hy + 11); c.quadraticCurveTo(hx + 12, hy + 7, hx + 20, hy + 10); c.strokeStyle = OL; c.lineWidth = 3; c.stroke();
  }
  // 눈·입
  const ey = hy + 3, e1 = hx + 5, e2 = hx + 17;
  if (o.hurt) { c.strokeStyle = OL; c.lineWidth = 2.6; [e1, e2].forEach(ex => { c.beginPath(); c.moveTo(ex - 3.5, ey - 3.5); c.lineTo(ex + 3.5, ey + 3.5); c.moveTo(ex + 3.5, ey - 3.5); c.lineTo(ex - 3.5, ey + 3.5); c.stroke(); }); }
  else if (L.eye === 1) { c.strokeStyle = OL; c.lineWidth = 3; c.lineCap = "round"; [e1, e2].forEach(ex => { c.beginPath(); c.arc(ex, ey + 2.5, 4.5, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }); }
  else {
    [e1, e2].forEach((ex, i) => { c.fillStyle = OL; c.beginPath(); c.ellipse(ex, ey, i ? 4 : 3.6, 6, 0, 0, 7); c.fill(); c.fillStyle = "#5a3d2a"; c.beginPath(); c.ellipse(ex + 0.4, ey + 2, i ? 2.6 : 2.3, 3, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + 1.3, ey - 2.4, 1.8, 0, 7); c.fill(); });
    c.strokeStyle = shade(hairC, -0.1); c.lineWidth = 2.2; c.lineCap = "round"; c.beginPath();
    if (L.eye === 2) { c.moveTo(e1 - 5, ey - 11); c.lineTo(e1 + 4, ey - 8); c.moveTo(e2 - 3, ey - 8); c.lineTo(e2 + 5, ey - 11); } else { c.moveTo(e1 - 4, ey - 10); c.quadraticCurveTo(e1, ey - 12, e1 + 4, ey - 10); c.moveTo(e2 - 3, ey - 10); c.quadraticCurveTo(e2 + 1, ey - 12, e2 + 5, ey - 10); }
    c.stroke();
  }
  c.fillStyle = "rgba(255,110,130,.33)"; c.beginPath(); c.ellipse(hx + 1, hy + 12, 4.5, 2.8, 0, 0, 7); c.ellipse(hx + 23, hy + 11, 3, 2.6, 0, 0, 7); c.fill();
  c.fillStyle = skinD; c.beginPath(); c.arc(hx + 13, hy + 9, 1.6, 0, 7); c.fill();
  if (!L.beard || L.beard === 1) { c.strokeStyle = "#7a3b3b"; c.lineWidth = 2.2; c.lineCap = "round"; c.beginPath(); if (o.hurt) c.arc(hx + 12, hy + 19, 3, Math.PI * 1.15, Math.PI * 1.85); else if (!L.beard) c.arc(hx + 12, hy + 13, 3.6, 0.25, Math.PI - 0.25); c.stroke(); }
  // 머리카락
  const hs = L.hair || 0;
  const hl = () => { c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(hx - 2, hy - 20, 10, 3.2, -0.25, 0, 7); c.fill(); };
  if (hs === 5) { // 두건
    c.beginPath(); c.arc(hx - 1, hy - 1, HR + 2.5, Math.PI * 0.92, Math.PI * 2.04); c.lineTo(hx + 27, hy - 4); c.quadraticCurveTo(hx + 8, hy - 14, hx - 10, hy - 6); c.lineTo(hx - 22, hy + 14); c.closePath(); fo(c, robe === "#f8f4ea" ? "#e9dfc6" : shade(robe, 0.15), 2.4);
    c.beginPath(); c.moveTo(hx - 26, hy + 2); c.quadraticCurveTo(hx - 36, hy + 26, hx - 26, hy + 40); c.lineTo(hx - 14, hy + 34); c.lineTo(hx - 18, hy + 10); c.closePath(); fo(c, shade(robe, -0.05), 2.2);
    rr(c, hx - 27, hy - 10, 54, 6, 3); fo(c, acc, 1.8);
  } else if (hs === 1) { // 곱슬
    const pts = [[-24, 4], [-25, -8], [-20, -19], [-9, -26], [4, -28], [16, -23], [24, -12], [-14, -6]];
    c.beginPath(); pts.forEach(([px, py]) => { c.moveTo(hx + px + 9, hy + py); c.arc(hx + px, hy + py, 9, 0, 7); }); fo(c, hairC, 2.2);
    c.fillStyle = hairC; c.beginPath(); c.arc(hx - 4, hy - 12, 16, 0, 7); c.fill(); hl();
  } else {
    c.beginPath();
    c.moveTo(hx - 26, hy + 10); c.quadraticCurveTo(hx - 30, hy - 26, hx + 2, hy - 29); c.quadraticCurveTo(hx + 28, hy - 28, hx + 28, hy - 4);
    if (hs === 0) { c.lineTo(hx + 23, hy - 9); c.lineTo(hx + 19, hy - 3); c.lineTo(hx + 14, hy - 11); c.lineTo(hx + 8, hy - 5); c.lineTo(hx + 2, hy - 13); c.lineTo(hx - 6, hy - 6); c.lineTo(hx - 12, hy - 8); }
    else { c.quadraticCurveTo(hx + 16, hy - 14, hx + 4, hy - 15); c.quadraticCurveTo(hx - 8, hy - 10, hx - 14, hy - 2); }
    c.lineTo(hx - 17, hy + 12); c.closePath(); fo(c, hairC, 2.4); hl();
    if (hs === 4) { for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(hx - 19, hy + 18 + k * 11, 5.5, 7, 0, 0, 7); fo(c, hairC, 2); } rr(c, hx - 23, hy + 48, 8, 5, 2); fo(c, acc, 1.6); }
    if (hs === 2) { c.beginPath(); c.moveTo(hx - 16, hy - 2); c.quadraticCurveTo(hx - 20, hy + 20, hx - 15, hy + 30); c.lineTo(hx - 10, hy + 8); c.closePath(); fo(c, hairC, 2); }
  }
  // 추가 꾸미기: 머리띠 · 발그레 볼 · 콧수염
  if (xHair) { c.save(); c.strokeStyle = OL; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.arc(hx - 1, hy - 1, HR - 2, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.strokeStyle = acc; c.lineWidth = 5; c.stroke(); c.restore(); }
  if (xEye) { c.save(); c.fillStyle = "rgba(255,110,130,.38)"; c.beginPath(); c.ellipse(hx + 21, hy + 7, 5, 3, 0, 0, 7); c.ellipse(hx + 1, hy + 7, 5, 3, 0, 0, 7); c.fill(); c.restore(); }
  if (xBeard) { c.beginPath(); c.moveTo(hx + 3, hy + 12); c.quadraticCurveTo(hx + 12, hy + 6, hx + 21, hy + 12); c.quadraticCurveTo(hx + 12, hy + 10, hx + 3, hy + 12); c.closePath(); fo(c, hairC, 1.6); }
  // 머리 장비
  if (eq.head === "lcap") { c.beginPath(); c.ellipse(hx, hy - 17, 30, 15, 0, Math.PI, Math.PI * 2); c.lineTo(hx + 29, hy - 12); c.quadraticCurveTo(hx, hy - 5, hx - 29, hy - 12); c.closePath(); fo(c, "#9a5a2a", 2.4); c.strokeStyle = "#6b3a17"; c.lineWidth = 2; c.beginPath(); c.moveTo(hx - 26, hy - 18); c.quadraticCurveTo(hx, hy - 30, hx + 26, hy - 20); c.stroke(); }
  if (eq.head === "ihelm" || eq.head === "shelm") { const sh = eq.head === "shelm", h1 = sh ? "#f6cf3a" : "#9aa3ad", h2 = sh ? "#c79a14" : "#6c757f";
    if (sh) { c.save(); c.globalAlpha = 0.3 + 0.15 * Math.sin(t * 3); c.fillStyle = "#fff6b0"; c.beginPath(); c.arc(hx, hy - 14, HR + 12, 0, 7); c.fill(); c.restore(); }
    c.beginPath(); c.arc(hx, hy - 3, HR + 4, Math.PI * 1.03, Math.PI * 1.97); c.lineTo(hx + 31, hy + 2); c.lineTo(hx - 31, hy + 2); c.closePath(); fo(c, h1, 2.4); rr(c, hx - 32, hy - 5, 64, 7, 3); fo(c, h2, 2);
    rr(c, hx + 20, hy - 2, 7, 18, 3); fo(c, h2, 1.8); rr(c, hx - 2, hy - 4, 5, 14, 2); fo(c, h2, 1.6);
    if (sh) { c.beginPath(); c.moveTo(hx - 4, hy - 32); c.quadraticCurveTo(hx - 6, hy - 58, hx - 30, hy - 50); c.quadraticCurveTo(hx - 18, hy - 40, hx - 10, hy - 28); c.closePath(); fo(c, "#ffffff", 2); }
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(hx - 9, hy - 21, 10, 4, -0.3, 0, 7); c.fill(); }
  if (eq.head === "turban") { c.beginPath(); c.ellipse(hx, hy - 17, 30, 15, 0, Math.PI, Math.PI * 2); c.lineTo(hx + 29, hy - 12); c.quadraticCurveTo(hx, hy - 5, hx - 29, hy - 12); c.closePath(); fo(c, "#f5eedc", 2.4); c.strokeStyle = "#cdbb93"; c.lineWidth = 2; c.beginPath(); c.moveTo(hx - 26, hy - 18); c.quadraticCurveTo(hx, hy - 30, hx + 26, hy - 20); c.moveTo(hx - 22, hy - 26); c.quadraticCurveTo(hx + 2, hy - 34, hx + 20, hy - 28); c.stroke(); }
  if (eq.head === "helmet" || eq.head === "ghelm") { const gh = eq.head === "ghelm", h1 = gh ? "#f2c230" : "#c58a3b", h2 = gh ? "#c79a14" : "#9a6424"; c.beginPath(); c.arc(hx, hy - 3, HR + 3, Math.PI * 1.03, Math.PI * 1.97); c.lineTo(hx + 30, hy - 1); c.lineTo(hx - 30, hy - 1); c.closePath(); fo(c, h1, 2.4); rr(c, hx - 31, hy - 6, 62, 7, 3); fo(c, h2, 2); rr(c, hx + 15, hy - 3, 5, 15, 2); fo(c, h2, 1.8); if (gh) { c.beginPath(); c.moveTo(hx - 4, hy - 30); c.quadraticCurveTo(hx - 20, hy - 52, hx - 34, hy - 36); c.lineTo(hx - 26, hy - 26); c.closePath(); fo(c, "#d63a30", 2); } c.beginPath(); c.moveTo(hx - 2, hy - 30); c.quadraticCurveTo(hx - 4, hy - 44, hx - 16, hy - 46); c.strokeStyle = "#c43b32"; c.lineWidth = 6; c.stroke(); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(hx - 9, hy - 21, 10, 4, -0.3, 0, 7); c.fill(); }
  if (eq.head === "crown") { c.beginPath(); c.moveTo(hx - 15, hy - 21); c.lineTo(hx - 17, hy - 37); c.lineTo(hx - 8, hy - 28); c.lineTo(hx, hy - 41); c.lineTo(hx + 8, hy - 28); c.lineTo(hx + 17, hy - 37); c.lineTo(hx + 15, hy - 21); c.closePath(); fo(c, "#f6c230", 2.2); c.fillStyle = "#e63946"; c.beginPath(); c.arc(hx, hy - 26, 3, 0, 7); c.fill(); c.fillStyle = "#3b82f6"; c.beginPath(); c.arc(hx - 10, hy - 24, 2, 0, 7); c.arc(hx + 10, hy - 24, 2, 0, 7); c.fill(); }
  // ---- 앞 팔 + 무기
  // th: 팔 각도(0 = 아래로), wd: 무기 끝이 향하는 방향(0 = 앞, -PI/2 = 위)
  let th, wd, ext = 0;
  if (climb) { th = Math.PI * 0.92 + Math.sin(t * 10) * 0.25; wd = -1.6; }
  else if (wt === "melee") {
    if (a >= 0) { const k = a < 0.25 ? a / 0.25 * 0.15 : Math.min(1, 0.15 + (a - 0.25) / 0.45 * 0.85); th = 2.75 + k * 2.75; wd = th + Math.PI / 2 - 0.3; } // 위 뒤에서 앞 아래로
    else { th = air ? -0.9 : walk * 0.45 - 0.25; wd = -1.15; }
  } else if (wt === "spear") {
    if (a >= 0) { th = -1.5; wd = -0.05; ext = Math.sin(a * Math.PI) * 18; } else { th = air ? -0.7 : walk * 0.3 - 0.35; wd = -1.42; }
  } else if (wt === "bow") {
    th = a >= 0 || air ? -1.5 : walk * 0.3 - 0.5; wd = a >= 0 ? -Math.PI / 2 : -1.2;
  } else if (wt === "sling") {
    if (a >= 0) { th = Math.PI + a * Math.PI * 2.2; wd = th + Math.PI / 2; } else { th = walk * 0.4 + 0.1; wd = Math.PI / 2; }
  } else { // magic
    if (a >= 0) { const k = Math.sin(a * Math.PI); th = -1.0 - k * 0.6; wd = -1.5 + k * 0.9; } else { th = air ? -1.1 : walk * 0.25 - 1.0; wd = -1.5; }
  }
  // 무기
  const wid = eq.weapon, info = WI[wid];
  const hand = { x: 11 + Math.cos(th + Math.PI / 2) * 21 + (wt === "spear" ? ext : 0), y: -58 + Math.sin(th + Math.PI / 2) * 21 };
  const drawW = () => {
    if (!wid || !info) return; const im = img("e_" + wid); if (!(im.complete && im.naturalWidth)) return;
    const [gx, gy, ang, size] = info; c.save(); c.translate(hand.x, hand.y); c.rotate(wd - ang);
    c.drawImage(im, -gx * size, -gy * size, size, size); c.restore();
  };
  const behind = wt === "bow" && a < 0;
  if (behind) drawW();
  c.save(); c.translate(11 + (wt === "spear" ? ext * 0.6 : 0), -58); c.rotate(th);
  rr(c, -5, -2, 10, 22, 5); fo(c, shade(robe, -0.04), 2.2);
  c.restore();
  if (!behind) drawW();
  c.beginPath(); c.arc(hand.x, hand.y, 5.2, 0, 7); fo(c, skin, 2);
  if (eq.acc === "bracelet") { const bx = 11 + Math.cos(th + Math.PI / 2) * 15, by = -58 + Math.sin(th + Math.PI / 2) * 15; c.beginPath(); c.arc(bx, by, 5.5, 0, 7); c.strokeStyle = "#f2c230"; c.lineWidth = 3.2; c.stroke(); c.fillStyle = "#e63946"; c.beginPath(); c.arc(bx, by - 4, 1.6, 0, 7); c.fill(); }
  if (wt === "bow" && a >= 0) { // 시위 당기기
    c.strokeStyle = "#f5f0e0"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(hand.x, hand.y - 26); c.lineTo(hand.x - 22 + a * 18, hand.y); c.lineTo(hand.x, hand.y + 26); c.stroke();
  }
  c.restore();
}
return { draw, SKIN, HAIRC, OUTFIT, HAIRN, EYEN, BEARDN, img, rr, shade };
})();
