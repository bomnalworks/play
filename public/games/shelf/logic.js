// 봄날 선반 정리 - 규칙만. DOM 이 없다 (테스트가 화면 없이 이 파일만 불러 돌린다)
//
// 선반마다 앞줄에 세 칸(SLOTS)이 있고, 그 뒤에 물건 줄이 몇 겹 더 놓여 있을 수 있다.
// 앞줄의 물건 하나를 다른 선반 앞줄의 빈 칸으로 옮긴다. 한 선반 앞줄이 같은 물건 셋이 되면 셋이 사라진다.
// 앞줄이 다 비면 뒤에 있던 줄이 앞으로 나온다. 모든 선반이 비면 통과.
//
// 선반 하나는 { front: [칸 셋], back: [[칸 셋]…] } - 칸은 물건 번호(0 부터) 또는 -1(빈 칸). back[0] 이 바로 뒷줄.
// 단계마다 판은 정해져 있다 - 같은 단계는 누구에게나 같은 판이다 (단계 번호로 난수를 시작한다).
// 판을 낼 때 풀이(solve)를 직접 찾아 보고, 풀리는 판만 낸다.

export const SLOTS = 3 // 앞줄 칸 수 = 사라지는 데 필요한 같은 물건 수
export const KINDS = 12 // 물건 가짓수 (화면이 그리는 그림 수)
export const MAX_SHELVES = 9
export const HIDE_FROM = 20 // 이 단계부터 짝수 단계는 가린 판(뒷줄이 안 보인다), HIDE_ALL 부터는 모든 단계
export const HIDE_ALL = 40
export const MAX_LEVEL = 9999
export const SOLVE_LIMIT = 15000 // 풀이를 찾을 때 볼 판 수 상한 - 넘으면 못 찾은 것으로 본다
export const KEEP_HISTORY = 12 // 되돌리기용으로 남겨 두는 판 수 (되돌리기 횟수보다 넉넉히)

// 전문가 모드 시간 제한: 묶음(같은 물건 셋) 하나에 TIME_PER_SET 초에서 시작해 단계마다 TIME_DROP 만큼 줄고 MIN_TIME_PER_SET 에서 멈춘다.
// 가린 판은 HIDDEN_TIME 배. 묶음 하나를 치울 때마다 한 묶음 몫의 TIME_BONUS 만큼 더 받는다.
export const TIME_PER_SET = 10
export const TIME_DROP = 0.02
export const MIN_TIME_PER_SET = 4.5
export const HIDDEN_TIME = 1.3
export const TIME_BONUS = 0.2

/**
 * 단계별 규칙. 1단계 선반 4개·물건 3가지에서 시작해 단계가 오를수록 선반·가짓수·묶음·뒷줄이 는다.
 * 그 뒤로는 계단식: 20단계부터 짝수 단계는 가린 판, 30단계부터 되돌리기·힌트가 줄고, 40단계부터는 모두 가린 판,
 * 45 더 엉킨 판 · 50 선반 더하기 없음 · 60 되돌리기 1번 · 70 힌트 없음과 더 엉킨 판.
 */
export function levelSpec(level) {
  const n = Math.min(MAX_LEVEL, Math.max(1, Math.floor(level)))
  const shelves = n <= 2 ? 4 : Math.min(MAX_SHELVES, 4 + Math.floor((n - 1) / 3))
  const kinds = Math.min(KINDS, 3 + Math.floor(n / 2))
  const sets = Math.min(kinds + Math.max(0, Math.floor((n - 5) / 2)), 27) // 같은 물건이 두세 묶음씩 나오기도 한다
  const empties = n === 1 ? 3 : n <= 5 ? 4 : n <= 15 ? 3 : 2 // 처음 앞줄에 비워 두는 칸
  return {
    level: n,
    shelves,
    kinds,
    sets,
    empties,
    hidden: n >= HIDE_ALL || (n >= HIDE_FROM && n % 2 === 0),
    undos: n >= 60 ? 1 : n >= 30 ? 3 : 5, // 되돌리기 횟수
    hints: n >= 70 ? 0 : n >= 30 ? 1 : 2,
    extra: n >= 50 ? 0 : 1, // 빈 선반을 하나 더 놓을 수 있는 횟수
    scramble: n <= 3 ? 1 : n >= 70 ? 5 : n >= 45 ? 4 : 2 + Math.floor(n / 15), // 묶음 하나를 되감을 때마다 섞는 걸음 수
    tries: 8,
    seed: (Math.imul(n, 2246822519) ^ 0x51ed270b) >>> 0,
  }
}

// 같은 seed 면 어느 브라우저에서나 같은 순서로 나오는 난수 (mulberry32)
function makeRand(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ---------- 선반 보기 ---------- */

const EMPTY = -1
const filled = (row) => row.filter((c) => c !== EMPTY).length
const emptyRow = () => new Array(SLOTS).fill(EMPTY)
const copyShelf = (s) => ({ front: s.front.slice(), back: s.back.map((r) => r.slice()) })
export const copyShelves = (shelves) => shelves.map(copyShelf)

/** 앞줄이 같은 물건 셋인가 */
const isSet = (row) => row[0] !== EMPTY && row.every((c) => c === row[0])
/** 선반이 다 비었나 (앞줄·뒷줄 모두) */
const shelfEmpty = (s) => filled(s.front) === 0 && s.back.length === 0
/** 모든 선반이 비었다 */
export const isCleared = (shelves) => shelves.every(shelfEmpty)
/** 남은 물건 수 */
export const itemsLeft = (shelves) => shelves.reduce((n, s) => n + filled(s.front) + s.back.reduce((m, r) => m + filled(r), 0), 0)

// 앞줄이 셋이면 치우고, 앞줄이 비면 뒷줄을 당긴다 (당긴 줄이 또 셋이면 또 치운다). 치운 물건 번호들을 돌려준다
function settle(s) {
  const cleared = []
  for (;;) {
    if (isSet(s.front)) {
      cleared.push(s.front[0])
      s.front = emptyRow()
      continue
    }
    if (filled(s.front) === 0 && s.back.length) {
      s.front = s.back.shift()
      continue
    }
    return cleared
  }
}

/** from 선반 칸의 물건을 to 선반으로 옮길 수 있나 */
export function canMove(shelves, from, slot, to) {
  if (from === to) return false
  const a = shelves[from]
  const b = shelves[to]
  if (!a || !b || a.front[slot] === undefined || a.front[slot] === EMPTY) return false
  return b.front.includes(EMPTY)
}

// 옮기기 (판만 바꾼다). toSlot 이 빈 칸이 아니면 to 선반 앞줄의 첫 빈 칸으로. 결과: { item, toSlot, cleared }
function apply(shelves, from, slot, to, toSlot) {
  const a = shelves[from]
  const b = shelves[to]
  const item = a.front[slot]
  if (toSlot === undefined || b.front[toSlot] !== EMPTY) toSlot = b.front.indexOf(EMPTY)
  a.front[slot] = EMPTY
  b.front[toSlot] = item
  const cleared = settle(b).length > 0
  settle(a)
  return { item, toSlot, cleared }
}

/* ---------- 풀이 찾기 ---------- */

// 같은 판이면 선반 순서·칸 순서만 다른 것도 같은 판으로 본다
const rowKey = (row) => row.filter((c) => c !== EMPTY).sort((x, y) => x - y).join('.')
const shelfKey = (s) => [rowKey(s.front), ...s.back.map(rowKey)].join('/')
const keyOf = (shelves) => shelves.map(shelfKey).sort().join('|')

const countIn = (row, item) => row.reduce((n, c) => n + (c === item), 0)

// 지금 판에서 해 볼 만한 옮김을 좋아 보이는 순서로. 뻔히 쓸모없는 것(같은 물건 여럿 중 두 번째, 빈 선반 여럿 중 두 번째)은 뺀다
function candidates(shelves) {
  const list = []
  for (let f = 0; f < shelves.length; f++) {
    const a = shelves[f]
    const seenItems = new Set()
    for (let k = 0; k < SLOTS; k++) {
      const item = a.front[k]
      if (item === EMPTY || seenItems.has(item)) continue
      seenItems.add(item)
      const mine = countIn(a.front, item)
      const leaves = filled(a.front) === 1 // 옮기면 이 선반 앞줄이 빈다
      let triedBare = false
      for (let t = 0; t < shelves.length; t++) {
        if (t === f) continue
        const b = shelves[t]
        const room = SLOTS - filled(b.front)
        if (!room) continue
        const theirs = countIn(b.front, item)
        let score
        if (theirs === SLOTS - 1) score = 20 // 셋이 되어 사라진다
        else if (theirs > 0) score = mine > 1 ? 2 : 8 + theirs // 같은 물건 옆으로 (내 쪽 짝을 깨면 덜)
        else if (room === SLOTS) {
          if (b.back.length === 0) {
            // 아무것도 없는 선반: 하나만 해 본다
            if (triedBare) continue
            triedBare = true
          }
          score = mine > 1 ? 0 : 3
        } else score = mine > 1 ? -2 : 1 // 다른 물건 옆 빈 칸
        if (leaves && a.back.length) score += 4 // 뒷줄을 당긴다
        list.push([score, f, k, t])
      }
    }
  }
  list.sort((x, y) => y[0] - x[0] || x[1] - y[1] || x[2] - y[2] || x[3] - y[3])
  return list
}

// 남은 일의 어림값: 남은 물건 수 + 앞줄에 섞여 있는 가짓수 (작을수록 끝에 가깝다)
function estimate(shelves) {
  let h = 0
  for (const s of shelves) {
    const kinds = new Set(s.front.filter((c) => c !== EMPTY)).size
    h += filled(s.front) + s.back.reduce((m, r) => m + filled(r), 0)
    if (kinds > 1) h += (kinds - 1) * 2
  }
  return h
}

// 작은 값부터 꺼내는 더미 (우선순위 큐)
class Heap {
  constructor() {
    this.a = []
  }
  get size() {
    return this.a.length
  }
  push(p, v) {
    const a = this.a
    a.push([p, v])
    let i = a.length - 1
    while (i > 0) {
      const j = (i - 1) >> 1
      if (a[j][0] <= a[i][0]) break
      ;[a[i], a[j]] = [a[j], a[i]]
      i = j
    }
  }
  pop() {
    const a = this.a
    const top = a[0]
    const last = a.pop()
    if (a.length) {
      a[0] = last
      let i = 0
      for (;;) {
        const l = i * 2 + 1
        const r = l + 1
        let m = i
        if (l < a.length && a[l][0] < a[m][0]) m = l
        if (r < a.length && a[r][0] < a[m][0]) m = r
        if (m === i) break
        ;[a[i], a[m]] = [a[m], a[i]]
        i = m
      }
    }
    return top[1]
  }
}

/**
 * 판을 끝까지 푸는 옮김 순서를 찾는다 (끝에 가까워 보이는 판부터 먼저 본다). 가장 짧은 풀이는 아니어도 대개 짧다.
 * 결과: { ok: true, moves: [[from, slot, to]…], visited } · 풀 수 없으면 { ok: false, visited } · 상한을 넘으면 { ok: false, aborted: true, visited }
 */
export function solve(start, limit = SOLVE_LIMIT) {
  if (isCleared(start)) return { ok: true, moves: [], visited: 0 }
  const seen = new Set([keyOf(start)])
  const heap = new Heap()
  heap.push(estimate(start), { shelves: start, depth: 0, move: null, prev: null })
  let visited = 1
  while (heap.size) {
    const node = heap.pop()
    for (const [, f, k, t] of candidates(node.shelves)) {
      const next = copyShelves(node.shelves)
      apply(next, f, k, t)
      const key = keyOf(next)
      if (seen.has(key)) continue
      seen.add(key)
      const child = { shelves: next, depth: node.depth + 1, move: [f, k, t], prev: node }
      if (isCleared(next)) {
        const moves = []
        for (let n = child; n.prev; n = n.prev) moves.push(n.move)
        return { ok: true, moves: moves.reverse(), visited }
      }
      if (++visited > limit) return { ok: false, aborted: true, visited }
      heap.push(estimate(next) * 2 + child.depth, child)
    }
  }
  return { ok: false, visited }
}

/* ---------- 판 만들기 ---------- */
//
// 다 치운 판에서 거꾸로 거슬러 올라가며 판을 만든다. 그래서 낸 판은 언제나 풀리고, 거슬러 온 길을 뒤집으면 풀이가 된다.
// 거꾸로 한 걸음은 둘 중 하나다:
//   치우기 되감기: 어떤 선반 앞줄을 뒤로 밀어 넣고, 그 앞줄에 같은 물건 둘 + 빈 칸, 다른 선반 빈 칸에 같은 물건 하나
//   옮기기 되감기: 앞줄 물건 하나를 다른 선반 앞줄 빈 칸으로
// 어느 걸음이든 앞줄이 셋 다 같은 물건이 되면 안 되고, 앞줄이 비었는데 뒷줄이 남는 꼴이 되면 안 된다.

const shuffle = (list, rand) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
const pick = (list, rand) => list[Math.floor(rand() * list.length)]
const emptySlots = (shelves) => shelves.reduce((n, s) => n + SLOTS - filled(s.front), 0)

// 옮기기 되감기 하나. 할 수 있으면 [from, slot, to, toSlot] (앞으로 볼 때의 옮김), 못 하면 null
function backMove(shelves, rand, blocked) {
  const choices = []
  for (let t = 0; t < shelves.length; t++) {
    const T = shelves[t]
    const count = filled(T.front)
    if (!count || (count === 1 && T.back.length)) continue
    for (let k = 0; k < SLOTS; k++) {
      const item = T.front[k]
      if (item === EMPTY) continue
      for (let f = 0; f < shelves.length; f++) {
        if (f === t || blocked?.(f, t)) continue
        const S = shelves[f]
        if (!S.front.includes(EMPTY)) continue
        if (countIn(S.front, item) === SLOTS - 1) continue // 셋이 되어 버린다
        S.front.forEach((c, j) => c === EMPTY && choices.push([t, k, f, j]))
      }
    }
  }
  if (!choices.length) return null
  const [t, k, f, j] = pick(choices, rand)
  const item = shelves[t].front[k]
  shelves[t].front[k] = EMPTY
  shelves[f].front[j] = item
  return [f, j, t, k]
}

// 치우기 되감기 하나 (item 을 셋). bare: 빈 선반에 놓을지. 할 수 있으면 [from, slot, to, toSlot], 못 하면 null
function backClear(shelves, item, rand, bare) {
  const targets = []
  shelves.forEach((s, t) => {
    const empty = filled(s.front) === 0
    if (bare ? empty : !empty) targets.push(t)
  })
  if (!targets.length) return null
  // 뒷줄이 적은 선반을 고르기 쉽게
  const least = Math.min(...targets.map((t) => shelves[t].back.length))
  const fair = targets.filter((t) => shelves[t].back.length <= least + 1)
  for (const t of shuffle(fair.slice(), rand)) {
    const others = []
    shelves.forEach((s, f) => {
      if (f === t) return
      if (countIn(s.front, item) === SLOTS - 1) return
      s.front.forEach((c, j) => c === EMPTY && others.push([f, j]))
    })
    if (!others.length) continue
    const T = shelves[t]
    if (filled(T.front)) T.back.unshift(T.front)
    const gap = Math.floor(rand() * SLOTS)
    T.front = new Array(SLOTS).fill(item)
    T.front[gap] = EMPTY
    const [f, j] = pick(others, rand)
    shelves[f].front[j] = item
    return [f, j, t, gap]
  }
  return null
}

// 한 판 만들기. 결과: { shelves, plan: [[from, slot, to, toSlot]…] } 또는 바라는 꼴이 안 나오면 null
function build(spec, rand) {
  const shelves = Array.from({ length: spec.shelves }, () => ({ front: emptyRow(), back: [] }))
  const order = []
  for (let s = 0; s < spec.sets; s++) order.push(s % spec.kinds)
  shuffle(order, rand)
  const back = [] // 거꾸로 걸은 길 (앞으로 볼 때의 옮김)
  for (let i = 0; i < order.length; i++) {
    // 앞줄 빈 칸이 바라는 수보다 넉넉하면 빈 선반부터 채운다
    const roomy = emptySlots(shelves) - 3 >= spec.empties
    const step = backClear(shelves, order[i], rand, roomy) ?? backClear(shelves, order[i], rand, !roomy)
    if (!step) return null
    back.push(step)
    // 방금 치우기를 되감은 선반에서 바로 꺼내면 너무 뻔해지니, 섞는 걸음은 다른 선반 사이에서 먼저
    for (let m = 0; m < spec.scramble; m++) {
      const mv = backMove(shelves, rand)
      if (mv) back.push(mv)
    }
  }
  if (shelves.some((s) => !filled(s.front) && s.back.length)) return null
  return { shelves, plan: back.reverse() }
}

const cache = new Map() // 단계 → 판 (최근 몇 개만)
const CACHE_SIZE = 3

// 판이 바라는 꼴에 얼마나 가까운가 (작을수록 좋다): 앞줄 빈 칸 수가 맞고, 처음 한 수에 바로 치워지는 곳이 적을수록
function badness(spec, shelves) {
  let quick = 0
  const pairs = new Set()
  shelves.forEach((s) => {
    for (let c = 0; c < spec.kinds; c++) if (countIn(s.front, c) === SLOTS - 1 && s.front.includes(EMPTY)) pairs.add(c)
  })
  shelves.forEach((s) => s.front.forEach((c) => c !== EMPTY && pairs.has(c) && quick++))
  const gap = emptySlots(shelves) - spec.empties
  return (gap < 0 ? -gap * 30 : gap * 10) + quick
}

/** 단계 번호로 판을 만든다. 같은 단계는 언제나 같은 판. 결과: { level, shelves, plan: 처음부터 끝까지의 풀이 [[선반, 물건, 선반]…], steps } */
export function generate(level) {
  const spec = levelSpec(level)
  const hit = cache.get(spec.level)
  if (hit) return { ...hit, shelves: copyShelves(hit.shelves), plan: hit.plan.map((m) => m.slice()) }
  const rand = makeRand(spec.seed)
  let best = null
  for (let k = 0; k < spec.tries * 3 && (k < spec.tries || !best); k++) {
    const made = build(spec, rand)
    if (!made) continue
    const score = badness(spec, made.shelves)
    if (!best || score < best.score) best = { ...made, score }
  }
  // 풀이를 [선반, 물건, 선반] 꼴로 바꿔 둔다 - 앞줄 안의 자리는 놀이에 상관없어서, 칸이 달라도 같은 풀이를 따라갈 수 있다
  const sim = copyShelves(best.shelves)
  const plan = best.plan.map(([f, j, t, k]) => {
    const item = sim[f].front[j]
    apply(sim, f, j, t, k)
    return [f, item, t]
  })
  const board = { level: spec.level, shelves: best.shelves, plan, steps: plan.length }
  cache.set(spec.level, board)
  while (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value)
  return { ...board, shelves: copyShelves(board.shelves), plan: board.plan.map((m) => m.slice()) }
}

/** 다음 단계 판을 미리 만들어 둔다 (화면이 쉴 때) */
export function prepare(level) {
  generate(level)
}

/* ---------- 한 판 ---------- */

export function createGame(level) {
  const spec = levelSpec(level)
  const board = generate(spec.level)
  const game = gameOf(spec, board.shelves)
  game.plan = { key: planKey(board.shelves), moves: board.plan } // 처음 판의 풀이는 이미 안다
  return game
}

// 단계 규칙과 선반으로 처음 상태의 판을 만든다 (판을 새로 만들지는 않는다 - restore 가 저장된 선반으로도 쓴다)
function gameOf(spec, shelves) {
  return {
    level: spec.level,
    kinds: spec.kinds,
    sets: spec.sets,
    shelves,
    hidden: spec.hidden, // 뒷줄이 안 보인다 (몇 겹 남았는지만)
    history: [], // 옮기기 전 선반들 (되돌리기용, 최근 KEEP_HISTORY 개)
    moves: 0,
    done: 0, // 치운 묶음 수
    undos: spec.undos,
    maxUndos: spec.undos,
    hints: spec.hints,
    maxHints: spec.hints,
    extra: spec.extra,
    added: 0, // 더 놓은 빈 선반 수
    plan: null, // 힌트가 찾은 길 (저장하지 않는다)
    won: false,
    over: false, // 시간이 다 됐다 (전문가 모드)
  }
}

/* ---------- 전문가 모드 시간 ---------- */

/** 묶음 하나에 주는 시간(초) */
export const secondsPerSet = (level) => Math.max(MIN_TIME_PER_SET, TIME_PER_SET * (1 - TIME_DROP) ** (levelSpec(level).level - 1))

/** 이 단계의 제한 시간(초, 올림) */
export function timeLimit(level) {
  const spec = levelSpec(level)
  return Math.ceil(spec.sets * secondsPerSet(spec.level) * (spec.hidden ? HIDDEN_TIME : 1))
}

/** 묶음 하나를 치우면 더 받는 시간(초) */
export const bonusSeconds = (level) => secondsPerSet(level) * TIME_BONUS

/** 시간이 다 됐다. 이미 끝난 판이면 false */
export function expire(game) {
  if (game.won || game.over) return false
  game.over = true
  game.plan = null
  return true
}

/** 같은 단계를 처음부터 */
export const restart = (game) => createGame(game.level)

/** 옮길 수 있는 곳이 하나라도 있나 (빈 칸이 다른 선반에 있고, 옮길 물건이 있다) */
export function hasMove(game) {
  const { shelves } = game
  for (let f = 0; f < shelves.length; f++) {
    if (!filled(shelves[f].front)) continue
    for (let t = 0; t < shelves.length; t++) if (t !== f && shelves[t].front.includes(EMPTY)) return true
  }
  return false
}

/**
 * from 선반 slot 칸의 물건을 to 선반으로 옮긴다 (toSlot 이 빈 칸이면 그 칸, 아니면 첫 빈 칸). 옮길 수 없으면 null.
 * 결과: { item, toSlot, cleared: 셋이 모여 사라졌나, pulled: [뒷줄을 당긴 선반들] }
 */
export function move(game, from, slot, to, toSlot) {
  if (game.won || game.over || !canMove(game.shelves, from, slot, to)) return null
  const before = copyShelves(game.shelves)
  const backs = game.shelves.map((s) => s.back.length)
  const res = apply(game.shelves, from, slot, to, toSlot)
  game.history.push(before)
  if (game.history.length > KEEP_HISTORY) game.history.shift()
  game.moves += 1
  if (res.cleared) game.done += 1
  game.won = isCleared(game.shelves)
  const pulled = game.shelves.map((s, i) => (s.back.length < backs[i] ? i : -1)).filter((i) => i >= 0)
  return { ...res, pulled }
}

/** 마지막 옮김을 되돌린다. 되돌릴 게 없거나 횟수를 다 쓰면 null. 결과: 되돌리기 전에 치운 묶음이 있었으면 줄어든 수 */
export function undo(game) {
  if (game.won || game.over || game.undos <= 0 || !game.history.length) return null
  const before = game.history.pop()
  const setsBefore = itemsLeft(before)
  const setsNow = itemsLeft(game.shelves)
  game.done -= (setsBefore - setsNow) / SLOTS
  // 더 놓은 빈 선반은 되돌리지 않는다 (되돌린 판에도 그대로 둔다)
  while (before.length < game.shelves.length) before.push({ front: emptyRow(), back: [] })
  game.shelves = before
  game.undos -= 1
  return { undone: (setsBefore - setsNow) / SLOTS }
}

/** 빈 선반을 하나 더 놓는다 (단계마다 game.extra 번). 놓았으면 true */
export function addShelf(game) {
  if (game.won || game.over || game.extra <= 0) return false
  game.shelves.push({ front: emptyRow(), back: [] })
  game.extra -= 1
  game.added += 1
  return true
}

// 힌트가 찾은 길을 그대로 따라왔는지 볼 때 쓰는 판 모양 (선반 순서는 그대로, 줄 안의 칸 순서는 따지지 않는다)
const planKey = (shelves) => shelves.map(shelfKey).join('|')

/**
 * 힌트: 지금 판에서 끝까지 풀리는 길의 첫 옮김. 힌트를 쓰면 game.hints 가 준다.
 * 찾은 길은 기억해 두고, 힌트대로 옮겨 그 길 위에 있으면 다음 힌트도 같은 길에서 준다 (처음 판은 만들 때 찾은 길).
 * 결과: { from, slot, to, toSlot, item } · 힌트가 없으면 null · 이 판에서는 더 풀 수 없으면 { stuck: true } (힌트는 줄지 않는다)
 */
export function useHint(game) {
  if (game.won || game.over || game.hints <= 0) return null
  let moves = game.plan?.key === planKey(game.shelves) ? game.plan.moves : null
  if (!moves?.length) {
    const res = solve(game.shelves)
    if (!res.ok || !res.moves.length) return { stuck: true, aborted: !!res.aborted }
    const sim = copyShelves(game.shelves)
    moves = res.moves.map(([f, k, t]) => {
      const item = sim[f].front[k]
      apply(sim, f, k, t)
      return [f, item, t]
    })
  }
  game.hints -= 1
  const [from, item, to] = moves[0]
  const slot = game.shelves[from].front.indexOf(item)
  const after = copyShelves(game.shelves)
  const res = apply(after, from, slot, to)
  game.plan = { key: planKey(after), moves: moves.slice(1) }
  return { from, slot, to, toSlot: res.toSlot, item }
}

/* ---------- 저장 ---------- */

/** 하던 판을 저장할 꼴로 (단계·선반·되돌리기 기록·남은 도움) */
export function snapshot(game) {
  return {
    v: 1,
    level: game.level,
    shelves: copyShelves(game.shelves),
    history: game.history.map(copyShelves),
    moves: game.moves,
    done: game.done,
    undos: game.undos,
    hints: game.hints,
    extra: game.extra,
    added: game.added,
  }
}

/** 새 판으로 시작할 단계만 남긴다 (판은 만들지 않는다) */
export const freshSnapshot = (level) => ({ v: 1, level: levelSpec(level).level })

const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi

// 선반들이 이 단계 규칙에 맞는 꼴인가 (물건마다 SLOTS 의 배수, 모두 합쳐 남은 묶음 수와 맞다)
function shelvesOk(spec, shelves, count, done) {
  if (!Array.isArray(shelves) || shelves.length !== count) return false
  const per = new Array(spec.kinds).fill(0)
  const rowOk = (row) => Array.isArray(row) && row.length === SLOTS && row.every((c) => c === EMPTY || isInt(c, 0, spec.kinds - 1))
  for (const s of shelves) {
    if (!s || !rowOk(s.front) || !Array.isArray(s.back) || !s.back.every(rowOk)) return false
    if (!filled(s.front) && s.back.length) return false // 앞줄이 비었는데 뒷줄이 남을 수는 없다
    if (s.back.some((r) => !filled(r))) return false
    for (const row of [s.front, ...s.back]) for (const c of row) if (c !== EMPTY) per[c] += 1
  }
  if (per.some((n) => n % SLOTS)) return false
  return per.reduce((a, b) => a + b, 0) === (spec.sets - done) * SLOTS
}

/** 저장한 꼴을 판으로 되살린다. 단계만 있거나 맞지 않으면 null (그때는 그 단계를 새로 연다) */
export function restore(saved) {
  if (!saved || saved.v !== 1 || !isInt(saved.level, 1, MAX_LEVEL) || !Array.isArray(saved.shelves)) return null
  const spec = levelSpec(saved.level)
  const game = gameOf(spec, [])
  const { added, done } = saved
  if (!isInt(added, 0, game.extra) || !isInt(done, 0, spec.sets - 1)) return null
  const count = spec.shelves + added
  if (!shelvesOk(spec, saved.shelves, count, done)) return null
  const history = saved.history
  if (!Array.isArray(history) || history.length > KEEP_HISTORY) return null
  for (const h of history) {
    if (!Array.isArray(h) || h.length > count || h.length < spec.shelves) return null
    const left = h.reduce((n, s) => n + (s && Array.isArray(s.front) ? filled(s.front) + (s.back ?? []).reduce((m, r) => m + filled(r), 0) : 0), 0)
    if (left % SLOTS || !shelvesOk(spec, h, h.length, spec.sets - left / SLOTS)) return null
  }
  if (!isInt(saved.moves, 0, 1e6) || !isInt(saved.undos, 0, game.maxUndos) || !isInt(saved.hints, 0, game.maxHints)) return null
  if (isCleared(saved.shelves)) return null // 다 푼 판은 저장할 때 다음 단계로 넘긴다
  return {
    ...game,
    shelves: copyShelves(saved.shelves),
    history: history.map(copyShelves),
    moves: saved.moves,
    done,
    undos: saved.undos,
    hints: saved.hints,
    extra: game.extra - added,
    added,
  }
}
