// 봄날 틱택토 규칙 검사 - 화면 없이 logic.js 만 돌려 본다
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  EMPTY, O, X, other, emptyBoard, openCells, winLine, outcome, createGame, play, chooseMove, LEVELS,
  moveSeconds, timeOut, EXPERT_START_SECONDS, EXPERT_MIN_SECONDS,
  SPRINT, SCORE90, createRun90, applyResult90,
} from '../public/games/tictactoe/logic.js'

const parse = (s) => s.replace(/\s/g, '').split('').map((ch) => (ch === 'O' ? O : ch === 'X' ? X : EMPTY))

test('세 줄을 이으면 이기고, 다 차면 비긴다', () => {
  assert.deepEqual(winLine(parse('OOO X.X ...')), { mark: O, line: [0, 1, 2] })
  assert.equal(winLine(parse('X.. .X. ..X')).mark, X)
  assert.equal(outcome(parse('OXO OXX XOO')), 0)
  assert.equal(outcome(parse('O.. ... ...')), null)
})

test('번갈아 두고, 끝나면 더 둘 수 없다', () => {
  const g = createGame(O)
  assert.ok(play(g, 0))
  assert.equal(g.turn, X)
  assert.equal(play(g, 0), false) // 이미 찬 칸
  play(g, 3); play(g, 1); play(g, 4); play(g, 2)
  assert.equal(g.over, true)
  assert.equal(g.result, O)
  assert.deepEqual(g.line, [0, 1, 2])
  assert.equal(play(g, 8), false)
})

test('컴퓨터가 먼저 둘 수도 있다', () => {
  const g = createGame(X)
  assert.equal(g.turn, X)
})

test('어느 난이도든 빈칸을 고르고 판은 그대로 둔다', () => {
  const b = parse('OX. .O. ...')
  for (const level of LEVELS) {
    const before = b.slice()
    for (let n = 0; n < 20; n++) assert.ok(openCells(b).includes(chooseMove(b, X, level)))
    assert.deepEqual(b, before)
  }
  assert.equal(chooseMove(parse('OXO OXX XOO'), X, 'hard'), -1)
})

test('중급은 이길 자리를 잡고, 질 자리를 막는다', () => {
  for (let n = 0; n < 30; n++) {
    assert.equal(chooseMove(parse('XX. OO. ...'), X, 'normal'), 2) // 이기기가 막기보다 먼저
    assert.equal(chooseMove(parse('OO. X.. ...'), X, 'normal'), 2) // 막기
  }
})

// 사람이 둘 수 있는 모든 수를 다 둬 본다. 고급이 한 번이라도 지면 실패
function hardNeverLoses(turn, board) {
  const result = outcome(board)
  if (result !== null) return result !== O
  if (turn === X) {
    // 고급이 고를 수 있는 가장 좋은 수가 여럿이라 난수로 갈린다 - 난수 몇 개를 다 해 본다
    for (const r of [0, 0.34, 0.67, 0.99]) {
      const m = chooseMove(board, X, 'hard', () => r)
      const nb = board.slice()
      nb[m] = X
      if (!hardNeverLoses(O, nb)) return false
    }
    return true
  }
  return openCells(board).every((i) => {
    const nb = board.slice()
    nb[i] = O
    return hardNeverLoses(X, nb)
  })
}

test('고급은 어떻게 둬도 지지 않는다 (먼저 두든 나중에 두든)', () => {
  assert.ok(hardNeverLoses(O, emptyBoard()))
  assert.ok(hardNeverLoses(X, emptyBoard()))
})

test('중급은 두 갈래 함정에 걸릴 수 있다 - 고급과 차이가 난다', () => {
  // ○ 가 귀 두 곳을 쥐고 ✕ 가 가운데에 있을 때, 변이 아닌 귀를 두면 ○ 가 두 갈래를 만든다
  let fell = false
  for (let n = 0; n < 200 && !fell; n++) {
    const m = chooseMove(parse('O.. .X. ..O'), X, 'normal')
    if ([2, 6].includes(m)) fell = true
  }
  assert.ok(fell)
  for (let n = 0; n < 50; n++) assert.ok([1, 3, 5, 7].includes(chooseMove(parse('O.. .X. ..O'), X, 'hard')))
  assert.equal(other(O), X)
})

test('전문가: 한 수 시간은 4초에서 연승마다 2%씩 줄고 1.5초에서 멈춘다', () => {
  assert.equal(moveSeconds(0), EXPERT_START_SECONDS)
  assert.equal(moveSeconds(), EXPERT_START_SECONDS)
  assert.ok(Math.abs(moveSeconds(1) - EXPERT_START_SECONDS * 0.98) < 1e-9)
  for (let n = 1; n < 200; n++) assert.ok(moveSeconds(n) <= moveSeconds(n - 1))
  assert.equal(moveSeconds(1000), EXPERT_MIN_SECONDS)
  assert.equal(moveSeconds(-3), EXPERT_START_SECONDS) // 망가진 연승 수는 0 으로
})

test('전문가: 시간이 다 되면 그 판은 지고, 더 둘 수 없다', () => {
  const g = createGame(O)
  play(g, 4)
  assert.ok(timeOut(g, O))
  assert.equal(g.over, true)
  assert.equal(g.result, X)
  assert.equal(g.timeUp, true)
  assert.equal(play(g, 0), false)
  assert.equal(timeOut(g, X), false) // 두 번 끝나지 않는다
})

test('90초 연전: 판 간격 0.6초 · 컴퓨터 대기 180ms · 한 수 6초', () => {
  assert.deepEqual(SPRINT, { moveMs: 6000, cpuMs: 180, gapMs: 600 })
})

test('90초 점수: 승 100 · 무 40(고급 120) · 패 -20, 총점은 0 아래로 안 간다', () => {
  const run = createRun90()
  assert.equal(applyResult90(run, 'w', 'easy'), 100)
  assert.equal(applyResult90(run, 'd', 'normal'), 40)
  assert.equal(applyResult90(run, 'd', 'hard'), 120) // 고급은 지지 않으니 무가 천장
  assert.equal(applyResult90(run, 'l', 'hard'), -20)
  assert.equal(run.score, 240)
  assert.deepEqual([run.w, run.d, run.l, run.games], [1, 2, 1, 4])
  const poor = createRun90()
  assert.equal(applyResult90(poor, 'l', 'easy'), -20)
  assert.equal(poor.score, 0) // 음수로 내려가지 않는다
})

test('90초 연승 보너스: 2연승부터 +20씩, 최대 +100, 무·패면 끊긴다', () => {
  const run = createRun90()
  const gains = Array.from({ length: 8 }, () => applyResult90(run, 'w', 'normal'))
  assert.deepEqual(gains, [100, 120, 140, 160, 180, 200, 200, 200]) // 6연승부터 상한
  assert.equal(run.streak, 8)
  assert.equal(run.bestStreak, 8)
  applyResult90(run, 'd', 'normal')
  assert.equal(run.streak, 0)
  assert.equal(applyResult90(run, 'w', 'normal'), 100) // 보너스 없이 다시 시작
  applyResult90(run, 'l', 'normal')
  assert.equal(run.streak, 0)
  assert.equal(run.bestStreak, 8)
})

test('90초 선공 교대: 첫 판은 사람, 판마다 바뀐다', () => {
  const run = createRun90()
  assert.equal(run.first, O)
  applyResult90(run, 'w', 'easy')
  assert.equal(run.first, X)
  applyResult90(run, 'l', 'easy')
  assert.equal(run.first, O)
})
