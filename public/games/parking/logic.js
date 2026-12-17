// 봄날 주차장 - 규칙만. DOM 이 없다 (테스트가 화면 없이 이 파일만 불러 돌린다)
//
// 아래에 차가 몇 줄로 서 있다. 줄마다 맨 앞 차만 누를 수 있다.
// 위에는 색이 정해진 주차 칸이 2~3개 열려 있고, 칸마다 SPOTS(4)자리다.
// 누른 차는 같은 색 칸에 자리가 있으면 그 칸으로, 없으면 가운데 임시 주차로 간다.
// 칸이 다 차면 빠져나가고, 정해진 순서(queue)의 다음 색 칸이 그 자리에 들어온다.
// 새 칸이 들어오면 임시 주차에 있던 그 색 차가 저절로 옮겨 간다.
// 임시 주차가 꽉 차서 맨 앞 차들이 아무 데도 못 가면 막힌 것. 차를 다 주차하면 통과.
//
// 단계마다 판은 정해져 있다 - 같은 단계는 누구에게나 같은 판이다 (단계 번호로 난수를 시작한다).
// 판을 낼 때 풀이(solve)를 직접 찾아 보고, 풀리는 판만 낸다.
//
// 메인 모드는 90초: 1단계부터 전체 90초 안에 단계를 이어 풀고 점수로 겨룬다.
// 기존 보통 모드는 연습(순위 제외)으로 남고, 친구 도전 링크도 연습 판으로 겨룬다.
// 90초 판은 연습과 다른 씨앗이되 전원 같은 판이다.

export const SPOTS = 4 // 주차 칸 하나의 자리 수
export const MAX_COLORS = 10
export const WAIT_EASY = 5 // 임시 주차 자리: 연습(1~2단계) WAIT_EASY, 그다음 WAIT, WAIT_SMALL_FROM 단계부터 WAIT_SMALL
export const WAIT = 4
export const WAIT_SMALL = 3
export const WAIT_SMALL_FROM = 40
export const MAX_LEVEL = 9999
export const MAX_LANE = 15 // 줄 하나에 서는 차 최대 수 (화면에 다 그려지게)
export const SOLVE_LIMIT = 40000 // 풀이를 찾을 때 볼 판 수 상한 - 넘으면 못 찾은 것으로 본다

// 전문가 모드 시간 제한: 차 1대에 TIME_PER_CAR 초에서 시작해 단계마다 TIME_DROP 만큼 줄고 MIN_TIME_PER_CAR 에서 멈춘다.
// 칸 하나를 채워 내보낼 때마다 차 TIME_BONUS 대 몫을 더 받는다.
export const TIME_PER_CAR = 3
export const TIME_DROP = 0.02
export const MIN_TIME_PER_CAR = 1.2
export const TIME_BONUS = 1

/**
 * 단계별 규칙. 1단계 색 3가지·2줄에서 시작해 14단계쯤 10가지·5줄이 된다.
 * 1~2단계는 연습판(임시 주차 5자리), 3단계부터 임시 주차 4자리에 '요령'만으로는 가끔 막히는 판.
 * 판 정보(줄의 차 전부, 칸이 올 순서 전부)는 늘 화면에 다 보인다 - 운이 아니라 보고 따져서 푸는 게임 (2026-12-11 사용자: 찍어야 깨는 게임이 됐다).
 * 그 뒤로는 칸 수(같은 색 칸이 두 번 오는 것)가 늘고, 계단식으로 어려워진다:
 * 30단계부터 되돌리기 1번, 40단계부터 임시 주차 3자리·자리 더하기 없음·더 엉킨 판, 50 힌트 없음.
 */
export function levelSpec(level) {
  const n = Math.min(MAX_LEVEL, Math.max(1, Math.floor(level)))
  const colors = n <= 2 ? n + 2 : Math.min(MAX_COLORS, 4 + Math.ceil((n - 2) / 2))
  // 같은 색 칸이 한 번 더 오는 색 수 - 15단계부터 네 단계마다 하나씩, 4개까지 (차 56대 - 줄마다 차를 다 그릴 수 있게)
  const twice = n < 15 ? 0 : Math.min(4, 1 + Math.floor((n - 15) / 4))
  return {
    level: n,
    colors,
    bays: colors + twice, // 들어올 주차 칸 수 (차 = bays × SPOTS 대)
    lanes: n === 1 ? 2 : n <= 5 ? 3 : n <= 11 ? 4 : 5,
    open: n <= 5 ? 2 : 3, // 한꺼번에 열려 있는 주차 칸
    wait: n <= 2 ? WAIT_EASY : n >= WAIT_SMALL_FROM ? WAIT_SMALL : WAIT,
    undos: n >= 30 ? 1 : 3,
    hints: n >= 50 ? 0 : 1,
    extra: n >= WAIT_SMALL_FROM ? 0 : 1, // 임시 주차를 한 자리 늘릴 수 있는 횟수
    // 판을 적어도 tries 번 만들어 보고, '요령'이 막히는 비율이 hard 에 가장 가까운 판을 낸다 (멀면 MAX_TRIES 까지 더 만든다).
    // 처음엔 요령으로 거의 다 막히는 판(85%)을 냈더니 '찍어야 깬다'는 말을 들어 낮췄다
    tries: n <= 2 ? 3 : n >= 40 ? 20 : 12,
    hard: n <= 2 ? 0 : n === 3 ? 0.2 : n <= 5 ? 0.3 : n <= 9 ? 0.4 : n <= 19 ? 0.5 : n <= 39 ? 0.6 : 0.7,
    seed: (Math.imul(n, 2246822519) ^ 0x5a17c0de) >>> 0,
  }
}

/* ---------- 90초 모드 단계·점수 ---------- */

// 90초 곡선: 차 12대/3색 → 20/5 → 28/7 → 36/9. 임시 주차는 4자리 고정이라 절벽이 없다.
const COLORS90 = [3, 5, 7, 9]
export function levelSpec90(stage) {
  const n = Math.min(MAX_LEVEL, Math.max(1, Math.floor(stage) || 1))
  const colors = COLORS90[Math.min(n, COLORS90.length) - 1]
  return {
    level: n,
    colors,
    bays: colors,
    lanes: [2, 3, 4, 5][Math.min(n, 4) - 1],
    open: n <= 2 ? 2 : 3,
    wait: WAIT,
    undos: 3,
    hints: 1,
    extra: 1,
    tries: n === 1 ? 3 : 12,
    hard: [0, 0.3, 0.45, 0.55][Math.min(n, 4) - 1],
    seed: (Math.imul(n, 2654435761) ^ 0x90ca12) >>> 0,
  }
}

/** 90초 점수표. 시간 보너스는 없고 칸 완성이 그 몫을 한다 - 총 90초 상한 보장 */
export const SCORE90 = { car: 10, bay: 50, clearPerStage: 200, perfect: 100, help: 50 }

/** 지금 판에서 번 점수 (주차한 차 + 빠져나간 칸). 되돌리면 주차 수가 돌아가 저절로 줄어든다 */
export function progress90(g) {
  const remainingBays = g.board.queue.length - g.next + g.bays.filter(Boolean).length
  const doneBays = g.board.queue.length - remainingBays
  return g.parked * SCORE90.car + doneBays * SCORE90.bay
}

export const clearBonus90 = (stage, perfect) =>
  SCORE90.clearPerStage * stage + (perfect ? SCORE90.perfect : 0)

export const total90 = (banked, penalties, g) =>
  Math.max(0, banked - penalties + (g ? progress90(g) : 0))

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

function shuffle(list, rand) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

/* ---------- 판 상태 ----------
 * 판(board)은 바뀌지 않는다: lanes(줄마다 앞 → 뒤 색), queue(칸이 들어오는 순서의 색).
 * 움직이는 상태(state):
 *   pos[i]  - i 번 줄의 지금 맨 앞 차 번호 (lanes[i].length 면 빈 줄)
 *   bays[k] - k 번 자리에 열린 칸 { q: queue 번호, count: 들어간 차 수 } 또는 null(더 들어올 칸이 없다)
 *   next    - 다음에 들어올 칸의 queue 번호
 *   wait[j] - 임시 주차 j 번 자리의 차 색 또는 null
 *   parked  - 주차한 차 수
 */

function openState(board, spec) {
  const bays = []
  for (let k = 0; k < spec.open; k++) bays.push(k < board.queue.length ? { q: k, count: 0 } : null)
  return { pos: board.lanes.map(() => 0), bays, next: Math.min(spec.open, board.queue.length), wait: new Array(spec.wait).fill(null), parked: 0 }
}

const copyState = (s) => ({ pos: s.pos.slice(), bays: s.bays.map((b) => (b ? { ...b } : null)), next: s.next, wait: s.wait.slice(), parked: s.parked })

/** 이 색 차가 들어갈 수 있는 열린 칸 자리 번호 (없으면 -1) */
function bayFor(board, s, color) {
  for (let k = 0; k < s.bays.length; k++) {
    const b = s.bays[k]
    if (b && board.queue[b.q] === color && b.count < SPOTS) return k
  }
  return -1
}

/**
 * k 번 자리 칸에 차 한 대를 넣는다. 칸이 다 차면 빠져나가고 다음 칸이 들어오며,
 * 임시 주차에서 맞는 차가 저절로 옮겨 간다 (그러다 또 차면 또 빠진다). 일어난 일을 events 에 쌓는다
 */
function parkInto(board, s, k, events) {
  const b = s.bays[k]
  events.push({ type: 'park', bay: k, q: b.q, slot: b.count })
  b.count += 1
  s.parked += 1
  if (b.count < SPOTS) return
  events.push({ type: 'leave', bay: k, q: b.q, color: board.queue[b.q] })
  if (s.next < board.queue.length) {
    s.bays[k] = { q: s.next, count: 0 }
    s.next += 1
    events.push({ type: 'arrive', bay: k, q: s.bays[k].q, color: board.queue[s.bays[k].q] })
  } else s.bays[k] = null
  pullWaiting(board, s, events)
}

// 임시 주차에서 열린 칸으로 갈 수 있는 차를 옮긴다 (자리 번호 순서대로)
function pullWaiting(board, s, events) {
  for (let j = 0; j < s.wait.length; j++) {
    const c = s.wait[j]
    if (c === null) continue
    const k = bayFor(board, s, c)
    if (k === -1) continue
    s.wait[j] = null
    events.push({ type: 'auto', from: j, color: c })
    parkInto(board, s, k, events) // 이 안에서 칸이 빠지면 다시 처음부터 훑는다
    return pullWaiting(board, s, events)
  }
}

/**
 * i 번 줄 맨 앞 차를 보낸다. 갈 곳이 없으면 null.
 * 결과: { color, to: 'bay'|'wait', bay?, slot?, spot?, events } (events 의 첫 일이 그 차의 움직임)
 */
function step(board, s, i) {
  const lane = board.lanes[i]
  if (s.pos[i] >= lane.length) return null
  const color = lane[s.pos[i]]
  const k = bayFor(board, s, color)
  const events = []
  if (k !== -1) {
    s.pos[i] += 1
    parkInto(board, s, k, events)
    return { color, to: 'bay', events }
  }
  const j = s.wait.indexOf(null)
  if (j === -1) return null
  s.pos[i] += 1
  s.wait[j] = color
  events.push({ type: 'wait', spot: j, color })
  return { color, to: 'wait', spot: j, events }
}

/** i 번 줄 맨 앞 차를 보낼 수 있나 */
function canStep(board, s, i) {
  if (s.pos[i] >= board.lanes[i].length) return false
  return bayFor(board, s, board.lanes[i][s.pos[i]]) !== -1 || s.wait.includes(null)
}

const totalOf = (board) => board.queue.length * SPOTS
const solvedState = (board, s) => s.parked === totalOf(board)

/* ---------- 풀이 찾기 ---------- */

const keyOf = (s) =>
  `${s.pos.join(',')}|${s.bays.map((b) => (b ? `${b.q}.${b.count}` : '-')).join(',')}|${s.wait.filter((c) => c !== null).sort((a, b) => a - b).join(',')}`

// 지금 해 볼 만한 수를 좋아 보이는 순서로: 칸으로 바로 가는 차 먼저, 그다음 임시 주차로 보낼 차는 그 색 칸이 곧 오는 것부터
function candidates(board, s) {
  const list = []
  const soon = new Map() // 색 → 그 색 칸이 몇 번째 뒤에 오는지
  for (let q = s.next; q < board.queue.length; q++) if (!soon.has(board.queue[q])) soon.set(board.queue[q], q - s.next)
  for (let i = 0; i < board.lanes.length; i++) {
    const lane = board.lanes[i]
    if (s.pos[i] >= lane.length) continue
    const c = lane[s.pos[i]]
    if (bayFor(board, s, c) !== -1) {
      // 바로 들어가면서 다음 차도 바로 들어갈 수 있으면 더 좋다
      const behind = lane[s.pos[i] + 1]
      list.push([100 + (behind !== undefined && bayFor(board, s, behind) !== -1 ? 5 : 0), i])
    } else if (s.wait.includes(null)) {
      const d = soon.has(c) ? soon.get(c) : 99
      list.push([50 - d, i])
    }
  }
  list.sort((x, y) => y[0] - x[0] || x[1] - y[1])
  return list.map((x) => x[1])
}

/**
 * 판을 끝까지 푸는 수 순서(줄 번호들)를 찾는다 (깊이 우선 + 본 판 기억). 가장 짧은 풀이는 아니다.
 * 결과: { ok: true, moves: [줄 번호…], visited } · 풀 수 없으면 { ok: false, visited } · 상한을 넘으면 { ok: false, aborted: true, visited }
 */
export function solve(board, start, limit = SOLVE_LIMIT) {
  if (solvedState(board, start)) return { ok: true, moves: [], visited: 0 }
  const seen = new Set([keyOf(start)])
  const stack = [{ s: start, list: candidates(board, start), i: 0, move: -1 }]
  let visited = 1
  while (stack.length) {
    const top = stack[stack.length - 1]
    if (top.i >= top.list.length) {
      stack.pop()
      continue
    }
    const lane = top.list[top.i++]
    const s = copyState(top.s)
    step(board, s, lane)
    const key = keyOf(s)
    if (seen.has(key)) continue
    seen.add(key)
    if (++visited > limit) return { ok: false, aborted: true, visited }
    if (solvedState(board, s)) {
      const moves = stack.slice(1).map((f) => f.move)
      moves.push(lane)
      return { ok: true, moves, visited }
    }
    stack.push({ s, list: candidates(board, s), i: 0, move: lane })
  }
  return { ok: false, visited }
}

/**
 * 사람 흉내로 끝까지 두어 본다. 판이 얼마나 봐주는지 잴 때 쓴다. 끝까지 가면 true.
 * 모두 칸으로 바로 갈 차가 있으면 그것부터 보낸다. 없을 때 고르는 법(how):
 *   'dumb' - 아무 줄이나 (막 두는 사람)
 *   'soon' - 그 색 칸이 가장 빨리 오는 차를 임시 주차로
 *   'dig'  - 열린 칸에 맞는 차가 가장 얕게 묻힌 줄을 판다 (같으면 'soon')
 * 'soon'·'dig' 는 앞을 내다보지 않고 두는 '요령'이다. 이 요령으로 깨지는 판은 머리 쓸 게 없다
 */
function playRun(board, spec, rand, how) {
  const s = openState(board, spec)
  const firstBay = (c) => {
    for (let q = s.next; q < board.queue.length; q++) if (board.queue[q] === c) return q
    return Infinity
  }
  const depth = (i) => {
    const lane = board.lanes[i]
    for (let k = s.pos[i]; k < lane.length; k++) if (bayFor(board, s, lane[k]) !== -1) return k - s.pos[i]
    return Infinity
  }
  // pool 에서 score 가 가장 낮은 줄들
  const best = (pool, score) => {
    const scores = pool.map(score)
    const low = Math.min(...scores)
    return pool.filter((_, j) => scores[j] === low)
  }
  for (;;) {
    if (solvedState(board, s)) return true
    const direct = []
    const any = []
    const free = s.wait.includes(null)
    for (let i = 0; i < board.lanes.length; i++) {
      if (s.pos[i] >= board.lanes[i].length) continue
      const fits = bayFor(board, s, board.lanes[i][s.pos[i]]) !== -1
      if (!fits && !free) continue // canStep 과 같은 조건 - 칸에 들어가거나 임시 주차에 빈자리가 있어야 보낼 수 있다
      any.push(i)
      if (fits) direct.push(i)
    }
    let pool = direct.length ? direct : any
    if (!pool.length) return false
    if (!direct.length && how !== 'dumb') {
      if (how === 'dig') pool = best(pool, depth)
      pool = best(pool, (i) => firstBay(board.lanes[i][s.pos[i]]))
    }
    step(board, s, pool[Math.floor(rand() * pool.length)])
  }
}

/** 판 하나를 사람 흉내로 runs 번씩 두어 본다: 흉내마다 막힌 횟수 { dig, soon, dumb } */
function rateBoardFor(board, spec, runs = PLAY_RUNS, seed = 1) {
  const rand = makeRand(seed)
  const fails = { dig: 0, soon: 0, dumb: 0 }
  for (let r = 0; r < runs; r++) for (const how of Object.keys(fails)) if (!playRun(board, spec, rand, how)) fails[how] += 1
  return fails
}

export const rateBoard = (board, level, runs = PLAY_RUNS, seed = 1) => rateBoardFor(board, levelSpec(level), runs, seed)

/* ---------- 판 만들기 ---------- */

// 판 만들기 손잡이: 정답 길에서 임시 주차를 몇 자리까지 쓰는지(waitMax), 쓸 수 있을 때 얼마나 자주 쓰는지(pWait)
function buildKnobs(spec) {
  const n = spec.level
  if (n === 1) return { waitMax: 2, pWait: 0.2 }
  if (n === 2) return { waitMax: 3, pWait: 0.35 }
  // 3단계부터 정답 길이 임시 주차를 꽉 채워 쓴다 - 아무 차나 세우면 금방 막힌다
  return { waitMax: spec.wait, pWait: Math.min(0.7, 0.5 + n * 0.01) }
}

// 가중치 목록 [[값, 무게]…] 에서 하나 고른다
function pickWeighted(list, rand) {
  let sum = 0
  for (const [, w] of list) sum += w
  let r = rand() * sum
  for (const [v, w] of list) if ((r -= w) < 0) return v
  return list[list.length - 1][0]
}

/**
 * 판 하나를 만든다. 칸 순서를 먼저 섞고, '정답 길'을 한 수씩 실제로 두어 가며 줄을 앞에서부터 쌓는다:
 * 매 수 줄 하나를 고르고, 그 줄 맨 뒤에 놓을 차 색을 정한 뒤(곧 그 차가 맨 앞이 되어 눌린다) 규칙대로 보낸다.
 * 색은 열린 칸에 바로 들어갈 색이거나, 임시 주차에 잠깐 둘 색(그 색 칸이 곧 오는 쪽을 자주)이다.
 * 이렇게 쌓은 판은 그 길대로 두면 반드시 풀린다. 결과: { lanes, queue, path(정답 길의 줄 번호들) }
 */
function build(spec, rand) {
  const queue = []
  for (let c = 0; c < spec.colors; c++) queue.push(c)
  queue.push(...shuffle([...queue], rand).slice(0, spec.bays - spec.colors)) // 두 번 오는 색
  shuffle(queue, rand)
  const total = queue.length * SPOTS
  // 줄 길이: 고르게 나눈 뒤 줄끼리 몇 대씩 넘겨 들쭉날쭉하게
  const sizes = new Array(spec.lanes).fill(Math.floor(total / spec.lanes))
  for (let r = 0; r < total % spec.lanes; r++) sizes[r] += 1
  if (spec.level > 1) {
    for (let t = 0; t < spec.lanes * 2; t++) {
      const a = Math.floor(rand() * spec.lanes)
      const b = Math.floor(rand() * spec.lanes)
      const n = Math.floor(rand() * 3)
      if (a !== b && sizes[a] - n >= 3 && sizes[b] + n <= MAX_LANE) {
        sizes[a] -= n
        sizes[b] += n
      }
    }
  }
  const left = sizes.slice() // 줄마다 더 쌓을 차 수
  const supply = new Array(spec.colors).fill(0) // 색마다 아직 안 놓은 차 수
  for (const c of queue) supply[c] += SPOTS
  const board = { lanes: sizes.map(() => []), queue }
  const s = openState(board, spec)
  const { waitMax, pWait } = buildKnobs(spec)
  const path = []
  for (let k = 0; k < total; k++) {
    const lane = pickWeighted(left.map((n, i) => [i, n]).filter(([, n]) => n > 0), rand)
    const direct = new Map() // 열린 칸 색 → 남은 자리
    for (const b of s.bays) if (b && b.count < SPOTS) direct.set(queue[b.q], (direct.get(queue[b.q]) ?? 0) + SPOTS - b.count)
    const waiting = s.wait.filter((c) => c !== null).length
    let color = -1
    if (waiting < waitMax && waiting < s.wait.length && rand() < pWait) {
      // 임시 주차에 둘 색: 열린 칸 색이 아니고 남은 차가 있는 색. 그 색 칸이 빨리 올수록 자주
      const soon = []
      for (let q = s.next; q < queue.length; q++) {
        const c = queue[q]
        if (!direct.has(c) && supply[c] > 0 && !soon.some(([v]) => v === c)) soon.push([c, 1 / (1 + soon.length)])
      }
      if (soon.length) {
        color = pickWeighted(soon, rand)
      }
    }
    if (color === -1) color = pickWeighted([...direct].filter(([c]) => supply[c] > 0), rand)
    supply[color] -= 1
    left[lane] -= 1
    board.lanes[lane].push(color)
    step(board, s, lane)
    path.push(lane)
  }
  return { lanes: board.lanes, queue, path }
}

const PLAY_RUNS = 16 // 판 고를 때 사람 흉내로 두어 보는 횟수
const MAX_TRIES = 80 // 판을 만들어 보는 최대 횟수 (그래도 hard 에 못 미치면 그중 가장 까다로운 판)
const cache = new Map() // 단계 → 판 (최근 몇 개만)
const cache90 = new Map() // 90초 단계 → 판
const CACHE_SIZE = 3
const copyBoard = (b) => ({ lanes: b.lanes.map((l) => l.slice()), queue: b.queue.slice(), path: b.path.slice() })

function generateFor(spec, boards) {
  const hit = boards.get(spec.level)
  if (hit) return copyBoard(hit)
  const rand = makeRand(spec.seed)
  let best = null // { board, score, gap }
  for (let k = 0; k < MAX_TRIES && (k < spec.tries || best.gap > 2); k++) {
    const board = build(spec, rand)
    // '요령'이 막히는 횟수가 목표(hard)에 가장 가까운 판 (같으면 막 두는 사람이 더 자주 막히는 판). 연습판은 가장 봐주는 판
    const r = rateBoardFor(board, spec, PLAY_RUNS, spec.seed ^ (k + 1))
    const smart = Math.min(r.dig, r.soon) // 두 요령 중 잘 두는 쪽도 막혀야 한다
    const gap = Math.abs(smart - spec.hard * PLAY_RUNS)
    const score = spec.level <= 2 ? -(smart * 100 + r.dumb) : -gap * 100 + r.dumb
    if (!best || score > best.score) best = { board, score, gap }
  }
  const board = best.board
  boards.set(spec.level, board)
  while (boards.size > CACHE_SIZE) boards.delete(boards.keys().next().value)
  return copyBoard(board)
}

/** 단계 번호로 판을 만든다. 같은 단계는 언제나 같은 판 */
export const generate = (level) => generateFor(levelSpec(level), cache)

/** 90초 단계 판. 연습 판과 씨앗이 달라 같은 단계라도 다른 판이고, 전원에게는 같은 판이다 */
export const generate90 = (stage) => generateFor(levelSpec90(stage), cache90)

/** 다음 단계 판을 미리 만들어 둔다 (화면이 쉴 때) */
export function prepare(level) {
  generate(level)
}

export function prepare90(stage) {
  generate90(stage)
}

/* ---------- 한 판 ---------- */

export function createGame(level) {
  const spec = levelSpec(level)
  return gameOf(spec, generate(spec.level))
}

/** 90초 모드 새 판 */
export function createGame90(stage) {
  const spec = levelSpec90(stage)
  return gameOf(spec, generate90(spec.level))
}

// 단계 규칙과 판으로 처음 상태를 만든다 (판을 새로 만들지는 않는다 - restore 가 저장된 판으로도 쓴다)
function gameOf(spec, board) {
  const state = openState(board, spec)
  return {
    level: spec.level,
    colors: spec.colors,
    board: { lanes: board.lanes, queue: board.queue },
    total: totalOf(board),
    ...state,
    history: [], // 한 수 전 상태 (되돌리기)
    moves: 0,
    undos: spec.undos,
    maxUndos: spec.undos,
    hints: spec.hints,
    maxHints: spec.hints,
    extra: spec.extra,
    added: 0, // 늘린 임시 주차 자리 수
    plan: null, // 힌트가 찾은 길 (저장하지 않는다)
    won: false,
    over: false, // 끝났다 (시간이 다 됐거나, 도움을 다 쓰고 막혔다)
    overBy: null, // 'time' | 'stuck'
  }
}

const stateOf = (game) => ({ pos: game.pos, bays: game.bays, next: game.next, wait: game.wait, parked: game.parked })
function setState(game, s) {
  game.pos = s.pos
  game.bays = s.bays
  game.next = s.next
  game.wait = s.wait
  game.parked = s.parked
}

/** 같은 단계를 처음부터 */
export const restart = (game) => createGame(game.level)

export const restart90 = (game) => createGame90(game.level)

/** i 번 줄 맨 앞 차의 색 (빈 줄이면 -1) */
export const frontOf = (game, i) => (game.pos[i] < game.board.lanes[i].length ? game.board.lanes[i][game.pos[i]] : -1)

/** 이 칸(자리 번호)의 색 (닫힌 칸이면 -1) */
export const bayColor = (game, k) => (game.bays[k] ? game.board.queue[game.bays[k].q] : -1)

/** 다음에 들어올 칸의 색 (더 없으면 -1) */
export const nextColor = (game) => (game.next < game.board.queue.length ? game.board.queue[game.next] : -1)

/** 남은 칸 수 (열린 칸 포함) */

/** 이 줄 맨 앞 차를 지금 보낼 수 있나 */
export const canTap = (game, i) => !game.won && !game.over && canStep(game.board, stateOf(game), i)

/**
 * 판이 사실상 끝났나: 앞으로 올 칸이 없으면 남은 차는 모두 열린 칸 색이라 어떤 순서로 보내도 제 칸에 들어간다.
 * 화면은 이때 나머지를 자동으로 주차한다 (2026-12-11 사용자: 두 색만 남으면 어차피 끝 - 자동으로)
 */
export const settled = (game) => !game.won && !game.over && game.next >= game.board.queue.length

/** settled 인 동안 남은 차를 왼쪽 줄부터 보낸다. 보낸 수들 [{ lane, color, events }] (화면이 빠르게 그린다) */
export function finish(game) {
  const moves = []
  while (settled(game)) {
    const lane = game.board.lanes.findIndex((_, i) => canTap(game, i))
    if (lane < 0) break
    const { color, events } = tap(game, lane)
    moves.push({ lane, color, events })
  }
  return moves
}

/** 보낼 수 있는 차가 하나라도 있나 */
export function hasMove(game) {
  for (let i = 0; i < game.board.lanes.length; i++) if (canTap(game, i)) return true
  return false
}

/** 막힌 판에서 쓸 수 있는 도움이 남았나 (되돌리기·자리 더하기) */
export const canRescue = (game) => (game.undos > 0 && game.history.length > 0) || game.extra > 0

/**
 * i 번 줄 맨 앞 차를 보낸다. 갈 곳이 없으면 null.
 * 결과: { color, to, spot?, events, stuck: 이제 보낼 차가 없다 }
 * 도움을 다 쓴 채 막히면 game.over (overBy 'stuck')
 */
export function tap(game, i) {
  if (game.won || game.over) return null
  const before = copyState(stateOf(game))
  const s = copyState(before)
  const res = step(game.board, s, i)
  if (!res) return null
  setState(game, s)
  game.history.push(before)
  if (game.history.length > 50) game.history.shift() // 되돌리기는 많아야 3번 - 넉넉히만 둔다
  game.moves += 1
  game.won = solvedState(game.board, s)
  let stuck = false
  if (!game.won && !hasMove(game)) {
    stuck = true
    if (!canRescue(game)) {
      game.over = true
      game.overBy = 'stuck'
    }
  }
  return { ...res, stuck }
}

/** 한 수 되돌린다. 되돌릴 게 없거나 횟수를 다 쓰면 null */
export function undo(game) {
  if (game.won || game.over || game.undos <= 0 || !game.history.length) return null
  const prev = game.history.pop()
  // 늘린 임시 주차 자리는 되돌려도 그대로 둔다 (이전 상태가 더 짧으면 빈자리를 붙인다)
  while (prev.wait.length < game.wait.length) prev.wait.push(null)
  setState(game, prev)
  game.undos -= 1
  return true
}

/** 임시 주차를 한 자리 늘린다 (단계마다 game.extra 번). 늘렸으면 true */
export function addSpot(game) {
  if (game.won || game.over || game.extra <= 0) return false
  game.wait = [...game.wait, null]
  for (const h of game.history) h.wait.push(null)
  game.extra -= 1
  game.added += 1
  return true
}

/**
 * 힌트: 지금 판에서 끝까지 풀리는 길의 첫 수(줄 번호). 힌트를 쓰면 game.hints 가 준다.
 * 찾은 길은 기억해 두고, 힌트대로 두어 그 길 위에 있으면 다음 힌트도 같은 길에서 준다.
 * 결과: { lane } · 힌트가 없으면 null · 이 판에서는 더 풀 수 없으면 { stuck: true } (힌트는 줄지 않는다)
 */
export function useHint(game) {
  if (game.won || game.over || game.hints <= 0) return null
  const now = stateOf(game)
  let moves = game.plan?.key === keyOf(now) ? game.plan.moves : null
  if (!moves?.length) {
    const res = solve(game.board, copyState(now))
    if (!res.ok || !res.moves.length) return { stuck: true, aborted: !!res.aborted }
    moves = res.moves
  }
  game.hints -= 1
  const after = copyState(now)
  step(game.board, after, moves[0])
  game.plan = { key: keyOf(after), moves: moves.slice(1) }
  return { lane: moves[0] }
}

/* ---------- 전문가 모드 시간 ---------- */

/** 차 1대에 주는 시간(초) */
export const secondsPerCar = (level) => Math.max(MIN_TIME_PER_CAR, TIME_PER_CAR * (1 - TIME_DROP) ** (levelSpec(level).level - 1))

/** 이 단계의 제한 시간(초, 올림) */
export function timeLimit(level) {
  const spec = levelSpec(level)
  return Math.ceil(spec.bays * SPOTS * secondsPerCar(spec.level))
}

/** 칸 하나를 채워 내보내면 더 받는 시간(초) */
export const bonusSeconds = (level) => secondsPerCar(level) * TIME_BONUS

/** 시간이 다 됐다. 이미 끝난 판이면 false */
export function expire(game) {
  if (game.won || game.over) return false
  game.over = true
  game.overBy = 'time'
  game.plan = null
  return true
}

/* ---------- 저장 ---------- */

/** 하던 판을 저장할 꼴로 (단계·판·상태·남은 도움). 되돌리기 기록은 남기지 않는다 */
export function snapshot(game) {
  return {
    v: 1,
    level: game.level,
    lanes: game.board.lanes.map((l) => l.slice()),
    queue: game.board.queue.slice(),
    pos: game.pos.slice(),
    bays: game.bays.map((b) => (b ? [b.q, b.count] : null)),
    next: game.next,
    wait: game.wait.slice(),
    parked: game.parked,
    moves: game.moves,
    undos: game.undos,
    hints: game.hints,
    added: game.added,
  }
}

/** 새 판으로 시작할 단계만 남긴다 (판은 만들지 않는다) */
export const freshSnapshot = (level) => ({ v: 1, level: levelSpec(level).level })

const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi

/** 저장한 꼴을 판으로 되살린다. 단계만 있거나 맞지 않으면 null (그때는 그 단계를 새로 연다) */
export function restore(saved) {
  if (!saved || saved.v !== 1 || !isInt(saved.level, 1, MAX_LEVEL) || !Array.isArray(saved.lanes) || !Array.isArray(saved.queue)) return null
  const spec = levelSpec(saved.level)
  const { lanes, queue } = saved
  if (lanes.length !== spec.lanes || queue.length !== spec.bays) return null
  // 색마다 (그 색 칸 수 × SPOTS) 대
  const want = new Array(spec.colors).fill(0)
  for (const c of queue) {
    if (!isInt(c, 0, spec.colors - 1)) return null
    want[c] += SPOTS
  }
  const have = new Array(spec.colors).fill(0)
  for (const l of lanes) {
    if (!Array.isArray(l)) return null
    for (const c of l) {
      if (!isInt(c, 0, spec.colors - 1)) return null
      have[c] += 1
    }
  }
  if (want.some((n, c) => n !== have[c])) return null
  const added = saved.added
  if (!isInt(added, 0, spec.extra)) return null
  const game = gameOf(spec, { lanes: lanes.map((l) => l.slice()), queue: queue.slice() })
  const { pos, bays, wait } = saved
  if (!Array.isArray(pos) || pos.length !== lanes.length || pos.some((p, i) => !isInt(p, 0, lanes[i].length))) return null
  if (!Array.isArray(bays) || bays.length !== spec.open) return null
  if (!isInt(saved.next, 0, queue.length)) return null
  const openBays = []
  for (const b of bays) {
    if (b === null) openBays.push(null)
    else if (Array.isArray(b) && isInt(b[0], 0, saved.next - 1) && isInt(b[1], 0, SPOTS - 1)) openBays.push({ q: b[0], count: b[1] })
    else return null
  }
  if (!Array.isArray(wait) || wait.length !== spec.wait + added || wait.some((c) => c !== null && !isInt(c, 0, spec.colors - 1))) return null
  if (!isInt(saved.parked, 0, game.total - 1)) return null
  if (!isInt(saved.moves, 0, 1e6) || !isInt(saved.undos, 0, spec.undos) || !isInt(saved.hints, 0, spec.hints)) return null
  // 차 수가 맞는지: 줄에서 나간 차 = 주차한 차 + 임시 주차의 차
  const left = pos.reduce((a, p) => a + p, 0)
  if (left !== saved.parked + wait.filter((c) => c !== null).length) return null
  setState(game, { pos: pos.slice(), bays: openBays, next: saved.next, wait: wait.slice(), parked: saved.parked })
  game.moves = saved.moves
  game.undos = saved.undos
  game.hints = saved.hints
  game.extra = spec.extra - added
  game.added = added
  if (!hasMove(game) && !canRescue(game)) return null // 막힌 채 저장된 판은 새로 연다
  return game
}

/* ---------- 친구 도전 링크 ---------- */

// 링크 끝 ?vs=7-423-0 : 단계 - 걸린 시간(0.1초 단위, 첫 수부터 마지막 수까지) - 도움 쓴 횟수.
// 이름 같은 개인 정보는 담지 않는다. 링크를 연 사람의 브라우저에서만 읽는다
export const VS_MAX_TENTHS = 36000 // 한 시간 (넘으면 한 시간으로)

/** 이 판에서 쓴 도움 수 (되돌리기 + 힌트 + 자리 더하기) */
export const helpUsed = (game) => game.maxUndos - game.undos + (game.maxHints - game.hints) + game.added

// 걸린 시간을 링크에 담는 0.1초 단위로 (1 ~ VS_MAX_TENTHS). 링크와 승부가 같은 값을 쓴다
const toTenths = (ms) => Math.min(VS_MAX_TENTHS, Math.max(1, Math.round(ms / 100)))

/** 기록 { level, ms, help } → '7-423-0' */
export const encodeVs = ({ level, ms, help }) => `${level}-${toTenths(ms)}-${help}`

/** '7-423-0' → { level, ms, help }. 맞지 않으면 null */
export function decodeVs(text) {
  const m = /^(\d{1,4})-(\d{1,5})-(\d{1,2})$/.exec(text ?? '')
  if (!m) return null
  const [level, tenths, help] = m.slice(1).map(Number)
  if (level < 1 || level > MAX_LEVEL || tenths < 1 || tenths > VS_MAX_TENTHS) return null
  return { level, ms: tenths * 100, help }
}

/** 내 기록이 친구 기록보다 나은가: 1 이김, 0 비김, -1 짐. 도움을 덜 쓴 쪽, 같으면 빨리 깬 쪽 (0.1초 단위로 견준다) */
export function compareVs(me, them) {
  if (me.help !== them.help) return me.help < them.help ? 1 : -1
  const a = toTenths(me.ms)
  const b = toTenths(them.ms)
  return a === b ? 0 : a < b ? 1 : -1
}
