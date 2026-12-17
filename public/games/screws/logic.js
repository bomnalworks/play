// 봄날 나사 풀기 - 규칙과 판 만들기 (화면이 없다. 테스트와 ui.js 가 같이 쓴다)
//
// 판: 겹쳐 놓은 판(막대·원판·네모판) 위에 색 나사가 박혀 있다. 위에 다른 판이 덮고 있는 나사는 못 뺀다.
// 나사를 빼면 같은 색 공구함(위에 둘)으로, 맞는 공구함이 없으면 받침(빈칸 다섯)으로 간다.
// 공구함은 세 개가 차면 닫히고 다음 공구함이 온다. 받침에 있던 같은 색 나사는 새 공구함으로 저절로 옮겨 간다.
// 판은 중력을 받는다: 나사가 하나 남은 판은 그 나사를 축으로 아래로 돌아 매달리고, 다 빼면 아래로 떨어진다.
// 도는 길·떨어지는 길에 위 판의 나사(판을 꿰뚫은 축)나 상자 벽이 있으면 거기 걸려 멈춘다. 걸린 것이 치워지면 마저 움직인다.
// 판이 돌거나 내려앉으면 가리는 나사도 바뀐다. 나사를 다 빼면 통과. 받침이 꽉 차고 뺄 나사가 없으면 막힌다.
//
// 같은 단계는 누구에게나 같은 판이다 (단계 번호로 만든다). 판을 낼 때 끝까지 풀리는 순서가 있는지,
// 아무렇게나 눌러서는 거의 못 깨는지 시험해 본다.
//
// 90초 모드(메인): 1단계부터 전체 90초 안에 단계를 이어 푼다. 난이도 곡선을 압축해
// 나사/색이 12개/3색 → 18/5 → 24/6 → 30/8 로 오르고, 점수는 부분 진행까지 센다 (SCORE90).
// 기존 보통 모드는 연습(순위 제외)으로 남는다. 판은 연습과 다른 씨앗으로 만들되 전원 같은 판이다.

export const PER_BOX = 3 // 공구함 하나에 들어가는 나사
export const BOXES = 2 // 위에 열려 있는 공구함 수
export const TRAY = 5 // 받침 칸 (받침 더하기로 하나 더)
export const SLOTS_MAX = 3 // 모아 둘 수 있는 받침 더하기 (단계마다 주지 않는다)
export const SLOTS_START = 1 // 1단계에서 가지고 시작하는 받침 더하기
export const SLOT_EVERY = 5 // 이 단계마다 통과하면 하나 받는다
export const R = 13 // 나사 머리 반지름 (판 좌표)
export const FW = 336 // 판 자리 폭·높이 (판 좌표, 화면이 둘레에 옮겨 그린다)
export const FH = 420
export const MAX_LEVEL = 9999
export const MAX_COLORS = 8

const GAP = R * 2.35 // 나사끼리 떨어져야 하는 거리 (머리가 겹쳐 보이지 않게)
const INSET = R + 5 // 나사가 판 가장자리에서 들어와 있는 거리
const COVER = R * 0.55 // 위 판 가장자리가 나사 중심에서 이만큼 안쪽까지 오면 가린 것으로 친다

/* ---------- 정해진 난수 (단계 번호 → 늘 같은 판) ---------- */

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const seedOf = (level, attempt) => (Math.imul(level, 2654435761) ^ Math.imul(attempt + 1, 40503) ^ 0x5eed) >>> 0

/* ---------- 단계 규칙 ---------- */

// 공구함 수: 4개(나사 12개)에서 시작해 18단계부터 14개(나사 42개). 폰 화면에서 나사가 너무 작아지지 않는 만큼까지만
const groupsOf = (L) => Math.min(4 + Math.floor((L - 1) * 0.6), 14)

/**
 * 단계마다 바뀌는 것. 화면이 앞 단계와 견줘 '이 단계부터' 알림을 만든다.
 * groups: 공구함 수 (나사 = groups × 3), colors: 나사 색 수, plates: 판 수,
 * undos: 단계마다 주는 되돌리기 (받침 더하기는 단계마다 주지 않고 모아 쓴다: 화면이 SLOTS_MAX 까지 모은다)
 */
export function levelSpec(level) {
  const L = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level) || 1))
  return {
    level: L,
    groups: groupsOf(L),
    // 색은 빨리 늘린다: 공구함 두 개 색만 바로 들어가니, 색이 많을수록 아무 나사나 누르면 받침이 찬다
    colors: Math.min(3 + Math.floor(L * 0.6), MAX_COLORS),
    plates: Math.min(Math.max(3 + Math.floor(L * 0.5), Math.ceil((groupsOf(L) * PER_BOX) / 2.6)), 18),
    undos: L < 30 ? 3 : L < 60 ? 2 : 1,
  }
}

/**
 * 아무 생각 없이 눌러서 깨지는 비율의 상한 (판을 고를 때 쓴다).
 * random: 뺄 수 있는 나사 아무거나, match: 공구함 색과 맞는 나사가 있으면 그것부터 아무거나.
 * 1단계는 익히는 판이라 따지지 않는다.
 */
export function luckCap(level) {
  const L = levelSpec(level).level
  // think: 생각하며 두는 흉내가 적어도 이만큼은 깨야 한다 (너무 어려운 판을 거른다)
  if (L < 2) return { random: 1, match: 1, think: 0 }
  if (L < 3) return { random: 0.5, match: 0.8, think: 0.8 }
  if (L < 5) return { random: 0.3, match: 0.6, think: 0.7 }
  if (L < 10) return { random: 0.12, match: 0.4, think: 0.6 }
  if (L < 20) return { random: 0.05, match: 0.25, think: 0.5 }
  return { random: 0.05, match: 0.2, think: 0.35 }
}

/* ---------- 90초 모드 단계·점수 ---------- */

// 90초 곡선: 90초에 3~4판을 푸는 속도를 노린다. 5단계부터는 색은 그대로, 나사만 는다
const COLORS90 = [3, 5, 6, 8]
export function levelSpec90(stage) {
  const L = Math.max(1, Math.min(MAX_LEVEL, Math.floor(stage) || 1))
  const groups = Math.min(4 + (L - 1) * 2, 14)
  return {
    level: L,
    groups,
    colors: COLORS90[Math.min(L, COLORS90.length) - 1],
    plates: Math.min(Math.max(3 + L, Math.ceil((groups * PER_BOX) / 2.6)), 18),
    undos: 3,
  }
}

function luckCap90(stage) {
  if (stage < 2) return { random: 1, match: 1, think: 0 }
  if (stage < 3) return { random: 0.3, match: 0.6, think: 0.7 }
  if (stage < 4) return { random: 0.12, match: 0.4, think: 0.6 }
  if (stage < 5) return { random: 0.05, match: 0.25, think: 0.5 }
  return { random: 0.05, match: 0.2, think: 0.35 }
}

/** 90초 점수표. 시간 보너스는 없고, 공구함 완성이 그 몫(+50)을 한다 - 총 90초 상한 보장 */
export const SCORE90 = { screw: 10, box: 50, clearPerStage: 200, perfect: 100, undo: 30, addSlot: 100 }

/** 지금 판에서 번 점수 (뺀 나사 + 닫힌 공구함). 되돌리면 나사·공구함이 돌아와 저절로 줄어든다 */
export function progress90(g) {
  const out = g.screws.filter((sc) => sc.out).length
  const closed = g.qi - g.boxes.filter(Boolean).length
  return out * SCORE90.screw + Math.max(0, closed) * SCORE90.box
}

/** 단계 통과 보너스 (완벽 = 되돌리기·받침 더하기·재시작 없이 통과) */
export const clearBonus90 = (stage, perfect) =>
  SCORE90.clearPerStage * stage + (perfect ? SCORE90.perfect : 0)

/**
 * 90초 총점: 통과한 단계에서 확정된 점수(banked) - 도움 벌점 합(penalties, 양수)
 * + 지금 판 부분 진행. 막혀서 같은 판을 다시 시작하면 부분 진행만 사라지고 벌점은 남는다
 * (쉬운 나사만 빼고 다시 시작해 점수를 불릴 수 없다).
 */
export const total90 = (banked, penalties, g) =>
  Math.max(0, banked - penalties + (g ? progress90(g) : 0))

/* ---------- 판 모양 ---------- */
// 판 하나: { kind: 'bar'|'disc'|'box', x, y (가운데), a (기울기), hl, ht (막대: 반 길이·반 두께) | r (원판) | hw, hh (네모판 반 폭·높이), tint }

/** 점 (px, py) 에서 판 가장자리까지 거리 - 안쪽이면 음수 */
export function edgeDist(p, px, py) {
  const dx = px - p.x
  const dy = py - p.y
  if (p.kind === 'disc') return Math.hypot(dx, dy) - p.r
  const c = Math.cos(-p.a)
  const s = Math.sin(-p.a)
  const lx = dx * c - dy * s
  const ly = dx * s + dy * c
  if (p.kind === 'bar') {
    // 양 끝이 둥근 막대 (캡슐)
    const qx = Math.max(Math.abs(lx) - (p.hl - p.ht), 0)
    return Math.hypot(qx, ly) - p.ht
  }
  // 모서리가 둥근 네모 (둥글기 14)
  const rr = 14
  const qx = Math.abs(lx) - (p.hw - rr)
  const qy = Math.abs(ly) - (p.hh - rr)
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr
}

// 판이 판 자리 안에 다 들어가나 (둘레를 몇 점 찍어 본다)
function inside(p) {
  const m = 4
  const ext = p.kind === 'disc' ? [[p.r, 0]] : p.kind === 'bar' ? [[p.hl, p.ht]] : [[p.hw, p.hh]]
  if (p.kind === 'disc') return p.x - p.r >= m && p.x + p.r <= FW - m && p.y - p.r >= m && p.y + p.r <= FH - m
  const [hx, hy] = ext[0]
  const c = Math.cos(p.a)
  const s = Math.sin(p.a)
  for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    // 막대는 끝이 둥글어 모서리 점보다 안쪽이지만, 넉넉히 모서리로 본다
    const x = p.x + sx * hx * c - sy * hy * s
    const y = p.y + sx * hx * s + sy * hy * c
    if (x < m || x > FW - m || y < m || y > FH - m) return false
  }
  return true
}

function makePlate(rnd) {
  const roll = rnd()
  const kind = roll < 0.5 ? 'bar' : roll < 0.75 ? 'disc' : 'box'
  // 가운데 쪽으로 모이게 (두 난수 평균)
  const x = FW * (0.12 + 0.76 * (rnd() + rnd()) / 2)
  const y = FH * (0.1 + 0.8 * (rnd() + rnd()) / 2)
  const a = kind === 'disc' ? 0 : (rnd() - 0.5) * Math.PI
  const tint = Math.floor(rnd() * 6)
  if (kind === 'bar') return { kind, x, y, a, hl: 55 + rnd() * 75, ht: 22 + rnd() * 6, tint }
  if (kind === 'disc') return { kind, x, y, a, r: 42 + rnd() * 36, tint }
  return { kind, x, y, a: a * 0.5, hw: 40 + rnd() * 34, hh: 34 + rnd() * 26, tint }
}

// 판 안에서 나사를 박을 만한 자리 (여러 개 뽑아 두고 섞어서 쓴다)
function spots(p, rnd) {
  const out = []
  const c = Math.cos(p.a)
  const s = Math.sin(p.a)
  const at = (lx, ly) => ({ x: p.x + lx * c - ly * s, y: p.y + lx * s + ly * c })
  if (p.kind === 'bar') {
    const len = (p.hl - INSET) * 2
    const n = Math.max(1, Math.floor(len / GAP) + 1)
    for (let i = 0; i < n; i++) out.push(at(n === 1 ? 0 : -len / 2 + (len * i) / (n - 1), 0))
  } else {
    for (let i = 0; i < 90; i++) {
      const lx = (rnd() * 2 - 1) * (p.kind === 'disc' ? p.r : p.hw)
      const ly = (rnd() * 2 - 1) * (p.kind === 'disc' ? p.r : p.hh)
      out.push(at(lx, ly))
    }
  }
  return out.filter((q) => edgeDist(p, q.x, q.y) <= -INSET + 0.01)
}

/* ---------- 가림 ---------- */

/** 나사 i 를 위 판(살아 있는 것)이 덮고 있나 */
export function covered(g, i) {
  // 판이 그대로인 동안은 한 번 본 답을 다시 쓴다 (나사를 빼거나 되돌리면 지운다)
  if (g.cov) {
    const v = g.cov[i]
    if (v !== undefined) return v
  } else if (g.screws) g.cov = []
  return (g.cov[i] = coveredNow(g, i))
}

function coveredNow(g, i) {
  const sc = g.screws[i]
  if (g.cover) {
    // 제자리 판은 미리 센 목록으로, 돌거나 내려앉은 판은 지금 자리로 본다
    for (const k of g.cover[i]) if (!g.plates[k].gone && !g.plates[k].moved) return true
    for (const k of g.moved) {
      if (k <= sc.plate || g.plates[k].gone) continue
      const q = shapeOf(g, k)
      const [l, r, t, b] = q.ext
      if (sc.x < l - COVER || sc.x > r + COVER || sc.y < t - COVER || sc.y > b + COVER) continue
      if (edgeDist(q, sc.x, sc.y) < COVER) return true
    }
    return false
  }
  for (let k = sc.plate + 1; k < g.plates.length; k++) {
    if (g.plates[k].gone) continue
    if (edgeDist(g.plates[k], sc.x, sc.y) < COVER) return true
  }
  return false
}

/* ---------- 중력 ---------- */
// 판의 자리: 처음 자리에서 축(pvx, pvy)을 중심으로 turn 만큼 돌고, dy 만큼 내려온 것

const SHAFT = 4 // 나사 축 굵기 (반지름) - 판 가장자리가 이만큼 다가오면 걸린다
const STEP_A = Math.PI / 60 // 도는 길을 살피는 간격 (3도)
const STEP_Y = 3 // 떨어지는 길을 살피는 간격

/** 판 p 를 축 둘레로 turn 돌리고 dy 내린 모양 */
export function placed(p, turn, pvx, pvy, dy) {
  if (!turn && !dy) return p
  let x = p.x
  let y = p.y
  if (turn) {
    const c = Math.cos(turn)
    const s = Math.sin(turn)
    x = pvx + (p.x - pvx) * c - (p.y - pvy) * s
    y = pvy + (p.x - pvx) * s + (p.y - pvy) * c
  }
  return { ...p, x, y: y + dy, a: p.a + turn }
}

/** 판 k 의 지금 모양 */
export function shapeOf(g, k) {
  const p = g.plates[k]
  if (!p.moved) return p
  if (!g.geo[k]) {
    const q = placed(p, p.turn, p.pvx, p.pvy, p.dy)
    g.geo[k] = { ...q, ext: extent(q) }
  }
  return g.geo[k]
}

// 판이 차지하는 네모 [왼, 오, 위, 아래]
function extent(q) {
  if (q.kind === 'disc') return [q.x - q.r, q.x + q.r, q.y - q.r, q.y + q.r]
  const c = Math.cos(q.a)
  const s = Math.sin(q.a)
  const hx = q.kind === 'bar' ? q.hl : q.hw
  const hy = q.kind === 'bar' ? q.ht : q.hh
  const ex = Math.abs(hx * c) + Math.abs(hy * s)
  const ey = Math.abs(hx * s) + Math.abs(hy * c)
  return [q.x - ex, q.x + ex, q.y - ey, q.y + ey]
}

// 판 k 를 막을 수 있는 축: 위 판에 박혀 있는 나사. 처음부터 판 안에 든 것은 판을 꿰뚫고 있으니 빼 둔다
function pegsFor(g, k, q, cx, cy, reach) {
  const out = []
  for (let i = 0; i < g.screws.length; i++) {
    const sc = g.screws[i]
    if (sc.out || sc.plate <= k) continue
    if (reach != null && Math.hypot(sc.x - cx, sc.y - cy) > reach + SHAFT) continue
    if (edgeDist(q, sc.x, sc.y) >= SHAFT) out.push({ x: sc.x, y: sc.y, i })
  }
  return out
}

// 판 가운데에서 가장 먼 가장자리까지
const sizeOf = (p) => (p.kind === 'disc' ? p.r : p.kind === 'bar' ? p.hl : Math.hypot(p.hw, p.hh))

// 판을 마지막으로 막은 것: 나사 번호, 벽이면 WALL (걸린 판은 이 나사가 빠질 때만 다시 본다)
const WALL = -2
let blockedBy = -1

function hits(q, pegs) {
  const [l, r, t, b] = extent(q)
  for (const sc of pegs) {
    if (sc.x < l - SHAFT || sc.x > r + SHAFT || sc.y < t - SHAFT || sc.y > b + SHAFT) continue
    if (edgeDist(q, sc.x, sc.y) < SHAFT) {
      blockedBy = sc.i
      return true
    }
  }
  return false
}

// 상자 벽 밖으로 나가나 (도는 판만 - 바닥은 열려 있지 않다)
function outside(q) {
  const [l, r, t, b] = extent(q)
  return l < -2 || r > FW + 2 || t < -2 || b > FH + 2
}

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// 매달려 쉬는 각: 판 가운데가 축 바로 밑에 올 때까지 돌아야 하는 만큼 (지금 각에서 셈)
function hangDelta(p, turn) {
  const q = placed(p, turn, p.pvx, p.pvy, 0)
  const dx = q.x - p.pvx
  const dy = q.y - p.pvy
  if (Math.hypot(dx, dy) < 3) return 0 // 축이 거의 가운데면 돌지 않는다
  return wrap(Math.PI / 2 - Math.atan2(dy, dx))
}

/**
 * 판 k 가 지금 각(turn)에서 dir(+1 시계 / -1) 쪽으로 걸리지 않고 돌 수 있는 각 (max 까지).
 * 화면이 흔들림을 그릴 때도 쓴다 (반동이 축을 뚫고 지나가지 않게)
 */
export function swingRoom(g, k, turn, dir, max) {
  const p = g.plates[k]
  if (p.pvx == null) return 0
  const q0 = placed(p, turn, p.pvx, p.pvy, 0)
  // 축 둘레로 도니 축에서 판 끝까지 닿는 거리 안의 나사만 본다
  const pegs = pegsFor(g, k, q0, p.pvx, p.pvy, Math.hypot(p.x - p.pvx, p.y - p.pvy) + sizeOf(p))
  const walled = !outside(q0)
  let done = 0
  while (done < max) {
    const next = Math.min(max, done + STEP_A)
    const q = placed(p, turn + dir * next, p.pvx, p.pvy, 0)
    if (hits(q, pegs) || (walled && outside(q) && (blockedBy = WALL))) {
      // 걸리는 자리를 조금 더 좁혀 본다
      let lo = done
      let hi = next
      for (let n = 0; n < 4; n++) {
        const mid = (lo + hi) / 2
        const qm = placed(p, turn + dir * mid, p.pvx, p.pvy, 0)
        if (hits(qm, pegs) || (walled && outside(qm) && (blockedBy = WALL))) hi = mid
        else lo = mid
      }
      return lo
    }
    done = next
  }
  return max
}

// 다 뺀 판 k 가 지금 자리에서 걸리지 않고 내려갈 수 있는 거리. 끝까지 빠지면 Infinity
function fallRoom(g, k) {
  const q0 = shapeOf(g, k)
  const [l, r, t] = extent(q0)
  const pegs = pegsFor(g, k, q0).filter((sc) => sc.x > l - SHAFT && sc.x < r + SHAFT && sc.y > t - SHAFT)
  if (!pegs.length) return Infinity
  const p = g.plates[k]
  const at = (d) => placed(p, p.turn, p.pvx, p.pvy, p.dy + d)
  let done = 0
  while (t + done < FH + 4) {
    const next = done + STEP_Y
    if (hits(at(next), pegs)) {
      let lo = done
      let hi = next
      for (let n = 0; n < 4; n++) {
        const mid = (lo + hi) / 2
        if (hits(at(mid), pegs)) hi = mid
        else lo = mid
      }
      return lo
    }
    done = next
  }
  return Infinity
}

function setPlace(g, k, turn, dy) {
  const p = g.plates[k]
  p.turn = turn
  p.dy = dy
  p.moved = turn !== 0 || dy !== 0
  g.geo[k] = null
  dirty(g, k)
  if (p.moved) g.moved.add(k)
  else g.moved.delete(k)
}

/**
 * 중력대로 판을 옮긴다. changed: 방금 나사가 빠진 판 (-1 이면 모든 판을 처음부터 본다).
 * 걸려 있던 판은 위 판 나사가 빠지면 다시 본다. events 에 움직임을 담는다:
 *   { kind: 'swing', plate, from, to, free } 축 둘레로 돈다 (free: 걸리지 않고 매달렸다)
 *   { kind: 'drop', plate, from, to } 다 빠진 판이 내려와 걸린다 · { kind: 'plate', plate } 떨어져 나간다
 */
// 판 k 가 옮겨지거나 떨어지면 그 아래 판 나사만 다시 본다
function dirty(g, k) {
  if (!g.cov) return
  for (let i = 0; i < g.screws.length; i++) if (g.screws[i].plate < k) g.cov[i] = undefined
}

function gravity(g, changed, events) {
  const count = new Array(g.plates.length).fill(0)
  const lastOf = new Array(g.plates.length).fill(-1)
  for (let i = 0; i < g.screws.length; i++) {
    const sc = g.screws[i]
    if (sc.out) continue
    count[sc.plate] += 1
    lastOf[sc.plate] = i
  }
  for (let k = 0; k < g.plates.length; k++) {
    const p = g.plates[k]
    if (p.gone) continue
    const own = count[k]
    const last = lastOf[k]
    if (own >= 2) continue
    // 걸려 있던 판은 막던 나사가 빠졌을 때만 다시 본다
    if (!(changed < 0 || k === changed || (p.block >= 0 && g.screws[p.block].out))) continue
    if (own === 1) {
      if (p.pvx == null) {
        p.pvx = g.screws[last].x
        p.pvy = g.screws[last].y
      }
      const want = hangDelta(p, p.turn)
      if (!want) {
        p.block = -1
        continue
      }
      const dir = Math.sign(want)
      blockedBy = -1
      const room = swingRoom(g, k, p.turn, dir, Math.abs(want))
      p.block = room < Math.abs(want) - 1e-9 ? blockedBy : -1
      if (room < 1e-4) continue
      const from = p.turn
      setPlace(g, k, p.turn + dir * room, p.dy)
      events?.push({ kind: 'swing', plate: k, from, to: p.turn, free: p.block === -1 })
    } else {
      const d = fallRoom(g, k)
      if (d === Infinity) {
        p.gone = true
        p.block = -1
        dirty(g, k)
        events?.push({ kind: 'plate', plate: k })
        continue
      }
      p.block = blockedBy
      if (d < 0.5) continue
      const from = p.dy
      setPlace(g, k, p.turn, p.dy + d)
      events?.push({ kind: 'drop', plate: k, from, to: p.dy })
    }
  }
}

/** 지금 뺄 수 있는 나사 (안 뺐고, 가리지 않은 것) */
export const freeScrews = (g) => g.screws.map((_, i) => i).filter((i) => !g.screws[i].out && !covered(g, i))

/* ---------- 판 만들기 ---------- */

// 판 모양과 나사 자리. 색은 아직 없다
function layout(spec, rnd) {
  const target = spec.groups * PER_BOX
  const plates = []
  for (let tries = 0; plates.length < spec.plates && tries < spec.plates * 30; tries++) {
    const p = makePlate(rnd)
    if (inside(p)) plates.push(p)
  }
  if (plates.length < Math.min(3, spec.plates)) return null
  const screws = []
  const pool = plates.map((p) => shuffle(spots(p, rnd), rnd))
  const cap = plates.map((p) => (p.kind === 'bar' ? 5 : p.kind === 'disc' ? 5 : 6))
  const count = plates.map(() => 0)
  // 판마다 돌아가며 하나씩 박는다 (한 판에 몰리지 않게)
  let progress = true
  while (screws.length < target && progress) {
    progress = false
    for (let k = 0; k < plates.length && screws.length < target; k++) {
      if (count[k] >= cap[k]) continue
      while (pool[k].length) {
        const q = pool[k].pop()
        if (screws.every((o) => Math.hypot(o.x - q.x, o.y - q.y) >= GAP)) {
          screws.push({ x: q.x, y: q.y, plate: k })
          count[k] += 1
          progress = true
          break
        }
      }
    }
  }
  // 모자라면 판을 몇 장 더 얹어 가며 채운다
  for (let more = 0; screws.length < target && more < 60; more++) {
    const p = makePlate(rnd)
    if (!inside(p)) continue
    const k = plates.push(p) - 1
    const spotsK = shuffle(spots(p, rnd), rnd)
    count[k] = 0
    for (const q of spotsK) {
      if (screws.length >= target || count[k] >= 4) break
      if (screws.every((o) => Math.hypot(o.x - q.x, o.y - q.y) >= GAP)) {
        screws.push({ x: q.x, y: q.y, plate: k })
        count[k] += 1
      }
    }
  }
  if (screws.length < target) return null
  // 나사가 하나도 없는 판은 뺀다 (붙들 게 없다) - 번호가 바뀌니 나사의 판 번호도 고친다
  const keep = plates.map((_, k) => count[k] > 0)
  const remap = []
  let j = 0
  for (let k = 0; k < plates.length; k++) if (keep[k]) remap[k] = j++
  return {
    plates: plates.filter((_, k) => keep[k]),
    screws: screws.map((sc) => ({ ...sc, plate: remap[sc.plate] })),
  }
}

function shuffle(list, rnd) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

/**
 * 단계 판을 만든다: { plates, screws: [{ x, y, plate, color }], queue: 공구함 색 차례, order: 끝까지 풀리는 순서 하나 }
 * 같은 단계는 늘 같은 판이다. 색을 아무렇게나 흩은 판을 여럿 만들어 보고, 생각하며 두면 깨지되
 * 아무렇게나 누르면 거의 못 깨는 판(luckCap)을 고른다.
 */
const made = new Map()
const ATTEMPTS = 160
const TRIALS = 40 // 판 하나를 아무렇게나 눌러 보는 횟수
const THINK = 12 // 생각하며 두는 흉내를 내 보는 횟수
const NODES = 600
const SEEN = 3 // 화면에 보이는 다음 공구함 색 수 // 되짚어 풀 때 살펴보는 수의 한도 (넘으면 그 판은 버린다)
export function generate(level) {
  const spec = levelSpec(level)
  return buildBoard(spec, spec.level, luckCap(spec.level), `p${spec.level}`)
}

/** 90초 모드 판. 연습 판과 씨앗이 달라 같은 단계라도 다른 판이고, 전원에게는 같은 판이다 */
export function generate90(stage) {
  const spec = levelSpec90(stage)
  return buildBoard(spec, 90000 + spec.level, luckCap90(spec.level), `90-${spec.level}`)
}

function buildBoard(spec, seedLevel, cap, cacheKey) {
  if (made.has(cacheKey)) return made.get(cacheKey)
  let best = null
  let bestScore = Infinity
  for (let attempt = 0; attempt < ATTEMPTS + 400; attempt++) {
    // 끝내 못 만들면 (일어나지 않아야 하지만) 공구함을 하나씩 줄여 본다
    if (attempt >= ATTEMPTS + 300) spec.groups = Math.max(4, spec.groups - 1)
    // 정해 둔 만큼 해 봤으면 그때까지 가장 어려운 판으로
    // (막 눌러 꽤 깨지는 판뿐이면 조금 더 찾아 본다)
    if (attempt >= ATTEMPTS && best && (bestScore <= 0.3 || attempt >= ATTEMPTS * 2)) break
    const rnd = mulberry32(seedOf(seedLevel, attempt))
    const shape = layout(spec, rnd)
    if (!shape) continue
    // 처음부터 가린 나사가 적당히 있어야 판다운 판 (1단계는 몇 개만)
    const g0 = { plates: shape.plates.map((p) => ({ ...p, gone: false })), screws: shape.screws.map((s) => ({ ...s, out: false })) }
    const hidden = shape.screws.length - freeScrews(g0).length
    const want = Math.min(0.45, 0.15 + spec.level * 0.02) * shape.screws.length
    if (hidden < want && attempt < ATTEMPTS) continue
    const board = paint(spec, shape, rnd)
    const trial = mulberry32(seedOf(seedLevel, attempt) ^ 0x9e37)
    // 아무렇게나 몇 번 눌러 봐서 자꾸 깨지는 판은 바로 버린다 (더 따져 볼 것 없다)
    if (cap.random < 1 && attempt < ATTEMPTS) {
      let lucky = 0
      for (let k = 0; k < 8; k++) if (blindPlay(board, 'random', trial, spec.level < 3 ? TRAY : TRAY + 1)) lucky += 1
      if (lucky > cap.random * 8 + 1) continue
    }
    // 받침 더하기 없이 깨져야 한다 (받침 더하기는 실수했을 때 쓰는 것)
    let wins = 0
    for (let k = 0; k < THINK; k++) {
      if (thinkPlay(board, trial, TRAY)) wins += 1
      else if (!wins && k >= 3) break // 네 번 내리 못 깨면 버린다
    }
    if (!wins) continue
    // 테스트가 따라 해 볼 풀이 하나 (받침 다섯 칸으로). 흉내로 안 나오면 되짚어 찾는다
    for (let k = 0; k < 4 && !board.order; k++) board.order = thinkPlay(board, trial)
    board.order ??= solve(board, NODES * 4)
    if (!board.order) continue
    if (cap.random >= 1) {
      best = board
      break
    }
    // 막 누르는 쪽은 받침 더하기를 써도 거의 못 깨야 한다
    const luck = luckOf(board, TRIALS, trial, cap, spec.level < 3 ? TRAY : TRAY + 1)
    const score =
      Math.max(0, luck.random - cap.random) * 4 + Math.max(0, luck.match - cap.match) + Math.max(0, cap.think - wins / THINK) * 2
    if (score < bestScore) {
      best = board
      bestScore = score
    }
    if (score === 0) break
  }
  if (!best) throw new Error(`screws: level ${spec.level} board failed`)
  made.set(cacheKey, best)
  if (made.size > 8) made.delete(made.keys().next().value)
  return best
}

/** 다음에 쓸 판을 미리 만들어 둔다 (화면이 쉴 때 부른다) */
export const warm = (level) => void generate(level)
export const warm90 = (stage) => void generate90(stage)

/** 판을 아무렇게나 n번 눌러 봐서 깨진 비율 { random, match } (되돌리기·받침 더하기 없이) */
export function luckOf(board, n, rnd, cap = null, trayLen = TRAY) {
  const out = { random: 0, match: 0 }
  for (const mode of ['random', 'match']) {
    let wins = 0
    let k = 0
    for (; k < n; k++) {
      if (blindPlay(board, mode, rnd, trayLen)) wins += 1
      // 상한을 이미 훌쩍 넘었으면 더 볼 것 없다 (판 고를 때만)
      if (cap && k >= 9 && wins / (k + 1) > cap[mode] * 2 + 0.1) break
    }
    out[mode] = wins / Math.min(n, k + 1)
  }
  return out
}

function blindPlay(board, mode, rnd, trayLen = TRAY) {
  const g = fromBoard(board, 0)
  while (g.tray.length < trayLen) g.tray.push(null)
  for (let guard = 0; guard < g.screws.length + 1 && !g.won && !g.stuck; guard++) {
    let free = freeScrews(g).filter((i) => destination(g, i))
    if (!free.length) return false
    if (mode === 'match') {
      const hit = free.filter((i) => 'box' in destination(g, i))
      if (hit.length) free = hit
    }
    unscrew(g, free[Math.floor(rnd() * free.length)])
  }
  return g.won
}

/**
 * 끝까지 풀리는 순서를 되짚어 가며 찾는다. 못 찾으면 null.
 * 공구함에 바로 들어가는 나사부터 해 본다. 한 번 본 모양(뺀 나사·받침)은 다시 안 본다.
 */
export function solve(board, limit = NODES) {
  const g = fromBoard(board, 0)
  const seen = new Set()
  const path = []
  let nodes = 0
  const dfs = () => {
    if (g.won) return true
    if (++nodes > limit) return null
    let k = ''
    for (const sc of g.screws) k += sc.out ? '1' : '0'
    k += '|' + g.tray.filter((c) => c !== null).sort().join('')
    if (seen.has(k)) return false
    seen.add(k)
    const free = freeScrews(g).filter((i) => destination(g, i))
    const hit = free.filter((i) => 'box' in destination(g, i))
    for (const i of hit.concat(free.filter((i) => !hit.includes(i)))) {
      const before = state(g)
      unscrew(g, i)
      path.push(i)
      const r = dfs()
      if (r) return true
      path.pop()
      apply(g, before)
      g.won = false
      g.stuck = false
      if (r === null) return null
    }
    return false
  }
  return dfs() ? path.slice() : null
}

/**
 * 생각하며 두는 사람 흉내: 공구함에 바로 들어가는 나사부터, 없으면 공구함 차례가 가까운 색,
 * 그다음 판을 비워 가린 나사를 여는 나사. 깨면 뺀 순서를, 못 깨면 null 을 돌려준다.
 */
export function thinkPlay(board, rnd, trayLen = TRAY) {
  const g = fromBoard(board, 0)
  while (g.tray.length < trayLen) g.tray.push(null)
  const path = []
  while (!g.won && !g.stuck) {
    const free = freeScrews(g).filter((i) => destination(g, i))
    if (!free.length) break
    let pick = -1
    let top = -Infinity
    for (const i of free) {
      const sc = g.screws[i]
      let v
      if ('box' in destination(g, i)) v = 1000
      else {
        // 사람이 보는 만큼만 (화면에 보이는 다음 공구함 셋)
        const at = g.queue.indexOf(sc.color, g.qi)
        v = -(at < 0 || at - g.qi >= SEEN ? 99 : at - g.qi) * 10
        if (g.screws.every((o, j) => j === i || o.out || o.plate !== sc.plate)) {
          let hid = 0
          for (let j = 0; j < g.screws.length; j++) if (!g.screws[j].out && g.screws[j].plate < sc.plate && covered(g, j)) hid += 1
          v += Math.min(hid, 4) * 4
        }
      }
      v += rnd() * 3
      if (v > top) {
        top = v
        pick = i
      }
    }
    unscrew(g, pick)
    path.push(pick)
  }
  return g.won ? path : null
}

// 색 칠하기: 공구함 색 차례를 정하고, 나사마다 색을 아무렇게나 나눈다 (풀리는지는 solve 가 본다).
// 색이 순서 없이 흩어져 있어야 아무 나사나 누르면 받침이 찬다
function paint(spec, shape, rnd) {
  const groups = shape.screws.length / PER_BOX
  const queue = []
  for (let j = 0; j < groups; j++) {
    let c
    do c = Math.floor(rnd() * spec.colors)
    while (spec.colors > 1 && c === queue[j - 1])
    queue.push(c)
  }
  // 처음 몇 상자는 색이 다 나오게 (앞 단계에서 한 색만 나오지 않게)
  for (let j = 0; j < Math.min(groups, spec.colors); j++) if (!queue.includes(j)) queue[groups - 1 - j] = j
  const seq = shuffle(queue.flatMap((c) => [c, c, c]), rnd)
  return {
    plates: shape.plates,
    screws: shape.screws.map((s, i) => ({ ...s, color: seq[i] })),
    queue,
    order: null,
  }
}

/* ---------- 놀이 ---------- */

/** 새 판 (단계 번호로) */
export function createGame(level) {
  const spec = levelSpec(level)
  const g = fromBoard(generate(spec.level), spec.undos)
  g.level = spec.level
  g.colors = spec.colors
  return g
}

// 나사마다 위에서 덮을 수 있는 판 번호 (판은 움직이지 않으니 한 번만 센다)
const covers = new WeakMap()
function coverOf(board) {
  if (!covers.has(board)) {
    covers.set(
      board,
      board.screws.map((sc) => {
        const out = []
        for (let k = sc.plate + 1; k < board.plates.length; k++) if (edgeDist(board.plates[k], sc.x, sc.y) < COVER) out.push(k)
        return out
      })
    )
  }
  return covers.get(board)
}

function fromBoard(board, undos) {
  const g = {
    cover: coverOf(board),
    level: 0,
    colors: 0,
    plates: board.plates.map((p) => ({ ...p, gone: false, turn: 0, dy: 0, pvx: null, pvy: null, moved: false, block: -1 })),
    screws: board.screws.map((s) => ({ ...s, out: false })),
    moved: new Set(), // 돌거나 내려앉은 판
    geo: [], // 그 판들의 지금 모양
    queue: board.queue.slice(),
    qi: 0,
    gen: 0, // 공구함마다 붙는 번호 (화면이 움직임을 맞출 때 쓴다)
    boxes: [],
    tray: new Array(TRAY).fill(null),
    moves: 0,
    undos,
    maxUndos: undos,
    extra: 0,
    added: 0,
    history: [],
    won: false,
    stuck: false,
    over: false, // 전문가 모드에서 시간이 다 됐다
  }
  for (let b = 0; b < BOXES; b++) g.boxes.push(nextBox(g))
  // 처음부터 나사 하나로 붙은 판은 매달린 채로 시작한다 (판마다 한 번만 셈한다)
  if (!hangs.has(board)) {
    gravity(g, -1, null)
    hangs.set(board, g.plates.map((p) => [p.gone, p.turn, p.dy, p.pvx, p.pvy, p.block]))
  } else {
    hangs.get(board).forEach(([gone, turn, dy, pvx, pvy, block], k) => {
      const p = g.plates[k]
      Object.assign(p, { gone, pvx, pvy, block })
      setPlace(g, k, turn, dy)
    })
  }
  return g
}
const hangs = new WeakMap()

export const restart = (g) => createGame(g.level)

/** 90초 모드 새 판. 받침 더하기는 판마다 하나씩 주고, 쓸 때마다 점수에서 깎는다 (SCORE90.addSlot) */
export function createGame90(stage) {
  const spec = levelSpec90(stage)
  const g = fromBoard(generate90(spec.level), spec.undos)
  g.level = spec.level
  g.colors = spec.colors
  g.extra = 1
  return g
}

export const restart90 = (g) => createGame90(g.level)

function nextBox(g) {
  if (g.qi >= g.queue.length) return null
  return { color: g.queue[g.qi++], n: 0, gen: ++g.gen }
}

// 되돌리기용 - 바뀌는 것만 담는다
function state(g) {
  return {
    out: g.screws.map((s) => s.out),
    pl: g.plates.map((p) => [p.gone ? 1 : 0, p.turn, p.dy, p.pvx, p.pvy, p.block]),
    qi: g.qi,
    gen: g.gen,
    boxes: g.boxes.map((b) => (b ? { ...b } : null)),
    tray: g.tray.slice(),
    moves: g.moves,
  }
}
function apply(g, s) {
  g.cov = null
  s.out.forEach((v, i) => (g.screws[i].out = v))
  s.pl.forEach(([gone, turn, dy, pvx, pvy, block], k) => {
    const p = g.plates[k]
    p.gone = !!gone
    p.pvx = pvx
    p.pvy = pvy
    p.block = block
    setPlace(g, k, turn, dy)
  })
  g.qi = s.qi
  g.gen = s.gen
  g.boxes = s.boxes.map((b) => (b ? { ...b } : null))
  // 받침 더하기로 늘린 칸은 되돌려도 그대로 둔다
  const len = Math.max(g.tray.length, s.tray.length)
  g.tray = Array.from({ length: len }, (_, k) => s.tray[k] ?? null)
  g.moves = s.moves
}

/** 이 나사가 갈 곳: { box } | { slot } | null (받침이 꽉 찼다) */
export function destination(g, i) {
  const c = g.screws[i].color
  const box = g.boxes.findIndex((b) => b && b.color === c && b.n < PER_BOX)
  if (box >= 0) return { box }
  const slot = g.tray.indexOf(null)
  return slot >= 0 ? { slot } : null
}

/**
 * 나사 i 를 뺀다. (판이 돌고 떨어지는 움직임은 gravity 의 events 도 같이 온다)
 * 못 빼면 { ok: false, why: 'covered'|'full'|'done' }.
 * 빼면 { ok: true, events } - 화면이 움직임을 차례로 그린다:
 *   { kind: 'box', box, gen, at, color } 공구함 칸으로 · { kind: 'tray', slot, color } 받침으로 · { kind: 'plate', plate } 판이 떨어진다
 *   { kind: 'done', box, gen, color } 공구함이 닫힌다 (다음 공구함은 gen 이 새로 붙는다) · { kind: 'open', box, gen, color } 새 공구함이 온다
 *   { kind: 'pull', slot, box, gen, at, color } 받침에서 공구함으로
 */
export function unscrew(g, i) {
  if (g.won || g.over) return { ok: false, why: 'done' }
  const sc = g.screws[i]
  if (!sc || sc.out) return { ok: false, why: 'done' }
  if (covered(g, i)) return { ok: false, why: 'covered' }
  const to = destination(g, i)
  if (!to) return { ok: false, why: 'full' }
  g.history.push(state(g))
  if (g.history.length > 60) g.history.shift()
  sc.out = true
  g.moves += 1
  const events = []
  // 중력: 나사가 빠진 판, 그리고 이 나사에 걸려 있던 아래 판이 움직인다
  gravity(g, sc.plate, events)
  if ('box' in to) {
    const b = g.boxes[to.box]
    events.push({ kind: 'box', box: to.box, gen: b.gen, at: b.n, color: sc.color })
    b.n += 1
    settle(g, to.box, events)
  } else {
    g.tray[to.slot] = sc.color
    events.push({ kind: 'tray', slot: to.slot, color: sc.color })
  }
  g.won = g.screws.every((s) => s.out) && g.tray.every((c) => c === null)
  g.stuck = !g.won && !hasMove(g)
  return { ok: true, events }
}

function settle(g, b, events) {
  while (g.boxes[b] && g.boxes[b].n === PER_BOX) {
    const old = g.boxes[b]
    events.push({ kind: 'done', box: b, gen: old.gen, color: old.color })
    g.boxes[b] = nextBox(g)
    const nb = g.boxes[b]
    if (!nb) break
    events.push({ kind: 'open', box: b, gen: nb.gen, color: nb.color })
    for (let s = 0; s < g.tray.length && nb.n < PER_BOX; s++) {
      if (g.tray[s] !== nb.color) continue
      g.tray[s] = null
      events.push({ kind: 'pull', slot: s, box: b, gen: nb.gen, at: nb.n, color: nb.color })
      nb.n += 1
    }
  }
}

/** 뺄 수 있는 나사가 하나라도 있나 (받침이 꽉 찼으면 공구함 색과 맞는 나사만 뺄 수 있다) */
export function hasMove(g) {
  const free = freeScrews(g)
  if (!free.length) return false
  if (g.tray.includes(null)) return true
  return free.some((i) => destination(g, i))
}

/**
 * 끝이 정해졌나: 지금부터 어떤 순서로 빼도 다 풀린다 (더 고를 것이 없다).
 * 화면은 이때부터 남은 나사를 알아서 뺀다. 고를 것이 남았으면 false 라 난이도는 그대로다
 */
export const AUTO_LEFT = 6 // 남은 나사가 이만큼 이하일 때만 알아서 뺀다 (공구함 둘)
export function decided(g, tries = 40) {
  if (g.won || g.over || g.stuck) return false
  let left = 0
  for (const sc of g.screws) if (!sc.out) left += 1
  if (!left || left > AUTO_LEFT) return false
  const before = state(g)
  const history = g.history
  g.history = []
  const rnd = mulberry32(left * 7919 + g.moves)
  let ok = true
  for (let t = 0; t < tries && ok; t++) {
    while (!g.won && !g.stuck) {
      const free = freeScrews(g).filter((i) => destination(g, i))
      if (!free.length) break
      unscrew(g, free[Math.floor(rnd() * free.length)])
    }
    ok = g.won
    apply(g, before)
    g.history = []
    g.won = false
    g.stuck = false
  }
  g.history = history
  return ok
}

/** 끝이 정해진 판에서 다음에 뺄 나사 (공구함에 바로 들어가는 것부터) */
export function autoPick(g) {
  const free = freeScrews(g).filter((i) => destination(g, i))
  return free.find((i) => 'box' in destination(g, i)) ?? free[0] ?? -1
}

/** 한 수 되돌린다. 되돌렸으면 true */
export function undo(g) {
  if (g.won || g.over || g.undos <= 0 || !g.history.length) return false
  apply(g, g.history.pop())
  g.undos -= 1
  g.stuck = !hasMove(g)
  return true
}

/** 받침 칸을 하나 늘린다 (판마다 한 번, 가진 것이 있을 때). 늘렸으면 true */
export function addSlot(g) {
  if (g.won || g.over || g.extra <= 0 || g.added > 0) return false
  g.tray.push(null)
  g.extra -= 1
  g.added += 1
  g.stuck = !hasMove(g)
  return true
}

/* ---------- 전문가 모드: 시간 제한 ---------- */

// 나사 하나에 2.6초로 시작해 단계마다 1%씩 줄고, 1.5초 밑으로는 안 내려간다
export const BASE_PER_SCREW = 2.6
export const MIN_PER_SCREW = 1.5
export const secondsPerScrew = (level) => Math.max(MIN_PER_SCREW, BASE_PER_SCREW * 0.99 ** (levelSpec(level).level - 1))
/** 이 단계 제한 시간 (초, 정수). 판을 보는 데 드는 몇 초를 더 준다 */
export const timeLimit = (level) => Math.round(8 + levelSpec(level).groups * PER_BOX * secondsPerScrew(level))
/** 공구함 하나를 채울 때마다 더 받는 시간 (초) */
export const BOX_BONUS = 1.5

/** 시간이 다 됐다. 바꿨으면 true */
export function expire(g) {
  if (g.won || g.over) return false
  g.over = true
  return true
}

/* ---------- 저장 ---------- */

/** 보통 모드에서 하던 판을 남긴다 (이 브라우저) */
export function snapshot(g) {
  return { v: 3, level: g.level, ...state(g), undos: g.undos, extra: g.extra, added: g.added }
}
/** 이 단계를 처음부터 */
export const freshSnapshot = (level) => ({ v: 3, level })

/** 남긴 판을 되살린다. 맞지 않으면(판 만드는 법이 바뀐 경우 등) null */
export function restore(saved) {
  if (!saved || saved.v !== 3 || !Number.isInteger(saved.level) || saved.level < 1 || saved.level > MAX_LEVEL) return null
  const g = createGame(saved.level)
  if (!Array.isArray(saved.out)) return g
  try {
    if (saved.out.length !== g.screws.length || !Array.isArray(saved.pl) || saved.pl.length !== g.plates.length) return null
    if (!saved.pl.every((x) => Array.isArray(x) && x.length === 6 && Number.isFinite(x[1]) && Number.isFinite(x[2]))) return null
    if (!Array.isArray(saved.tray) || saved.tray.length < TRAY || saved.tray.length > TRAY + 3) return null
    apply(g, saved)
    g.undos = Math.max(0, Math.min(g.maxUndos, saved.undos | 0))
    g.extra = Math.max(0, saved.extra | 0)
    g.added = Math.max(0, saved.added | 0)
    // 숫자가 서로 맞는지: 뺀 나사 = 공구함(닫힌 것 포함) + 받침
    const outN = g.screws.filter((s) => s.out).length
    const closed = (g.qi - g.boxes.filter(Boolean).length) * PER_BOX
    const inBoxes = g.boxes.reduce((n, b) => n + (b ? b.n : 0), 0)
    const held = g.tray.filter((c) => c !== null).length
    if (outN !== closed + inBoxes + held) return null
    g.won = g.screws.every((s) => s.out) && held === 0
    g.stuck = !g.won && !hasMove(g)
    return g
  } catch {
    return null
  }
}

/** 다음 단계 판을 쉬는 틈에 미리 만들어 둔다 */
export function prepare(level) {
  if (level >= 1 && level <= MAX_LEVEL) generate(level)
}
