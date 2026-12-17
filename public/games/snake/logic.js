// 봄날 뱀 게임 - 규칙 (화면 없이 돈다. ui.js 와 tests/snake.test.js 가 같이 쓴다)
//
// 판은 N×N 칸. 단계마다 판 모양(도형)이 바뀌고, 모양 밖은 벽이다.
// 사과는 1단계 5개에서 단계마다 1개씩 늘어 20개까지. 판 위 사과를 다 먹으면 다음 단계.
// 뱀은 단계마다 3칸에서 다시 시작하고, 사과 하나에 한 칸씩 길어진다.
// 5·10·15·20단계(5의 배수)에는 판 가운데에 구멍(함정)이 있다.
// 20단계마다 한 바퀴 - 21단계부터 모양이 처음부터 다시 돌고 빠르기가 10%씩 오른다.
// 벽·구멍·제 몸에 부딪히면 하트 하나를 잃고 그 단계를 처음부터. 하트가 다 떨어지면 끝.
//
// 메인 모드는 90초: 1단계부터 전체 90초 카운트다운(ui.js, js/ninety.js) 안에 단계를 이어 가며 점수로 겨룬다.
// 사과 자리는 고정 씨앗이라 전원에게 같고, 단계마다 6%씩 빨라진다. 오늘의 90초는 날짜 씨앗으로 그날만 같은 판.
// 기존 보통 모드는 연습(순위 제외)으로 남는다 - 연습은 사과 자리가 판마다 새로 정해지고, 20단계 한 바퀴마다 빨라진다.

export const N = 21 // 판 한 변 칸 수 (가운데 칸이 있게 홀수)
export const START_LEN = 3
export const START_APPLES = 5
export const MAX_APPLES = 20
export const HEARTS = 3
export const LAP = 20 // 이만큼 단계마다 한 바퀴 - 빨라진다
export const LAP_SPEEDUP = 1.1 // 연습: 한 바퀴마다 10%
export const SPEED90_STEP = 1.06 // 90초: 단계마다 6%씩
export const SPEED90_MAX = 2 // 90초 빠르기 상한 (무상한 가속 방지 - 90초 안에 닿을 단계보다 넉넉히 위)
export const BASE_TICK = 0.16 // 1단계에서 한 칸 가는 데 걸리는 초
export const SEED90 = 0x905a4e // 90초 사과 씨앗. 고정이라 전원에게 같은 사과 자리
export const COMBO_WINDOW_MS = 2800 // 이 안에 다음 사과를 먹으면 연속(콤보)으로 센다

/** 90초 점수표. 시간 보너스는 없고 단계 통과 점수가 그 몫을 한다 - 총 90초 상한 보장 */
export const SCORE90 = { apple: 10, comboStep: 5, comboMax: 25, clearPerStage: 100, heart: 50 }

/** 연속 n개째 사과에 더 붙는 콤보 점수: 5×(연속−1), 상한 25 */
export const comboBonus90 = (combo) => Math.min(SCORE90.comboMax, SCORE90.comboStep * Math.max(0, combo - 1))
/** 90초 단계 통과 점수 */
export const clearBonus90 = (stage) => SCORE90.clearPerStage * stage
/** 90초 최종 점수: 모은 점수 + 남은 하트 50점씩 */
export const finalScore90 = (g) => g.score + Math.max(0, g.hearts) * SCORE90.heart
/** 90초 규칙으로 도는 모드인가 (90초·오늘의 90초) */
export const isTimedMode = (mode) => mode === '90s' || mode === 'daily'
export const TRAP_EVERY = 5
export const TRAP_SIZE = 3 // 가운데 구멍 한 변 칸 수
export const APPLE_POINTS = 10

// 칸 값
export const OUT = 0 // 벽 (모양 밖)
export const FLOOR = 1
export const HOLE = 2

export const DIRS = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
}
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' }

// 오각별 꼭짓점 (바깥 반지름 1.05, 안쪽 0.48, 위가 꼭지)
const STAR = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 0.48 : 1.05
  const a = -Math.PI / 2 + (i * Math.PI) / 5
  return [r * Math.cos(a), r * Math.sin(a) + 0.08]
})
function inPoly(pts, x, y) {
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i]
    const [xj, yj] = pts[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
const polygon = (sides, r, turn = 0) =>
  Array.from({ length: sides }, (_, i) => {
    const a = turn + (i * 2 * Math.PI) / sides
    return [r * Math.cos(a), r * Math.sin(a)]
  })
const HEX = polygon(6, 1.04)
const OCT = polygon(8, 1.04, Math.PI / 8)

// x·y 는 판 가운데가 0, 가장자리가 ±1. 모양 안이면 true
// 5의 배수 단계(가운데 구멍)에는 가운데가 꽉 찬 모양이 오도록 차례를 맞췄다 (5번째·10번째)
export const SHAPES = [
  { key: 'square', name: '네모', inside: (x, y) => Math.abs(x) <= 0.92 && Math.abs(y) <= 0.92 },
  { key: 'circle', name: '동그라미', inside: (x, y) => x * x + y * y <= 1.0 },
  { key: 'diamond', name: '마름모', inside: (x, y) => Math.abs(x) + Math.abs(y) <= 1.08 },
  { key: 'cross', name: '십자', inside: (x, y) => (Math.abs(x) <= 0.42 || Math.abs(y) <= 0.42) && Math.abs(x) <= 0.97 && Math.abs(y) <= 0.97 },
  { key: 'hexagon', name: '육각형', inside: (x, y) => inPoly(HEX, x, y) },
  {
    key: 'heart', name: '하트',
    inside: (x, y) => {
      const X = x * 1.15
      const Y = 0.25 - y * 1.12
      const q = X * X + Y * Y - 1
      return q * q * q - X * X * Y * Y * Y <= 0
    },
  },
  { key: 'triangle', name: '세모', inside: (x, y) => y >= -0.98 && y <= 0.86 && Math.abs(x) <= ((y + 0.98) / 1.84) * 1.08 + 0.06 },
  { key: 'ring', name: '도넛', inside: (x, y) => x * x + y * y <= 1.0 && x * x + y * y >= 0.36 * 0.36 },
  { key: 'star', name: '별', inside: (x, y) => inPoly(STAR, x, y) },
  { key: 'octagon', name: '팔각형', inside: (x, y) => inPoly(OCT, x, y) },
]

/** 이 단계의 판 모양 - 10가지가 차례로, 20단계 한 바퀴에 두 번 돈다 */
export const shapeOf = (stage) => SHAPES[(stage - 1) % SHAPES.length]
/** 이 단계에서 먹어야 할 사과 수: 5, 6, 7 … 20 */
export const applesOf = (stage) => Math.min(MAX_APPLES, START_APPLES + stage - 1)
/** 가운데 구멍이 있는 단계인가 (5의 배수) */
export const hasTrap = (stage) => stage % TRAP_EVERY === 0
/** 몇 번째 바퀴인가 (1~20단계가 1바퀴) */
export const lapOf = (stage) => Math.floor((stage - 1) / LAP) + 1
/** 빠르기 배수 - 90초는 단계마다 6%씩(상한 SPEED90_MAX), 연습은 한 바퀴(20단계)마다 10%씩 */
export const speedOf = (stage, mode = 'practice') =>
  isTimedMode(mode)
    ? Math.min(SPEED90_MAX, SPEED90_STEP ** Math.max(0, stage - 1))
    : LAP_SPEEDUP ** (lapOf(stage) - 1)
/** 한 칸 가는 데 걸리는 초 */
export const tickOf = (stage, mode = 'practice') => BASE_TICK / speedOf(stage, mode)

const at = (x, y) => y * N + x
const inBoard = (x, y) => x >= 0 && y >= 0 && x < N && y < N

/** 가운데 구멍 칸들 (함정 단계가 아니면 빈 목록) */
export function holeCells(stage) {
  if (!hasTrap(stage)) return []
  const from = (N - TRAP_SIZE) / 2
  const cells = []
  for (let y = from; y < from + TRAP_SIZE; y++) for (let x = from; x < from + TRAP_SIZE; x++) cells.push([x, y])
  return cells
}

// 뱀이 출발할 자리: 가운데 줄보다 조금 아래에서, 오른쪽으로 길게 빈 칸이 이어지는 곳
// 꼬리 2칸 + 머리 + 앞으로 5칸이 모두 바닥이어야 한다 (출발하자마자 벽에 박지 않게)
const RUN = START_LEN + 5
function findStart(grid) {
  const mid = (N - 1) / 2
  const rows = Array.from({ length: N }, (_, y) => y).sort((a, b) => Math.abs(a - mid - 4) - Math.abs(b - mid - 4) || b - a)
  for (const y of rows) {
    let run = 0
    for (let x = 0; x < N; x++) {
      run = grid[at(x, y)] === FLOOR ? run + 1 : 0
      if (run >= RUN) {
        const tailX = x - RUN + 1
        // 몸은 머리부터: [머리, …, 꼬리]
        const body = Array.from({ length: START_LEN }, (_, i) => ({ x: tailX + START_LEN - 1 - i, y }))
        return { body, dir: 'right' }
      }
    }
  }
  return null
}

/** 바닥 이웃 수 (위아래양옆) */
export function floorNeighbors(grid, x, y) {
  let n = 0
  for (const { dx, dy } of Object.values(DIRS)) {
    const nx = x + dx
    const ny = y + dy
    if (inBoard(nx, ny) && grid[at(nx, ny)] === FLOOR) n += 1
  }
  return n
}

// 폭 한 칸짜리 막다른 길(별 끝·세모 꼭지)은 벽으로 바꾼다.
// 그런 데 사과가 있으면 뱀이 들어갔다 돌아 나올 수 없어 반드시 부딪힌다
function pruneDeadEnds(grid) {
  let changed = true
  while (changed) {
    changed = false
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (grid[at(x, y)] === FLOOR && floorNeighbors(grid, x, y) <= 1) {
          grid[at(x, y)] = OUT
          changed = true
        }
      }
    }
  }
}

/** 단계 판: 칸 값(grid), 뱀 출발 자리. 출발 자리에서 닿지 않는 바닥은 벽으로 바꾼다 (사과가 갇히지 않게) */
export function buildBoard(stage) {
  const shape = shapeOf(stage)
  const grid = new Uint8Array(N * N)
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const fx = (x + 0.5 - N / 2) / (N / 2)
      const fy = (y + 0.5 - N / 2) / (N / 2)
      if (shape.inside(fx, fy)) grid[at(x, y)] = FLOOR
    }
  }
  for (const [x, y] of holeCells(stage)) grid[at(x, y)] = HOLE
  pruneDeadEnds(grid)
  const start = findStart(grid)
  if (!start) throw new Error(`${stage}단계(${shape.name})에 뱀이 출발할 자리가 없다`)
  // 출발 자리에서 이어진 바닥만 남긴다
  const seen = new Uint8Array(N * N)
  const queue = [start.body[0]]
  seen[at(start.body[0].x, start.body[0].y)] = 1
  while (queue.length) {
    const { x, y } = queue.pop()
    for (const { dx, dy } of Object.values(DIRS)) {
      const nx = x + dx
      const ny = y + dy
      if (!inBoard(nx, ny) || seen[at(nx, ny)] || grid[at(nx, ny)] !== FLOOR) continue
      seen[at(nx, ny)] = 1
      queue.push({ x: nx, y: ny })
    }
  }
  for (let i = 0; i < grid.length; i++) if (grid[i] === FLOOR && !seen[i]) grid[i] = OUT
  return { grid, start, shape }
}

/** 칸 값 (판 밖은 벽) */
export const cellAt = (g, x, y) => (inBoard(x, y) ? g.grid[at(x, y)] : OUT)

/** 바닥 칸 수 */
export const floorCount = (grid) => grid.reduce((n, v) => n + (v === FLOOR ? 1 : 0), 0)

// 사과를 놓는다. 뱀 몸과 출발 직후 지나갈 앞 3칸은 피한다
function placeApples(g, count) {
  const blocked = new Set(g.body.map((p) => at(p.x, p.y)))
  const head = g.body[0]
  const { dx, dy } = DIRS[g.dir]
  for (let i = 1; i <= 3; i++) blocked.add(at(head.x + dx * i, head.y + dy * i))
  const free = []
  for (let i = 0; i < g.grid.length; i++) if (g.grid[i] === FLOOR && !blocked.has(i)) free.push(i)
  const apples = []
  for (let k = 0; k < count && free.length; k++) {
    const pick = Math.floor(g.rng() * free.length)
    const i = free[pick]
    free[pick] = free[free.length - 1]
    free.pop()
    apples.push({ x: i % N, y: Math.floor(i / N) })
  }
  return apples
}

/**
 * 새 게임. stage 를 주면 그 단계부터 (이어하기 - 명예의 전당에는 안 올라간다)
 * phase: ready(첫 방향을 기다림) → playing → cleared(다 먹음) / dead(하트를 잃음) / over(끝)
 */
export function createGame({ stage = 1, mode = 'practice', rng = Math.random, hearts = HEARTS, seed = null } = {}) {
  // 90초는 고정 씨앗(전원 같은 사과 자리), 오늘의 90초는 부르는 쪽이 날짜 씨앗을 넘긴다
  const g = {
    mode, rng, hearts, score: 0, eaten: 0, fromStage: stage,
    seed: seed ?? (mode === '90s' ? SEED90 : null),
    is90: isTimedMode(mode), combo: 0, lastEatAt: -Infinity, timeUp: false,
    stageStartScore: 0, stageStartEaten: 0,
  }
  setStage(g, stage)
  return g
}

function setStage(g, stage) {
  const { grid, start, shape } = buildBoard(stage)
  Object.assign(g, {
    stage, grid, shape,
    body: start.body.map((p) => ({ ...p })),
    dir: start.dir,
    queue: [], // 아직 꺾지 않은 방향 (빨리 두 번 눌러도 둘 다 먹게 2개까지)
    grow: 0,
    phase: 'ready',
    goal: applesOf(stage),
    crash: null, // 무엇에 부딪혔나 (wall·hole·self)
  })
  g.stageStartScore = g.score
  g.stageStartEaten = g.eaten
  // 씨앗이 있으면 단계마다 같은 씨앗에서 새로 뽑는다 - 하트를 잃고 다시 해도, 누가 해도 사과 자리가 같다
  if (g.seed != null) g.rng = seededRng(g.seed * 1000 + stage)
  g.apples = placeApples(g, g.goal)
}

/** 늘 같은 순서로 나오는 난수 (오늘의 판·테스트) */
export function seededRng(seed) {
  let s = seed >>> 0 || 1
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

/** 날짜(YYYYMMDD 숫자)로 오늘의 판 씨앗을 만든다 */
export const daySeed = (ymd) => (Number(ymd) * 2654435761) >>> 0

/** 다음 단계로 (cleared 뒤) */
export function nextStage(g) {
  if (g.phase !== 'cleared') return
  setStage(g, g.stage + 1)
}

/** 하트를 잃은 단계를 처음부터 (dead 뒤). 90초는 그 단계에서 번 점수를 되돌린다 - 사과를 다시 먹어 두 번 세지 않게 */
export function retryStage(g) {
  if (g.phase !== 'dead') return
  if (g.is90) {
    g.score = g.stageStartScore
    g.eaten = g.stageStartEaten
  }
  setStage(g, g.stage)
}

/** 90초가 다 됐다. 이미 끝난 판이면 false. 남은 하트 점수는 finalScore90 가 더한다 */
export function expire90(g) {
  if (g.phase === 'over') return false
  g.timeUp = true
  g.phase = 'over'
  return true
}

/** 방향을 넣는다. 지금 가는 쪽과 반대(제 몸 쪽)나 같은 쪽은 무시. ready 면 출발한다 */
export function turn(g, dir) {
  if (!DIRS[dir]) return false
  if (g.phase !== 'ready' && g.phase !== 'playing') return false
  const last = g.queue.length ? g.queue[g.queue.length - 1] : g.dir
  if (dir === OPPOSITE[last] || (dir === last && g.phase === 'playing')) return false
  if (g.phase === 'ready') {
    // 출발 방향이 몸 쪽이면 무시 (첫 칸이 제 몸)
    if (dir === OPPOSITE[g.dir]) return false
    g.dir = dir
    g.queue = []
    g.phase = 'playing'
    return true
  }
  if (g.queue.length >= 2) return false
  g.queue.push(dir)
  return true
}

/** 지금 방향 그대로 출발 (시작 버튼·화면 톡) */
export function go(g) {
  if (g.phase !== 'ready') return false
  g.phase = 'playing'
  return true
}

/**
 * 한 칸 간다. 일어난 일을 돌려준다: 'move' | 'eat' | 'clear' | 'die' | 'over' | null(멈춰 있음)
 */
/** nowMs: 콤보 판정에 쓰는 시계 (ui 가 뱀이 움직인 시간만 쌓아 넘긴다 - 멈춘 동안은 콤보가 끊기지 않는다) */
export function tick(g, nowMs = null) {
  if (g.phase !== 'playing') return null
  if (g.queue.length) g.dir = g.queue.shift()
  const { dx, dy } = DIRS[g.dir]
  const head = g.body[0]
  const nx = head.x + dx
  const ny = head.y + dy
  const cell = cellAt(g, nx, ny)
  const appleAt = g.apples.findIndex((a) => a.x === nx && a.y === ny)
  const willGrow = g.grow > 0 || appleAt >= 0
  // 꼬리 끝 칸은 이번에 비켜나니 부딪히지 않는다 (길어지는 중이면 그대로 남는다)
  const bodyHit = g.body.some((p, i) => p.x === nx && p.y === ny && (willGrow || i < g.body.length - 1))
  if (cell !== FLOOR || bodyHit) {
    g.crash = cell === HOLE ? 'hole' : cell === OUT ? 'wall' : 'self'
    g.combo = 0
    g.hearts -= 1
    g.phase = g.hearts > 0 ? 'dead' : 'over'
    return g.phase === 'over' ? 'over' : 'die'
  }
  g.body.unshift({ x: nx, y: ny })
  if (appleAt >= 0) {
    g.apples.splice(appleAt, 1)
    g.grow += 1
    g.eaten += 1
    if (g.is90) {
      g.combo = nowMs != null && nowMs - g.lastEatAt < COMBO_WINDOW_MS ? g.combo + 1 : 1
      if (nowMs != null) g.lastEatAt = nowMs
      g.score += SCORE90.apple + comboBonus90(g.combo)
    } else {
      g.score += APPLE_POINTS
    }
  }
  if (g.grow > 0) g.grow -= 1
  else g.body.pop()
  if (appleAt < 0) return 'move'
  if (g.apples.length) return 'eat'
  g.score += g.is90 ? clearBonus90(g.stage) : stageBonus(g.stage)
  g.phase = 'cleared'
  return 'clear'
}

/** 연습에서 단계를 깨면 더 주는 점수 - 단계 × 10 (90초는 clearBonus90) */
export const stageBonus = (stage) => stage * 10

/** 남은 사과 수 */
export const applesLeft = (g) => g.apples.length
