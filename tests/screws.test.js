// 봄날 나사 풀기 규칙 검사 - 화면 없이 logic.js 만 돌려 본다
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  PER_BOX, TRAY, MAX_COLORS, levelSpec, generate, createGame, restart, unscrew, undo, addSlot, covered, freeScrews,
  hasMove, snapshot, freshSnapshot, restore, timeLimit, expire, edgeDist, R, luckOf, thinkPlay,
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
    for (let k = 0; k < 20; k++) if (thinkPlay(board, rnd, TRAY + 1)) wins += 1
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
  assert.ok(addSlot(g))
  assert.equal(g.tray.length, TRAY + 1)
  assert.equal(addSlot(g), false, '받침 더하기는 한 번')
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
