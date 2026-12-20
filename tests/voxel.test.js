// 봄날 복셀 슬래셔 규칙 검사 (3D 그림·싸움 판정은 ui.js 라 여기서는 숫자로 정하는 것만 본다)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  DIFFS, DIFF_CONFIG, RANKED_DIFF, UPGRADES, MAX_ENEMIES, freshUpgrades, upgradeChoices, applyUpgrade,
  seeded, waveRoster, swordSpeed, SCORE90, waveBonus, score90,
} from '../public/games/voxel/logic.js'
import { GAMES, scoreOk } from '../public/js/scores-rules.js'

test('난이도: 쉬울수록 클론이 많고 로봇이 느리다, 90초는 보통', () => {
  assert.deepEqual(DIFFS, ['easy', 'normal', 'hard'])
  assert.equal(RANKED_DIFF, 'normal')
  assert.ok(DIFF_CONFIG.easy.clones > DIFF_CONFIG.normal.clones && DIFF_CONFIG.normal.clones > DIFF_CONFIG.hard.clones)
  assert.ok(DIFF_CONFIG.easy.enemySpeedMult < DIFF_CONFIG.hard.enemySpeedMult)
  assert.equal(DIFF_CONFIG.hard.lavaInstantKill, true)
  assert.equal(freshUpgrades('hard').clones, 1)
  assert.equal(freshUpgrades('없는 값').clones, DIFF_CONFIG.normal.clones)
})

test('강화: 세 장을 겹치지 않게 고르고, 활은 해금 뒤에만 강화가 나온다', () => {
  const r = seeded(7)
  for (let i = 0; i < 200; i++) {
    const up = freshUpgrades('normal')
    const pick = upgradeChoices(up, r)
    assert.equal(pick.length, 3)
    assert.equal(new Set(pick.map((u) => u.id)).size, 3)
    assert.ok(!pick.some((u) => u.id === 'bowFaster'))
  }
  let up = applyUpgrade(freshUpgrades('normal'), 'bowUnlock')
  assert.equal(up.bowUnlocked, true)
  for (let i = 0; i < 100; i++) assert.ok(!upgradeChoices(up, r).some((u) => u.id === 'bowUnlock'))
  up = applyUpgrade(applyUpgrade(up, 'bowFaster'), 'bowFaster')
  assert.equal(up.bowCooldown, 0.22)
  assert.ok(UPGRADES.every((u) => u.title && u.desc && u.icon))
})

test('강화 적용은 원래 상태를 바꾸지 않는다', () => {
  const up = freshUpgrades('easy')
  const next = applyUpgrade(up, 'extraClone')
  assert.equal(next.clones, up.clones + 1)
  assert.equal(up.clones, DIFF_CONFIG.easy.clones)
  assert.equal(applyUpgrade(up, 'swordLen').swordLen, up.swordLen + 0.25)
  const d = applyUpgrade(applyUpgrade(applyUpgrade(up, 'dashBoost'), 'dashBoost'), 'dashBoost')
  assert.equal(d.dashCooldown, 0.35)
})

test('웨이브 구성: 2웨이브부터 궁수, 3웨이브부터 해머, 수는 최대 16', () => {
  assert.deepEqual(waveRoster(1).map((e) => e.type), ['sword', 'sword', 'sword'])
  assert.ok(waveRoster(2).some((e) => e.type === 'archer'))
  assert.equal(waveRoster(3)[0].type, 'hammer')
  assert.equal(waveRoster(40).length, MAX_ENEMIES)
  for (const e of waveRoster(9)) {
    const r = Math.hypot(e.x, e.z)
    assert.ok(r >= 14 && r <= 19)
  }
  // 같은 씨앗이면 같은 구성 (90초 모드는 누구나 같은 조건)
  assert.deepEqual(waveRoster(6, seeded(1)), waveRoster(6, seeded(1)))
  assert.equal(swordSpeed(100, 1), swordSpeed(20, 1))
})

test('90초 점수: 처치·절단·웨이브 보너스, 남은 클론은 살아 있을 때만', () => {
  assert.equal(score90({ kills: 3, parts: 10 }), 3 * SCORE90.kill + 10 * SCORE90.part)
  assert.equal(waveBonus(1), 600)
  assert.equal(score90({ banked: waveBonus(1) + waveBonus(2), clones: 2, alive: true }), 600 + 700 + 400)
  assert.equal(score90({ clones: 2, alive: false }), 0)
  assert.equal(score90({ banked: -50 }), 0)
})

test('명예의 전당: 90초 판만 받는다', () => {
  assert.deepEqual(GAMES.voxel.boards, ['90s'])
  assert.ok(scoreOk('voxel', '90s', 1234))
  assert.ok(!scoreOk('voxel', '90s', 5))
  assert.ok(!scoreOk('voxel', 'all', 1234))
})

test('화면 판 번호와 ?v= 가 모두 같다', () => {
  const ui = readFileSync(new URL('../public/games/voxel/ui.js', import.meta.url), 'utf8')
  const html = readFileSync(new URL('../public/games/voxel/index.html', import.meta.url), 'utf8')
  const v = ui.match(/export const VERSION = (\d+)/)[1]
  const refs = [...ui.matchAll(/from '\.\/[\w-]+\.js\?v=(\d+)'/g), ...html.matchAll(/(?:href|src)="[\w-]+\.(?:js|css)\?v=(\d+)"/g)]
  assert.equal(refs.length, 7)
  for (const m of refs) assert.equal(m[1], v)
  assert.ok(!/from '\.\/[\w-]+\.js'/.test(ui), '버전 없는 import 가 남았다')
})
