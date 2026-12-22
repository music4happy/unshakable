// ===== 언쉐이커블 RPG 데이터 =====
// 성경 구절은 개역개정(대한성서공회)입니다. 지역 이름·성경 인용 외의 대사, 직업 능력치, 가격 등은 게임을 위해 지어낸 것입니다.
(() => {
const G = 940; // 땅 높이

// ---------- 직업 ----------
// wt: 쓸 수 있는 무기 종류 (melee 칼·막대기, spear 창, bow 활, sling 물매, magic 지팡이)
const CLASSES = [
  { id: "prophet", name: "선지자", img: "c_prophet", wt: ["magic"], start: { weapon: "crook" },
    desc: "하나님의 말씀을 전하는 사람. 지팡이로 빛을 쏘아 멀리서 싸워요.",
    base: { hp: 90, fp: 130, atk: 9, def: 3 }, grow: { hp: 11, fp: 7, atk: 2.2, def: 0.8 },
    skill: { k: "pillar", name: "불기둥", cost: 30, desc: "앞쪽에 불기둥을 세워 큰 피해" }, skill2: { k: "firefall", name: "하늘의 불", cost: 40, lv: 4, desc: "주위 모든 적에게 불이 떨어짐 (열왕기상 18장 38절)" }, passive: "신앙심 최대치 +30",
    look: { skin: 1, hairC: 1, hair: 0, eye: 2, beard: 0, outfit: 6, accent: 5 } },
  { id: "priest", name: "제사장", img: "c_priest", wt: ["magic"], start: { weapon: "crook", head: "turban" },
    desc: "백성을 위해 기도하고 돌보는 사람. 나와 친구들을 함께 회복시키는 힐러예요.",
    base: { hp: 100, fp: 120, atk: 8, def: 4 }, grow: { hp: 12, fp: 6, atk: 2.0, def: 1.0 },
    skill: { k: "incense", name: "향기로운 기도", cost: 25, desc: "나 HP 35%, 근처 친구 30% 회복 (연합은 1.5배)" }, skill2: { k: "bless", name: "축복 선포", cost: 30, lv: 4, desc: "나와 근처 친구들 방어 +35%, 조금 회복 (민수기 6장 24절)" }, passive: "음식 회복량 +50%",
    look: { skin: 1, hairC: 0, hair: 0, eye: 1, beard: 0, outfit: 0, accent: 1 } },
  { id: "archer", name: "궁수", img: "c_archer", wt: ["bow", "sling"], start: { weapon: "bow" },
    desc: "멀리서 정확하게 맞히는 사냥꾼. 치명타가 잘 터져요.",
    base: { hp: 95, fp: 90, atk: 10, def: 3 }, grow: { hp: 11, fp: 5, atk: 2.3, def: 0.8 },
    skill: { k: "triple", name: "세 갈래 화살", cost: 20, desc: "화살 세 발을 한꺼번에" }, skill2: { k: "rain", name: "화살 비", cost: 30, lv: 4, desc: "앞쪽에 화살 아홉 발이 쏟아짐" }, passive: "치명타 확률 +10%",
    look: { skin: 2, hairC: 1, hair: 3, eye: 0, beard: 0, outfit: 3, accent: 5 } },
  { id: "spear", name: "창병", img: "c_spear", wt: ["spear"], start: { weapon: "spear" },
    desc: "긴 창으로 앞을 지키는 병사. 공격 거리가 길어요.",
    base: { hp: 115, fp: 80, atk: 10, def: 5 }, grow: { hp: 14, fp: 4, atk: 2.2, def: 1.2 },
    skill: { k: "dash", name: "돌진 찌르기", cost: 20, desc: "앞으로 돌진하며 꿰뚫기" }, skill2: { k: "multi", name: "연속 찌르기", cost: 28, lv: 4, desc: "앞으로 다섯 번 빠르게 찌르기" }, passive: "창 공격 거리 +20%",
    look: { skin: 2, hairC: 0, hair: 1, eye: 2, beard: 0, outfit: 2, accent: 5 } },
  { id: "sword", name: "검술가", img: "c_sword", wt: ["melee"], start: { weapon: "bsword" },
    desc: "칼을 잘 다루는 용사. 가까이에서 강해요.",
    base: { hp: 120, fp: 80, atk: 11, def: 5 }, grow: { hp: 15, fp: 4, atk: 2.4, def: 1.2 },
    skill: { k: "spin", name: "회전 베기", cost: 20, desc: "주위를 한 바퀴 베기" }, skill2: { k: "cross", name: "십자 베기", cost: 28, lv: 4, desc: "앞쪽을 크게 베어 밀어내기" }, passive: "공격력 +10%",
    look: { skin: 2, hairC: 1, hair: 0, eye: 2, beard: 0, outfit: 0, accent: 2 } },
  { id: "common", name: "양치기", img: "c_common", wt: ["melee", "sling", "spear"], start: { weapon: "sling" },
    desc: "양 떼를 지키는 목자. 무엇이든 쓸 수 있고 가장 빨리 자라요.",
    base: { hp: 105, fp: 100, atk: 9, def: 4 }, grow: { hp: 13, fp: 6, atk: 2.2, def: 1.0 },
    skill: { k: "brave", name: "강하고 담대하라", cost: 25, desc: "12초 동안 공격·방어 +30%" }, skill2: { k: "five", name: "매끄러운 돌 다섯", cost: 25, lv: 4, desc: "물맷돌 다섯 개를 부채꼴로 (사무엘상 17장 40절)" }, passive: "경험치 +15%",
    look: { skin: 1, hairC: 2, hair: 1, eye: 1, beard: 0, outfit: 0, accent: 3 } },
  { id: "judge", name: "사사", img: "c_judge", wt: ["melee", "sling"], start: { weapon: "club" },
    desc: "어려울 때 백성을 이끄는 지도자. 나팔 소리로 적을 멈춰요.",
    base: { hp: 110, fp: 100, atk: 10, def: 5 }, grow: { hp: 13, fp: 6, atk: 2.2, def: 1.1 },
    skill: { k: "horn", name: "나팔과 횃불", cost: 30, desc: "주변 적을 3초 동안 멈추고 피해" }, skill2: { k: "samson", name: "삼손의 힘", cost: 35, lv: 4, desc: "땅을 내리쳐 주위 적을 멈추게 함" }, passive: "공격·방어 +5%",
    look: { skin: 1, hairC: 1, hair: 2, eye: 0, beard: 0, outfit: 5, accent: 2 } },
  { id: "royal", name: "왕족", img: "c_royal", wt: ["melee", "spear"], start: { weapon: "bsword" },
    desc: "왕의 집안 사람. 호령 한 번에 적이 밀려나요.",
    base: { hp: 105, fp: 90, atk: 10, def: 4 }, grow: { hp: 12, fp: 5, atk: 2.3, def: 1.0 },
    skill: { k: "roar", name: "왕의 호령", cost: 25, desc: "앞쪽으로 충격파" }, skill2: { k: "victory", name: "승리의 노래", cost: 35, lv: 4, desc: "나와 근처 친구들 공격 +30% (사무엘하 8장 14절)" }, passive: "세겔 획득 +20%",
    look: { skin: 1, hairC: 2, hair: 0, eye: 0, beard: 0, outfit: 2, accent: 5 } },
  { id: "noble", name: "귀족", img: "c_noble", wt: ["spear", "bow"], start: { weapon: "spear" },
    desc: "교양 있는 지도층. 장사에 밝아 물건을 싸게 사요.",
    base: { hp: 105, fp: 95, atk: 9, def: 5 }, grow: { hp: 12, fp: 6, atk: 2.1, def: 1.1 },
    skill: { k: "guard", name: "방패 진형", cost: 25, desc: "4초 동안 피해를 받지 않음" }, skill2: { k: "wall", name: "성벽 쌓기", cost: 30, lv: 4, desc: "적을 밀어내고 멈추게 함, 우리 편 방어 +35% (느헤미야 4장 17절)" }, passive: "상점 10% 할인",
    look: { skin: 0, hairC: 2, hair: 4, eye: 1, beard: 0, outfit: 4, accent: 5 } },
  { id: "elder", name: "장로", img: "c_elder", wt: ["magic", "melee"], start: { weapon: "crook" },
    desc: "지혜로운 어른. 기도로 신앙심이 빨리 차요.",
    base: { hp: 100, fp: 120, atk: 8, def: 4 }, grow: { hp: 12, fp: 7, atk: 2.0, def: 1.0 },
    skill: { k: "intercede", name: "중보 기도", cost: 30, desc: "나와 근처 친구들 6초 동안 HP 40% 회복" }, skill2: { k: "hands", name: "함께 드는 손", cost: 35, lv: 4, desc: "나와 근처 친구들 공격 +30%, 모세의 손 회복 (출애굽기 17장 12절)" }, passive: "신앙심 회복 2배",
    look: { skin: 2, hairC: 5, hair: 0, eye: 1, beard: 2, outfit: 0, accent: 6 } }
];

// ---------- 아이템 ----------
// slot: weapon, shield, body, head, acc, food · tier: 그 마을부터 상점에서 팜(0 비하히롯, 1 엘림, 2 시내산, 3 모압)
const ITEMS = {
  club: { slot: "weapon", wt: "melee", name: "나무 막대기", atk: 4, price: 15, tier: 0, desc: "들판에서 주운 단단한 막대기" },
  bsword: { slot: "weapon", wt: "melee", name: "청동 칼", atk: 9, lv: 2, price: 80, tier: 0 },
  isword: { slot: "weapon", wt: "melee", name: "쇠 칼", atk: 16, price: 240, tier: 1, lv: 4 },
  gsword: { slot: "weapon", wt: "melee", name: "빛나는 장검", atk: 27, price: 640, tier: 2, lv: 9 },
  spear: { slot: "weapon", wt: "spear", name: "나무 창", atk: 8, lv: 1, price: 60, tier: 0 },
  bspear: { slot: "weapon", wt: "spear", name: "청동 창", atk: 16, price: 250, tier: 1, lv: 4 },
  bow: { slot: "weapon", wt: "bow", name: "사냥 활", atk: 7, lv: 1, price: 70, tier: 0 },
  gbow: { slot: "weapon", wt: "bow", name: "금빛 활", atk: 20, price: 460, tier: 2, lv: 8 },
  sling: { slot: "weapon", wt: "sling", name: "물매", atk: 6, price: 40, tier: 0, desc: "목동들이 쓰던 돌팔매" },
  crook: { slot: "weapon", wt: "magic", name: "목자의 지팡이", atk: 6, price: 50, tier: 0 },
  rod: { slot: "weapon", wt: "magic", name: "싹 난 지팡이", atk: 15, price: 300, tier: 1, lv: 5, desc: "꽃이 핀 아몬드 나무 지팡이" },
  pstaff: { slot: "weapon", wt: "magic", name: "빛의 지팡이", atk: 24, price: 560, tier: 2, lv: 9 },
  wshield: { slot: "shield", name: "나무 방패", def: 3, lv: 1, price: 40, tier: 0 },
  buckler: { slot: "shield", name: "둥근 가죽 방패", def: 5, lv: 3, price: 100, tier: 1 },
  bshield: { slot: "shield", name: "청동 방패", def: 9, price: 260, tier: 1, lv: 5 },
  gshield: { slot: "shield", name: "금빛 방패", def: 15, price: 580, tier: 2, lv: 9 },
  tunic: { slot: "body", name: "베 옷", def: 1, lv: 1, price: 10, tier: 0 },
  leather: { slot: "body", name: "가죽 조끼", def: 5, lv: 2, price: 120, tier: 0 },
  linen: { slot: "body", name: "흰 세마포 옷", def: 4, fp: 30, lv: 4, price: 220, tier: 1 },
  scale: { slot: "body", name: "비늘 갑옷", def: 11, price: 340, tier: 1, lv: 6 },
  purple: { slot: "body", name: "자색 옷", def: 7, coin: 0.1, lv: 8, price: 400, tier: 2, desc: "세겔 획득 +10%" },
  turban: { slot: "head", name: "흰 두건", def: 1, fp: 10, lv: 1, price: 40, tier: 0 },
  helmet: { slot: "head", name: "청동 투구", def: 5, lv: 4, price: 160, tier: 1 },
  crown: { slot: "head", name: "작은 왕관", def: 3, exp: 0.1, price: 900, tier: 3, lv: 10, desc: "경험치 +10%" },
  sandals: { slot: "feet", name: "튼튼한 신", spd: 0.12, lv: 1, price: 60, tier: 0, desc: "이동 속도 +12%" },
  tassel: { slot: "acc", name: "청색 술", fpr: 1, lv: 4, price: 140, tier: 1, desc: "신앙심 회복 +100%" },
  cloak: { slot: "acc", name: "붉은 망토", def: 2, spd: 0.08, lv: 3, price: 180, tier: 1 },
  ring: { slot: "acc", name: "금반지", atk: 4, def: 4, lv: 8, price: 480, tier: 2 },
  ispear: { slot: "weapon", wt: "spear", name: "쇠 창", atk: 26, price: 520, tier: 2, lv: 8 },
  lbow: { slot: "weapon", wt: "bow", name: "사냥꾼의 긴 활", atk: 13, price: 230, tier: 1, lv: 4 },
  gsling: { slot: "weapon", wt: "sling", name: "목동의 가죽 물매", atk: 16, price: 260, tier: 1, lv: 5, desc: "매끄러운 돌이 잘 날아가는 물매" },
  mace: { slot: "weapon", wt: "melee", name: "쇠 곤봉", atk: 20, price: 380, tier: 1, lv: 6 },
  dsword: { slot: "weapon", wt: "melee", name: "양날 칼", atk: 36, price: 1100, tier: 3, lv: 12 },
  sstaff: { slot: "weapon", wt: "magic", name: "수정 지팡이", atk: 33, price: 1050, tier: 3, lv: 12 },
  sshield: { slot: "shield", name: "은 방패", def: 12, price: 420, tier: 2, lv: 7 },
  iarmor: { slot: "body", name: "쇠 갑옷", def: 16, price: 620, tier: 2, lv: 9 },
  ephod: { slot: "body", name: "제사장의 에봇", def: 9, fp: 60, fpr: 0.5, price: 700, tier: 2, lv: 8, desc: "신앙심 +60, 신앙심 회복 +50%" },
  ghelm: { slot: "head", name: "금 투구", def: 9, price: 760, tier: 3, lv: 11 },
  necklace: { slot: "acc", name: "은 목걸이", def: 2, fp: 30, lv: 5, price: 260, tier: 1, desc: "신앙심 +30" },
  bracelet: { slot: "acc", name: "금 팔찌", atk: 6, lv: 7, price: 360, tier: 2 },
  // ---- 장신구·보석·목걸이·반지·신발 추가 ----
  sring: { slot: "acc", name: "은반지", atk: 2, def: 2, lv: 3, price: 150, tier: 1, desc: "작고 반짝이는 은반지 (게임 아이템)" },
  bandsash: { slot: "acc", name: "수놓은 띠", def: 3, fp: 20, lv: 6, price: 300, tier: 1, desc: "청색·자색 실로 수놓은 허리띠 (게임 아이템), 신앙심 +20" },
  ruby: { slot: "acc", name: "홍보석", atk: 8, lv: 9, price: 650, tier: 2, desc: "대제사장 흉패 첫 줄의 보석 (출애굽기 28장 17절)" },
  amneck: { slot: "acc", name: "자수정 목걸이", fp: 50, fpr: 0.3, lv: 10, price: 800, tier: 2, desc: "흉패 셋째 줄의 보석 (출애굽기 28장 19절), 신앙심 +50, 회복 +30%" },
  rbangle: { slot: "acc", name: "리브가의 손목고리", atk: 7, def: 5, lv: 13, price: 1200, tier: 3, desc: "\"열 세겔 무게의 금 손목고리 한 쌍\" (창세기 24장 22절 일부)" },
  jchain: { slot: "acc", name: "금 사슬 목걸이", atk: 5, def: 5, fp: 40, lv: 14, price: 1500, tier: 3, desc: "\"금 사슬을 목에 걸고\" (창세기 41장 42절)" },
  sapph: { slot: "acc", name: "남보석", atk: 6, def: 8, fp: 40, lv: 16, price: 1700, tier: 3, desc: "흉패 둘째 줄의 보석 (출애굽기 28장 18절)" },
  signet: { slot: "acc", name: "인장 반지", atk: 10, def: 6, coin: 0.1, lv: 18, price: 2000, tier: 3, desc: "바로가 요셉에게 끼워 준 반지 (창세기 41장 42절), 세겔 +10%" },
  wboots: { slot: "feet", name: "광야의 신", def: 3, spd: 0.15, lv: 8, price: 450, tier: 2, desc: "\"너희 발의 신이 해어지지 아니하였으며\" (신명기 29장 5절), 이동 속도 +15%" },
  dboots: { slot: "feet", name: "암사슴 발 신", def: 6, spd: 0.24, lv: 16, price: 1600, tier: 3, desc: "\"나의 발로 암사슴 발 같게 하시며\" (사무엘하 22장 34절 일부), 이동 속도 +24%" },
  // ---- 새 방패 · 투구 · 신발 · 갑옷 (레벨이 오르면 입을 수 있어요) ----
  lshield: { slot: "shield", name: "사자 방패", def: 18, lv: 12, price: 950, tier: 3, desc: "사자 무늬를 새긴 둥근 놋 방패" },
  tshield: { slot: "shield", name: "망대 방패", def: 23, lv: 15, price: 1400, tier: 3, desc: "몸을 다 가리는 큰 방패" },
  fshield: { slot: "shield", name: "믿음의 방패", def: 30, fp: 30, lv: 20, price: 2200, tier: 3, desc: "\"모든 것 위에 믿음의 방패를 가지고\" (에베소서 6장 16절)" },
  lcap: { slot: "head", name: "가죽 두건", def: 3, lv: 2, price: 70, tier: 0 },
  ihelm: { slot: "head", name: "쇠 투구", def: 13, lv: 14, price: 1100, tier: 3 },
  shelm: { slot: "head", name: "구원의 투구", def: 18, fp: 40, lv: 20, price: 2100, tier: 3, desc: "\"구원의 투구와 성령의 검 곧 하나님의 말씀을 가지라\" (에베소서 6장 17절)" },
  lboots: { slot: "feet", name: "가죽 신", def: 3, spd: 0.12, lv: 5, price: 180, tier: 1, desc: "이동 속도 +12%" },
  iboots: { slot: "feet", name: "쇠 징 신", def: 8, spd: 0.1, lv: 11, price: 700, tier: 2, desc: "이동 속도 +10%" },
  gboots: { slot: "feet", name: "평안의 복음의 신", def: 12, spd: 0.2, lv: 20, price: 1900, tier: 3, desc: "\"평안의 복음이 준비한 것으로 신을 신고\" (에베소서 6장 15절) · 이동 속도 +20%" },
  chain: { slot: "body", name: "사슬 갑옷", def: 21, lv: 12, price: 1000, tier: 3 },
  barmor: { slot: "body", name: "놋 갑옷", def: 26, lv: 15, price: 1450, tier: 3 },
  rarmor: { slot: "body", name: "의의 호심경", def: 33, fp: 30, lv: 20, price: 2300, tier: 3, desc: "\"진리로 너희 허리 띠를 띠고 의의 호심경을 붙이고\" (에베소서 6장 14절)" },
  bread: { slot: "food", name: "떡", hp: 40, price: 8, tier: 0 },
  figs: { slot: "food", name: "무화과", hp: 90, price: 20, tier: 0 },
  pomegranate: { slot: "food", name: "석류", hp: 170, price: 40, tier: 1 },
  honey: { slot: "food", name: "꿀", fp: 50, price: 25, tier: 0, desc: "신앙심 +50" },
  grain: { slot: "food", name: "볶은 곡식", hp: 30, fp: 40, price: 15, tier: 0, desc: "신앙심 +40, HP +30 (룻기 2장 14절)" },
  raisin: { slot: "food", name: "건포도 송이", fp: 120, price: 60, tier: 1, desc: "신앙심 +120 (사무엘상 25장 18절)" },
};
const WT_NAME = { melee: "칼·막대기", spear: "창", bow: "활", sling: "물매", magic: "지팡이" };

// ---------- 몬스터 ----------
// face: 그림이 바라보는 방향(-1 왼쪽) · move: walk, fly, roll
const MOBS = {
  scorpion: { name: "전갈", img: "m_scorpion", h: 66, hp: 26, atk: 6, def: 1, spd: 45, exp: 8, coin: [2, 5], move: "walk", face: -1, poison: 0.25 },
  jackal: { name: "들개", img: "m_jackal", h: 78, hp: 36, atk: 8, def: 2, spd: 110, exp: 11, coin: [3, 7], move: "walk", face: -1, lunge: 1 },
  vulture: { name: "독수리", img: "m_vulture", h: 84, hp: 30, atk: 9, def: 1, spd: 90, exp: 13, coin: [3, 8], move: "fly", face: -1, swoop: 1 },
  locust: { name: "메뚜기 떼", img: "m_locust", h: 78, hp: 22, atk: 7, def: 0, spd: 100, exp: 9, coin: [2, 5], move: "fly", face: -1 },
  whirl: { name: "모래 회오리", img: "m_whirl", h: 112, hp: 48, atk: 11, def: 3, spd: 140, exp: 16, coin: [4, 9], move: "walk", face: 1, kb: 2 },
  raider: { name: "아말렉 약탈자", img: "m_raider", h: 118, hp: 70, atk: 14, def: 5, spd: 75, exp: 24, coin: [8, 15], move: "walk", face: -1, flee: 1 },
  archer: { name: "아말렉 궁수", img: "m_archer", h: 118, hp: 55, atk: 12, def: 3, spd: 55, exp: 26, coin: [8, 15], move: "walk", face: -1, ranged: 1, flee: 1 },
  chief: { name: "아말렉 대장", img: "m_chief", h: 210, hp: 6000, atk: 120, def: 10, spd: 70, exp: 600, coin: [180, 220], move: "walk", face: 1, boss: 1, flee: 1, fixed: 1 },
  vanguard: { name: "아말렉 선봉장", img: "m_raider", h: 175, hp: 1600, atk: 60, def: 9, spd: 85, exp: 320, coin: [50, 70], move: "walk", face: -1, lunge: 1, fixed: 1, mid: 1 },
  archcap: { name: "아말렉 궁수대장", img: "m_archer", h: 170, hp: 1300, atk: 52, def: 7, spd: 60, exp: 320, coin: [50, 70], move: "walk", face: -1, ranged: 1, fixed: 1, mid: 1 },
  // ---- 제3장·제4장 (색만 바꾼 그림) ----
  cwar: { name: "가나안 군사", img: "m_raider", tint: "hue-rotate(95deg) saturate(1.1)", h: 120, hp: 80, atk: 15, def: 6, spd: 78, exp: 30, coin: [10, 18], move: "walk", face: -1, flee: 1 },
  carcher: { name: "가나안 궁수", img: "m_archer", tint: "hue-rotate(95deg) saturate(1.1)", h: 118, hp: 62, atk: 13, def: 4, spd: 55, exp: 32, coin: [10, 18], move: "walk", face: -1, ranged: 1, flee: 1 },
  gatekeep: { name: "여리고 문지기", img: "m_raider", tint: "hue-rotate(200deg) saturate(1.3)", h: 178, hp: 2600, atk: 80, def: 11, spd: 85, exp: 420, coin: [70, 90], move: "walk", face: -1, lunge: 1, fixed: 1, mid: 1 },
  gatearch: { name: "여리고 망대 궁수", img: "m_archer", tint: "hue-rotate(200deg) saturate(1.3)", h: 172, hp: 2200, atk: 70, def: 9, spd: 60, exp: 420, coin: [70, 90], move: "walk", face: -1, ranged: 1, fixed: 1, mid: 1 },
  jboss: { name: "여리고 수비대장", img: "m_chief", tint: "hue-rotate(160deg) saturate(1.2)", h: 215, hp: 9000, atk: 145, def: 12, spd: 70, exp: 900, coin: [240, 300], move: "walk", face: 1, boss: 1, flee: 1, fixed: 1 },
  aiboss: { name: "아이 성 장수", img: "m_chief", tint: "sepia(0.7) hue-rotate(-20deg)", h: 215, hp: 10000, atk: 155, def: 13, spd: 72, exp: 1000, coin: [260, 320], move: "walk", face: 1, boss: 1, flee: 1, fixed: 1 },
  amorite: { name: "아모리 군사", img: "m_raider", tint: "grayscale(0.6) brightness(0.9)", h: 122, hp: 90, atk: 16, def: 7, spd: 80, exp: 34, coin: [11, 20], move: "walk", face: -1, flee: 1 },
  amboss: { name: "아모리 연합군 대장", img: "m_chief", tint: "grayscale(0.5) hue-rotate(250deg)", h: 220, hp: 11000, atk: 165, def: 14, spd: 74, exp: 1100, coin: [280, 340], move: "walk", face: 1, boss: 1, flee: 1, fixed: 1 },
  ironcar: { name: "철 병거", img: "m_chariot", h: 150, hp: 120, atk: 20, def: 9, spd: 170, exp: 40, coin: [12, 22], move: "walk", face: 1, kb: 2 },
  sisera: { name: "시스라의 철 병거", img: "m_chariot", tint: "brightness(0.8) contrast(1.3)", h: 250, hp: 12000, atk: 175, def: 15, spd: 95, exp: 1200, coin: [300, 360], move: "walk", face: 1, boss: 1, fixed: 1 },
  midian: { name: "미디안 약탈자", img: "m_raider", tint: "hue-rotate(290deg) saturate(1.3)", h: 120, hp: 95, atk: 17, def: 7, spd: 85, exp: 36, coin: [12, 22], move: "walk", face: -1, flee: 1 },
  oreb: { name: "미디안 방백 오렙", img: "m_raider", tint: "hue-rotate(290deg) saturate(1.6)", h: 180, hp: 3000, atk: 90, def: 12, spd: 88, exp: 480, coin: [80, 100], move: "walk", face: -1, lunge: 1, fixed: 1, mid: 1 },
  zeeb: { name: "미디안 방백 스엡", img: "m_archer", tint: "hue-rotate(290deg) saturate(1.6)", h: 175, hp: 2700, atk: 80, def: 10, spd: 62, exp: 480, coin: [80, 100], move: "walk", face: -1, ranged: 1, fixed: 1, mid: 1 },
  mboss: { name: "미디안 대군 대장", img: "m_chief", tint: "hue-rotate(290deg) saturate(1.3)", h: 220, hp: 13000, atk: 185, def: 15, spd: 76, exp: 1300, coin: [320, 380], move: "walk", face: 1, boss: 1, flee: 1, fixed: 1 },
  phil: { name: "블레셋 군사", img: "m_raider", tint: "hue-rotate(35deg) saturate(1.6)", h: 124, hp: 100, atk: 18, def: 8, spd: 82, exp: 38, coin: [13, 24], move: "walk", face: -1, flee: 1 },
  pharcher: { name: "블레셋 궁수", img: "m_archer", tint: "hue-rotate(35deg) saturate(1.6)", h: 120, hp: 80, atk: 16, def: 6, spd: 58, exp: 40, coin: [13, 24], move: "walk", face: -1, ranged: 1, flee: 1 },
  pboss: { name: "블레셋 장수", img: "m_chief", tint: "hue-rotate(35deg) saturate(1.5)", h: 225, hp: 14000, atk: 195, def: 16, spd: 78, exp: 1400, coin: [340, 400], move: "walk", face: 1, boss: 1, flee: 1, fixed: 1 },
  snake: { name: "불뱀", img: "o_snake", h: 60, hp: 34, atk: 10, def: 2, spd: 55, exp: 14, coin: [3, 7], move: "walk", face: -1, poison: 0.4 },
  tumble: { name: "굴러오는 덤불", img: "o_tumble", h: 74, hp: 30, atk: 9, def: 2, spd: 150, exp: 12, coin: [2, 6], move: "roll", face: 1 },
  grumble: { name: "투덜 구름", img: "o_grumble", h: 90, hp: 1, atk: 5, def: 0, spd: 40, exp: 14, coin: [3, 6], move: "fly", face: 1, prayOnly: 1 },
  curse: { name: "저주 구름", img: "o_curse", h: 96, hp: 40, atk: 8, def: 2, spd: 50, exp: 15, coin: [3, 6], move: "fly", face: 1, drop: "scroll" }
};

// ---------- NPC ----------
const NPCS = {
  moses: { name: "모세", img: "n_moses" }, aaron: { name: "아론", img: "n_aaron" }, hur: { name: "훌", img: "n_hur" },
  miriam: { name: "미리암", img: "n_miriam" }, joshua: { name: "여호수아", img: "n_joshua" },
  smith: { name: "대장장이", img: "n_smith", shop: "arms", idle: "좋은 무기는 사람을 지키는 데 써야 해." },
  tailor: { name: "옷감 장수", img: "n_tailor", shop: "wear", idle: "광야 바람엔 튼튼한 옷이 최고지." },
  changer: { name: "환전상", img: "n_changer", exchange: 1, idle: "세겔·은화·금화를 바꿔 드려요. 안전한 마을에만 있어요." },
  merchant: { name: "떡 장수", img: "n_merchant", shop: "food", idle: "배고프면 싸우지도 못해. 떡 하나 사 가!" },
  well: { name: "우물지기", img: "n_wellkeeper", well: 1, idle: "물 한 모금 마시고 쉬어 가렴. 여기서 기록도 남겨 둘게." },
  dad: { name: "진영의 아버지", img: "n_dad" }, watch: { name: "구름 파수꾼", img: "n_watch" }, kid: { name: "꼬마 하나", img: "n_kid", h: 82 },
  grandma: { name: "기다리는 할머니", img: "n_grandma" }, hobab: { name: "호밥", img: "n_hobab" }, eli: { name: "고핫 자손 엘리", img: "n_eli" },
  student: { name: "수험생 준", img: "n_student" }, worker: { name: "지친 아빠", img: "n_worker" }, mom: { name: "바쁜 엄마", img: "n_mom" },
  bitten: { name: "물린 아저씨", img: "n_bitten", h: 92 }, guide: { name: "길잡이 별이", img: "n_guide" }, balak: { name: "모압 왕 발락", img: "n_balak" },
  balaam: { name: "발람", img: "n_balaam" }, donkey: { name: "발람의 나귀", img: "n_donkey", h: 96 }, magi: { name: "동방 박사", img: "n_magi" },
  pole: { name: "놋뱀", img: "i_pole" },
  priest: { name: "언약궤 멘 제사장", img: "n_eli" }, rahab: { name: "라합", img: "n_mom" }, gibeonite: { name: "기브온 사람", img: "n_worker" },
  deborah: { name: "사사 드보라", img: "n_miriam" }, barak: { name: "바락", img: "n_joshua" }, gideon: { name: "기드온", img: "n_dad" },
  manoah: { name: "마노아", img: "n_hobab" }, samson: { name: "삼손", img: "n_smith" },
  stones: { name: "요단의 돌 열두 개", img: "o_rock" }, achantent: { name: "아간의 장막", img: "i_tent" },
  w1: { name: "첫째 날", img: "o_pillar" }, w2: { name: "둘째 날", img: "o_pillar" }, w3: { name: "셋째 날", img: "o_pillar" }, w4: { name: "넷째 날", img: "o_pillar" },
  w5: { name: "다섯째 날", img: "o_pillar" }, w6: { name: "여섯째 날", img: "o_pillar" }, w7: { name: "일곱째 날", img: "o_pillar" }, rock: { name: "호렙 반석", img: "o_rock" }, tree: { name: "한 나무", img: "o_branch" }, pool: { name: "마라의 물", img: "i_manna" }
};
const IDLE = {
  moses: "하나님이 앞서 가신다. 우리는 따라가면 돼.", aaron: "형님 곁에서 돕는 게 내 일이야.", hur: "필요하면 언제든 부르렴.",
  miriam: "여호와를 찬송하라! 노래하면 두려움이 작아져.", joshua: "강하고 담대하자! 우리가 먼저 길을 열게.",
  dad: "아침마다 하늘부터 보는 게 우리 진영의 습관이야.", watch: "구름이 움직이면 제일 먼저 진영에 알리는 게 내 일이야.", kid: "구름아, 언제 떠오를 거야?",
  grandma: "기다리는 날에도 하나님은 여기 계시단다.", hobab: "광야 길은 내가 좀 알지.", eli: "언약궤를 메는 건 우리 집안의 일이야.",
  student: "시험이 일주일 남았어…", worker: "내년에도 일이 있을까…", mom: "오늘도 하루가 너무 길었어.", bitten: "으윽…",
  guide: "궁금한 건 언제든 물어봐! 아래 '지금 할 일'을 보면 길을 알 수 있어.", balak: "저주하라니까! 왜 자꾸 축복만 하는 거야!",
  balaam: "나는 하나님이 주시는 말만 할 수 있어.", donkey: "히힝. 하나님은 내 입도 여실 수 있는 분이야.", magi: "별이 멈춘 곳이 바로 여기야."
};
Object.keys(IDLE).forEach(k => { if (NPCS[k]) NPCS[k].idle = IDLE[k]; });

// ---------- 프롤로그 ----------
const PROLOGUE = [
  { scene: "eden", title: "에덴의 동쪽", text: "처음 사람은 하나님의 말씀을 떠났습니다. 그리고 동산 밖으로 나가게 되었습니다.",
    v: "여호와 하나님이 에덴 동산에서 그를 내보내어 그의 근원이 된 땅을 갈게 하시니라", r: "창세기 3장 23절" },
  { scene: "promise", title: "첫 약속", text: "하지만 하나님은 사람을 포기하지 않으셨습니다. 그날, 한 약속을 남기셨습니다.",
    v: "여자의 후손은 네 머리를 상하게 할 것이요", r: "창세기 3장 15절 (일부)" },
  { scene: "abraham", title: "별처럼 많은 자손", text: "오랜 세월이 흘러, 하나님은 아브라함을 부르시고 복을 약속하셨습니다.",
    v: "내가 너로 큰 민족을 이루고 네게 복을 주어 네 이름을 창대하게 하리니 너는 복이 될지라", r: "창세기 12장 2절" },
  { scene: "egypt", title: "애굽의 종살이", text: "약속의 자손은 애굽에서 종이 되었습니다. 벽돌을 굽는 고된 날들이 이어졌습니다.",
    v: "하나님이 그들의 고통 소리를 들으시고 하나님이 아브라함과 이삭과 야곱에게 세운 그의 언약을 기억하사", r: "출애굽기 2장 24절" },
  { scene: "moses", title: "보냄 받은 사람", text: "하나님은 모세를 부르셔서 바로 왕 앞으로 보내셨습니다.",
    v: "이제 내가 너를 바로에게 보내어 너에게 내 백성 이스라엘 자손을 애굽에서 인도하여 내게 하리라", r: "출애굽기 3장 10절" },
  { scene: "pillar", title: "구름 기둥, 불 기둥", text: "마침내 백성은 애굽을 나왔습니다. 하나님이 앞서 가시며 길을 보여 주셨습니다.",
    v: "낮에는 구름 기둥으로 그들의 길을 인도하시고 밤에는 불 기둥을 그들에게 비추사", r: "출애굽기 13장 21절 (일부)" },
  { scene: "you", title: "그리고, 너", text: "그 긴 행렬 가운데 한 사람이 있었습니다. 바다 앞 진영에서, 이제 너의 이야기가 시작됩니다.", v: "", r: "" }
];

// ---------- 지역 ----------
// 지도 좌표 x, y는 map.jpg 기준 비율(0~1). kind: town(마을), field(사냥터) · song: 배경 음악
// zones: 한 지역 안의 맵(오른쪽 끝 문으로 다음 맵)
const CH = [
  { id: 1, name: "제1장 출애굽", sub: "바다를 건너 시내산까지" },
  { id: 2, name: "제2장 광야 길", sub: "구름을 따라 모압 평지까지 (대림절 이야기)" },
  { id: 3, name: "제3장 가나안", sub: "요단을 건너 약속의 땅으로 (여호수아)" },
  { id: 4, name: "제4장 사사 시대", sub: "여호와께서 사사들을 세우사 (사사기)" }
];

const NODES = [
  // ===== 제1장 =====
  { id: "camp", ch: 1, name: "비하히롯 진영", kind: "town", x: 0.25, y: 0.86, tier: 0, song: "town", rec: 1,
    desc: "바닷가에 친 진영. 뒤에서는 애굽 군대가 쫓아오고 있다.",
    ref: { t: "이스라엘 자손에게 명령하여 돌이켜 바다와 믹돌 사이의 비하히롯 앞 곧 바알스본 맞은편 바닷가에 장막을 치게 하라", r: "출애굽기 14장 2절" },
    zones: [{ name: "비하히롯 진영", w: 2400, bg: "bg1", tint: "dusk", ground: "sand",
      plats: [[760, 840, 200], [1000, 740, 180]],
      npcs: [["changer", 420, G], ["well", 260, G], ["merchant", 560, G], ["moses", 1280, G], ["miriam", 1600, G], ["smith", 1900, G], ["tailor", 2160, G]],
      deco: [["i_tent", 120, 150], ["i_tent", 420, 160], ["i_tent", 1450, 150], ["pillar", 1100], ["i_tent", 2050, 160], ["sea", 2400]] }],
    quests: [
      { id: "c1", giver: "moses", title: "떠날 준비", type: "talk", target: "merchant", turnIn: "merchant", exp: 30, gift: { bread: 3 },
        intro: ["왔구나! 우리는 애굽을 나왔지만, 바로 왕의 병거가 뒤쫓아오고 있어.", "곧 길을 떠나야 해. 먼저 떡 장수에게 가서 먹을 것을 챙겨 오렴.", "가게 앞에서 [대화] 버튼을 누르면 물건을 살 수 있어."],
        targetLines: ["모세가 보냈구나? 이 떡 세 개는 그냥 가져가.", "가방에서 떡을 먹으면 HP가 차. 세겔을 모으면 다른 것도 살 수 있어!"] },
      { id: "c2", giver: "miriam", title: "두려울 때는", type: "pray", exp: 30,
        intro: ["저 멀리 흙먼지 보여? 애굽 병거들이야. 무섭지?", "나는 무서울 때 하나님께 말씀드려. 그러면 마음에 힘이 생겨.", "아무도 없는 곳에서 [기도] 버튼을 꾹 누르고 있어 봐. 신앙심이 가득 찰 때까지!"],
        doneLines: ["신앙심이 가득 찼구나! 신앙심이 높을수록 공격과 방어가 강해져. (최대 20%)", "기술을 쓰면 신앙심이 줄어들어. 기도하고, 만나를 먹고, 말씀 문제를 맞히면 다시 차올라."] },
      { id: "c3", giver: "moses", title: "바다 앞에서", type: "talk", target: "moses", exp: 40,
        intro: ["백성들이 겁에 질려 소리치고 있어. 앞에는 바다, 뒤에는 애굽 군대.", "하지만 하나님이 하실 일을 보자."],
        targetLines: ["\"너희는 두려워하지 말고 가만히 서서 여호와께서 오늘 너희를 위하여 행하시는 구원을 보라\" (출애굽기 14장 13절 일부)", "\"여호와께서 너희를 위하여 싸우시리니 너희는 가만히 있을지니라\" (출애굽기 14장 14절)", "이제 바다로 가자! 위쪽 [지도] 버튼을 눌러 '홍해'로 이동해."] }
    ] },
  { id: "sea", ch: 1, name: "홍해", kind: "field", x: 0.585, y: 0.87, song: "sea", rec: 1,
    desc: "바다가 갈라져 마른 땅이 되었다. 뒤에서 병거가 쫓아온다!",
    ref: { t: "이스라엘 자손이 바다 가운데를 육지로 걸어가고 물은 그들의 좌우에 벽이 되니", r: "출애굽기 14장 22절" },
    zones: [{ name: "바다 가운데 마른 길", w: 3800, bg: "bg_sea", tint: "night", ground: "seabed", fx: "spray",
      plats: [[700, 840, 180], [1150, 820, 200], [1400, 720, 160], [2050, 840, 220], [2600, 820, 180], [2850, 720, 180]],
      npcs: [["aaron", 260, G], ["miriam", 3600, G]],
      mobs: [["scorpion", 1, 500, 1300, 4], ["scorpion", 2, 1500, 2400, 4], ["jackal", 2, 2400, 3200, 3]],
      coins: [[760, 800], [1210, 780], [1460, 680], [2110, 800], [2660, 780], [2910, 680]],
      chariot: { from: 900, to: 3300 },
      deco: [["o_rock", 980, 90], ["o_rock", 1880, 110], ["o_rock", 3100, 90]] }],
    quests: [
      { id: "r1", giver: "aaron", title: "첫 싸움", type: "mob", mob: "scorpion", n: 3, turnIn: "aaron", exp: 40,
        intro: ["바다 밑바닥에 전갈들이 기어 나왔어. 길을 막고 있네!", "[공격] 버튼으로 전갈 3마리를 물리쳐 봐. 세겔(돈)도 떨어질 거야."],
        doneLines: ["잘했어! 레벨이 오르면 더 강해지고, 세겔을 모으면 상점에서 좋은 장비를 살 수 있어."] },
      { id: "r2", giver: "aaron", title: "바다 가운데 마른 땅", type: "reach", x: 3450, turnIn: "miriam", exp: 80, chariot: 1,
        intro: ["\"모세가 바다 위로 손을 내밀매 여호와께서 큰 동풍이 밤새도록 바닷물을 물러가게 하시니 물이 갈라져 바다가 마른 땅이 된지라\" (출애굽기 14장 21절)", "뒤에서 병거가 온다! 멈추지 말고 오른쪽 끝, 건너편 바닷가까지 달려!", "병거는 이길 수 없어. 점프와 발판으로 피하면서 앞으로!"],
        doneLines: ["다 건넜어! 바다가 다시 덮여서 병거가 모두 사라졌어.", "\"내가 여호와를 찬송하리니 그는 높고 영화로우심이요 말과 그 탄 자를 바다에 던지셨음이로다\" (출애굽기 15장 1절)", "\"여호와는 나의 힘이요 노래시며 나의 구원이시로다\" (출애굽기 15장 2절 일부)"] }
    ] },
  { id: "marah", ch: 1, name: "마라", kind: "field", x: 0.55, y: 0.69, song: "desert", rec: 2,
    desc: "사흘 길을 걸어 찾은 물. 그런데 물이 써서 마실 수가 없다.",
    ref: { t: "마라에 이르렀더니 그 곳 물이 써서 마시지 못하겠으므로 그 이름을 마라라 하였더라", r: "출애굽기 15장 23절" },
    zones: [{ name: "마라의 샘", w: 3400, bg: "bg2", ground: "sand", fx: "dust",
      plats: [[600, 840, 200], [850, 740, 180], [1500, 840, 200], [1720, 740, 180], [1940, 640, 180], [1720, 540, 200], [2400, 840, 200]],
      ropes: [[2160, 640, G]],
      npcs: [["joshua", 260, G], ["moses", 2900, G]],
      objs: [["tree", 1800, 540], ["pool", 3150, G]],
      mobs: [["scorpion", 2, 450, 1300, 3], ["jackal", 3, 1300, 2500, 4], ["vulture", 3, 900, 2600, 2]],
      coins: [[660, 800], [910, 700], [1560, 800], [1780, 700], [2000, 600], [2460, 800]],
      deco: [["i_palm", 500, 190], ["o_rock", 1300, 90], ["i_palm", 2700, 200]] }],
    quests: [
      { id: "m1", giver: "joshua", title: "길을 여는 사람", type: "mob", mob: "jackal", n: 4, turnIn: "joshua", exp: 70,
        intro: ["나는 여호수아야. 들개 떼가 물가로 가는 길을 막고 있어.", "백성이 지나갈 수 있게 들개 4마리를 쫓아내 줘."],
        doneLines: ["고마워! 이제 모세에게 가 보자. 샘이 오른쪽 끝에 있어."] },
      { id: "m2", giver: "moses", title: "쓴 물이 달게", type: "steps", steps: ["tree", "pool"], turnIn: "moses", exp: 90,
        intro: ["\"백성이 모세에게 원망하여 이르되 우리가 무엇을 마실까 하매\" (출애굽기 15장 24절)", "나는 하나님께 부르짖었어. 그러자 하나님이 한 나무를 가리키셨지.", "언덕 위에 있는 나무를 가져와서 [살펴보기]로 물에 던져 줘!"],
        stepLines: { tree: ["나뭇가지를 꺾어 들었다. 이제 오른쪽 끝 샘으로!"], pool: ["나무를 물에 던졌다… 물이 맑아지고 단맛이 난다!", "\"모세가 여호와께 부르짖었더니 여호와께서 그에게 한 나무를 가리키시니 그가 물에 던지니 물이 달게 되었더라\" (출애굽기 15장 25절 일부)"] },
        doneLines: ["원망하던 자리에서 기도하니, 하나님이 쓴 물을 달게 하셨어."] },
      { id: "m3", giver: "moses", title: "치료하시는 하나님", type: "quiz", exp: 60,
        intro: ["오늘 있었던 일을 잘 기억하는지 볼까?"],
        questions: [
          { q: "마라의 물을 마시지 못한 까닭은? (출애굽기 15장 23절)", a: ["물이 너무 차가워서", "물이 써서", "물이 너무 적어서"], c: 1 },
          { q: "백성이 원망할 때 모세는 무엇을 했나요? (출애굽기 15장 25절)", a: ["여호와께 부르짖었다", "백성을 혼냈다", "다른 샘을 찾아 떠났다"], c: 0 },
          { q: "하나님은 자신을 어떤 분이라고 소개하셨나요? (출애굽기 15장 26절)", a: ["너희를 시험하는 여호와", "너희를 치료하는 여호와", "너희를 기다리는 여호와"], c: 1 }
        ],
        doneLines: ["\"나는 너희를 치료하는 여호와임이라\" (출애굽기 15장 26절 일부)", "이제 엘림으로 가자. 거기엔 샘이 많대!"] }
    ] },
  { id: "elim", ch: 1, name: "엘림", kind: "town", x: 0.42, y: 0.56, tier: 1, song: "town", rec: 3,
    desc: "샘 열둘과 종려나무 일흔 그루가 있는 오아시스 마을.",
    ref: { t: "그들이 엘림에 이르니 거기에 물 샘 열둘과 종려나무 일흔 그루가 있는지라 거기서 그들이 그 물 곁에 장막을 치니라", r: "출애굽기 15장 27절" },
    zones: [{ name: "엘림 오아시스", w: 2600, bg: "bg_elim", ground: "grass", fx: "leaf",
      plats: [[900, 840, 200], [1140, 740, 200]],
      npcs: [["changer", 460, G], ["well", 300, G], ["merchant", 620, G], ["moses", 1400, G], ["miriam", 1650, G], ["smith", 2000, G], ["tailor", 2300, G]],
      deco: [["i_palm", 120, 220], ["i_tent", 460, 150], ["i_palm", 820, 210], ["i_palm", 1280, 230], ["i_tent", 1820, 160], ["i_palm", 2180, 210], ["i_palm", 2500, 220]] }],
    quests: [
      { id: "e1", giver: "well", title: "열두 샘", type: "quiz", exp: 60,
        intro: ["엘림에 온 걸 환영해! 마라의 쓴 물 다음엔 이렇게 시원한 샘이 기다리고 있었지.", "엘림에 대해 말씀에 뭐라고 적혀 있는지 맞혀 볼래?"],
        questions: [
          { q: "엘림에 있던 물 샘은 몇 개였나요? (출애굽기 15장 27절)", a: ["일곱", "열둘", "마흔"], c: 1 },
          { q: "엘림에 있던 종려나무는 몇 그루였나요?", a: ["일흔 그루", "열 그루", "백 그루"], c: 0 },
          { q: "백성은 엘림에서 어디에 장막을 쳤나요?", a: ["산꼭대기", "바닷가", "물 곁"], c: 2 }
        ],
        doneLines: ["맞아! 하나님은 쓴 물 다음에 쉴 곳도 준비해 두셨어.", "상점에서 장비를 새로 갖추고, 우물에서 쉬었다 가렴."] },
      { id: "e2", giver: "moses", title: "다시 길로", type: "talk", target: "moses", exp: 40,
        intro: ["엘림에서 잘 쉬었니? 이제 신 광야로 가야 해.", "광야에는 먹을 것이 없어. 하지만 하나님이 준비하실 거야."],
        targetLines: ["지도에서 '신 광야'로 가자. 메뚜기 떼와 독수리를 조심해!"] }
    ] },
  { id: "sin", ch: 1, name: "신 광야", kind: "field", x: 0.31, y: 0.41, song: "desert", rec: 4,
    desc: "먹을 것이 없는 광야. 아침마다 하늘에서 양식이 내린다.",
    ref: { t: "보라 내가 너희를 위하여 하늘에서 양식을 비 같이 내리리니 백성이 나가서 일용할 것을 날마다 거둘 것이라", r: "출애굽기 16장 4절 (일부)" },
    zones: [{ name: "만나 내리는 광야", w: 3800, bg: "bg_sin", ground: "sand", fx: "manna", mannaRain: 1,
      plats: [[500, 840, 200], [760, 740, 200], [1020, 640, 200], [1500, 820, 220], [1760, 720, 180], [2300, 840, 220], [2560, 740, 200], [2820, 640, 200], [3200, 820, 200]],
      npcs: [["aaron", 260, G], ["moses", 3500, G]],
      mobs: [["locust", 4, 600, 1600, 4], ["scorpion", 4, 1400, 2400, 3], ["vulture", 5, 2200, 3300, 3], ["locust", 5, 2600, 3400, 3]],
      deco: [["i_tent", 140, 150], ["o_rock", 1300, 90], ["o_rock", 2100, 100], ["i_tent", 3650, 160]] }],
    quests: [
      { id: "s1", giver: "aaron", title: "이것이 무엇이냐", type: "collect", item: "manna", n: 10, turnIn: "aaron", exp: 100,
        intro: ["배가 고프다고 백성들이 원망했어. 그런데 오늘 아침, 땅에 하얀 것이 내렸어!", "\"그 이슬이 마른 후에 광야 지면에 작고 둥글며 서리 같이 가는 것이 있는지라\" (출애굽기 16장 14절)", "만나를 10개 거두어 와 줘. 만나를 먹으면 신앙심도 차올라!"],
        doneLines: ["\"이는 여호와께서 너희에게 주어 먹게 하신 양식이라\" (출애굽기 16장 15절 일부)"] },
      { id: "s2", giver: "aaron", title: "메뚜기 떼", type: "mob", mob: "locust", n: 6, turnIn: "aaron", exp: 90,
        intro: ["메뚜기 떼가 몰려와서 사람들이 놀라고 있어. 6무리를 쫓아내 줘!"],
        doneLines: ["휴, 이제 조용하네. 모세에게 가 보렴."] },
      { id: "s3", giver: "moses", title: "날마다 주시는 양식", type: "quiz", exp: 80,
        intro: ["하나님은 사십 년 동안 날마다 만나를 주셨어. 만나에 대해 알아볼까?"],
        questions: [
          { q: "\"하늘에서 양식을 비 같이 내리리니 백성이 나가서 ( ______ ) 날마다 거둘 것이라\" (출애굽기 16장 4절)", a: ["일 년 먹을 것을", "일용할 것을", "먹고 싶은 만큼"], c: 1 },
          { q: "만나를 처음 본 백성이 서로 한 말은? (출애굽기 16장 15절)", a: ["이것이 무엇이냐", "이것은 떡이다", "이것은 눈이다"], c: 0 },
          { q: "만나의 맛은 어땠나요? (출애굽기 16장 31절)", a: ["소금처럼 짰다", "아무 맛이 없었다", "꿀 섞은 과자 같았다"], c: 2 }
        ],
        doneLines: ["오늘 먹을 것을 오늘 주시는 하나님! 이제 르비딤으로 가자."] }
    ] },
  { id: "rephidim", ch: 1, name: "르비딤", kind: "field", x: 0.44, y: 0.36, song: "wild", rec: 6,
    desc: "물이 없는 바위 골짜기. 아말렉이 쳐들어온다.",
    ref: { t: "그 때에 아말렉이 와서 이스라엘과 르비딤에서 싸우니라", r: "출애굽기 17장 8절" },
    zones: [{ name: "르비딤 골짜기", w: 4200, bg: "bg_rep", ground: "rock", fx: "dust",
      plats: [[600, 840, 200], [850, 740, 180], [1600, 840, 200], [1850, 740, 200], [2100, 640, 200], [2600, 820, 200]],
      npcs: [["moses", 260, G], ["joshua", 1400, G], ["aaron", 3080, 700], ["hur", 3240, 700]],
      objs: [["rock", 1100, G]],
      hill: { x: 3020, w: 320, y: 700 },
      mobs: [["raider", 6, 1700, 2900, 4], ["archer", 6, 2000, 2900, 2], ["vulture", 5, 400, 1300, 2], ["vanguard", 8, 2200, 2700, 1], ["archcap", 8, 2500, 3000, 1]],
      boss: { k: "chief", x: 3800, lv: 9, arena: [3360, 4200] },
      deco: [["o_rock", 480, 100], ["o_rock", 2400, 110]] }],
    quests: [
      { id: "p1", giver: "moses", title: "반석에서 나온 물", type: "steps", steps: ["rock"], turnIn: "moses", exp: 90,
        intro: ["여기엔 마실 물이 한 방울도 없어. 백성들이 또 원망하고 있어.", "하나님이 말씀하셨어. \"너는 그 반석을 치라 그것에서 물이 나오리니 백성이 마시리라\" (출애굽기 17장 6절 일부)", "저 앞의 큰 바위에 가서 [살펴보기]를 눌러 줘!"],
        stepLines: { rock: ["바위를 치자 물이 콸콸 쏟아져 나온다!", "모두 물을 마시고 힘을 얻었다. (HP·신앙심 모두 회복)"] },
        doneLines: ["하나님은 바위에서도 물을 내실 수 있는 분이야."] },
      { id: "p2", giver: "joshua", title: "아말렉이 왔다", type: "mob", mob: "raider", n: 5, turnIn: "joshua", exp: 160,
        intro: ["\"그 때에 아말렉이 와서 이스라엘과 르비딤에서 싸우니라\" (출애굽기 17장 8절)", "모세는 언덕 위에서 하나님의 지팡이를 들고 있을 거야. 우리는 골짜기를 지키자!", "약탈자 5명을 물리쳐 줘. 쓰러진 약탈자는 도망쳐."],
        doneLines: ["좋아! 그런데 저기 덩치 큰 장수 둘이 버티고 있어."] },
      { id: "p2b", giver: "joshua", title: "중간 보스: 아말렉 선봉장", type: "mob", mob: "vanguard", n: 1, turnIn: "joshua", exp: 300, gift: { pomegranate: 2 },
        intro: ["앞장서서 달려드는 아말렉 선봉장이야. 아주 강해!", "혼자서는 힘들어. [함께] 버튼으로 친구들을 불러서 같이 싸워!", "제사장 친구가 있으면 회복을 받을 수 있어."],
        doneLines: ["선봉장이 도망쳤어! 이제 궁수대장만 남았어."] },
      { id: "p2c", giver: "joshua", title: "중간 보스: 아말렉 궁수대장", type: "mob", mob: "archcap", n: 1, turnIn: "joshua", exp: 300, gift: { pomegranate: 2 },
        intro: ["멀리서 화살을 쏘는 궁수대장이야. 가까이 붙어서 싸워야 해.", "두 장수를 모두 물리쳐야 아말렉 대장이 나타나."],
        doneLines: ["두 장수를 다 물리쳤어! 이제 진짜 대장이 나온다. 오른쪽 끝으로 가자!", "아말렉 대장은 혼자서는 절대 이길 수 없을 만큼 강해. 친구들과 함께 가!"] },
      { id: "p3", giver: "joshua", title: "여호와 닛시", type: "boss", mob: "chief", turnIn: "moses", exp: 400, song: "battle",
        intro: ["아말렉 대장이 오른쪽 끝에 있어. 언덕 위 모세를 봐!", "\"모세가 손을 들면 이스라엘이 이기고 손을 내리면 아말렉이 이기더니\" (출애굽기 17장 11절)", "모세의 팔이 내려가면 [기도] 버튼을 눌러! 아론과 훌처럼 함께 손을 붙들어 올리는 거야."],
        doneLines: ["\"아론과 훌이 한 사람은 이쪽에서, 한 사람은 저쪽에서 모세의 손을 붙들어 올렸더니 그 손이 해가 지도록 내려오지 아니한지라\" (출애굽기 17장 12절 일부)", "\"모세가 제단을 쌓고 그 이름을 여호와 닛시라 하고\" (출애굽기 17장 15절)", "'여호와 닛시'는 '여호와는 나의 깃발'이라는 뜻이야. 이긴 것은 우리 힘이 아니었어. 이제 시내산으로 가자!"] }
    ] },
  { id: "sinai", ch: 1, name: "시내산", kind: "town", x: 0.57, y: 0.45, tier: 2, song: "sinai", rec: 8,
    desc: "천둥과 번개가 치는 산. 하나님이 언약의 말씀을 주신 곳.",
    ref: { t: "나는 너를 애굽 땅, 종 되었던 집에서 인도하여 낸 네 하나님 여호와니라", r: "출애굽기 20장 2절" },
    zones: [{ name: "시내산 아래 진영", w: 2800, bg: "bg_sinai", ground: "rock", fx: "ember", tint: "storm",
      plats: [[1000, 840, 200], [1240, 740, 200]],
      npcs: [["changer", 460, G], ["well", 300, G], ["merchant", 620, G], ["aaron", 1500, G], ["moses", 1780, G], ["smith", 2200, G], ["tailor", 2500, G]],
      deco: [["i_tent", 140, 150], ["i_tent", 860, 160], ["i_tent", 1980, 150], ["i_tent", 2680, 160]] }],
    quests: [
      { id: "t1", giver: "moses", title: "열 가지 말씀", type: "quiz", exp: 200,
        intro: ["\"나는 너를 애굽 땅, 종 되었던 집에서 인도하여 낸 네 하나님 여호와니라\" (출애굽기 20장 2절)", "하나님은 먼저 우리를 구원하시고, 그다음에 함께 사는 길을 알려 주셨어.", "십계명을 잘 알고 있는지 볼까?"],
        questions: [
          { q: "제1계명: \"너는 나 외에는 ( ______ )을 네게 두지 말라\" (출애굽기 20장 3절)", a: ["다른 왕", "다른 신들", "다른 친구들"], c: 1 },
          { q: "제4계명: \"( ______ )을 기억하여 거룩하게 지키라\" (출애굽기 20장 8절)", a: ["생일", "안식일", "명절"], c: 1 },
          { q: "제5계명: \"네 ( ______ )를 공경하라\" (출애굽기 20장 12절)", a: ["선생님", "부모", "이웃"], c: 1 },
          { q: "\"네 이웃에 대하여 ( ______ ) 하지 말라\" (출애굽기 20장 16절)", a: ["거짓 증거", "인사", "칭찬"], c: 0 },
          { q: "십계명보다 먼저 있었던 일은? (출애굽기 20장 2절)", a: ["백성이 계명을 다 지켰다", "하나님이 종 되었던 집에서 인도하여 내셨다", "백성이 성막을 지었다"], c: 1 }
        ],
        doneLines: ["잘했어! 계명은 구원받은 사람이 하나님과 함께 사는 길이야."] },
      { id: "t2", giver: "moses", title: "구름이 떠오르면", type: "talk", target: "moses", exp: 100,
        intro: ["시내산에서 오래 머물렀구나. 이제 성막 위의 구름을 따라 광야 길을 떠날 거야."],
        targetLines: ["제1장 출애굽을 마쳤어! 지도에 '제2장 광야 길'이 열렸어.", "광야 길에서는 구름, 언약궤, 놋뱀, 그리고 한 별을 만나게 될 거야."] }
    ] },
  // ===== 제2장: 대림절 주일 말씀 (data.js의 주차별 퀘스트를 그대로 씁니다) =====
  { id: "cloud", ch: 2, week: 1, name: "구름이 머무는 진영", kind: "field", x: 0.52, y: 0.27, song: "town", rec: 8,
    desc: "성막 위에 구름이 머물러 있다. 오늘은 떠나는 날일까, 머무는 날일까?", camp: 1 },
  { id: "road", ch: 2, week: 2, name: "사흘 길", kind: "field", x: 0.66, y: 0.31, song: "desert", rec: 9,
    desc: "언약궤가 앞서 가며 쉴 곳을 찾는 길." },
  { id: "serpent", ch: 2, week: 3, name: "불뱀 광야", kind: "field", x: 0.82, y: 0.44, song: "wild", rec: 10,
    desc: "에돔 땅을 돌아가는 길. 백성의 마음이 상했다." },
  { id: "moab", ch: 2, week: 4, name: "모압 평지", kind: "field", x: 0.69, y: 0.18, song: "night", rec: 11, tier: 3,
    desc: "높은 산 위에서 발락과 발람이 진영을 내려다본다." },
  // ===== 제3장: 가나안 (여호수아) =====
  { id: "jordan", ch: 3, name: "요단강", kind: "town", x: 0.765, y: 0.1, tier: 3, song: "town", rec: 12,
    desc: "강물이 넘치는 요단. 언약궤를 멘 제사장들이 앞장선다.",
    ref: { t: "여호와의 언약궤를 멘 제사장들은 요단 가운데 마른 땅에 굳게 섰고 그 모든 백성이 요단을 건너기를 마칠 때까지 모든 이스라엘은 그 마른 땅으로 건너갔더라", r: "여호수아 3장 17절" },
    zones: [{ name: "요단 강가", w: 3600, bg: "bg_elim", ground: "grass", fx: "leaf",
      plats: [[700, 840, 200], [1500, 820, 200], [1750, 720, 180], [2700, 820, 200]],
      npcs: [["changer", 1850, G], ["well", 260, G], ["merchant", 480, G], ["smith", 700, G], ["tailor", 900, G], ["joshua", 1150, G], ["priest", 1450, G]],
      objs: [["stones", 2400, G]],
      mobs: [["jackal", 12, 1700, 2200, 3], ["snake", 12, 1900, 2300, 2], ["cwar", 12, 2600, 3500, 4]],
      deco: [["i_ark", 1600, 110], ["i_tent", 150, 150], ["i_palm", 2050, 190], ["i_palm", 3300, 200]] }],
    quests: [
      { id: "jd1", giver: "joshua", title: "강하고 담대하라", type: "talk", target: "joshua", exp: 300,
        intro: ["모세는 하나님 곁으로 갔어. 이제 내가 백성을 이끌고 요단을 건너야 해.", "하나님이 내게 말씀하셨어. \"내가 네게 명령한 것이 아니냐 강하고 담대하라 두려워하지 말며 놀라지 말라 네가 어디로 가든지 네 하나님 여호와가 너와 함께 하느니라\" (여호수아 1장 9절)"],
        targetLines: ["두려운 건 우리가 약해서가 아니야. 하나님이 함께 계신다는 걸 잊어서야.", "언약궤를 멘 제사장에게 가 보자!"] },
      { id: "jd2", giver: "priest", title: "강물이 멈추다", type: "steps", steps: ["stones"], turnIn: "joshua", exp: 450,
        intro: ["\"온 땅의 주 여호와의 궤를 멘 제사장들의 발바닥이 요단 물을 밟고 멈추면 요단 물 곧 위에서부터 흘러내리던 물이 끊어지고 한 곳에 쌓여 서리라\" (여호수아 3장 13절)", "우리가 먼저 물에 발을 디딜게. 너는 강 가운데로 건너가서 기념할 돌 열두 개가 있는 곳을 찾아 [살펴보기]를 눌러 줘."],
        stepLines: { stones: ["지파마다 하나씩, 돌 열두 개를 어깨에 메고 나왔다.", "\"이 돌들이 이스라엘 자손에게 영원히 기념이 되리라\" (여호수아 4장 7절 일부)", "나중에 아이들이 \"이 돌은 뭐예요?\" 하고 물으면, 하나님이 하신 일을 이야기해 줄 거야."] },
        doneLines: ["물이 멈춘 그 길을 모두가 마른 땅으로 건넜어!", "하나님이 하신 일을 기억하는 것, 그게 믿음을 이어 가는 방법이야."] },
      { id: "jd3", giver: "joshua", title: "강 건너의 파수꾼", type: "mob", mob: "cwar", n: 6, turnIn: "joshua", exp: 500,
        intro: ["강 건너편에 가나안 군사들이 지키고 있어.", "가나안 군사 6명을 물리쳐 줘. 친구들과 함께라면 더 쉬워!"],
        doneLines: ["좋아! 이제 여리고 성이 보인다."] },
      { id: "jd4", giver: "joshua", title: "요단 말씀 퀴즈", type: "quiz", exp: 400,
        intro: ["요단에서 있었던 일을 잘 기억하는지 볼까?"],
        questions: [
          { q: "\"강하고 ( ______ ) 두려워하지 말며 놀라지 말라\" (여호수아 1장 9절)", a: ["용감하라", "담대하라", "지혜로우라"], c: 1 },
          { q: "요단 물이 멈춘 것은 누구의 발이 물을 밟았을 때인가요? (여호수아 3장 13절)", a: ["군사들", "언약궤를 멘 제사장들", "여호수아의 말"], c: 1 },
          { q: "요단에서 가져온 돌 열두 개는 무엇이 되었나요? (여호수아 4장 7절)", a: ["성벽", "영원한 기념", "집의 기둥"], c: 1 }
        ],
        doneLines: ["잘했어! 지도에 '여리고'가 열렸어."] }
    ] },
  { id: "jericho", ch: 3, name: "여리고", kind: "field", x: 0.845, y: 0.085, tier: 3, song: "wild", rec: 13,
    desc: "굳게 닫힌 성. 하나님은 칼보다 먼저 순종을 요구하셨다.",
    ref: { t: "이에 백성은 외치고 제사장들은 나팔을 불매 백성이 나팔 소리를 들을 때에 크게 소리 질러 외치니 성벽이 무너져 내린지라", r: "여호수아 6장 20절 (일부)" },
    zones: [{ name: "여리고 성 앞", w: 4400, bg: "bg2", ground: "sand", fx: "dust", tint: "dusk",
      plats: [[600, 840, 200], [2000, 820, 200], [2250, 720, 200], [3000, 820, 200]],
      npcs: [["rahab", 300, G], ["joshua", 650, G], ["priest", 900, G]],
      objs: [["w1", 1250, G], ["w2", 1450, G], ["w3", 1650, G], ["w4", 1850, G], ["w5", 2050, G], ["w6", 2250, G], ["w7", 2450, G]],
      mobs: [["cwar", 13, 1200, 3100, 4], ["carcher", 13, 1500, 3100, 3], ["gatekeep", 14, 2700, 3200, 1], ["gatearch", 14, 2900, 3300, 1]],
      boss: { k: "jboss", x: 4000, lv: 15, arena: [3500, 4400] },
      deco: [["i_palm", 200, 200], ["i_palm", 1100, 190], ["o_rock", 3400, 120]] }],
    quests: [
      { id: "jr1", giver: "rahab", title: "라합의 고백", type: "talk", target: "rahab", exp: 350,
        intro: ["나는 여리고에 사는 라합이야. 정탐꾼들을 숨겨 주었지.", "\"우리가 듣자 곧 마음이 녹았고 너희로 말미암아 사람이 정신을 잃었나니 너희의 하나님 여호와는 위로는 하늘에서도 아래로는 땅에서도 하나님이시니라\" (여호수아 2장 11절)"],
        targetLines: ["나는 이스라엘 사람이 아니었지만, 하나님을 믿기로 했어.", "하나님은 누구든지 하나님께 돌아오는 사람을 받아 주셔."] },
      { id: "jr2", giver: "joshua", title: "일곱 날, 성을 돌라", type: "steps", steps: ["w1", "w2", "w3", "w4", "w5", "w6", "w7"], turnIn: "joshua", exp: 700,
        intro: ["하나님이 이상한 작전을 주셨어.", "\"너희 모든 군사는 그 성을 둘러 성 주위를 매일 한 번씩 돌되 엿새 동안을 그리하라\" (여호수아 6장 3절)", "\"일곱째 날에는 그 성을 일곱 번 돌며 그 제사장들은 나팔을 불 것이며\" (여호수아 6장 4절 일부)", "성벽을 따라 있는 일곱 자리를 차례대로 [살펴보기] 해 줘. 하루에 한 자리씩!"],
        stepLines: { w1: ["첫째 날. 조용히 성을 한 바퀴 돌았다. 성 위에서 비웃는 소리가 들린다."], w2: ["둘째 날. 오늘도 한 바퀴. 아무 일도 일어나지 않았다."], w3: ["셋째 날. \"이게 무슨 소용이야?\" 하는 마음이 든다. 그래도 순종하며 돌았다."], w4: ["넷째 날. 나팔 소리만 울리고, 백성은 말없이 걸었다."], w5: ["다섯째 날. 발이 아프지만 한 바퀴를 더 돌았다."], w6: ["여섯째 날. 내일이 일곱째 날이다."],
          w7: ["일곱째 날, 일곱 번을 돌았다!", "\"외치라 여호와께서 너희에게 이 성을 주셨느니라\" (여호수아 6장 16절 일부)", "백성이 크게 외치자 성벽이 무너져 내렸다! (여호수아 6장 20절)"] },
        doneLines: ["성벽을 무너뜨린 건 우리 칼이 아니었어. 끝까지 순종한 백성에게 하나님이 하신 일이야.", "그런데 무너진 성 앞을 문지기와 망대 궁수가 막고 있어!"] },
      { id: "jr3", giver: "joshua", title: "중간 보스: 여리고 문지기", type: "mob", mob: "gatekeep", n: 1, turnIn: "joshua", exp: 600, gift: { pomegranate: 2 },
        intro: ["성문을 지키던 문지기야. 아주 강해!", "[함께] 버튼으로 친구들을 불러서 같이 싸워!"], doneLines: ["문지기가 도망쳤어! 이제 망대 궁수만 남았어."] },
      { id: "jr4", giver: "joshua", title: "중간 보스: 여리고 망대 궁수", type: "mob", mob: "gatearch", n: 1, turnIn: "joshua", exp: 600, gift: { pomegranate: 2 },
        intro: ["멀리서 화살을 쏘는 망대 궁수야. 가까이 붙어서 싸워야 해."], doneLines: ["좋아! 이제 성 안쪽에서 수비대장이 나온다. 오른쪽 끝으로 가자!"] },
      { id: "jr5", giver: "joshua", title: "여리고 수비대장", type: "boss", mob: "jboss", turnIn: "joshua", exp: 900, song: "battle",
        intro: ["\"보라 내가 여리고와 그 왕과 용사들을 네 손에 넘겨 주었으니\" (여호수아 6장 2절)", "수비대장은 혼자서는 이기기 어려울 만큼 강해. 친구들과 함께 가!"],
        doneLines: ["여리고를 이겼어!", "\"여호와께서 이스라엘 족속에게 말씀하신 선한 말씀이 하나도 남음이 없이 다 응하였더라\" (여호수아 21장 45절)", "하나님은 약속을 지키시는 분이야. 이제 아이 성으로 가자."] }
    ] },
  { id: "ai", ch: 3, name: "아이 성", kind: "field", x: 0.93, y: 0.16, tier: 3, song: "desert", rec: 14,
    desc: "작은 성 앞에서 이스라엘이 졌다. 무엇이 잘못되었을까?",
    ref: { t: "두려워하지 말라 놀라지 말라 군사를 다 거느리고 일어나 아이로 올라가라", r: "여호수아 8장 1절 (일부)" },
    zones: [{ name: "아이 성 언덕", w: 4200, bg: "bg_rep", ground: "rock", fx: "dust",
      plats: [[600, 840, 200], [850, 740, 180], [1700, 840, 200], [1950, 740, 200], [2600, 820, 200]],
      npcs: [["joshua", 300, G]],
      objs: [["achantent", 1300, G]],
      mobs: [["cwar", 14, 1600, 3200, 5], ["carcher", 14, 1900, 3200, 3], ["vulture", 13, 500, 1200, 2]],
      boss: { k: "aiboss", x: 3800, lv: 16, arena: [3350, 4200] },
      deco: [["o_rock", 2300, 110], ["i_tent", 1000, 150]] }],
    quests: [
      { id: "ai1", giver: "joshua", title: "작은 성 앞에서 진 날", type: "steps", steps: ["achantent"], turnIn: "joshua", exp: 600,
        intro: ["여리고를 이겼는데, 작은 아이 성 앞에서 우리가 졌어. 왜일까?", "하나님이 말씀하셨어. \"이스라엘아 너희 가운데에 온전히 바친 물건이 있나니 너희가 그 온전히 바친 물건을 너희 가운데에서 제하기까지는 네 원수들 앞에 능히 맞서지 못하리라\" (여호수아 7장 13절 일부)", "진영 가운데 있는 아간의 장막을 [살펴보기] 해 줘."],
        stepLines: { achantent: ["장막 땅 밑에 몰래 숨겨 둔 물건이 나왔다.", "\"갈미의 아들 아간이 온전히 바친 물건을 가졌음이라\" (여호수아 7장 1절 일부)", "아무도 모르게 숨긴 죄가 온 공동체를 약하게 만들었다."] },
        doneLines: ["숨긴 죄는 작아 보여도 우리 모두를 약하게 해.", "하나님 앞에 정직하게 내놓고 돌이키는 게 다시 일어서는 길이야."] },
      { id: "ai2", giver: "joshua", title: "다시 올라가자", type: "mob", mob: "cwar", n: 7, turnIn: "joshua", exp: 700,
        intro: ["\"두려워하지 말라 놀라지 말라 군사를 다 거느리고 일어나 아이로 올라가라\" (여호수아 8장 1절 일부)", "이번엔 하나님 말씀대로! 가나안 군사 7명을 물리쳐 줘."], doneLines: ["좋아! 성을 지키는 장수가 나온다. 오른쪽 끝으로!"] },
      { id: "ai3", giver: "joshua", title: "아이 성 장수", type: "boss", mob: "aiboss", turnIn: "joshua", exp: 1000, song: "battle",
        intro: ["아이 성 장수야. 혼자서는 이기기 어려워. 친구들과 함께 가!"],
        doneLines: ["아이 성을 이겼어! 실패한 자리에서 다시 일으키시는 분도 하나님이야."] },
      { id: "ai4", giver: "joshua", title: "아이 성 말씀 퀴즈", type: "quiz", exp: 500,
        intro: ["아이 성 이야기를 정리해 볼까?"],
        questions: [
          { q: "이스라엘이 처음 아이 성에서 진 까닭은? (여호수아 7장 1절)", a: ["군사가 적어서", "아간이 온전히 바친 물건을 가져서", "성이 너무 높아서"], c: 1 },
          { q: "\"너희가 그 온전히 바친 물건을 너희 가운데에서 ( ______ ) 네 원수들 앞에 능히 맞서지 못하리라\" 빈칸에 들어갈 말은? (여호수아 7장 13절)", a: ["제하기까지는", "팔기까지는", "나누기까지는"], c: 0 },
          { q: "다시 올라갈 때 하나님이 하신 말씀은? (여호수아 8장 1절)", a: ["조금 쉬어라", "두려워하지 말라 놀라지 말라", "다른 길로 가라"], c: 1 }
        ],
        doneLines: ["잘했어! 지도에 '기브온'이 열렸어."] }
    ] },
  { id: "gibeon", ch: 3, name: "기브온", kind: "field", x: 0.87, y: 0.24, tier: 3, song: "battle", rec: 15,
    desc: "다섯 왕이 몰려온 날, 해가 머물렀다.",
    ref: { t: "태양아 너는 기브온 위에 머무르라 달아 너도 아얄론 골짜기에서 그리할지어다", r: "여호수아 10장 12절 (일부)" },
    zones: [{ name: "기브온 골짜기", w: 4400, bg: "bg_sin", ground: "sand", fx: "dust",
      plats: [[700, 840, 200], [1600, 820, 200], [1850, 720, 200], [2800, 820, 200], [3050, 720, 180]],
      npcs: [["gibeonite", 300, G], ["joshua", 600, G]],
      mobs: [["amorite", 15, 1100, 3300, 6], ["carcher", 15, 1500, 3300, 3]],
      boss: { k: "amboss", x: 4000, lv: 17, arena: [3500, 4400] },
      deco: [["o_rock", 1300, 110], ["o_rock", 3300, 120]] }],
    quests: [
      { id: "gb1", giver: "gibeonite", title: "도와주세요!", type: "talk", target: "joshua", exp: 400,
        intro: ["나는 기브온 사람이야. 이스라엘과 평화의 약속을 맺었지.", "그런데 아모리 다섯 왕이 우리를 치러 몰려왔어! 여호수아에게 알려 줘! (여호수아 10장 이야기를 줄여서 썼어요)"],
        targetLines: ["약속은 지켜야 해. 기브온을 도우러 가자!", "\"그들을 두려워하지 말라 내가 그들을 네 손에 넘겨 주었으니\" (여호수아 10장 8절 일부)"] },
      { id: "gb2", giver: "joshua", title: "밤새 올라가 싸우다", type: "mob", mob: "amorite", n: 8, turnIn: "joshua", exp: 800,
        intro: ["아모리 군사 8명을 물리쳐 줘. 친구들과 연합을 맺으면 더 쉬워!"], doneLines: ["해가 지려고 해… 하지만 아직 싸움이 끝나지 않았어."] },
      { id: "gb3", giver: "joshua", title: "해야 머물러라", type: "boss", mob: "amboss", turnIn: "joshua", exp: 1100, song: "battle",
        intro: ["여호수아가 하나님께 아뢰었어.", "\"태양아 너는 기브온 위에 머무르라 달아 너도 아얄론 골짜기에서 그리할지어다\" (여호수아 10장 12절 일부)", "아모리 연합군 대장이 오른쪽 끝에 있어. 함께 가자!"],
        doneLines: ["\"태양이 머물고 달이 멈추기를 백성이 그 대적에게 원수를 갚기까지 하였느니라\" (여호수아 10장 13절 일부)", "\"이는 여호와께서 이스라엘을 위하여 싸우셨음이니라\" (여호수아 10장 14절 일부)"] },
      { id: "gb4", giver: "joshua", title: "오늘 택하라", type: "choice", multi: true, exp: 600,
        intro: ["나는 이제 나이가 많이 들었어. 마지막으로 꼭 하고 싶은 말이 있어.", "\"너희가 섬길 자를 오늘 택하라 오직 나와 내 집은 여호와를 섬기겠노라\" (여호수아 24장 15절 일부)", "너는 이번 주에 하나님을 섬기는 걸 어떻게 보여 줄래? (여러 개 골라도 돼. 답은 네 기기에만 남아)"],
        options: ["아침에 말씀 한 구절 읽기", "밥 먹기 전에 꼭 기도하기", "가족과 함께 기도하기", "친구에게 먼저 친절하게 말하기", "주일 예배를 기쁘게 드리기"],
        doneLines: ["좋아. 오늘 고른 그 길을 걸어가 보자.", "제3장 '가나안'을 마쳤어! 지도에 '제4장 사사 시대'가 열렸어."] }
    ] },
  // ===== 제4장: 사사 시대 (사사기) =====
  { id: "tabor", ch: 4, name: "다볼 산", kind: "town", x: 0.7, y: 0.055, tier: 3, song: "town", rec: 16,
    desc: "철 병거 구백 대 앞에 선 드보라와 바락.",
    ref: { t: "여호와께서 사사들을 세우사 노략자의 손에서 그들을 구원하게 하셨으나", r: "사사기 2장 16절" },
    zones: [{ name: "다볼 산 기슭", w: 4400, bg: "bg_sinai", ground: "rock", fx: "dust",
      plats: [[1500, 840, 200], [1750, 740, 200], [2600, 820, 200], [2850, 720, 200]],
      npcs: [["changer", 1600, G], ["well", 250, G], ["merchant", 450, G], ["smith", 650, G], ["tailor", 850, G], ["deborah", 1100, G], ["barak", 1300, G]],
      mobs: [["ironcar", 16, 1700, 3300, 3], ["cwar", 16, 1600, 3300, 4]],
      boss: { k: "sisera", x: 4000, lv: 18, arena: [3500, 4400] },
      deco: [["i_palm", 1050, 200], ["i_tent", 150, 150]] }],
    quests: [
      { id: "tb1", giver: "deborah", title: "여호와를 알지 못하는 세대", type: "talk", target: "deborah", exp: 500,
        intro: ["여호수아가 세상을 떠난 뒤의 이야기야.", "\"그 후에 일어난 다른 세대는 여호와를 알지 못하며 여호와께서 이스라엘을 위하여 행하신 일도 알지 못하였더라\" (사사기 2장 10절 일부)", "백성이 하나님을 잊으면 괴로움을 당했고, 부르짖으면 하나님이 사사를 세워 구원하셨어."],
        targetLines: ["\"여호와께서 사사들을 세우사 노략자의 손에서 그들을 구원하게 하셨으나\" (사사기 2장 16절)", "나는 여선지자 드보라야. 지금은 가나안 왕 야빈이 우리를 괴롭히고 있어. (사사기 4장 2~4절)"] },
      { id: "tb2", giver: "barak", title: "철 병거를 막아라", type: "mob", mob: "ironcar", n: 5, turnIn: "barak", exp: 900,
        intro: ["\"야빈 왕은 철 병거 구백 대가 있어 이십 년 동안 이스라엘 자손을 심히 학대했으므로 이스라엘 자손이 여호와께 부르짖었더라\" (사사기 4장 3절)", "철 병거는 아주 빨라! 부딪히면 멀리 날아가. 철 병거 5대를 막아 줘."],
        doneLines: ["좋아! 이제 시스라가 직접 나온다."] },
      { id: "tb3", giver: "deborah", title: "일어나라, 바락!", type: "boss", mob: "sisera", turnIn: "deborah", exp: 1200, song: "battle",
        intro: ["\"일어나라 이는 여호와께서 시스라를 네 손에 넘겨 주신 날이라 여호와께서 너에 앞서 나가지 아니하시느냐\" (사사기 4장 14절 일부)", "시스라의 철 병거가 오른쪽 끝에 있어. 친구들과 함께 가!"],
        doneLines: ["\"여호와께서 바락 앞에서 시스라와 그의 모든 병거와 그의 온 군대를 칼날로 혼란에 빠지게 하시매\" (사사기 4장 15절 일부)", "\"주를 사랑하는 자들은 해가 힘 있게 돋음 같게 하시옵소서\" (사사기 5장 31절 일부)"] },
      { id: "tb4", giver: "deborah", title: "다볼 산 말씀 퀴즈", type: "quiz", exp: 600,
        intro: ["드보라와 바락 이야기를 정리해 볼까?"],
        questions: [
          { q: "여호수아 다음 세대는 어떤 세대였나요? (사사기 2장 10절)", a: ["여호와를 알지 못하는 세대", "가장 믿음 좋은 세대", "전쟁을 모르는 세대"], c: 0 },
          { q: "드보라는 어떤 사람이었나요? (사사기 4장 4절)", a: ["왕비", "여선지자이자 사사", "장군의 딸"], c: 1 },
          { q: "\"여호와께서 너에 앞서 ( ______ )\" (사사기 4장 14절)", a: ["나가지 아니하시느냐", "기다리지 아니하시느냐", "쉬지 아니하시느냐"], c: 0 }
        ],
        doneLines: ["잘했어! 지도에 '하롯 샘'이 열렸어."] }
    ] },
  { id: "harod", ch: 4, name: "하롯 샘", kind: "field", x: 0.63, y: 0.075, tier: 3, song: "night", rec: 17,
    desc: "메뚜기 떼 같은 미디안 진영 앞, 기드온과 삼백 명.",
    ref: { t: "큰 용사여 여호와께서 너와 함께 계시도다", r: "사사기 6장 12절 (일부)" },
    zones: [{ name: "하롯 샘 밤 진영", w: 4600, bg: "bg_elim", ground: "grass", fx: "leaf", tint: "night",
      plats: [[700, 840, 200], [1700, 840, 200], [1950, 740, 200], [2900, 820, 200], [3150, 720, 180]],
      npcs: [["gideon", 300, G]],
      mobs: [["midian", 17, 1000, 3500, 6], ["locust", 16, 1200, 2500, 3], ["oreb", 18, 2900, 3400, 1], ["zeeb", 18, 3100, 3500, 1]],
      boss: { k: "mboss", x: 4200, lv: 19, arena: [3700, 4600] },
      deco: [["i_tent", 2400, 150], ["i_tent", 3400, 160], ["i_palm", 900, 200]] }],
    quests: [
      { id: "hr1", giver: "gideon", title: "큰 용사여", type: "talk", target: "gideon", exp: 600,
        intro: ["나는 기드온이야. 미디안이 무서워서 숨어서 밀을 타작하고 있었어.", "그런데 여호와의 사자가 내게 말했어. \"큰 용사여 여호와께서 너와 함께 계시도다\" (사사기 6장 12절 일부)", "나는 대답했지. \"나의 집은 므낫세 중에 극히 약하고 나는 내 아버지 집에서 가장 작은 자니이다\" (사사기 6장 15절 일부)"],
        targetLines: ["\"내가 반드시 너와 함께 하리니\" (사사기 6장 16절 일부)", "하나님은 내가 어떤 사람인지가 아니라, 누가 나와 함께 하시는지를 보게 하셨어."] },
      { id: "hr2", giver: "gideon", title: "물가의 시험", type: "quiz", exp: 600,
        intro: ["삼만 이천 명이 모였는데 하나님이 너무 많다고 하셨어.", "\"이는 이스라엘이 나를 거슬러 스스로 자랑하기를 내 손이 나를 구원하였다 할까 함이니라\" (사사기 7장 2절 일부)"],
        questions: [
          { q: "하나님은 몇 명으로 미디안을 이기게 하셨나요? (사사기 7장 7절)", a: ["삼만 이천 명", "만 명", "삼백 명"], c: 2 },
          { q: "하나님이 사람 수를 줄이신 까닭은? (사사기 7장 2절)", a: ["먹을 것이 모자라서", "스스로 자랑하지 않게 하시려고", "빨리 걷게 하시려고"], c: 1 }
        ],
        doneLines: ["적은 수로 이기면, 누가 이기게 하셨는지 분명해지지!"] },
      { id: "hr3", giver: "gideon", title: "미디안 진영으로", type: "mob", mob: "midian", n: 8, turnIn: "gideon", exp: 1000,
        intro: ["밤이 되었어. 미디안 약탈자 8명을 물리쳐 줘."], doneLines: ["미디안의 두 방백이 나타났어!"] },
      { id: "hr4", giver: "gideon", title: "중간 보스: 방백 오렙", type: "mob", mob: "oreb", n: 1, turnIn: "gideon", exp: 800, gift: { pomegranate: 2 },
        intro: ["미디안의 방백 오렙이야. 친구들과 함께 싸워! (사사기 7장 25절)"], doneLines: ["오렙을 사로잡았어! 이제 스엡이 남았어."] },
      { id: "hr5", giver: "gideon", title: "중간 보스: 방백 스엡", type: "mob", mob: "zeeb", n: 1, turnIn: "gideon", exp: 800, gift: { pomegranate: 2 },
        intro: ["미디안의 방백 스엡이야. 멀리서 활을 쏴. 가까이 붙어!"], doneLines: ["두 방백을 다 사로잡았어! 이제 미디안 대군 대장이 나온다."] },
      { id: "hr6", giver: "gideon", title: "나팔과 횃불", type: "boss", mob: "mboss", turnIn: "gideon", exp: 1300, song: "battle",
        intro: ["\"세 대가 나팔을 불며 항아리를 부수고 왼손에 횃불을 들고 오른손에 나팔을 들어 불며 외쳐 이르되 여호와와 기드온의 칼이다 하고\" (사사기 7장 20절)", "미디안 대군 대장이 오른쪽 끝에 있어. 함께 가자!"],
        doneLines: ["\"그 온 진영의 군사들이 뛰고 부르짖으며 도망하였는데\" (사사기 7장 21절 일부)", "사람들이 나를 왕으로 세우려 했지만 나는 말했어. \"여호와께서 너희를 다스리시리라\" (사사기 8장 23절 일부)"] }
    ] },
  { id: "gaza", ch: 4, name: "블레셋 가사", kind: "town", x: 0.585, y: 0.15, tier: 3, song: "wild", rec: 18,
    desc: "바닷가 블레셋 땅. 하나님께 바쳐진 사람, 삼손의 이야기.",
    ref: { t: "주 여호와여 구하옵나니 나를 생각하옵소서 하나님이여 구하옵나니 이번만 나를 강하게 하사", r: "사사기 16장 28절 (일부)" },
    zones: [{ name: "가사 바닷가", w: 4600, bg: "bg1", ground: "sand", fx: "spray",
      plats: [[1600, 840, 200], [1850, 740, 200], [2800, 820, 200], [3050, 720, 180]],
      npcs: [["changer", 1600, G], ["well", 250, G], ["merchant", 450, G], ["smith", 650, G], ["tailor", 850, G], ["manoah", 1100, G], ["samson", 1350, G]],
      mobs: [["phil", 18, 1500, 3500, 6], ["pharcher", 18, 1800, 3500, 3]],
      boss: { k: "pboss", x: 4200, lv: 20, arena: [3700, 4600] },
      deco: [["i_tent", 150, 150], ["i_palm", 2300, 200], ["i_palm", 3400, 190]] }],
    quests: [
      { id: "gz1", giver: "manoah", title: "하나님께 바쳐진 아이", type: "talk", target: "manoah", exp: 600,
        intro: ["나는 마노아야. 하나님의 사자가 우리 부부에게 아들을 약속하셨어.", "\"그의 머리 위에 삭도를 대지 말라 이 아이는 태에서 나옴으로부터 하나님께 바쳐진 나실인이 됨이라\" (사사기 13장 5절 일부)"],
        targetLines: ["\"그의 이름을 삼손이라 하니라 그 아이가 자라매 여호와께서 그에게 복을 주시더니\" (사사기 13장 24절 일부)", "삼손의 힘은 하나님께로부터 온 거야. 저기 삼손에게 가 보렴."] },
      { id: "gz2", giver: "samson", title: "여호와의 영이 임하시매", type: "mob", mob: "phil", n: 10, turnIn: "samson", exp: 1100,
        intro: ["\"여호와의 영이 삼손에게 갑자기 임하시매 그의 팔 위의 밧줄이 불탄 삼과 같이 그의 결박되었던 손에서 떨어진지라\" (사사기 15장 14절 일부)", "블레셋 군사 10명을 물리쳐 줘!"], doneLines: ["힘은 내 것이 아니었어. 하나님이 주신 거야."] },
      { id: "gz3", giver: "samson", title: "삼손의 후회", type: "talk", target: "samson", exp: 700,
        intro: ["나는 하나님이 주신 힘을 가볍게 여겼어. 들릴라에게 비밀을 말해 버렸지. (사사기 16장 17절)", "\"여호와께서 이미 자기를 떠나신 줄을 깨닫지 못하였더라\" (사사기 16장 20절 일부)"],
        targetLines: ["\"그의 머리털이 밀린 후에 다시 자라기 시작하니라\" (사사기 16장 22절)", "넘어진 자리에서도 하나님께 다시 부르짖을 수 있어. 그게 마지막 싸움의 시작이야."] },
      { id: "gz4", giver: "samson", title: "이번만 나를 강하게 하사", type: "boss", mob: "pboss", turnIn: "samson", exp: 1500, song: "battle",
        intro: ["\"주 여호와여 구하옵나니 나를 생각하옵소서 하나님이여 구하옵나니 이번만 나를 강하게 하사\" (사사기 16장 28절 일부)", "블레셋 장수가 오른쪽 끝에 있어. 친구들과 함께 가!"],
        doneLines: ["삼손의 힘은 머리카락이 아니라 하나님께로부터 왔어.", "하나님은 실패한 사람의 부르짖음도 들으시는 분이야."] },
      { id: "gz5", giver: "manoah", title: "사사 시대 말씀 퀴즈", type: "quiz", exp: 800,
        intro: ["사사 시대 이야기를 정리해 볼까?"],
        questions: [
          { q: "삼손은 태어날 때부터 어떤 사람이었나요? (사사기 13장 5절)", a: ["왕자", "하나님께 바쳐진 나실인", "제사장"], c: 1 },
          { q: "기드온에게 여호와의 사자가 한 말은? (사사기 6장 12절)", a: ["큰 용사여 여호와께서 너와 함께 계시도다", "너는 너무 약하다", "집으로 돌아가라"], c: 0 },
          { q: "사사기 마지막 절: \"그 때에 이스라엘에 ( ______ )이 없으므로\" (사사기 21장 25절)", a: ["물", "왕", "성전"], c: 1 }
        ],
        doneLines: ["\"그 때에 이스라엘에 왕이 없으므로 사람이 각기 자기의 소견에 옳은 대로 행하였더라\" (사사기 21장 25절)", "사람들은 왕을 원했어. 다음 이야기에서 사무엘과 첫 왕, 그리고 목동 다윗을 만나게 될 거야.", "제4장 '사사 시대'를 마쳤어! 다음 장은 곧 열려요."] }
    ] }
];

// 제2장 맵 (언쉐이커블 2판 맵을 이어 붙임). 각 지역의 zones
const WZ = {
  cloud: [
    { name: "진영의 아침", w: 2000, bg: "bg1", ground: "sand", fx: "dust",
      plats: [[980, 840, 190], [1200, 740, 180], [1420, 640, 170], [1620, 520, 260]], ropes: [[1860, 520, G]],
      npcs: [["dad", 470, G], ["watch", 1760, 520], ["well", 180, G], ["merchant", 760, G]],
      deco: [["i_tent", 120, 150], ["i_tent", 640, 170], ["i_tabernacle", 1250, 220, 0.5], ["cloudpillar", 1250], ["tower", 1620, 520, 260]] },
    { name: "만나 내리는 들", w: 2600, bg: "bg1", ground: "sand", fx: "manna",
      plats: [[480, 840, 200], [740, 740, 200], [1000, 840, 180], [1280, 760, 200], [1540, 660, 180], [1780, 840, 200], [2030, 740, 180]],
      npcs: [["watch", 320, G]],
      items: { manna: [[560, 820], [820, 720], [1080, 820], [1360, 740], [1620, 640], [1860, 820], [2110, 720], [640, G - 22], [1200, G - 22], [1700, G - 22], [2000, G - 22], [2250, G - 22]] },
      mobs: [["scorpion", 8, 900, 2400, 4], ["vulture", 9, 1200, 2400, 2]],
      deco: [["i_tent", 200, 150], ["i_palm", 900, 210], ["i_tent", 1450, 160], ["i_palm", 2200, 200]] },
    { name: "성막 앞 뜰", w: 2200, bg: "bg1", ground: "sand", fx: "dust",
      plats: [[700, 840, 200], [940, 740, 220], [1200, 840, 200]],
      npcs: [["kid", 480, G], ["grandma", 1600, G], ["tailor", 1900, G]],
      deco: [["i_tent", 260, 160], ["i_tabernacle", 1050, 260, 0.6], ["cloudpillar", 1050], ["i_tent", 1780, 170], ["i_palm", 2100, 210]] }
  ],
  road: [
    { name: "떠나는 날 아침", w: 1800, bg: "bg2", ground: "sand", fx: "dust",
      plats: [[900, 840, 200], [1140, 740, 200]],
      npcs: [["moses", 420, G], ["hobab", 640, G], ["well", 180, G]],
      deco: [["i_tent", 150, 160], ["i_tent", 1000, 150], ["i_palm", 1400, 210], ["i_tent", 1600, 160]] },
    { name: "사흘 길", w: 3000, bg: "bg2", ground: "sand", fx: "dust",
      plats: [[600, 840, 200], [1300, 830, 180], [1460, 720, 160], [1620, 610, 260], [2100, 820, 200], [2360, 720, 200]], ropes: [[1860, 610, G]],
      npcs: [["moses", 300, G]],
      rests: [[950, G], [1750, 610], [2700, G]],
      mobs: [["tumble", 9, 1050, 1250, 1], ["tumble", 9, 1950, 2600, 2], ["whirl", 9, 450, 850, 1], ["vulture", 9, 1200, 2600, 2]],
      deco: [["i_palm", 700, 200], ["i_palm", 1200, 190], ["i_tent", 2700, 170], ["i_palm", 2900, 210]] },
    { name: "쉼의 천막촌", w: 2600, bg: "bg2", ground: "sand", fx: "leaf",
      plats: [[760, 820, 260], [1960, 760, 240], [1700, 860, 160]],
      npcs: [["eli", 380, G], ["student", 890, 820], ["worker", 1400, G], ["mom", 2080, 760], ["merchant", 2400, G]],
      deco: [["i_tent", 200, 150], ["i_tent", 620, 160], ["i_tent", 1200, 170], ["i_palm", 1580, 200], ["i_tent", 2300, 160]] }
  ],
  serpent: [
    { name: "투덜 구름 진영", w: 2000, bg: "bg3", ground: "rock", fx: "ember",
      plats: [[500, 840, 200], [760, 740, 200], [1100, 840, 200], [1360, 740, 200], [1620, 840, 200]],
      npcs: [["moses", 330, G], ["well", 160, G]],
      mobs: [["grumble", 10, 450, 1900, 8]],
      deco: [["i_tent", 150, 150], ["i_tent", 950, 160], ["i_tent", 1500, 150], ["i_tent", 1880, 160]] },
    { name: "불뱀 광야", w: 2400, bg: "bg3", ground: "rock", fx: "ember",
      plats: [[600, 840, 200], [1300, 840, 180], [1500, 740, 170], [1700, 640, 170], [1500, 540, 170], [1720, 440, 320]], ropes: [[2060, 440, G]],
      npcs: [["bitten", 330, G]],
      objs: [["pole", 1880, 440]],
      mobs: [["snake", 10, 750, 1150, 2], ["snake", 10, 2150, 2350, 1], ["snake", 11, 1000, 1250, 1], ["scorpion", 10, 1300, 2300, 2]],
      deco: [["i_tent", 150, 150], ["i_palm", 1100, 200], ["i_tent", 2280, 150]] },
    { name: "높은 언덕길", w: 1600, bg: "bg3", ground: "rock", fx: "ember",
      plats: [[300, 840, 180], [540, 740, 160], [300, 640, 160], [540, 540, 160], [780, 450, 160], [1000, 360, 360]], ropes: [[1380, 360, G]],
      npcs: [["guide", 1200, 360]],
      deco: [["i_palm", 120, 200], ["i_tent", 900, 160]] }
  ],
  moab: [
    { name: "모압 산 위", w: 1500, bg: "bg4", ground: "night", fx: "star", spawn: 760,
      plats: [[60, 840, 220], [260, 740, 190], [80, 640, 190], [280, 540, 190], [100, 440, 200], [300, 330, 300]], ropes: [[620, 330, G]],
      npcs: [["donkey", 860, G], ["balak", 380, 330], ["balaam", 520, 330], ["well", 1100, G], ["smith", 1300, G]],
      deco: [["mountain"], ["i_tent", 1000, 120, 0.8], ["i_tent", 1420, 130, 0.8]] },
    { name: "천막 마을", w: 2400, bg: "bg4", ground: "night", fx: "star",
      plats: [[500, 840, 200], [760, 740, 200], [1600, 840, 200], [1860, 740, 200]],
      npcs: [["balaam", 300, G]],
      mobs: [["curse", 11, 700, 2200, 5], ["jackal", 11, 900, 2200, 2]],
      deco: [["i_tent", 900, 170], ["i_tent", 1150, 160], ["i_tent", 1400, 170], ["i_tent", 2050, 160], ["i_tent", 2300, 170]] },
    { name: "베들레헴 가는 길", w: 2600, bg: "bg4", ground: "night", fx: "star",
      plats: [[700, 840, 200], [960, 740, 200], [1220, 840, 200]],
      npcs: [["guide", 380, G], ["magi", 2050, G], ["tailor", 1650, G]],
      deco: [["i_palm", 1500, 210], ["i_house", 2380, 230], ["bigstar", 2380]] }
  ]
};

// 제2장 지역에 data.js(UNS.weeks)의 퀘스트와 말씀을 연결
const W = (window.UNS && UNS.weeks) || [];
NODES.forEach(n => {
  if (!n.week) return;
  const wk = W.find(w => w.id === n.week); n.zones = WZ[n.id];
  if (!wk) { n.quests = []; return; }
  n.ref = wk.world.verse; n.sermon = `${wk.label} 「${wk.title}」 ${wk.text}`;
  n.quests = wk.world.quests.map(q => {
    const o = JSON.parse(JSON.stringify(q));
    o.zone = (q.st || 1) - 1;
    if (o.type === "mob" && o.mob === "grumble") o.intro = o.intro.map(s => s.replace("[기도] 버튼을 눌러", "가까이 가서 [기도] 버튼을 눌러"));
    if (o.type === "ark") o.zone = 1;
    return o;
  });
  // 경험치는 레벨에 맞게 늘림
  n.quests.forEach(q => { q.exp = Math.round(q.exp * 3); });
});

// ---------- 무술대회 시합장 5곳 (짧은 판: 2분 30초) ----------
const AZ = (name, bg, ground, plats, o = {}) => ({ arena: 1, id: "arena_" + bg, name, song: "battle", quests: [], zones: [Object.assign({ name, w: 1900, bg, ground, plats }, o)] });
const ARENAS = [
  AZ("홍해 바닥 시합장", "bg_sea", "seabed", [[380, 800, 220], [1300, 800, 220], [840, 690, 220], [260, 600, 170], [1470, 600, 170], [840, 500, 220]], { tint: "night", fx: "spray" }),
  AZ("르비딤 바위 골짜기", "bg_rep", "rock", [[520, 820, 200], [1180, 820, 200], [850, 700, 200], [850, 520, 200]], { fx: "dust", ropes: [[950, 520, 700]] }),
  AZ("엘림 오아시스", "bg_elim", "grass", [[300, 780, 260], [1340, 780, 260], [700, 640, 180], [1020, 640, 180], [860, 500, 180]], { fx: "leaf" }),
  AZ("신 광야 모래벌판", "bg_sin", "sand", [[860, 780, 180], [500, 660, 160], [1240, 660, 160]], { fx: "dust" }),
  AZ("시내산 기슭", "bg_sinai", "rock", [[240, 820, 200], [1460, 820, 200], [560, 700, 200], [1140, 700, 200], [850, 580, 200], [850, 400, 200]], { tint: "storm", ropes: [[600, 700, 820], [1300, 700, 820]] })
];
const ITEMNAME = { manna: "만나", scroll: "축복 두루마리" };

// ---------- 서버 (교회별) ----------
// 새 교회 서버를 열 때: open: 1, room(5글자 방 코드)을 정하고 DB 규칙에도 방 코드를 추가합니다.
const SERVERS = [
  { id: "chak", name: "착한이웃 서버", sub: "착한이웃교회 · 천안 백석동", room: "AMEN7", open: 1 },
  { id: "s2", name: "베다니 서버", sub: "베다니교회", room: "BETH2", open: 1 },
  { id: "s3", name: "워싱턴 서버", sub: "워싱턴교회", room: "WASH3", open: 1 },
  { id: "s4", name: "예닮 서버", sub: "예닮교회", room: "YEDM4", open: 1 },
  { id: "s5", name: "효성 서버", sub: "효성교회", room: "HYSG5", open: 1 },
  { id: "s6", name: "서버 6", sub: "오픈 준비중" }
];
window.RPG = { SERVERS, ARENAS, G, CLASSES, ITEMS, WT_NAME, MOBS, NPCS, PROLOGUE, CH, NODES, ITEMNAME,
  title: "언쉐이커블", sub: "UNSHAKABLE · 구약 성경 RPG", motto: "그러므로 우리가 흔들리지 않는 나라를 받았은즉", mottoRef: "히브리서 12장 28절 일부" };
})();
