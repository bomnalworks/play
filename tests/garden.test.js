// 봄날 꽃밭 규칙 검사 - 화면 없이 logic.js 만 돌려 본다
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  LEVELS, MAX_LEVEL, clampLevel, sizeOf, seededRng, countSolutions, hasUniqueSolution, isValidSolution,
  makeRaw, logicSolve, generate,
  EMPTY, MARK, FLOWER, createBoard, cycle, setCell, paintMarks, wipeMarks, undo, canUndo, clearAll,
  conflicts, blockedCells, regionsDone, checkDone,
  SCORE90, level90, createPuzzle90, createRun90, clearScore90, partialScore90, finishRun90,
} from '../public/games/garden/logic.js'
import { GAMES, scoreOk } from '../public/js/scores-rules.js'

// 화단이 n 개이고, 화단마다 한 덩어리(상하좌우로 이어짐)인가
function regionsOk(n, regions) {
  if (regions.length !== n * n) return false
  for (let reg = 0; reg < n; reg++) {
    const cells = regions.flatMap((v, i) => (v === reg ? [i] : []))
    if (!cells.length) return false
    const seen = new Set([cells[0]])
    const stack = [cells[0]]
    while (stack.length) {
      const i = stack.pop()
      const r = Math.floor(i / n)
      const c = i % n
      for (const [rr, cc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue
        const j = rr * n + cc
        if (regions[j] === reg && !seen.has(j)) {
          seen.add(j)
          stack.push(j)
        }
      }
    }
    if (seen.size !== cells.length) return false
  }
  return true
}

// 답 세기를 다른 방법(칸 하나씩 전부)으로 한 번 더 - countSolutions 를 믿지 않고 본다
function bruteCount(n, regions, limit = 3) {
  let count = 0
  const cols = []
  const go = (r) => {
    if (count >= limit) return
    if (r === n) {
      if (isValidSolution(n, regions, cols)) count++
      return
    }
    for (let c = 0; c < n; c++) {
      if (cols.includes(c)) continue
      cols.push(c)
      go(r + 1)
      cols.pop()
    }
  }
  go(0)
  return count
}

test('레벨은 1~10, 판은 5×5에서 10×10까지 커진다', () => {
  assert.equal(MAX_LEVEL, 10)
  assert.equal(sizeOf(1), 5)
  assert.equal(sizeOf(10), 10)
  for (let lv = 2; lv <= MAX_LEVEL; lv++) assert.ok(LEVELS[lv].size >= LEVELS[lv - 1].size)
  assert.equal(clampLevel(0), 1)
  assert.equal(clampLevel(99), 10)
})

test('같은 씨앗이면 같은 판', () => {
  const a = makeRaw(7, seededRng(42))
  const b = makeRaw(7, seededRng(42))
  assert.deepEqual(a, b)
})

test('만든 판은 화단이 이어져 있고 답이 하나뿐이며, 그 답이 규칙에 맞는다', () => {
  for (let lv = 1; lv <= MAX_LEVEL; lv++) {
    for (let k = 0; k < 3; k++) {
      const p = generate(lv, { rnd: seededRng(lv * 1000 + k) })
      assert.equal(p.n, sizeOf(lv))
      assert.ok(regionsOk(p.n, p.regions), `${lv}레벨 화단이 끊겼다`)
      assert.ok(isValidSolution(p.n, p.regions, p.solution), `${lv}레벨 답이 규칙에 안 맞는다`)
      assert.ok(hasUniqueSolution(p.n, p.regions), `${lv}레벨 답이 하나가 아니다`)
      const { first } = countSolutions(p.n, p.regions, 2)
      assert.deepEqual(first, p.solution)
      if (p.n <= 8) assert.equal(bruteCount(p.n, p.regions), 1, `${lv}레벨 다른 방법으로 세도 답이 하나여야 한다`)
      // 찍지 않고 사람 풀이법으로 풀린다
      assert.ok(logicSolve(p.n, p.regions).solved, `${lv}레벨이 찍지 않고 안 풀린다`)
    }
  }
})

test('높은 레벨일수록 더 깊은 풀이법이 든다 (대체로)', () => {
  const tier = (lv) => generate(lv, { rnd: seededRng(7 + lv) }).tier
  assert.equal(tier(1), 1)
  assert.ok(tier(9) >= 3)
  assert.ok(tier(10) >= 3)
})

test('90초 판은 모두에게 같고 1레벨부터 오른다', () => {
  assert.equal(level90(0), 1)
  assert.equal(level90(3), 4)
  assert.equal(level90(50), MAX_LEVEL)
  const a = createPuzzle90(0)
  const b = createPuzzle90(0)
  assert.deepEqual(a.regions, b.regions)
  assert.deepEqual(a.solution, b.solution)
  assert.equal(a.n, 5)
  assert.notDeepEqual(createPuzzle90(1).regions, a.regions)
})

const sample = () => createBoard(generate(3, { rnd: seededRng(99) }))

test('누르면 빈칸 → X → 꽃 → 빈칸, 되돌리기', () => {
  const b = sample()
  assert.equal(cycle(b, 0), MARK)
  assert.equal(cycle(b, 0), FLOWER)
  assert.equal(cycle(b, 0), EMPTY)
  assert.ok(canUndo(b))
  undo(b)
  assert.equal(b.cells[0], FLOWER)
  undo(b)
  undo(b)
  assert.equal(b.cells[0], EMPTY)
  assert.ok(!canUndo(b))
})

test('끌어서 칠하기는 빈칸만 X, 지우기는 X 만 빈칸', () => {
  const b = sample()
  setCell(b, 1, FLOWER)
  assert.equal(paintMarks(b, [0, 1, 2]), 2)
  assert.deepEqual([b.cells[0], b.cells[1], b.cells[2]], [MARK, FLOWER, MARK])
  assert.equal(wipeMarks(b, [0, 1, 2]), 2)
  assert.deepEqual([b.cells[0], b.cells[1], b.cells[2]], [EMPTY, FLOWER, EMPTY])
  assert.ok(clearAll(b))
  assert.ok(b.cells.every((v) => v === EMPTY))
  undo(b)
  assert.equal(b.cells[1], FLOWER)
})

test('붙은 꽃·같은 줄·같은 화단은 어긋남, 막힌 칸 표시', () => {
  const b = sample()
  const n = b.n
  setCell(b, 0, FLOWER)
  setCell(b, n + 1, FLOWER) // 대각선으로 붙음
  assert.deepEqual([...conflicts(b)].sort((x, y) => x - y), [0, n + 1])
  undo(b)
  setCell(b, 2, FLOWER) // 같은 가로줄
  assert.ok(conflicts(b).has(0) && conflicts(b).has(2))
  undo(b)
  const blocked = blockedCells(b)
  assert.ok(blocked.has(1) && blocked.has(n) && blocked.has(n + 1)) // 둘레
  assert.ok(blocked.has(n - 1)) // 같은 가로줄 끝
  assert.ok(blocked.has(n * (n - 1))) // 같은 세로줄 끝
})

test('답대로 심으면 완성, 화단 표시가 다 찬다', () => {
  const b = sample()
  const n = b.n
  for (let r = 0; r < n - 1; r++) setCell(b, r * n + b.solution[r], FLOWER)
  assert.ok(!checkDone(b))
  setCell(b, (n - 1) * n + b.solution[n - 1], FLOWER)
  assert.equal(conflicts(b).size, 0)
  assert.ok(regionsDone(b).every(Boolean))
  assert.ok(checkDone(b))
  assert.ok(b.done)
  assert.equal(cycle(b, 0), false) // 다 푼 판은 더 못 바꾼다
})

test('90초 점수: 완성은 꽃마다 100 + 500, 풀던 판은 맞은 꽃 100 · 틀린 꽃 -50 (0 아래 없음)', () => {
  const run = createRun90()
  const b = sample()
  const n = b.n
  for (let r = 0; r < n; r++) setCell(b, r * n + b.solution[r], FLOWER)
  checkDone(b)
  assert.equal(clearScore90(run, b), n * SCORE90.flower + SCORE90.clear)
  const c = sample()
  setCell(c, b.solution[0], FLOWER) // 맞음
  setCell(c, n + ((b.solution[1] + 2) % n), FLOWER) // 아마 틀림
  const part = partialScore90(c)
  assert.ok(part.gain >= 0)
  const wrongOnly = sample()
  for (let col = 0; col < n; col++) if (col !== b.solution[0]) setCell(wrongOnly, col, FLOWER)
  assert.equal(partialScore90(wrongOnly).gain, 0)
  const total = finishRun90(run, c)
  assert.equal(total, n * SCORE90.flower + SCORE90.clear + part.gain)
})

test('명예의 전당: garden 90초 리그 하나', () => {
  assert.deepEqual(GAMES.garden.boards, ['90s'])
  assert.equal(GAMES.garden.better, 'high')
  assert.ok(scoreOk('garden', '90s', 1000))
  assert.ok(!scoreOk('garden', '90s', 0))
  assert.ok(!scoreOk('garden', 'all', 1000))
})
