// 봄날 물감 퍼즐 규칙 검사 - 화면 없이 logic.js 만 돌려 본다
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CAP, MAX_COLORS, EMPTIES, HIDE_FROM, HIDE_ALL, levelSpec, generate, solve, isSolved, isDone, runOf, pourAmount,
  createGame, createGame90, restart, restart90, levelSpec90, generate90, SCORE90, progress90, clearBonus90, total90,
  pour, undo, addTube, useHint, hasMove, snapshot, freshSnapshot, restore,
  timeLimit, secondsPerColor, bonusSeconds, expire, MIN_TIME_PER_COLOR, HIDDEN_TIME,
} from '../public/games/pour/logic.js'

const LEVELS = Array.from({ length: 40 }, (_, i) => i + 1).concat([45, 50, 60, 70, 99, 250, 1000, 9999])

// 풀이 순서를 그대로 부어 보면 정말 다 풀리는지
function play(tubes, moves) {
  const t = tubes.map((x) => x.slice())
  for (const [f, to] of moves) {
    const n = pourAmount(t, f, to)
    assert.ok(n > 0, `부을 수 없는 수 ${f}→${to}`)
    for (let k = 0; k < n; k++) t[to].push(t[f].pop())
  }
  return t
}

test('판: 색마다 네 칸, 빈 관 둘, 처음부터 끝난 관 없음, 그리고 풀린다', () => {
  for (const level of LEVELS) {
    const spec = levelSpec(level)
    const { tubes } = generate(level)
    assert.equal(tubes.length, spec.colors + EMPTIES)
    const count = new Array(spec.colors).fill(0)
    for (const t of tubes) {
      assert.ok(t.length === 0 || t.length === CAP, `${level}단계 관이 덜 찼다`)
      for (const c of t) count[c] += 1
      assert.ok(runOf(t) < CAP - 1 || t.length === 0, `${level}단계 맨 위 세 칸이 한 색`)
    }
    assert.ok(count.every((n) => n === CAP), `${level}단계 색 칸 수`)
    assert.equal(tubes.filter((t) => !t.length).length, EMPTIES)
    const res = solve(tubes)
    assert.ok(res.ok, `${level}단계가 안 풀린다`)
    assert.ok(isSolved(play(tubes, res.moves)), `${level}단계 풀이가 틀렸다`)
  }
})

test('같은 단계는 언제나 같은 판, 단계가 다르면 다른 판', () => {
  assert.deepEqual(generate(7).tubes, generate(7).tubes)
  assert.deepEqual(createGame(23).tubes, generate(23).tubes)
  assert.notDeepEqual(generate(30).tubes, generate(31).tubes)
})

test('단계 규칙: 색 3가지에서 12가지까지, 가린 판, 도움 횟수', () => {
  assert.equal(levelSpec(1).colors, 3)
  assert.equal(levelSpec(2).colors, 4)
  assert.equal(levelSpec(17).colors, MAX_COLORS)
  assert.equal(levelSpec(9999).colors, MAX_COLORS)
  for (let n = 2; n < 60; n++) assert.ok(levelSpec(n).colors >= levelSpec(n - 1).colors, '색이 줄었다')
  assert.equal(levelSpec(HIDE_FROM - 1).hidden, false)
  assert.equal(levelSpec(HIDE_FROM).hidden, true)
  assert.equal(levelSpec(HIDE_FROM + 1).hidden, false)
  assert.equal(levelSpec(HIDE_ALL + 1).hidden, true)
  assert.deepEqual([levelSpec(29).undos, levelSpec(29).hints], [5, 2])
  assert.deepEqual([levelSpec(30).undos, levelSpec(30).hints], [3, 1])
  // 40단계 뒤 계단: 45 더 엉킨 판 · 50 관 더하기 없음 · 60 되돌리기 1번 · 70 힌트 없음
  assert.ok(levelSpec(45).tries > levelSpec(44).tries)
  assert.deepEqual([levelSpec(49).extra, levelSpec(50).extra], [1, 0])
  assert.deepEqual([levelSpec(59).undos, levelSpec(60).undos], [3, 1])
  assert.deepEqual([levelSpec(69).hints, levelSpec(70).hints], [1, 0])
  assert.ok(levelSpec(70).tries > levelSpec(69).tries)
  for (let n = 2; n < 200; n++) {
    const [a, b] = [levelSpec(n - 1), levelSpec(n)]
    assert.ok(b.undos <= a.undos && b.hints <= a.hints && b.extra <= a.extra && b.tries >= a.tries, `${n}단계에서 쉬워졌다`)
  }
})

test('도움이 없는 단계: 관 더하기·힌트를 못 쓰고, 저장한 판도 되살아난다', () => {
  const game = createGame(70)
  assert.equal(addTube(game), false)
  assert.equal(useHint(game), null)
  const empty = game.tubes.findIndex((t) => !t.length)
  assert.ok(pour(game, 0, empty))
  const back = restore(JSON.parse(JSON.stringify(snapshot(game))))
  assert.deepEqual(back.tubes, game.tubes)
  assert.equal(back.extra, 0)
  assert.equal(back.hints, 0)
})

test('붓기: 같은 색 위나 빈 관에만, 이어진 칸은 들어갈 만큼 한꺼번에', () => {
  const tubes = [[0, 1, 1], [2, 1], [], [0, 0, 2, 2]]
  assert.equal(pourAmount(tubes, 0, 1), 2) // 1 두 칸이 1 위로
  assert.equal(pourAmount(tubes, 0, 2), 2) // 빈 관으로
  assert.equal(pourAmount(tubes, 1, 3), 0) // 꽉 찬 관
  assert.equal(pourAmount(tubes, 3, 0), 0) // 맨 위 색이 다르다
  assert.equal(pourAmount(tubes, 2, 0), 0) // 빈 관에서는 못 붓는다
  assert.equal(pourAmount([[1, 1, 1], [0, 0, 1]], 0, 1), 1) // 한 칸 자리만 있다
  assert.ok(isDone([3, 3, 3, 3]))
  assert.ok(!isDone([3, 3, 3]))
  assert.ok(isSolved([[1, 1, 1, 1], [], [0, 0, 0, 0]]))
  assert.ok(!isSolved([[1, 1, 1, 1], [0], [0, 0, 0]]))
})

test('한 판: 붓고, 되돌리고, 관을 더하고, 끝까지 풀면 통과', () => {
  const game = createGame(5)
  const empty = game.tubes.findIndex((t) => !t.length)
  const from = 0
  const before = game.tubes.map((t) => t.slice())
  assert.equal(pour(game, from, from), null)
  const res = pour(game, from, empty)
  assert.ok(res && res.amount >= 1)
  assert.equal(game.moves, 1)
  assert.ok(undo(game))
  assert.deepEqual(game.tubes, before)
  assert.equal(game.undos, game.maxUndos - 1)
  assert.equal(undo(game), null) // 되돌릴 게 없다

  assert.ok(addTube(game))
  assert.equal(game.tubes.length, before.length + 1)
  assert.equal(addTube(game), false) // 한 번뿐

  // 힌트를 따라가다가, 힌트가 떨어지면 남은 풀이를 찾아 끝까지 붓는다
  for (let h = useHint(game); h; h = useHint(game)) assert.ok(pour(game, h.from, h.to))
  assert.equal(game.hints, 0)
  for (const [f, t] of solve(game.tubes).moves) assert.ok(pour(game, f, t))
  assert.ok(game.won)
  assert.equal(pour(game, 0, 1), null) // 끝난 판은 더 못 붓는다
})

test('되돌리기 횟수를 다 쓰면 더 못 되돌린다', () => {
  const game = createGame(3)
  const empty = game.tubes.findIndex((t) => !t.length)
  for (let k = 0; k < game.maxUndos; k++) {
    assert.ok(pour(game, 0, empty))
    assert.ok(undo(game))
  }
  assert.ok(pour(game, 0, empty))
  assert.equal(undo(game), null)
})

test('가린 판: 맨 위만 보이고, 부어 내면 그 아래가 드러난다', () => {
  const game = createGame(HIDE_FROM)
  assert.ok(game.hidden)
  game.tubes.forEach((t, i) => assert.equal(game.hide[i], Math.max(0, t.length - 1)))
  const empty = game.tubes.findIndex((t) => !t.length)
  const res = pour(game, 0, empty)
  assert.equal(game.hide[0], Math.max(0, game.tubes[0].length - 1))
  assert.equal(game.hide[empty], 0)
  assert.ok(res)
  // 되돌려도 한 번 드러난 칸은 다시 가려지지 않는다
  undo(game)
  assert.ok(game.hide[0] <= game.tubes[0].length - 1 - res.amount)
  assert.equal(createGame(HIDE_FROM - 1).hide.every((h) => h === 0), true)
})

test('힌트를 계속 따라가면 빙빙 돌지 않고 풀린다', () => {
  for (const level of [8, 18, 33]) {
    const game = createGame(level)
    for (let guard = 0; !game.won && guard < 300; guard++) {
      game.hints = 1 // 힌트를 다 써도 계속 받는다고 치고
      const h = useHint(game)
      assert.ok(h && !h.stuck, `${level}단계 힌트가 막혔다`)
      assert.ok(pour(game, h.from, h.to))
    }
    assert.ok(game.won, `${level}단계 힌트만 따라가서 못 풀었다`)
  }
})

test('힌트: 막힌 판이면 알려 주고 힌트는 줄지 않는다', () => {
  // 빈 관이 없고 맨 위가 모두 달라 아무 데도 못 붓는 판
  const game = createGame(1)
  game.tubes = [[0, 1, 2, 0], [1, 2, 0, 1], [2, 0, 1, 2]]
  game.hide = [0, 0, 0]
  assert.equal(hasMove(game), false)
  const h = useHint(game)
  assert.ok(h.stuck)
  assert.equal(game.hints, game.maxHints)
  game.hints = 0
  assert.equal(useHint(createGame(1)).stuck, undefined) // 새 판은 힌트가 나온다
})

test('풀이: 안 풀리는 판은 못 푼다고 한다', () => {
  assert.equal(solve([[0, 1, 0, 1], [1, 0, 1, 0]]).ok, false)
  const res = solve([[0, 1, 0, 1], [1, 0, 1, 0], []])
  assert.ok(res.ok)
  assert.ok(isSolved(play([[0, 1, 0, 1], [1, 0, 1, 0], []], res.moves)))
})

test('저장: 하던 판을 되살리고, 맞지 않는 저장은 버린다', () => {
  const game = createGame(12)
  const empty = game.tubes.findIndex((t) => !t.length)
  pour(game, 0, empty)
  addTube(game)
  const saved = JSON.parse(JSON.stringify(snapshot(game)))
  const back = restore(saved)
  assert.deepEqual(back.tubes, game.tubes)
  assert.deepEqual(back.hide, game.hide)
  assert.deepEqual(back.history, game.history)
  assert.equal(back.extra, 0)
  assert.equal(back.moves, 1)
  assert.ok(undo(back)) // 되살린 판에서도 되돌릴 수 있다

  assert.equal(restore(freshSnapshot(12)), null) // 단계만 있으면 새로 연다
  assert.equal(freshSnapshot(0).level, 1)
  assert.equal(restore(null), null)
  assert.equal(restore({ ...saved, tubes: saved.tubes.slice(1) }), null) // 관 수가 다르다
  const wrong = JSON.parse(JSON.stringify(saved))
  wrong.tubes[0][0] = (wrong.tubes[0][0] + 1) % game.colors // 색 칸 수가 어긋난다
  assert.equal(restore(wrong), null)
  assert.equal(restore({ ...saved, undos: 99 }), null)
  assert.deepEqual(restart(back).tubes, generate(12).tubes)
})

test('전문가 시간: 1단계 36초, 단계마다 줄고 바닥에서 멈춘다, 가린 판은 더 준다', () => {
  assert.equal(timeLimit(1), 36)
  for (let n = 2; n < 300; n++) assert.ok(secondsPerColor(n) <= secondsPerColor(n - 1), `${n}단계 색당 시간이 늘었다`)
  assert.equal(secondsPerColor(9999), MIN_TIME_PER_COLOR)
  assert.equal(timeLimit(9999), Math.ceil(MAX_COLORS * MIN_TIME_PER_COLOR * HIDDEN_TIME))
  // 같은 단계 근처에서 가린 판(짝수)이 안 가린 판(홀수)보다 시간을 더 준다
  assert.ok(timeLimit(HIDE_FROM) > timeLimit(HIDE_FROM + 1))
  assert.ok(bonusSeconds(1) > 0 && bonusSeconds(1) < secondsPerColor(1))
  // 판을 다 푸는 데 드는 붓기 수보다 넉넉하다 (한 번 붓는 데 1초 넘게 준다)
  for (const level of [1, 17, 40, 99]) assert.ok(timeLimit(level) > generate(level).steps, `${level}단계 시간이 너무 짧다`)
})

test('시간이 다 되면 더 못 붓고, 처음부터 다시 하면 새 판', () => {
  const game = createGame(4)
  const empty = game.tubes.findIndex((t) => !t.length)
  assert.ok(pour(game, 0, empty))
  assert.ok(expire(game))
  assert.equal(expire(game), false) // 두 번 끝나지 않는다
  assert.equal(pour(game, 1, empty), null)
  assert.equal(undo(game), null)
  assert.equal(addTube(game), false)
  assert.equal(useHint(game), null)
  const again = restart(game)
  assert.equal(again.over, false)
  assert.deepEqual(again.tubes, generate(4).tubes)
})


test('90초: 곡선 압축, 같은 판, 점수는 부분 진행까지 센다', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => levelSpec90(n).colors), [3, 5, 7, 9, 9])
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => levelSpec90(n).hidden), [false, false, false, true, false, true])
  for (const stage of [1, 2, 3, 4, 5]) {
    const spec = levelSpec90(stage)
    const board = generate90(stage)
    assert.equal(board.tubes.length, spec.colors + EMPTIES)
    assert.ok(solve(board.tubes).ok, `90초 ${stage}단계가 안 풀린다`)
    assert.deepEqual(createGame90(stage).tubes, board.tubes)
    assert.deepEqual(restart90(createGame90(stage)).tubes, board.tubes)
  }
  assert.notDeepEqual(generate90(1).tubes, generate(1).tubes)
  const game = createGame90(1)
  game.tubes = [[0, 0, 0, 0], [1, 1], [], []]
  game.moves = 10
  assert.equal(progress90(game), SCORE90.tube - 10 * SCORE90.pour)
  assert.equal(clearBonus90(2, true), 700)
  assert.equal(total90(1000, 50, game), 1000 - 50 + progress90(game))
  assert.equal(total90(0, 999, null), 0)
})
