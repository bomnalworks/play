// 봄날 숫자 행진 - 규칙과 길 만들기 (화면이 없다. 테스트와 ui.js 가 같이 쓴다)
//
// 병사 부대가 길을 따라 앞으로 걸으며 총을 쏜다. 길에는 차례로
//   · 숫자 문(+ − × ÷): 부대 한가운데가 지나간 칸의 셈이 병사 수에 걸린다
//     − 문은 쏠 수 있다. 그 칸에 서서 쏘면 숫자가 줄고, 0을 넘으면 +로 뒤집혀 맞힌 만큼 커진다
//   · 통: 문 칸 앞을 막고 선 통. 그 칸에 서 있으면 총알이 통 숫자를 깎고, 남은 만큼 병사가 쓰러진다
//     (0을 넘겨 더 쏘면 +로 뒤집혀 그만큼 병사가 는다)
//   · 중간 보스: 길 전체를 막는 큰 괴물 하나. 다가가는 동안 쏜 만큼 숫자가 줄고,
//     부딪칠 때 남은 숫자보다 병사가 많으면 병사를 하나도 안 잃고 이긴다. 같거나 적으면 진다.
//     숫자는 그 앞까지 가장 잘 골라 온 병사 수보다 2~3% 적게 잡는다 (잘 골라야만 이긴다)
// 이 놓여 있고, 끝에 대장 성이 있다. 대장 성 체력보다 병사가 많이 남아 있으면 통과.
// 병사가 0이 되면 그 자리에서 진다.
//
// 총알은 걸은 거리만큼 나간다 (병사가 많을수록 많이). 그래서 셈은 시간이 아니라 거리로 한다.
// 같은 단계는 누구에게나 같은 길이다 (단계 번호로 만든다).
// 다만 출발하고 90초(보통 속도 기준 거리)가 지난 뒤의 길은 '운 구간'이다:
// 문 숫자가 범위로만 보이고(지날 때 정해진다), '?' 문, 적 무리 수의 폭, 대장 성 체력의 폭이 생긴다.
// 운은 rand(0~1 함수)로 뽑는다. 화면은 Math.random, 테스트는 정해진 난수를 넣는다.

export const W = 360 // 화면 논리 크기 (캔버스)
export const H = 560
export const ROAD_L = 34 // 길 왼쪽·오른쪽 끝
export const ROAD_R = 326
export const X_MIN = ROAD_L + 18 // 부대 한가운데가 갈 수 있는 범위
export const X_MAX = ROAD_R - 18
export const SQUAD_Y = 458 // 부대가 서 있는 화면 높이
export const FIRST = 560 // 첫 줄까지 거리
export const RANGE = 230 // 총알이 닿는 거리 (적 무리·통)
export const BOSS_RANGE = 320 // 대장 성은 크니까 더 멀리서부터 맞는다
export const GUARD_AHEAD = 24 // 통은 문보다 이만큼 앞에 놓인다 (앞 줄을 지나고 통을 쏘기 시작할 때까지 옮겨 설 틈이 있게)
export const START = 4 // 출발 병사 수
export const MAX_N = 9999
export const MAX_LEVEL = 9999
export const LAT_SPEED = 560 // 부대가 옆으로 움직이는 가장 빠른 속도 (초당)
export const LUCK_SEC = 90 // 이만큼 걸은 뒤부터 운 구간 (보통 모드 속도 기준)
export const EXPERT_SPEED = 1.35 // 전문가 모드는 이만큼 빨리 걷는다 (길은 같다)
export const EXPERT_SIGHT = 300 // 전문가 모드는 문 숫자가 이 거리 안에 와야 보인다 (보통은 화면 끝부터)

/* ---------- 정해진 난수 (단계 번호 → 늘 같은 길) ---------- */

export function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const seedOf = (level, attempt) => (Math.imul(level, 2654435761) ^ Math.imul(attempt + 1, 40503) ^ 0x3a7c) >>> 0

/* ---------- 총알 ---------- */

// 한 걸음(1) 걸을 때 쓰러뜨리는 적 수. 병사가 많을수록 늘지만 제곱근으로만 는다
export const rate = (n) => (n > 0 ? (1 + 1.1 * Math.sqrt(n)) / 100 : 0)
export const shotsOver = (n, px) => Math.floor(rate(n) * px + 1e-9)
export const shots = (n) => shotsOver(n, RANGE)
export const bossShots = (n) => shotsOver(n, BOSS_RANGE)
// − 칸이 맞는 총알 수 (그 칸에 줄곧 서 있으면). 통이 있으면 통을 지난 뒤 조금만 맞는다. − 가 아니면 안 맞는다
export const gateShots = (n, cell) => (cell.op === '-' ? (cell.guard ? shotsOver(n, GUARD_AHEAD) : shots(n)) : 0)
// 숫자를 쏘아 깎았을 때: 남은 수(n − (수 − 맞힌 수)). 0을 넘겨 맞히면 그만큼 는다
export const hitLeft = (n, count, hit) => n - count + hit
export const guardAfter = (n, guard) => hitLeft(n, guard, shots(n))

/* ---------- 단계 규칙 ---------- */

/**
 * rows: 길에 놓이는 줄 수 (문·적 무리), speed: 보통 모드 걷는 속도(초당), gap: 줄 사이 거리,
 * crowd·guard·three·trap: 적 무리·통·세 칸 문·함정 문이 나올 확률, slack: 대장 성 여유 (가장 잘 골랐을 때 남는 병사 비율)
 */
export function levelSpec(level) {
  const L = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level) || 1))
  const k = Math.min(L, 60) - 1
  const speed = 150 + 3 * Math.min(L - 1, 40)
  const gap = Math.max(360, 420 - 3 * (L - 1))
  // 한 판 길이(초): 20초에서 시작해 단계마다 4초씩, 1분 55초까지. 90초가 넘는 판부터 뒤쪽에 운 구간이 생긴다
  const sec = Math.min(115, 20 + 4 * (L - 1))
  return {
    level: L,
    rows: Math.max(5, Math.round((sec * speed - FIRST - gap) / gap)),
    speed,
    gap,
    crowd: L === 1 ? 0.25 : Math.min(0.4, 0.25 + 0.01 * L), // 중간 보스 (앞 중간 보스에서 세 줄 넘게 떨어져야 나온다)
    guard: L < 3 ? 0 : Math.min(0.45, 0.14 + 0.03 * (L - 3)),
    three: L < 6 ? 0 : Math.min(0.4, 0.1 + 0.03 * (L - 6)),
    trap: Math.min(0.5, 0.2 + 0.03 * k),
    easy: Math.max(0.12, 0.55 - 0.035 * k),
    slack: 0.08, // 가장 잘 골랐을 때도 이만큼은 남게 (대장 성 체력의 위쪽 한계)
    // 대장 성 체력: 열에 아홉 번 맞게 고르는 사람이 이 비율쯤 이기게 맞춘다 (1단계 65% → 12단계부터 30%)
    pass: Math.max(0.3, 0.65 - 0.032 * k),
    target: 20 + 6 * Math.min(L, 40), // 병사 수가 이 근처에 머물게 길을 낸다
  }
}

/** 걷는 속도 (초당). 전문가 모드는 더 빠르다 */
export const speedOf = (level, mode = 'normal') => levelSpec(level).speed * (mode === 'expert' ? EXPERT_SPEED : 1)

/* ---------- 셈 ---------- */

export function apply(op, v, n) {
  let m = n
  if (op === '+') m = n + v
  else if (op === '-') m = n - v // v 가 음수면 (쏘아서 뒤집힌 − 문) 는다
  else if (op === '×') m = n * v
  else if (op === '÷') m = Math.floor(n / v)
  return Math.min(MAX_N, m)
}

// 칸 하나를 지난 뒤 병사 수의 '기댓값' (길을 만들 때 가장 좋은 칸을 고르는 데 쓴다). 통 숫자는 그 칸에 줄곧 서 있었다고 친다
export function cellMean(n, cell) {
  let m = n
  if (cell.guard) m = guardAfter(n, cell.guard)
  if (m <= 0) return m
  if (cell.op === '?') return cell.picks.reduce((s, p) => s + Math.max(0, apply(p.op, p.v, m)), 0) / cell.picks.length
  const k = gateShots(m, cell)
  if (cell.lo !== undefined) return Math.min(MAX_N, apply(cell.op, (cell.lo + cell.hi) / 2 - k, m)) // 범위 칸은 + − 뿐이라 가운데 값이 기댓값
  return apply(cell.op, cell.v - k, m)
}

// − 칸 숫자에서 맞힌 만큼 뺀 셈. 0을 넘으면 + 로 뒤집힌다
export const netOf = (op, v, hit) => (op !== '-' || !hit ? { op, v } : v - hit >= 0 ? { op: '-', v: v - hit } : { op: '+', v: hit - v })

// 칸 하나를 실제로 지날 때 (운이 있으면 rand 로 정한다). hit: − 칸이 맞은 총알 수. { n, op, v } - op·v 는 실제로 걸린 셈
export function cellRoll(n, cell, rand, hit = 0) {
  if (cell.op === '?') {
    const p = cell.picks[Math.min(cell.picks.length - 1, Math.floor(rand() * cell.picks.length))]
    return { n: apply(p.op, p.v, n), op: p.op, v: p.v }
  }
  let v = cell.v
  if (cell.lo !== undefined) v = cell.lo + Math.min(cell.hi - cell.lo, Math.floor(rand() * (cell.hi - cell.lo + 1)))
  const net = netOf(cell.op, v, hit)
  return { n: apply(net.op, net.v, n), ...net }
}

// 중간 보스(속으로는 crowd): 다가가며 쏜 만큼 깎이고, 남은 숫자보다 병사가 많으면 그대로, 아니면 0
export const crowdAfter = (n, e) => (n > e - shots(n) ? n : 0)
// 대장 성: 다가가는 동안 쏜 만큼 깎이고, 남은 체력보다 병사가 많아야 이긴다
export const bossLeft = (n, hp) => n - Math.max(0, hp - bossShots(n))
const rollRange = (lo, hi, rand) => lo + Math.min(hi - lo, Math.floor(rand() * (hi - lo + 1)))

/* ---------- 길 만들기 ---------- */

const pick = (rng, list) => list[Math.floor(rng() * list.length)]
const between = (rng, a, b) => a + rng() * (b - a)

function goodCell(n, rng) {
  if (rng() < 0.45) return { op: '×', v: n < 8 && rng() < 0.5 ? 3 : 2 }
  return { op: '+', v: Math.max(2, Math.round(n * between(rng, 0.35, 0.95)) + 1 + Math.floor(rng() * 3)) }
}

// − 문은 그 칸에 서서 쏘면 shots(n) 만큼 깎이므로 숫자를 그만큼 크게 낸다. 가끔은 쏘면 + 로 뒤집히는 작은 − 문
function badCell(n, rng, lethal) {
  if (lethal) return { op: '-', v: shots(n) + n + 1 + Math.floor(rng() * Math.max(2, n * 0.5)) }
  if (n >= 6 && rng() < 0.4) return { op: '÷', v: n >= 14 && rng() < 0.4 ? 3 : 2 }
  if (rng() < 0.4 && shots(n) >= 2) return { op: '-', v: Math.max(1, Math.round(shots(n) * between(rng, 0.4, 0.85))) }
  return { op: '-', v: shots(n) + Math.max(1, Math.round(n * between(rng, 0.25, 0.6))) }
}

// 함정 문: 겉보기엔 큰 쪽이 손해인 짝
function trapPair(n, rng) {
  const r = rng()
  if (n < 24 && r < 0.4) return [{ op: '×', v: 2 }, { op: '+', v: n + 2 + Math.floor(rng() * Math.max(2, n * 0.4)) }] // +가 낫다
  if (r < 0.75) return [{ op: '+', v: Math.max(3, Math.round(n * between(rng, 0.55, 0.85))) }, { op: '×', v: 2 }] // ×2 가 낫다
  if (n >= 8) return [{ op: '-', v: shots(n) + Math.max(2, Math.ceil(n * between(rng, 0.55, 0.7))) }, { op: '÷', v: 2 }] // ÷2 가 낫다
  return [{ op: '+', v: n + 1 }, { op: '×', v: 2 }]
}

// 뒤집기 함정: − 문이 손해로 보이지만, 그 칸에 서서 쏘면 + 로 뒤집혀 옆 + 문보다 더 는다
function flipPair(n, rng) {
  const k = shots(n)
  const minus = { op: '-', v: Math.max(1, Math.round(k * between(rng, 0.2, 0.4))) }
  const plus = { op: '+', v: Math.max(1, k - minus.v - 1 - Math.floor(rng() * Math.max(1, k * 0.2))) }
  return [minus, plus]
}

// 둘 다 손해: 덜 잃는 쪽을 골라야 한다
function lesserPair(n, rng) {
  const half = Math.ceil(n / 2)
  const v = Math.max(1, Math.round(half * between(rng, 0.7, 1.3)))
  return [{ op: '-', v: shots(n) + (v === n - Math.floor(n / 2) ? v + 1 : v) }, { op: '÷', v: 2 }]
}

// 운 구간 칸: 숫자가 범위로만 보인다 (+·− 만). 가끔 '?' 문
function luckify(cell, n, rng) {
  if (cell.op === '+' || cell.op === '-') {
    const lo = Math.max(1, Math.round(cell.v * 0.6))
    const hi = Math.max(lo + 2, Math.round(cell.v * 1.4))
    return { op: cell.op, lo, hi, v: Math.round((lo + hi) / 2), ...(cell.guard ? { guard: cell.guard } : {}) }
  }
  return cell
}
function mystery(n, rng) {
  const k = Math.max(3, Math.round(n * between(rng, 0.4, 0.8)))
  return { op: '?', picks: [{ op: '×', v: 2 }, { op: '+', v: k }, { op: '-', v: k }, { op: '÷', v: 2 }] }
}

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

const bestOf = (n, cells) => {
  let k = 0
  let best = -Infinity
  cells.forEach((c, i) => {
    const m = cellMean(n, c)
    if (m > best) [k, best] = [i, m]
  })
  return { k, n: best }
}

// 칸에 보이는 글자 (통은 빼고). 양쪽에 똑같이 '×2' 가 보이면 고를 게 없다
export const cellLabel = (c) => (c.picks ? '?' : c.lo !== undefined ? `${c.op}${c.lo}~${c.hi}` : `${c.op}${c.v}`)

// 같은 글자로 보이는 칸이 있으면 뒤쪽 칸을 다른 셈으로 바꾼다
function unique(cells, n, rng) {
  const seen = new Set()
  for (let i = 0; i < cells.length; i++) {
    let c = cells[i]
    if (seen.has(cellLabel(c))) {
      const keep = c.guard ? { guard: c.guard } : {}
      if (c.picks) c = { ...goodCell(n, rng), ...keep }
      else if (c.op === '×') c = { op: '+', v: Math.max(2, Math.round(n * between(rng, 0.7, 1.1)) + 1), ...keep }
      else if (c.op === '÷') c = { op: '-', v: shots(n) + Math.max(1, Math.round(n * between(rng, 0.35, 0.6))), ...keep }
      if (c.op === '×' || c.op === '÷') c = { ...c, v: c.v + 1 }
      // 아직 겹치면 숫자를 하나씩 올린다
      while (seen.has(cellLabel(c))) c = c.lo !== undefined ? { ...c, lo: c.lo + 1, hi: c.hi + 1, v: c.v + 1 } : { ...c, v: c.v + 1 }
      cells[i] = c
    }
    seen.add(cellLabel(c))
  }
}

function gateRow(n, spec, rng, luck) {
  const L = spec.level
  const ratio = n / spec.target
  // 병사 수가 목표(target)보다 많이 불어나면 덜 잃는 쪽 고르기를, 모자라면 둘 다 좋은 문을 더 낸다
  const wEasy = ratio > 1.4 ? spec.easy * 0.3 : spec.easy
  const wTrap = ratio > 2.5 ? spec.trap * 0.4 : spec.trap
  const wLesser = ratio < 0.5 || n < 4 ? 0 : ratio > 2.5 ? 1.2 : ratio > 1.4 ? 0.5 : L < 3 ? 0.05 : 0.18
  const wGood = ratio < 0.6 ? 0.25 : ratio > 1.4 ? 0 : 0.05
  const wFlip = shots(n) >= 6 ? 0.12 : 0
  const sum = wEasy + wTrap + wLesser + wGood + wFlip
  let r = rng() * sum
  let cells
  if ((r -= wEasy) < 0) cells = [goodCell(n, rng), badCell(n, rng, L >= 4 && rng() < 0.15)]
  else if ((r -= wTrap) < 0) cells = trapPair(n, rng)
  else if ((r -= wFlip) < 0) cells = flipPair(n, rng)
  else if ((r -= wLesser) < 0) cells = lesserPair(n, rng)
  else cells = [goodCell(n, rng), goodCell(n, rng)]
  if (rng() < spec.three) cells.push(rng() < 0.5 ? goodCell(n, rng) : badCell(n, rng, rng() < 0.15))
  shuffle(cells, rng)
  // 통: 가장 좋은 칸 앞에 세워 '욕심내면 대가'를 치르게 한다
  if (rng() < spec.guard) {
    const { k } = bestOf(n, cells)
    cells[k] = { ...cells[k], guard: shots(n) + Math.ceil(n * between(rng, 0.15, 0.45)) + 1 }
  }
  if (luck) {
    cells = cells.map((c) => (rng() < 0.6 ? luckify(c, n, rng) : c))
    if (rng() < 0.15) cells[Math.floor(rng() * cells.length)] = mystery(n, rng)
  }
  // 같은 결과가 나오는 칸이 둘이면 하나를 조금 바꾼다 (고르는 맛이 없으니까)
  const means = cells.map((c) => cellMean(n, c))
  const top = Math.max(...means)
  if (means.filter((m) => m === top).length > 1) {
    const i = means.indexOf(top)
    if (cells[i].op === '+' && cells[i].lo === undefined) cells[i] = { ...cells[i], v: cells[i].v + 1 }
  }
  unique(cells, n, rng)
  return { kind: 'gate', cells }
}

// 줄들을 고른 칸대로 지나 본 대장 앞 병사 수 (지면 0). 통은 그 칸에 줄곧 서 있었다고 친다
function walkRows(rows, choose, rand) {
  let n = START
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    if (row.kind === 'crowd') n = crowdAfter(n, row.lo !== undefined ? rollRange(row.lo, row.hi, rand) : row.e)
    else {
      const cell = row.cells[choose(row, n, i)]
      if (cell.guard) n = guardAfter(n, cell.guard)
      if (n > 0) n = cellRoll(n, cell, rand, gateShots(n, cell)).n
    }
    if (n <= 0) return 0
  }
  return n
}

// 두 번째로 좋은 칸 (헷갈려서 고르기 쉬운 쪽)
// 두 번째로 좋은 칸 (헷갈려서 고르기 쉬운 쪽). 병사가 0이 되는 칸은 사람이 안 고르니 빼고, 그런 칸밖에 없으면 가장 좋은 칸
export function secondOf(n, cells) {
  const order = cells.map((c, i) => [cellMean(n, c), i]).sort((a, b) => b[0] - a[0])
  return order.length > 1 && order[1][0] > 0 ? order[1][1] : order[0][1]
}

// 중간 보스 숫자: 가장 잘 골라 온 병사 수의 몇 배로 남길지 (단계가 오를수록 1에 가깝게)
export const midRoomRange = (level) => {
  // 1~4단계는 그대로, 5단계부터는 천천히 좁혀 몇 번 덜 좋은 칸을 골라도 버티게 (20단계쯤 10% 여유에서 멈춘다)
  const hi = level <= 4 ? 0.69 + 0.03 * level : Math.min(0.9, 0.62 + 0.014 * level)
  return [hi - 0.03, hi]
}
const midRoom = (level, rng) => between(rng, ...midRoomRange(level))

// 보이는 숫자만으로 가장 좋아 보이는 칸 (통은 그 숫자만큼 빠진다고 본다, − 문을 쏴서 뒤집는 셈은 안 한다)
export function visibleBest(n, cells) {
  let k = 0
  let best = -Infinity
  cells.forEach((c, i) => {
    const m0 = c.guard ? n - c.guard : n
    const v = c.op === '?' ? cellMean(n, c) : m0 <= 0 ? m0 : apply(c.op, c.lo !== undefined ? (c.lo + c.hi) / 2 : c.v, m0)
    if (v > best) [k, best] = [i, v]
  })
  return k
}

function build(level, spec, rng) {
  const rows = []
  // 길은 '대체로 잘 고르는 사람'(nr: 열에 여섯 번 이상 가장 좋은 칸)의 병사 수에 맞춰 숫자를 낸다.
  // 가장 잘 골랐을 때(n)는 그보다 넉넉해지고, 자꾸 틀리면 적 무리를 못 버틴다
  let n = START
  let nr = START
  let nv = START // 보이는 숫자만 보고 고르는 사람 (− 문 뒤집기를 노리지 않는다)
  let d = FIRST
  let prevKind = 'gate'
  let prevGain = false
  let lastMid = -9
  const luckFrom = LUCK_SEC * spec.speed
  for (let i = 0; i < spec.rows; i++) {
    const luck = d >= luckFrom
    let row
    // 적 무리: 첫 줄은 빼고, 연달아 두지 않는다. 크게 불린 문 바로 뒤엔 더 자주
    // 중간 보스: 첫 두 줄은 빼고, 앞 중간 보스에서 세 줄 넘게 떨어뜨린다
    const crowdP = spec.crowd + (prevGain ? 0.1 : 0)
    // 4단계부터는 병사가 아직 적을 때(12명 미만) 중간 보스를 두지 않는다. 한 번 실수로 바로 끝나지 않게
    if (i > 1 && i - lastMid > 3 && n >= 3 && (level < 4 || Math.min(nv, nr) >= 12) && rng() < crowdP) {
      lastMid = i
      // 가장 잘 골라 온 병사 수(n)보다 적게 남게. 초반엔 여유를 크게(1단계 28~30%, 5단계 16~18%),
      // 10단계부터는 2~3%만 적어 한 번이라도 덜 좋은 칸을 고르면 대개 못 넘는다.
      // 운 구간은 문 숫자가 들쭉날쭉해 가장 잘 골라도 n 이 흔들리므로 15~20% 적게
      // 기준은 보이는 숫자만 보고 잘 고른 병사 수(nv). − 문을 쏴서 뒤집을 줄 알면 그만큼 더 넉넉하다
      const f = luck ? between(rng, 0.8, 0.85) : midRoom(level, rng)
      // 4단계부터는 열에 서너 번 덜 좋은 칸을 고르는 사람(nr)도 기준에 넣어, 몇 번 실수해도 버티게
      const ref = Math.max(3, level >= 4 ? Math.min(n, nv, nr) : Math.min(n, nv))
      // 4단계부터는 병사가 적을 때도 적어도 3명은 남는 여유를 둔다
      const e = shots(ref) + Math.max(1, Math.min(ref - (level >= 4 ? 3 : 1), Math.ceil(ref * f)))
      // 운 구간은 숫자를 폭으로만 보여 주고, 처음 맞을 때 그 안에서 정한다
      row = luck ? { kind: 'crowd', lo: Math.max(1, Math.round(e * 0.92)), hi: Math.max(2, Math.round(e * 1.08)) } : { kind: 'crowd', e }
      prevGain = false
    } else {
      row = gateRow(n, spec, rng, luck)
      const b = bestOf(nr, row.cells)
      prevGain = b.n > nr * 1.6
      const second = cellMean(nr, row.cells[secondOf(nr, row.cells)])
      nr = Math.floor(second > 0 ? 0.65 * b.n + 0.35 * second : b.n)
      n = Math.floor(bestOf(n, row.cells).n)
      const v = Math.floor(cellMean(nv, row.cells[visibleBest(nv, row.cells)]))
      nv = v > 0 ? v : Math.floor(bestOf(nv, row.cells).n)
    }
    if (n <= 0 || nr <= 0 || n >= MAX_N) return null
    n = Math.min(n, MAX_N)
    nr = Math.min(nr, MAX_N)
    row.d = d
    row.luck = luck
    rows.push(row)
    prevKind = row.kind
    d += spec.gap
  }
  if (n < 3) return null
  const bossD = rows[rows.length - 1].d + Math.max(spec.gap, BOSS_RANGE + 60)
  const luck = bossD >= luckFrom
  // 대장 성 체력: 열에 아홉 번은 가장 좋은 칸, 한 번은 두 번째 칸을 고르는 사람을 여러 번 걸려 보고,
  // 대장 앞 병사 수의 (1 - pass) 분위로 정한다. 가장 잘 골랐을 때는 늘 slack 만큼 남게 그 위로는 안 올린다
  const sim = mulberry32(seedOf(level, 999))
  const ends = []
  for (let k = 0; k < 240; k++) ends.push(walkRows(rows, (row, m) => (sim() < 0.9 ? bestOf(m, row.cells).k : secondOf(m, row.cells)), sim))
  // 중간 보스를 못 넘은 사람(0)은 빼고, 대장 성까지 온 사람들로 정한다
  const alive = ends.filter((e) => e > 0).sort((a, b) => a - b)
  const cap = Math.max(1, Math.ceil(n * (1 - spec.slack)))
  const at = alive.length >= 24 ? alive[Math.min(alive.length - 1, Math.floor(alive.length * (1 - spec.pass)))] : cap
  // 보이는 숫자만 보고 잘 고른 사람도 단계에 맞는 여유를 두고 넘게 (중간 보스와 같은 비율)
  const capV = Math.max(2, Math.floor((level >= 4 ? Math.min(n, nv, nr) : Math.min(n, nv)) * midRoomRange(level)[0]))
  const need = Math.max(2, Math.min(cap, capV, at + 1))
  let hp = need - 1 + bossShots(need - 1)
  // 늘 왼쪽만, 늘 오른쪽만 골라도 깨지는 길은 버린다
  for (const side of [0, 1]) {
    let wins = 0
    for (let k = 0; k < 20; k++) {
      const end = walkRows(rows, (row) => (side ? row.cells.length - 1 : 0), sim)
      if (end > 0 && bossLeft(end, hp) > 0) wins++
    }
    if (wins > 1) return null
  }
  const boss = { kind: 'boss', d: bossD, hp, luck }
  // 운 구간이면 체력이 이 폭 안에서 정해진다 (화면에 폭을 보여 준다)
  if (luck) Object.assign(boss, { lo: Math.max(1, Math.round(hp * 0.85)), hi: Math.round(hp * 1.15) })
  return { level, rows, boss, best: n, length: bossD }
}

const boards = new Map()

/** 단계의 길 (같은 단계는 늘 같다). { level, rows, boss, best(가장 잘 골랐을 때 대장 앞 병사 기댓값), length } */
export function generate(level) {
  const L = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level) || 1))
  if (boards.has(L)) return boards.get(L)
  const spec = levelSpec(L)
  let board = null
  for (let attempt = 0; attempt < 200 && !board; attempt++) board = build(L, spec, mulberry32(seedOf(L, attempt)))
  if (!board) throw new Error(`march: ${L}단계 길을 못 만들었다`)
  if (boards.size > 30) boards.delete(boards.keys().next().value)
  boards.set(L, board)
  return board
}

/** 다음 단계 길을 미리 만들어 둔다 (쉬는 틈에) */
export function prepare(level) {
  if (level >= 1 && level <= MAX_LEVEL) generate(level)
}

/* ---------- 놀이 ---------- */

const clone = (o) => JSON.parse(JSON.stringify(o))
const clampX = (x) => Math.max(X_MIN, Math.min(X_MAX, x))

/** 새 판. mode: 'normal' | 'expert', rand: 운 구간에 쓸 난수 (0~1) */
export function createGame(level, mode = 'normal', rand = Math.random) {
  const board = generate(level)
  const rows = clone(board.rows).map((r) => (r.kind === 'gate' ? { ...r, stage: r.cells.some((c) => c.guard) ? 0 : 1, cells: r.cells.map((c) => ({ ...c, walk: 0, gw: 0 })) } : { ...r, walk: 0 }))
  return {
    level: board.level,
    mode,
    rand,
    n: START,
    x: W / 2,
    d: 0,
    t: 0,
    speed: speedOf(board.level, mode),
    rows,
    boss: { ...clone(board.boss), walk: 0 },
    length: board.length,
    i: 0, // 다음에 만날 줄
    won: false,
    over: false,
    why: '',
    peak: START, // 가장 많았던 병사 수
  }
}

/** 같은 단계 처음부터 */
export const restart = (g) => createGame(g.level, g.mode, g.rand)

/** 줄의 칸 (부대 한가운데 x 로) */
export function cellAt(row, x) {
  const k = Math.floor(((x - ROAD_L) / (ROAD_R - ROAD_L)) * row.cells.length)
  return Math.max(0, Math.min(row.cells.length - 1, k))
}
export const cellCenter = (row, k) => ROAD_L + ((k + 0.5) / row.cells.length) * (ROAD_R - ROAD_L)

/** 지금 쏘고 있는 것 (다음 줄 또는 대장 성) */
export const current = (g) => (g.i < g.rows.length ? g.rows[g.i] : g.boss)

// 적 무리·대장 성의 수는 운 구간이면 처음 맞을 때 정한다
function settle(g, o) {
  if (o.kind === 'crowd' && o.e === undefined) o.e = rollRange(o.lo, o.hi, g.rand)
  if (o.kind === 'boss' && o.lo !== undefined && o.real === undefined) o.real = rollRange(o.lo, o.hi, g.rand)
}
export const bossHp = (b) => (b.real ?? b.hp)

/** 지금까지 맞힌 수 (통·적 무리는 수를 넘겨 맞힐 수 있다: 넘친 만큼 + 가 된다) */
export function killed(g, o, cell) {
  if (o.kind === 'gate') return cell?.guard ? Math.floor(rate(g.n) * cell.walk + 1e-9) : 0
  if (o.kind === 'crowd') return o.e === undefined ? 0 : Math.floor(rate(g.n) * o.walk + 1e-9)
  return Math.min(bossHp(o), Math.floor(rate(g.n) * o.walk + 1e-9))
}
/** − 칸이 지금까지 맞은 수 */
export const gateHit = (g, cell) => (cell.op === '-' ? Math.floor(rate(g.n) * cell.gw + 1e-9) : 0)

// [a, b] 구간 중 o 를 쏘는 구간에 든 길이를 쌓는다
function shoot(g, o, a, b) {
  const overlap = (lo, hi) => Math.max(0, Math.min(b, hi) - Math.max(a, lo))
  if (o.kind === 'gate') {
    const cell = o.cells[cellAt(o, g.x)]
    if (cell.guard && !cell.passed) {
      // 통이 먼저 맞는다. 통 줄을 지난 뒤 비껴 들어간 칸이면 남은 거리도 통이 맞는다
      cell.walk += overlap(o.d - GUARD_AHEAD - RANGE, o.d - GUARD_AHEAD)
      if (o.stage !== 0) cell.walk += overlap(o.d - GUARD_AHEAD, o.d)
    } else if (cell.op === '-') cell.gw += overlap(cell.guard ? o.d - GUARD_AHEAD : o.d - RANGE, o.d)
  } else {
    const len = overlap(o.d - (o.kind === 'boss' ? BOSS_RANGE : RANGE), o.d)
    if (len > 0) {
      settle(g, o)
      o.walk += len
    }
  }
}

// o 에서 다음에 일이 생기는 거리
const nextMark = (o) => (o.kind === 'gate' && o.stage === 0 ? o.d - GUARD_AHEAD : o.d)

function lose(g, why, ev) {
  g.over = true
  g.why = why
  g.n = Math.max(0, g.n)
  ev.push({ kind: 'over', why })
}

// 통에 닿았을 때: 덜 부순 만큼 병사가 준다
function hitGuard(g, o, k, ev) {
  const cell = o.cells[k]
  const loss = cell.guard - killed(g, o, cell)
  const before = g.n
  cell.left = loss
  cell.passed = true
  g.n -= loss
  if (loss > 0) {
    ev.push({ kind: 'guard', row: g.i, cell: k, loss, before })
    if (g.n <= 0) lose(g, 'guard', ev)
  } else ev.push({ kind: 'break', row: g.i, cell: k, gain: -loss })
  g.peak = Math.max(g.peak, g.n)
}

// o 의 표시 지점에 닿았을 때
function arrive(g, o, ev) {
  if (o.kind === 'gate' && o.stage === 0) {
    o.stage = 1
    const k = cellAt(o, g.x)
    const cell = o.cells[k]
    if (cell.guard) return hitGuard(g, o, k, ev)
    return
  }
  if (o.kind === 'gate') {
    const k = cellAt(o, g.x)
    // 통 줄을 지난 뒤 옆으로 비껴 들어가도 그 칸의 통은 맞는다
    if (o.cells[k].guard && !o.cells[k].passed) {
      hitGuard(g, o, k, ev)
      if (g.over) return
    }
    const before = g.n
    const res = cellRoll(g.n, o.cells[k], g.rand, gateHit(g, o.cells[k]))
    g.n = res.n
    o.took = k
    o.got = { op: res.op, v: res.v }
    o.done = true
    g.i += 1
    ev.push({ kind: 'gate', row: g.i - 1, cell: k, before, after: g.n, op: res.op, v: res.v })
    if (g.n <= 0) return lose(g, 'gate', ev)
  } else if (o.kind === 'crowd') {
    settle(g, o)
    // 중간 보스: 남은 숫자보다 많으면 하나도 안 잃고 이긴다. 같거나 적으면 진다
    const left = Math.max(0, o.e - killed(g, o))
    const before = g.n
    o.left = left
    o.mine = before
    o.done = true
    g.i += 1
    const won = before > left
    ev.push({ kind: 'crowd', row: g.i - 1, won, left, before })
    if (!won) {
      g.n = 0
      return lose(g, 'crowd', ev)
    }
  } else {
    settle(g, o)
    const left = bossHp(o) - killed(g, o)
    o.left = Math.max(0, left)
    o.mine = g.n
    o.done = true
    g.n -= Math.max(0, left)
    if (g.n <= 0) return lose(g, 'boss', ev)
    g.won = true
    ev.push({ kind: 'won', left: g.n })
  }
  g.peak = Math.max(g.peak, g.n)
}

/**
 * 시간 dt(초)만큼 걷는다. target: 손가락·자판이 가리키는 부대 자리 x.
 * 돌려주는 것: 이번에 생긴 일 [{ kind: 'gate'|'guard'|'break'|'crowd'|'won'|'over', … }]
 */
export function step(g, dt, target) {
  const ev = []
  if (g.won || g.over || dt <= 0) return ev
  const mx = LAT_SPEED * dt
  g.x += Math.max(-mx, Math.min(mx, clampX(target) - g.x))
  let p = g.d
  const end = g.d + g.speed * dt
  g.t += dt
  while (!g.won && !g.over) {
    const o = current(g)
    const mark = nextMark(o)
    const q = Math.min(end, mark)
    shoot(g, o, p, q)
    p = q
    if (mark > end) break
    arrive(g, o, ev)
  }
  g.d = end
  return ev
}

/* ---------- 고르기만으로 셈해 보기 (테스트·힌트용) ---------- */

/**
 * 판을 걷지 않고 줄마다 고른 칸만으로 끝까지 셈한다. choose(row, n, i) → 칸 번호. 통은 그 칸에 줄곧 서 있었다고 친다.
 * { won, n, at(진 줄, 끝까지 가면 -1), why }
 */
export function playChoices(level, choose, rand = Math.random) {
  const board = generate(level)
  let n = START
  for (let i = 0; i < board.rows.length; i++) {
    const row = board.rows[i]
    if (row.kind === 'crowd') {
      const e = row.lo !== undefined ? rollRange(row.lo, row.hi, rand) : row.e
      n = crowdAfter(n, e)
      if (n <= 0) return { won: false, n: 0, at: i, why: 'crowd' }
      continue
    }
    const cell = row.cells[choose(row, n, i)]
    if (cell.guard) {
      n = guardAfter(n, cell.guard)
      if (n <= 0) return { won: false, n: 0, at: i, why: 'guard' }
    }
    n = cellRoll(n, cell, rand, gateShots(n, cell)).n
    if (n <= 0) return { won: false, n: 0, at: i, why: 'gate' }
  }
  const b = board.boss
  const hp = b.lo !== undefined ? rollRange(b.lo, b.hi, rand) : b.hp
  const left = bossLeft(n, hp)
  return left > 0 ? { won: true, n: left, at: -1, why: '' } : { won: false, n: 0, at: board.rows.length, why: 'boss' }
}

/** 지금 병사 수에서 기댓값이 가장 큰 칸 */
export const bestCell = (row, n) => bestOf(n, row.cells).k

/* ---------- 90초 모드 점수 ---------- */

// 90초 러시: 1단계부터 전체 90초 동안 단계를 연속 진행한다. 통과하면 바로 다음 단계,
// 전멸하면 같은 단계를 처음부터 다시 간다 (시계는 계속 간다). 길·난이도는 연습과 같다.
// 점수: 도달 단계×1,000 + 지금 단계 길 진행(최대 500) + 병사 수 로그 스케일
//       + 중간 보스 처치 200/회 + 성 함락 500/회 − 전멸 300/회 (뒤 셋은 banked 에 쌓는다)
// 병사 수는 단계마다 출렁여서 로그로 눌러, 단계 진행이 점수의 중심이 되게 한다
export const SCORE90 = { level: 1000, progress: 500, midBoss: 200, castle: 500, wipe: 300 }

/** 90초 점수. progress: 지금 단계 길을 걸은 비율 0~1, banked: 보스·성·전멸로 쌓인 점수 */
export function score90({ level, progress = 0, soldiers = 0, banked = 0 }) {
  const p = Math.max(0, Math.min(1, progress))
  const squad = Math.round(100 * Math.log10(Math.max(0, soldiers) + 1))
  return Math.max(0, level * SCORE90.level + Math.floor(p * SCORE90.progress) + squad + banked)
}
