// 봄날 숫자 행진 규칙 검사 - 화면 없이 logic.js 만 돌려 본다
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  W, START, LUCK_SEC, levelSpec, generate, createGame, step, playChoices, bestCell, secondOf, cellCenter, mulberry32,
  speedOf, apply, cellMean, netOf, crowdAfter, guardAfter, shots, gateShots, cellLabel, visibleBest, midRoomRange, SCORE90, score90,
} from '../public/games/march/logic.js'

const LEVELS = Array.from({ length: 30 }, (_, i) => i + 1).concat([45, 99, 250, 1000, 9999])
const luckLevel = (L) => generate(L).rows.some((r) => r.luck) || generate(L).boss.lo !== undefined

// 화면처럼 걸어 본다: 다음 문 줄이 보이면 고른 칸 가운데로 간다
function walk(level, mode, choose, rand) {
  const g = createGame(level, mode, rand)
  let target = W / 2
  for (let k = 0; k < 20000 && !g.won && !g.over; k++) {
    const next = g.rows.slice(g.i).find((r) => r.kind === 'gate')
    // 통을 이미 지났으면 (부순 것이든 맞은 것이든) 통 없이 셈한다
    const seen = next && { ...next, cells: next.cells.map(({ guard, ...c }) => (guard && !c.passed ? { guard, ...c } : c)) }
    if (next) target = cellCenter(next, choose(seen, g.n))
    step(g, 1 / 60, target)
  }
  return g
}

test('셈: 더하기 빼기 곱하기 나누기(나머지 버림)', () => {
  assert.equal(apply('+', 5, 4), 9)
  assert.equal(apply('-', 5, 4), -1)
  assert.equal(apply('×', 3, 4), 12)
  assert.equal(apply('÷', 2, 7), 3)
})

test('쏘아서 0을 넘기면 + 로 뒤집힌다 (− 문·통)', () => {
  assert.deepEqual(netOf('-', 5, 3), { op: '-', v: 2 })
  assert.deepEqual(netOf('-', 5, 5), { op: '-', v: 0 })
  assert.deepEqual(netOf('-', 5, 8), { op: '+', v: 3 })
  assert.deepEqual(netOf('+', 5, 8), { op: '+', v: 5 }) // + 문은 쏴도 그대로
  const n = 30
  // 중간 보스: 남은 숫자보다 많으면 하나도 안 잃고, 같거나 적으면 진다 (뒤집기 없음)
  assert.equal(crowdAfter(n, shots(n) - 4), n)
  assert.equal(crowdAfter(n, shots(n) + n - 1), n)
  assert.equal(crowdAfter(n, shots(n) + n), 0)
  assert.equal(guardAfter(n, shots(n) - 2), n + 2)
  assert.equal(cellMean(n, { op: '-', v: 1 }), n - 1 + shots(n))
  assert.equal(gateShots(n, { op: '×', v: 2 }), 0)
  // 실제로 걸어도 − 문이 + 로 뒤집혀 병사가 는다
  let flips = 0
  for (const L of [1, 3, 12, 20]) {
    const g = createGame(L, 'normal', mulberry32(L))
    let target = W / 2
    for (let k = 0; k < 20000 && !g.won && !g.over; k++) {
      const next = g.rows.slice(g.i).find((r) => r.kind === 'gate')
      if (next) target = cellCenter(next, bestCell(next, g.n))
      for (const e of step(g, 1 / 60, target)) {
        if (e.kind === 'gate' && next.cells[e.cell].op === '-' && e.op === '+') flips++
      }
    }
  }
  assert.ok(flips > 0, '가장 좋은 길에 뒤집히는 − 문이 하나도 없다')
})

test('같은 단계는 같은 길', () => {
  for (const L of [1, 9, 40]) assert.deepEqual(generate(L), generate(L))
})

test('운 구간이 없는 단계는 늘 가장 좋은 칸을 고르면 깬다 (셈과 실제 걷기 모두, 보통·전문가)', () => {
  for (const L of LEVELS) {
    if (luckLevel(L)) continue
    const r = playChoices(L, (row, n) => bestCell(row, n), mulberry32(L))
    assert.ok(r.won, `${L}단계 가장 좋은 길로 못 깼다 (${r.why})`)
    for (const mode of ['normal', 'expert']) {
      const g = walk(L, mode, (row, n) => bestCell(row, n), mulberry32(L))
      assert.ok(g.won, `${L}단계 ${mode} 걷기로 못 깼다 (${g.why})`)
    }
  }
})

test('아무렇게나 고르면 거의 진다, 늘 한쪽만 골라도 진다', () => {
  for (const L of LEVELS) {
    const rand = mulberry32(L * 7 + 1)
    let random = 0
    let side = 0
    const T = 300
    for (let k = 0; k < T; k++) {
      if (playChoices(L, (row) => Math.floor(rand() * row.cells.length), rand).won) random++
      if (playChoices(L, (row) => (k % 2 ? row.cells.length - 1 : 0), rand).won) side++
    }
    const limit = L <= 4 ? 0.25 : L <= 7 ? 0.12 : 0.02 // 1~4단계는 일부러 여유, 2026-12-17 난이도 완화(C안) 반영
    assert.ok(random / T <= limit, `${L}단계 아무렇게나 골라도 ${((random / T) * 100).toFixed(1)}% 깬다`)
    assert.ok(side / T <= 0.1, `${L}단계 한쪽만 골라도 ${((side / T) * 100).toFixed(1)}% 깬다`)
  }
})

test('보이는 숫자만 보고 잘 골라도 (− 문을 뒤집지 않아도) 1~12단계는 깬다', () => {
  for (let L = 1; L <= 12; L++) assert.ok(playChoices(L, (row, n) => visibleBest(n, row.cells), mulberry32(L)).won, `${L}단계`)
})

test('중간 보스 여유는 5단계에서 넉넉히 다시 시작해 천천히 줄고, 10%에서 멈춘다', () => {
  assert.ok(midRoomRange(1)[1] <= 0.72 && midRoomRange(5)[1] <= 0.7)
  for (let L = 6; L <= 30; L++) assert.ok(midRoomRange(L)[1] >= midRoomRange(L - 1)[1])
  assert.equal(midRoomRange(30)[1], 0.9)
})

test('열에 한 번 헷갈리는 사람은 단계가 오를수록 덜 깬다', () => {
  const rate = (L) => {
    const rand = mulberry32(L * 13 + 5)
    let w = 0
    for (let k = 0; k < 600; k++) if (playChoices(L, (row, n) => (rand() < 0.9 ? bestCell(row, n) : secondOf(n, row.cells)), rand).won) w++
    return w / 600
  }
  const early = (rate(1) + rate(2) + rate(3)) / 3
  const late = (rate(20) + rate(30) + rate(40)) / 3
  assert.ok(early > 0.4, `초반 깨는 비율이 너무 낮다 ${early}`)
  assert.ok(late < early - 0.15, `후반(${late})이 초반(${early})보다 충분히 어렵지 않다`)
  assert.ok(late < 0.4, `후반이 너무 너그럽다: 열에 한 번 틀려도 ${late} 깬다`) // 난이도 완화(C안) 후 실측 0.36
})

test('운 구간이 없는 판은 가장 잘 고르면 늘 깬다 (중간 보스는 가장 잘 고른 병사보다 2~3% 적다)', () => {
  for (let L = 1; L <= 12; L++) {
    const b = generate(L)
    if (b.rows.some((r) => r.luck) || b.boss.lo !== undefined) continue
    assert.ok(playChoices(L, (row, n) => bestCell(row, n), mulberry32(L)).won, `${L}단계를 가장 잘 골라도 못 깬다`)
    // 중간 보스는 한 판에 몇 개만, 서로 떨어져 있다
    const at = b.rows.map((r, i) => (r.kind === 'crowd' ? i : -1)).filter((i) => i >= 0)
    for (let k = 1; k < at.length; k++) assert.ok(at[k] - at[k - 1] > 3)
  }
})

test('1분 30초가 넘는 긴 판은 뒤쪽이 운 구간이고, 가장 잘 골라도 운이 없으면 진다', () => {
  // 난이도 완화(C안)로 판 길이 증가가 +4초/단계가 돼 운 구간은 20단계부터다
  let totalW = 0
  const levels = [20, 30, 60, 9999]
  for (const L of levels) {
    const b = generate(L)
    const spec = levelSpec(L)
    assert.ok(b.length / spec.speed > LUCK_SEC, `${L}단계가 1분 30초보다 짧다`)
    assert.ok(b.rows.some((r) => r.luck), `${L}단계에 운 구간이 없다`)
    for (const r of b.rows) assert.equal(r.luck, r.d >= LUCK_SEC * spec.speed)
    assert.ok(b.boss.lo < b.boss.hi, `${L}단계 대장 성 체력 폭이 없다`)
    const rand = mulberry32(L * 3 + 2)
    let w = 0
    for (let k = 0; k < 400; k++) if (playChoices(L, (row, n) => bestCell(row, n), rand).won) w++
    totalW += w
    assert.ok(w > 0.15 * 400, `${L}단계 가장 잘 골랐을 때 깨는 비율 ${w / 4}% (운이 너무 크다)`)
  }
  // 단계마다 운의 크기가 달라, 전체로 보면 가장 잘 골라도 운 없이는 못 깬다
  const rate = totalW / (400 * levels.length)
  assert.ok(rate < 0.95, `운 구간 전체 깨는 비율 ${rate} (운이 너무 작다)`)
})

test('짧은 판엔 운 구간이 없고, 판 길이는 단계마다 길어진다', () => {
  for (const L of [1, 2, 3, 5, 8]) assert.ok(!luckLevel(L), `${L}단계에 운 구간이 있다`)
  for (let L = 2; L <= 16; L++) assert.ok(generate(L).length / speedOf(L) >= generate(L - 1).length / speedOf(L - 1) - 3)
})

test('운 구간 숫자는 판마다 달라도 같은 난수면 같다', () => {
  const a = walk(20, 'normal', (row, n) => bestCell(row, n), mulberry32(5))
  const b = walk(20, 'normal', (row, n) => bestCell(row, n), mulberry32(5))
  assert.equal(a.n, b.n)
  assert.equal(a.won, b.won)
})

test('병사가 0이 되면 진다', () => {
  const g = createGame(3)
  for (let k = 0; k < 20000 && !g.over && !g.won; k++) {
    const next = g.rows.slice(g.i).find((r) => r.kind === 'gate')
    // 일부러 가장 나쁜 칸으로
    if (next) {
      const means = next.cells.map((c) => cellMean(g.n, c))
      const worst = means.indexOf(Math.min(...means))
      step(g, 1 / 60, cellCenter(next, worst))
    } else step(g, 1 / 60, W / 2)
  }
  assert.ok(g.over && !g.won)
  assert.ok(g.n <= 0 || g.why === 'boss')
  assert.ok(START > 0)
})

test('판 번호(?v=)가 화면 구석 번호와 모든 불러오기에서 같다', async () => {
  const { readFileSync } = await import('node:fs')
  const ui = readFileSync(new URL('../public/games/march/ui.js', import.meta.url), 'utf8')
  const html = readFileSync(new URL('../public/games/march/index.html', import.meta.url), 'utf8')
  const v = ui.match(/export const VERSION = (\d+)/)[1]
  const refs = [...ui.matchAll(/from '\.\/[\w-]+\.js\?v=(\d+)'/g), ...html.matchAll(/(?:href|src)="[\w-]+\.(?:js|css)\?v=(\d+)"/g)]
  assert.equal(refs.length, 7)
  for (const m of refs) assert.equal(m[1], v)
  assert.ok(!/from '\.\/[\w-]+\.js'/.test(ui), '버전 없는 import 가 남았다')
})

test('한 줄의 문 칸들은 서로 다른 글자로 보인다 (양쪽 다 ×2 같은 줄이 없다)', () => {
  for (let L = 1; L <= 300; L++) {
    for (const row of generate(L).rows) {
      if (row.kind !== 'gate') continue
      const labels = row.cells.map(cellLabel)
      assert.equal(new Set(labels).size, labels.length, `${L}단계: ${labels.join(' | ')}`)
    }
  }
})

test('90초 점수: 도달 단계·길 진행·병사 로그·쌓인 보너스/페널티', () => {
  // 출발 직후: 1단계 × 1,000 + 병사 4명 로그(70)
  assert.equal(score90({ level: 1, progress: 0, soldiers: 4, banked: 0 }), 1070)
  // 길 진행은 최대 500까지, 비율은 0~1로 자른다
  assert.equal(score90({ level: 2, progress: 0.5, soldiers: 0, banked: 0 }), 2250)
  assert.equal(score90({ level: 2, progress: 2, soldiers: 0, banked: 0 }), 2500)
  assert.equal(score90({ level: 2, progress: -1, soldiers: 0, banked: 0 }), 2000)
  // 병사 수는 로그 스케일이라 열 배가 돼도 100점만 는다
  assert.equal(score90({ level: 1, soldiers: 99 }) - score90({ level: 1, soldiers: 9 }), 100)
  // 중간 보스·성 보너스와 전멸 페널티는 banked 로 쌓인다
  const banked = SCORE90.midBoss + SCORE90.castle - SCORE90.wipe
  assert.equal(score90({ level: 3, progress: 0, soldiers: 0, banked }), 3400)
  // 아무리 전멸해도 점수는 0 아래로 안 내려간다
  assert.equal(score90({ level: 1, soldiers: 0, banked: -99999 }), 0)
})
