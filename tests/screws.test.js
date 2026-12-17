// 봄날 나사 풀기 규칙 검사 - 화면 없이 logic.js 만 돌려 본다
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  PER_BOX, TRAY, MAX_COLORS, levelSpec, generate, createGame, restart, unscrew, undo, addSlot, covered, freeScrews,
  hasMove, snapshot, freshSnapshot, restore, timeLimit, expire, edgeDist, R, luckOf, thinkPlay,
  placed, swingRoom, decided, autoPick,
} from '../public/games/screws/logic.js'

const LEVELS = Array.from({ length: 60 }, (_, i) => i + 1).concat([75, 99, 250, 1000, 9999])

// 만든 판의 풀이 순서(order)대로 빼면 받침이 넘치지 않고 다 풀린다
test('판: 공구함 수만큼 나사, 색마다 3의 배수, 풀이 순서대로 하면 풀린다', () => {
  for (const level of LEVELS) {
    const spec = levelSpec(level)
    const board = generate(level)
    assert.equal(board.screws.length, spec.groups * PER_BOX, `${level}단계 나사 수`)
    assert.equal(board.queue.length, spec.groups, `${level}단계 공구함 수`)
    const count = new Array(MAX_COLORS).fill(0)
    for (const s of board.screws) count[s.color] += 1
    for (const c of board.queue) count[c] -= PER_BOX
    assert.ok(count.every((n) => n === 0), `${level}단계 색 수가 공구함과 안 맞는다`)
    // 나사는 자기 판 안에 있다
    for (const s of board.screws) assert.ok(edgeDist(board.plates[s.plate], s.x, s.y) < -R / 2, `${level}단계 나사가 판 밖`)
    const g = createGame(level)
    assert.ok(freeScrews(g).length > 0, `${level}단계 처음에 뺄 나사가 없다`)
    for (const i of board.order) {
      const res = unscrew(g, i)
      assert.ok(res.ok, `${level}단계 풀이 순서에서 막혔다 (${res.why})`)
    }
    assert.ok(g.won, `${level}단계 다 뺐는데 통과가 아니다`)
  }
})

// 막 눌러서는 거의 못 깨고, 생각하며 두면 깰 수 있다
test('난이도: 아무렇게나 누르면 대개 막히고, 생각하며 두면 깨진다', () => {
  let x = 2024
  const rnd = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296)
  let sum = 0
  let n = 0
  for (let level = 4; level <= 60; level++) {
    const board = generate(level)
    const luck = luckOf(board, 30, rnd)
    sum += luck.random
    n += 1
    assert.ok(luck.random <= 0.6, `${level}단계: 아무렇게나 눌러 ${Math.round(luck.random * 100)}% 깨진다`)
    let wins = 0
    for (let k = 0; k < 20; k++) if (thinkPlay(board, rnd, TRAY)) wins += 1
    assert.ok(wins > 0, `${level}단계: 생각하며 둬도 못 깬다`)
  }
  assert.ok(sum / n <= 0.1, `아무렇게나 눌러 깨지는 비율 평균 ${Math.round((sum / n) * 100)}%`)
})

test('같은 단계는 같은 판', () => {
  for (const level of [1, 7, 33]) assert.deepEqual(generate(level), generate(level))
})

test('가린 나사는 못 빼고, 받침이 꽉 차면 맞는 색만 뺄 수 있다', () => {
  const g = createGame(10)
  const hid = g.screws.findIndex((_, i) => covered(g, i))
  assert.ok(hid >= 0, '10단계에 가린 나사가 있어야 한다')
  assert.deepEqual(unscrew(g, hid), { ok: false, why: 'covered' })
  // 받침을 일부러 채운다
  g.tray = new Array(TRAY).fill(0)
  const open = new Set(g.boxes.filter(Boolean).map((b) => b.color))
  const wrong = freeScrews(g).find((i) => !open.has(g.screws[i].color))
  assert.ok(wrong !== undefined, '맞지 않는 색 나사가 있어야 한다')
  assert.deepEqual(unscrew(g, wrong), { ok: false, why: 'full' })
  assert.equal(g.moves, 0, '못 뺀 수는 세지 않는다')
})

test('공구함이 차면 다음 공구함이 오고 받침의 같은 색이 옮겨 간다', () => {
  const level = 12
  const g = createGame(level)
  const { order } = generate(level)
  let sawDone = false
  for (const i of order) {
    const res = unscrew(g, i)
    for (const e of res.events) {
      if (e.kind === 'done') sawDone = true
    }
    assert.ok(g.boxes.every((b) => !b || b.n < PER_BOX), '다 찬 공구함이 남아 있다')
  }
  assert.ok(sawDone, '공구함이 닫힌 적이 없다')
  assert.ok(g.won)
})

test('되돌리기·받침 더하기', () => {
  const g = createGame(5)
  const i = freeScrews(g)[0]
  unscrew(g, i)
  assert.equal(g.moves, 1)
  assert.ok(undo(g))
  assert.equal(g.moves, 0)
  assert.equal(g.screws[i].out, false)
  assert.equal(g.undos, g.maxUndos - 1)
  assert.equal(addSlot(g), false, '받침 더하기는 단계마다 주지 않는다 (화면이 모아 둔 만큼 넣는다)')
  g.extra = 3
  assert.ok(addSlot(g))
  assert.equal(g.tray.length, TRAY + 1)
  assert.equal(g.extra, 2)
  assert.equal(addSlot(g), false, '받침 더하기는 한 판에 한 번')
  // 되돌려도 늘린 받침은 그대로
  unscrew(g, freeScrews(g)[0])
  undo(g)
  assert.equal(g.tray.length, TRAY + 1)
  assert.ok(hasMove(g))
})

test('저장한 판을 되살린다 (틀린 저장은 버린다)', () => {
  const g = createGame(8)
  const { order } = generate(8)
  for (const i of order.slice(0, 7)) unscrew(g, i)
  const back = restore(JSON.parse(JSON.stringify(snapshot(g))))
  assert.deepEqual(back.screws.map((s) => s.out), g.screws.map((s) => s.out))
  assert.deepEqual(back.tray, g.tray)
  assert.deepEqual(back.boxes, g.boxes)
  assert.equal(restore(freshSnapshot(3)).level, 3)
  const bad = snapshot(g)
  bad.tray = [0, 0, 0, 0, 0]
  assert.equal(restore(bad), null)
  assert.equal(restore({ v: 9, level: 2 }), null)
  assert.equal(restart(g).moves, 0)
})

test('전문가 모드: 시간은 단계가 오를수록 나사 하나 몫이 줄고, 끝나면 더 못 뺀다', () => {
  assert.ok(timeLimit(1) >= 30)
  assert.ok(timeLimit(18) / (levelSpec(18).groups * PER_BOX) > timeLimit(500) / (levelSpec(500).groups * PER_BOX))
  const g = createGame(2)
  assert.ok(expire(g))
  assert.equal(expire(g), false)
  assert.deepEqual(unscrew(g, freeScrews(g)[0]), { ok: false, why: 'done' })
})

// 중력: 나사 하나로 붙은 판은 그 나사를 축으로 매달리고, 다 뺀 판은 아래 나사에 걸리거나 떨어져 나간다
test('중력: 판이 돌아 매달리거나 나사에 걸리고, 되돌리면 제자리로', () => {
  let swings = 0
  let caught = 0
  for (const level of [5, 12, 20, 33, 50]) {
    const g = createGame(level)
    for (const i of generate(level).order) {
      const before = g.plates.map((p) => [p.gone, p.turn, p.dy])
      const res = unscrew(g, i)
      assert.ok(res.ok, `${level}단계 풀이대로 못 뺌`)
      for (const e of res.events) {
        if (e.kind === 'swing') {
          swings += 1
          const p = g.plates[e.plate]
          // 축은 남은 나사 자리
          const left = g.screws.filter((s) => s.plate === e.plate && !s.out)
          assert.equal(left.length, 1)
          assert.equal(p.pvx, left[0].x)
          assert.equal(p.pvy, left[0].y)
          // 걸린 판은 더 못 돈다
          if (!e.free) assert.ok(swingRoom(g, e.plate, p.turn, Math.sign(e.to - e.from), 0.2) < 0.02)
        }
        if (e.kind === 'drop') {
          caught += 1
          assert.ok(e.to > e.from)
          assert.ok(!g.plates[e.plate].gone)
          assert.equal(g.screws.filter((s) => s.plate === e.plate && !s.out).length, 0)
        }
      }
      // 판이 움직였으면 그 아래 나사가 드러나거나 가려질 수 있다 - 가림은 지금 자리로 본다
      for (let j = 0; j < g.screws.length; j++) {
        const sc = g.screws[j]
        if (sc.out) continue
        let cov = false
        for (let k = sc.plate + 1; k < g.plates.length; k++) {
          const p = g.plates[k]
          if (p.gone) continue
          if (edgeDist(placed(p, p.turn, p.pvx, p.pvy, p.dy), sc.x, sc.y) < R * 0.55) cov = true
        }
        assert.equal(covered(g, j), cov, `${level}단계 나사 ${j} 가림`)
      }
      // 되돌리면 판 자리도 돌아온다
      if (g.undos > 0 && res.events.some((e) => e.kind !== 'box' && e.kind !== 'tray')) {
        const after = g.plates.map((p) => [p.gone, p.turn, p.dy])
        assert.ok(undo(g))
        assert.deepEqual(g.plates.map((p) => [p.gone, p.turn, p.dy]), before)
        assert.ok(unscrew(g, i).ok)
        assert.deepEqual(g.plates.map((p) => [p.gone, p.turn, p.dy]), after)
      }
    }
    assert.ok(g.won, `${level}단계 안 풀림`)
    assert.ok(g.plates.every((p) => p.gone), '다 풀면 판도 다 떨어진다')
  }
  assert.ok(swings > 0, '매달리는 판이 있다')
  assert.ok(caught > 0, '다 빼고도 걸리는 판이 있다')
})

test('중력: 저장했다 되살리면 판 자리도 같다', () => {
  const g = createGame(20)
  for (const i of generate(20).order.slice(0, 12)) unscrew(g, i)
  const back = restore(JSON.parse(JSON.stringify(snapshot(g))))
  assert.ok(back)
  assert.deepEqual(back.plates.map((p) => [p.gone, p.turn, p.dy, p.pvx, p.pvy]), g.plates.map((p) => [p.gone, p.turn, p.dy, p.pvx, p.pvy]))
  for (let j = 0; j < g.screws.length; j++) assert.equal(covered(back, j), covered(g, j))
})

test('마지막: 고를 것이 없으면 끝이 정해졌다고 보고, 알아서 빼면 다 풀린다', () => {
  for (const level of [3, 12, 20, 40]) {
    const g = createGame(level)
    const order = generate(level).order
    assert.equal(decided(g), false, '처음부터 정해진 판은 없다')
    let at = -1
    for (let k = 0; k < order.length; k++) {
      if (decided(g)) {
        at = k
        break
      }
      unscrew(g, order[k])
    }
    assert.ok(at >= 0, `${level}단계: 끝이 정해지는 때가 온다`)
    // 정해진 뒤에도 판은 그대로 (되돌리기 기록도)
    const moves = g.moves
    const hist = g.history.length
    for (let guard = 0; !g.won && guard < 60; guard++) assert.ok(unscrew(g, autoPick(g)).ok)
    assert.ok(g.won, `${level}단계: 알아서 빼면 깬다`)
    assert.ok(g.moves > moves && g.history.length >= Math.min(hist, 60))
  }
})

// 90초 모드: 압축 곡선(12/3 → 18/5 → 24/6 → 30/8), 전원 같은 판, 부분 진행까지 세는 점수
test('90초: 단계 곡선과 판이 풀리고, 점수는 부분 진행까지 센다', async () => {
  const { levelSpec90, generate90, createGame90, SCORE90, progress90, clearBonus90, total90 } =
    await import('../public/games/screws/logic.js')
  assert.deepEqual(
    [1, 2, 3, 4].map((s) => [levelSpec90(s).groups * PER_BOX, levelSpec90(s).colors]),
    [[12, 3], [18, 5], [24, 6], [30, 8]],
  )
  for (let stage = 1; stage <= 5; stage++) {
    const board = generate90(stage)
    assert.equal(board.screws.length, levelSpec90(stage).groups * PER_BOX)
    assert.deepEqual(generate90(stage), board, '같은 단계는 같은 판')
    const g = createGame90(stage)
    assert.equal(g.extra, 1, '받침 더하기는 판마다 하나')
    for (const i of board.order) assert.ok(unscrew(g, i).ok, `90초 ${stage}단계 풀이 순서에서 막혔다`)
    assert.ok(g.won)
    assert.equal(progress90(g), board.screws.length * SCORE90.screw + levelSpec90(stage).groups * SCORE90.box)
  }
  // 부분 진행: 나사 몇 개만 빼도 그만큼 점수, 되돌리면 진행 점수도 돌아온다
  const g = createGame90(1)
  const order = generate90(1).order
  for (const i of order.slice(0, 3)) unscrew(g, i)
  const partial = progress90(g)
  assert.ok(partial >= 3 * SCORE90.screw)
  assert.ok(undo(g))
  assert.ok(progress90(g) < partial)
  // 총점: 확정 점수 - 벌점 + 부분 진행, 0 아래로는 안 내려간다
  assert.equal(clearBonus90(2, true), 200 * 2 + 100)
  assert.equal(clearBonus90(2, false), 200 * 2)
  assert.equal(total90(1000, SCORE90.undo + SCORE90.addSlot, g), 1000 - 130 + progress90(g))
  assert.equal(total90(0, 9999, null), 0)
})
