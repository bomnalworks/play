// 공통 쉘 모듈(shell.js) 기본 동작 검사 - 로컬 TOP 3 저장/정렬 및 접근성 상태
import test from 'node:test'
import assert from 'node:assert/strict'

// 브라우저 localStorage 모의 객체 (shell.js 가 browser.js 의 store 를 통해 접근)
const mem = new Map()
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
}

const { saveLocalRank, getLocalRanks, isEasyMode, isLargeText, BomnalShell } = await import('../public/js/shell.js')

test('로컬 TOP 3: 높은 점수 순으로 상위 3개만 남긴다', () => {
  mem.clear()
  for (const score of [120, 450, 300, 90, 500]) {
    saveLocalRank('plane', 'all', { score, display: `${score}m` })
  }
  const top = getLocalRanks('plane', 'all')
  assert.equal(top.length, 3)
  assert.deepEqual(
    top.map((r) => r.score),
    [500, 450, 300],
  )
})

test('로컬 TOP 3: 낮은 시간 순(스도쿠·짝맞추기) 비교 함수를 지원한다', () => {
  mem.clear()
  const lowFirst = (a, b) => a.score - b.score
  for (const ms of [95000, 42000, 61000, 38000]) {
    saveLocalRank('sudoku', '3', { score: ms, display: `${ms}ms` }, lowFirst)
  }
  const top = getLocalRanks('sudoku', '3')
  assert.equal(top.length, 3)
  assert.deepEqual(
    top.map((r) => r.score),
    [38000, 42000, 61000],
  )
})

test('접근성 기본값과 BomnalShell 호환 래퍼가 동작한다', () => {
  assert.equal(isEasyMode(), false)
  assert.equal(isLargeText(), false)
  const sh = new BomnalShell({ gameId: 'snake' })
  assert.equal(sh.isEasy(), false)
  assert.equal(sh.isLarge(), false)
})
