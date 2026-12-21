// 봄날 꽃밭 - 규칙과 문제 만들기 (DOM 없음. 화면은 ui.js)
//
// 판은 n×n, 색 화단 n개로 나뉜다. 꽃을 n송이 심는다:
//   1) 화단마다 한 송이  2) 가로줄·세로줄마다 한 송이  3) 꽃끼리 붙으면 안 된다 (대각선 포함 둘레 8칸)
//
// 문제 만들기: 꽃 자리(답)를 먼저 정하고 → 그 자리에서 화단을 넓혀 판을 나누고 →
// 답이 둘 이상이면 다른 답의 꽃 칸 하나를 이웃 화단으로 옮겨 그 답을 깨뜨린다(답이 하나 남을 때까지).
// 그다음 사람이 쓰는 풀이법(logic 풀이)으로 찍지 않고 풀리는지 보고, 필요한 풀이법으로 레벨을 맞춘다.
// 답이 하나뿐인지는 따로 전부 세어 본다(countSolutions) - 테스트도 이것으로 본다.

/* ---------- 난수 (씨앗이 같으면 같은 문제 - 90초 문제는 모두에게 같다) ---------- */

export function seededRng(seed) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), t | 1)
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61)
    return ((r ^ (r >>> 14)) >>> 0) / 2 ** 32
  }
}

const shuffle = (arr, rnd) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

const popcount = (m) => {
  let c = 0
  while (m) {
    m &= m - 1
    c++
  }
  return c
}
const lowBit = (m) => 31 - Math.clz32(m & -m)

/* ---------- 레벨 ---------- */

// 풀이법 단계 (logic 풀이가 쓴 것 중 가장 어려운 것)
//   1 기본: 한 칸만 남은 줄·화단에 심기, 한 줄 안에 갇힌 화단(또는 한 화단 안에 갇힌 줄)으로 지우기
//   2 이웃 보기: 그 칸에 심으면 어떤 화단·줄의 남은 칸이 모두 막힌다 → 그 칸은 아니다
//   3 묶음: 화단 k개가 줄 k개 안에 갇혔다 (또는 그 반대)
//   4 가정: 여기 심어 보면 막다른 길이 나온다 → 아니다 (한 수 앞을 본다)
export const TIERS = 4

// 레벨마다 판 크기와 바라는 풀이법 단계 [가장 쉬운, 가장 어려운]
export const LEVELS = [
  null,
  { size: 5, tier: [1, 1] },
  { size: 6, tier: [1, 1] },
  { size: 6, tier: [2, 2] },
  { size: 7, tier: [1, 2] },
  { size: 7, tier: [2, 3] },
  { size: 8, tier: [1, 2] },
  { size: 8, tier: [3, 3] },
  { size: 9, tier: [2, 3] },
  { size: 9, tier: [3, 4] },
  { size: 10, tier: [3, 4] },
]
export const MAX_LEVEL = LEVELS.length - 1
export const clampLevel = (level) => Math.min(Math.max(level | 0, 1), MAX_LEVEL)
export const sizeOf = (level) => LEVELS[clampLevel(level)].size

/* ---------- 판 모양 ---------- */

// 칸 i 의 둘레 8칸
const ringCache = new Map()
export function ring(n) {
  if (ringCache.has(n)) return ringCache.get(n)
  const out = []
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n)
    const c = i % n
    const list = []
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue
        const rr = r + dr
        const cc = c + dc
        if (rr >= 0 && rr < n && cc >= 0 && cc < n) list.push(rr * n + cc)
      }
    }
    out.push(list)
  }
  ringCache.set(n, out)
  return out
}

// 칸 i 의 상하좌우 (화단은 이것으로 이어져 있어야 한다)
function sides(n, i) {
  const r = Math.floor(i / n)
  const c = i % n
  const list = []
  if (r > 0) list.push(i - n)
  if (r < n - 1) list.push(i + n)
  if (c > 0) list.push(i - 1)
  if (c < n - 1) list.push(i + 1)
  return list
}

/* ---------- 답 세기 (줄마다 꽃 하나, 비트로 빠르게) ---------- */

// regions: 길이 n*n, 화단 번호 0..n-1. limit 개를 찾으면 멈춘다.
// 돌려주는 것: { count, first, second } - first·second 는 찾은 답(줄마다 꽃이 있는 열)
export function countSolutions(n, regions, limit = 2) {
  const found = []
  const cols = new Int8Array(n)
  let count = 0
  const go = (r, usedCols, usedRegs, prevCol) => {
    if (r === n) {
      count++
      if (found.length < 2) found.push(Array.from(cols))
      return count >= limit
    }
    for (let c = 0; c < n; c++) {
      if (usedCols & (1 << c)) continue
      if (prevCol >= 0 && Math.abs(c - prevCol) <= 1) continue
      const reg = regions[r * n + c]
      if (usedRegs & (1 << reg)) continue
      cols[r] = c
      if (go(r + 1, usedCols | (1 << c), usedRegs | (1 << reg), c)) return true
    }
    return false
  }
  go(0, 0, 0, -1)
  return { count, first: found[0] ?? null, second: found[1] ?? null }
}

export const hasUniqueSolution = (n, regions) => countSolutions(n, regions, 2).count === 1

// 답이 규칙에 맞나 (줄마다 열 하나)
export function isValidSolution(n, regions, cols) {
  if (cols.length !== n) return false
  const usedC = new Set()
  const usedR = new Set()
  for (let r = 0; r < n; r++) {
    const c = cols[r]
    if (c < 0 || c >= n || usedC.has(c)) return false
    if (r > 0 && Math.abs(c - cols[r - 1]) <= 1) return false
    usedC.add(c)
    usedR.add(regions[r * n + c])
  }
  return usedR.size === n
}

/* ---------- 만들기 ---------- */

// 꽃 자리: 줄마다 하나, 열이 겹치지 않고, 윗줄 꽃과 붙지 않게
function randomQueens(n, rnd) {
  const cols = new Int8Array(n)
  const go = (r, used) => {
    if (r === n) return true
    for (const c of shuffle([...Array(n).keys()], rnd)) {
      if (used & (1 << c)) continue
      if (r > 0 && Math.abs(c - cols[r - 1]) <= 1) continue
      cols[r] = c
      if (go(r + 1, used | (1 << c))) return true
    }
    return false
  }
  go(0, 0)
  return Array.from(cols)
}

// 꽃 자리마다 화단 하나를 두고, 빈 칸을 이웃 화단에 하나씩 붙여 판을 다 덮는다
function growRegions(n, queens, rnd) {
  const regions = new Int8Array(n * n).fill(-1)
  const size = new Int16Array(n)
  for (let r = 0; r < n; r++) {
    regions[r * n + queens[r]] = r
    size[r] = 1
  }
  let left = n * n - n
  while (left > 0) {
    // 아직 빈 칸 중 화단에 붙은 칸들 - 작은 화단이 조금 더 잘 크게 무게를 둔다
    const options = []
    let total = 0
    for (let i = 0; i < n * n; i++) {
      if (regions[i] >= 0) continue
      for (const j of sides(n, i)) {
        const reg = regions[j]
        if (reg < 0) continue
        const w = 1 / (1 + size[reg] * 0.35)
        options.push([i, reg, w])
        total += w
      }
    }
    let pick = rnd() * total
    let chosen = options[options.length - 1]
    for (const o of options) {
      pick -= o[2]
      if (pick <= 0) {
        chosen = o
        break
      }
    }
    regions[chosen[0]] = chosen[1]
    size[chosen[1]]++
    left--
  }
  return regions
}

// 칸 skip 을 빼면 화단 reg 에서 keep 칸과 떨어지는 칸들 (skip 제외). 다 이어져 있으면 빈 목록
function cutOff(n, regions, reg, skip, keep) {
  const seen = new Uint8Array(n * n)
  seen[keep] = 1
  const stack = [keep]
  while (stack.length) {
    const i = stack.pop()
    for (const j of sides(n, i)) {
      if (j === skip || seen[j] || regions[j] !== reg) continue
      seen[j] = 1
      stack.push(j)
    }
  }
  const lost = []
  for (let i = 0; i < n * n; i++) if (i !== skip && regions[i] === reg && !seen[i]) lost.push(i)
  return lost
}

// 답이 하나가 될 때까지 다른 답을 깨뜨린다. 못 하면 null
// 다른 답의 꽃 칸 x(진짜 답의 꽃이 아닌 칸)를 이웃 화단 B 로 옮기면 그 답은 화단 B 에 꽃이 둘이 되어 깨진다.
// x 를 빼서 원래 화단이 끊기면, 진짜 꽃과 떨어진 쪽 칸들도 x 와 함께 B 로 옮긴다 (화단은 늘 한 덩어리)
function makeUnique(n, regions, queens, rnd, maxSteps = 400) {
  const isQueen = (i) => queens[Math.floor(i / n)] === i % n
  const home = new Int16Array(n) // 화단마다 진짜 꽃 칸
  for (let r = 0; r < n; r++) home[regions[r * n + queens[r]]] = r * n + queens[r]
  for (let step = 0; step < maxSteps; step++) {
    const res = countSolutions(n, regions, 2)
    if (res.count === 1) return regions
    const other = res.first.every((c, r) => c === queens[r]) ? res.second : res.first
    const moves = []
    for (let r = 0; r < n; r++) {
      if (other[r] === queens[r]) continue
      const i = r * n + other[r]
      if (isQueen(i)) continue
      const from = regions[i]
      const targets = new Set()
      for (const j of sides(n, i)) if (regions[j] !== from) targets.add(regions[j])
      if (!targets.size) continue
      const lost = cutOff(n, regions, from, i, home[from])
      for (const to of targets) moves.push([i, to, lost])
    }
    if (!moves.length) return null
    // 덜 떼어 가는 쪽을 더 자주 고른다 (화단 모양이 덜 흔들리게)
    moves.sort((a, b) => a[2].length - b[2].length)
    const small = moves.filter((m) => m[2].length === moves[0][2].length)
    const [i, to, lost] = rnd() < 0.8 ? small[Math.floor(rnd() * small.length)] : moves[Math.floor(rnd() * moves.length)]
    regions[i] = to
    for (const k of lost) regions[k] = to
  }
  return null
}

// 답이 하나뿐인 판 하나 (풀이법 단계는 아직 모른다)
export function makeRaw(n, rnd = Math.random) {
  for (let attempt = 0; attempt < 50; attempt++) {
    const queens = randomQueens(n, rnd)
    const grown = growRegions(n, queens, rnd)
    const regions = makeUnique(n, grown, queens, rnd)
    if (regions) return { n, regions: Array.from(regions), solution: queens }
  }
  throw new Error('판을 못 만들었습니다')
}

/* ---------- 사람처럼 풀기 (찍지 않고) - 레벨 매기기 ---------- */

// 상태: cand[r] = 그 줄에서 아직 꽃이 될 수 있는 열 비트, queen[r] = 심은 열(-1 아직)
function startState(n) {
  const all = (1 << n) - 1
  return { n, cand: Array(n).fill(all), queen: Array(n).fill(-1) }
}
const cloneState = (s) => ({ n: s.n, cand: s.cand.slice(), queen: s.queen.slice() })

// 단위(줄·열·화단)마다 남은 후보 칸 목록
function unitCells(s, regions) {
  const n = s.n
  const rows = Array.from({ length: n }, () => [])
  const cols = Array.from({ length: n }, () => [])
  const regs = Array.from({ length: n }, () => [])
  for (let r = 0; r < n; r++) {
    let m = s.cand[r]
    while (m) {
      const c = lowBit(m)
      m &= m - 1
      const i = r * n + c
      rows[r].push(i)
      cols[c].push(i)
      regs[regions[i]].push(i)
    }
  }
  return { rows, cols, regs }
}

const killCell = (s, i) => {
  const r = Math.floor(i / s.n)
  const c = i % s.n
  if (!(s.cand[r] & (1 << c))) return false
  s.cand[r] &= ~(1 << c)
  return true
}

// 꽃을 심고 막히는 칸을 지운다
function plant(s, regions, i) {
  const n = s.n
  const r = Math.floor(i / n)
  const c = i % n
  s.queen[r] = c
  const reg = regions[i]
  for (let k = 0; k < n * n; k++) {
    if (k === i) continue
    const kr = Math.floor(k / n)
    const kc = k % n
    if (kr === r || kc === c || regions[k] === reg || (Math.abs(kr - r) <= 1 && Math.abs(kc - c) <= 1)) killCell(s, k)
  }
  s.cand[r] = 1 << c
}

// 막다른 길: 꽃이 없는데 후보도 없는 줄·열·화단이 있다
function broken(s, regions, units = unitCells(s, regions)) {
  const n = s.n
  const placedCols = new Set()
  const placedRegs = new Set()
  for (let r = 0; r < n; r++) {
    if (s.queen[r] >= 0) {
      placedCols.add(s.queen[r])
      placedRegs.add(regions[r * n + s.queen[r]])
    }
  }
  for (let k = 0; k < n; k++) {
    if (!units.rows[k].length) return true
    if (!units.cols[k].length && !placedCols.has(k)) return true
    if (!units.regs[k].length && !placedRegs.has(k)) return true
  }
  return false
}

const solvedState = (s) => s.queen.every((c) => c >= 0)

// 1단계: 하나만 남은 단위에 심기
function stepSingles(s, regions) {
  const units = unitCells(s, regions)
  for (const list of [...units.rows, ...units.cols, ...units.regs]) {
    if (list.length !== 1) continue
    const i = list[0]
    if (s.queen[Math.floor(i / s.n)] >= 0) continue
    plant(s, regions, i)
    return true
  }
  return false
}

// 단위 묶음: A 쪽 단위 k개의 후보가 B 쪽 단위 k개 안에 다 들어 있으면, 그 B 단위들의 나머지 칸을 지운다
function lockSets(s, regions, maxK) {
  const n = s.n
  const units = unitCells(s, regions)
  const rowOf = (i) => Math.floor(i / n)
  const colOf = (i) => i % n
  const regOf = (i) => regions[i]
  const kinds = [
    [units.regs, rowOf, units.rows],
    [units.regs, colOf, units.cols],
    [units.rows, regOf, units.regs],
    [units.cols, regOf, units.regs],
  ]
  for (const [from, key, to] of kinds) {
    // 아직 꽃이 없는 단위만 (후보가 2칸 이상)
    const open = []
    for (let a = 0; a < n; a++) {
      if (from[a].length < 2) continue
      let m = 0
      for (const i of from[a]) m |= 1 << key(i)
      open.push([a, m])
    }
    for (let k = 1; k <= Math.min(maxK, open.length - 1); k++) {
      const pickSet = (start, depth, members, mask) => {
        if (depth === k) {
          if (popcount(mask) !== k) return false
          let changed = false
          const inSet = new Set(members)
          let mm = mask
          while (mm) {
            const b = lowBit(mm)
            mm &= mm - 1
            for (const i of to[b]) {
              // 이 B 단위의 칸 중 묶음 A 단위에 들지 않는 칸은 아니다
              const owner = from === units.regs ? regions[i] : from === units.rows ? rowOf(i) : colOf(i)
              if (!inSet.has(owner) && killCell(s, i)) changed = true
            }
          }
          return changed
        }
        for (let x = start; x < open.length; x++) {
          const next = mask | open[x][1]
          if (popcount(next) > k) continue
          if (pickSet(x + 1, depth + 1, [...members, open[x][0]], next)) return true
        }
        return false
      }
      if (pickSet(0, 0, [], 0)) return k
    }
  }
  return 0
}

// 이웃 보기: 칸 i 에 심으면 어떤 단위의 남은 후보가 모두 막힌다 → i 는 아니다
function stepCover(s, regions) {
  const n = s.n
  const units = unitCells(s, regions)
  const ringN = ring(n)
  const all = [...units.rows, ...units.cols, ...units.regs].filter((l) => l.length >= 2)
  for (let r = 0; r < n; r++) {
    if (s.queen[r] >= 0) continue
    let m = s.cand[r]
    while (m) {
      const c = lowBit(m)
      m &= m - 1
      const i = r * n + c
      const reg = regions[i]
      const near = new Set(ringN[i])
      const hits = (j) => j !== i && (Math.floor(j / n) === r || j % n === c || regions[j] === reg || near.has(j))
      for (const list of all) {
        if (list.includes(i)) continue
        if (list.every(hits)) {
          killCell(s, i)
          return true
        }
      }
    }
  }
  return false
}

// 기본 풀이만으로 끝까지 밀어 본다 (가정 단계 안에서 쓴다)
function propagate(s, regions) {
  for (let guard = 0; guard < 400; guard++) {
    if (broken(s, regions)) return false
    if (solvedState(s)) return true
    if (stepSingles(s, regions)) continue
    if (lockSets(s, regions, 1)) continue
    if (stepCover(s, regions)) continue
    return true
  }
  return true
}

// 가정: 여기 심어 보고 막히면 아니다
function stepAssume(s, regions) {
  const n = s.n
  for (let r = 0; r < n; r++) {
    if (s.queen[r] >= 0) continue
    let m = s.cand[r]
    while (m) {
      const c = lowBit(m)
      m &= m - 1
      const t = cloneState(s)
      plant(t, regions, r * n + c)
      if (!propagate(t, regions)) {
        killCell(s, r * n + c)
        return true
      }
    }
  }
  return false
}

/**
 * 찍지 않고 풀어 본다. 돌려주는 것: { solved, tier, steps }
 * tier = 쓴 풀이법 중 가장 어려운 단계 (1~4). 못 풀면 solved=false.
 */
export function logicSolve(n, regions) {
  const s = startState(n)
  let tier = 1
  let steps = 0
  for (let guard = 0; guard < 2000; guard++) {
    if (broken(s, regions)) return { solved: false, tier, steps }
    if (solvedState(s)) return { solved: true, tier, steps }
    steps++
    if (stepSingles(s, regions)) continue
    if (lockSets(s, regions, 1)) continue
    if (stepCover(s, regions)) {
      tier = Math.max(tier, 2)
      continue
    }
    if (lockSets(s, regions, n - 1)) {
      tier = Math.max(tier, 3)
      continue
    }
    if (stepAssume(s, regions)) {
      tier = Math.max(tier, 4)
      continue
    }
    return { solved: false, tier, steps }
  }
  return { solved: false, tier, steps }
}

/* ---------- 레벨에 맞는 문제 고르기 ---------- */

const triesFor = (level) => 60 + clampLevel(level) * 12
const missOf = (want, tier) => (tier < want[0] ? want[0] - tier : tier > want[1] ? tier - want[1] : 0)

// yield 는 "여기서 숨 돌려도 된다"는 표시 - 화면 쪽(generateAsync)만 실제로 쉰다
function* search(level, tries, rnd) {
  const lv = clampLevel(level)
  const { size, tier: want } = LEVELS[lv]
  let best = null
  for (let k = 0; k < tries; k++) {
    yield
    const raw = makeRaw(size, rnd)
    const rated = logicSolve(size, raw.regions)
    if (!rated.solved) continue // 찍어야 풀리는 판은 내지 않는다
    // 띠 안이면 띠의 위쪽(더 어려운 쪽)을, 띠 밖이면 가까운 쪽을 고른다
    const miss = missOf(want, rated.tier) * 10 + (want[1] - Math.min(rated.tier, want[1]))
    if (!best || miss < best.miss) best = { ...raw, tier: rated.tier, miss }
    if (miss === 0) break
  }
  // 아주 드물게 하나도 못 고르면 다시 (사람 풀이로 풀리는 판이 나올 때까지)
  while (!best) {
    yield
    const raw = makeRaw(size, rnd)
    const rated = logicSolve(size, raw.regions)
    if (rated.solved) best = { ...raw, tier: rated.tier, miss: 0 }
  }
  return { level: lv, n: best.n, regions: best.regions, solution: best.solution, tier: best.tier }
}

/** level 1~10 짜리 문제 하나 (한 번에 만든다. 테스트가 쓴다) */
export function generate(level, { tries = triesFor(level), rnd = Math.random } = {}) {
  const run = search(level, tries, rnd)
  let next = run.next()
  while (!next.done) next = run.next()
  return next.value
}

/** 같은 일을, 사이사이 화면에 숨을 돌려 가며. ui.js 가 쓴다 */
export async function generateAsync(level, { tries = triesFor(level), rnd = Math.random, breathe } = {}) {
  const wait = breathe ?? (() => new Promise((r) => setTimeout(r, 0)))
  const run = search(level, tries, rnd)
  let next = run.next()
  while (!next.done) {
    await wait()
    next = run.next()
  }
  return next.value
}

/* ---------- 한 판의 상태 ---------- */

export const EMPTY = 0
export const MARK = 1 // X 표시
export const FLOWER = 2

export function createBoard({ level, n, regions, solution, marks = null }) {
  const cells = new Int8Array(n * n)
  if (marks && marks.length === n * n) for (let i = 0; i < n * n; i++) cells[i] = marks[i] === FLOWER ? FLOWER : marks[i] === MARK ? MARK : EMPTY
  return { level, n, regions: Array.from(regions), solution: Array.from(solution), cells, history: [], done: false }
}

const record = (board, changes) => {
  if (changes.length) board.history.push(changes)
}

/** 눌렀을 때: 빈칸 → X → 꽃 → 빈칸 */
export function cycle(board, i) {
  if (board.done || i < 0 || i >= board.cells.length) return false
  const prev = board.cells[i]
  const next = prev === EMPTY ? MARK : prev === MARK ? FLOWER : EMPTY
  board.cells[i] = next
  record(board, [[i, prev]])
  return next
}

/** 끌어서 칠하기: 빈칸만 X (꽃은 건드리지 않는다). 한 번 끈 줄은 되돌리기 한 번에 돌아간다 */
export function paintMarks(board, list) {
  if (board.done) return 0
  const changes = []
  for (const i of list) {
    if (board.cells[i] !== EMPTY) continue
    changes.push([i, EMPTY])
    board.cells[i] = MARK
  }
  record(board, changes)
  return changes.length
}

/** 빈칸으로 (끌어서 X 를 지울 때) */
export function wipeMarks(board, list) {
  if (board.done) return 0
  const changes = []
  for (const i of list) {
    if (board.cells[i] !== MARK) continue
    changes.push([i, MARK])
    board.cells[i] = EMPTY
  }
  record(board, changes)
  return changes.length
}

export function setCell(board, i, value) {
  if (board.done || board.cells[i] === value) return false
  record(board, [[i, board.cells[i]]])
  board.cells[i] = value
  return true
}

export const canUndo = (board) => !board.done && board.history.length > 0
export function undo(board) {
  if (!canUndo(board)) return false
  const changes = board.history.pop()
  for (let k = changes.length - 1; k >= 0; k--) board.cells[changes[k][0]] = changes[k][1]
  return true
}

/** 판 비우기 (되돌리기로 돌아올 수 있다) */
export function clearAll(board) {
  if (board.done) return false
  const changes = []
  for (let i = 0; i < board.cells.length; i++) {
    if (board.cells[i] === EMPTY) continue
    changes.push([i, board.cells[i]])
    board.cells[i] = EMPTY
  }
  record(board, changes)
  return changes.length > 0
}

export const flowersOf = (board) => {
  const list = []
  for (let i = 0; i < board.cells.length; i++) if (board.cells[i] === FLOWER) list.push(i)
  return list
}

/** 규칙을 어긴 꽃 칸 (같은 줄·열·화단에 둘 이상, 또는 서로 붙음) */
export function conflicts(board) {
  const n = board.n
  const flowers = flowersOf(board)
  const bad = new Set()
  for (let a = 0; a < flowers.length; a++) {
    for (let b = a + 1; b < flowers.length; b++) {
      const i = flowers[a]
      const j = flowers[b]
      const ri = Math.floor(i / n)
      const ci = i % n
      const rj = Math.floor(j / n)
      const cj = j % n
      if (ri === rj || ci === cj || board.regions[i] === board.regions[j] || (Math.abs(ri - rj) <= 1 && Math.abs(ci - cj) <= 1)) {
        bad.add(i)
        bad.add(j)
      }
    }
  }
  return bad
}

/** 꽃에 막힌 칸 (자동 X 보기용 - 판에 적지는 않는다) */
export function blockedCells(board) {
  const n = board.n
  const out = new Set()
  const ringN = ring(n)
  for (const i of flowersOf(board)) {
    const r = Math.floor(i / n)
    const c = i % n
    for (let k = 0; k < n * n; k++) {
      if (k === i || board.cells[k] === FLOWER) continue
      if (Math.floor(k / n) === r || k % n === c || board.regions[k] === board.regions[i]) out.add(k)
    }
    for (const k of ringN[i]) if (board.cells[k] !== FLOWER) out.add(k)
  }
  return out
}

/** 화단마다 꽃이 하나 있나 (화단 이름표 표시용) */
export function regionsDone(board) {
  const count = new Int8Array(board.n)
  for (const i of flowersOf(board)) count[board.regions[i]]++
  return Array.from(count, (k) => k === 1)
}

/** 다 풀었나: 꽃 n송이, 어긋난 곳 없음 (답이 하나뿐이라 곧 정답이다) */
export function checkDone(board) {
  const flowers = flowersOf(board)
  if (flowers.length !== board.n || conflicts(board).size) return false
  board.done = true
  return true
}

/* ---------- 90초 모드 ---------- */

// 판을 다 풀면 꽃마다 100점 + 완성 500점. 시간이 끝나면 그 판에 맞게 심은 꽃 100점, 틀린 꽃 -50점 (그 판 몫은 0 아래로 안 내려간다)
// 맞았는지는 풀이 중에 알려 주지 않는다 (알려 주면 찍어 보며 풀 수 있다)
export const SCORE90 = { flower: 100, wrong: -50, clear: 500 }
export const SEED90 = 0x6a7d3e // 90초 문제 씨앗. 고정이라 모두에게 같은 문제가 같은 순서로 나온다

/** 90초에서 n 번째(0부터) 문제의 레벨: 1레벨부터 하나씩 */
export const level90 = (n = 0) => clampLevel(1 + Math.max(0, Math.floor(n) || 0))
const seed90 = (n) => SEED90 + Math.max(0, Math.floor(n) || 0) * 7919

export function createPuzzle90(n = 0) {
  return generate(level90(n), { rnd: seededRng(seed90(n)) })
}
export function createPuzzle90Async(n = 0, breathe) {
  return generateAsync(level90(n), { rnd: seededRng(seed90(n)), breathe })
}

export const createRun90 = () => ({ score: 0, cleared: 0, flowers: 0 })

/** 판을 다 풀었다 - 점수를 더하고 더한 만큼 돌려준다 */
export function clearScore90(run, board) {
  const gain = board.n * SCORE90.flower + SCORE90.clear
  run.score += gain
  run.cleared += 1
  run.flowers += board.n
  return gain
}

/** 시간이 끝났을 때 풀던 판의 몫 */
export function partialScore90(board) {
  if (!board || board.done) return { gain: 0, right: 0 }
  let right = 0
  let wrong = 0
  for (const i of flowersOf(board)) {
    if (board.solution[Math.floor(i / board.n)] === i % board.n) right++
    else wrong++
  }
  return { gain: Math.max(0, right * SCORE90.flower + wrong * SCORE90.wrong), right }
}

export function finishRun90(run, board) {
  const part = partialScore90(board)
  run.score += part.gain
  run.flowers += part.right
  return Math.max(0, run.score)
}
