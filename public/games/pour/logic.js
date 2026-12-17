// 봄날 물감 퍼즐 - 규칙만. DOM 이 없다 (테스트가 화면 없이 이 파일만 불러 돌린다)
//
// 시험관마다 물감이 네 칸(CAP)씩 섞여 들어 있다. 한 관을 골라 다른 관에 부으면,
// 맨 위에서 같은 색으로 이어진 칸이 들어갈 만큼 옮겨 간다. 받는 관은 비었거나 맨 위가 같은 색이어야 한다.
// 모든 관이 비었거나 한 색으로 꽉 차면 통과.
//
// 관 하나는 바닥 → 위 순서의 색 번호 배열이다. 색 번호는 0 부터, 색마다 정확히 CAP 칸이 있다.
// 단계마다 판은 정해져 있다 - 같은 단계는 누구에게나 같은 판이다 (단계 번호로 난수를 시작한다).
// 판을 낼 때 풀이(solve)를 직접 찾아 보고, 풀리는 판만 낸다.
//
// 메인 모드는 90초: 1단계부터 전체 90초 안에 단계를 이어 풀고 점수로 겨룬다.
// 기존 보통 모드는 연습(순위 제외)으로 남는다. 90초 판은 연습과 다른 씨앗이되 전원 같은 판이다.

export const CAP = 4 // 관 하나에 드는 칸
export const MAX_COLORS = 12
export const EMPTIES = 2 // 처음부터 빈 관
export const HIDE_FROM = 20 // 이 단계부터 짝수 단계는 가린 판(맨 위 칸만 보인다), HIDE_ALL 부터는 모든 단계
export const HIDE_ALL = 40
export const MAX_LEVEL = 9999
export const SOLVE_LIMIT = 60000 // 풀이를 찾을 때 볼 판 수 상한 - 넘으면 못 찾은 것으로 본다

// 전문가 모드 시간 제한: 색 하나에 TIME_PER_COLOR 초에서 시작해 단계마다 TIME_DROP 만큼 줄고 MIN_TIME_PER_COLOR 에서 멈춘다
// (2% 면 44단계쯤 바닥). 가린 판은 HIDDEN_TIME 배. 관 하나를 처음 다 채우면 색 하나 몫의 TIME_BONUS 만큼 더 받는다.
// 1단계 36초 · 17단계(12색) 105초 · 30단계(가린 판) 105초 · 40단계(가린 판) 86초 · 45단계부터 78초
export const TIME_PER_COLOR = 12
export const TIME_DROP = 0.02
export const MIN_TIME_PER_COLOR = 5
export const HIDDEN_TIME = 1.3
export const TIME_BONUS = 0.25

/**
 * 단계별 규칙. 1단계 색 3가지에서 시작해 17단계쯤 12가지(관 14개)가 된다.
 * 그 뒤로는 계단식: 20단계부터 짝수 단계는 가린 판, 30단계부터 되돌리기·힌트가 줄고, 40단계부터는 모두 가린 판,
 * 45 더 엉킨 판 · 50 관 더하기 없음 · 60 되돌리기 1번 · 70 힌트 없음과 더 엉킨 판.
 * (빈 관을 1개로 줄이는 건 안 된다 - 12색에 빈 관 하나면 거의 모든 판이 안 풀린다)
 */
export function levelSpec(level) {
  const n = Math.min(MAX_LEVEL, Math.max(1, Math.floor(level)))
  return {
    level: n,
    colors: n <= 2 ? n + 2 : Math.min(MAX_COLORS, 4 + Math.ceil((n - 2) / 2)),
    empties: EMPTIES,
    hidden: n >= HIDE_ALL || (n >= HIDE_FROM && n % 2 === 0),
    undos: n >= 60 ? 1 : n >= 30 ? 3 : 5, // 되돌리기 횟수
    hints: n >= 70 ? 0 : n >= 30 ? 1 : 2,
    extra: n >= 50 ? 0 : 1, // 빈 관을 하나 더 놓을 수 있는 횟수
    // 판을 이만큼 만들어 보고 풀기 가장 까다로운 것을 낸다. 12번이면 한 판 만드는 데 PC 로 0.15초쯤
    tries: n <= 3 ? 1 : n >= 70 ? 12 : n >= 45 ? 8 : 4,
    seed: (Math.imul(n, 2654435761) ^ 0x2f6b1c3d) >>> 0,
  }
}

/* ---------- 90초 모드 단계·점수 ---------- */

// 90초 곡선: 색 3→5→7→9가지로 압축한다. 4단계부터 짝수 단계는 가린 판이다.
const COLORS90 = [3, 5, 7, 9]
export function levelSpec90(stage) {
  const n = Math.min(MAX_LEVEL, Math.max(1, Math.floor(stage) || 1))
  const colors = COLORS90[Math.min(n, COLORS90.length) - 1]
  return {
    level: n,
    colors,
    empties: EMPTIES,
    hidden: n >= 4 && n % 2 === 0,
    undos: 3,
    hints: 1,
    extra: 1,
    tries: colors <= 5 ? 1 : colors <= 7 ? 2 : 4,
    seed: (Math.imul(n, 2246822519) ^ 0x90c0ffee) >>> 0,
  }
}

/** 90초 점수표. 시간 보너스는 없고 관 완성이 그 몫을 한다 - 총 90초 상한 보장 */
export const SCORE90 = { tube: 100, clearPerStage: 300, perfect: 100, pour: 2, help: 50 }

/** 지금 판에서 번 점수 (완성한 관 - 붓기). 되돌리면 완성 관이 풀려 저절로 줄어든다 */
export function progress90(g) {
  const done = g.tubes.filter((t) => isDone(t)).length
  return done * SCORE90.tube - g.moves * SCORE90.pour
}

/** 단계 통과 보너스 (완벽 = 도움·재시작 없이 통과) */
export const clearBonus90 = (stage, perfect) =>
  SCORE90.clearPerStage * stage + (perfect ? SCORE90.perfect : 0)

/**
 * 90초 총점: 통과 단계에서 확정된 점수(banked) - 도움 벌점 합(penalties, 양수)
 * + 지금 판 부분 진행. 막혀서 같은 판을 다시 시작하면 부분 진행만 사라지고 벌점은 남는다.
 */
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

/* ---------- 관 하나 보기 ---------- */

export const topOf = (tube) => (tube.length ? tube[tube.length - 1] : -1)

/** 맨 위에서 같은 색으로 이어진 칸 수 */
export function runOf(tube) {
  const c = topOf(tube)
  let k = 0
  while (k < tube.length && tube[tube.length - 1 - k] === c) k++
  return k
}

const oneColor = (tube) => tube.length > 0 && runOf(tube) === tube.length
/** 한 색으로 꽉 찬 관 (더 손댈 일이 없다) */
export const isDone = (tube, cap = CAP) => tube.length === cap && oneColor(tube)
/** 모든 관이 비었거나 한 색으로 꽉 찼다 */
export const isSolved = (tubes, cap = CAP) => tubes.every((t) => t.length === 0 || isDone(t, cap))

/** from 에서 to 로 부으면 옮겨 가는 칸 수. 부을 수 없으면 0 */
export function pourAmount(tubes, from, to, cap = CAP) {
  if (from === to) return 0
  const a = tubes[from]
  const b = tubes[to]
  if (!a?.length || !b || b.length >= cap) return 0
  if (b.length && topOf(b) !== topOf(a)) return 0
  return Math.min(runOf(a), cap - b.length)
}

/* ---------- 풀이 찾기 ---------- */

// 같은 판이면 관 순서만 다른 것도 같은 판으로 본다
// 관 하나를 숫자 하나로 (칸 수와 색을 16진 자리로 - 4칸·12색이라 겹치지 않는다). 글자 이어 붙이기보다 30% 남짓 빠르다
const tubeCode = (t) => {
  let v = t.length
  for (let k = 0; k < t.length; k++) v = v * 16 + t[k]
  return v
}
const keyOf = (tubes) => tubes.map(tubeCode).sort((a, b) => a - b).join()

// 지금 판에서 해 볼 만한 부음을 좋아 보이는 순서로. 뻔히 쓸모없는 것(한 색뿐인 관을 빈 관에 옮기기,
// 빈 관 여럿 중 두 번째 이후)은 뺀다
function candidates(tubes, cap) {
  const list = []
  for (let f = 0; f < tubes.length; f++) {
    const a = tubes[f]
    if (!a.length || isDone(a, cap)) continue
    const run = runOf(a)
    const whole = run === a.length
    let triedEmpty = false
    for (let t = 0; t < tubes.length; t++) {
      const n = pourAmount(tubes, f, t, cap)
      if (!n) continue
      const b = tubes[t]
      let score
      if (!b.length) {
        if (whole || triedEmpty) continue
        triedEmpty = true
        score = n === run ? 1 : 0
      } else {
        score = 3
        if (b.length + n === cap && oneColor(b)) score += 4 // 관 하나가 끝난다
        if (n === run) score += 2 // 이어진 칸을 다 옮긴다
        if (oneColor(b)) score += 1 // 한 색 관에 쌓는다
        if (n === run && a.length === run) score += 1 // 붓는 관이 빈다
      }
      list.push([score, f, t, n])
    }
  }
  list.sort((x, y) => y[0] - x[0] || x[1] - y[1] || x[2] - y[2])
  return list
}

/**
 * 판을 끝까지 푸는 부음 순서를 찾는다 (깊이 우선 + 본 판 기억). 가장 짧은 풀이는 아니다.
 * 결과: { ok: true, moves: [[from, to]…], visited } · 풀 수 없으면 { ok: false, visited } · 상한을 넘으면 { ok: false, aborted: true, visited }
 */
export function solve(start, cap = CAP, limit = SOLVE_LIMIT) {
  const tubes = start.map((t) => t.slice())
  if (isSolved(tubes, cap)) return { ok: true, moves: [], visited: 0 }
  const seen = new Set([keyOf(tubes)])
  const stack = [{ list: candidates(tubes, cap), i: 0, move: null }]
  let visited = 1
  while (stack.length) {
    const top = stack[stack.length - 1]
    if (top.i >= top.list.length) {
      stack.pop()
      if (top.move) {
        const [f, t, n] = top.move // 되돌린다
        for (let k = 0; k < n; k++) tubes[f].push(tubes[t].pop())
      }
      continue
    }
    const [, f, t, n] = top.list[top.i++]
    for (let k = 0; k < n; k++) tubes[t].push(tubes[f].pop())
    const key = keyOf(tubes)
    if (seen.has(key)) {
      for (let k = 0; k < n; k++) tubes[f].push(tubes[t].pop())
      continue
    }
    seen.add(key)
    if (++visited > limit) return { ok: false, aborted: true, visited }
    if (isSolved(tubes, cap)) {
      const moves = stack.slice(1).map((s) => [s.move[0], s.move[1]])
      moves.push([f, t])
      return { ok: true, moves, visited }
    }
    stack.push({ list: candidates(tubes, cap), i: 0, move: [f, t, n] })
  }
  return { ok: false, visited }
}

/* ---------- 판 만들기 ---------- */

// 색 칸을 섞어 관에 나눠 담는다. 처음부터 한 색으로 끝난 관, 맨 위 세 칸이 한 색인 관은 다시 섞는다
function deal(spec, rand) {
  for (;;) {
    const units = []
    for (let c = 0; c < spec.colors; c++) for (let k = 0; k < CAP; k++) units.push(c)
    for (let i = units.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[units[i], units[j]] = [units[j], units[i]]
    }
    const tubes = []
    for (let c = 0; c < spec.colors; c++) tubes.push(units.slice(c * CAP, (c + 1) * CAP))
    if (tubes.some((t) => runOf(t) >= CAP - 1)) continue
    for (let e = 0; e < spec.empties; e++) tubes.push([])
    return tubes
  }
}

const cache = new Map() // 단계 → 판 (최근 몇 개만)
const cache90 = new Map() // 90초 단계 → 판
const CACHE_SIZE = 3

function generateFor(spec, boards) {
  const hit = boards.get(spec.level)
  if (hit) return { ...hit, tubes: hit.tubes.map((t) => t.slice()) }
  const rand = makeRand(spec.seed)
  let best = null
  for (let k = 0; k < spec.tries || !best; k++) {
    const tubes = deal(spec, rand)
    const res = solve(tubes)
    if (!res.ok) continue
    // 풀이를 찾느라 본 판이 많을수록 까다로운 판이다 (같으면 풀이가 긴 쪽)
    const score = res.visited * 1000 + res.moves.length
    if (!best || score > best.score) best = { tubes, score, steps: res.moves.length }
  }
  const board = { level: spec.level, tubes: best.tubes, steps: best.steps }
  boards.set(spec.level, board)
  while (boards.size > CACHE_SIZE) boards.delete(boards.keys().next().value)
  return { ...board, tubes: board.tubes.map((t) => t.slice()) }
}

/** 단계 번호로 판을 만든다. 같은 단계는 언제나 같은 판 */
export const generate = (level) => generateFor(levelSpec(level), cache)

/** 90초 단계 판. 연습 판과 씨앗이 달라 같은 단계라도 다른 판이고, 전원에게는 같은 판이다 */
export const generate90 = (stage) => generateFor(levelSpec90(stage), cache90)

/** 다음 단계 판을 미리 만들어 둔다 (화면이 쉴 때) */
export function prepare(level) {
  generate(level)
}

/** 다음 90초 단계 판을 미리 만들어 둔다 */
export function prepare90(stage) {
  generate90(stage)
}

/* ---------- 한 판 ---------- */

export function createGame(level) {
  const spec = levelSpec(level)
  return gameOf(spec, generate(spec.level).tubes)
}

/** 90초 모드 새 판 */
export function createGame90(stage) {
  const spec = levelSpec90(stage)
  return gameOf(spec, generate90(spec.level).tubes)
}

// 단계 규칙과 관으로 처음 상태의 판을 만든다 (판을 새로 만들지는 않는다 - restore 가 저장된 관으로도 쓴다)
function gameOf(spec, tubes) {
  return {
    level: spec.level,
    colors: spec.colors,
    tubes,
    // 관마다 바닥에서 몇 칸이 가려져 있는지. 가린 판은 처음에 맨 위 칸만 보인다
    hide: tubes.map((t) => (spec.hidden ? Math.max(0, t.length - 1) : 0)),
    hidden: spec.hidden,
    history: [], // [from, to, 옮긴 칸 수]
    moves: 0,
    undos: spec.undos,
    maxUndos: spec.undos,
    hints: spec.hints,
    maxHints: spec.hints,
    extra: spec.extra,
    added: 0, // 더 놓은 빈 관 수
    plan: null, // 힌트가 찾은 길 (저장하지 않는다)
    won: false,
    over: false, // 시간이 다 됐다 (전문가 모드)
  }
}

/* ---------- 전문가 모드 시간 ---------- */

/** 색 하나에 주는 시간(초) */
export const secondsPerColor = (level) => Math.max(MIN_TIME_PER_COLOR, TIME_PER_COLOR * (1 - TIME_DROP) ** (levelSpec(level).level - 1))

/** 이 단계의 제한 시간(초, 올림) */
export function timeLimit(level) {
  const spec = levelSpec(level)
  return Math.ceil(spec.colors * secondsPerColor(spec.level) * (spec.hidden ? HIDDEN_TIME : 1))
}

/** 관 하나를 처음 다 채우면 더 받는 시간(초) */
export const bonusSeconds = (level) => secondsPerColor(level) * TIME_BONUS

/** 시간이 다 됐다. 이미 끝난 판이면 false */
export function expire(game) {
  if (game.won || game.over) return false
  game.over = true
  game.plan = null
  return true
}

/** 같은 단계를 처음부터 */
export const restart = (game) => createGame(game.level)

/** 90초 같은 단계를 처음부터 */
export const restart90 = (game) => createGame90(game.level)

/** 이 관이 지금 더 손댈 일 없이 끝났나 */
export const tubeDone = (game, i) => isDone(game.tubes[i])

/** 부을 수 있는 곳이 하나라도 있나 (같은 색끼리 오가기만 하는 판은 못 가른다 - 그건 힌트가 알려 준다) */
export function hasMove(game) {
  const { tubes } = game
  for (let f = 0; f < tubes.length; f++) {
    if (isDone(tubes[f])) continue
    for (let t = 0; t < tubes.length; t++) {
      if (!pourAmount(tubes, f, t)) continue
      // 한 색뿐인 관을 빈 관으로 옮기는 건 아무것도 안 바뀐다
      if (!tubes[t].length && oneColor(tubes[f])) continue
      return true
    }
  }
  return false
}

/**
 * from 관을 to 관에 붓는다. 부을 수 없으면 null.
 * 결과: { color, amount, done: to 관이 끝났나 }
 */
export function pour(game, from, to) {
  if (game.won || game.over) return null
  const n = pourAmount(game.tubes, from, to)
  if (!n) return null
  const a = game.tubes[from]
  const b = game.tubes[to]
  const color = topOf(a)
  for (let k = 0; k < n; k++) b.push(a.pop())
  // 붓고 나서 맨 위가 된 칸은 보인다 (한 번 보인 칸은 다시 가려지지 않는다)
  game.hide[from] = Math.max(0, Math.min(game.hide[from], a.length - 1))
  game.history.push([from, to, n])
  game.moves += 1
  game.won = isSolved(game.tubes)
  return { color, amount: n, done: isDone(b) }
}

/** 마지막 부음을 되돌린다. 되돌릴 게 없거나 횟수를 다 쓰면 null */
export function undo(game) {
  if (game.won || game.over || game.undos <= 0 || !game.history.length) return null
  const [from, to, n] = game.history.pop()
  const a = game.tubes[from]
  const b = game.tubes[to]
  for (let k = 0; k < n; k++) a.push(b.pop())
  game.undos -= 1
  return { from, to, amount: n }
}

/** 빈 관을 하나 더 놓는다 (단계마다 game.extra 번). 놓았으면 true */
export function addTube(game) {
  if (game.won || game.over || game.extra <= 0) return false
  game.tubes.push([])
  game.hide.push(0)
  game.extra -= 1
  game.added += 1
  return true
}

// 관 순서까지 그대로인 판 모양 (힌트가 찾은 길을 그대로 따라왔는지 볼 때)
const exactKey = (tubes) => tubes.map((t) => t.join(',')).join('|')

/**
 * 힌트: 지금 판에서 끝까지 풀리는 길의 첫 부음. 힌트를 쓰면 game.hints 가 준다.
 * 찾은 길은 기억해 두고, 힌트대로 부어 그 길 위에 있으면 다음 힌트도 같은 길에서 준다
 * (매번 새로 찾으면 두 관 사이를 오가는 힌트가 나올 수 있다).
 * 결과: { from, to } · 힌트가 없으면 null · 이 판에서는 더 풀 수 없으면 { stuck: true } (힌트는 줄지 않는다)
 */
export function useHint(game) {
  if (game.won || game.over || game.hints <= 0) return null
  let moves = game.plan?.key === exactKey(game.tubes) ? game.plan.moves : null
  if (!moves?.length) {
    const res = solve(game.tubes)
    if (!res.ok || !res.moves.length) return { stuck: true, aborted: !!res.aborted }
    moves = res.moves
  }
  game.hints -= 1
  const [from, to] = moves[0]
  // 이 수를 둔 뒤의 판 모양과 남은 길
  const after = game.tubes.map((t) => t.slice())
  const n = pourAmount(after, from, to)
  for (let k = 0; k < n; k++) after[to].push(after[from].pop())
  game.plan = { key: exactKey(after), moves: moves.slice(1) }
  return { from, to }
}

/* ---------- 저장 ---------- */

/** 하던 판을 저장할 꼴로 (단계·관·가림·되돌리기 기록·남은 도움) */
export function snapshot(game) {
  return {
    v: 1,
    level: game.level,
    tubes: game.tubes.map((t) => t.slice()),
    hide: game.hide.slice(),
    history: game.history.map((m) => m.slice()),
    moves: game.moves,
    undos: game.undos,
    hints: game.hints,
    extra: game.extra,
    added: game.added,
  }
}

/** 새 판으로 시작할 단계만 남긴다 (판은 만들지 않는다) */
export const freshSnapshot = (level) => ({ v: 1, level: levelSpec(level).level })

const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi

/** 저장한 꼴을 판으로 되살린다. 단계만 있거나 맞지 않으면 null (그때는 그 단계를 새로 연다) */
export function restore(saved) {
  if (!saved || saved.v !== 1 || !isInt(saved.level, 1, MAX_LEVEL) || !Array.isArray(saved.tubes)) return null
  // 규칙만 보고 검사한다 - 판을 새로 만들지 않는다 (만들어 봐야 저장된 관으로 덮어쓴다)
  const spec = levelSpec(saved.level)
  const game = gameOf(spec, [])
  const { tubes, hide, history } = saved
  const added = saved.added
  if (!isInt(added, 0, game.extra) || tubes.length !== spec.colors + spec.empties + added) return null
  // 색마다 정확히 CAP 칸, 관마다 CAP 칸 이하
  const count = new Array(game.colors).fill(0)
  for (const t of tubes) {
    if (!Array.isArray(t) || t.length > CAP) return null
    for (const c of t) {
      if (!isInt(c, 0, game.colors - 1)) return null
      count[c] += 1
    }
  }
  if (count.some((n) => n !== CAP)) return null
  if (!Array.isArray(hide) || hide.length !== tubes.length || hide.some((h, i) => !isInt(h, 0, Math.max(0, tubes[i].length - 1)))) return null
  if (!Array.isArray(history) || history.some((m) => !Array.isArray(m) || !isInt(m[0], 0, tubes.length - 1) || !isInt(m[1], 0, tubes.length - 1) || !isInt(m[2], 1, CAP))) return null
  if (!isInt(saved.moves, 0, 1e6) || !isInt(saved.undos, 0, game.maxUndos) || !isInt(saved.hints, 0, game.maxHints)) return null
  if (isSolved(tubes)) return null // 다 푼 판은 저장할 때 다음 단계로 넘긴다
  return {
    ...game,
    tubes: tubes.map((t) => t.slice()),
    hide: hide.slice(),
    history: history.map((m) => m.slice()),
    moves: saved.moves,
    undos: saved.undos,
    hints: saved.hints,
    extra: game.extra - added,
    added,
  }
}
