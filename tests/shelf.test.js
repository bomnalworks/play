// 봄날 선반 정리 규칙 검사 - 화면 없이 logic.js 만 돌려 본다
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  SLOTS, KINDS, MAX_SHELVES, HIDE_FROM, HIDE_ALL, levelSpec, generate, solve, isCleared, itemsLeft, canMove, copyShelves,
  createGame, restart, move, undo, addShelf, useHint, hasMove, snapshot, freshSnapshot, restore,
  timeLimit, secondsPerSet, bonusSeconds, expire, MIN_TIME_PER_SET, HIDDEN_TIME,
} from '../public/games/shelf/logic.js'

const LEVELS = Array.from({ length: 40 }, (_, i) => i + 1).concat([45, 50, 60, 70, 99, 250, 1000, 9999])

// 풀이 순서를 그대로 옮겨 보면 정말 다 치워지는지 (게임 규칙대로)
function playThrough(level, plan) {
  const game = createGame(level)
  game.plan = null
  for (const [f, item, t] of plan) assert.ok(move(game, f, game.shelves[f].front.indexOf(item), t), `${level}단계 풀이에 못 옮기는 수 ${f}:${item}→${t}`)
  return game
}

test('판: 물건마다 셋의 배수, 처음부터 모인 줄 없음, 앞줄이 빈 선반 뒤에 숨은 물건 없음, 그리고 풀린다', () => {
  for (const level of LEVELS) {
    const spec = levelSpec(level)
    const board = generate(level)
    assert.equal(board.shelves.length, spec.shelves)
    const count = new Array(spec.kinds).fill(0)
    for (const s of board.shelves) {
      assert.equal(s.front.length, SLOTS)
      for (const row of [s.front, ...s.back]) {
        assert.ok(!(row[0] >= 0 && row.every((c) => c === row[0])), `${level}단계에 처음부터 셋이 모인 줄`)
        for (const c of row) if (c >= 0) count[c] += 1
      }
      assert.ok(s.front.some((c) => c >= 0) || s.back.length === 0, `${level}단계 앞줄이 빈 선반 뒤에 물건`)
      assert.ok(s.back.every((r) => r.some((c) => c >= 0)), `${level}단계 빈 뒷줄`)
    }
    assert.equal(count.reduce((a, b) => a + b, 0), spec.sets * SLOTS)
    assert.ok(count.every((n) => n % SLOTS === 0), `${level}단계 물건 수`)
    assert.ok(board.shelves.some((s) => s.front.includes(-1)), `${level}단계 빈 칸이 없다`)
    assert.ok(playThrough(level, board.plan).won, `${level}단계 풀이가 틀렸다`)
  }
})

test('판은 빨리 만들어진다', () => {
  const t = Date.now()
  for (const level of [71, 300, 5000]) generate(level)
  assert.ok(Date.now() - t < 1500, `${Date.now() - t}ms`)
})

test('같은 단계는 언제나 같은 판, 단계가 다르면 다른 판', () => {
  assert.deepEqual(generate(7).shelves, generate(7).shelves)
  assert.deepEqual(createGame(23).shelves, generate(23).shelves)
  assert.notDeepEqual(generate(30).shelves, generate(31).shelves)
})

test('단계 규칙: 선반·가짓수가 늘고, 가린 판, 도움 횟수가 준다', () => {
  assert.deepEqual([levelSpec(1).shelves, levelSpec(1).kinds, levelSpec(1).sets], [4, 3, 3])
  assert.equal(generate(1).shelves.every((s) => s.back.length === 0), true) // 1단계는 뒷줄 없이
  assert.equal(levelSpec(9999).shelves, MAX_SHELVES)
  assert.equal(levelSpec(9999).kinds, KINDS)
  for (let n = 2; n < 200; n++) {
    const [a, b] = [levelSpec(n - 1), levelSpec(n)]
    assert.ok(b.shelves >= a.shelves && b.kinds >= a.kinds && b.sets >= a.sets, `${n}단계에서 판이 작아졌다`)
    assert.ok(b.undos <= a.undos && b.hints <= a.hints && b.extra <= a.extra && b.empties <= a.empties || n === 2, `${n}단계에서 쉬워졌다`)
    assert.ok(b.scramble >= a.scramble, `${n}단계에서 덜 섞였다`)
  }
  assert.equal(levelSpec(HIDE_FROM - 1).hidden, false)
  assert.equal(levelSpec(HIDE_FROM).hidden, true)
  assert.equal(levelSpec(HIDE_FROM + 1).hidden, false)
  assert.equal(levelSpec(HIDE_ALL + 1).hidden, true)
  assert.deepEqual([levelSpec(29).undos, levelSpec(29).hints], [5, 2])
  assert.deepEqual([levelSpec(30).undos, levelSpec(30).hints], [3, 1])
  assert.deepEqual([levelSpec(49).extra, levelSpec(50).extra], [1, 0])
  assert.deepEqual([levelSpec(59).undos, levelSpec(60).undos], [3, 1])
  assert.deepEqual([levelSpec(69).hints, levelSpec(70).hints], [1, 0])
})

test('옮기기: 빈 칸으로만, 셋이 모이면 사라지고 뒷줄이 앞으로 나온다', () => {
  const shelves = [
    { front: [0, 0, -1], back: [[2, 1, 2]] },
    { front: [0, -1, -1], back: [] },
    { front: [1, 1, 2], back: [] },
  ]
  assert.ok(canMove(shelves, 1, 0, 0))
  assert.ok(!canMove(shelves, 1, 1, 0)) // 빈 칸은 못 옮긴다
  assert.ok(!canMove(shelves, 0, 0, 2)) // 꽉 찬 앞줄
  assert.ok(!canMove(shelves, 0, 0, 0))
  const game = { ...createGame(1), shelves: copyShelves(shelves), plan: null, history: [] }
  const res = move(game, 1, 0, 0)
  assert.ok(res.cleared)
  assert.deepEqual(game.shelves[0], { front: [2, 1, 2], back: [] }) // 뒷줄이 앞으로
  assert.deepEqual(res.pulled, [0])
  assert.equal(game.done, 1)
  assert.deepEqual(game.shelves[1].front, [-1, -1, -1])
  assert.ok(undo(game))
  assert.deepEqual(game.shelves, shelves)
  assert.equal(game.done, 0)
})

test('한 판: 옮기고, 되돌리고, 선반을 더하고, 힌트대로 끝까지 풀면 통과', () => {
  const game = createGame(5)
  const before = copyShelves(game.shelves)
  const from = game.shelves.findIndex((s) => s.front.some((c) => c >= 0))
  const slot = game.shelves[from].front.findIndex((c) => c >= 0)
  const to = game.shelves.findIndex((s, i) => i !== from && s.front.includes(-1))
  assert.ok(move(game, from, slot, to))
  assert.equal(game.moves, 1)
  assert.ok(undo(game))
  assert.deepEqual(game.shelves, before)
  assert.equal(game.undos, game.maxUndos - 1)
  assert.equal(undo(game), null)

  assert.ok(addShelf(game))
  assert.equal(game.shelves.length, before.length + 1)
  assert.equal(addShelf(game), false)

  game.hints = 9999
  let n = 0
  for (let h = useHint(game); h && !h.stuck; h = useHint(game)) {
    assert.ok(move(game, h.from, h.slot, h.to, h.toSlot))
    assert.ok(++n < 400, '힌트가 빙빙 돈다')
  }
  assert.ok(game.won)
  assert.ok(isCleared(game.shelves))
  assert.equal(move(game, 0, 0, 1), null)
})

test('힌트는 길에서 벗어나도 다시 길을 찾는다', () => {
  const game = createGame(12)
  game.hints = 9999
  // 처음 판의 풀이와 다른 수를 하나 둔다
  const h = useHint(game)
  const alt = []
  game.shelves.forEach((s, f) => s.front.forEach((c, k) => c >= 0 && game.shelves.forEach((t, i) => i !== f && t.front.includes(-1) && alt.push([f, k, i]))))
  const other = alt.find(([f, k, t]) => !(f === h.from && k === h.slot && t === h.to))
  assert.ok(move(game, ...other))
  const next = useHint(game)
  assert.ok(next && (next.stuck || Number.isInteger(next.from)))
  if (!next.stuck) assert.ok(move(game, next.from, next.slot, next.to, next.toSlot))
  // 막다른 판이면 힌트는 줄지 않고 막혔다고만 알린다
  const dead = { ...createGame(1), plan: null, shelves: [{ front: [0, 1, 2], back: [] }, { front: [1, 2, 0], back: [] }, { front: [2, 0, 1], back: [] }] }
  dead.hints = 1
  assert.deepEqual(useHint(dead), { stuck: true, aborted: false })
  assert.equal(dead.hints, 1)
  assert.equal(solve(dead.shelves).ok, false)
})

test('힌트대로 옮기되 다른 빈 칸에 놓아도 같은 길을 이어 간다', () => {
  const game = createGame(25)
  game.hints = 9999
  let n = 0
  for (let h = useHint(game); h && !h.stuck && !game.won; h = useHint(game)) {
    const empties = game.shelves[h.to].front.map((c, k) => (c < 0 ? k : -1)).filter((k) => k >= 0)
    assert.ok(move(game, h.from, h.slot, h.to, empties[empties.length - 1])) // 일부러 마지막 빈 칸에
    assert.ok(game.won || game.plan?.moves.length >= 0)
    assert.ok(++n <= generate(25).plan.length, '처음 길보다 길어졌다')
  }
  assert.ok(game.won)
})

test('도움이 없는 단계: 선반 더하기·힌트를 못 쓰고, 저장한 판도 되살아난다', () => {
  const game = createGame(70)
  assert.equal(addShelf(game), false)
  assert.equal(useHint(game), null)
  const [f, item, t] = generate(70).plan[0]
  assert.ok(move(game, f, game.shelves[f].front.indexOf(item), t))
  const back = restore(JSON.parse(JSON.stringify(snapshot(game))))
  assert.deepEqual(back.shelves, game.shelves)
  assert.equal(back.extra, 0)
  assert.equal(back.hints, 0)
})

test('저장: 하던 판을 그대로 되살리고, 이상한 저장은 버린다', () => {
  const game = createGame(15)
  addShelf(game)
  for (const [f, item, t] of generate(15).plan.slice(0, 8)) assert.ok(move(game, f, game.shelves[f].front.indexOf(item), t))
  undo(game)
  const saved = JSON.parse(JSON.stringify(snapshot(game)))
  const back = restore(saved)
  assert.deepEqual(back.shelves, game.shelves)
  assert.deepEqual(back.history, game.history)
  assert.deepEqual([back.moves, back.done, back.undos, back.hints, back.extra, back.added], [game.moves, game.done, game.undos, game.hints, game.extra, game.added])
  // 되살린 판으로 계속 할 수 있다
  assert.ok(undo(back))
  assert.equal(restore(null), null)
  assert.equal(restore({ ...saved, v: 2 }), null)
  assert.equal(restore({ ...saved, level: 0 }), null)
  assert.equal(restore({ ...saved, undos: 99 }), null)
  assert.equal(restore({ ...saved, added: 3 }), null)
  const broken = JSON.parse(JSON.stringify(saved))
  broken.shelves[0].front[0] = 99
  assert.equal(restore(broken), null)
  const missing = JSON.parse(JSON.stringify(saved))
  const pos = missing.shelves.findIndex((s) => s.front.some((c) => c >= 0))
  missing.shelves[pos].front[missing.shelves[pos].front.findIndex((c) => c >= 0)] = -1
  assert.equal(restore(missing), null) // 물건 수가 안 맞는다
  assert.deepEqual(freshSnapshot(16), { v: 1, level: 16 })
  assert.equal(restore(freshSnapshot(16)), null)
})

test('전문가 모드 시간: 묶음 수에 비례, 단계마다 줄다 멈추고, 가린 판은 더', () => {
  assert.equal(timeLimit(1), Math.ceil(levelSpec(1).sets * secondsPerSet(1)))
  assert.ok(secondsPerSet(2) < secondsPerSet(1))
  assert.equal(secondsPerSet(9999), MIN_TIME_PER_SET)
  const hidden = levelSpec(HIDE_FROM)
  assert.equal(timeLimit(HIDE_FROM), Math.ceil(hidden.sets * secondsPerSet(HIDE_FROM) * HIDDEN_TIME))
  assert.ok(bonusSeconds(10) > 0 && bonusSeconds(10) < secondsPerSet(10))
  const game = createGame(4)
  assert.ok(expire(game))
  assert.ok(game.over)
  assert.equal(expire(game), false)
  assert.equal(move(game, 0, 0, 1), null)
  assert.equal(undo(game), null)
  const fresh = restart(game)
  assert.ok(!fresh.over)
  assert.deepEqual(fresh.shelves, generate(4).shelves)
})

test('막힘: 옮길 곳이 없으면 hasMove 가 false', () => {
  const game = createGame(1)
  assert.ok(hasMove(game))
  game.shelves = [{ front: [0, 1, 2], back: [] }, { front: [1, 2, 0], back: [] }]
  assert.equal(hasMove(game), false)
  assert.equal(itemsLeft(game.shelves), 6)
})
