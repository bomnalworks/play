// 봄날 숫자 행진 규칙 검사 - 화면 없이 logic.js 만 돌려 본다
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  START, CONTACT, POWER_STEP, MID, ROAD_L, ROAD_R, SCORE90,
  generate, createRun, step, enemyLeft, autoPlay, score90, mulberry32,
} from '../public/games/march/logic.js'

test('같은 단계는 누구에게나 같은 길', () => {
  for (const L of [1, 7, 40]) assert.deepEqual(generate(L), generate(L))
  assert.notDeepEqual(generate(2), generate(3))
})

test('길에는 갈림길·통 길(왼쪽 무기, 오른쪽 병사)·적 군단·대장이 있다', () => {
  for (const L of [1, 4, 12]) {
    const { items } = generate(L)
    assert.ok(items.some((it) => it.type === 'fork'))
    if (L > 1) assert.ok(items.some((it) => it.type === 'horde'), `${L}단계에 적 군단이 없다`)
    assert.equal(items.filter((it) => it.type === 'boss').length, 1)
    assert.equal(items.at(-1).type, 'boss')
    const barrels = items.filter((it) => it.type === 'barrel')
    assert.ok(barrels.length > 0, `${L}단계에 통 길이 없다`)
    for (const b of barrels) {
      if (b.col === 'weapon') assert.equal(b.side, 'left')
      else assert.equal(b.side, 'right')
    }
  }
  // 4단계부터 통 길이 한 번 더
  const rows = (L) => new Set(generate(L).items.filter((it) => it.type === 'barrel').map((b) => b.d)).size
  assert.ok(rows(4) > rows(3))
})

test('잘 고르면 1~25단계를 무기 쪽·병사 쪽·섞어서 모두 깨고, 섞으면 60단계까지 깬다', () => {
  for (let L = 1; L <= 60; L++) {
    for (const barrels of L <= 25 ? ['men', 'weapon', 'mix'] : ['mix']) {
      const r = autoPlay(L, { barrels })
      assert.equal(r.over, 'win', `${L}단계 ${barrels}: ${r.why}`)
    }
  }
})

test('가끔 틀려도 초반은 대체로 깬다', () => {
  for (const L of [1, 2, 3, 4, 5]) {
    const rand = mulberry32(L * 11 + 3)
    let w = 0
    for (let k = 0; k < 40; k++) if (autoPlay(L, { miss: 0.15, rand, barrels: 'mix' }).over === 'win') w++
    assert.ok(w >= 30, `${L}단계: 15% 틀리면 ${w}/40 만 깬다`)
  }
})

test('적 군단과 대장은 0이 될 때까지 지나갈 수 없다', () => {
  for (const L of [1, 5, 9]) {
    const run = createRun(L)
    const dt = 1 / 30
    let fights = 0
    for (let k = 0; k < 9000 && !run.over; k++) {
      step(run, dt, MID)
      for (const ev of run.events) {
        if (ev.kind === 'fight') fights++
        if (ev.kind === 'wiped' || ev.kind === 'bossdown') assert.ok(enemyLeft(ev.it) <= 0, '남은 적이 있는데 지나갔다')
      }
      run.events.length = 0
      for (const it of run.items) {
        if ((it.type === 'horde' || it.type === 'boss') && !it.done) assert.ok(run.dist <= it.d - CONTACT + 1e-6, `${L}단계: 살아 있는 적을 지나쳤다`)
      }
    }
    if (run.over === 'lose') assert.ok(run.n <= 0)
    if (run.over === 'win') assert.ok(run.items.every((it) => !(it.type === 'horde' || it.type === 'boss') || it.done))
    assert.ok(fights > 0 || run.over === 'win')
  }
})

test('왼쪽 무기 통은 화력을, 오른쪽 병사 통은 병사를 준다', () => {
  const lane = { left: (ROAD_L + MID) / 2, right: (MID + ROAD_R) / 2 }
  for (const side of ['left', 'right']) {
    const run = createRun(3)
    const got = []
    for (let k = 0; k < 9000 && !run.over; k++) {
      step(run, 1 / 30, lane[side])
      for (const ev of run.events) if (ev.kind === 'power' || ev.kind === 'reward') got.push(ev)
      run.events.length = 0
    }
    if (side === 'left') {
      assert.ok(got.length > 0 && got.every((ev) => ev.kind === 'power'), '무기 통을 못 깼다')
      assert.ok(Math.abs(got.at(-1).power - (1 + POWER_STEP * got.length)) < 1e-9)
    } else {
      assert.ok(got.length > 0 && got.every((ev) => ev.kind === 'reward' && ev.n > 0), '병사 통을 못 깼다')
    }
  }
})

test('처음 병사 수와 시작 상태', () => {
  const run = createRun(1)
  assert.equal(run.n, START)
  assert.equal(run.power, 1)
  assert.equal(run.over, null)
})

test('90초 점수: 도달 단계·길 진행·병사 로그·쌓인 보너스/페널티', () => {
  assert.equal(score90({ level: 1, progress: 0, soldiers: 9, banked: 0 }), 1100)
  assert.equal(score90({ level: 2, progress: 0.5, soldiers: 0, banked: 0 }), 2250)
  assert.equal(score90({ level: 2, progress: 2, soldiers: 0, banked: 0 }), 2500)
  assert.equal(score90({ level: 2, progress: -1, soldiers: 0, banked: 0 }), 2000)
  assert.equal(score90({ level: 1, soldiers: 99 }) - score90({ level: 1, soldiers: 9 }), 100)
  const banked = SCORE90.horde + SCORE90.castle - SCORE90.wipe
  assert.equal(score90({ level: 3, progress: 0, soldiers: 0, banked }), 3400)
  assert.equal(score90({ level: 1, soldiers: 0, banked: -99999 }), 0)
})

test('화면 판 번호와 ?v= 가 모두 같다', () => {
  const ui = readFileSync(new URL('../public/games/march/ui.js', import.meta.url), 'utf8')
  const html = readFileSync(new URL('../public/games/march/index.html', import.meta.url), 'utf8')
  const v = ui.match(/export const VERSION = (\d+)/)[1]
  const refs = [...ui.matchAll(/from '\.\/[\w-]+\.js\?v=(\d+)'/g), ...html.matchAll(/(?:href|src)="[\w-]+\.(?:js|css)\?v=(\d+)"/g)]
  assert.equal(refs.length, 7)
  for (const m of refs) assert.equal(m[1], v)
  assert.ok(!/from '\.\/[\w-]+\.js'/.test(ui), '버전 없는 import 가 남았다')
})
