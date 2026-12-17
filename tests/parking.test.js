// 봄날 주차장 규칙 검사 - 화면 없이 logic.js 만 돌려 본다
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  SPOTS, MAX_COLORS, WAIT_EASY, WAIT, WAIT_SMALL, WAIT_SMALL_FROM, rateBoard, settled, finish, levelSpec, encodeVs, decodeVs, compareVs, helpUsed, VS_MAX_TENTHS, generate, solve,
  createGame, restart, tap, undo, addSpot, useHint, hasMove, canTap, canRescue, frontOf, bayColor, nextColor,
  snapshot, freshSnapshot, restore, timeLimit, secondsPerCar, bonusSeconds, expire, TIME_PER_CAR, MIN_TIME_PER_CAR, MAX_LANE,
  levelSpec90, generate90, createGame90, restart90, SCORE90, progress90, clearBonus90, total90,
} from '../public/games/parking/logic.js'

const LEVELS = Array.from({ length: 60 }, (_, i) => i + 1).concat([80, 99, 250, 1000, 9999])
const stateOf = (g) => ({ pos: g.pos.slice(), bays: g.bays.map((b) => (b ? { ...b } : null)), next: g.next, wait: g.wait.slice(), parked: g.parked })

// 손으로 만든 작은 판: 열린 칸 2개(색 0, 1), 그다음 색 2 칸. 임시 주차는 단계 규칙대로
function custom(level, lanes, queue) {
  const g = createGame(level)
  const fresh = restore({ ...snapshot(g), lanes, queue, pos: lanes.map(() => 0), bays: [[0, 0], [1, 0]].slice(0, levelSpec(level).open), next: levelSpec(level).open, wait: new Array(levelSpec(level).wait).fill(null), parked: 0, moves: 0 })
  return fresh
}

test('판: 색마다 (칸 수 × 4)대, 줄 수·칸 수가 단계 규칙대로, 정답 길대로 두면 풀린다', () => {
  for (const level of LEVELS) {
    const spec = levelSpec(level)
    const board = generate(level)
    assert.equal(board.lanes.length, spec.lanes, `${level}단계 줄 수`)
    assert.equal(board.queue.length, spec.bays, `${level}단계 칸 수`)
    const want = new Array(spec.colors).fill(0)
    for (const c of board.queue) want[c] += SPOTS
    const have = new Array(spec.colors).fill(0)
    for (const lane of board.lanes) {
      assert.ok(lane.length >= 1, `${level}단계 빈 줄`)
      for (const c of lane) have[c] += 1
    }
    assert.deepEqual(have, want, `${level}단계 색별 차 수`)
    assert.ok(new Set(board.queue).size === spec.colors, `${level}단계 안 쓰는 색`)
    // 정답 길
    const g = createGame(level)
    for (const lane of board.path) assert.ok(tap(g, lane), `${level}단계 정답 길이 막혔다`)
    assert.ok(g.won, `${level}단계가 정답 길로 안 풀린다`)
    assert.equal(g.parked, spec.bays * SPOTS)
  }
})

test('풀이기: 처음 판에서 풀이를 찾고, 그 풀이대로 두면 풀린다', () => {
  for (const level of [1, 5, 10, 15, 20, 30, 40, 45, 60, 1000]) {
    const g = createGame(level)
    const res = solve(g.board, stateOf(g))
    assert.ok(res.ok, `${level}단계 풀이를 못 찾았다 (본 판 ${res.visited})`)
    for (const lane of res.moves) assert.ok(tap(g, lane))
    assert.ok(g.won, `${level}단계 풀이가 틀렸다`)
  }
})

// "맞는 색이 얕은 줄부터 판다" 같은 요령만으로는 가끔 막혀야 한다 (2026-12-11 사용자: 클릭만 하면 깨진다).
// 그렇다고 요령이 늘 막히는 판만 내면 '찍어야 깬다'는 말을 들었다 - 단계별 목표(hard) 가까이로
test('난이도: 1~2단계는 요령으로 깨지고, 3단계부터는 요령이 단계 목표만큼 막힌다', () => {
  for (const level of [1, 2]) {
    const r = rateBoard(generate(level), level, 20, 3)
    assert.ok(r.dig <= 2, `${level}단계 연습판이 어렵다 (요령 ${r.dig}/20 막힘)`)
  }
  for (const level of [3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 25, 30, 40, 50, 99]) {
    const r = rateBoard(generate(level), level, 20, 3)
    const smart = Math.min(r.dig, r.soon)
    const want = levelSpec(level).hard * 20
    assert.ok(smart >= Math.max(2, want - 6), `${level}단계가 요령으로 너무 쉽게 깨진다 (${JSON.stringify(r)}, 목표 ${want}/20)`)
  }
})

test('같은 단계는 언제나 같은 판, 단계가 다르면 다른 판', () => {
  assert.deepEqual(generate(7).lanes, generate(7).lanes)
  assert.deepEqual(createGame(23).board.queue, generate(23).queue)
  assert.notDeepEqual(generate(30).lanes, generate(31).lanes)
})

test('단계 규칙: 색·줄·칸, 임시 주차, 도움 횟수', () => {
  assert.deepEqual([levelSpec(1).colors, levelSpec(1).lanes, levelSpec(1).open], [3, 2, 2])
  assert.equal(levelSpec(14).colors, MAX_COLORS)
  assert.equal(levelSpec(9999).colors, MAX_COLORS)
  assert.equal(levelSpec(14).bays, MAX_COLORS)
  assert.ok(levelSpec(15).bays > MAX_COLORS, '15단계부터 같은 색 칸이 또 온다')
  for (let n = 2; n < 80; n++) {
    const a = levelSpec(n - 1)
    const b = levelSpec(n)
    assert.ok(b.colors >= a.colors && b.lanes >= a.lanes && b.bays >= a.bays && b.open >= a.open, `${n}단계에서 줄었다`)
  }
  assert.deepEqual([levelSpec(2).wait, levelSpec(3).wait], [WAIT_EASY, WAIT])
  assert.equal(levelSpec(WAIT_SMALL_FROM - 1).wait, WAIT)
  assert.equal(levelSpec(WAIT_SMALL_FROM).wait, WAIT_SMALL)
  assert.deepEqual([levelSpec(29).undos, levelSpec(30).undos], [3, 1])
  assert.deepEqual([levelSpec(39).extra, levelSpec(40).extra], [1, 0])
  assert.deepEqual([levelSpec(49).hints, levelSpec(50).hints], [1, 0])
})

test('보내기: 같은 색 칸이면 칸으로, 아니면 임시 주차로, 칸이 다 차면 다음 칸이 오고 기다리던 차가 옮겨 간다', () => {
  // 줄 0: 2 2 0 0 0 0 / 줄 1: 1 1 1 1 2 2. 칸 순서 0, 1, 2
  const g = custom(1, [[2, 2, 0, 0, 0, 0], [1, 1, 1, 1, 2, 2]], [0, 1, 2])
  assert.ok(g)
  assert.deepEqual([bayColor(g, 0), bayColor(g, 1), nextColor(g)], [0, 1, 2])
  let r = tap(g, 0)
  assert.equal(r.to, 'wait')
  assert.deepEqual(g.wait.filter((c) => c !== null), [2])
  tap(g, 0)
  assert.deepEqual(g.wait.filter((c) => c !== null), [2, 2])
  // 줄 1 의 1 네 대 → 칸 1 이 다 차서 빠지고 색 2 칸이 온다 → 기다리던 2 두 대가 옮겨 간다
  for (let k = 0; k < 3; k++) assert.equal(tap(g, 1).to, 'bay')
  r = tap(g, 1)
  const types = r.events.map((e) => e.type)
  assert.deepEqual(types, ['park', 'leave', 'arrive', 'auto', 'park', 'auto', 'park'])
  assert.equal(bayColor(g, 1), 2)
  assert.equal(g.bays[1].count, 2)
  assert.ok(g.wait.every((c) => c === null))
  assert.equal(nextColor(g), -1)
  // 나머지를 다 보내면 통과
  while (!g.won) {
    const lane = [0, 1].find((i) => canTap(g, i))
    assert.notEqual(lane, undefined)
    tap(g, lane)
  }
  assert.ok(g.won)
  assert.ok(g.bays.every((b) => b === null))
})

test('막힘: 임시 주차가 꽉 차고 갈 곳이 없으면 보낼 수 없고, 도움을 다 쓰면 끝난다', () => {
  // 1단계(임시 주차 5). 줄 0 은 색 2 만 여섯 대 - 칸 0·1 이 열려 있어 모두 임시 주차로 가야 한다
  const g = custom(1, [[2, 2, 2, 2, 0, 0], [0, 0, 1, 1, 1, 1]], [0, 1, 2])
  for (let k = 0; k < 4; k++) tap(g, 0)
  assert.ok(hasMove(g)) // 줄 1 의 0 은 칸으로 갈 수 있다
  // 줄 1 로 0 두 대 → 칸 0 에 두 대, 남은 0 두 대는 줄 0 뒤에. 1 네 대 → 칸 1 이 빠지고 2 칸이 온다 → 기다리던 2 네 대가 들어간다
  for (let k = 0; k < 6; k++) tap(g, 1)
  assert.ok(g.wait.every((c) => c === null))
  // 새로 막히는 판
  const h = custom(1, [[2, 2, 2, 2, 2, 0], [2, 2, 2, 1, 1, 1]], [0, 1, 2])
  // 2 는 8대가 필요하지만 이 판은 색 2 칸 하나뿐 - restore 가 거른다
  assert.equal(h, null)
  const s = custom(3, [[3, 3, 3, 3, 2, 0, 0], [4, 4, 4, 4, 0, 1, 1], [2, 2, 2, 1, 1, 0]], [0, 1, 2, 3, 4])
  assert.ok(s)
  for (let k = 0; k < 3; k++) tap(s, 0) // 3 세 대 → 임시 주차 (3단계는 4자리)
  const r = tap(s, 1) // 4 → 네 번째 자리
  assert.equal(r.to, 'wait')
  assert.equal(r.stuck, true) // 맨 앞이 3·4·2 인데 열린 칸은 0·1 이고 임시 주차가 꽉 찼다
  assert.ok(!canTap(s, 0) && !canTap(s, 1) && !canTap(s, 2))
  assert.equal(tap(s, 1), null)
  assert.ok(canRescue(s))
  assert.equal(s.over, false)
  // 자리 더하기로 한 대 더 세울 수 있다
  assert.ok(addSpot(s))
  assert.equal(s.wait.length, levelSpec(3).wait + 1)
  assert.ok(canTap(s, 1))
  // 되돌리기 3번을 다 쓰고 다시 막히면 끝난다
  tap(s, 1)
  assert.ok(undo(s) && undo(s) && undo(s))
  assert.equal(undo(s), null)
  while (!s.over && !s.won) {
    const lane = [0, 1, 2].find((i) => canTap(s, i) && frontOf(s, i) !== 0 && frontOf(s, i) !== 1) ?? [0, 1, 2].find((i) => canTap(s, i))
    if (lane === undefined) break
    tap(s, lane)
  }
  assert.ok(s.over || s.won)
  if (s.over) assert.equal(s.overBy, 'stuck')
})

test('되돌리기: 칸이 빠진 수도 그대로 되돌리고, 횟수가 준다', () => {
  const g = custom(1, [[1, 1, 1, 0, 0, 0], [1, 2, 2, 2, 2, 0]], [0, 1, 2])
  for (let k = 0; k < 3; k++) tap(g, 0)
  const before = stateOf(g)
  tap(g, 1) // 1 이 네 대째 - 칸이 빠지고 2 칸이 온다
  assert.equal(bayColor(g, 1), 2)
  assert.ok(undo(g))
  assert.deepEqual(stateOf(g), before)
  assert.equal(g.undos, 2)
})

// 판 정보를 다 그려야 보고 따져서 풀 수 있다 (2026-12-11 사용자: 찍어야 깨는 게임이 됐다)
test('줄이 화면에 다 그려질 만큼만 길다', () => {
  for (const level of [1, 5, 14, 15, 27, 40, 99, 1000, 9999]) {
    for (const lane of generate(level).lanes) assert.ok(lane.length <= MAX_LANE, `${level}단계 줄이 ${lane.length}대`)
  }
})

test('힌트: 정답 길 위의 수를 주고, 따라가면 끝까지 풀린다. 막힌 판이면 줄지 않는다', () => {
  for (const level of [6, 16]) {
    const g = createGame(level)
    g.hints = 999 // 끝까지 힌트만 따라가 본다
    while (!g.won) {
      const h = useHint(g)
      assert.ok(h && h.lane !== undefined, `${level}단계 힌트가 없다`)
      assert.ok(tap(g, h.lane))
    }
  }
  const s = custom(3, [[3, 3, 3, 3, 2, 0, 0], [4, 4, 4, 4, 0, 1, 1], [2, 2, 2, 1, 1, 0]], [0, 1, 2, 3, 4])
  for (let k = 0; k < 3; k++) tap(s, 0)
  tap(s, 1)
  const hints = s.hints
  const res = useHint(s)
  assert.equal(res.stuck, true)
  assert.equal(s.hints, hints)
})

test('저장: 하던 판을 그대로 되살리고, 맞지 않는 저장은 버린다', () => {
  const g = createGame(12)
  for (let k = 0; k < 6; k++) {
    const lane = g.board.lanes.findIndex((_, i) => canTap(g, i))
    tap(g, lane)
  }
  const back = restore(JSON.parse(JSON.stringify(snapshot(g))))
  assert.ok(back)
  assert.deepEqual(stateOf(back), stateOf(g))
  assert.deepEqual(back.board, g.board)
  assert.equal(back.moves, g.moves)
  assert.equal(restore(freshSnapshot(12)), null)
  assert.equal(restore({ ...snapshot(g), parked: g.parked + 1 }), null)
  assert.equal(restore({ ...snapshot(g), lanes: g.board.lanes.slice(1) }), null)
  assert.equal(restore({ ...snapshot(g), wait: [9, null, null, null, null] }), null)
  assert.equal(restore(null), null)
  // 자리 더하기를 쓴 판
  const h = createGame(3)
  addSpot(h)
  const hb = restore(snapshot(h))
  assert.equal(hb.wait.length, levelSpec(3).wait + 1)
  assert.equal(hb.extra, 0)
})

test('같은 단계 처음부터·끝난 판에서는 못 둔다', () => {
  const g = createGame(4)
  tap(g, g.board.lanes.findIndex((_, i) => canTap(g, i)))
  const r = restart(g)
  assert.equal(r.moves, 0)
  assert.deepEqual(r.board.lanes, generate(4).lanes)
  assert.ok(expire(r))
  assert.equal(r.overBy, 'time')
  assert.equal(expire(r), false)
  assert.equal(tap(r, 0), null)
  assert.equal(undo(r), null)
  assert.equal(addSpot(r), false)
})

test('전문가 시간: 차 한 대 3초에서 단계마다 줄고, 바닥이 있다', () => {
  assert.equal(secondsPerCar(1), TIME_PER_CAR)
  assert.ok(secondsPerCar(10) < secondsPerCar(9))
  assert.equal(secondsPerCar(9999), MIN_TIME_PER_CAR)
  assert.equal(timeLimit(1), Math.ceil(levelSpec(1).bays * SPOTS * TIME_PER_CAR))
  assert.equal(bonusSeconds(1), TIME_PER_CAR)
  for (let n = 1; n < 120; n++) assert.ok(timeLimit(n) >= levelSpec(n).bays * SPOTS * MIN_TIME_PER_CAR, `${n}단계 시간이 바닥 아래`)
})

test('판 만들기가 빠르다 (가장 큰 판도 한 번에 0.2초 안)', () => {
  for (const level of [1000, 1001, 5000]) {
    const t0 = performance.now()
    generate(level)
    assert.ok(performance.now() - t0 < 200, `${level}단계가 느리다`)
  }
})

test('친구 도전 링크: 기록을 링크 글자로 담고 되읽는다, 이상한 값은 버린다', () => {
  assert.equal(encodeVs({ level: 7, ms: 42345, help: 0 }), '7-423-0')
  assert.deepEqual(decodeVs('7-423-0'), { level: 7, ms: 42300, help: 0 })
  assert.deepEqual(decodeVs(encodeVs({ level: 12, ms: 9e9, help: 2 })), { level: 12, ms: VS_MAX_TENTHS * 100, help: 2 })
  assert.equal(encodeVs({ level: 3, ms: 0, help: 0 }), '3-1-0') // 0초는 0.1초로 (되읽을 수 있게)
  for (const bad of [null, '', '0-10-0', '10000-10-0', '7-0-0', '7-36001-0', '7-10', '7-10-0-1', 'a-1-0', '7-10-100', ' 7-10-0']) {
    assert.equal(decodeVs(bad), null, String(bad))
  }
})

test('친구 도전 링크: 도움을 덜 쓴 쪽이 이기고, 같으면 빨리 깬 쪽 (0.1초 단위)', () => {
  assert.equal(compareVs({ ms: 90000, help: 0 }, { ms: 20000, help: 1 }), 1)
  assert.equal(compareVs({ ms: 20000, help: 2 }, { ms: 90000, help: 1 }), -1)
  assert.equal(compareVs({ ms: 41000, help: 1 }, { ms: 42300, help: 1 }), 1)
  assert.equal(compareVs({ ms: 42340, help: 0 }, { ms: 42300, help: 0 }), 0)
  assert.equal(compareVs({ ms: 50000, help: 0 }, { ms: 42300, help: 0 }), -1)
  const g = createGame(6)
  assert.equal(helpUsed(g), 0)
  const lane = g.board.lanes.findIndex((_, i) => canTap(g, i))
  tap(g, lane)
  undo(g)
  assert.equal(helpUsed(g), 1)
})


test('90초 곡선: 차 12→20→28→36대, 임시 주차 4자리 고정, 도움은 단계마다 같다', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => levelSpec90(n).colors * SPOTS), [12, 20, 28, 36, 36])
  assert.deepEqual([1, 2, 3, 4].map((n) => levelSpec90(n).colors), [3, 5, 7, 9])
  assert.deepEqual([1, 2, 3, 4].map((n) => levelSpec90(n).lanes), [2, 3, 4, 5])
  for (const n of [1, 2, 3, 4, 10]) {
    const spec = levelSpec90(n)
    assert.equal(spec.wait, WAIT)
    assert.deepEqual([spec.undos, spec.hints, spec.extra], [3, 1, 1])
  }
})

test('90초 판: 전원 같은 판이고 정답 길로 풀리며, 연습 판과는 씨앗이 다르다', () => {
  for (const stage of [1, 2, 3, 4]) {
    const board = generate90(stage)
    assert.deepEqual(generate90(stage).lanes, board.lanes)
    const g = createGame90(stage)
    assert.equal(g.total, levelSpec90(stage).colors * SPOTS)
    for (const lane of board.path) assert.ok(tap(g, lane), `${stage}단계 정답 길이 막혔다`)
    assert.ok(g.won)
    assert.equal(progress90(g), g.total * SCORE90.car + levelSpec90(stage).colors * SCORE90.bay)
  }
  assert.notDeepEqual(generate90(1).lanes, generate(1).lanes)
  const g = createGame90(2)
  tap(g, generate90(2).path[0])
  assert.deepEqual(restart90(g).board.lanes, generate90(2).lanes)
})

test('90초 점수: 부분 진행·칸 완성·통과 보너스·도움 벌점', () => {
  const g = createGame90(1)
  assert.equal(progress90(g), 0)
  // 두 칸에 두 대씩 주차한 상태처럼 parked 만으로 칸 완성을 세면 안 된다
  g.parked = 4
  assert.equal(progress90(g), 4 * SCORE90.car)
  assert.equal(clearBonus90(1, true), 300)
  assert.equal(clearBonus90(3, false), 600)
  assert.equal(total90(500, 50, g), 500 - 50 + progress90(g))
  assert.equal(total90(0, 999, null), 0)
})

// 2026-12-11 사용자: 두 색만 남으면 어차피 끝 - 자동으로. 화면은 settled 가 되면 아무 줄이나 차례로 보낸다
test('판 끝 자동 주차: 앞으로 올 칸이 없으면 남은 차를 어떤 순서로 보내도 다 칸에 들어가 통과한다', () => {
  for (const level of [1, 3, 6, 16, 27, 45]) {
    const board = generate(level)
    const g = createGame(level)
    let k = 0
    while (!settled(g)) {
      assert.ok(!g.won, `${level}단계: 끝나기 전에 settled 가 와야 한다`)
      tap(g, board.path[k++])
    }
    assert.ok(g.wait.every((c) => c === null), '임시 주차는 비어 있다')
    const moves = finish(g)
    assert.ok(g.won, `${level}단계: 자동 주차로 끝나지 않았다`)
    for (const m of moves) assert.equal(m.events[0].type, 'park')
  }
})
