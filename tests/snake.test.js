// 봄날 뱀 게임 규칙 검사 - 화면 없이 logic.js 만 돌려 본다
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  N, START_LEN, HEARTS, LAP, FLOOR, HOLE, OUT, SHAPES, APPLE_POINTS,
  shapeOf, applesOf, floorNeighbors, hasTrap, speedOf, tickOf, holeCells, buildBoard, floorCount, cellAt,
  createGame, turn, go, tick, nextStage, retryStage, stageBonus,
} from '../public/games/snake/logic.js'

function seeded(seed) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32)
}

test('사과는 5개에서 단계마다 1개씩, 20개까지', () => {
  assert.equal(applesOf(1), 5)
  assert.equal(applesOf(2), 6)
  assert.equal(applesOf(16), 20)
  assert.equal(applesOf(17), 20)
  assert.equal(applesOf(60), 20)
})

test('5의 배수 단계에만 가운데 구멍', () => {
  for (let s = 1; s <= 60; s++) assert.equal(hasTrap(s), s % 5 === 0, `${s}단계`)
  const mid = (N - 1) / 2
  for (const s of [5, 10, 15, 20, 25]) {
    const { grid } = buildBoard(s)
    assert.equal(grid[mid * N + mid], HOLE, `${s}단계 가운데`)
    assert.equal(holeCells(s).length, 9)
  }
  assert.equal(holeCells(4).length, 0)
})

test('20단계마다 10%씩 빨라지고, 전문가는 처음부터 1.25배', () => {
  assert.equal(speedOf(1), 1)
  assert.equal(speedOf(LAP), 1)
  assert.ok(Math.abs(speedOf(LAP + 1) - 1.1) < 1e-9)
  assert.ok(Math.abs(speedOf(2 * LAP + 1) - 1.21) < 1e-9)
  assert.ok(Math.abs(speedOf(1, 'expert') - 1.25) < 1e-9)
  assert.ok(tickOf(21) < tickOf(20))
})

test('60단계까지 모든 판: 출발 자리가 바닥이고, 바닥이 한 덩어리이며, 사과가 들어갈 자리가 넉넉하다', () => {
  for (let s = 1; s <= 60; s++) {
    const { grid, start, shape } = buildBoard(s)
    const name = `${s}단계(${shape.name})`
    assert.equal(start.body.length, START_LEN, name)
    for (const p of start.body) assert.equal(grid[p.y * N + p.x], FLOOR, `${name} 몸`)
    // 머리 앞 5칸이 비어 있다 - 출발하자마자 벽에 박지 않는다
    const head = start.body[0]
    for (let i = 1; i <= 5; i++) assert.equal(grid[head.y * N + head.x + i], FLOOR, `${name} 앞 ${i}칸`)
    assert.ok(floorCount(grid) >= START_LEN + applesOf(s) + 60, `${name} 바닥 ${floorCount(grid)}칸`)
    // 바닥이 모두 이어져 있다 (갇힌 사과 없음)
    const seen = new Set([`${head.x},${head.y}`])
    const stack = [head]
    while (stack.length) {
      const { x, y } = stack.pop()
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${x + dx},${y + dy}`
        if (seen.has(k) || x + dx < 0 || y + dy < 0 || x + dx >= N || y + dy >= N) continue
        if (grid[(y + dy) * N + x + dx] !== FLOOR) continue
        seen.add(k)
        stack.push({ x: x + dx, y: y + dy })
      }
    }
    assert.equal(seen.size, floorCount(grid), `${name} 끊긴 바닥`)
    // 막다른 한 칸 길이 없다 - 들어가면 돌아 나올 수 없다
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (grid[y * N + x] === FLOOR) assert.ok(floorNeighbors(grid, x, y) >= 2, `${name} (${x},${y}) 막다른 칸`)
      }
    }
  }
})

test('모양은 10가지가 차례로 돌고, 구멍 단계에는 가운데가 찬 모양이 온다', () => {
  assert.equal(SHAPES.length, 10)
  assert.equal(new Set(SHAPES.map((s) => s.key)).size, 10)
  assert.equal(shapeOf(11).key, shapeOf(1).key)
  for (const s of [5, 10, 15, 20]) assert.notEqual(shapeOf(s).key, 'ring', `${s}단계`)
})

test('사과는 판 위에 단계 수만큼, 뱀 몸이나 구멍 위에 없다', () => {
  for (let s = 1; s <= 25; s++) {
    const g = createGame({ stage: s, rng: seeded(s) })
    assert.equal(g.apples.length, applesOf(s))
    const keys = new Set(g.apples.map((a) => `${a.x},${a.y}`))
    assert.equal(keys.size, g.apples.length, '겹친 사과')
    for (const a of g.apples) {
      assert.equal(cellAt(g, a.x, a.y), FLOOR)
      assert.ok(!g.body.some((p) => p.x === a.x && p.y === a.y))
    }
  }
})

test('출발 전에는 움직이지 않고, 방향을 넣으면 출발한다', () => {
  const g = createGame({ rng: seeded(1) })
  assert.equal(tick(g), null)
  assert.equal(g.phase, 'ready')
  assert.equal(turn(g, 'left'), false, '몸 쪽으로는 출발하지 않는다')
  assert.ok(turn(g, 'up'))
  assert.equal(g.phase, 'playing')
  const head = { ...g.body[0] }
  tick(g)
  assert.deepEqual(g.body[0], { x: head.x, y: head.y - 1 })
  assert.equal(g.body.length, START_LEN)
})

test('반대쪽으로는 꺾지 않고, 빨리 두 번 누르면 차례로 꺾는다', () => {
  const g = createGame({ rng: seeded(2) })
  go(g)
  assert.equal(turn(g, 'left'), false)
  assert.ok(turn(g, 'up'))
  assert.ok(turn(g, 'left'))
  assert.equal(turn(g, 'down'), false, '이미 두 번 쌓였다')
  const { x, y } = g.body[0]
  tick(g)
  tick(g)
  assert.deepEqual(g.body[0], { x: x - 1, y: y - 1 })
})

test('사과를 먹으면 한 칸 길어지고 점수가 오른다', () => {
  const g = createGame({ rng: seeded(3) })
  const head = g.body[0]
  g.apples = [{ x: head.x + 1, y: head.y }, { x: 0, y: 0 }]
  go(g)
  assert.equal(tick(g), 'eat')
  assert.equal(g.score, APPLE_POINTS)
  tick(g)
  assert.equal(g.body.length, START_LEN + 1)
})

test('마지막 사과를 먹으면 단계 통과, 다음 단계는 뱀이 다시 3칸', () => {
  const g = createGame({ rng: seeded(4) })
  const head = g.body[0]
  g.apples = [{ x: head.x + 1, y: head.y }]
  go(g)
  assert.equal(tick(g), 'clear')
  assert.equal(g.phase, 'cleared')
  assert.equal(g.score, APPLE_POINTS + stageBonus(1))
  nextStage(g)
  assert.equal(g.stage, 2)
  assert.equal(g.phase, 'ready')
  assert.equal(g.body.length, START_LEN)
  assert.equal(g.apples.length, applesOf(2))
  assert.equal(g.score, APPLE_POINTS + stageBonus(1), '점수는 이어진다')
})

test('벽에 부딪히면 하트를 잃고 그 단계를 처음부터, 하트가 다 떨어지면 끝', () => {
  const g = createGame({ rng: seeded(5) })
  for (let lost = 1; lost <= HEARTS; lost++) {
    g.apples = [{ x: 0, y: 0 }]
    go(g)
    let r
    for (let i = 0; i < N * 2 && (r = tick(g)) === 'move'; i++);
    assert.equal(g.crash, 'wall')
    assert.equal(g.hearts, HEARTS - lost)
    if (lost < HEARTS) {
      assert.equal(r, 'die')
      retryStage(g)
      assert.equal(g.phase, 'ready')
      assert.equal(g.stage, 1)
    } else {
      assert.equal(r, 'over')
      assert.equal(g.phase, 'over')
    }
  }
})

test('구멍에 빠져도 하트를 잃는다', () => {
  const g = createGame({ stage: 5, rng: seeded(6) })
  const mid = (N - 1) / 2
  // 머리를 구멍 바로 왼쪽에 놓고 오른쪽으로
  g.body = [{ x: mid - 2, y: mid }, { x: mid - 3, y: mid }, { x: mid - 4, y: mid }]
  g.dir = 'right'
  g.apples = [{ x: 0, y: 0 }]
  go(g)
  assert.equal(tick(g), 'die')
  assert.equal(g.crash, 'hole')
})

test('제 몸에 부딪힌다 - 다만 막 비켜나는 꼬리 끝 칸으로는 갈 수 있다', () => {
  const g = createGame({ rng: seeded(7) })
  const { x, y } = g.body[0]
  // 네모로 감긴 4칸: 머리가 꼬리 끝 자리로 가면 꼬리가 비켜난다
  g.body = [{ x, y }, { x, y: y + 1 }, { x: x + 1, y: y + 1 }, { x: x + 1, y }]
  g.dir = 'up'
  g.apples = [{ x: 0, y: 0 }]
  go(g)
  turn(g, 'right')
  assert.equal(tick(g), 'move', '꼬리 끝 칸')
  const h = createGame({ rng: seeded(7) })
  const p = h.body[0]
  h.body = [p, { x: p.x, y: p.y + 1 }, { x: p.x + 1, y: p.y + 1 }, { x: p.x + 1, y: p.y }, { x: p.x + 1, y: p.y - 1 }]
  h.dir = 'up'
  h.apples = [{ x: 0, y: 0 }]
  go(h)
  turn(h, 'right')
  assert.equal(tick(h), 'die')
  assert.equal(h.crash, 'self')
})

test('판 밖은 벽이다', () => {
  const g = createGame({ rng: seeded(8) })
  assert.equal(cellAt(g, -1, 0), OUT)
  assert.equal(cellAt(g, N, N), OUT)
})

test('오늘의 판: 같은 날이면 사과 자리가 같고, 하트를 잃고 다시 해도 같다. 날이 다르면 다르다', async () => {
  const { daySeed } = await import('../public/games/snake/logic.js')
  const a = createGame({ seed: daySeed(20261202) })
  const b = createGame({ seed: daySeed(20261202) })
  const c = createGame({ seed: daySeed(20261203) })
  const key = (g) => g.apples.map((p) => `${p.x},${p.y}`).join(' ')
  assert.equal(key(a), key(b))
  assert.notEqual(key(a), key(c))
  const first = key(a)
  go(a)
  turn(a, 'up')
  for (let i = 0; i < N * 2 && a.phase === 'playing'; i++) tick(a)
  if (a.phase === 'dead') {
    retryStage(a)
    assert.equal(key(a), first)
  }
})
